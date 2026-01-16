const mongoose = require("mongoose");

const lensSchema = new mongoose.Schema({
  brandName: {
    type: String,
    required: true,
  },
  seriesName: {
    type: String,
    required: true,
  },
  minFocalLength: {
    type: Number,
  },
  maxFocalLength: {
    type: Number,
    required: true,
  },
  minAperture: {
    type: Number,
  },
  maxAperture: {
    type: Number,
    required: true,
  },
  type: {
    type: String,
  },
});

module.exports = mongoose.model("Lens", lensSchema);
