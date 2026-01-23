const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");

const app = express();

// CORS
app.use(
  cors({
    origin: [
      "https://sridineshinterirosshop.netlify.app",
      "http://localhost:3000",
    ],
    credentials: true,
  }),
);

app.use(express.json());

// MongoDB Connection
const MONGODB_URI =
  process.env.MONGODB_URI ||
  "mongodb+srv://dineshkumar4275:2Kcandy427585@mongo-tutorial.nlajwc6.mongodb.net/taskmanager?retryWrites=true&w=majority";

mongoose
  .connect(MONGODB_URI)
  .then(() => console.log("✅ MongoDB Connected"))
  .catch((err) => console.log("❌ MongoDB Error:", err.message));

// Simple route
app.get("/api/tasks", (req, res) => {
  res.json([
    { id: 1, title: "Test Task 1", completed: false },
    { id: 2, title: "Test Task 2", completed: true },
  ]);
});

app.get("/health", (req, res) => {
  res.json({
    status: "OK",
    database:
      mongoose.connection.readyState === 1 ? "connected" : "disconnected",
  });
});

app.get("/", (req, res) => {
  res.json({ message: "Task Manager API", status: "running" });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});
