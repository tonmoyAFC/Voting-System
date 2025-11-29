const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const connectDB = require("./config/db");
const locationRoutes = require("./routes/locationRoutes");
const voteTypeRoutes = require("./routes/voteTypeRoutes");
const voteRoutes = require("./routes/voteRoutes");
const winnerRoutes = require("./routes/winnerRoutes");
const reportsRoutes = require("./routes/reportsRoutes");



// Routes
const authRoutes = require("./routes/authRoutes");


dotenv.config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// DB connection
connectDB();

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/locations", locationRoutes);
app.use("/api/vote-types", voteTypeRoutes);
app.use("/api/votes", voteRoutes);
app.use("/api/winners", winnerRoutes);
app.use("/api/reports", reportsRoutes);







// Test route
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", message: "Server is running" });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
});
