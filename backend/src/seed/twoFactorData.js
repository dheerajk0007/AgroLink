const User = require("../models/User");
const TwoFactor = require("../models/TwoFactor");
const crypto = require("crypto");
const speakeasy = require("speakeasy");

const randomPassword = () => crypto.randomBytes(18).toString("base64url") + "a1";

const ensureUser = async ({ name, email, role, location, planCode }) => {
  let user = await User.findOne({ email });
  if (user) return user;
  user = await User.create({ name, email, role, location, password: process.env.DEMO_ACCOUNT_PASSWORD || randomPassword(), planCode });
  return user;
};

const seedTwoFactor = async () => {
  // Create users with 2FA enabled
  const usersWith2FA = [
    { 
      name: "2FA Enabled Farmer", 
      email: "2fa.farmer@agrolink.demo", 
      role: "farmer", 
      location: "Pune, MH", 
      planCode: "farmer_pro",
      twoFactor: {
        method: "authenticator",
        isEnabled: true,
      }
    },
    { 
      name: "2FA Email Farmer", 
      email: "2fa.email@agrolink.demo", 
      role: "farmer", 
      location: "Nashik, MH", 
      planCode: "farmer_pro",
      twoFactor: {
        method: "email",
        isEnabled: true,
      }
    },
    { 
      name: "2FA SMS Worker", 
      email: "2fa.sms@agrolink.demo", 
      role: "worker", 
      location: "Nagpur, MH", 
      planCode: "farmer_free",
      twoFactor: {
        method: "sms",
        isEnabled: true,
      }
    },
    { 
      name: "2FA Setup Pending", 
      email: "2fa.pending@agrolink.demo", 
      role: "farmer", 
      location: "Nagpur, MH", 
      planCode: "farmer_pro",
      twoFactor: {
        method: "authenticator",
        isEnabled: false,
      }
    },
    { 
      name: "Admin with 2FA", 
      email: "2fa.admin@agrolink.demo", 
      role: "admin", 
      location: "Pune, MH", 
      planCode: "enterprise",
      twoFactor: {
        method: "authenticator",
        isEnabled: true,
      }
    },
  ];

  let twoFactorCount = 0;

  for (const userData of usersWith2FA) {
    const { twoFactor: twoFactorConfig, ...restUserData } = userData;
    const user = await User.findOne({ email: restUserData.email });
    let userDoc;
    if (user) {
      userDoc = user;
    } else {
      userDoc = await User.create({
        ...restUserData,
        password: process.env.DEMO_ACCOUNT_PASSWORD || crypto.randomBytes(18).toString("base64url") + "a1",
      });
    }

    const existing2FA = await TwoFactor.findOne({ userId: userDoc._id });
    if (!existing2FA) {
      const twoFactorData = {
        userId: userDoc._id,
        isEnabled: twoFactorConfig.isEnabled,
        method: twoFactorConfig.method,
      };

      if (twoFactorConfig.method === "authenticator") {
        const secret = speakeasy.generateSecret({ name: `AgroLink (${userDoc.email})` });
        twoFactorData.secret = secret.base32;
        twoFactorData.backupCodes = [];
        for (let i = 0; i < 10; i++) {
          twoFactorData.backupCodes.push({
            code: crypto.randomBytes(4).toString("hex").toUpperCase(),
            used: false,
          });
        }
      } else if (twoFactorConfig.method === "sms") {
        // Phone number would be in user profile
        twoFactorData.phone = userDoc.phone || "+919876543210";
        twoFactorData.backupCodes = [];
        for (let i = 0; i < 10; i++) {
          twoFactorData.backupCodes.push({
            code: crypto.randomBytes(4).toString("hex").toUpperCase(),
            used: false,
          });
        }
      } else if (twoFactorConfig.method === "email") {
        twoFactorData.backupCodes = [];
        for (let i = 0; i < 10; i++) {
          twoFactorData.backupCodes.push({
            code: crypto.randomBytes(4).toString("hex").toUpperCase(),
            used: false,
          });
        }
      }

      await TwoFactor.create(twoFactorData);
      twoFactorCount++;
    }
  }

  // Create a locked 2FA account for testing
  const lockedUser = await User.findOne({ email: "locked.2fa@agrolink.demo" });
  if (!lockedUser) {
    const lockedUserDoc = await User.create({
      name: "Locked 2FA User",
      email: "locked.2fa@agrolink.demo",
      role: "farmer",
      location: "Pune, MH",
      password: process.env.DEMO_ACCOUNT_PASSWORD || crypto.randomBytes(18).toString("base64url") + "a1",
      planCode: "farmer_pro",
    });

    await TwoFactor.create({
      userId: lockedUserDoc._id,
      isEnabled: true,
      method: "authenticator",
      secret: speakeasy.generateSecret({ name: `AgroLink (${lockedUserDoc.email})` }).base32,
      verificationAttempts: 5,
      blockedUntil: new Date(Date.now() + 15 * 60 * 1000),
      backupCodes: [],
    });
  }

  return { twoFactorCreated: twoFactorCount };
};

module.exports = { seedTwoFactor };