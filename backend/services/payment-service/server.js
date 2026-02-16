require('dotenv').config({ path: require('path').join(__dirname, '..', '..', '.env.example') });

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const connectDB = require('./config/db');
const createLogger = require('../../shared/logger');
const requestTimer = require('../../shared/requestTimer');
const { connectRabbitMQ } = require('../../shared/rabbitmq');
const { startPaymentConsumer } = require('./consumers/paymentConsumer');
const paymentRoutes = require('./routes/paymentRoutes');

const app = express();
const logger = createLogger('payment-service');

// Middleware
app.use(helmet());
app.use(cors());
app.use(compression());

// IMPORTANT: Stripe webhook needs raw body, so we handle JSON parsing per-route
app.use((req, res, next) => {
    if (req.originalUrl === '/api/payments/webhook') {
        next(); // Skip json parsing for webhook
    } else {
        express.json({ limit: '10mb' })(req, res, next);
    }
});
app.use(express.urlencoded({ extended: true }));
app.use(requestTimer(logger));

// Routes
app.use('/api/payments', paymentRoutes);

// Health Check
app.get('/health', (req, res) => {
    res.json({ success: true, service: 'payment-service', timestamp: new Date().toISOString() });
});

// Error Handler
app.use((err, req, res, next) => {
    logger.error('Payment service error:', err);
    res.status(500).json({
        success: false,
        message: 'Internal server error',
        error: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
});

const PORT = process.env.PAYMENT_SERVICE_PORT || 3004;

const startServer = async () => {
    await connectDB(process.env.MONGO_DB_PAYMENT || 'ecom_payments');
    await connectRabbitMQ();
    startPaymentConsumer();
    app.listen(PORT, () => {
        logger.info(`💳 Payment Service running on port ${PORT}`);
    });
};

startServer();

module.exports = app;
