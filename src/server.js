const express = require("express");
const cors = require("cors");
const rateLimit = require("express-rate-limit");
require("dotenv").config();
const mongoose = require("mongoose");
const taskRoutes = require("./routes/tasks");

const app = express();

// MongoDB Connection
const connectDB = async () => {
  try {
    console.log("Connecting to MongoDB Atlas...");

    if (!process.env.MONGODB_URI) {
      throw new Error("MONGODB_URI is not defined in environment variables");
    }

    // Test connection
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("✅ MongoDB Atlas Connected Successfully!");

    // Listen for connection events
    mongoose.connection.on("connected", () => {
      console.log(`✅ Database: ${mongoose.connection.name}`);
    });

    mongoose.connection.on("error", (err) => {
      console.error(`❌ MongoDB Connection Error: ${err.message}`);
    });

    mongoose.connection.on("disconnected", () => {
      console.log("⚠️  MongoDB disconnected");
    });
  } catch (error) {
    console.error(`❌ MongoDB Connection Failed: ${error.message}`);

    // Provide helpful error messages
    if (error.name === "MongoParseError") {
      console.log("Check your MongoDB connection string format");
    } else if (error.name === "MongoNetworkError") {
      console.log("Network error - check your internet connection");
      console.log("Make sure your IP is whitelisted in MongoDB Atlas");
    }

    // For development, continue without MongoDB
    console.log("Running in fallback mode (in-memory storage)");
  }
};

// Connect to database
connectDB();

// Rate limiting
const limiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  max: 100,
});

// Middleware
app.use(limiter);
app.use(
  cors({
    origin: process.env.CORS_ORIGIN || "http://localhost:3000",
    credentials: true,
  }),
);
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

// Routes
app.use("/api/tasks", taskRoutes);

// Health check endpoint
app.get("/health", (req, res) => {
  const dbStatus =
    mongoose.connection.readyState === 1 ? "connected" : "disconnected";

  res.json({
    status: "OK",
    database: dbStatus,
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || "development",
  });
});

// Root route
app.get("/", (req, res) => {
  res.json({
    message: "Task Manager API",
    version: "1.0.0",
    status: "running",
    endpoints: {
      tasks: "/api/tasks",
      health: "/health",
    },
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    message: "Something went wrong!",
    error: process.env.NODE_ENV === "development" ? err.message : undefined,
  });
});

// 404 handler
app.use("*", (req, res) => {
  res.status(404).json({
    message: "Route not found",
    availableRoutes: ["/", "/health", "/api/tasks"],
  });
});

// Start server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`
    🚀 Server running on port ${PORT}
    🌐 Environment: ${process.env.NODE_ENV || "development"}
    🌐 CORS Origin: ${process.env.CORS_ORIGIN || "http://localhost:3000"}
    📍 URL: http://localhost:${PORT}
  `);

  // Check database connection status
  if (mongoose.connection.readyState === 1) {
    console.log(`✅ MongoDB: Connected to ${mongoose.connection.name}`);
  } else {
    console.log(
      `⚠️  MongoDB: Connecting... (State: ${mongoose.connection.readyState})`,
    );
  }
});
