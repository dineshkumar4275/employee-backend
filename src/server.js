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

    await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,
    });

    console.log(`✅ MongoDB Atlas Connected: ${mongoose.connection.host}`);
    console.log(`✅ Database: ${mongoose.connection.name}`);
  } catch (error) {
    console.error(`❌ MongoDB Connection Error: ${error.message}`);

    // More specific error messages
    if (error.message.includes("ENOTFOUND")) {
      console.log("Network error: Cannot connect to MongoDB Atlas cluster");
      console.log(
        "Check your internet connection and MongoDB Atlas cluster status",
      );
    } else if (error.message.includes("Authentication failed")) {
      console.log(
        "Authentication failed: Check username/password in MONGODB_URI",
      );
    } else if (error.message.includes("bad auth")) {
      console.log("Bad auth: Make sure the username/password are correct");
    } else if (error.message.includes("timed out")) {
      console.log(
        "Connection timeout: Check your IP whitelist in MongoDB Atlas",
      );
      console.log("Add 0.0.0.0/0 to Network Access for testing");
    }

    // Exit for production, continue for development
    if (process.env.NODE_ENV === "production") {
      process.exit(1);
    }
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

// Health check with DB status
app.get("/health", (req, res) => {
  const dbStatus =
    mongoose.connection.readyState === 1 ? "connected" : "disconnected";

  res.json({
    status: "OK",
    timestamp: new Date().toISOString(),
    database: dbStatus,
    environment: process.env.NODE_ENV || "development",
  });
});

// Root route
app.get("/", (req, res) => {
  const dbStatus =
    mongoose.connection.readyState === 1 ? "connected" : "disconnected";

  res.json({
    message: "Task Manager API",
    version: "1.0.0",
    database: dbStatus,
    endpoints: {
      tasks: "/api/tasks",
      health: "/health",
    },
  });
});

// Error handling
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

// Get port and start server
const PORT = process.env.PORT || 5000;

app.listen(PORT, "0.0.0.0", () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`🌐 Environment: ${process.env.NODE_ENV || "development"}`);
  console.log(
    `🌐 CORS Origin: ${process.env.CORS_ORIGIN || "http://localhost:3000"}`,
  );
  console.log(
    `🌐 MongoDB: ${mongoose.connection.readyState === 1 ? "Connected" : "Connecting..."}`,
  );
});
