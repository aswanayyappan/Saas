const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const { publishToQueue } = require('../../../shared/rabbitmq');

// @desc    Create Stripe Checkout Session
// @route   POST /api/payments/create-checkout-session
exports.createCheckoutSession = async (req, res) => {
    try {
        const { orderId, items, totalPrice, userEmail } = req.body;

        if (!orderId || !items || !items.length) {
            return res.status(400).json({
                success: false,
                message: 'Order ID and items are required'
            });
        }

        const lineItems = items.map(item => ({
            price_data: {
                currency: 'inr',
                product_data: {
                    name: item.productName,
                    images: item.productImage ? [item.productImage] : []
                },
                unit_amount: Math.round(item.price * 100) // Stripe uses paisa/cents
            },
            quantity: item.quantity
        }));

        const session = await stripe.checkout.sessions.create({
            payment_method_types: ['card'],
            mode: 'payment',
            customer_email: userEmail || req.user.email,
            line_items: lineItems,
            metadata: {
                orderId: orderId.toString(),
                userId: req.user.id
            },
            success_url: `${process.env.CLIENT_URL || 'http://localhost:3000'}/order-success?session_id={CHECKOUT_SESSION_ID}`,
            cancel_url: `${process.env.CLIENT_URL || 'http://localhost:3000'}/order-cancel`
        });

        res.json({
            success: true,
            data: {
                sessionId: session.id,
                url: session.url
            }
        });
    } catch (error) {
        console.error('Stripe session creation error:', error);
        res.status(500).json({
            success: false,
            message: 'Error creating payment session',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};

// @desc    Stripe Webhook
// @route   POST /api/payments/webhook
exports.stripeWebhook = async (req, res) => {
    const sig = req.headers['stripe-signature'];
    let event;

    try {
        event = stripe.webhooks.constructEvent(
            req.body,
            sig,
            process.env.STRIPE_WEBHOOK_SECRET
        );
    } catch (err) {
        console.error('Webhook signature verification failed:', err.message);
        return res.status(400).send(`Webhook Error: ${err.message}`);
    }

    switch (event.type) {
        case 'checkout.session.completed': {
            const session = event.data.object;
            const { orderId, userId } = session.metadata;

            console.log(`✅ Payment successful for order: ${orderId}`);

            // Publish to RabbitMQ: notify order service to update status
            await publishToQueue('payment.complete', {
                event: 'PAYMENT_SUCCESS',
                orderId,
                userId,
                stripeSessionId: session.id,
                stripePaymentIntentId: session.payment_intent,
                amountTotal: session.amount_total / 100,
                currency: session.currency,
                timestamp: new Date().toISOString()
            });

            // Publish to notification service
            await publishToQueue('payment.notify', {
                event: 'PAYMENT_SUCCESS',
                orderId,
                userId,
                customerEmail: session.customer_email,
                amountTotal: session.amount_total / 100,
                timestamp: new Date().toISOString()
            });

            break;
        }

        case 'checkout.session.expired': {
            const session = event.data.object;
            const { orderId, userId } = session.metadata;

            console.log(`❌ Payment expired for order: ${orderId}`);

            await publishToQueue('payment.complete', {
                event: 'PAYMENT_FAILED',
                orderId,
                userId,
                reason: 'Session expired',
                timestamp: new Date().toISOString()
            });

            break;
        }

        default:
            console.log(`Unhandled event type: ${event.type}`);
    }

    res.json({ received: true });
};

// @desc    Get payment status for an order
// @route   GET /api/payments/status/:orderId
exports.getPaymentStatus = async (req, res) => {
    try {
        const { orderId } = req.params;

        // This would typically query the order service, but for now we check Stripe
        const sessions = await stripe.checkout.sessions.list({
            limit: 5
        });

        const session = sessions.data.find(s => s.metadata?.orderId === orderId);

        if (!session) {
            return res.status(404).json({
                success: false,
                message: 'No payment session found for this order'
            });
        }

        res.json({
            success: true,
            data: {
                orderId,
                paymentStatus: session.payment_status,
                amountTotal: session.amount_total / 100,
                currency: session.currency
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error checking payment status',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};
