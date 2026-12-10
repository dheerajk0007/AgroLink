const User = require("../models/User");
const Withdrawal = require("../models/Withdrawal");
const Notification = require("../models/Notification");
const crypto = require("crypto");

const randomPassword = () => crypto.randomBytes(18).toString("base64url") + "a1";

const ensureUser = async ({ name, email, role, location, planCode }) => {
  let user = await User.findOne({ email });
  if (user) return user;
  user = await User.create({ name, email, role, location, password: process.env.DEMO_ACCOUNT_PASSWORD || randomPassword(), planCode });
  return user;
};

const CITY_CENTRES = {
  Pune: [18.5204, 73.8567],
  Nashik: [19.9975, 73.7898],
  Solapur: [17.6599, 75.9064],
  Nagpur: [21.1458, 79.0882],
  Aurangabad: [19.8762, 75.3433],
  Kolhapur: [16.705, 74.2433],
  Bengaluru: [12.9716, 77.5946],
  Mysuru: [12.2958, 76.6394],
  Hubballi: [15.3647, 75.124],
  Davanagere: [14.4644, 75.9218],
};

const geoFor = (location = "") => {
  const city = Object.keys(CITY_CENTRES).find((c) => location.toLowerCase().includes(c.toLowerCase()));
  if (!city) return undefined;
  const [lat, lng] = CITY_CENTRES[city];
  return { type: "Point", coordinates: [lng, lat] };
};

const seedWithdrawals = async () => {
  // Create workers with withdrawal history
  const workersWithWithdrawals = [
    { 
      name: "Worker with Withdrawals", 
      email: "withdrawal.worker@agrolink.demo", 
      role: "worker", 
      location: "Pune, MH", 
      planCode: "farmer_free",
      withdrawals: [
        {
          amount: 15000,
          method: "bank_transfer",
          bankDetails: {
            accountHolder: "Ramesh Kumar",
            accountNumber: "123456789012",
            ifsc: "SBIN0001234",
            bankName: "State Bank of India",
          },
          status: "completed",
          transactionRef: "TXN123456789",
          processedAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
        },
        {
          amount: 8000,
          method: "upi",
          upiId: "ramesh.kumar@upi",
          status: "completed",
          transactionRef: "UPI987654321",
          processedAt: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000),
        },
        {
          amount: 25000,
          method: "bank_transfer",
          bankDetails: {
            accountHolder: "Ramesh Kumar",
            accountNumber: "123456789012",
            ifsc: "SBIN0001234",
            bankName: "State Bank of India",
          },
          status: "completed",
          transactionRef: "TXN456789123",
          processedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
        },
        {
          amount: 12000,
          method: "upi",
          upiId: "ramesh.kumar@upi",
          status: "pending",
        },
      ]
    },
    { 
      name: "Worker with Pending Withdrawal", 
      email: "pending.withdrawal@agrolink.demo", 
      role: "worker", 
      location: "Nashik, MH", 
      planCode: "farmer_free",
      withdrawals: [
        {
          amount: 20000,
          method: "bank_transfer",
          bankDetails: {
            accountHolder: "Suresh Patil",
            accountNumber: "987654321098",
            ifsc: "HDFC0001234",
            bankName: "HDFC Bank",
          },
          status: "pending",
        },
        {
          amount: 5000,
          method: "upi",
          upiId: "suresh.patil@paytm",
          status: "approved",
          transactionRef: "UPI111222333",
          processedAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000),
        },
      ]
    },
    { 
      name: "Worker with Rejected Withdrawal", 
      email: "rejected.withdrawal@agrolink.demo", 
      role: "worker", 
      location: "Nagpur, MH", 
      planCode: "farmer_free",
      withdrawals: [
        {
          amount: 15000,
          method: "bank_transfer",
          bankDetails: {
            accountHolder: "Mahesh Kale",
            accountNumber: "555555555555",
            ifsc: "ICIC0001234",
            bankName: "ICICI Bank",
          },
          status: "rejected",
          adminNotes: "IFSC code mismatch",
        },
      ]
    },
    { 
      name: "Worker with Wallet Withdrawal", 
      email: "wallet.worker@agrolink.demo", 
      role: "worker", 
      location: "Solapur, MH", 
      planCode: "farmer_free",
      withdrawals: [
        {
          amount: 10000,
          method: "wallet",
          status: "completed",
          transactionRef: "WALLET001",
          processedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
        },
        {
          amount: 3000,
          method: "wallet",
          status: "completed",
          transactionRef: "WALLET002",
          processedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
        },
      ]
    },
    { 
      name: "Worker with Failed Withdrawal", 
      email: "failed.withdrawal@agrolink.demo", 
      role: "worker", 
      location: "Aurangabad, MH", 
      planCode: "farmer_free",
      withdrawals: [
        {
          amount: 8000,
          method: "upi",
          upiId: "invalid@upi",
          status: "failed",
          adminNotes: "Invalid UPI ID",
        },
      ]
    },
  ];

  let withdrawalCount = 0;

  for (const workerData of workersWithWithdrawals) {
    const { withdrawals, ...userData } = workerData;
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

    for (const wd of withdrawals) {
      const existing = await Withdrawal.findOne({ 
        workerId: userDoc._id, 
        amount: wd.amount,
        method: wd.method,
        transactionRef: wd.transactionRef,
      });
      if (existing) continue;

      const withdrawal = new Withdrawal({
        workerId: userDoc._id,
        amount: wd.amount,
        method: wd.method,
        bankDetails: wd.bankDetails,
        upiId: wd.upiId,
        status: wd.status,
        adminNotes: wd.adminNotes,
        transactionRef: wd.transactionRef,
        processedAt: wd.processedAt,
      });
      await withdrawal.save();
      
      // Create notification for completed/approved/rejected
      if (["completed", "approved", "rejected", "failed"].includes(wd.status)) {
        let message = "";
        let severity = "info";
        if (wd.status === "completed" || wd.status === "approved") {
          message = `Your withdrawal of ₹${wd.amount.toLocaleString("en-IN")} has been processed successfully.`;
          severity = "success";
        } else if (wd.status === "rejected") {
          message = `Your withdrawal of ₹${wd.amount.toLocaleString("en-IN")} was rejected. Reason: ${wd.adminNotes || "Not specified"}`;
          severity = "warning";
        } else if (wd.status === "failed") {
          message = `Your withdrawal of ₹${wd.amount.toLocaleString("en-IN")} failed. Reason: ${wd.adminNotes || "Unknown error"}`;
          severity = "warning";
        }
        
        await Notification.create({
          userId: userDoc._id,
          type: "payment",
          title: `Withdrawal ${wd.status}`,
          message,
          severity,
          link: "/dashboard/worker/withdraw",
          metadata: { withdrawalId: withdrawal._id },
        });
      }
    }
  }

  return { withdrawalsCreated: workersWithWithdrawals.reduce((sum, w) => sum + w.withdrawals.length, 0) };
};

module.exports = { seedWithdrawals };