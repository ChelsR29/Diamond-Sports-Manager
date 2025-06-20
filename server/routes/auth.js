const express = require("express");
const router = express.Router();
const User = require("../models/User");
const Team = require("../models/Team");

// POST /api/signup
router.post("/signup", async (req, res) => {
  const { username, password, role, teamId, playerName } = req.body;

  try {
    // Check for existing username
    const existingUser = await User.findOne({ username });
    if (existingUser) {
      return res.status(400).json({ error: "Username already exists" });
    }

    if (role === "coach") {
      // Create coach
      const newCoach = new User({
        username,
        password,
        role,
      });

      await newCoach.save();
      return res.status(201).json({ message: "Coach account created successfully" });
    }

    if (role === "player") {
      if (!teamId || !playerName) {
        return res.status(400).json({ error: "Team and player name are required for player signup" });
      }

      // Validate that team and player name exist
      const team = await Team.findById(teamId);
      if (!team) {
        return res.status(404).json({ error: "Team not found" });
      }

      const isPlayerOnRoster = team.players.some(p => p.name === playerName);
      if (!isPlayerOnRoster) {
        return res.status(400).json({ error: "Player name not found on this team's roster" });
      }

      const newPlayer = new User({
        username,
        password,
        role,
        teamId,
        playerName
      });

      await newPlayer.save();
      return res.status(201).json({ message: "Player account created successfully" });
    }

    return res.status(400).json({ error: "Invalid role" });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

// POST /api/login
router.post("/login", async (req, res) => {
  const { username, password } = req.body;

  try {
    const user = await User.findOne({ username });
    if (!user) {
      return res.status(401).json({ error: "Invalid username or password" });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ error: "Invalid username or password" });
    }

    // Success: send back user info (you could also send JWT here)
    res.status(200).json({
      message: "Login successful",
      user: {
        id: user._id,
        username: user.username,
        role: user.role
      }
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});


module.exports = router;
