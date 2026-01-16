const mongoose = require("mongoose");

const cameraSchema = new mongoose.Schema({
  brandName: {
    type: String,
    required: true,
  },
  seriesName: {
    type: String,
    required: true,
  },
  type: {
    type: String,
    required: true,
  },
  filmType: {
    type: String,
    required: true,
  },
});

module.exports = mongoose.model("Camera", cameraSchema);
