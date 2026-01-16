const User = require("../models/User");
const asyncHandler = require("express-async-handler");
const bcrypt = require("bcrypt");

// @desc Get all users from the database
// @route GET /users
const getAllUsers = asyncHandler(async (req, res) => {
  const users = await User.find().select("-password").lean();

  if (!users) {
    return res.status(400).json({ message: "No users found" });
  }
  res.json(users);
});

// @desc Create a new user
// @route POST /users
const createNewUser = asyncHandler(async (req, res) => {});

// @desc Update a user
// @route PATCH /users
const updateUser = asyncHandler(async (req, res) => {});

// @desc Delete a user
// @route DELETE /users
const deleteUser = asyncHandler(async (req, res) => {});

module.exports = {
  getAllUsers,
  createNewUser,
  updateUser,
  deleteUser,
};
