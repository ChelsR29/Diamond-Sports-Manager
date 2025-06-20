// server/models/Team.js
const mongoose = require("mongoose");

const teamSchema = new mongoose.Schema({
  name: { type: String, unique: true, required: true },
  coach: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  players: [{ name: String }] // names added by coach
});

module.exports = mongoose.model("Team", teamSchema);
