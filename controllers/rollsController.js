const Roll = require("../models/Roll");
const asyncHandler = require("express-async-handler");

// @desc Get all rolls for user
// @route GET /rolls
const getAllRolls = asyncHandler(async (req, res) => {});

// @desc Create a new roll
// @route POST /rolls
const createNewRoll = asyncHandler(async (req, res) => {});

// @desc Update existing roll
// @route PATCH /rolls
const updateRoll = asyncHandler(async (req, res) => {});

// @desc Delete a roll
// @route DELETE /rolls
const deleteRoll = asyncHandler(async (req, res) => {});

module.exports = {
  getAllRolls,
  createNewRoll,
  updateRoll,
  deleteRoll,
};
