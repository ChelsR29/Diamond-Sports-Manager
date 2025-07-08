const mongoose = require("mongoose");
const { Schema } = mongoose;

const lineupSchema = new Schema({
  name: {
    type: String,
    required: true,
  },
  team: {
    type: Schema.Types.ObjectId,
    ref: "Team",
    required: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model("Lineup", lineupSchema);
