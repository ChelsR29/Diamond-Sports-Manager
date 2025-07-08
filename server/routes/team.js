// const express = require("express");
// const router = express.Router();
// const Team = require("../models/Team");
// const User = require("../models/User");
// const verifyToken = require("../middleware/authMiddleware");

// // POST /api/team
// router.post("/team", verifyToken, async (req, res) => {
//   const { name } = req.body;
//   const userId = req.user._id;

//   try {
//     // Create new team with coach reference
//     const team = new Team({ name, coach: userId });
//     await team.save();

//     // Update user's teamId to link to this team
//     const updatedUser = await User.findByIdAndUpdate(
//         userId,
//         { teamId: team._id },
//         { new: true }
//         );

//     res.status(201).json(team);
//   } catch (err) {
//     console.error("Team creation failed:", err);
//     res.status(500).json({ error: "Failed to create team" });
//   }
// });

// router.get("/team/:id", verifyToken, async (req, res) => {
//   try {
//     const team = await Team.findById(req.params.id);
//     if (!team) return res.status(404).json({ error: "Team not found" });
//     res.json(team);
//   } catch (err) {
//     res.status(500).json({ error: "Failed to fetch team" });
//   }
// });


// module.exports = router;
