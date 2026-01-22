const mongoose = require("mongoose");
require("dotenv").config();

const connectDB = async () => {
  try {
    console.log("Connecting to MongoDB Atlas...");

    // Make sure MONGODB_URI is defined
    if (!process.env.MONGODB_URI) {
      throw new Error("MONGODB_URI is not defined in .env file");
    }

    const conn = await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
      serverSelectionTimeoutMS: 5000, // Timeout after 5 seconds
      socketTimeoutMS: 45000, // Close sockets after 45 seconds of inactivity
    });

    console.log(`✅ MongoDB Atlas Connected: ${conn.connection.host}`);
    console.log(`✅ Database: ${conn.connection.name}`);
    return conn;
  } catch (error) {
    console.error(`❌ MongoDB Connection Error: ${error.message}`);
    console.log("\nTroubleshooting:");
    console.log("1. Check if .env file exists and has MONGODB_URI");
    console.log("2. Verify MongoDB Atlas connection string");
    console.log("3. Check if your IP is whitelisted in MongoDB Atlas");
    console.log("4. Make sure cluster is running");

    // Exit with failure
    process.exit(1);
  }
};

// Export the function
module.exports = connectDB;
