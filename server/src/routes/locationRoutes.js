const express = require("express");
const Location = require("../models/Location");

const router = express.Router();

// Create a new location
router.post("/", async (req, res) => {
  try {
    const { name, code } = req.body;

    if (!name || !code) {
      return res.status(400).json({ message: "Name and code are required" });
    }

    const exists = await Location.findOne({ $or: [{ name }, { code }] });
    if (exists) {
      return res
        .status(400)
        .json({ message: "Location name or code already exists" });
    }

    const location = await Location.create({ name, code });

    return res.status(201).json({
      message: "Location created successfully",
      location,
    });
  } catch (error) {
    console.error("Location create error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// Get all locations
router.get("/", async (req, res) => {
  try {
    const locations = await Location.find().sort({ createdAt: -1 });
    return res.json(locations);
  } catch (error) {
    console.error("Get locations error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// Update a location
router.put("/:id", async (req, res) => {
  try {
    const { name, code } = req.body;

    const location = await Location.findByIdAndUpdate(
      req.params.id,
      { name, code },
      { new: true }
    );

    return res.json({
      message: "Location updated successfully",
      location,
    });
  } catch (error) {
    console.error("Location update error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// Delete a location
router.delete("/:id", async (req, res) => {
  try {
    await Location.findByIdAndDelete(req.params.id);

    return res.json({ message: "Location deleted successfully" });
  } catch (error) {
    console.error("Location delete error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
