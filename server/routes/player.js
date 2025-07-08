// const express = require("express");
// const router = express.Router();
// const verifyToken = require("../middleware/authMiddleware");

// const Player = require("../models/Player");
// const Team = require("../models/Team");
// const User = require("../models/User");

// // GET all players for a team
// router.get("/team/:teamId/players", verifyToken, async (req, res) => {
//   try {
//     const players = await Player.find({ team: req.params.teamId });
//     res.json({ players });
//   } catch (err) {
//     console.error("Error fetching players:", err);
//     res.status(500).json({ error: "Server error" });
//   }
// });

// // POST a new player to a team
// router.post("/user/:teamId/player", verifyToken, async (req, res) => {
//   try {
//     const coachId = req.user._id;
//     const team = await Team.findById(req.params.teamId);

//     if (!team) return res.status(404).json({ error: "Team not found" });
//     if (team.coach.toString() !== coachId.toString()) {
//       return res.status(403).json({ error: "Unauthorized" });
//     }

//     const newPlayer = new Player({
//       ...req.body,
//       team: team._id
//     });

//     await newPlayer.save();
//     team.players.push(newPlayer._id);
//     await team.save();

//     res.status(201).json({ player: newPlayer });
//   } catch (err) {
//     console.error("Error creating player:", err);
//     res.status(500).json({ error: "Server error" });
//   }
// });

// // PUT to update a player
// router.put("/player/:id", verifyToken, async (req, res) => {
//   try {
//     const player = await Player.findById(req.params.id);
//     if (!player) return res.status(404).json({ error: "Player not found" });

//     const team = await Team.findById(player.team);
//     if (team.coach.toString() !== req.user._id.toString()) {
//       return res.status(403).json({ error: "Unauthorized" });
//     }

//     const updatedPlayer = await Player.findByIdAndUpdate(req.params.id, req.body, { new: true });
//     res.json(updatedPlayer);
//   } catch (err) {
//     console.error("Error updating player:", err);
//     res.status(500).json({ error: "Server error" });
//   }
// });

// // DELETE a player
// router.delete("/player/:id", verifyToken, async (req, res) => {
//   try {
//     const player = await Player.findById(req.params.id);
//     if (!player) return res.status(404).json({ error: "Player not found" });

//     const team = await Team.findById(player.team);
//     if (team.coach.toString() !== req.user._id.toString()) {
//       return res.status(403).json({ error: "Unauthorized" });
//     }

//     await Player.findByIdAndDelete(player._id);
//     team.players = team.players.filter(id => id.toString() !== player._id.toString());
//     await team.save();

//     res.json({ message: "Player deleted" });
//   } catch (err) {
//     console.error("Error deleting player:", err);
//     res.status(500).json({ error: "Server error" });
//   }
// });

// module.exports = router;
