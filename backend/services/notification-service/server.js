require('dotenv').config({ path: require('path').join(__dirname, '..', '..', '.env.example') });

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const connectDB = require('./config/db');
const createLogger = require('../../shared/logger');
const requestTimer = require('../../shared/requestTimer');
const { connectRabbitMQ } = require('../../shared/rabbitmq');
const { startNotificationConsumer } = require('./consumers/notificationConsumer');
const reviewRoutes = require('./routes/reviewRoutes');

const app = express();
const logger = createLogger('notification-service');

// Middleware
app.use(helmet());
app.use(cors());
app.use(compression());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(requestTimer(logger));

// Routes
app.use('/api/reviews', reviewRoutes);

// Health Check
app.get('/health', (req, res) => {
    res.json({ success: true, service: 'notification-service', timestamp: new Date().toISOString() });
});

// Error Handler
app.use((err, req, res, next) => {
    logger.error('Notification service error:', err);
    res.status(500).json({
        success: false,
        message: 'Internal server error',
        error: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
});

const PORT = process.env.NOTIFICATION_SERVICE_PORT || 3005;

const startServer = async () => {
    await connectDB(process.env.MONGO_DB_NOTIFICATION || 'ecom_notifications');
    await connectRabbitMQ();
    startNotificationConsumer();
    app.listen(PORT, () => {
        logger.info(`🔔 Notification Service running on port ${PORT}`);
    });
};

startServer();

module.exports = app;
