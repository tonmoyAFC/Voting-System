const express = require("express");
const VoteType = require("../models/VoteType");
const { generateIntervalsForVoteType } = require("../utils/intervalGenerator");

const router = express.Router();

/**
 * CREATE VOTE TYPE
 */
router.post("/", async (req, res) => {
  try {
    const {
      name,
      locationIds,
      cycleType,
      timeframe,
      voters,
      nominees,
      points,
      createdBy
    } = req.body;

    // Basic validation
    if (!name || !locationIds || !cycleType || !timeframe || !voters || !nominees || !points) {
      return res.status(400).json({ message: "Missing required fields." });
    }

    // Create vote type
    const voteType = await VoteType.create({
      name,
      locationIds,
      cycleType,
      timeframe,
      voters,
      nominees,
      points,
      createdBy
    });

    // Auto-generate intervals
    await generateIntervalsForVoteType(voteType._id);

    res.status(201).json({
      message: "Vote type created successfully",
      voteType
    });

  } catch (error) {
    console.error("Create VoteType Error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

/**
 * GET ALL VOTE TYPES
 */
router.get("/", async (req, res) => {
  try {
    const voteTypes = await VoteType.find().sort({ createdAt: -1 });
    res.json(voteTypes);
  } catch (error) {
    console.error("Get VoteTypes Error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

/**
 * GET SINGLE VOTE TYPE
 */
router.get("/:id", async (req, res) => {
  try {
    const voteType = await VoteType.findById(req.params.id);

    if (!voteType) {
      return res.status(404).json({ message: "Vote type not found" });
    }

    res.json(voteType);

  } catch (error) {
    console.error("Get VoteType Error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

/**
 * UPDATE VOTE TYPE
 */
router.put("/:id", async (req, res) => {
  try {
    const {
      name,
      locationIds,
      cycleType,
      timeframe,
      voters,
      nominees,
      points
    } = req.body;

    const voteType = await VoteType.findByIdAndUpdate(
      req.params.id,
      {
        name,
        locationIds,
        cycleType,
        timeframe,
        voters,
        nominees,
        points
      },
      { new: true }
    );

    if (!voteType) {
      return res.status(404).json({ message: "Vote type not found" });
    }

    res.json({
      message: "Vote type updated successfully",
      voteType
    });

  } catch (error) {
    console.error("Update VoteType Error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

/**
 * DELETE VOTE TYPE
 */
router.delete("/:id", async (req, res) => {
  try {
    const voteType = await VoteType.findByIdAndDelete(req.params.id);

    if (!voteType) {
      return res.status(404).json({ message: "Vote type not found" });
    }

    res.json({ message: "Vote type deleted successfully" });

  } catch (error) {
    console.error("Delete VoteType Error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
