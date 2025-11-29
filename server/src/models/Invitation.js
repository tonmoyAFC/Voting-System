const mongoose = require("mongoose");
const { ROLES } = require("./User");

const invitationSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true
    },
    name: {
      type: String,
      required: true
    },
    role: {
      type: String,
      enum: ROLES,
      required: true
    },
    locationIds: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Location"
      }
    ],
    token: {
      type: String,
      required: true,
      unique: true
    },
    expiresAt: {
      type: Date,
      required: true
    },
    status: {
      type: String,
      enum: ["PENDING", "ACCEPTED", "EXPIRED"],
      default: "PENDING"
    },
    createdByUserId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User"
    },
    acceptedAt: {
      type: Date
    }
  },
  { timestamps: true }
);

const Invitation = mongoose.model("Invitation", invitationSchema);

module.exports = Invitation;
