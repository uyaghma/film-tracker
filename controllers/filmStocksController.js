const FilmStock = require("../models/FilmStock");
const asyncHandler = require("express-async-handler");

// @desc Get all FilmStocks
// @route GET /stocks
const getAllFilmStocks = asyncHandler(async (req, res) => {
  const { type, format, brandName, search } = req.query;
  let query = {};

  // Build query
  if (type && type !== "all") {
    query.type = type;
  }

  if (format && format !== "all") {
    query.format = format;
  }

  if (brandName) {
    query.brandName = new RegExp(brandName, "i");
  }

  // Search across brand and stock name
  if (search) {
    query.$or = [
      { brandName: new RegExp(search, "i") },
      { stockName: new RegExp(search, "i") },
    ];
  }

  const filmStocks = (await FilmStock.find(query))
    .toSorted({ brandName: 1, stockName: 1 })
    .lean();

  if (!filmStocks?.length) {
    return res.status(404).json({ message: "No film stocks found" });
  }

  res.status(200).json({ data: filmStocks });
});

// @desc Get a single FilmStock by ID
// @route GET /stocks/:id
// @access Public
const getFilmStockById = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const filmStock = await FilmStock.findById(id).lean();

  if (!filmStock) {
    return res.status(404).json({ message: "Film stock not found" });
  }

  res.status(200).json({ data: filmStock });
});

// @desc Get unique brands
// @route GET /stocks/brands/list
// @access Public
const getAllBrands = asyncHandler(async (req, res) => {
  const brands = await FilmStock.distinct("brandName");
  res.json({ data: brands.sort() });
});

// @desc Get stocks by brand
// @route GET /stocks/brand/:brandName
// @access Public
const getStocksByBrand = asyncHandler(async (req, res) => {
  const { brandName } = req.params;

  const stocks = await FilmStock.find({
    brandName: new RegExp(`^${brandName}$`, "i"),
  })
    .sort({ stockName: 1 })
    .lean();

  if (!stocks?.length) {
    return res
      .status(404)
      .json({ message: `No stocks found for brand: ${brandName}` });
  }

  res.status(200).json({ data: stocks });
});

// @desc Create a new FilmStock
// @route POST /stocks
// @access Private
const createNewFilmStock = asyncHandler(async (req, res) => {
  const { brandName, stockName, iso, type, format } = req.body;

  // Validate required fields
  if (!brandName || !stockName || !iso || !type || !format) {
    return res.status(400).json({ message: "All fields are required" });
  }

  // Check for duplicate
  const duplicate = await FilmStock.findOne({
    brandName: new RegExp(`^${brandName}$`, "i"),
    stockName: new RegExp(`^${stockName}$`, "i"),
    format,
  }).lean();

  if (duplicate) {
    return res.status(409).json({
      message: `Film stock ${brandName} ${stockName} (${format}) already exists`,
    });
  }

  const filmStock = await FilmStock.create({
    brandName,
    stockName,
    iso,
    type,
    format,
  });

  if (filmStock) {
    res.status(201).json({
      message: "Film stock created successfully",
      data: filmStock,
    });
  } else {
    res.status(400).json({ message: "Invalid film stock data" });
  }
});

// @desc Update existing FilmStock
// @route PATCH /stocks
// @access Private
const updateFilmStock = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { brandName, stockName, iso, type, format } = req.body;

  // Validate required fields
  if (!brandName || !stockName || !iso || !type || !format) {
    return res.status(400).json({ message: "All fields are required" });
  }

  const filmStock = await FilmStock.findById(id);

  if (!filmStock) {
    return res.status(404).json({ message: "Film stock not found" });
  }

  // Check for duplicate (excluding current stock)
  const duplicate = await FilmStock.findOne({
    _id: { $ne: id },
    brandName: new RegExp(`^${brandName}$`, "i"),
    stockName: new RegExp(`^${stockName}$`, "i"),
    format,
  }).lean();

  if (duplicate) {
    return res.status(409).json({
      message: `Film stock ${brandName} ${stockName} (${format}) already exists`,
    });
  }

  filmStock.brandName = brandName;
  filmStock.stockName = stockName;
  filmStock.iso = iso;
  filmStock.type = type;
  filmStock.format = format;

  const updatedStock = await filmStock.save();

  res.status(200).json({
    message: "Film stock updated successfully",
    data: updatedStock,
  });
});

// @desc Delete a FilmStock
// @route DELETE /stocks/:id
// @access Private
const deleteFilmStock = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const filmStock = await FilmStock.findById(id);

  if (!filmStock) {
    return res.status(404).json({ message: "Film stock not found" });
  }

  await filmStock.deleteOne();

  res.status(200).json({
    message: `Film stock ${filmStock.brandName} ${filmStock.stockName} deleted successfully`,
  });
});

module.exports = {
  getAllFilmStocks,
  createNewFilmStock,
  getFilmStockById,
  getAllBrands,
  getStocksByBrand,
  updateFilmStock,
  deleteFilmStock,
};
