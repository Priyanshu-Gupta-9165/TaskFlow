const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

let mongoServer;

const connectDB = async () => {
  try {
    // Try connecting to external MongoDB first
    const externalUri = process.env.MONGODB_URI;

    try {
      if (externalUri) {
        const conn = await mongoose.connect(externalUri, {
          serverSelectionTimeoutMS: 3000
        });
        console.log(`MongoDB Connected: ${conn.connection.host}`);
        return;
      }
    } catch (err) {
      console.log('External MongoDB not available, using in-memory server...');
    }

    // Fall back to in-memory MongoDB
    mongoServer = await MongoMemoryServer.create();
    const uri = mongoServer.getUri();
    const conn = await mongoose.connect(uri);
    console.log(`MongoDB In-Memory Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;
