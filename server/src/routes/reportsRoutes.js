const express = require("express");
const VoteType = require("../models/VoteType");
const VoteInterval = require("../models/VoteInterval");
const Vote = require("../models/Vote");
const User = require("../models/User");

const router = express.Router();

/**
 * GET ALL VOTE TYPES (for dropdown)
 */
router.get("/vote-types", async (req, res) => {
  try {
    const list = await VoteType.find().sort({ createdAt: -1 });
    res.json(list);
  } catch (error) {
    console.error("Report vote types error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

/**
 * GET ALL INTERVALS FOR A VOTE TYPE
 */
router.get("/intervals/:voteTypeId", async (req, res) => {
  try {
    const { voteTypeId } = req.params;

    const intervals = await VoteInterval.find({
      voteTypeId,
      status: "PUBLISHED"
    })
      .populate("locationId")
      .sort({ startDate: -1 });

    res.json(intervals);

  } catch (error) {
    console.error("Report intervals error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

/**
 * GET FULL INTERVAL REPORT
 */
router.get("/details/:intervalId", async (req, res) => {
  try {
    const { intervalId } = req.params;

    const interval = await VoteInterval.findById(intervalId)
      .populate("voteTypeId")
      .populate("locationId")
      .populate("winnerId");

    if (!interval) {
      return res.status(404).json({ message: "Interval not found" });
    }

    const voteType = interval.voteTypeId;

    // Eligible voters
    let voters = [];

    if (voteType.voters.type === "ROLE") {
      voters = await User.find({
        role: { $in: voteType.voters.roles },
        locationIds: interval.locationId
      });
    } else {
      voters = await User.find({
        _id: { $in: voteType.voters.userIds }
      });
    }

    const totalVoters = voters.length;

    // Votes for this interval
    const votes = await Vote.find({ intervalId }).populate("nomineeId");

    // Participation list
    const votedIds = votes.map(v => String(v.voterId));

    const voterList = voters.map(v => ({
      id: v._id,
      name: v.name,
      voted: votedIds.includes(String(v._id))
    }));

    // Points ranking
    const ranking = {};
    votes.forEach(v => {
      const n = v.nomineeId;
      const id = String(n._id);
      if (!ranking[id]) {
        ranking[id] = {
          nominee: n,
          points: 0
        };
      }
      ranking[id].points += v.points;
    });

    const sortedRanking = Object.values(ranking).sort((a, b) => b.points - a.points);

    res.json({
      interval,
      voteType,
      location: interval.locationId,
      winner: interval.winnerId,
      winnerComment: interval.winnerComment,
      totalVoters,
      totalVotes: votes.length,
      participationRate: totalVoters === 0 ? 0 : (votes.length / totalVoters) * 100,
      voterList,
      ranking: sortedRanking
    });

  } catch (error) {
    console.error("Report details error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
