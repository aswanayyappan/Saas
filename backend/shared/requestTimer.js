const requestTimer = (logger) => {
    return (req, res, next) => {
        const start = Date.now();

        res.on('finish', () => {
            const duration = Date.now() - start;
            const logData = {
                method: req.method,
                url: req.originalUrl,
                statusCode: res.statusCode,
                duration: `${duration}ms`
            };

            if (duration > 1000) {
                logger.warn('Slow request detected', logData);
            } else {
                logger.info('Request completed', logData);
            }
        });

        next();
    };
};

module.exports = requestTimer;
