require('dotenv').config({ path: require('path').join(__dirname, '..', '..', '.env.example') });

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const connectDB = require('./config/db');
const createLogger = require('../../shared/logger');
const requestTimer = require('../../shared/requestTimer');
const { connectRedis } = require('../../shared/redis');
const productRoutes = require('./routes/productRoutes');
const categoryRoutes = require('./routes/categoryRoutes');

const app = express();
const logger = createLogger('product-service');

// Middleware
app.use(helmet());
app.use(cors());
app.use(compression());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(requestTimer(logger));

// Routes
app.use('/api/products', productRoutes);
app.use('/api/categories', categoryRoutes);

// Health Check
app.get('/health', (req, res) => {
    res.json({ success: true, service: 'product-service', timestamp: new Date().toISOString() });
});

// Error Handler
app.use((err, req, res, next) => {
    logger.error('Product service error:', err);
    res.status(500).json({
        success: false,
        message: 'Internal server error',
        error: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
});

const PORT = process.env.PRODUCT_SERVICE_PORT || 3002;

const startServer = async () => {
    await connectDB(process.env.MONGO_DB_PRODUCT || 'ecom_products');
    connectRedis();
    app.listen(PORT, () => {
        logger.info(`📦 Product Service running on port ${PORT}`);
    });
};

startServer();

module.exports = app;
