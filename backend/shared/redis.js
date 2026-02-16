const Redis = require('ioredis');

let client = null;

const connectRedis = () => {
    client = new Redis({
        host: process.env.REDIS_HOST || 'localhost',
        port: process.env.REDIS_PORT || 6379,
        retryStrategy: (times) => {
            const delay = Math.min(times * 500, 5000);
            return delay;
        },
        maxRetriesPerRequest: 3
    });

    client.on('connect', () => {
        console.log('✅ Redis connected');
    });

    client.on('error', (err) => {
        console.error('Redis error:', err.message);
    });

    return client;
};

const getRedisClient = () => {
    if (!client) {
        return connectRedis();
    }
    return client;
};

const setCache = async (key, data, ttl = 120) => {
    try {
        const redis = getRedisClient();
        await redis.setex(key, ttl, JSON.stringify(data));
    } catch (error) {
        console.error('Redis SET error:', error.message);
    }
};

const getCache = async (key) => {
    try {
        const redis = getRedisClient();
        const data = await redis.get(key);
        return data ? JSON.parse(data) : null;
    } catch (error) {
        console.error('Redis GET error:', error.message);
        return null;
    }
};

const deleteCache = async (pattern) => {
    try {
        const redis = getRedisClient();
        const keys = await redis.keys(pattern);
        if (keys.length > 0) {
            await redis.del(...keys);
        }
    } catch (error) {
        console.error('Redis DELETE error:', error.message);
    }
};

module.exports = {
    connectRedis,
    getRedisClient,
    setCache,
    getCache,
    deleteCache
};
