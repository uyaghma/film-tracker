const Roll = require("../models/Roll");
const asyncHandler = require("express-async-handler");

// @desc Get all rolls for a user
// @route GET /rolls
// @access Private
const getAllRolls = asyncHandler(async (req, res) => {
  const {
    userId,
    active,
    developed,
    scanned,
    completed,
    status,
    startDate,
    endDate,
  } = req.query;

  if (!userId) {
    return res.status(400).json({ message: "User ID is required" });
  }

  let query = { userId };

  // Build query based on filters
  if (active !== undefined) {
    query.active = active === "true";
  }

  if (developed !== undefined) {
    query.developed = developed === "true";
  }

  if (scanned !== undefined) {
    query.scanned = scanned === "true";
  }

  if (completed !== undefined) {
    query.completed = completed === "true";
  }

  // Filter by workflow status
  if (status) {
    switch (status) {
      case "active":
        query.active = true;
        break;
      case "unloaded":
        query.active = false;
        query.developed = false;
        break;
      case "developed":
        query.active = false;
        query.developed = true;
        query.scanned = false;
        break;
      case "scanned":
        query.active = false;
        query.developed = true;
        query.scanned = true;
        query.completed = false;
        break;
      case "completed":
        query.completed = true;
        break;
    }
  }

  // Filter by date range
  if (startDate || endDate) {
    query.loadDate = {};
    if (startDate) query.loadDate.$gte = new Date(startDate);
    if (endDate) query.loadDate.$lte = new Date(endDate);
  }

  const rolls = await Roll.find(query)
    .populate("filmStock", "brandName stockName iso type format")
    .populate("cameraUsed", "brandName seriesName type filmType")
    .populate(
      "lensUsed",
      "brandName seriesName minFocalLength maxFocalLength fStop type",
    )
    .sort({ loadDate: -1 })
    .lean();

  if (!rolls?.length) {
    return res.status(200).json({ message: "No rolls found", data: [] });
  }

  res.status(200).json({ data: rolls });
});

// @desc Get a single roll by ID
// @route GET /rolls/:id
// @access Private
const getRollById = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const roll = await Roll.findById(id)
    .populate("filmStock", "brandName stockName iso type format")
    .populate("cameraUsed", "brandName seriesName type filmType")
    .populate(
      "lensUsed",
      "brandName seriesName minFocalLength maxFocalLength fStop type",
    )
    .lean();

  if (!roll) {
    return res.status(404).json({ message: "Roll not found" });
  }

  res.status(200).json({ data: roll });
});

// @desc Get rolls by workflow status
// @route GET /rolls/status/:status/:userId
// @access Private
const getRollsByStatus = asyncHandler(async (req, res) => {
  const { status, userId } = req.params;

  const validStatuses = [
    "active",
    "unloaded",
    "developed",
    "scanned",
    "completed",
  ];

  if (!validStatuses.includes(status)) {
    return res.status(400).json({
      message:
        "Invalid status. Must be one of: active, unloaded, developed, scanned, completed",
    });
  }

  const rolls = await Roll.findByStatus(userId, status);

  if (!rolls?.length) {
    return res
      .status(200)
      .json({ message: `No ${status} rolls found`, data: [] });
  }

  res.status(200).json({ data: rolls });
});

// @desc Create a new roll
// @route POST /rolls
// @access Private
const createNewRoll = asyncHandler(async (req, res) => {
  const {
    userId,
    loadDate,
    filmStock,
    cameraUsed,
    lensUsed,
    pushPull,
    shootDetails,
    rollRating,
  } = req.body;

  // Validate required fields
  if (!userId || !loadDate || !filmStock || !cameraUsed || !lensUsed) {
    return res.status(400).json({
      message:
        "userId, loadDate, filmStock, cameraUsed, and lensUsed are required",
    });
  }

  const roll = await Roll.create({
    userId,
    loadDate,
    filmStock,
    cameraUsed,
    lensUsed,
    pushPull: pushPull || "0",
    shootDetails,
    rollRating: rollRating || 0,
    active: true,
    developed: false,
    scanned: false,
    completed: false,
  });

  // Populate the references before sending response
  const populatedRoll = await Roll.findById(roll._id)
    .populate("filmStock", "brandName stockName iso type format")
    .populate("cameraUsed", "brandName seriesName type filmType")
    .populate(
      "lensUsed",
      "brandName seriesName minFocalLength maxFocalLength fStop type",
    );

  res.status(201).json({
    message: "Roll created successfully",
    data: populatedRoll,
  });
});

// @desc Update existing roll
// @route PATCH /rolls/:id
// @access Private
const updateRoll = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const updateData = req.body;

  const roll = await Roll.findById(id);

  if (!roll) {
    return res.status(404).json({ message: "Roll not found" });
  }

  // Update fields
  const allowedUpdates = [
    "loadDate",
    "unloadDate",
    "developedBy",
    "scannedBy",
    "developmentNotes",
    "scanNotes",
    "shootDetails",
    "filmStock",
    "pushPull",
    "cameraUsed",
    "lensUsed",
    "rollRating",
    "active",
    "developed",
    "scanned",
    "completed",
  ];

  allowedUpdates.forEach((field) => {
    if (updateData[field] !== undefined) {
      roll[field] = updateData[field];
    }
  });

  try {
    const updatedRoll = await roll.save();

    // Populate the references
    const populatedRoll = await Roll.findById(updatedRoll._id)
      .populate("filmStock", "brandName stockName iso type format")
      .populate("cameraUsed", "brandName seriesName type filmType")
      .populate(
        "lensUsed",
        "brandName seriesName minFocalLength maxFocalLength fStop type",
      );

    res.status(200).json({
      message: "Roll updated successfully",
      data: populatedRoll,
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// @desc Unload a roll (set active to false, auto-set unloadDate if not provided)
// @route PATCH /rolls/:id/unload
// @access Private
const unloadRoll = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { unloadDate } = req.body;

  const roll = await Roll.findById(id);

  if (!roll) {
    return res.status(404).json({ message: "Roll not found" });
  }

  if (!roll.active) {
    return res.status(400).json({ message: "Roll is already unloaded" });
  }

  // Set unloadDate if provided, otherwise pre-save hook will set it to now
  if (unloadDate) {
    roll.unloadDate = unloadDate;
  }
  roll.active = false;

  const updatedRoll = await roll.save();

  const populatedRoll = await Roll.findById(updatedRoll._id)
    .populate("filmStock", "brandName stockName iso type format")
    .populate("cameraUsed", "brandName seriesName type filmType")
    .populate(
      "lensUsed",
      "brandName seriesName minFocalLength maxFocalLength fStop type",
    );

  res.status(200).json({
    message: "Roll unloaded successfully",
    data: populatedRoll,
  });
});

// @desc Mark roll as developed
// @route PATCH /rolls/:id/develop
// @access Private
const developRoll = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { developedBy, developmentNotes } = req.body;

  if (!developedBy) {
    return res.status(400).json({ message: "developedBy is required" });
  }

  const roll = await Roll.findById(id);

  if (!roll) {
    return res.status(404).json({ message: "Roll not found" });
  }

  if (roll.active) {
    return res.status(400).json({
      message: "Roll must be unloaded before it can be developed",
    });
  }

  if (!roll.unloadDate) {
    return res.status(400).json({
      message: "Roll must have an unload date before it can be developed",
    });
  }

  if (roll.developed) {
    return res
      .status(400)
      .json({ message: "Roll is already marked as developed" });
  }

  roll.developedBy = developedBy;
  if (developmentNotes) roll.developmentNotes = developmentNotes;
  // developed flag will be auto-set by pre-save hook

  const updatedRoll = await roll.save();

  const populatedRoll = await Roll.findById(updatedRoll._id)
    .populate("filmStock", "brandName stockName iso type format")
    .populate("cameraUsed", "brandName seriesName type filmType")
    .populate(
      "lensUsed",
      "brandName seriesName minFocalLength maxFocalLength fStop type",
    );

  res.status(200).json({
    message: "Roll marked as developed",
    data: populatedRoll,
  });
});

// @desc Mark roll as scanned
// @route PATCH /rolls/:id/scan
// @access Private
const scanRoll = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { scannedBy, scanNotes } = req.body;

  if (!scannedBy) {
    return res.status(400).json({ message: "scannedBy is required" });
  }

  const roll = await Roll.findById(id);

  if (!roll) {
    return res.status(404).json({ message: "Roll not found" });
  }

  if (roll.active) {
    return res.status(400).json({
      message: "Roll must be unloaded before it can be scanned",
    });
  }

  if (!roll.developed) {
    return res.status(400).json({
      message: "Roll must be developed before it can be scanned",
    });
  }

  if (roll.scanned) {
    return res
      .status(400)
      .json({ message: "Roll is already marked as scanned" });
  }

  roll.scannedBy = scannedBy;
  if (scanNotes) roll.scanNotes = scanNotes;
  // scanned flag will be auto-set by pre-save hook

  const updatedRoll = await roll.save();

  const populatedRoll = await Roll.findById(updatedRoll._id)
    .populate("filmStock", "brandName stockName iso type format")
    .populate("cameraUsed", "brandName seriesName type filmType")
    .populate(
      "lensUsed",
      "brandName seriesName minFocalLength maxFocalLength fStop type",
    );

  res.status(200).json({
    message: "Roll marked as scanned",
    data: populatedRoll,
  });
});

// @desc Mark roll as completed
// @route PATCH /rolls/:id/complete
// @access Private
const completeRoll = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const roll = await Roll.findById(id);

  if (!roll) {
    return res.status(404).json({ message: "Roll not found" });
  }

  if (roll.active) {
    return res.status(400).json({
      message: "Roll must be unloaded before it can be completed",
    });
  }

  if (!roll.developed) {
    return res.status(400).json({
      message: "Roll must be developed before it can be completed",
    });
  }

  if (!roll.scanned) {
    return res.status(400).json({
      message: "Roll must be scanned before it can be completed",
    });
  }

  if (roll.completed) {
    return res.status(400).json({ message: "Roll is already completed" });
  }

  roll.completed = true;

  const updatedRoll = await roll.save();

  const populatedRoll = await Roll.findById(updatedRoll._id)
    .populate("filmStock", "brandName stockName iso type format")
    .populate("cameraUsed", "brandName seriesName type filmType")
    .populate(
      "lensUsed",
      "brandName seriesName minFocalLength maxFocalLength fStop type",
    );

  res.status(200).json({
    message: "Roll marked as completed",
    data: populatedRoll,
  });
});

// @desc Delete a roll
// @route DELETE /rolls/:id
// @access Private
const deleteRoll = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const roll = await Roll.findById(id);

  if (!roll) {
    return res.status(404).json({ message: "Roll not found" });
  }

  await roll.deleteOne();

  res.status(200).json({
    message: "Roll deleted successfully",
  });
});

module.exports = {
  getAllRolls,
  getRollById,
  getRollsByStatus,
  createNewRoll,
  updateRoll,
  unloadRoll,
  developRoll,
  scanRoll,
  completeRoll,
  deleteRoll,
};
