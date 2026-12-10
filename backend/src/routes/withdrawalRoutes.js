const express = require("express");
const { protect, authorize } = require("../middleware/auth");
const {
  createWithdrawal,
  getMyWithdrawals,
  getAllWithdrawals,
  updateWithdrawalStatus,
} = require("../controllers/withdrawalController");

const router = express.Router();

// Worker routes
router.post("/", protect, authorize("worker"), createWithdrawal);
router.get("/my", protect, authorize("worker"), getMyWithdrawals);

// Admin routes
router.get("/admin/all", protect, authorize("admin"), getAllWithdrawals);
router.put("/admin/:withdrawalId", protect, authorize("admin"), updateWithdrawalStatus);

module.exports = router;