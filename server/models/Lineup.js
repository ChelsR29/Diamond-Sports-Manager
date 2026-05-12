const mongoose = require("mongoose");

const lineupSchema = new mongoose.Schema({
  team: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Team",
    required: true,
  },

  gameDate: {
    type: String,
    required: true,
  },

  usesDH: {
    type: Boolean,
    default: false,
  },

  battingLineup: [
    {
      battingOrder: Number,

      playerId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Player",
      },

      name: String,

      battingRole: String, 
      // Examples: "CF", "SS", "DH"

      fieldPosition: String,
      // Examples: "CF", "SS", "" for DH
    },
  ],

  positionAssignments: {
    P: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Player",
      default: null,
    },
    C: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Player",
      default: null,
    },
    "1B": {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Player",
      default: null,
    },
    "2B": {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Player",
      default: null,
    },
    "3B": {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Player",
      default: null,
    },
    SS: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Player",
      default: null,
    },
    LF: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Player",
      default: null,
    },
    CF: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Player",
      default: null,
    },
    RF: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Player",
      default: null,
    },
  },
});

module.exports = mongoose.model("Lineup", lineupSchema);
