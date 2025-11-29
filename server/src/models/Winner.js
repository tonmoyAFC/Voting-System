const mongoose = require("mongoose");

const winnerSchema = new mongoose.Schema(
  {
    voteTypeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "VoteType",
      required: true
    },

    intervalId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "VoteInterval",
      required: true
    },

    winnerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    selectedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User", // Admin or Area Manager
      required: true
    },

    comment: {
      type: String,
      required: true
    },

    publishedAt: {
      type: Date,
      default: Date.now
    }
  },
  { timestamps: true }
);

const Winner = mongoose.model("Winner", winnerSchema);

module.exports = Winner;
