const Subscription = require("../models/Subscription");
const User = require("../models/User");
const Transaction = require("../models/Transaction");
const Notification = require("../models/Notification");
const { protect } = require("../middleware/auth");
const gateway = require("../services/paymentGateway");
const pay = require("../services/paymentService");
const settings = require("../services/settingsService");

const PLAN_PRICES = {
  basic: 0,
  premium: 299,
  enterprise: 999,
};

const PLAN_FEATURES = {
  basic: ["weather_alerts", "emi_calculator", "marketplace_access"],
  premium: [
    "weather_alerts",
    "emi_calculator",
    "marketplace_access",
    "priority_support",
    "advanced_analytics",
    "bulk_listings",
  ],
  enterprise: [
    "weather_alerts",
    "emi_calculator",
    "marketplace_access",
    "priority_support",
    "advanced_analytics",
    "bulk_listings",
    "api_access",
    "auto_renewal",
  ],
};

// Get available plans
exports.getPlans = async (req, res) => {
  try {
    const plans = Object.entries(PLAN_PRICES).map(([type, price]) => ({
      type,
      name: type.charAt(0).toUpperCase() + type.slice(1),
      price,
      features: PLAN_FEATURES[type] || [],
      isPopular: type === "premium",
    }));

    res.status(200).json({ success: true, plans });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get user's current subscription
exports.getMySubscription = async (req, res) => {
  try {
    const subscription = await Subscription.findOne({ userId: req.user.id });

    if (!subscription) {
      return res.status(200).json({
        success: true,
        subscription: null,
        message: "No active subscription. You are on the Basic (free) plan.",
      });
    }

    const isActive = subscription.isActive();
    const daysRemaining = subscription.getDaysRemaining();

    res.status(200).json({
      success: true,
      subscription: {
        ...subscription.toObject(),
        isActive,
        daysRemaining,
        planName: subscription.planType.charAt(0).toUpperCase() + subscription.planType.slice(1),
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Subscribe to a plan
exports.subscribe = async (req, res) => {
  try {
    const { planType, billingCycle, paymentMethod } = req.body;
    const userId = req.user.id;

    if (!PLAN_PRICES[planType]) {
      return res.status(400).json({ success: false, message: "Invalid plan type" });
    }

    // Check for existing active subscription
    const existing = await Subscription.findOne({ userId });
    if (existing && existing.isActive()) {
      return res.status(400).json({
        success: false,
        message: "You already have an active subscription. Cancel it first before subscribing to a new plan.",
      });
    }

    const price = PLAN_PRICES[planType];
    const features = PLAN_FEATURES[planType] || [];

    // Calculate validity period
    const validFrom = new Date();
    let validUntil = new Date(validFrom);
    if (billingCycle === "monthly") {
      validUntil.setMonth(validUntil.getMonth() + 1);
    } else if (billingCycle === "quarterly") {
      validUntil.setMonth(validUntil.getMonth() + 3);
    } else if (billingCycle === "yearly") {
      validUntil.setFullYear(validUntil.getFullYear() + 1);
    }

    // Create subscription record
    const subscription = new Subscription({
      userId,
      planType,
      features,
      price,
      billingCycle: billingCycle || "monthly",
      validFrom,
      validUntil,
      autoRenewal: false,
      paymentStatus: price === 0 ? "paid" : "pending",
      paymentMethod: price === 0 ? null : paymentMethod,
    });

    await subscription.save();

    // If free plan, activate immediately
    if (price === 0) {
      return res.status(201).json({
        success: true,
        message: "Subscribed to Basic plan successfully",
        subscription,
      });
    }

    // For paid plans, create payment transaction
    const mode = gateway.getMode();
    let razorpayOrderId = `test_sub_${pay.newTransactionRef()}`;

    if (mode === "razorpay") {
      try {
        const rzOrder = await gateway.getClient().orders.create({
          amount: pay.toPaise(price),
          currency: "INR",
          receipt: `sub_${subscription._id}`,
          notes: { subscriptionId: String(subscription._id), userId: String(userId), planType },
        });
        razorpayOrderId = rzOrder.id;
      } catch (error) {
        console.error("[subscription] razorpay order creation failed:", error?.error?.description || error.message);
        throw new Error("Could not start the payment with the payment gateway. Please try again.");
      }
    }

    // Create transaction record
    const transactionRef = pay.newTransactionRef();
    const transaction = await Transaction.create({
      userId,
      type: "subscription_payment",
      purpose: "subscription",
      amount: price,
      status: "created",
      description: `Subscription to ${planType.charAt(0).toUpperCase() + planType.slice(1)} plan`,
      relatedId: subscription._id,
      relatedModel: "Subscription",
      paymentMethod: mode === "razorpay" ? "razorpay" : "online",
      mode,
      transactionRef,
      razorpayOrderId,
      meta: { planType, billingCycle: billingCycle || "monthly" },
    });

    // Update subscription with transaction ID
    subscription.paymentMethod = mode === "razorpay" ? "razorpay" : "online";
    await subscription.save();

    res.status(201).json({
      success: true,
      message: "Subscription created. Complete payment to activate.",
      subscription,
      checkout: {
        mode: transaction.mode,
        keyId: transaction.mode === "razorpay" ? process.env.RAZORPAY_KEY_ID : null,
        razorpayOrderId: transaction.razorpayOrderId,
        amountPaise: pay.toPaise(price),
        currency: "INR",
        name: "AgroLink",
        description: `Subscription to ${planType} plan`,
        prefill: { name: req.user.name, email: req.user.email, contact: req.user.phone || "" },
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Verify subscription payment (reuse payment verify logic)
exports.verifySubscriptionPayment = async (req, res) => {
  try {
    const { transactionId, razorpay_order_id: orderId, razorpay_payment_id: paymentId, razorpay_signature: signature } = req.body;

    let txn = transactionId
      ? await Transaction.findById(transactionId)
      : await Transaction.findOne({ razorpayOrderId: orderId });

    if (!txn || txn.purpose !== "subscription") {
      return res.status(404).json({ success: false, message: "Transaction not found" });
    }

    if (String(txn.userId) !== String(req.user.id)) {
      return res.status(403).json({ success: false, message: "Unauthorized" });
    }

    if (txn.mode !== "razorpay") {
      return res.status(400).json({ success: false, message: "This transaction is not a gateway payment" });
    }

    if (txn.status === "completed") {
      return res.status(200).json({ success: true, message: "Payment already confirmed", duplicate: true });
    }

    if (!orderId || orderId !== txn.razorpayOrderId || !gateway.verifyCheckoutSignature({ orderId, paymentId, signature })) {
      await Transaction.updateOne({ _id: txn._id, status: { $ne: "completed" } }, { $set: { status: "failed", failureReason: "Signature verification failed" } });
      return res.status(400).json({ success: false, message: "Payment verification failed" });
    }

    // Cross-check with gateway
    try {
      const rzPayment = await gateway.getClient().payments.fetch(paymentId);
      const okStatus = ["captured", "authorized"].includes(rzPayment.status);
      if (rzPayment.order_id !== txn.razorpayOrderId || Number(rzPayment.amount) !== pay.toPaise(txn.amount) || !okStatus) {
        await Transaction.updateOne({ _id: txn._id, status: { $ne: "completed" } }, { $set: { status: "failed", failureReason: "Gateway payment did not match" } });
        return res.status(400).json({ success: false, message: "Payment details did not match" });
      }
    } catch (error) {
      console.error("[subscription] gateway fetch failed:", error?.error?.description || error.message);
      return res.status(502).json({ success: false, message: "Could not confirm the payment with the gateway" });
    }

    // Mark transaction completed
    await Transaction.findByIdAndUpdate(txn._id, {
      $set: { status: "completed", razorpayPaymentId: paymentId, paidAt: new Date() },
    });

    // Activate subscription
    const subscription = await Subscription.findById(txn.relatedId);
    if (subscription) {
      subscription.paymentStatus = "paid";
      subscription.transactionId = paymentId;
      await subscription.save();

      // Notify user
      await Notification.create({
        userId: req.user.id,
        type: "subscription",
        title: "Subscription activated",
        message: `Your ${subscription.planType} subscription is now active.`,
        link: "/dashboard/farmer/settings",
        metadata: { subscriptionId: subscription._id },
      });
    }

    res.status(200).json({ success: true, message: "Subscription payment confirmed. Your plan is now active." });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Cancel subscription
exports.cancelSubscription = async (req, res) => {
  try {
    const subscription = await Subscription.findOne({ userId: req.user.id });

    if (!subscription) {
      return res.status(404).json({ success: false, message: "No subscription found" });
    }

    if (!subscription.isActive()) {
      return res.status(400).json({ success: false, message: "No active subscription to cancel" });
    }

    subscription.cancelledAt = new Date();
    subscription.cancellationReason = req.body.reason || "User cancelled";
    subscription.autoRenewal = false;
    subscription.paymentStatus = "cancelled";
    await subscription.save();

    await Notification.create({
      userId: req.user.id,
      type: "subscription",
      title: "Subscription cancelled",
      message: `Your ${subscription.planType} subscription has been cancelled.`,
      link: "/dashboard/farmer/settings",
      metadata: { subscriptionId: subscription._id },
    });

    res.status(200).json({ success: true, message: "Subscription cancelled successfully" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get subscription history
exports.getSubscriptionHistory = async (req, res) => {
  try {
    const subscriptions = await Subscription.find({ userId: req.user.id }).sort({ createdAt: -1 });
    const transactions = await Transaction.find({ userId: req.user.id, purpose: "subscription" }).sort({ createdAt: -1 });

    res.status(200).json({ success: true, subscriptions, transactions });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Admin: Get all subscriptions
exports.adminGetAllSubscriptions = async (req, res) => {
  try {
    const filter = {};
    if (req.query.planType) filter.planType = req.query.planType;
    if (req.query.paymentStatus) filter.paymentStatus = req.query.paymentStatus;

    const subscriptions = await Subscription.find(filter)
      .populate("userId", "name email role")
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, subscriptions });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Admin: Update subscription
exports.adminUpdateSubscription = async (req, res) => {
  try {
    const { subscriptionId } = req.params;
    const { planType, paymentStatus, validUntil, autoRenewal } = req.body;

    const subscription = await Subscription.findById(subscriptionId);
    if (!subscription) {
      return res.status(404).json({ success: false, message: "Subscription not found" });
    }

    if (planType) {
      if (!PLAN_PRICES[planType]) {
        return res.status(400).json({ success: false, message: "Invalid plan type" });
      }
      subscription.planType = planType;
      subscription.features = PLAN_FEATURES[planType] || [];
      subscription.price = PLAN_PRICES[planType];
    }

    if (paymentStatus) {
      subscription.paymentStatus = paymentStatus;
      if (paymentStatus === "paid" && !subscription.transactionId) {
        subscription.transactionId = "admin_manual_" + Date.now();
      }
    }

    if (validUntil) {
      subscription.validUntil = new Date(validUntil);
    }

    if (autoRenewal !== undefined) {
      subscription.autoRenewal = autoRenewal;
    }

    await subscription.save();

    res.status(200).json({ success: true, message: "Subscription updated", subscription });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};