const express = require("express");
const router = express.Router();
const lensController = require("../controllers/lensController");

// Public routes
router
  .route("/")
  .get(lensController.getAllLenses)
  .post(lensController.createNewLens);

router.route("/brands/list").get(lensController.getAllBrands);

router.route("/brand/:brandName").get(lensController.getLensesByBrand);

router.route("/type/:type").get(lensController.getLensesByType);

router
  .route("/:id")
  .get(lensController.getLensById)
  .patch(lensController.updateLens)
  .delete(lensController.deleteLens);

module.exports = router;
