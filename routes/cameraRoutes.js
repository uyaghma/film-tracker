const express = require("express");
const router = express.Router();
const cameraController = require("../controllers/cameraController");

// Public routes
router
  .route("/")
  .get(cameraController.getAllCameras)
  .post(cameraController.createNewCamera);

router.route("/brands/list").get(cameraController.getAllBrands);

router.route("/brand/:brandName").get(cameraController.getCamerasByBrand);

router.route("/type/:type").get(cameraController.getCamerasByType);

router.route("/filmtype/:filmType").get(cameraController.getCamerasByFilmType);

router
  .route("/:id")
  .get(cameraController.getCameraById)
  .patch(cameraController.updateCamera)
  .delete(cameraController.deleteCamera);

module.exports = router;
