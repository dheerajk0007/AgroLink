const TwoFactor = require("../models/TwoFactor");
const User = require("../models/User");
const speakeasy = require("speakeasy");
const qrcode = require("qrcode");
const Notification = require("../models/Notification");
const asyncHandler = require("../utils/asyncHandler");
const ApiError = require("../utils/apiError");

// Get 2FA status
exports.get2FAStatus = asyncHandler(async (req, res) => {
  const twoFactor = await TwoFactor.findOne({ userId: req.user.id });

  if (!twoFactor) {
    return res.status(200).json({
      success: true,
      enabled: false,
      method: null,
      hasBackupCodes: false,
    });
  }

  res.status(200).json({
    success: true,
    enabled: twoFactor.isEnabled,
    method: twoFactor.method,
    hasBackupCodes: twoFactor.backupCodes && twoFactor.backupCodes.length > 0,
    lastVerified: twoFactor.lastVerified,
  });
});

// Setup 2FA
exports.setup2FA = asyncHandler(async (req, res) => {
  const { method } = req.body;
  const userId = req.user.id;

  if (!["email", "sms", "authenticator"].includes(method)) {
    throw new ApiError(400, "Invalid 2FA method. Must be email, sms, or authenticator");
  }

  let twoFactor = await TwoFactor.findOne({ userId });

  if (!twoFactor) {
    twoFactor = new TwoFactor({ userId, method });
  } else {
    twoFactor.method = method;
  }

  let qrCode = null;
  let backupCodes = null;

  if (method === "authenticator") {
    const secret = speakeasy.generateSecret({ name: `AgroLink (${req.user.email})` });
    twoFactor.secret = secret.base32;
    twoFactor.backupCodes = twoFactor.generateBackupCodes();
    backupCodes = twoFactor.backupCodes.map((bc) => bc.code);

    qrCode = await qrcode.toDataURL(secret.otpauth_url);
  } else if (method === "sms") {
    if (!req.user.phone) {
      throw new ApiError(400, "Phone number is required for SMS 2FA. Please update your profile first.");
    }
    twoFactor.phone = req.user.phone;
    twoFactor.backupCodes = twoFactor.generateBackupCodes();
    backupCodes = twoFactor.backupCodes.map((bc) => bc.code);
  } else if (method === "email") {
    twoFactor.backupCodes = twoFactor.generateBackupCodes();
    backupCodes = twoFactor.backupCodes.map((bc) => bc.code);
  }

  twoFactor.isEnabled = false; // Will be enabled after verification
  await twoFactor.save();

  res.status(200).json({
    success: true,
    message: "2FA setup initiated. Please verify to enable.",
    qrCode,
    backupCodes,
    method,
    secret: method === "authenticator" ? twoFactor.secret : null,
  });
});

// Verify 2FA code
exports.verify2FA = asyncHandler(async (req, res) => {
  const { code, method } = req.body;
  const userId = req.user.id;

  const twoFactor = await TwoFactor.findOne({ userId });
  if (!twoFactor) {
    throw new ApiError(400, "2FA not set up. Please set up 2FA first.");
  }

  if (twoFactor.isLocked()) {
    throw new ApiError(429, "Too many failed attempts. Try again later.");
  }

  let isValid = false;

  if (method === "authenticator") {
    if (!twoFactor.secret) {
      throw new ApiError(400, "Authenticator not configured");
    }
    isValid = speakeasy.totp.verify({
      secret: twoFactor.secret,
      encoding: "base32",
      token: code,
      window: 2,
    });
  } else if (method === "backup") {
    isValid = twoFactor.verifyBackupCode(code);
  } else {
    // For email/sms, the code would be sent via a separate OTP service
    // For now, we'll check against backup codes
    isValid = twoFactor.verifyBackupCode(code);
  }

  if (!isValid) {
    twoFactor.incrementFailedAttempts();
    await twoFactor.save();
    throw new ApiError(401, "Invalid code");
  }

  twoFactor.resetFailedAttempts();
  twoFactor.isEnabled = true;
  await twoFactor.save();

  await Notification.create({
    userId,
    type: "security",
    title: "2FA enabled",
    message: `Two-factor authentication (${twoFactor.method}) has been enabled for your account.`,
    link: "/dashboard/farmer/settings",
    metadata: { method: twoFactor.method },
  });

  res.status(200).json({
    success: true,
    message: "2FA verified and enabled successfully",
    enabled: true,
    backupCodes: twoFactor.backupCodes.filter((bc) => !bc.used).map((bc) => bc.code),
  });
});

// Disable 2FA
exports.disable2FA = asyncHandler(async (req, res) => {
  const { password } = req.body;
  const userId = req.user.id;

  const user = await User.findById(userId).select("+password");
  if (!user || !(await user.matchPassword(password))) {
    throw new ApiError(400, "Incorrect password");
  }

  const twoFactor = await TwoFactor.findOne({ userId });
  if (!twoFactor) {
    return res.status(200).json({ success: true, message: "2FA was not enabled" });
  }

  twoFactor.isEnabled = false;
  twoFactor.method = "email";
  twoFactor.secret = null;
  twoFactor.backupCodes = [];
  await twoFactor.save();

  await Notification.create({
    userId,
    type: "security",
    title: "2FA disabled",
    message: "Two-factor authentication has been disabled for your account.",
    link: "/dashboard/farmer/settings",
    metadata: {},
  });

  res.status(200).json({ success: true, message: "2FA disabled successfully" });
});

// Regenerate backup codes
exports.regenerateBackupCodes = asyncHandler(async (req, res) => {
  const userId = req.user.id;

  const twoFactor = await TwoFactor.findOne({ userId });
  if (!twoFactor) {
    throw new ApiError(400, "2FA not set up");
  }

  if (!twoFactor.isEnabled) {
    throw new ApiError(400, "2FA must be enabled to regenerate backup codes");
  }

  twoFactor.generateBackupCodes();
  await twoFactor.save();

  res.status(200).json({
    success: true,
    message: "Backup codes regenerated",
    backupCodes: twoFactor.backupCodes.map((bc) => bc.code),
  });
});