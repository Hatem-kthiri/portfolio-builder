// ============================================
// 1. server.js - Point d'entrée principal
// ============================================
const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const connectDB = require("./config/db");
const errorHandler = require("./Middlewares/errorHandler");

dotenv.config();

const app = express();

// Connexion à MongoDB
connectDB();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use("/api/auth", require("./routes/Auth"));
app.use("/api/portfolio", require("./routes/Portfolio"));
app.use("/api/admin", require("./routes/Admin"));

// Route de test
app.get("/", (req, res) => {
  res.json({ message: "Portfolio Builder API" });
});

// Middleware de gestion d'erreurs
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});
