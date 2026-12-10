const express = require("express");
const { protect, authorize } = require("../middleware/auth");
const {
  getPlans,
  getMySubscription,
  subscribe,
  cancelSubscription,
  getSubscriptionHistory,
  adminGetAllSubscriptions,
  adminUpdateSubscription,
} = require("../controllers/subscriptionController");

const router = express.Router();

// Public-ish: get available plans
router.get("/plans", protect, getPlans);

// User subscription routes
router.get("/my", protect, getMySubscription);
router.post("/subscribe", protect, subscribe);
router.put("/cancel", protect, cancelSubscription);
router.get("/history", protect, getSubscriptionHistory);

// Admin routes
router.get("/admin/all", protect, authorize("admin"), adminGetAllSubscriptions);
router.put("/admin/:subscriptionId", protect, authorize("admin"), adminUpdateSubscription);

module.exports = router;