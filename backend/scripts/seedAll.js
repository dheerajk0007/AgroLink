// Comprehensive seed script - adds all demo data for a realistic product experience
// Idempotent and non-destructive: existing documents are never modified or removed.
require("dotenv").config();
const mongoose = require("mongoose");
const { seedMarketplace } = require("../src/seed/marketplaceData");
const { seedOffers } = require("../src/seed/offersData");
const { seedGroupTasks } = require("../src/seed/groupTaskData");
const { seedSubscriptions } = require("../src/seed/subscriptionData");
const { seedTwoFactor } = require("../src/seed/twoFactorData");
const { seedLoans } = require("../src/seed/loanData");
const { seedWithdrawals } = require("../src/seed/withdrawalData");
const { seedOrders } = require("../src/seed/orderData");

(async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("Connected to MongoDB");

    console.log("\n🌱 Seeding Marketplace...");
    const market = await seedMarketplace();
    console.log("✅ Marketplace:", market);

    console.log("\n🎁 Seeding Offers...");
    const offers = await seedOffers();
    console.log("✅ Offers:", offers);

    console.log("\n👥 Seeding Group Tasks...");
    const tasks = await seedGroupTasks();
    console.log("✅ Group Tasks:", tasks);

    console.log("\n💳 Seeding Subscriptions...");
    const subs = await seedSubscriptions();
    console.log("✅ Subscriptions:", subs);

    console.log("\n🔐 Seeding 2FA...");
    const twofa = await seedTwoFactor();
    console.log("✅ 2FA:", twofa);

    console.log("\n💰 Seeding Loans/EMI...");
    const loans = await seedLoans();
    console.log("✅ Loans:", loans);

    console.log("\n💸 Seeding Withdrawals...");
    const withdrawals = await seedWithdrawals();
    console.log("✅ Withdrawals:", withdrawals);

    console.log("\n📦 Seeding Orders...");
    const orders = await seedOrders();
    console.log("✅ Orders:", orders);

    console.log("\n🎉 All seed data completed successfully!");
    console.log("=====================================");
    console.log("Summary:");
    console.log(`  Marketplace: ${market.inserted?.equipment || 0} equipment, ${market.inserted?.seeds || 0} seeds, ${market.inserted?.fertilizers || 0} fertilizers, ${market.inserted?.workers || 0} workers`);
    console.log(`  Offers: ${offers.offersCreated || 0} offers`);
    console.log(`  Group Tasks: ${tasks.tasksCreated || 0} tasks`);
    console.log(`  Subscriptions: ${subs.subscriptionsCreated || 0} subscriptions`);
    console.log(`  2FA: ${twofa.twoFactorCreated || 0} users`);
    console.log(`  Loans: ${loans.loansCreated || 0} loans`);
    console.log(`  Withdrawals: ${withdrawals.withdrawalsCreated || 0} withdrawals`);
    console.log(`  Orders: ${orders.ordersCreated || 0} orders`);

    await mongoose.disconnect();
    console.log("\n✅ Disconnected from MongoDB");
    process.exit(0);
  } catch (error) {
    console.error("❌ Seed failed:", error);
    await mongoose.disconnect();
    process.exit(1);
  }
})().catch((e) => {
  console.error("❌ Unexpected error:", e);
  process.exit(1);
});