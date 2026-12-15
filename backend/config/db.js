
import mongoose from "mongoose";
import dns from "node:dns";

// Use Google's DNS for Node.js SRV lookups
dns.setServers(["8.8.8.8", "8.8.4.4"]);

export async function connectDB() {
  const mongoUri = process.env.MONGODB_URI;

  if (!mongoUri) {
    throw new Error("MONGODB_URI is missing in .env");
  }

  try {
    console.log("Connecting to MongoDB Atlas...");

    await mongoose.connect(mongoUri, {
      dbName: process.env.MONGODB_DB_NAME || "automate_ai",
      serverSelectionTimeoutMS: 15000,
    });

    console.log("MongoDB connected successfully!");
    console.log("Database:", mongoose.connection.name);

  } catch (error) {
    console.error("MongoDB connection failed:", error);
    throw error;
  }
}