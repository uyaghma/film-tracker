const FilmStock = require("../models/FilmStock");
const asyncHandler = require("express-async-handler");

// @desc Get all FilmStocks
// @route GET /FilmStocks
const getAllFilmStocks = asyncHandler(async (req, res) => {});

// @desc Create a new FilmStock
// @route POST /FilmStocks
const createNewFilmStock = asyncHandler(async (req, res) => {});

// @desc Update existing FilmStock
// @route PATCH /FilmStocks
const updateFilmStock = asyncHandler(async (req, res) => {});

// @desc Delete a FilmStock
// @route DELETE /FilmStocks
const deleteFilmStock = asyncHandler(async (req, res) => {});

module.exports = {
  getAllFilmStocks,
  createNewFilmStock,
  updateFilmStock,
  deleteFilmStock,
};
