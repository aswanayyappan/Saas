const proxyConfig = {
    '/api/auth': {
        target: `http://localhost:${process.env.AUTH_SERVICE_PORT || 3001}`,
        pathRewrite: { '^/api/auth': '/api/auth' }
    },
    '/api/products': {
        target: `http://localhost:${process.env.PRODUCT_SERVICE_PORT || 3002}`,
        pathRewrite: { '^/api/products': '/api/products' }
    },
    '/api/categories': {
        target: `http://localhost:${process.env.PRODUCT_SERVICE_PORT || 3002}`,
        pathRewrite: { '^/api/categories': '/api/categories' }
    },
    '/api/cart': {
        target: `http://localhost:${process.env.ORDER_SERVICE_PORT || 3003}`,
        pathRewrite: { '^/api/cart': '/api/cart' }
    },
    '/api/orders': {
        target: `http://localhost:${process.env.ORDER_SERVICE_PORT || 3003}`,
        pathRewrite: { '^/api/orders': '/api/orders' }
    },
    '/api/payments': {
        target: `http://localhost:${process.env.PAYMENT_SERVICE_PORT || 3004}`,
        pathRewrite: { '^/api/payments': '/api/payments' }
    },
    '/api/reviews': {
        target: `http://localhost:${process.env.NOTIFICATION_SERVICE_PORT || 3005}`,
        pathRewrite: { '^/api/reviews': '/api/reviews' }
    },
    '/api/admin': {
        target: `http://localhost:${process.env.AUTH_SERVICE_PORT || 3001}`,
        pathRewrite: { '^/api/admin': '/api/admin' }
    }
};

module.exports = proxyConfig;
