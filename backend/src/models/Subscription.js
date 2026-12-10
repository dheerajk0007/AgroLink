const mongoose = require("mongoose");

const subscriptionSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },
    planType: {
      type: String,
      enum: ["basic", "premium", "enterprise"],
      required: true,
      default: "basic",
    },
    features: [
      {
        type: String,
        enum: [
          "weather_alerts",
          "emi_calculator",
          "marketplace_access",
          "priority_support",
          "advanced_analytics",
          "api_access",
          "bulk_listings",
          "auto_renewal",
        ],
      },
    ],
    price: {
      type: Number,
      required: true,
      default: 0,
    },
    billingCycle: {
      type: String,
      enum: ["monthly", "quarterly", "yearly"],
      default: "monthly",
    },
    validFrom: {
      type: Date,
      default: Date.now,
    },
    validUntil: {
      type: Date,
      required: true,
    },
    autoRenewal: {
      type: Boolean,
      default: false,
    },
    paymentStatus: {
      type: String,
      enum: ["pending", "paid", "failed", "cancelled", "refunded"],
      default: "pending",
    },
    paymentMethod: {
      type: String,
      enum: ["razorpay", "bank_transfer", "card", "wallet"],
    },
    transactionId: {
      type: String,
    },
    cancelledAt: Date,
    cancellationReason: String,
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

subscriptionSchema.index({ userId: 1 });
subscriptionSchema.index({ planType: 1 });
subscriptionSchema.index({ paymentStatus: 1 });
subscriptionSchema.index({ validUntil: 1 });

// Instance method to check if subscription is active
subscriptionSchema.methods.isActive = function () {
  return (
    this.paymentStatus === "paid" &&
    this.validUntil >= new Date() &&
    !this.cancelledAt
  );
};

// Instance method to get days remaining
subscriptionSchema.methods.getDaysRemaining = function () {
  const now = new Date();
  if (this.validUntil < now) return 0;
  const diffTime = this.validUntil - now;
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
};

// Static method to get plan features
subscriptionSchema.statics.getPlanFeatures = function (planType) {
  const plans = {
    basic: {
      features: ["weather_alerts", "emi_calculator", "marketplace_access"],
      price: 0,
      maxListings: 10,
    },
    premium: {
      features: [
        "weather_alerts",
        "emi_calculator",
        "marketplace_access",
        "priority_support",
        "advanced_analytics",
        "bulk_listings",
      ],
      price: 299,
      maxListings: 50,
    },
    enterprise: {
      features: [
        "weather_alerts",
        "emi_calculator",
        "marketplace_access",
        "priority_support",
        "advanced_analytics",
        "bulk_listings",
        "api_access",
        "auto_renewal",
      ],
      price: 999,
      maxListings: -1, // unlimited
    },
  };
  return plans[planType] || plans.basic;
};

module.exports = mongoose.model("Subscription", subscriptionSchema);