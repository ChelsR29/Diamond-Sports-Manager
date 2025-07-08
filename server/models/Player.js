const mongoose = require("mongoose");

const playerSchema = new mongoose.Schema({
  name: { type: String, required: true },
  number: String,
  position: [String],
  battingAverage: String,
  homeruns: Number,
  hits: Number,
  rbis: Number,
  team: { type: mongoose.Schema.Types.ObjectId, ref: "Team", required: true },
});

module.exports = mongoose.model("Player", playerSchema);
