const mongoose = require("mongoose");

const groupTaskSchema = new mongoose.Schema(
  {
    // Task owner (farmer who creates the task)
    farmerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    // Task details
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    category: {
      type: String,
      enum: ["harvesting", "planting", "weeding", "irrigation", "fertilizing", "spraying", "land_preparation", "other"],
      required: true,
    },
    // Location
    location: { type: String, default: "", trim: true },
    geo: {
      type: { type: String, enum: ["Point"], default: "Point" },
      coordinates: { type: [Number], default: [0, 0] }, // [longitude, latitude]
    },
    // Timing
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true },
    startTime: { type: String, default: "08:00" }, // HH:mm format
    endTime: { type: String, default: "17:00" }, // HH:mm format
    // Workers needed
    workersNeeded: { type: Number, required: true, min: 1, max: 50 },
    workersJoined: { type: Number, default: 0 },
    // Payment
    paymentType: {
      type: String,
      enum: ["per_day", "per_acre", "per_task", "hourly"],
      required: true,
    },
    paymentAmount: { type: Number, required: true, min: 0 },
    currency: { type: String, default: "INR" },
    // Requirements
    requiredSkills: [{ type: String, trim: true }],
    experienceRequired: { type: Number, default: 0, min: 0 }, // years
    // Status
    status: {
      type: String,
      enum: ["draft", "open", "in_progress", "completed", "cancelled", "closed"],
      default: "draft",
    },
    // Workers who have applied/joined
    participants: [{
      workerId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
      workerProfileId: { type: mongoose.Schema.Types.ObjectId, ref: "Worker" },
      status: {
        type: String,
        enum: ["applied", "approved", "rejected", "joined", "completed", "left"],
        default: "applied",
      },
      appliedAt: { type: Date, default: Date.now },
      approvedAt: Date,
      joinedAt: Date,
      completedAt: Date,
      daysWorked: { type: Number, default: 0 },
      paymentDue: { type: Number, default: 0 },
      paymentPaid: { type: Boolean, default: false },
      rating: { type: Number, min: 0, max: 5 },
      review: String,
    }],
    // Admin
    isPublic: { type: Boolean, default: true },
    allowAutoApprove: { type: Boolean, default: false },
    // Completion
    completedAt: Date,
    completionNotes: String,
    // Attachments
    attachments: [{
      url: String,
      type: { type: String, enum: ["image", "document", "map"] },
      uploadedAt: { type: Date, default: Date.now },
    }],
  },
  { timestamps: true }
);

// Indexes
groupTaskSchema.index({ geo: "2dsphere" });
groupTaskSchema.index({ farmerId: 1, status: 1 });
groupTaskSchema.index({ "participants.workerId": 1 });
groupTaskSchema.index({ status: 1, startDate: 1 });
groupTaskSchema.index({ category: 1 });

// Virtual for available spots
groupTaskSchema.virtual("availableSpots").get(function () {
  return Math.max(0, this.workersNeeded - this.workersJoined);
});

// Virtual for isFull
groupTaskSchema.virtual("isFull").get(function () {
  return this.workersJoined >= this.workersNeeded;
});

// Method to add participant
groupTaskSchema.methods.addParticipant = function (workerId, workerProfileId) {
  // Check if already applied
  const existing = this.participants.find(
    (p) => p.workerId.toString() === workerId.toString()
  );
  if (existing) {
    throw new Error("Worker has already applied to this task");
  }

  // Check if full
  if (this.isFull) {
    throw new Error("Task is full");
  }

  // Check if task is open
  if (this.status !== "open") {
    throw new Error("Task is not accepting applications");
  }

  const newParticipant = {
    workerId,
    workerProfileId,
    status: this.allowAutoApprove ? "approved" : "applied",
    appliedAt: new Date(),
    approvedAt: this.allowAutoApprove ? new Date() : null,
  };

  this.participants.push(newParticipant);
  if (this.allowAutoApprove) {
    this.workersJoined += 1;
  }
  return newParticipant;
};

// Method to approve participant
groupTaskSchema.methods.approveParticipant = function (workerId) {
  const participant = this.participants.find(
    (p) => p.workerId.toString() === workerId.toString()
  );
  if (!participant) {
    throw new Error("Participant not found");
  }
  if (participant.status !== "applied") {
    throw new Error("Participant is not in applied status");
  }
  if (this.isFull) {
    throw new Error("Task is full");
  }

  participant.status = "approved";
  participant.approvedAt = new Date();
  this.workersJoined += 1;
  return participant;
};

// Method to reject participant
groupTaskSchema.methods.rejectParticipant = function (workerId, reason) {
  const participant = this.participants.find(
    (p) => p.workerId.toString() === workerId.toString()
  );
  if (!participant) {
    throw new Error("Participant not found");
  }
  if (participant.status !== "applied") {
    throw new Error("Participant is not in applied status");
  }

  participant.status = "rejected";
  participant.rejectionReason = reason;
  return participant;
};

// Method for worker to join
groupTaskSchema.methods.joinTask = function (workerId) {
  const participant = this.participants.find(
    (p) => p.workerId.toString() === workerId.toString()
  );
  if (!participant) {
    throw new Error("Worker not approved for this task");
  }
  if (participant.status !== "approved") {
    throw new Error("Worker must be approved before joining");
  }

  participant.status = "joined";
  participant.joinedAt = new Date();
  return participant;
};

// Method to mark participant as completed
groupTaskSchema.methods.completeParticipant = function (workerId, daysWorked) {
  const participant = this.participants.find(
    (p) => p.workerId.toString() === workerId.toString()
  );
  if (!participant) {
    throw new Error("Participant not found");
  }
  if (participant.status !== "joined") {
    throw new Error("Participant must be joined to complete");
  }

  participant.status = "completed";
  participant.completedAt = new Date();
  participant.daysWorked = daysWorked;
  participant.paymentDue = this.calculatePayment(daysWorked);
  return participant;
};

// Calculate payment based on payment type
groupTaskSchema.methods.calculatePayment = function (daysWorked) {
  switch (this.paymentType) {
    case "per_day":
      return this.paymentAmount * daysWorked;
    case "hourly":
      // Assume 8 hours per day
      return this.paymentAmount * daysWorked * 8;
    case "per_acre":
      // This would need acreage info - simplified
      return this.paymentAmount;
    case "per_task":
      return this.paymentAmount;
    default:
      return this.paymentAmount * daysWorked;
  }
};

// Check if task can start
groupTaskSchema.methods.canStart = function () {
  return this.status === "open" && this.workersJoined > 0 && new Date() >= this.startDate;
};

// Check if task is overdue
groupTaskSchema.methods.isOverdue = function () {
  return this.status === "in_progress" && new Date() > this.endDate;
};

groupTaskSchema.set("toJSON", { virtuals: true });
groupTaskSchema.set("toObject", { virtuals: true });

module.exports = mongoose.model("GroupTask", groupTaskSchema);