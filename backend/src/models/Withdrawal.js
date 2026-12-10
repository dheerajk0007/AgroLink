const mongoose = require("mongoose");

const withdrawalSchema = new mongoose.Schema(
  {
    workerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    amount: {
      type: Number,
      required: true,
      min: 100,
    },
    method: {
      type: String,
      enum: ["bank_transfer", "upi", "wallet"],
      required: true,
    },
    bankDetails: {
      accountHolder: String,
      accountNumber: String,
      ifsc: String,
      bankName: String,
    },
    upiId: String,
    status: {
      type: String,
      enum: ["pending", "approved", "rejected", "completed", "failed"],
      default: "pending",
    },
    adminNotes: String,
    transactionRef: String,
    processedAt: Date,
    processedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
    updatedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

withdrawalSchema.index({ workerId: 1, createdAt: -1 });
withdrawalSchema.index({ status: 1 });
withdrawalSchema.index({ method: 1 });

module.exports = mongoose.model("Withdrawal", withdrawalSchema);