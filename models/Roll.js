const mongoose = require("mongoose");

const rollSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    ref: "User",
  },
  loadDate: {
    type: Date,
    required: true,
  },
  unloadDate: {
    type: Date,
    required: true,
  },
  developedBy: {
    type: String,
    required: true,
  },
  scannedBy: {
    type: String,
    required: true,
  },
  developmentNotes: {
    type: String,
  },
  scanNotes: {
    type: String,
  },
  shootDetails: {
    type: String,
  },
  filmStock: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    ref: "FilmStock",
  },
  pushPull: {
    type: String,
  },
  cameraUsed: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    ref: "Camera",
  },
  lensUsed: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    ref: "Lens",
  },
  rollRating: {
    type: Number,
    required: true,
  },
});

module.exports = mongoose.model("Roll", rollSchema);
