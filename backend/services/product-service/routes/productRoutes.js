const express = require('express');
const router = express.Router();
const { authenticate, authorize } = require('../../../shared/auth');
const {
    getProducts,
    getProduct,
    createProduct,
    updateProduct,
    deleteProduct,
    getMyProducts,
    getAllProductsAdmin
} = require('../controllers/productController');
const { streamProductsCsv } = require('../streams/csvExport');

// Public routes
router.get('/', getProducts);

// Seller routes (must be before /:id to avoid conflict)
router.get('/seller/my-products', authenticate, authorize('seller'), getMyProducts);

// Admin routes
router.get('/admin/all-products', authenticate, authorize('admin'), getAllProductsAdmin);
router.get('/export/csv', authenticate, authorize('admin'), streamProductsCsv);

// Public single product
router.get('/:id', getProduct);

// Create (seller or admin)
router.post('/', authenticate, authorize('seller', 'admin'), createProduct);

// Update/Delete (owner or admin)
router.put('/:id', authenticate, authorize('seller', 'admin'), updateProduct);
router.delete('/:id', authenticate, authorize('seller', 'admin'), deleteProduct);

module.exports = router;
