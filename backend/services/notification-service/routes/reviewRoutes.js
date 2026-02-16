const express = require('express');
const router = express.Router();
const { authenticate, authorize } = require('../../../shared/auth');
const {
    addReview,
    getProductReviews,
    deleteReview
} = require('../controllers/reviewController');

// Public
router.get('/:productId', getProductReviews);

// Customer only
router.post('/:productId', authenticate, authorize('customer'), addReview);

// Owner or admin
router.delete('/:id', authenticate, deleteReview);

module.exports = router;
