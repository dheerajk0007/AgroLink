const User = require("../models/User");
const Loan = require("../models/Loan");
const EMIPayment = require("../models/EMIPayment");
const Transaction = require("../models/Transaction");
const crypto = require("crypto");

const randomPassword = () => crypto.randomBytes(18).toString("base64url") + "a1";

const ensureUser = async ({ name, email, role, location, planCode }) => {
  let user = await User.findOne({ email });
  if (user) return user;
  user = await User.create({ name, email, role, location, password: process.env.DEMO_ACCOUNT_PASSWORD || randomPassword(), planCode });
  return user;
};

const seedLoans = async () => {
  // Create farmers with loans
  const farmersWithLoans = [
    { 
      name: "Farmer with Active Loan", 
      email: "loan.farmer@agrolink.demo", 
      role: "farmer", 
      location: "Pune, MH", 
      planCode: "farmer_pro",
      loans: [
        {
          loanAmount: 50000,
          interestRate: 8.5,
          loanTerm: 12,
          purpose: "equipment",
          collateral: "Tractor hypothecation",
          loanStatus: "active",
          approvedBy: null,
          approvalDate: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000),
          disbursementDate: new Date(Date.now() - 55 * 24 * 60 * 60 * 1000),
          nextEMIDueDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
          totalEMIPaid: 5,
          paidAmount: 22500,
        },
        {
          loanAmount: 100000,
          interestRate: 8.5,
          loanTerm: 24,
          purpose: "irrigation",
          collateral: "Land documents",
          loanStatus: "active",
          approvedBy: null,
          approvalDate: new Date(Date.now() - 120 * 24 * 60 * 60 * 1000),
          disbursementDate: new Date(Date.now() - 115 * 24 * 60 * 60 * 1000),
          nextEMIDueDate: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000),
          totalEMIPaid: 10,
          paidAmount: 45000,
        },
      ]
    },
    { 
      name: "Farmer with Pending Loan", 
      email: "pending.loan@agrolink.demo", 
      role: "farmer", 
      location: "Nashik, MH", 
      planCode: "farmer_pro",
      loans: [
        {
          loanAmount: 75000,
          interestRate: 8.5,
          loanTerm: 18,
          purpose: "seeds",
          collateral: "Crop insurance policy",
          loanStatus: "pending",
          approvedBy: null,
        },
      ]
    },
    { 
      name: "Farmer with Rejected Loan", 
      email: "rejected.loan@agrolink.demo", 
      role: "farmer", 
      location: "Nagpur, MH", 
      planCode: "farmer_free",
      loans: [
        {
          loanAmount: 150000,
          interestRate: 8.5,
          loanTerm: 36,
          purpose: "machinery",
          collateral: "Land documents",
          loanStatus: "rejected",
          rejectionReason: "Insufficient collateral value",
          approvedBy: null,
        },
      ]
    },
    { 
      name: "Farmer with Completed Loan", 
      email: "completed.loan@agrolink.demo", 
      role: "farmer", 
      location: "Solapur, MH", 
      planCode: "farmer_pro",
      loans: [
        {
          loanAmount: 30000,
          interestRate: 8.5,
          loanTerm: 6,
          purpose: "fertilizers",
          collateral: "Crop hypothecation",
          loanStatus: "completed",
          approvedBy: null,
          approvalDate: new Date(Date.now() - 200 * 24 * 60 * 60 * 1000),
          disbursementDate: new Date(Date.now() - 195 * 24 * 60 * 60 * 1000),
          completionDate: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
          totalEMIPaid: 6,
          paidAmount: 31200,
        },
      ]
    },
    { 
      name: "Farmer with Overdue Loan", 
      email: "overdue.loan@agrolink.demo", 
      role: "farmer", 
      location: "Aurangabad, MH", 
      planCode: "farmer_pro",
      loans: [
        {
          loanAmount: 60000,
          interestRate: 8.5,
          loanTerm: 12,
          purpose: "equipment",
          collateral: "Tractor hypothecation",
          loanStatus: "active",
          approvedBy: null,
          approvalDate: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000),
          disbursementDate: new Date(Date.now() - 85 * 24 * 60 * 60 * 1000),
          nextEMIDueDate: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000),
          totalEMIPaid: 6,
          paidAmount: 27000,
          defaultCount: 2,
        },
      ]
    },
  ];

  let loanCount = 0;

  for (const farmerData of farmersWithLoans) {
    const { loans, ...userData } = farmerData;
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

    for (const loanData of loans) {
      const existingLoan = await Loan.findOne({ 
        farmerId: userDoc._id, 
        loanAmount: loanData.loanAmount,
        purpose: loanData.purpose,
      });
      if (existingLoan) continue;

      const loan = new Loan({
        farmerId: userDoc._id,
        ...loanData,
      });
      await loan.save();

      // Add EMI payments for active/completed loans
      if (["active", "completed"].includes(loanData.loanStatus)) {
        const emiAmount = loan.monthlyEMI || 4500;
        const paidCount = loanData.totalEMIPaid || 0;
        
        for (let i = 0; i < paidCount; i++) {
          const paymentDate = new Date(Date.now() - (paidCount - i) * 30 * 24 * 60 * 60 * 1000);
          const emiPayment = new EMIPayment({
            loanId: loan._id,
            farmerId: userDoc._id,
            amount: emiAmount,
            paymentMethod: "razorpay",
            transactionId: `emi_txn_${crypto.randomBytes(8).toString("hex")}`,
            paymentDate,
            status: "completed",
          });
          await emiPayment.save();

          // Create transaction record
          await Transaction.create({
            userId: userDoc._id,
            type: "emi_payment",
            purpose: "emi",
            amount: emiAmount,
            status: "completed",
            description: `EMI payment for loan ${loan._id.toString().slice(-6).toUpperCase()}`,
            relatedId: loan._id,
            relatedModel: "Loan",
            paymentMethod: "razorpay",
            mode: "razorpay",
            transactionRef: `emi_txn_${crypto.randomBytes(8).toString("hex")}`,
            razorpayOrderId: `rzp_order_${crypto.randomBytes(12).toString("hex")}`,
            razorpayPaymentId: `rzp_pay_${crypto.randomBytes(12).toString("hex")}`,
            meta: { loanId: loan._id.toString() },
            receiptNo: `RCPT-${Date.now().toString(36).toUpperCase()}-${crypto.randomBytes(4).toString("hex").toUpperCase()}`,
            paidAt: paymentDate,
          });
        }
      }
    }
  }

  return { loansCreated: farmersWithLoans.reduce((sum, f) => sum + f.loans.length, 0) };
};

module.exports = { seedLoans };