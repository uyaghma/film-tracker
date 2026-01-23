const express = require("express");
const router = express.Router();
const usersController = require("../controllers/usersController");

// ==================== USER ROUTES ====================

router.get("/", usersController.getAllUsers);
router.get("/username/:username", usersController.getUserByName);
router.get("/:id", usersController.getUserById);

router.post("/", usersController.createNewUser);

router.patch("/:id", usersController.updateUser);

router.delete("/:id", usersController.deleteUser);

// ==================== CAMERA ROUTES ====================

router.get("/:id/cameras", usersController.getUserCameras);
router.get("/:userId/cameras/:cameraId", usersController.getUserCameraById);

router.post("/:id/cameras", usersController.addUserCamera);

router.patch("/:userId/cameras/:cameraId", usersController.updateUserCamera);

router.delete("/:userId/cameras/:cameraId", usersController.deleteUserCamera);

// ==================== LENS ROUTES ====================

router.get("/:id/lenses", usersController.getUserLenses);
router.get("/:userId/lenses/:lensId", usersController.getUserLensById);

router.post("/:id/lenses", usersController.addUserLens);

router.patch("/:userId/lenses/:lensId", usersController.updateUserLens);

router.delete("/:userId/lenses/:lensId", usersController.deleteUserLens);

module.exports = router;
