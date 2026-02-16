const express = require('express');
const router = express.Router();
const { authenticate, authorize } = require('../../../shared/auth');
const {
    createCheckoutSession,
    stripeWebhook,
    getPaymentStatus
} = require('../controllers/paymentController');

// Stripe webhook (must use raw body — defined before json parser in server.js)
router.post('/webhook', express.raw({ type: 'application/json' }), stripeWebhook);

// Protected routes
router.post('/create-checkout-session', authenticate, authorize('customer'), createCheckoutSession);
router.get('/status/:orderId', authenticate, getPaymentStatus);

module.exports = router;
