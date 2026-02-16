require('dotenv').config({ path: require('path').join(__dirname, '..', '.env.example') });

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const rateLimit = require('express-rate-limit');
const { createProxyMiddleware } = require('http-proxy-middleware');
const createLogger = require('../shared/logger');
const requestTimer = require('../shared/requestTimer');
const proxyConfig = require('./proxyConfig');

const app = express();
const logger = createLogger('gateway');

// Security & Performance Middleware
app.use(helmet());
app.use(cors({
    origin: process.env.CLIENT_URL || 'http://localhost:3000',
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(compression());

// Rate Limiting
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 200,
    message: {
        success: false,
        message: 'Too many requests. Please try again later.'
    },
    standardHeaders: true,
    legacyHeaders: false
});
app.use(limiter);

// Request Timer
app.use(requestTimer(logger));

// Health Check
app.get('/health', (req, res) => {
    res.json({
        success: true,
        message: 'API Gateway is running',
        timestamp: new Date().toISOString(),
        services: Object.keys(proxyConfig).map(path => ({
            path,
            target: proxyConfig[path].target
        }))
    });
});

// Setup Proxy Routes
Object.entries(proxyConfig).forEach(([path, config]) => {
    app.use(path, createProxyMiddleware({
        target: config.target,
        changeOrigin: true,
        pathRewrite: config.pathRewrite,
        on: {
            proxyReq: (proxyReq, req) => {
                if (req.headers.authorization) {
                    proxyReq.setHeader('Authorization', req.headers.authorization);
                }
                logger.debug(`Proxying ${req.method} ${req.originalUrl} -> ${config.target}`);
            },
            error: (err, req, res) => {
                logger.error(`Proxy error for ${req.originalUrl}:`, err.message);
                if (!res.headersSent) {
                    res.status(502).json({
                        success: false,
                        message: 'Service unavailable. Please try again later.'
                    });
                }
            }
        }
    }));
});

// 404 Handler
app.use('*', (req, res) => {
    res.status(404).json({
        success: false,
        message: `Route ${req.originalUrl} not found`
    });
});

// Error Handler
app.use((err, req, res, next) => {
    logger.error('Gateway error:', err);
    res.status(500).json({
        success: false,
        message: 'Internal gateway error'
    });
});

const PORT = process.env.GATEWAY_PORT || 3000;

app.listen(PORT, () => {
    logger.info(`🚀 API Gateway running on port ${PORT}`);
    logger.info(`📡 Proxying to ${Object.keys(proxyConfig).length} services`);
});

module.exports = app;
