const Order = require('../models/Order');
const Cart = require('../models/Cart');
const { publishOrderCreated, publishOrderStatusUpdate } = require('../publishers/orderPublisher');

// @desc    Create order from cart
// @route   POST /api/orders
exports.createOrder = async (req, res) => {
    try {
        const { shippingAddress, notes } = req.body;

        if (!shippingAddress || !shippingAddress.street || !shippingAddress.city ||
            !shippingAddress.state || !shippingAddress.zip) {
            return res.status(400).json({
                success: false,
                message: 'Complete shipping address is required (street, city, state, zip)'
            });
        }

        // Get user's cart
        const cart = await Cart.findOne({ user: req.user.id });
        if (!cart || cart.items.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'Cart is empty. Add items before placing an order.'
            });
        }

        // Calculate prices
        const itemsTotal = cart.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        const taxPrice = Math.round(itemsTotal * 0.18 * 100) / 100; // 18% GST
        const shippingPrice = itemsTotal > 500 ? 0 : 40; // Free shipping over ₹500
        const totalPrice = itemsTotal + taxPrice + shippingPrice;

        // Create order
        const order = await Order.create({
            user: req.user.id,
            userName: req.user.name || 'Customer',
            userEmail: req.user.email,
            items: cart.items.map(item => ({
                product: item.product,
                productName: item.productName,
                productImage: item.productImage,
                seller: item.seller,
                quantity: item.quantity,
                price: item.price
            })),
            shippingAddress,
            totalPrice,
            taxPrice,
            shippingPrice,
            notes
        });

        // Clear cart after order creation
        cart.items = [];
        await cart.save();

        // Publish to RabbitMQ
        try {
            await publishOrderCreated(order);
        } catch (mqError) {
            console.error('RabbitMQ publish failed (order still created):', mqError.message);
        }

        res.status(201).json({
            success: true,
            message: 'Order placed successfully',
            data: order
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error creating order',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};

// @desc    Get customer's orders
// @route   GET /api/orders/my-orders
exports.getMyOrders = async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const skip = (page - 1) * limit;

        const filter = { user: req.user.id };
        if (req.query.status) filter.orderStatus = req.query.status;

        const [orders, total] = await Promise.all([
            Order.find(filter)
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit)
                .lean(),
            Order.countDocuments(filter)
        ]);

        res.json({
            success: true,
            data: {
                orders,
                pagination: { page, limit, total, pages: Math.ceil(total / limit) }
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching orders',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};

// @desc    Get seller's orders (items sold by this seller)
// @route   GET /api/orders/seller-orders
exports.getSellerOrders = async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const skip = (page - 1) * limit;

        const filter = { 'items.seller': req.user.id };
        if (req.query.status) filter.orderStatus = req.query.status;

        const [orders, total] = await Promise.all([
            Order.find(filter)
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit)
                .lean(),
            Order.countDocuments(filter)
        ]);

        res.json({
            success: true,
            data: {
                orders,
                pagination: { page, limit, total, pages: Math.ceil(total / limit) }
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching seller orders',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};

// @desc    Get single order
// @route   GET /api/orders/:id
exports.getOrder = async (req, res) => {
    try {
        const order = await Order.findById(req.params.id).lean();
        if (!order) {
            return res.status(404).json({ success: false, message: 'Order not found' });
        }

        // Only allow access to own order, seller's order, or admin
        const isOwner = order.user.toString() === req.user.id;
        const isSeller = order.items.some(item => item.seller.toString() === req.user.id);
        const isAdmin = req.user.role === 'admin';

        if (!isOwner && !isSeller && !isAdmin) {
            return res.status(403).json({ success: false, message: 'Not authorized' });
        }

        res.json({ success: true, data: order });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching order',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};

// @desc    Update order status
// @route   PUT /api/orders/:id/status
exports.updateOrderStatus = async (req, res) => {
    try {
        const { orderStatus } = req.body;
        const validStatuses = ['processing', 'confirmed', 'shipped', 'delivered', 'cancelled'];

        if (!validStatuses.includes(orderStatus)) {
            return res.status(400).json({
                success: false,
                message: `Invalid status. Must be one of: ${validStatuses.join(', ')}`
            });
        }

        const order = await Order.findById(req.params.id);
        if (!order) {
            return res.status(404).json({ success: false, message: 'Order not found' });
        }

        // Authorization check
        const isSeller = order.items.some(item => item.seller.toString() === req.user.id);
        const isAdmin = req.user.role === 'admin';

        if (!isSeller && !isAdmin) {
            return res.status(403).json({ success: false, message: 'Not authorized' });
        }

        // Status transition validation
        if (order.orderStatus === 'delivered' || order.orderStatus === 'cancelled') {
            return res.status(400).json({
                success: false,
                message: `Cannot update: order is already ${order.orderStatus}`
            });
        }

        order.orderStatus = orderStatus;
        if (orderStatus === 'delivered') order.deliveredAt = new Date();
        if (orderStatus === 'cancelled') order.cancelledAt = new Date();

        await order.save();

        // Publish status update notification
        try {
            await publishOrderStatusUpdate(order);
        } catch (mqError) {
            console.error('RabbitMQ publish failed:', mqError.message);
        }

        res.json({
            success: true,
            message: `Order status updated to ${orderStatus}`,
            data: order
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error updating order status',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};
