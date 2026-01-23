const User = require("../models/User");
const asyncHandler = require("express-async-handler");
const bcrypt = require("bcrypt");
const mongoose = require("mongoose");

// ==================== USER CONTROLLERS ====================

// @desc Get all users from the database
// @route GET /users
// @access Public
const getAllUsers = asyncHandler(async (req, res) => {
  const users = await User.find().select("-password").lean();

  if (!users?.length) {
    return res.status(200).json({ message: "No users found", data: [] });
  }

  res.status(200).json({ data: users });
});

// @desc Get a single user by Id
// @route GET /users/:id
// @access Public
const getUserById = asyncHandler(async (req, res) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ message: "Invalid user ID" });
  }

  const user = await User.findById(id).select("-password").lean();

  if (!user) {
    return res.status(404).json({ message: "User not found" });
  }

  res.status(200).json({ data: user });
});

// @desc Get a single user by username
// @route GET /users/username/:username
// @access Public
const getUserByName = asyncHandler(async (req, res) => {
  const { username } = req.params;

  if (!username) {
    return res.status(400).json({ message: "Username is required" });
  }

  const user = await User.findOne({ username }).select("-password").lean();

  if (!user) {
    return res.status(404).json({ message: "User not found" });
  }

  res.status(200).json({ data: user });
});

// @desc Create a new user
// @route POST /users
// @access Public
const createNewUser = asyncHandler(async (req, res) => {
  const { username, email, password } = req.body;

  if (!username || !email || !password) {
    return res.status(400).json({
      message: "Username, email, and password are required",
    });
  }

  const existingEmail = await User.findOne({ email }).lean();

  if (existingEmail) {
    return res.status(409).json({ message: "Email already in use" });
  }

  // Hash password
  const hashedPwd = await bcrypt.hash(password, 10);

  const userObject = {
    username,
    password: hashedPwd,
    email,
    cameras: [],
    lenses: [],
  };

  // Create and store new user
  const user = await User.create(userObject);

  res.status(201).json({
    message: "User created successfully",
    data: {
      userId: user._id,
      username: user.username,
      email: user.email,
      cameras: user.cameras,
      lenses: user.lenses,
    },
  });
});

// @desc Update a user (username, email only - not cameras/lenses)
// @route PATCH /users/:id
// @access Private
const updateUser = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { username, email, password } = req.body;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ message: "Invalid user ID" });
  }

  const user = await User.findById(id);

  if (!user) {
    return res.status(404).json({ message: "User not found" });
  }

  // Prevent email duplication
  if (email && email !== user.email) {
    const emailExists = await User.findOne({
      email,
      _id: { $ne: id },
    }).lean();

    if (emailExists) {
      return res.status(409).json({ message: "Email already in use" });
    }
    user.email = email;
  }

  if (username) {
    user.username = username;
  }

  if (password) {
    user.password = await bcrypt.hash(password, 10);
  }

  const updatedUser = await user.save();

  res.status(200).json({
    message: "User updated successfully",
    data: {
      userId: updatedUser._id,
      username: updatedUser.username,
      email: updatedUser.email,
    },
  });
});

// @desc Delete a user
// @route DELETE /users/:id
// @access Private
const deleteUser = asyncHandler(async (req, res) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ message: "Invalid user ID" });
  }

  const user = await User.findById(id);

  if (!user) {
    return res.status(404).json({ message: "User not found" });
  }

  await user.deleteOne();

  res.status(200).json({
    message: `User ${user.username} deleted successfully`,
  });
});

// ==================== CAMERA CONTROLLERS ====================

// @desc Get all cameras for a user
// @route GET /users/:id/cameras
// @access Public
const getUserCameras = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { type, filmType, brandName, search } = req.query;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ message: "Invalid user ID" });
  }

  const user = await User.findById(id).select("cameras").lean();

  if (!user) {
    return res.status(404).json({ message: "User not found" });
  }

  let cameras = user.cameras || [];

  // Apply filters
  if (type && type !== "all") {
    cameras = cameras.filter((c) => c.type === type);
  }

  if (filmType && filmType !== "all") {
    cameras = cameras.filter((c) => c.filmType === filmType);
  }

  if (brandName) {
    const regex = new RegExp(brandName, "i");
    cameras = cameras.filter((c) => regex.test(c.brandName));
  }

  if (search) {
    const regex = new RegExp(search, "i");
    cameras = cameras.filter(
      (c) => regex.test(c.brandName) || regex.test(c.seriesName),
    );
  }

  // Sort cameras
  cameras.sort((a, b) => {
    if (a.brandName < b.brandName) return -1;
    if (a.brandName > b.brandName) return 1;
    if (a.seriesName < b.seriesName) return -1;
    if (a.seriesName > b.seriesName) return 1;
    return 0;
  });

  res.status(200).json({ data: cameras });
});

// @desc Get a single camera by ID for a user
// @route GET /users/:userId/cameras/:cameraId
// @access Public
const getUserCameraById = asyncHandler(async (req, res) => {
  const { userId, cameraId } = req.params;

  if (!mongoose.Types.ObjectId.isValid(userId)) {
    return res.status(400).json({ message: "Invalid user ID" });
  }

  if (!mongoose.Types.ObjectId.isValid(cameraId)) {
    return res.status(400).json({ message: "Invalid camera ID" });
  }

  const user = await User.findById(userId).select("cameras").lean();

  if (!user) {
    return res.status(404).json({ message: "User not found" });
  }

  const camera = user.cameras.find((c) => c._id.toString() === cameraId);

  if (!camera) {
    return res.status(404).json({ message: "Camera not found" });
  }

  res.status(200).json({ data: camera });
});

// @desc Add a camera to user's collection
// @route POST /users/:id/cameras
// @access Private
const addUserCamera = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { brandName, seriesName, type, filmType } = req.body;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ message: "Invalid user ID" });
  }

  if (!brandName || !seriesName || !type || !filmType) {
    return res.status(400).json({ message: "All fields are required" });
  }

  const user = await User.findById(id);

  if (!user) {
    return res.status(404).json({ message: "User not found" });
  }

  // Check for duplicate
  const duplicate = user.cameras.find(
    (c) =>
      c.brandName.toLowerCase() === brandName.toLowerCase() &&
      c.seriesName.toLowerCase() === seriesName.toLowerCase() &&
      c.filmType === filmType,
  );

  if (duplicate) {
    return res.status(409).json({
      message: `Camera ${brandName} ${seriesName} (${filmType}) already exists in collection`,
    });
  }

  user.cameras.push({ brandName, seriesName, type, filmType });

  await user.save();

  const addedCamera = user.cameras[user.cameras.length - 1];

  res.status(201).json({
    message: "Camera added successfully",
    data: addedCamera,
  });
});

// @desc Update a camera in user's collection
// @route PATCH /users/:userId/cameras/:cameraId
// @access Private
const updateUserCamera = asyncHandler(async (req, res) => {
  const { userId, cameraId } = req.params;
  const { brandName, seriesName, type, filmType } = req.body;

  if (!mongoose.Types.ObjectId.isValid(userId)) {
    return res.status(400).json({ message: "Invalid user ID" });
  }

  if (!mongoose.Types.ObjectId.isValid(cameraId)) {
    return res.status(400).json({ message: "Invalid camera ID" });
  }

  if (!brandName || !seriesName || !type || !filmType) {
    return res.status(400).json({ message: "All fields are required" });
  }

  const user = await User.findById(userId);

  if (!user) {
    return res.status(404).json({ message: "User not found" });
  }

  const camera = user.cameras.id(cameraId);

  if (!camera) {
    return res.status(404).json({ message: "Camera not found" });
  }

  // Check for duplicate (excluding current camera)
  const duplicate = user.cameras.find(
    (c) =>
      c._id.toString() !== cameraId &&
      c.brandName.toLowerCase() === brandName.toLowerCase() &&
      c.seriesName.toLowerCase() === seriesName.toLowerCase() &&
      c.filmType === filmType,
  );

  if (duplicate) {
    return res.status(409).json({
      message: `Camera ${brandName} ${seriesName} (${filmType}) already exists in collection`,
    });
  }

  camera.brandName = brandName;
  camera.seriesName = seriesName;
  camera.type = type;
  camera.filmType = filmType;

  await user.save();

  res.status(200).json({
    message: "Camera updated successfully",
    data: camera,
  });
});

// @desc Delete a camera from user's collection
// @route DELETE /users/:userId/cameras/:cameraId
// @access Private
const deleteUserCamera = asyncHandler(async (req, res) => {
  const { userId, cameraId } = req.params;

  if (!mongoose.Types.ObjectId.isValid(userId)) {
    return res.status(400).json({ message: "Invalid user ID" });
  }

  if (!mongoose.Types.ObjectId.isValid(cameraId)) {
    return res.status(400).json({ message: "Invalid camera ID" });
  }

  const user = await User.findById(userId);

  if (!user) {
    return res.status(404).json({ message: "User not found" });
  }

  const camera = user.cameras.id(cameraId);

  if (!camera) {
    return res.status(404).json({ message: "Camera not found" });
  }

  const cameraInfo = `${camera.brandName} ${camera.seriesName}`;

  camera.deleteOne();
  await user.save();

  res.status(200).json({
    message: `Camera ${cameraInfo} deleted successfully`,
  });
});

// ==================== LENS CONTROLLERS ====================

// @desc Get all lenses for a user
// @route GET /users/:id/lenses
// @access Public
const getUserLenses = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { type, brandName, search, minFocalLength, maxFocalLength } = req.query;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ message: "Invalid user ID" });
  }

  const user = await User.findById(id).select("lenses").lean();

  if (!user) {
    return res.status(404).json({ message: "User not found" });
  }

  let lenses = user.lenses || [];

  // Apply filters
  if (type && type !== "all") {
    lenses = lenses.filter((l) => l.type === type);
  }

  if (brandName) {
    const regex = new RegExp(brandName, "i");
    lenses = lenses.filter((l) => regex.test(l.brandName));
  }

  if (search) {
    const regex = new RegExp(search, "i");
    lenses = lenses.filter(
      (l) => regex.test(l.brandName) || regex.test(l.seriesName),
    );
  }

  if (minFocalLength) {
    lenses = lenses.filter(
      (l) => parseInt(l.minFocalLength) >= parseInt(minFocalLength),
    );
  }

  if (maxFocalLength) {
    lenses = lenses.filter(
      (l) => parseInt(l.maxFocalLength) <= parseInt(maxFocalLength),
    );
  }

  // Sort lenses
  lenses.sort((a, b) => {
    if (a.brandName < b.brandName) return -1;
    if (a.brandName > b.brandName) return 1;
    return parseInt(a.minFocalLength) - parseInt(b.minFocalLength);
  });

  res.status(200).json({ data: lenses });
});

// @desc Get a single lens by ID for a user
// @route GET /users/:userId/lenses/:lensId
// @access Public
const getUserLensById = asyncHandler(async (req, res) => {
  const { userId, lensId } = req.params;

  if (!mongoose.Types.ObjectId.isValid(userId)) {
    return res.status(400).json({ message: "Invalid user ID" });
  }

  if (!mongoose.Types.ObjectId.isValid(lensId)) {
    return res.status(400).json({ message: "Invalid lens ID" });
  }

  const user = await User.findById(userId).select("lenses").lean();

  if (!user) {
    return res.status(404).json({ message: "User not found" });
  }

  const lens = user.lenses.find((l) => l._id.toString() === lensId);

  if (!lens) {
    return res.status(404).json({ message: "Lens not found" });
  }

  res.status(200).json({ data: lens });
});

// @desc Add a lens to user's collection
// @route POST /users/:id/lenses
// @access Private
const addUserLens = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { brandName, seriesName, minFocalLength, maxFocalLength, fStop, type } =
    req.body;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ message: "Invalid user ID" });
  }

  if (
    !brandName ||
    !seriesName ||
    !minFocalLength ||
    !maxFocalLength ||
    !fStop ||
    !type
  ) {
    return res.status(400).json({ message: "All fields are required" });
  }

  const user = await User.findById(id);

  if (!user) {
    return res.status(404).json({ message: "User not found" });
  }

  // Check for duplicate
  const duplicate = user.lenses.find(
    (l) =>
      l.brandName.toLowerCase() === brandName.toLowerCase() &&
      l.seriesName.toLowerCase() === seriesName.toLowerCase() &&
      l.minFocalLength === minFocalLength &&
      l.maxFocalLength === maxFocalLength &&
      l.fStop === fStop,
  );

  if (duplicate) {
    return res.status(409).json({
      message: `Lens ${brandName} ${seriesName} ${minFocalLength}-${maxFocalLength}mm f/${fStop} already exists in collection`,
    });
  }

  user.lenses.push({
    brandName,
    seriesName,
    minFocalLength,
    maxFocalLength,
    fStop,
    type,
  });

  await user.save();

  const addedLens = user.lenses[user.lenses.length - 1];

  res.status(201).json({
    message: "Lens added successfully",
    data: addedLens,
  });
});

// @desc Update a lens in user's collection
// @route PATCH /users/:userId/lenses/:lensId
// @access Private
const updateUserLens = asyncHandler(async (req, res) => {
  const { userId, lensId } = req.params;
  const { brandName, seriesName, minFocalLength, maxFocalLength, fStop, type } =
    req.body;

  if (!mongoose.Types.ObjectId.isValid(userId)) {
    return res.status(400).json({ message: "Invalid user ID" });
  }

  if (!mongoose.Types.ObjectId.isValid(lensId)) {
    return res.status(400).json({ message: "Invalid lens ID" });
  }

  if (
    !brandName ||
    !seriesName ||
    !minFocalLength ||
    !maxFocalLength ||
    !fStop ||
    !type
  ) {
    return res.status(400).json({ message: "All fields are required" });
  }

  const user = await User.findById(userId);

  if (!user) {
    return res.status(404).json({ message: "User not found" });
  }

  const lens = user.lenses.id(lensId);

  if (!lens) {
    return res.status(404).json({ message: "Lens not found" });
  }

  // Check for duplicate (excluding current lens)
  const duplicate = user.lenses.find(
    (l) =>
      l._id.toString() !== lensId &&
      l.brandName.toLowerCase() === brandName.toLowerCase() &&
      l.seriesName.toLowerCase() === seriesName.toLowerCase() &&
      l.minFocalLength === minFocalLength &&
      l.maxFocalLength === maxFocalLength &&
      l.fStop === fStop,
  );

  if (duplicate) {
    return res.status(409).json({
      message: `Lens ${brandName} ${seriesName} ${minFocalLength}-${maxFocalLength}mm f/${fStop} already exists in collection`,
    });
  }

  lens.brandName = brandName;
  lens.seriesName = seriesName;
  lens.minFocalLength = minFocalLength;
  lens.maxFocalLength = maxFocalLength;
  lens.fStop = fStop;
  lens.type = type;

  await user.save();

  res.status(200).json({
    message: "Lens updated successfully",
    data: lens,
  });
});

// @desc Delete a lens from user's collection
// @route DELETE /users/:userId/lenses/:lensId
// @access Private
const deleteUserLens = asyncHandler(async (req, res) => {
  const { userId, lensId } = req.params;

  if (!mongoose.Types.ObjectId.isValid(userId)) {
    return res.status(400).json({ message: "Invalid user ID" });
  }

  if (!mongoose.Types.ObjectId.isValid(lensId)) {
    return res.status(400).json({ message: "Invalid lens ID" });
  }

  const user = await User.findById(userId);

  if (!user) {
    return res.status(404).json({ message: "User not found" });
  }

  const lens = user.lenses.id(lensId);

  if (!lens) {
    return res.status(404).json({ message: "Lens not found" });
  }

  const lensInfo = `${lens.brandName} ${lens.seriesName}`;

  lens.deleteOne();
  await user.save();

  res.status(200).json({
    message: `Lens ${lensInfo} deleted successfully`,
  });
});

module.exports = {
  // User controllers
  getAllUsers,
  getUserById,
  getUserByName,
  createNewUser,
  updateUser,
  deleteUser,
  // Camera controllers
  getUserCameras,
  getUserCameraById,
  addUserCamera,
  updateUserCamera,
  deleteUserCamera,
  // Lens controllers
  getUserLenses,
  getUserLensById,
  addUserLens,
  updateUserLens,
  deleteUserLens,
};
