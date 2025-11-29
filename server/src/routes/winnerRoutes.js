const express = require("express");
const Vote = require("../models/Vote");
const VoteType = require("../models/VoteType");
const Winner = require("../models/Winner");
const User = require("../models/User");

const router = express.Router();

/**
 * GET ACTIVE VOTE TYPES
 */
router.get("/active", async (req, res) => {
  try {
    const active = await VoteType.find({ isActive: true });
    res.json(active);
  } catch (error) {
    console.error("Get active vote types error:", error);
    res.status(500).json({ message: "Server error" });
  }
});


/**
 * GET VOTE SUMMARY FOR A VOTE TYPE
 */
router.get("/summary/:voteTypeId/:intervalId", async (req, res) => {
  try {
    const { voteTypeId, intervalId } = req.params;

    // Get vote type
    const voteType = await VoteType.findById(voteTypeId).lean();
    if (!voteType) {
      return res.status(404).json({ message: "VoteType not found" });
    }

    // Total voters in this vote type (users assigned)
    const voters = voteType.voters.userIds;
    const totalVoters = voters.length;

    // Get all votes in this interval
    const votes = await Vote.find({
      voteTypeId,
      intervalId
    }).populate("voterId nomineeId");

    // List which voter has or hasn’t voted
    const voterStatus = await Promise.all(
      voters.map(async (userId) => {
        const user = await User.findById(userId);

        const vote = votes.find((v) => v.voterId._id.toString() === userId.toString());

        return {
          user: {
            id: user._id,
            name: user.name,
            role: user.role
          },
          hasVoted: !!vote,
          vote: user.role !== "EMPLOYEE" ? vote?.nomineeId?.name : null // employees hidden
        };
      })
    );

    // Nominee ranking
    const nomineeScores = {};

    votes.forEach((v) => {
      nomineeScores[v.nomineeId._id] =
        (nomineeScores[v.nomineeId._id] || 0) + v.points;
    });

    const ranking = Object.keys(nomineeScores)
      .map((id) => ({
        nomineeId: id,
        points: nomineeScores[id]
      }))
      .sort((a, b) => b.points - a.points);

    res.json({
      voteType,
      totalVoters,
      votesCount: votes.length,
      voterStatus,
      ranking
    });
  } catch (error) {
    console.error("Get vote summary error:", error);
    res.status(500).json({ message: "Server error" });
  }
});


/**
 * SELECT WINNER
 */
router.post("/select", async (req, res) => {
  try {
    const { voteTypeId, intervalId, winnerId, selectedBy, comment } = req.body;

    if (!comment) {
      return res.status(400).json({ message: "Comment is required" });
    }

    const exists = await Winner.findOne({ voteTypeId, intervalId });
    if (exists) {
      return res.status(400).json({ message: "Winner already selected" });
    }

    const winner = await Winner.create({
      voteTypeId,
      intervalId,
      winnerId,
      selectedBy,
      comment
    });

    res.json({ message: "Winner declared successfully", winner });
  } catch (error) {
    console.error("Select winner error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
