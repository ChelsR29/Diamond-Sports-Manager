// server/models/Player.js
const mongoose = require("mongoose");

const playerSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },

  number: {
    type: String,
  },

  // Keeping your existing field name as "position"
  // because your current app likely already uses player.position
  position: [
    {
      type: String,
    },
  ],

  battingAverage: {
    type: String,
  },

  homeruns: {
    type: Number,
  },

  hits: {
    type: Number,
  },

  rbis: {
    type: Number,
  },

  team: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Team",
    required: true,
  },

  // This connects the roster player to the actual signed-up user account
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    default: null,
  },

  // This is the code the coach gives to the player
  signupCode: {
    type: String,
    unique: true,
    sparse: true,
  },

  // False when coach has added the player but the player has not signed up yet
  isClaimed: {
    type: Boolean,
    default: false,
  },
});

module.exports = mongoose.model("Player", playerSchema);