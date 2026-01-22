const Lens = require("../models/Lens");
const asyncHandler = require("express-async-handler");

// @desc Get all lenses
// @route GET /lenses
// @access Public
const getAllLenses = asyncHandler(async (req, res) => {
  const { type, brandName, search, minFocalLength, maxFocalLength } = req.query;

  let query = {};

  // Build query based on filters
  if (type && type !== "all") {
    query.type = type;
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

  // Filter by focal length range
  if (minFocalLength) {
    query.minFocalLength = { $gte: minFocalLength };
  }

  if (maxFocalLength) {
    query.maxFocalLength = { $lte: maxFocalLength };
  }

  const lenses = await Lens.find(query)
    .sort({ brandName: 1, minFocalLength: 1 })
    .lean();

  if (!lenses?.length) {
    return res.status(200).json({ message: "No lenses found", data: [] });
  }

  res.json({ data: lenses });
});

// @desc Get a single lens by ID
// @route GET /lenses/:id
// @access Public
const getLensById = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const lens = await Lens.findById(id).lean();

  if (!lens) {
    return res.status(404).json({ message: "Lens not found" });
  }

  res.status(200).json({ data: lens });
});

// @desc Get unique brands
// @route GET /lenses/brands/list
// @access Public
const getAllBrands = asyncHandler(async (req, res) => {
  const brands = await Lens.distinct("brandName");
  res.json({ data: brands.sort() });
});

// @desc Get lenses by brand
// @route GET /lenses/brand/:brandName
// @access Public
const getLensesByBrand = asyncHandler(async (req, res) => {
  const { brandName } = req.params;

  const lenses = await Lens.find({
    brandName: new RegExp(`^${brandName}$`, "i"),
  })
    .sort({ minFocalLength: 1 })
    .lean();

  if (!lenses?.length) {
    return res
      .status(404)
      .json({ message: `No lenses found for brand: ${brandName}` });
  }

  res.status(200).json({ data: lenses });
});

// @desc Get lenses by type (prime, zoom, etc.)
// @route GET /lenses/type/:type
// @access Public
const getLensesByType = asyncHandler(async (req, res) => {
  const { type } = req.params;

  const lenses = await Lens.find({
    type: new RegExp(`^${type}$`, "i"),
  })
    .sort({ brandName: 1, minFocalLength: 1 })
    .lean();

  if (!lenses?.length) {
    return res
      .status(404)
      .json({ message: `No lenses found of type: ${type}` });
  }

  res.status(200).json({ data: lenses });
});

// @desc Create a new lens
// @route POST /lenses
// @access Private
const createNewLens = asyncHandler(async (req, res) => {
  const { brandName, seriesName, minFocalLength, maxFocalLength, fStop, type } =
    req.body;

  // Validate required fields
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

  // Check for duplicate
  const duplicate = await Lens.findOne({
    brandName: new RegExp(`^${brandName}$`, "i"),
    seriesName: new RegExp(`^${seriesName}$`, "i"),
    minFocalLength,
    maxFocalLength,
    fStop,
  }).lean();

  if (duplicate) {
    return res.status(409).json({
      message: `Lens ${brandName} ${seriesName} ${minFocalLength}-${maxFocalLength}mm f/${fStop} already exists`,
    });
  }

  const lens = await Lens.create({
    brandName,
    seriesName,
    minFocalLength,
    maxFocalLength,
    fStop,
    type,
  });

  if (lens) {
    res.status(201).json({
      message: "Lens created successfully",
      data: lens,
    });
  } else {
    res.status(400).json({ message: "Invalid lens data" });
  }
});

// @desc Update existing lens
// @route PATCH /lenses/:id
// @access Private
const updateLens = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { brandName, seriesName, minFocalLength, maxFocalLength, fStop, type } =
    req.body;

  // Validate required fields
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

  const lens = await Lens.findById(id);

  if (!lens) {
    return res.status(404).json({ message: "Lens not found" });
  }

  // Check for duplicate (excluding current lens)
  const duplicate = await Lens.findOne({
    _id: { $ne: id },
    brandName: new RegExp(`^${brandName}$`, "i"),
    seriesName: new RegExp(`^${seriesName}$`, "i"),
    minFocalLength,
    maxFocalLength,
    fStop,
  }).lean();

  if (duplicate) {
    return res.status(409).json({
      message: `Lens ${brandName} ${seriesName} ${minFocalLength}-${maxFocalLength}mm f/${fStop} already exists`,
    });
  }

  lens.brandName = brandName;
  lens.seriesName = seriesName;
  lens.minFocalLength = minFocalLength;
  lens.maxFocalLength = maxFocalLength;
  lens.fStop = fStop;
  lens.type = type;

  const updatedLens = await lens.save();

  res.status(200).json({
    message: "Lens updated successfully",
    data: updatedLens,
  });
});

// @desc Delete a lens
// @route DELETE /lenses/:id
// @access Private
const deleteLens = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const lens = await Lens.findById(id);

  if (!lens) {
    return res.status(404).json({ message: "Lens not found" });
  }

  await lens.deleteOne();

  res.status(200).json({
    message: `Lens ${lens.brandName} ${lens.seriesName} deleted successfully`,
  });
});

module.exports = {
  getAllLenses,
  getLensById,
  getAllBrands,
  getLensesByBrand,
  getLensesByType,
  createNewLens,
  updateLens,
  deleteLens,
};
