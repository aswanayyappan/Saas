const mongoose = require('mongoose');

const orderItemSchema = new mongoose.Schema({
    product: {
        type: mongoose.Schema.Types.ObjectId,
        required: true
    },
    productName: { type: String, required: true },
    productImage: { type: String, default: '' },
    seller: {
        type: mongoose.Schema.Types.ObjectId,
        required: true
    },
    sellerName: { type: String, default: '' },
    quantity: {
        type: Number,
        required: true,
        min: 1
    },
    price: {
        type: Number,
        required: true,
        min: 0
    }
}, { _id: true });

const orderSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        required: [true, 'User is required'],
        index: true
    },
    userName: { type: String, required: true },
    userEmail: { type: String, required: true },
    items: {
        type: [orderItemSchema],
        validate: {
            validator: (items) => items.length > 0,
            message: 'Order must have at least one item'
        }
    },
    shippingAddress: {
        street: { type: String, required: true },
        city: { type: String, required: true },
        state: { type: String, required: true },
        zip: { type: String, required: true },
        country: { type: String, required: true, default: 'India' }
    },
    paymentInfo: {
        stripeSessionId: { type: String },
        stripePaymentIntentId: { type: String },
        status: {
            type: String,
            enum: ['pending', 'paid', 'failed', 'refunded'],
            default: 'pending'
        },
        paidAt: { type: Date }
    },
    totalPrice: {
        type: Number,
        required: true,
        min: 0
    },
    taxPrice: {
        type: Number,
        default: 0,
        min: 0
    },
    shippingPrice: {
        type: Number,
        default: 0,
        min: 0
    },
    orderStatus: {
        type: String,
        enum: ['processing', 'confirmed', 'shipped', 'delivered', 'cancelled'],
        default: 'processing'
    },
    deliveredAt: { type: Date },
    cancelledAt: { type: Date },
    notes: { type: String, maxlength: 500 }
}, {
    timestamps: true
});

// Indexes
orderSchema.index({ user: 1, createdAt: -1 });
orderSchema.index({ 'items.seller': 1 });
orderSchema.index({ orderStatus: 1 });
orderSchema.index({ 'paymentInfo.status': 1 });

module.exports = mongoose.model('Order', orderSchema);
