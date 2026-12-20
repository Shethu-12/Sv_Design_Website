import mongoose from "mongoose";
import { verifyMongoSrvUri } from "./mongo.js";

export async function connectToMongoDB() {
  const uri = process.env.MONGODB_URI?.trim();
  if (!uri) {
    throw new Error(
      "MONGODB_URI is not set. Add your MongoDB connection string to server/.env.",
    );
  }

  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  await verifyMongoSrvUri(uri);
  await mongoose.connect(uri, {
    serverSelectionTimeoutMS: Number(process.env.MONGODB_TIMEOUT_MS) || 10000,
  });

  console.log("You successfully connected to MongoDB!");
  return mongoose.connection;
}

export async function disconnectFromMongoDB() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
}
