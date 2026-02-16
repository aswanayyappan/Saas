/**
 * Standardized API Response Helper
 * Ensures all services return consistent JSON shape for frontend consumption.
 *
 * Every response follows:
 * {
 *   success: boolean,
 *   message: string,
 *   data: any | null,
 *   meta: { pagination, fromCache, ... } | null,
 *   errors: [] | null
 * }
 */

class ApiResponse {
    static success(res, { data = null, message = 'Success', statusCode = 200, meta = null }) {
        return res.status(statusCode).json({
            success: true,
            message,
            data,
            meta,
            errors: null
        });
    }

    static created(res, { data = null, message = 'Created successfully' }) {
        return ApiResponse.success(res, { data, message, statusCode: 201 });
    }

    static paginated(res, { data, page, limit, total, message = 'Success' }) {
        return res.status(200).json({
            success: true,
            message,
            data,
            meta: {
                pagination: {
                    page,
                    limit,
                    total,
                    pages: Math.ceil(total / limit),
                    hasNext: page < Math.ceil(total / limit),
                    hasPrev: page > 1
                }
            },
            errors: null
        });
    }

    static error(res, { message = 'Something went wrong', statusCode = 500, errors = null }) {
        return res.status(statusCode).json({
            success: false,
            message,
            data: null,
            meta: null,
            errors
        });
    }

    static badRequest(res, message = 'Bad request', errors = null) {
        return ApiResponse.error(res, { message, statusCode: 400, errors });
    }

    static unauthorized(res, message = 'Unauthorized') {
        return ApiResponse.error(res, { message, statusCode: 401 });
    }

    static forbidden(res, message = 'Forbidden') {
        return ApiResponse.error(res, { message, statusCode: 403 });
    }

    static notFound(res, message = 'Resource not found') {
        return ApiResponse.error(res, { message, statusCode: 404 });
    }

    static validationError(res, errors) {
        return ApiResponse.error(res, {
            message: 'Validation failed',
            statusCode: 422,
            errors
        });
    }
}

module.exports = ApiResponse;
