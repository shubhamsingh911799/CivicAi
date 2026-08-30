const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const seedDemoAccounts = require('../utils/seed_demo');

let mongoMemoryServer = null;

const connectDB = async () => {
  const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/civic_ai';
  try {
    const conn = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 2000 // Fast failover to In-Memory DB if local mongod is offline
    });
    console.log(`[MongoDB] Connected successfully to target database: ${conn.connection.host}`);
    await seedDemoAccounts();
    return true;
  } catch (error) {
    console.warn(`[MongoDB] Primary database connection offline (${error.message}).`);
    console.log('[MongoDB] Initializing In-Memory MongoDB Server for seamless demonstration & local development...');
    
    try {
      mongoMemoryServer = await MongoMemoryServer.create();
      const inMemoryUri = mongoMemoryServer.getUri();
      await mongoose.connect(inMemoryUri);
      console.log('[MongoDB] In-Memory Database online and active!');
      await seedDemoAccounts();
      return true;
    } catch (memError) {
      console.error('[MongoDB] Critical: Failed to start In-Memory database:', memError.message);
      return false;
    }
  }
};

module.exports = connectDB;
