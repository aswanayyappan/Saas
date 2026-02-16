const Review = require('../models/Review');

// @desc    Add review for a product
// @route   POST /api/reviews/:productId
exports.addReview = async (req, res) => {
    try {
        const { rating, title, comment } = req.body;

        if (!rating || !comment) {
            return res.status(400).json({
                success: false,
                message: 'Rating and comment are required'
            });
        }

        // Check if user already reviewed this product
        const existing = await Review.findOne({
            user: req.user.id,
            product: req.params.productId
        });

        if (existing) {
            return res.status(400).json({
                success: false,
                message: 'You have already reviewed this product'
            });
        }

        const review = await Review.create({
            user: req.user.id,
            userName: req.user.name || 'Customer',
            product: req.params.productId,
            rating,
            title,
            comment
        });

        res.status(201).json({
            success: true,
            message: 'Review added successfully',
            data: review
        });
    } catch (error) {
        if (error.code === 11000) {
            return res.status(400).json({
                success: false,
                message: 'You have already reviewed this product'
            });
        }
        res.status(500).json({
            success: false,
            message: 'Error adding review',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};

// @desc    Get reviews for a product
// @route   GET /api/reviews/:productId
exports.getProductReviews = async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const skip = (page - 1) * limit;

        const filter = { product: req.params.productId };

        const [reviews, total] = await Promise.all([
            Review.find(filter)
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit)
                .lean(),
            Review.countDocuments(filter)
        ]);

        // Calculate average rating
        const stats = await Review.aggregate([
            { $match: { product: require('mongoose').Types.ObjectId.createFromHexString(req.params.productId) } },
            {
                $group: {
                    _id: null,
                    avgRating: { $avg: '$rating' },
                    totalReviews: { $sum: 1 },
                    ratings: {
                        $push: '$rating'
                    }
                }
            }
        ]);

        const ratingStats = stats[0] || { avgRating: 0, totalReviews: 0 };

        res.json({
            success: true,
            data: {
                reviews,
                stats: {
                    avgRating: Math.round(ratingStats.avgRating * 10) / 10,
                    totalReviews: ratingStats.totalReviews
                },
                pagination: { page, limit, total, pages: Math.ceil(total / limit) }
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching reviews',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};

// @desc    Delete review
// @route   DELETE /api/reviews/:id
exports.deleteReview = async (req, res) => {
    try {
        const review = await Review.findById(req.params.id);
        if (!review) {
            return res.status(404).json({ success: false, message: 'Review not found' });
        }

        // Only owner or admin can delete
        if (review.user.toString() !== req.user.id && req.user.role !== 'admin') {
            return res.status(403).json({ success: false, message: 'Not authorized' });
        }

        await Review.findByIdAndDelete(req.params.id);

        res.json({ success: true, message: 'Review deleted successfully' });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error deleting review',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};
