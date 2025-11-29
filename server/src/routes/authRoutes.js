const express = require("express");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const router = express.Router();

/**
 * USER LOGIN
 */
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required" });
    }

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(400).json({ message: "User not found" });
    }

    // Use model's password validation method
    const isMatch = await user.validatePassword(password);

    if (!isMatch) {
      return res.status(400).json({ message: "Invalid password" });
    }

    // Generate token
    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    return res.json({
      message: "Login successful",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        locationIds: user.locationIds
      }
    });

  } catch (error) {
    console.error("Login error:", error);
    return res.status(500).json({ message: "Server error" });
  }
});


/**
 * ACCEPT INVITE (Set Password)
 */
router.post("/accept-invite", async (req, res) => {
  try {
    const { token, password } = req.body;

    if (!token || !password) {
      return res.status(400).json({ message: "Token and password required" });
    }

    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (err) {
      return res.status(400).json({ message: "Invalid or expired token" });
    }

    const user = await User.findById(decoded.id);

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    await user.setPassword(password);
    user.status = "ACTIVE";
    await user.save();

    return res.json({
      message: "Password set successfully. You can now log in."
    });

  } catch (error) {
    console.error("Accept invite error:", error);
    return res.status(500).json({ message: "Server error" });
  }
});


/**
 * INVITE USER (Admin)
 */
router.post("/invite", async (req, res) => {
  try {
    const { name, email, role, locationIds } = req.body;

    if (!name || !email || !role) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    // Check if user already exists
    let user = await User.findOne({ email });

    if (user) {
      return res.status(400).json({ message: "User already exists" });
    }

    user = new User({
      name,
      email,
      role,
      locationIds,
      status: "INVITED",
      passwordHash: "TEMP" // temporary
    });

    await user.save();

    // Create token for invitation link
    const inviteToken = jwt.sign(
      { id: user._id },
      process.env.JWT_SECRET,
      { expiresIn: "3d" }
    );

    return res.json({
      message: "Invitation created",
      inviteLink: `http://localhost:3000/accept-invite/${inviteToken}`
    });

  } catch (error) {
    console.error("Invite error:", error);
    return res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
