const mongoose = require("mongoose");

const voteSchema = new mongoose.Schema(
  {
    voterId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    nomineeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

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

    locationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Location",
      required: true
    },

    points: {
      type: Number,
      required: true
    }
  },
  { timestamps: true }
);

const Vote = mongoose.model("Vote", voteSchema);

module.exports = Vote;
