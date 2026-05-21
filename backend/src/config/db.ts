import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';

let mongod: MongoMemoryServer | null = null;

export const connectDB = async () => {
  const connUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/devtrack';
  
  try {
    console.log(`Attempting connection to MongoDB at ${connUri}...`);
    // Set a short server selection timeout so it doesn't hang long if local DB is not running
    await mongoose.connect(connUri, {
      serverSelectionTimeoutMS: 2000,
    });
    console.log(`MongoDB Connected successfully to local database`);
  } catch (error) {
    console.log(`Could not connect to database at ${connUri}. Error: ${(error as Error).message}`);
    
    // Fallback to in-memory database in development mode
    if (process.env.NODE_ENV !== 'production') {
      console.log(`Starting in-memory MongoDB fallback server... (Note: First startup may take a moment to download/extract binary)`);
      try {
        mongod = await MongoMemoryServer.create();
        const uri = mongod.getUri();
        console.log(`In-memory MongoDB server started. Connecting to ${uri}...`);
        await mongoose.connect(uri);
        console.log(`Connected successfully to in-memory MongoDB!`);
      } catch (innerError) {
        console.error(`Failed to start/connect in-memory MongoDB:`, innerError);
        process.exit(1);
      }
    } else {
      console.error(`Production environment: local connection failed and fallback disabled. Exiting...`);
      process.exit(1);
    }
  }
};

export const disconnectDB = async () => {
  try {
    await mongoose.disconnect();
    if (mongod) {
      await mongod.stop();
    }
    console.log('Database disconnected successfully');
  } catch (error) {
    console.error(`Error disconnecting database:`, error);
  }
};
