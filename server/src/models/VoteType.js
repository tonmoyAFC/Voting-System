const mongoose = require("mongoose");

const voteTypeSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },

    // MULTIPLE LOCATIONS APPLY HERE
    locationIds: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Location",
        required: true
      }
    ],

    cycleType: {
      type: String,
      enum: ["MONTHLY", "WEEKLY", "DAILY", "ONE_OFF"],
      required: true
    },

    // TIME WINDOW CONFIG
    timeframe: {
      type: Object,
      required: true
      /**
       * Example structures:
       * 
       * MONTHLY:
       * { fromDay: 1, toDay: 30, startTime: "09:00", endTime: "18:00" }
       * 
       * WEEKLY:
       * { days: ["MON", "TUE"], startTime: "09:00", endTime: "18:00" }
       * 
       * DAILY:
       * { startTime: "09:00", endTime: "18:00" }
       * 
       * ONE_OFF:
       * { startDateTime: Date, endDateTime: Date }
       */
    },

    // Voters configuration
    voters: {
      type: Object,
      required: true
      /**
       * Example:
       * { type: "ROLE", roles: ["EMPLOYEE"] }
       * { type: "SPECIFIC", userIds: ["id1", "id2"] }
       */
    },

    // Nominees configuration
    nominees: {
      type: Object,
      required: true
      /**
       * Example:
       * { type: "ROLE", roles: ["EMPLOYEE"] }
       * { type: "SPECIFIC", userIds: ["id1", "id2"] }
       */
    },

    // POINTS by role
    points: {
      type: Object,
      required: true
      /**
       * Example:
       * { EMPLOYEE: 1, AREA_MANAGER: 3, ADMIN: 5 }
       */
    },

    isActive: {
      type: Boolean,
      default: true
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User"
    }

  },
  { timestamps: true }
);

const VoteType = mongoose.model("VoteType", voteTypeSchema);

module.exports = VoteType;
