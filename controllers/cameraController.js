const Camera = require("../models/Camera");
const asyncHandler = require("express-async-handler");

// @desc Get all cameras
// @route GET /cameras
// @access Public
const getAllCameras = asyncHandler(async (req, res) => {
  const { type, filmType, brandName, search } = req.query;

  let query = {};

  // Build query based on filters
  if (type && type !== "all") {
    query.type = type;
  }

  if (filmType && filmType !== "all") {
    query.filmType = filmType;
  }

  if (brandName) {
    query.brandName = new RegExp(brandName, "i"); // Case-insensitive search
  }

  // Search across brand and series name
  if (search) {
    query.$or = [
      { brandName: new RegExp(search, "i") },
      { seriesName: new RegExp(search, "i") },
    ];
  }

  const cameras = await Camera.find(query)
    .sort({ brandName: 1, seriesName: 1 })
    .lean();

  if (!cameras?.length) {
    return res.status(200).json({ message: "No cameras found", data: [] });
  }

  res.status(200).json({ data: cameras });
});

// @desc Get a single camera by ID
// @route GET /cameras/:id
// @access Public
const getCameraById = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const camera = await Camera.findById(id).lean();

  if (!camera) {
    return res.status(404).json({ message: "Camera not found" });
  }

  res.status(200).json({ data: camera });
});

// @desc Get unique brands
// @route GET /cameras/brands/list
// @access Public
const getAllBrands = asyncHandler(async (req, res) => {
  const brands = await Camera.distinct("brandName");
  res.status(200).json({ data: brands.sort() });
});

// @desc Get cameras by brand
// @route GET /cameras/brand/:brandName
// @access Public
const getCamerasByBrand = asyncHandler(async (req, res) => {
  const { brandName } = req.params;

  const cameras = await Camera.find({
    brandName: new RegExp(`^${brandName}$`, "i"),
  })
    .sort({ seriesName: 1 })
    .lean();

  if (!cameras?.length) {
    return res
      .status(404)
      .json({ message: `No cameras found for brand: ${brandName}` });
  }

  res.status(200).json({ data: cameras });
});

// @desc Get cameras by type (SLR, rangefinder, etc.)
// @route GET /cameras/type/:type
// @access Public
const getCamerasByType = asyncHandler(async (req, res) => {
  const { type } = req.params;

  const cameras = await Camera.find({
    type: new RegExp(`^${type}$`, "i"),
  })
    .sort({ brandName: 1, seriesName: 1 })
    .lean();

  if (!cameras?.length) {
    return res
      .status(404)
      .json({ message: `No cameras found of type: ${type}` });
  }

  res.status(200).json({ data: cameras });
});

// @desc Get cameras by film type (135, 120, etc.)
// @route GET /cameras/filmtype/:filmType
// @access Public
const getCamerasByFilmType = asyncHandler(async (req, res) => {
  const { filmType } = req.params;

  const cameras = await Camera.find({
    filmType: new RegExp(`^${filmType}$`, "i"),
  })
    .sort({ brandName: 1, seriesName: 1 })
    .lean();

  if (!cameras?.length) {
    return res
      .status(404)
      .json({ message: `No cameras found for film type: ${filmType}` });
  }

  res.status(200).json({ data: cameras });
});

// @desc Create a new camera
// @route POST /cameras
// @access Private
const createNewCamera = asyncHandler(async (req, res) => {
  const { brandName, seriesName, type, filmType } = req.body;

  // Validate required fields
  if (!brandName || !seriesName || !type || !filmType) {
    return res.status(400).json({ message: "All fields are required" });
  }

  // Check for duplicate
  const duplicate = await Camera.findOne({
    brandName: new RegExp(`^${brandName}$`, "i"),
    seriesName: new RegExp(`^${seriesName}$`, "i"),
    filmType,
  }).lean();

  if (duplicate) {
    return res.status(409).json({
      message: `Camera ${brandName} ${seriesName} (${filmType}) already exists`,
    });
  }

  const camera = await Camera.create({
    brandName,
    seriesName,
    type,
    filmType,
  });

  if (camera) {
    res.status(201).json({
      message: "Camera created successfully",
      data: camera,
    });
  } else {
    res.status(400).json({ message: "Invalid camera data" });
  }
});

// @desc Update existing camera
// @route PATCH /cameras/:id
// @access Private
const updateCamera = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { brandName, seriesName, type, filmType } = req.body;

  // Validate required fields
  if (!brandName || !seriesName || !type || !filmType) {
    return res.status(400).json({ message: "All fields are required" });
  }

  const camera = await Camera.findById(id);

  if (!camera) {
    return res.status(404).json({ message: "Camera not found" });
  }

  // Check for duplicate (excluding current camera)
  const duplicate = await Camera.findOne({
    _id: { $ne: id },
    brandName: new RegExp(`^${brandName}$`, "i"),
    seriesName: new RegExp(`^${seriesName}$`, "i"),
    filmType,
  }).lean();

  if (duplicate) {
    return res.status(409).json({
      message: `Camera ${brandName} ${seriesName} (${filmType}) already exists`,
    });
  }

  camera.brandName = brandName;
  camera.seriesName = seriesName;
  camera.type = type;
  camera.filmType = filmType;

  const updatedCamera = await camera.save();

  res.status(200).json({
    message: "Camera updated successfully",
    data: updatedCamera,
  });
});

// @desc Delete a camera
// @route DELETE /cameras/:id
// @access Private
const deleteCamera = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const camera = await Camera.findById(id);

  if (!camera) {
    return res.status(404).json({ message: "Camera not found" });
  }

  await camera.deleteOne();

  res.status(200).json({
    message: `Camera ${camera.brandName} ${camera.seriesName} deleted successfully`,
  });
});

module.exports = {
  getAllCameras,
  getCameraById,
  getAllBrands,
  getCamerasByBrand,
  getCamerasByType,
  getCamerasByFilmType,
  createNewCamera,
  updateCamera,
  deleteCamera,
};
