require('dotenv').config({ path: require('path').join(__dirname, '..', '..', '.env.example') });

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const cookieParser = require('cookie-parser');
const connectDB = require('./config/db');
const createLogger = require('../../shared/logger');
const requestTimer = require('../../shared/requestTimer');
const authRoutes = require('./routes/authRoutes');
const adminRoutes = require('../../admin/routes/adminRoutes');

const app = express();
const logger = createLogger('auth-service');

// Middleware
app.use(helmet());
app.use(cors());
app.use(compression());
app.use(cookieParser());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(requestTimer(logger));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);

// Health Check
app.get('/health', (req, res) => {
    res.json({ success: true, service: 'auth-service', timestamp: new Date().toISOString() });
});

// Error Handler
app.use((err, req, res, next) => {
    logger.error('Auth service error:', err);
    res.status(500).json({
        success: false,
        message: 'Internal server error',
        error: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
});

const PORT = process.env.AUTH_SERVICE_PORT || 3001;

const startServer = async () => {
    await connectDB(process.env.MONGO_DB_AUTH || 'ecom_auth');
    app.listen(PORT, () => {
        logger.info(`🔐 Auth Service running on port ${PORT}`);
    });
};

startServer();

module.exports = app;
