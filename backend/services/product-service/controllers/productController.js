const Product = require('../models/Product');
const { setCache, getCache, deleteCache } = require('../../../shared/redis');

// @desc    Get all products (paginated, filterable, searchable)
// @route   GET /api/products
exports.getProducts = async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 12;
        const skip = (page - 1) * limit;

        // Check cache
        const cacheKey = `products:page:${page}:limit:${limit}:${JSON.stringify(req.query)}`;
        const cached = await getCache(cacheKey);
        if (cached) {
            return res.json({ success: true, data: cached, fromCache: true });
        }

        // Build filter
        const filter = { isActive: true };

        if (req.query.category) filter.category = req.query.category;
        if (req.query.seller) filter.seller = req.query.seller;
        if (req.query.featured) filter.isFeatured = req.query.featured === 'true';

        // Price range
        if (req.query.minPrice || req.query.maxPrice) {
            filter.price = {};
            if (req.query.minPrice) filter.price.$gte = parseFloat(req.query.minPrice);
            if (req.query.maxPrice) filter.price.$lte = parseFloat(req.query.maxPrice);
        }

        // Rating filter
        if (req.query.rating) {
            filter.ratings = { $gte: parseFloat(req.query.rating) };
        }

        // Text search
        if (req.query.search) {
            filter.$text = { $search: req.query.search };
        }

        // Sort
        let sort = {};
        switch (req.query.sort) {
            case 'price_asc': sort = { price: 1 }; break;
            case 'price_desc': sort = { price: -1 }; break;
            case 'rating': sort = { ratings: -1 }; break;
            case 'newest': sort = { createdAt: -1 }; break;
            case 'oldest': sort = { createdAt: 1 }; break;
            default: sort = { createdAt: -1 };
        }

        const [products, total] = await Promise.all([
            Product.find(filter)
                .populate('category', 'name slug')
                .sort(sort)
                .skip(skip)
                .limit(limit)
                .lean(),
            Product.countDocuments(filter)
        ]);

        const result = {
            products,
            pagination: {
                page,
                limit,
                total,
                pages: Math.ceil(total / limit)
            }
        };

        // Cache for 120 seconds
        await setCache(cacheKey, result, 120);

        res.json({ success: true, data: result });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching products',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};

// @desc    Get single product
// @route   GET /api/products/:id
exports.getProduct = async (req, res) => {
    try {
        const cacheKey = `product:${req.params.id}`;
        const cached = await getCache(cacheKey);
        if (cached) {
            return res.json({ success: true, data: cached, fromCache: true });
        }

        const product = await Product.findById(req.params.id)
            .populate('category', 'name slug')
            .lean();

        if (!product) {
            return res.status(404).json({ success: false, message: 'Product not found' });
        }

        await setCache(cacheKey, product, 120);

        res.json({ success: true, data: product });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching product',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};

// @desc    Create product
// @route   POST /api/products
exports.createProduct = async (req, res) => {
    try {
        const productData = {
            ...req.body,
            seller: req.user.id,
            sellerName: req.user.name || 'Admin'
        };

        const product = await Product.create(productData);

        // Invalidate product list cache
        await deleteCache('products:*');

        res.status(201).json({
            success: true,
            message: 'Product created successfully',
            data: product
        });
    } catch (error) {
        if (error.name === 'ValidationError') {
            const messages = Object.values(error.errors).map(e => e.message);
            return res.status(400).json({ success: false, message: messages.join('. ') });
        }
        res.status(500).json({
            success: false,
            message: 'Error creating product',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};

// @desc    Update product
// @route   PUT /api/products/:id
exports.updateProduct = async (req, res) => {
    try {
        let product = await Product.findById(req.params.id);
        if (!product) {
            return res.status(404).json({ success: false, message: 'Product not found' });
        }

        // Check ownership (admin can update any)
        if (req.user.role !== 'admin' && product.seller.toString() !== req.user.id) {
            return res.status(403).json({ success: false, message: 'Not authorized to update this product' });
        }

        product = await Product.findByIdAndUpdate(req.params.id, req.body, {
            new: true,
            runValidators: true
        }).lean();

        // Invalidate caches
        await deleteCache(`product:${req.params.id}`);
        await deleteCache('products:*');

        res.json({
            success: true,
            message: 'Product updated successfully',
            data: product
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error updating product',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};

// @desc    Delete product
// @route   DELETE /api/products/:id
exports.deleteProduct = async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);
        if (!product) {
            return res.status(404).json({ success: false, message: 'Product not found' });
        }

        if (req.user.role !== 'admin' && product.seller.toString() !== req.user.id) {
            return res.status(403).json({ success: false, message: 'Not authorized to delete this product' });
        }

        await Product.findByIdAndDelete(req.params.id);

        await deleteCache(`product:${req.params.id}`);
        await deleteCache('products:*');

        res.json({ success: true, message: 'Product deleted successfully' });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error deleting product',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};

// @desc    Get seller's own products
// @route   GET /api/products/seller/my-products
exports.getMyProducts = async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 20;
        const skip = (page - 1) * limit;

        const [products, total] = await Promise.all([
            Product.find({ seller: req.user.id })
                .populate('category', 'name slug')
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit)
                .lean(),
            Product.countDocuments({ seller: req.user.id })
        ]);

        res.json({
            success: true,
            data: {
                products,
                pagination: { page, limit, total, pages: Math.ceil(total / limit) }
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching your products',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};

// @desc    Get all products (admin)
// @route   GET /api/products/admin/all-products
exports.getAllProductsAdmin = async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 20;
        const skip = (page - 1) * limit;

        const [products, total] = await Promise.all([
            Product.find({})
                .populate('category', 'name slug')
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit)
                .lean(),
            Product.countDocuments({})
        ]);

        res.json({
            success: true,
            data: {
                products,
                pagination: { page, limit, total, pages: Math.ceil(total / limit) }
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching products',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};
