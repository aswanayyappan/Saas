const jwt = require('jsonwebtoken');

/**
 * Authenticate middleware
 * Supports BOTH:
 *   1. Authorization: Bearer <token>  (for SPAs, mobile apps)
 *   2. httpOnly cookie 'token'        (for SSR, Next.js)
 *
 * Frontend can use either method — both work seamlessly.
 */
const authenticate = (req, res, next) => {
    try {
        let token;

        // Priority 1: Bearer token in Authorization header
        const authHeader = req.headers.authorization;
        if (authHeader && authHeader.startsWith('Bearer ')) {
            token = authHeader.split(' ')[1];
        }

        // Priority 2: httpOnly cookie
        if (!token && req.cookies && req.cookies.token) {
            token = req.cookies.token;
        }

        if (!token || token === 'none') {
            return res.status(401).json({
                success: false,
                message: 'Access denied. No token provided.',
                data: null,
                meta: null,
                errors: null
            });
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded;
        next();
    } catch (error) {
        if (error.name === 'TokenExpiredError') {
            return res.status(401).json({
                success: false,
                message: 'Token expired. Please login again.',
                data: null,
                meta: null,
                errors: null
            });
        }
        return res.status(401).json({
            success: false,
            message: 'Invalid token.',
            data: null,
            meta: null,
            errors: null
        });
    }
};

const authorize = (...roles) => {
    return (req, res, next) => {
        if (!req.user) {
            return res.status(401).json({
                success: false,
                message: 'Authentication required.',
                data: null,
                meta: null,
                errors: null
            });
        }

        if (!roles.includes(req.user.role)) {
            return res.status(403).json({
                success: false,
                message: `Access denied. Required role(s): ${roles.join(', ')}`,
                data: null,
                meta: null,
                errors: null
            });
        }

        next();
    };
};

module.exports = { authenticate, authorize };
