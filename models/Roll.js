const mongoose = require("mongoose");

const rollSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      ref: "User",
      index: true,
    },
    loadDate: {
      type: Date,
      required: true,
    },
    unloadDate: {
      type: Date,
      validate: {
        validator: function (value) {
          if (value && this.loadDate) {
            return value >= this.loadDate;
          }
          return true;
        },
        message: "Unload date must be after load date",
      },
    },
    developedBy: {
      type: String,
      validate: {
        validator: function (value) {
          if (value && (this.active || !this.unloadDate)) {
            return false;
          }
          return true;
        },
        message: "Roll must be unloaded before development",
      },
    },
    scannedBy: {
      type: String,
      validate: {
        validator: function (value) {
          if (value && (this.active || !this.unloadDate || !this.developed)) {
            return false;
          }
          return true;
        },
        message: "Roll must be unloaded and developed before being scanned",
      },
    },
    developmentNotes: {
      type: String,
    },
    scanNotes: {
      type: String,
    },
    shootDetails: {
      type: String,
    },
    filmStock: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      ref: "FilmStock",
      index: true,
    },
    pushPull: {
      type: String,
      enum: ["+3", "+2", "+1", "0", "-1", "-2", "-3"],
      default: "0",
    },
    cameraUsed: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      ref: "Camera",
      index: true,
    },
    lensUsed: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      ref: "Lens",
      index: true,
    },
    rollRating: {
      type: Number,
      min: 0,
      max: 5,
      default: 0,
    },
    active: {
      type: Boolean,
      required: true,
      default: true,
      index: true,
    },
    developed: {
      type: Boolean,
      required: true,
      default: false,
      index: true,
      validate: {
        validator: function (value) {
          if (value && (this.active || !this.unloadDate)) {
            return false;
          }
          return true;
        },
        message: "Roll must be unloaded before development",
      },
    },
    scanned: {
      type: Boolean,
      required: true,
      default: false,
      index: true,
      validate: {
        validator: function (value) {
          if (value && (this.active || !this.unloadDate || !this.developed)) {
            return false;
          }
          return true;
        },
        message: "Roll must be unloaded and developed before being scanned",
      },
    },
    completed: {
      type: Boolean,
      required: true,
      default: false,
      index: true,
      validate: {
        validator: function (value) {
          // completed can only be true if active is false, developed is true, and scanned is true
          if (value && (this.active || !this.developed || !this.scanned)) {
            return false;
          }
          return true;
        },
        message:
          "Roll must be unloaded, developed, and scanned before marking as completed",
      },
    },
  },
  {
    timestamps: true,
  },
);

// Compound indexes for most common queries
rollSchema.index({ userId: 1, active: 1 });
rollSchema.index({ userId: 1, completed: 1 });
rollSchema.index({ userId: 1, developed: 1 });
rollSchema.index({ userId: 1, scanned: 1 });
rollSchema.index({ userId: 1, loadDate: -1 });

rollSchema.pre("save", function (next) {
  // Auto-set unloadDate to now if active is being set to false and no unloadDate exists
  if (!this.active && !this.unloadDate) {
    this.unloadDate = new Date();
  }

  // Auto-set active to false if unloadDate is provided
  if (this.unloadDate && this.active) {
    this.active = false;
  }

  // Auto-set developed to true if developedBy is populated
  if (this.developedBy && !this.developed) {
    this.developed = true;
  }

  // Auto-set scanned to true if scannedBy is populated
  if (this.scannedBy && !this.scanned) {
    this.scanned = true;
  }

  // Auto-set completed if all workflow steps are done
  if (!this.active && this.developed && this.scanned && !this.completed) {
    this.completed = true;
  }

  // Reset developed/scanned/completed if roll becomes active again
  if (this.active) {
    if (this.developed || this.scanned || this.completed) {
      this.developed = false;
      this.scanned = false;
      this.completed = false;
      this.developedBy = undefined;
      this.scannedBy = undefined;
    }
  }

  next();
});

rollSchema.methods.getWorkflowStatus = function () {
  if (this.completed) return "completed";
  if (this.scanned) return "scanned";
  if (this.developed) return "developed";
  if (!this.active) return "unloaded";
  return "active";
};

// Instance method to check if can proceed to next step
rollSchema.methods.canDevelop = function () {
  return !this.active && this.unloadDate && !this.developed;
};

rollSchema.methods.canScan = function () {
  return !this.active && this.unloadDate && this.developed && !this.scanned;
};

rollSchema.methods.canComplete = function () {
  return !this.active && this.developed && this.scanned && !this.completed;
};

// Instance method to get roll summary
rollSchema.methods.getSummary = function () {
  const status = this.getWorkflowStatus();
  return `Roll loaded ${this.loadDate.toLocaleDateString()} - Status: ${status}`;
};

// Static method to find rolls by workflow status
rollSchema.statics.findByStatus = function (userId, status) {
  const query = { userId };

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

  return this.find(query)
    .populate("filmStock cameraUsed lensUsed")
    .sort({ loadDate: -1 });
};

module.exports = mongoose.model("Roll", rollSchema);
