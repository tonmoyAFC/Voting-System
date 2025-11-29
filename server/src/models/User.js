const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const ROLES = ["ADMIN", "AREA_MANAGER", "EMPLOYEE"];

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true
    },
    passwordHash: {
      type: String,
      required: true
    },
    role: {
      type: String,
      enum: ROLES,
      default: "EMPLOYEE"
    },
    locationIds: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Location"
      }
    ],
    status: {
      type: String,
      enum: ["INVITED", "ACTIVE", "DISABLED"],
      default: "ACTIVE"
    }
  },
  { timestamps: true }
);

// Set password
userSchema.methods.setPassword = async function (password) {
  const salt = await bcrypt.genSalt(10);
  this.passwordHash = await bcrypt.hash(password, salt);
};

// Validate password
userSchema.methods.validatePassword = async function (password) {
  return bcrypt.compare(password, this.passwordHash);
};

const User = mongoose.model("User", userSchema);

module.exports = User;
module.exports.ROLES = ROLES;
