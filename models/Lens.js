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
    type: String,
    required: true,
  },
  maxFocalLength: {
    type: String,
    required: true,
  },
  fStop: {
    type: String,
    required: true,
  },
  type: {
    type: String,
    required: true,
  },
});

module.exports = mongoose.model("Lens", lensSchema);
