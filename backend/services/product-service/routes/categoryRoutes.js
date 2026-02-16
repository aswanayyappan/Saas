const express = require('express');
const router = express.Router();
const { authenticate, authorize } = require('../../../shared/auth');
const {
    getCategories,
    getCategory,
    createCategory,
    updateCategory,
    deleteCategory
} = require('../controllers/categoryController');

// Public
router.get('/', getCategories);
router.get('/:id', getCategory);

// Admin only
router.post('/', authenticate, authorize('admin'), createCategory);
router.put('/:id', authenticate, authorize('admin'), updateCategory);
router.delete('/:id', authenticate, authorize('admin'), deleteCategory);

module.exports = router;
