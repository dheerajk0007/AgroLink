const express = require("express");
const { protect } = require("../middleware/auth");
const {
  setup2FA,
  verify2FA,
  disable2FA,
  get2FAStatus,
  regenerateBackupCodes,
} = require("../controllers/twoFactorController");

const router = express.Router();

// 2FA routes - all require authentication
router.get("/status", protect, get2FAStatus);
router.post("/setup", protect, setup2FA);
router.post("/verify", protect, verify2FA);
router.post("/disable", protect, disable2FA);
router.post("/regenerate-codes", protect, regenerateBackupCodes);

module.exports = router;