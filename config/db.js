const mongoose = require('mongoose');

let isConnecting = false;

const connectDB = async () => {
  if (mongoose.connection.readyState === 1) {
    return; // already connected
  }
  if (isConnecting) {
    return; // connection in progress
  }
  try {
    isConnecting = true;
    const uri = process.env.MONGO_URI || 'mongodb://localhost:27017/kachabazar-auth';
    const dbName = process.env.MONGO_DB_NAME || (uri.includes('/') ? uri.split('/').pop().split('?')[0] : 'kachabazar-auth');
    await mongoose.connect(uri, {
      dbName,
      serverSelectionTimeoutMS: 10000,
      maxPoolSize: 5,
    });
    console.log('MongoDB connected');
  } catch (err) {
    console.error('MongoDB connection error', err);
    throw err;
  } finally {
    isConnecting = false;
  }
};

module.exports = { connectDB };
