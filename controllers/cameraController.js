const Camera = require("../models/Camera");
const asyncHandler = require("express-async-handler");

// @desc Get all Cameras
// @route GET /Cameras
const getAllCameras = asyncHandler(async (req, res) => {});

// @desc Create a new Camera
// @route POST /Cameras
const createNewCamera = asyncHandler(async (req, res) => {});

// @desc Update existing Camera
// @route PATCH /Cameras
const updateCamera = asyncHandler(async (req, res) => {});

// @desc Delete a Camera
// @route DELETE /Cameras
const deleteCamera = asyncHandler(async (req, res) => {});

module.exports = {
  getAllCameras,
  createNewCamera,
  updateCamera,
  deleteCamera,
};
