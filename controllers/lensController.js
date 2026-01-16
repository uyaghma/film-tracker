const Lens = require("../models/Lens");
const asyncHandler = require("express-async-handler");

// @desc Get all lenses
// @route GET /lenses
const getAllLenses = asyncHandler(async (req, res) => {});

// @desc Create a new lens
// @route POST /lenses
const createNewLens = asyncHandler(async (req, res) => {});

// @desc Update existing lens
// @route PATCH /lenses
const updateLens = asyncHandler(async (req, res) => {});

// @desc Delete a lens
// @route DELETE /lenses
const deleteLens = asyncHandler(async (req, res) => {});

module.exports = {
  getAllLenses,
  createNewLens,
  updateLens,
  deleteLens,
};
