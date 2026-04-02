require("dotenv").config();
const express = require("express");
const cors = require("cors");
const path = require("path");
const mongoose = require("mongoose");

// Import database
const connectDB = require("./database/db");

// Import routes
const authRoutes = require("./routes/authRoutes");
const productRoutes = require("./routes/productRoutes");
const orderRoutes = require("./routes/orderRoutes");

// Import middleware
const { errorHandler } = require("./middleware/errorHandler");

// Initialize Express app
const app = express();

// Middleware
app.use(cors({
  origin: process.env.FRONTEND_URL || "http://localhost:3000",
  credentials: true,
}));
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));

// Serve static files from root and public directories
app.use(express.static(path.join(__dirname, "../..")));
app.use(express.static(path.join(__dirname, "../../public")));

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/products", productRoutes);
app.use("/api/orders", orderRoutes);

// Health check
app.get("/api/health", (req, res) => {
  res.status(200).json({ message: "Server is running", status: "OK" });
});

// Serve index.html for root and any non-API routes (SPA fallback)
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "../../index.html"));
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ message: "Route not found" });
});

// Error handling middleware
app.use(errorHandler);

// Start server
const PORT = process.env.PORT || 5000;

const start = async () => {
  try {
    // Connect to MongoDB
    await connectDB();
    
    app.listen(PORT, () => {
      console.log(`
    🌾 AgriConnect Server Running
    ===============================
    Server started on port ${PORT}
    Environment: ${process.env.NODE_ENV}
    MongoDB: ${process.env.MONGODB_URI || "mongodb://localhost:27017/agriconnect"}
    Frontend URL: ${process.env.FRONTEND_URL}
    
    API Endpoints:
    - POST   /api/auth/signup
    - POST   /api/auth/login
    - GET    /api/auth/profile
    - PUT    /api/auth/profile
    - GET    /api/products
    - GET    /api/products/:id
    - POST   /api/products
    - PUT    /api/products/:id
    - DELETE /api/products/:id
    - POST   /api/orders
    - GET    /api/orders/buyer/orders
    - GET    /api/orders/seller/orders
    - GET    /api/orders/:id
    - PUT    /api/orders/:id/status
      `);
    });
  } catch (error) {
    console.error("❌ Failed to start server:", error);
    process.exit(1);
  }
};

start();

// Graceful shutdown
process.on("SIGTERM", () => {
  console.log("SIGTERM signal received: closing HTTP server");
  mongoose.connection.close();
  process.exit(0);
});
