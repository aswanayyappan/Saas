const Category = require('../models/Category');
const { setCache, getCache, deleteCache } = require('../../../shared/redis');

// @desc    Get all categories
// @route   GET /api/categories
exports.getCategories = async (req, res) => {
    try {
        const cached = await getCache('categories:all');
        if (cached) {
            return res.json({ success: true, data: cached, fromCache: true });
        }

        const categories = await Category.find({ isActive: true })
            .populate('parent', 'name slug')
            .sort({ name: 1 })
            .lean();

        await setCache('categories:all', categories, 300);

        res.json({ success: true, data: categories });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching categories',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};

// @desc    Get single category
// @route   GET /api/categories/:id
exports.getCategory = async (req, res) => {
    try {
        const category = await Category.findById(req.params.id)
            .populate('parent', 'name slug')
            .lean();

        if (!category) {
            return res.status(404).json({ success: false, message: 'Category not found' });
        }

        res.json({ success: true, data: category });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching category',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};

// @desc    Create category (Admin only)
// @route   POST /api/categories
exports.createCategory = async (req, res) => {
    try {
        const { name, description, image, parent } = req.body;

        const existing = await Category.findOne({
            name: { $regex: new RegExp(`^${name}$`, 'i') }
        });
        if (existing) {
            return res.status(400).json({ success: false, message: 'Category already exists' });
        }

        const category = await Category.create({ name, description, image, parent });

        await deleteCache('categories:*');

        res.status(201).json({
            success: true,
            message: 'Category created successfully',
            data: category
        });
    } catch (error) {
        if (error.name === 'ValidationError') {
            const messages = Object.values(error.errors).map(e => e.message);
            return res.status(400).json({ success: false, message: messages.join('. ') });
        }
        res.status(500).json({
            success: false,
            message: 'Error creating category',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};

// @desc    Update category (Admin only)
// @route   PUT /api/categories/:id
exports.updateCategory = async (req, res) => {
    try {
        const category = await Category.findByIdAndUpdate(req.params.id, req.body, {
            new: true,
            runValidators: true
        }).lean();

        if (!category) {
            return res.status(404).json({ success: false, message: 'Category not found' });
        }

        await deleteCache('categories:*');
        await deleteCache('products:*');

        res.json({
            success: true,
            message: 'Category updated successfully',
            data: category
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error updating category',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};

// @desc    Delete category (Admin only)
// @route   DELETE /api/categories/:id
exports.deleteCategory = async (req, res) => {
    try {
        const category = await Category.findById(req.params.id);
        if (!category) {
            return res.status(404).json({ success: false, message: 'Category not found' });
        }

        // Check for child categories
        const childCount = await Category.countDocuments({ parent: req.params.id });
        if (childCount > 0) {
            return res.status(400).json({
                success: false,
                message: `Cannot delete: ${childCount} subcategories exist. Remove them first.`
            });
        }

        await Category.findByIdAndDelete(req.params.id);

        await deleteCache('categories:*');
        await deleteCache('products:*');

        res.json({ success: true, message: 'Category deleted successfully' });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error deleting category',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};
