const mongoose = require('mongoose');

let memoryServer = null;

async function connectDB() {
  const uri = process.env.MONGODB_URI;

  if (uri && process.env.USE_IN_MEMORY_DB !== 'true') {
    await mongoose.connect(uri);
    console.log('Connected to MongoDB');
    return { mode: 'mongodb', uri };
  }

  // Fallback to in-memory MongoDB for local development / testing without an external mongod daemon
  const { MongoMemoryServer } = require('mongodb-memory-server');
  memoryServer = await MongoMemoryServer.create();
  const memUri = memoryServer.getUri();
  await mongoose.connect(memUri);
  console.log('Connected to MongoDB (in-memory instance)');
  return { mode: 'memory', uri: memUri };
}

async function disconnectDB() {
  await mongoose.disconnect();
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
}

module.exports = { connectDB, disconnectDB };
