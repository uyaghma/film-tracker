const mongoose = require("mongoose");

const cameraSubSchema = new mongoose.Schema(
  {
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
  },
  { _id: true },
);

const lensesSubSchema = new mongoose.Schema(
  {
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
  },
  { _id: true },
);

const userSchema = new mongoose.Schema({
  username: {
    type: String,
    required: true,
  },
  password: {
    type: String,
    required: true,
  },
  email: {
    type: String,
    required: true,
    unique: true,
  },
  cameras: [cameraSubSchema],
  lenses: [lensesSubSchema],
});

module.exports = mongoose.model("User", userSchema);
