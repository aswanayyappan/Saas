const { consumeFromQueue, ackMessage, nackMessage } = require('../../../shared/rabbitmq');

const startPaymentConsumer = () => {
    // Listen for order.process queue — process payments
    consumeFromQueue('order.process', async (data, msg) => {
        try {
            console.log(`💳 Received payment request for order: ${data.orderId}`);
            console.log(`   Amount: ₹${data.totalPrice}`);
            console.log(`   Items: ${data.items?.length || 0}`);

            // In production, this could trigger automatic payment capture
            // For now, we log and acknowledge — actual payment happens via Stripe Checkout

            ackMessage(msg);
            console.log(`✅ Payment request processed for order: ${data.orderId}`);
        } catch (error) {
            console.error('Payment consumer error:', error);
            nackMessage(msg, true); // Requeue on failure
        }
    });

    console.log('💳 Payment consumer started — listening on order.process');
};

module.exports = { startPaymentConsumer };
