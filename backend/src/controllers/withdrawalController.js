const Withdrawal = require("../models/Withdrawal");
const User = require("../models/User");
const Transaction = require("../models/Transaction");
const Notification = require("../models/Notification");
const ApiError = require("../utils/apiError");
const { notify } = require("../utils/notify");

// Create withdrawal request
exports.createWithdrawal = async (req, res) => {
  try {
    const { amount, method, bankDetails, upiId } = req.body;
    const workerId = req.user.id;

    // Validate amount
    if (!amount || amount < 100) {
      throw new ApiError(400, "Minimum withdrawal amount is ₹100");
    }

    // Check if worker has sufficient earnings
    const worker = await User.findById(workerId);
    if (!worker) {
      throw new ApiError(404, "Worker not found");
    }

    // Validate method-specific details
    if (method === "bank_transfer") {
      if (!bankDetails || !bankDetails.accountHolder || !bankDetails.accountNumber || !bankDetails.ifsc || !bankDetails.bankName) {
        throw new ApiError(400, "All bank details are required for bank transfer");
      }
    } else if (method === "upi") {
      if (!upiId) {
        throw new ApiError(400, "UPI ID is required for UPI withdrawal");
      }
    }

    const withdrawal = new Withdrawal({
      workerId,
      amount,
      method,
      bankDetails,
      upiId,
      status: "pending",
    });

    await withdrawal.save();

    // Notify admins
    const admins = await User.find({ role: "admin", isActive: true }).select("_id");
    if (admins.length) {
      await Notification.insertMany(
        admins.map((admin) => ({
          userId: admin._id,
          type: "withdrawal",
          title: "New withdrawal request",
          message: `Worker ${worker.name} requested withdrawal of ₹${amount.toLocaleString("en-IN")} via ${method}.`,
          link: "/dashboard/admin/withdrawals",
          metadata: { withdrawalId: withdrawal._id },
        }))
      );
    }

    res.status(201).json({
      success: true,
      message: "Withdrawal request submitted successfully",
      withdrawal,
    });
  } catch (error) {
    // Errors are handled by the central error handler
    throw error;
  }
};

// Get worker's withdrawals
exports.getMyWithdrawals = async (req, res) => {
  try {
    const workerId = req.user.id;
    const withdrawals = await Withdrawal.find({ workerId }).sort({ createdAt: -1 });
    res.status(200).json({ success: true, withdrawals });
  } catch (error) {
    throw error;
  }
};

// Admin: Get all withdrawals
exports.getAllWithdrawals = async (req, res) => {
  try {
    const filter = {};
    if (req.query.status) filter.status = req.query.status;
    if (req.query.method) filter.method = req.query.method;

    const withdrawals = await Withdrawal.find(filter)
      .populate("workerId", "name email phone")
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, withdrawals });
  } catch (error) {
    throw error;
  }
};

// Admin: Update withdrawal status
exports.updateWithdrawalStatus = async (req, res) => {
  try {
    const { withdrawalId } = req.params;
    const { status, adminNotes, transactionRef } = req.body;

    const withdrawal = await Withdrawal.findById(withdrawalId);
    if (!withdrawal) {
      throw new ApiError(404, "Withdrawal not found");
    }

    if (!["pending", "approved", "rejected", "completed", "failed"].includes(status)) {
      throw new ApiError(400, "Invalid status");
    }

    withdrawal.status = status;
    withdrawal.adminNotes = adminNotes;
    withdrawal.transactionRef = transactionRef;
    withdrawal.processedAt = new Date();
    withdrawal.processedBy = req.user.id;

    await withdrawal.save();

    // Notify worker
    let message = "";
    let severity = "info";
    if (status === "approved") {
      message = `Your withdrawal request of ₹${withdrawal.amount.toLocaleString("en-IN")} has been approved and is being processed.`;
    } else if (status === "completed") {
      message = `Your withdrawal of ₹${withdrawal.amount.toLocaleString("en-IN")} has been completed.`;
      severity = "success";
    } else if (status === "rejected") {
      message = `Your withdrawal request was rejected. Reason: ${adminNotes || "Not specified"}`;
      severity = "warning";
    } else if (status === "failed") {
      message = `Your withdrawal could not be processed. Please contact support.`;
      severity = "warning";
    }

    await Notification.create({
      userId: withdrawal.workerId,
      type: "withdrawal",
      title: `Withdrawal ${status}`,
      message,
      severity,
      link: "/dashboard/worker/withdraw",
      metadata: { withdrawalId: withdrawal._id },
    });

    res.status(200).json({ success: true, message: "Withdrawal status updated", withdrawal });
  } catch (error) {
    throw error;
  }
};