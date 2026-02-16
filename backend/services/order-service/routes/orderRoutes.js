const express = require('express');
const router = express.Router();
const { authenticate, authorize } = require('../../../shared/auth');
const {
    createOrder,
    getMyOrders,
    getSellerOrders,
    getOrder,
    updateOrderStatus
} = require('../controllers/orderController');

// Customer routes
router.post('/', authenticate, authorize('customer'), createOrder);
router.get('/my-orders', authenticate, authorize('customer'), getMyOrders);

// Seller routes
router.get('/seller-orders', authenticate, authorize('seller'), getSellerOrders);

// Shared routes
router.get('/:id', authenticate, getOrder);
router.put('/:id/status', authenticate, authorize('seller', 'admin'), updateOrderStatus);

module.exports = router;
