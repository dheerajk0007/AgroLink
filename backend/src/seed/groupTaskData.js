const crypto = require("crypto");
const User = require("../models/User");
const GroupTask = require("../models/GroupTask");
const Worker = require("../models/Worker");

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
  Ahmednagar: [19.0948, 74.748],
  Satara: [17.6805, 74.0183],
  Sangli: [16.8524, 74.5815],
  Jalgaon: [21.0077, 75.5626],
  Dhule: [20.9042, 74.7749],
  Latur: [18.4088, 76.5604],
  Beed: [18.9891, 75.7603],
  Osmanabad: [18.1816, 76.0322],
  Parbhani: [19.2678, 76.7825],
  Nanded: [19.1383, 77.321],
};

const geoFor = (location = "") => {
  const city = Object.keys(CITY_CENTRES).find((c) => location.toLowerCase().includes(c.toLowerCase()));
  if (!city) return undefined;
  const [lat, lng] = CITY_CENTRES[city];
  return { type: "Point", coordinates: [lng, lat] };
};

const GROUP_TASKS = [
  // Farmer-created tasks (open/active)
  {
    title: "Wheat Harvest - 50 Acres",
    description: "Need 15 workers for wheat harvesting across 50 acres in Ahmednagar. Work includes cutting, bundling, and loading. Tractor and thresher provided. Daily wage plus meals.",
    category: "harvesting",
    location: "Ahmednagar, MH",
    startDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
    endDate: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000),
    startTime: "06:00",
    endTime: "16:00",
    workersNeeded: 15,
    workersJoined: 8,
    paymentType: "per_day",
    paymentAmount: 600,
    requiredSkills: ["Harvesting", "Threshing", "Bundling"],
    experienceRequired: 2,
    isPublic: true,
    allowAutoApprove: false,
    status: "open",
    attachments: [],
  },
  {
    title: "Rice Transplanting - 30 Acres",
    description: "Paddy transplantation in flooded fields. Need experienced workers for manual transplanting. Seedlings provided. Work starts early morning.",
    category: "planting",
    location: "Nashik, MH",
    startDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
    endDate: new Date(Date.now() + 8 * 24 * 60 * 60 * 1000),
    startTime: "05:30",
    endTime: "14:00",
    workersNeeded: 20,
    workersJoined: 12,
    paymentType: "per_day",
    paymentAmount: 550,
    requiredSkills: ["Rice Transplanting", "Nursery Management"],
    experienceRequired: 3,
    isPublic: true,
    allowAutoApprove: true,
    status: "open",
    attachments: [],
  },
  {
    title: "Cotton Picking - 40 Acres",
    description: "Manual cotton picking in Aurangabad district. Multiple pickings expected. Clean picking required - no leaf contamination. Accommodation available for outstation workers.",
    category: "harvesting",
    location: "Aurangabad, MH",
    startDate: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000),
    endDate: new Date(Date.now() + 25 * 24 * 60 * 60 * 1000),
    startTime: "07:00",
    endTime: "17:00",
    workersNeeded: 25,
    workersJoined: 18,
    paymentType: "per_acre",
    paymentAmount: 1200,
    requiredSkills: ["Cotton Picking", "Grading"],
    experienceRequired: 2,
    isPublic: true,
    allowAutoApprove: false,
    status: "open",
    attachments: [],
  },
  {
    title: "Sugarcane Planting - 20 Acres",
    description: "Sugarcane sett planting with tractor-drawn planter. Need workers for sett preparation, loading, and field supervision. Irrigation setup knowledge preferred.",
    category: "planting",
    location: "Solapur, MH",
    startDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
    endDate: new Date(Date.now() + 6 * 24 * 60 * 60 * 1000),
    startTime: "06:30",
    endTime: "15:00",
    workersNeeded: 12,
    workersJoined: 12,
    paymentType: "per_day",
    paymentAmount: 650,
    requiredSkills: ["Sugarcane Planting", "Irrigation"],
    experienceRequired: 3,
    isPublic: true,
    allowAutoApprove: false,
    status: "in_progress",
    attachments: [],
  },
  {
    title: "Weeding & Intercultural Operations - 35 Acres Soybean",
    description: "Manual and mechanical weeding in soybean fields. Need workers for hand weeding and operating power weeders. Experience with soybean preferred.",
    category: "weeding",
    location: "Nanded, MH",
    startDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    endDate: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000),
    startTime: "07:00",
    endTime: "15:00",
    workersNeeded: 10,
    workersJoined: 4,
    paymentType: "per_day",
    paymentAmount: 500,
    requiredSkills: ["Weeding", "Power Weeder Operation"],
    experienceRequired: 1,
    isPublic: true,
    allowAutoApprove: false,
    status: "open",
    attachments: [],
  },
  {
    title: "Fertilizer Application - 50 Acres Paddy",
    description: "Granular fertilizer broadcasting and urea top-dressing in paddy fields. Need workers for uniform application. Knowledge of fertilizer types and rates required.",
    category: "fertilizing",
    location: "Kolhapur, MH",
    startDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
    endDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
    startTime: "06:00",
    endTime: "14:00",
    workersNeeded: 8,
    workersJoined: 8,
    paymentType: "per_day",
    paymentAmount: 600,
    requiredSkills: ["Fertilizer Application", "Broadcasting"],
    experienceRequired: 2,
    isPublic: true,
    allowAutoApprove: false,
    status: "in_progress",
    attachments: [],
  },
  {
    title: "Pesticide Spraying - 40 Acres Cotton",
    description: "Boom sprayer operation for pest control in cotton. Licensed operators only. Safety equipment provided. Must have pesticide applicator license.",
    category: "spraying",
    location: "Jalgaon, MH",
    startDate: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000),
    endDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
    startTime: "05:00",
    endTime: "11:00",
    workersNeeded: 6,
    workersJoined: 2,
    paymentType: "per_day",
    paymentAmount: 800,
    requiredSkills: ["Boom Sprayer", "Pesticide License", "Safety Protocols"],
    experienceRequired: 3,
    isPublic: true,
    allowAutoApprove: false,
    status: "open",
    attachments: [],
  },
  {
    title: "Land Preparation - 60 Acres for Rabi Wheat",
    description: "Deep ploughing, harrowing, and leveling for wheat sowing. Need tractor operators with rotavator and cultivator experience. Laser leveler experience a plus.",
    category: "land_preparation",
    location: "Latur, MH",
    startDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
    endDate: new Date(Date.now() + 20 * 24 * 60 * 60 * 1000),
    startTime: "06:00",
    endTime: "18:00",
    workersNeeded: 8,
    workersJoined: 3,
    paymentType: "per_day",
    paymentAmount: 700,
    requiredSkills: ["Tractor Driving", "Rotavator", "Leveling"],
    experienceRequired: 3,
    isPublic: true,
    allowAutoApprove: false,
    status: "open",
    attachments: [],
  },
  {
    title: "Irrigation Channel Maintenance - 15 km",
    description: "Cleaning and desilting of irrigation canals before monsoon. Manual labor with tools provided. Work in water channels - boots and gloves provided.",
    category: "irrigation",
    location: "Beed, MH",
    startDate: new Date(Date.now() + 20 * 24 * 60 * 60 * 1000),
    endDate: new Date(Date.now() + 25 * 24 * 60 * 60 * 1000),
    startTime: "07:00",
    endTime: "16:00",
    workersNeeded: 15,
    workersJoined: 0,
    paymentType: "per_day",
    paymentAmount: 450,
    requiredSkills: ["Canal Cleaning", "Manual Labor"],
    experienceRequired: 1,
    isPublic: true,
    allowAutoApprove: true,
    status: "open",
    attachments: [],
  },
  {
    title: "Grape Harvest - 15 Acres Vineyard",
    description: "Table grape harvesting for export quality. Gentle handling required - no bruising. Sorting and packing knowledge needed. Cold storage nearby.",
    category: "harvesting",
    location: "Sangli, MH",
    startDate: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
    endDate: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
    startTime: "06:00",
    endTime: "14:00",
    workersNeeded: 12,
    workersJoined: 12,
    paymentType: "per_day",
    paymentAmount: 700,
    requiredSkills: ["Grape Harvesting", "Sorting", "Packing"],
    experienceRequired: 2,
    isPublic: true,
    allowAutoApprove: false,
    status: "completed",
    completionNotes: "Harvest completed on schedule. Excellent quality - export ready.",
    attachments: [],
  },
  {
    title: "Tomato Staking & Pruning - 10 Acres Polyhouse",
    description: "Staking, pruning, and sucker removal in tomato polyhouse. Precision work - training required. Vertical trellising system.",
    category: "other",
    location: "Pune, MH",
    startDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
    endDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
    startTime: "08:00",
    endTime: "16:00",
    workersNeeded: 6,
    workersJoined: 2,
    paymentType: "per_day",
    paymentAmount: 650,
    requiredSkills: ["Tomato Pruning", "Staking", "Polyhouse Work"],
    experienceRequired: 2,
    isPublic: true,
    allowAutoApprove: false,
    status: "open",
    attachments: [],
  },
  {
    title: "Groundnut Harvest - 25 Acres",
    description: "Groundnut digging, stripping, and drying. Tractor-drawn digger available. Manual stripping and sun drying. Multiple pickings.",
    category: "harvesting",
    location: "Dhule, MH",
    startDate: new Date(Date.now() + 12 * 24 * 60 * 60 * 1000),
    endDate: new Date(Date.now() + 18 * 24 * 60 * 60 * 1000),
    startTime: "07:00",
    endTime: "17:00",
    workersNeeded: 18,
    workersJoined: 6,
    paymentType: "per_day",
    paymentAmount: 550,
    requiredSkills: ["Groundnut Harvesting", "Stripping"],
    experienceRequired: 2,
    isPublic: true,
    allowAutoApprove: false,
    status: "open",
    attachments: [],
  },
  {
    title: "Banana Bunch Covering & Propping - 8 Acres",
    description: "Banana bunch covering with sleeves and propping with bamboo supports. Precision work for export quality bunches. Training provided.",
    category: "other",
    location: "Satara, MH",
    startDate: new Date(Date.now() + 4 * 24 * 60 * 60 * 1000),
    endDate: new Date(Date.now() + 6 * 24 * 60 * 60 * 1000),
    startTime: "07:00",
    endTime: "15:00",
    workersNeeded: 8,
    workersJoined: 3,
    paymentType: "per_day",
    paymentAmount: 600,
    requiredSkills: ["Banana Bunch Covering", "Propping"],
    experienceRequired: 2,
    isPublic: true,
    allowAutoApprove: false,
    status: "open",
    attachments: [],
  },
];

const randomPassword = () => crypto.randomBytes(18).toString("base64url") + "a1";

const ensureUser = async ({ name, email, role, location, planCode }) => {
  let user = await User.findOne({ email });
  if (user) return user;
  user = await User.create({ name, email, role, location, password: process.env.DEMO_ACCOUNT_PASSWORD || randomPassword(), planCode });
  return user;
};

const seedGroupTasks = async () => {
  // Create farmer accounts
  const farmers = [];
  const farmerData = [
    { name: "Rajesh Patil", email: "rajesh.patil@agrolink.demo", location: "Ahmednagar, MH" },
    { name: "Sunil Deshmukh", email: "sunil.deshmukh@agrolink.demo", location: "Nashik, MH" },
    { name: "Vikram Chavan", email: "vikram.chavan@agrolink.demo", location: "Aurangabad, MH" },
    { name: "Santosh Kale", email: "santosh.kale@agrolink.demo", location: "Solapur, MH" },
    { name: "Mahesh Jadhav", email: "mahesh.jadhav@agrolink.demo", location: "Nanded, MH" },
    { name: "Dattatraya More", email: "dattatraya.more@agrolink.demo", location: "Kolhapur, MH" },
    { name: "Prakash Salunkhe", email: "prakash.salunkhe@agrolink.demo", location: "Jalgaon, MH" },
    { name: "Vijay Pawar", email: "vijay.pawar@agrolink.demo", location: "Latur, MH" },
    { name: "Ramesh Gaikwad", email: "ramesh.gaikwad@agrolink.demo", location: "Beed, MH" },
    { name: "Suresh Bhosale", email: "suresh.bhosale@agrolink.demo", location: "Osmanabad, MH" },
    { name: "Anil Shinde", email: "anil.shinde@agrolink.demo", location: "Parbhani, MH" },
    { name: "Ajit Mane", email: "ajit.mane@agrolink.demo", location: "Nanded, MH" },
    { name: "Kiran Desai", email: "kiran.desai@agrolink.demo", location: "Pune, MH" },
    { name: "Nitin Kulkarni", email: "nitin.kulkarni@agrolink.demo", location: "Dhule, MH" },
    { name: "Sanjay Kulkarni", email: "sanjay.kulkarni@agrolink.demo", location: "Satara, MH" },
  ];

  const farmerUsers = [];
  for (const f of farmerData) {
    const user = await ensureUser({ name: f.name, email: f.email, role: "farmer", location: f.location, planCode: "farmer_pro" });
    farmerUsers.push(user);
  }

  // Create worker accounts
  const workerData = [
    { name: "Ganesh Pawar", email: "ganesh.pawar@agrolink.demo", skills: ["Harvesting", "Threshing", "Bundling"], location: "Ahmednagar, MH", amount: 600, unit: "day", rating: 4.6, notes: "8 years harvesting experience. Quick and efficient." },
    { name: "Ramesh Yadav", email: "ramesh.yadav@agrolink.demo", skills: ["Rice Transplanting", "Nursery Management"], location: "Nashik, MH", amount: 550, unit: "day", rating: 4.5, notes: "Specialized in paddy transplantation. Fast and precise." },
    { name: "Santosh Mane", email: "santosh.mane@agrolink.demo", skills: ["Cotton Picking", "Grading"], location: "Aurangabad, MH", amount: 1200, unit: "day", rating: 4.7, notes: "Expert cotton picker. Clean picking, no leaf contamination." },
    { name: "Vijay Patil", email: "vijay.patil@agrolink.demo", skills: ["Sugarcane Planting", "Irrigation"], location: "Solapur, MH", amount: 650, unit: "day", rating: 4.4, notes: "Sugarcane sett preparation expert. Drip irrigation knowledge." },
    { name: "Rahul Deshmukh", email: "rahul.deshmukh@agrolink.demo", skills: ["Weeding", "Power Weeder Operation"], location: "Nanded, MH", amount: 500, unit: "day", rating: 4.3, notes: "Fast weeder. Power weeder certified." },
    { name: "Ashok Chavan", email: "ashok.chavan@agrolink.demo", skills: ["Fertilizer Application", "Broadcasting"], location: "Kolhapur, MH", amount: 600, unit: "day", rating: 4.4, notes: "Knows fertilizer types and rates. Uniform application." },
    { name: "Prakash Jadhav", email: "prakash.jadhav@agrolink.demo", skills: ["Boom Sprayer", "Pesticide License", "Safety Protocols"], location: "Jalgaon, MH", amount: 800, unit: "day", rating: 4.8, notes: "Licensed pesticide applicator. Safety first approach." },
    { name: "Ganesh Kale", email: "ganesh.kale@agrolink.demo", skills: ["Tractor Driving", "Rotavator", "Leveling"], location: "Latur, MH", amount: 700, unit: "day", rating: 4.6, notes: "Tractor operator with rotavator and laser leveler exp." },
    { name: "Mahesh Pawar", email: "mahesh.pawar@agrolink.demo", skills: ["Canal Cleaning", "Manual Labor"], location: "Beed, MH", amount: 450, unit: "day", rating: 4.2, notes: "Hardworking. Canal cleaning experience." },
    { name: "Sachin More", email: "sachin.more@agrolink.demo", skills: ["Grape Harvesting", "Sorting", "Packing"], location: "Sangli, MH", amount: 700, unit: "day", rating: 4.8, notes: "Export quality grape harvesting. Gentle handling expert." },
    { name: "Nitin Patil", email: "nitin.patil@agrolink.demo", skills: ["Tomato Pruning", "Staking", "Polyhouse Work"], location: "Pune, MH", amount: 650, unit: "day", rating: 4.5, notes: "Polyhouse tomato expert. Pruning and staking specialist." },
    { name: "Vikram Deshmukh", email: "vikram.deshmukh@agrolink.demo", skills: ["Groundnut Harvesting", "Stripping"], location: "Dhule, MH", amount: 550, unit: "day", rating: 4.4, notes: "Groundnut harvesting specialist. Efficient stripper." },
    { name: "Rohit Pawar", email: "rohit.pawar@agrolink.demo", skills: ["Banana Bunch Covering", "Propping"], location: "Satara, MH", amount: 600, unit: "day", rating: 4.6, notes: "Banana expert. Export quality bunch covering." },
    { name: "Amol Shinde", email: "amol.shinde@agrolink.demo", skills: ["Harvesting", "Tractor Driving"], location: "Ahmednagar, MH", amount: 600, unit: "day", rating: 4.5, notes: "Dual skill - harvesting and tractor operation." },
    { name: "Deepak Patil", email: "deepak.patil@agrolink.demo", skills: ["Weeding", "Sowing"], location: "Nashik, MH", amount: 500, unit: "day", rating: 4.3, notes: "Reliable farm worker. Quick learner." },
  ];

  const workerUsers = [];
  for (const w of workerData) {
    const user = await User.findOne({ email: w.email });
    let userDoc;
    if (user) {
      userDoc = user;
    } else {
      userDoc = await User.create({
        name: w.name,
        email: w.email,
        role: "worker",
        location: w.location,
        password: process.env.DEMO_ACCOUNT_PASSWORD || crypto.randomBytes(18).toString("base64url") + "a1",
        planCode: "farmer_free",
      });
    }
    const worker = await Worker.findOne({ userId: userDoc._id });
    if (!worker) {
      await Worker.create({
        userId: userDoc._id,
        user: userDoc._id,
        skills: w.skills,
        location: w.location,
        availability: true,
        available: true,
        pricing: { amount: w.amount, unit: w.unit },
        rating: w.rating,
        notes: w.notes,
      });
    }
    workerUsers.push(userDoc);
  }

  // Create group tasks
  let taskCount = 0;
  for (let i = 0; i < GROUP_TASKS.length; i++) {
    const taskData = GROUP_TASKS[i];
    const farmer = farmerUsers[i % farmerUsers.length];

    const existing = await GroupTask.findOne({ title: taskData.title, farmerId: farmer._id });
    if (existing) continue;

    const task = new GroupTask({
      ...taskData,
      farmerId: farmer._id,
      geo: geoFor(taskData.location),
    });

    // Add some participants for open/in_progress/completed tasks
    if (["open", "in_progress", "completed"].includes(taskData.status)) {
      const joinedWorkers = workerUsers.slice(0, taskData.workersJoined);
      for (let j = 0; j < joinedWorkers.length; j++) {
        const worker = joinedWorkers[j];
        const participant = {
          workerId: worker._id,
          workerProfileId: (await Worker.findOne({ userId: worker._id }))?._id,
          status: taskData.status === "in_progress" ? (j < taskData.workersJoined / 2 ? "joined" : "approved") : 
                  taskData.status === "completed" ? "completed" : "approved",
          appliedAt: new Date(Date.now() - Math.random() * 5 * 24 * 60 * 60 * 1000),
          approvedAt: new Date(Date.now() - Math.random() * 3 * 24 * 60 * 60 * 1000),
          joinedAt: taskData.status === "in_progress" || taskData.status === "completed" 
            ? new Date(Date.now() - Math.random() * 2 * 24 * 60 * 60 * 1000) : null,
          completedAt: taskData.status === "completed" 
            ? new Date(Date.now() - Math.random() * 1 * 24 * 60 * 60 * 1000) : null,
          daysWorked: taskData.status === "completed" ? Math.ceil((task.endDate - task.startDate) / (24 * 60 * 60 * 1000)) : 0,
          paymentDue: taskData.paymentAmount * (taskData.status === "completed" ? Math.ceil((task.endDate - task.startDate) / (24 * 60 * 60 * 1000)) : 0),
          paymentPaid: taskData.status === "completed",
        };
        task.participants.push(participant);
      }
    }

    await task.save();
    taskCount++;
  }

  // Add some participants to existing tasks (applications)
  const openTasks = await GroupTask.find({ status: "open" }).limit(5);
  for (const task of openTasks) {
    const availableWorkers = workerUsers.filter(w => 
      !task.participants.some(p => p.workerId.toString() === w._id.toString())
    ).slice(0, 3);
    
    for (const worker of availableWorkers) {
      task.participants.push({
        workerId: worker._id,
        workerProfileId: (await Worker.findOne({ userId: worker._id }))?._id,
        status: "applied",
        appliedAt: new Date(Date.now() - Math.random() * 2 * 24 * 60 * 60 * 1000),
      });
    }
    await task.save();
  }

  return { tasksCreated: taskCount };
};

module.exports = { seedGroupTasks, GROUP_TASKS };