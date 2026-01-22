const User = require("../models/User");
const asyncHandler = require("express-async-handler");
const bcrypt = require("bcrypt");
const mongoose = require("mongoose");

// @desc Get all users from the database
// @route GET /users
const getAllUsers = asyncHandler(async (req, res) => {
  const users = await User.find().select("-password").lean();

  if (!users) {
    return res.status(400).json({ message: "No users found" });
  }

  res.status(200).json({ data: users });
});

// @desc Get a single user by Id
// @route GET /users/:id
const getUserById = asyncHandler(async (req, res) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ message: "Invalid user ID" });
  }

  const user = await User.findById(id).select("-password");

  if (!user) {
    return res.status(404).json({ message: "User not found" });
  }

  res.status(200).json({ data: user });
});

// @desc Get a single user by username
// @route GET /users
const getUserByName = asyncHandler(async (req, res) => {
  const { username } = req.query;

  if (!username || typeof username != String) {
    return res.status(400).json({ message: "Invalid user ID" });
  }

  const user = await User.findById(id).select("-password");

  if (!user) {
    return res.status(404).json({ message: "User not found" });
  }

  res.status(200).json({ data: user });
});

// @desc Create a new user
// @route POST /users
const createNewUser = asyncHandler(async (req, res) => {
  const { username, email, password } = req.body;

  if (!username || !email || !password) {
    return res.status(400).json({
      message: "Username, email, and password are required",
    });
  }

  const existingEmail = await User.findOne({ email });
  if (existingEmail) {
    return res.status(409).json({ message: "Email already in use" });
  }

  // Hash password
  const hashedPwd = await bcrypt.hash(password, 10);

  const userObject = { username, password: hashedPwd, email };

  // Create and store new user
  const user = await User.create(userObject);

  res.status(201).json({
    message: "User created successfully",
    data: {
      userId: user._id,
      username: user.username,
      email: user.email,
    },
  });
});

// @desc Update a user
// @route PATCH /users/:id
const updateUser = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const updates = req.body;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ message: "Invalid user ID" });
  }

  // Prevent email duplication
  if (updates.email) {
    const emailExists = await User.findOne({
      email: updates.email,
      _id: { $ne: id },
    });

    if (emailExists) {
      return res.status(409).json({ message: "Email already in use" });
    }
  }

  const updatedUser = await User.findByIdAndUpdate(id, updates, {
    new: true,
    runValidators: true,
  }).select("-password");

  if (!updatedUser) {
    return res.status(404).json({ message: "User not found" });
  }

  res.status(200).json({
    message: "User updated successfully",
    data: updatedUser,
  });
});

// @desc Delete a user
// @route DELETE /users/:id
const deleteUser = asyncHandler(async (req, res) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ message: "Invalid user ID" });
  }

  const deletedUser = await User.findByIdAndDelete(id);

  if (!deletedUser) {
    return res.status(404).json({ message: "User not found" });
  }

  res.status(200).json({
    message: "User deleted successfully",
  });
});

module.exports = {
  getAllUsers,
  getUserById,
  getUserByName,
  createNewUser,
  updateUser,
  deleteUser,
};
