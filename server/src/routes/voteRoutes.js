const express = require("express");
const Vote = require("../models/Vote");
const VoteType = require("../models/VoteType");
const router = express.Router();

/**
 * GET AVAILABLE VOTE TYPES FOR USER
 */
router.get("/available/:userId", async (req, res) => {
  try {
    const { userId } = req.params;

    // Get vote types where this user is a voter
    const voteTypes = await VoteType.find({
      "voters.userIds": userId
    });

    res.json(voteTypes);
  } catch (error) {
    console.error("Get available vote types error:", error);
    res.status(500).json({ message: "Server error" });
  }
});


/**
 * CAST VOTE
 */
router.post("/", async (req, res) => {
  try {
    const { voterId, nomineeId, voteTypeId, intervalId, locationId, points } = req.body;

    // Prevent voting for self
    if (voterId === nomineeId) {
      return res.status(400).json({ message: "You cannot vote for yourself" });
    }

    // Prevent multiple votes in same interval
    const existingVote = await Vote.findOne({
      voterId,
      voteTypeId,
      intervalId
    });

    if (existingVote) {
      return res.status(400).json({ message: "You have already voted" });
    }

    const vote = await Vote.create({
      voterId,
      nomineeId,
      voteTypeId,
      intervalId,
      locationId,
      points
    });

    res.status(201).json({
      message: "Vote submitted successfully",
      vote
    });

  } catch (error) {
    console.error("Cast vote error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
