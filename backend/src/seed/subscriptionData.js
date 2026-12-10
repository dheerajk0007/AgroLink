const User = require("../models/User");
const Subscription = require("../models/Subscription");
const crypto = require("crypto");

const randomPassword = () => crypto.randomBytes(18).toString("base64url") + "a1";

const ensureUser = async ({ name, email, role, location, planCode }) => {
  let user = await User.findOne({ email });
  if (user) return user;
  user = await User.create({ name, email, role, location, password: process.env.DEMO_ACCOUNT_PASSWORD || randomPassword(), planCode });
  return user;
};

const seedSubscriptions = async () => {
  // Create some farmers with different subscription plans
  const farmersWithSubscriptions = [
    { 
      name: "Premium Farmer", 
      email: "premium.farmer@agrolink.demo", 
      role: "farmer", 
      location: "Pune, MH", 
      planCode: "farmer_pro",
      subscription: {
        planType: "premium",
        billingCycle: "yearly",
        paymentStatus: "paid",
        price: 2990,
      }
    },
    { 
      name: "Enterprise Farmer", 
      email: "enterprise.farmer@agrolink.demo", 
      role: "farmer", 
      location: "Nashik, MH", 
      planCode: "farmer_pro",
      subscription: {
        planType: "enterprise",
        billingCycle: "yearly",
        paymentStatus: "paid",
        price: 9990,
      }
    },
    { 
      name: "Monthly Premium Farmer", 
      email: "monthly.premium@agrolink.demo", 
      role: "farmer", 
      location: "Nagpur, MH", 
      planCode: "farmer_pro",
      subscription: {
        planType: "premium",
        billingCycle: "monthly",
        paymentStatus: "paid",
        price: 299,
      }
    },
    { 
      name: "Basic Farmer", 
      email: "basic.farmer@agrolink.demo", 
      role: "farmer", 
      location: "Solapur, MH", 
      planCode: "farmer_free",
      subscription: {
        planType: "basic",
        billingCycle: "monthly",
        paymentStatus: "paid",
        price: 0,
      }
    },
  ];

  let subscriptionCount = 0;

  for (const farmerData of farmersWithSubscriptions) {
    const { subscription, ...userData } = farmerData;
    const user = await User.findOne({ email: userData.email });
    let userDoc;
    if (user) {
      userDoc = user;
    } else {
      userDoc = await User.create({
        ...userData,
        password: process.env.DEMO_ACCOUNT_PASSWORD || crypto.randomBytes(18).toString("base64url") + "a1",
      });
    }

    const existingSub = await Subscription.findOne({ userId: userDoc._id });
    if (!existingSub) {
      const now = new Date();
      let validUntil = new Date(now);
      if (subscription.billingCycle === "yearly") {
        validUntil.setFullYear(validUntil.getFullYear() + 1);
      } else if (subscription.billingCycle === "quarterly") {
        validUntil.setMonth(validUntil.getMonth() + 3);
      } else {
        validUntil.setMonth(validUntil.getMonth() + 1);
      }

      await Subscription.create({
        userId: userDoc._id,
        planType: subscription.planType,
        features: {
          basic: ["weather_alerts", "emi_calculator", "marketplace_access"],
          premium: ["weather_alerts", "emi_calculator", "marketplace_access", "priority_support", "advanced_analytics", "bulk_listings"],
          enterprise: ["weather_alerts", "emi_calculator", "marketplace_access", "priority_support", "advanced_analytics", "bulk_listings", "api_access", "auto_renewal"],
        }[subscription.planType] || [],
        price: subscription.price,
        billingCycle: subscription.billingCycle,
        validFrom: now,
        validUntil,
        autoRenewal: subscription.billingCycle !== "monthly",
        paymentStatus: subscription.paymentStatus,
        paymentMethod: "razorpay",
        transactionId: `demo_txn_${crypto.randomBytes(8).toString("hex")}`,
      });
      subscriptionCount++;
    }
  }

  // Create a cancelled subscription for testing
  const cancelledUser = await ensureUser({
    name: "Cancelled Farmer",
    email: "cancelled.farmer@agrolink.demo",
    role: "farmer",
    location: "Pune, MH",
    planCode: "farmer_free",
  });

  const cancelledSub = await Subscription.findOne({ userId: cancelledUser._id });
  if (!cancelledSub) {
    await Subscription.create({
      userId: cancelledUser._id,
      planType: "premium",
      features: ["weather_alerts", "emi_calculator", "marketplace_access", "priority_support", "advanced_analytics", "bulk_listings"],
      price: 299,
      billingCycle: "monthly",
      validFrom: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000),
      validUntil: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
      autoRenewal: false,
      paymentStatus: "cancelled",
      paymentMethod: "razorpay",
      transactionId: `demo_txn_cancelled_${crypto.randomBytes(8).toString("hex")}`,
      cancelledAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
      cancellationReason: "Budget constraints",
    });
    subscriptionCount++;
  }

  return { subscriptionsCreated: subscriptionCount };
};

module.exports = { seedSubscriptions };