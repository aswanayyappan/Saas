const { Transform } = require('stream');
const Product = require('../models/Product');

const createCsvExportStream = () => {
    let isFirst = true;

    const transform = new Transform({
        objectMode: true,
        transform(product, encoding, callback) {
            try {
                if (isFirst) {
                    this.push('ID,Name,Seller,Price,Discount Price,Stock,Category,Rating,Reviews,Active,Created At\n');
                    isFirst = false;
                }

                const escapeCsv = (str) => {
                    if (typeof str !== 'string') return str;
                    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
                        return `"${str.replace(/"/g, '""')}"`;
                    }
                    return str;
                };

                const line = [
                    product._id,
                    escapeCsv(product.name),
                    escapeCsv(product.sellerName || ''),
                    product.price,
                    product.discountPrice || 0,
                    product.stock,
                    product.category?.name || '',
                    product.ratings,
                    product.numReviews,
                    product.isActive,
                    product.createdAt ? new Date(product.createdAt).toISOString() : ''
                ].join(',');

                callback(null, line + '\n');
            } catch (error) {
                callback(error);
            }
        }
    });

    return transform;
};

const streamProductsCsv = async (req, res) => {
    try {
        res.setHeader('Content-Type', 'text/csv');
        res.setHeader('Content-Disposition', 'attachment; filename=products-export.csv');

        const cursor = Product.find({})
            .populate('category', 'name')
            .lean()
            .cursor();

        const csvTransform = createCsvExportStream();

        cursor.pipe(csvTransform).pipe(res);

        cursor.on('error', (error) => {
            console.error('CSV export cursor error:', error);
            if (!res.headersSent) {
                res.status(500).json({ success: false, message: 'Export failed' });
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error exporting products',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};

module.exports = { streamProductsCsv };
