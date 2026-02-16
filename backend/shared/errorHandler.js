/**
 * Centralized Error Handler Middleware
 * Catches all errors thrown in controllers and returns standardized responses.
 * Frontend can always rely on: { success: false, message, errors }
 */

const errorHandler = (err, req, res, next) => {
    let statusCode = err.statusCode || 500;
    let message = err.message || 'Internal server error';
    let errors = null;

    // Mongoose Validation Error
    if (err.name === 'ValidationError') {
        statusCode = 422;
        message = 'Validation failed';
        errors = Object.values(err.errors).map(e => ({
            field: e.path,
            message: e.message,
            value: e.value
        }));
    }

    // Mongoose Duplicate Key
    if (err.code === 11000) {
        statusCode = 409;
        const field = Object.keys(err.keyValue)[0];
        message = `${field} already exists`;
        errors = [{ field, message: `This ${field} is already taken` }];
    }

    // Mongoose Cast Error (bad ObjectId)
    if (err.name === 'CastError') {
        statusCode = 400;
        message = `Invalid ${err.path}: ${err.value}`;
        errors = [{ field: err.path, message: `Invalid format for ${err.path}` }];
    }

    // JWT Errors
    if (err.name === 'JsonWebTokenError') {
        statusCode = 401;
        message = 'Invalid token. Please login again.';
    }

    if (err.name === 'TokenExpiredError') {
        statusCode = 401;
        message = 'Token expired. Please login again.';
    }

    // Stripe Errors
    if (err.type && err.type.startsWith('Stripe')) {
        statusCode = 402;
        message = err.message;
        errors = [{ field: 'payment', message: err.message }];
    }

    // Log in development
    if (process.env.NODE_ENV === 'development') {
        console.error(`[ERROR] ${statusCode} - ${message}`, err.stack);
    }

    res.status(statusCode).json({
        success: false,
        message,
        data: null,
        meta: null,
        errors
    });
};

/**
 * Async handler wrapper — eliminates try/catch in every controller.
 * Usage: router.get('/', asyncHandler(myController))
 */
const asyncHandler = (fn) => (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
};

/**
 * Custom AppError class for throwing typed errors
 */
class AppError extends Error {
    constructor(message, statusCode) {
        super(message);
        this.statusCode = statusCode;
        this.isOperational = true;
        Error.captureStackTrace(this, this.constructor);
    }
}

module.exports = { errorHandler, asyncHandler, AppError };
