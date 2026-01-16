const mongoose = require("mongoose");

const filmStockSchema = new mongoose.Schema({
  brandName: {
    type: String,
    required: true,
  },
  stockName: {
    type: String,
    required: true,
  },
  speed: {
    type: String,
    required: true,
  },
  type: {
    type: String,
    required: true,
  },
  format: {
    type: String,
    required: true,
  },
  frameSize: {
    type: String,
    required: true,
  },
});

module.exports = mongoose.model("FilmStock", filmStockSchema);
