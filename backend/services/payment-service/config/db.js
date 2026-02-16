const mongoose = require('mongoose');

const connectDB = async (dbName) => {
    try {
        const uri = `${process.env.MONGO_URI}/${dbName}?authSource=admin`;
        const conn = await mongoose.connect(uri);
        console.log(`✅ MongoDB connected: ${dbName} @ ${conn.connection.host}`);
        return conn;
    } catch (error) {
        console.error(`MongoDB connection failed for ${dbName}:`, error.message);
        process.exit(1);
    }
};

module.exports = connectDB;
