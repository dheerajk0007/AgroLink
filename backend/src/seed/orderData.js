const User = require("../models/User");
const Order = require("../models/Order");
const Equipment = require("../models/Equipment");
const Worker = require("../models/Worker");
const Seed = require("../models/Seed");
const Fertilizer = require("../models/Fertilizer");
const Transaction = require("../models/Transaction");
const crypto = require("crypto");

const randomPassword = () => crypto.randomBytes(18).toString("base64url") + "a1";

const ensureUser = async ({ name, email, role, location, planCode }) => {
  let user = await User.findOne({ email });
  if (user) return user;
  user = await User.create({ name, email, role, location, password: process.env.DEMO_ACCOUNT_PASSWORD || randomPassword(), planCode });
  return user;
};

const seedOrders = async () => {
  // Get existing data to reference
  const equipments = await Equipment.find().populate("ownerId").lean();
  const workers = await Worker.find().populate("userId").lean();
  const seeds = await Seed.find().lean();
  const fertilizers = await Fertilizer.find().lean();
  const equipmentOwners = await User.find({ role: "equipment_owner" }).lean();

  const findEquipmentId = (name) => {
    const eq = equipments.find(e => e.name === name);
    return eq?._id || null;
  };

  const findWorkerId = (name) => {
    const w = workers.find(w => w.name === name);
    return w?._id || null;
  };

  const findSeedId = (name) => {
    const s = seeds.find(s => s.name === name);
    return s?._id || null;
  };

  const findFertilizerId = (name) => {
    const f = fertilizers.find(f => f.name === name);
    return f?._id || null;
  };

  const getOwnerId = (item, type) => {
    if (type === "equipment") {
      const eq = equipments.find(e => e.name === name);
      return eq?.ownerId || equipmentOwners[0]?._id;
    }
    if (type === "worker") {
      const w = workers.find(w => w.name === name);
      return w?.userId || null;
    }
    if (type === "seed" || type === "fertilizer") {
      const item = type === "seed" 
        ? seeds.find(s => s.name === name)
        : fertilizers.find(f => f.name === name);
      return item?.seller || equipmentOwners[0]?._id;
    }
    return equipmentOwners[0]?._id;
  };

  const randomPassword = () => crypto.randomBytes(18).toString("base64url") + "a1";

  const ensureUser = async ({ name, email, role, location, planCode }) => {
    let user = await User.findOne({ email });
    if (user) return user;
    user = await User.create({ name, email, role, location, password: process.env.DEMO_ACCOUNT_PASSWORD || randomPassword(), planCode });
    return user;
  };

  // Create farmers with orders
  const farmersWithOrders = [
    { 
      name: "Active Farmer", 
      email: "active.farmer@agrolink.demo", 
      role: "farmer", 
      location: "Pune, MH", 
      planCode: "farmer_pro",
      orders: [
        {
          type: "equipment",
          itemName: "John Deere 5050D Tractor",
          status: "approved",
          quantity: 1,
          price: 2500,
          totalPrice: 7500,
          pricing: { amount: 2500, unit: "day" },
          startDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
          endDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
          duration: 3,
          paymentStatus: "paid",
          paymentAmount: 7500,
          paymentMethod: "razorpay",
        },
        {
          type: "worker",
          itemName: "Ganesh Pawar",
          status: "active",
          quantity: 1,
          price: 600,
          totalPrice: 4200,
          pricing: { amount: 600, unit: "day" },
          startDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
          endDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
          duration: 7,
          paymentStatus: "paid",
          paymentAmount: 4200,
          paymentMethod: "razorpay",
        },
        {
          type: "seed",
          itemName: "Hybrid Maize Seeds",
          status: "completed",
          quantity: 50,
          price: 420,
          totalPrice: 21000,
          pricing: { amount: 420, unit: "kg" },
          startDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
          endDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
          duration: 1,
          quantityOrdered: 50,
          quantityUnit: "kg",
          paymentStatus: "paid",
          paymentAmount: 21000,
          paymentMethod: "razorpay",
        },
        {
          type: "fertilizer",
          itemName: "Vermicompost",
          status: "pending",
          quantity: 20,
          price: 25,
          totalPrice: 500,
          pricing: { amount: 25, unit: "kg" },
          startDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
          endDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
          duration: 1,
          quantityOrdered: 20,
          quantityUnit: "kg",
          paymentStatus: "unpaid",
          paymentAmount: 500,
          paymentMethod: "razorpay",
        },
      ]
    },
    { 
      name: "Another Active Farmer", 
      email: "another.farmer@agrolink.demo", 
      role: "farmer", 
      location: "Nashik, MH", 
      planCode: "farmer_pro",
      orders: [
        {
          type: "equipment",
          itemName: "Kubota Harvester",
          status: "completed",
          quantity: 1,
          price: 4000,
          totalPrice: 20000,
          pricing: { amount: 4000, unit: "day" },
          startDate: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000),
          endDate: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000),
          duration: 5,
          paymentStatus: "paid",
          paymentAmount: 20000,
          paymentMethod: "razorpay",
        },
        {
          type: "worker",
          itemName: "Sita Devi",
          status: "approved",
          quantity: 1,
          price: 550,
          totalPrice: 2750,
          pricing: { amount: 550, unit: "day" },
          startDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
          endDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
          duration: 5,
          paymentStatus: "unpaid",
          paymentAmount: 2750,
          paymentMethod: "razorpay",
        },
        {
          type: "seed",
          itemName: "Basmati Rice Seeds (Pusa 1121)",
          status: "cancelled",
          quantity: 100,
          price: 180,
          totalPrice: 18000,
          pricing: { amount: 180, unit: "kg" },
          startDate: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000),
          endDate: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000),
          duration: 1,
          quantityOrdered: 100,
          quantityUnit: "kg",
          paymentStatus: "refunded",
          paymentAmount: 18000,
          paymentMethod: "razorpay",
        },
      ]
    },
    { 
      name: "New Farmer", 
      email: "new.farmer@agrolink.demo", 
      role: "farmer", 
      location: "Solapur, MH", 
      planCode: "farmer_free",
      orders: [
        {
          type: "fertilizer",
          itemName: "Cow Dung Manure",
          status: "approved",
          quantity: 100,
          price: 15,
          totalPrice: 1500,
          pricing: { amount: 15, unit: "kg" },
          startDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
          endDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
          duration: 1,
          quantityOrdered: 100,
          quantityUnit: "kg",
          paymentStatus: "paid",
          paymentAmount: 1500,
          paymentMethod: "razorpay",
        },
        {
          type: "seed",
          itemName: "Wheat Seeds (HD-2967)",
          status: "pending",
          quantity: 200,
          price: 55,
          totalPrice: 11000,
          pricing: { amount: 55, unit: "kg" },
          startDate: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000),
          endDate: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000),
          duration: 1,
          quantityOrdered: 200,
          quantityUnit: "kg",
          paymentStatus: "unpaid",
          paymentMethod: "razorpay",
        },
      ]
    },
  ];

  let orderCount = 0;

  for (const farmerData of farmersWithOrders) {
    const { orders, ...userData } = farmerData;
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

    for (const orderData of orders) {
      const existing = await Order.findOne({ 
        farmerId: userDoc._id, 
        itemName: orderData.itemName,
        startDate: orderData.startDate,
      });
      if (existing) continue;

      // Find the actual item and provider
      let itemId = null;
      let itemModel = null;
      let providerId = null;

      if (orderData.type === "equipment") {
        const equip = equipments.find(e => e.name === orderData.itemName);
        if (equip) {
          itemId = equip._id;
          itemModel = "Equipment";
          providerId = equip.ownerId;
        }
      } else if (orderData.type === "worker") {
        const worker = workers.find(w => w.name === orderData.itemName);
        if (worker) {
          itemId = worker._id;
          itemModel = "Worker";
          providerId = worker.userId;
        }
      } else if (orderData.type === "seed") {
        const seed = seeds.find(s => s.name === orderData.itemName);
        if (seed) {
          itemId = seed._id;
          itemModel = "Seed";
          providerId = seed.seller;
        }
      } else if (orderData.type === "fertilizer") {
        const fert = fertilizers.find(f => f.name === orderData.itemName);
        if (fert) {
          itemId = fert._id;
          itemModel = "Fertilizer";
          providerId = fert.seller;
        }
      }

      // Fallback to first available provider if not found
      if (!providerId && equipmentOwners.length > 0) {
        providerId = equipmentOwners[0]._id;
      }

      if (!itemId || !providerId) {
        console.log(`Skipping order for ${orderData.itemName} - item or provider not found`);
        continue;
      }

      const order = new Order({
        farmerId: userDoc._id,
        providerId,
        itemId,
        itemModel,
        type: orderData.type,
        itemName: orderData.itemName,
        status: orderData.status,
        quantity: orderData.quantity,
        price: orderData.price,
        pricing: orderData.pricing,
        totalPrice: orderData.totalPrice,
        startDate: orderData.startDate,
        endDate: orderData.endDate,
        duration: orderData.duration,
        quantityOrdered: orderData.quantityOrdered,
        quantityUnit: orderData.quantityUnit,
        paymentStatus: orderData.paymentStatus,
        paymentAmount: orderData.paymentAmount,
        paymentMethod: orderData.paymentMethod,
        paymentDate: orderData.paymentStatus === "paid" ? new Date() : null,
      });
      await order.save();

      // Create transaction for paid orders
      if (orderData.paymentStatus === "paid") {
        const transaction = new Transaction({
          userId: userDoc._id,
          type: "order_payment",
          purpose: "order",
          amount: orderData.paymentAmount,
          status: "completed",
          description: `${orderData.itemName} (${orderData.type})`,
          relatedId: order._id,
          relatedModel: "Order",
          paymentMethod: orderData.paymentMethod || "razorpay",
          mode: "razorpay",
          transactionRef: `txn_${crypto.randomBytes(8).toString("hex")}`,
          razorpayOrderId: `rzp_order_${crypto.randomBytes(12).toString("hex")}`,
          razorpayPaymentId: `rzp_pay_${crypto.randomBytes(12).toString("hex")}`,
          meta: { orderId: order._id.toString() },
          receiptNo: `RCPT-${Date.now().toString(36).toUpperCase()}-${crypto.randomBytes(4).toString("hex").toUpperCase()}`,
          paidAt: new Date(),
        });
        await transaction.save();

        // Update order with transaction reference
        order.transactionId = transaction._id;
        await order.save();
      }
    }
  }

  return { ordersCreated: farmersWithOrders.reduce((sum, f) => sum + f.orders.length, 0) };
};

module.exports = { seedOrders };