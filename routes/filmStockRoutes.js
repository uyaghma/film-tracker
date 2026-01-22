const express = require("express");
const router = express.Router();
const filmStockController = require("../controllers/filmStocksController");

// Public routes
router
  .route("/")
  .get(filmStockController.getAllFilmStocks)
  .post(filmStockController.createNewFilmStock);

router.route("/brands/list").get(filmStockController.getAllBrands);

router.route("/brand/:brandName").get(filmStockController.getStocksByBrand);

router
  .route("/:id")
  .get(filmStockController.getFilmStockById)
  .patch(filmStockController.updateFilmStock)
  .delete(filmStockController.deleteFilmStock);

module.exports = router;
