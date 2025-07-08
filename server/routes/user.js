// // server/routes/user.js
// const express = require("express");
// const router = express.Router();
// const verifyToken = require("../middleware/authMiddleware");
// const User = require("../models/User");
// const Team = require("../models/Team")

// // Protected profile route
// router.get("/profile", verifyToken, async (req, res) => {
//   try {
//     const user = await User.findById(req.user._id).select("-password");
//     if (!user) return res.status(404).json({ error: "User not found" });
//     res.json(user);
//   } catch (err) {
//     res.status(500).json({ error: "Server error" });
//   }
// });

// // GET /api/user/:teamId — fetch team details by ID
// router.get("/user/:teamId", verifyToken, async (req, res) => {
//   try {
//     const team = await Team.findById(req.params.teamId);
//     if (!team) {
//       return res.status(404).json({ error: "Team not found" });
//     }
//     res.json(team);
//   } catch (err) {
//     console.error("Error fetching team:", err);
//     res.status(500).json({ error: "Server error" });
//   }
// });
// module.exports = router;
