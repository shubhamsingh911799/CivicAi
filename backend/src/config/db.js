const mongoose = require('mongoose');

const connectDB = async () => {
  const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/civic_ai';
  try {
    const conn = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 3000 // Timeout fast if local DB isn't running in Phase 1
    });
    console.log(`[MongoDB] Connected successfully: ${conn.connection.host}`);
    return true;
  } catch (error) {
    console.warn(`[MongoDB] Warning: Database connection offline or failed: ${error.message}`);
    console.warn('[MongoDB] Note: Express server will continue running Phase 1 health endpoints.');
    return false;
  }
};

module.exports = connectDB;
