const express = require("express");
const router = express.Router();
const rollController = require("../controllers/rollsController");

// Main CRUD routes
router
  .route("/")
  .get(rollController.getAllRolls)
  .post(rollController.createNewRoll);

router.route("/status/:status/:userId").get(rollController.getRollsByStatus);

// Workflow action routes (before :id to prevent conflicts)
router.route("/:id/unload").patch(rollController.unloadRoll);

router.route("/:id/develop").patch(rollController.developRoll);

router.route("/:id/scan").patch(rollController.scanRoll);

router.route("/:id/complete").patch(rollController.completeRoll);

// Single roll routes
router
  .route("/:id")
  .get(rollController.getRollById)
  .patch(rollController.updateRoll)
  .delete(rollController.deleteRoll);

module.exports = router;
