const GroupTask = require("../models/GroupTask");
const Worker = require("../models/Worker");
const User = require("../models/User");
const Notification = require("../models/Notification");
const asyncHandler = require("../utils/asyncHandler");
const ApiError = require("../utils/apiError");
const { notifyAdmins, notifyFarmer, notifyWorker } = require("../utils/notify");

// Helper: notify farmer
async function notifyTaskFarmer({ farmerId, title, message, relatedId, link }) {
  await Notification.create({
    userId: farmerId,
    type: "group_task",
    title,
    message,
    link: link || `/dashboard/farmer/group-tasks/${relatedId}`,
    metadata: { taskId: relatedId },
  });
}

// Helper: notify worker
async function notifyTaskWorker({ workerId, title, message, relatedId, link }) {
  await Notification.create({
    userId: workerId,
    type: "group_task",
    title,
    message,
    link: link || `/dashboard/worker/group-tasks/${relatedId}`,
    metadata: { taskId: relatedId },
  });
}

// ============ FARMER ROUTES ============

// Create a new group task
exports.createGroupTask = asyncHandler(async (req, res) => {
  const farmerId = req.user.id;
  const {
    title,
    description,
    category,
    location,
    geo,
    startDate,
    endDate,
    startTime,
    endTime,
    workersNeeded,
    paymentType,
    paymentAmount,
    requiredSkills,
    experienceRequired,
    isPublic,
    allowAutoApprove,
    attachments,
  } = req.body;

  // Validate required fields
  if (!title || !description || !category || !startDate || !endDate || !workersNeeded || !paymentType || !paymentAmount) {
    throw new ApiError(400, "Missing required fields");
  }

  const task = new GroupTask({
    farmerId,
    title,
    description,
    category,
    location,
    geo: geo || { type: "Point", coordinates: [0, 0] },
    startDate: new Date(startDate),
    endDate: new Date(endDate),
    startTime: startTime || "08:00",
    endTime: endTime || "17:00",
    workersNeeded,
    paymentType,
    paymentAmount,
    requiredSkills: requiredSkills || [],
    experienceRequired: experienceRequired || 0,
    isPublic: isPublic !== false,
    allowAutoApprove: allowAutoApprove || false,
    attachments: attachments || [],
    status: "draft",
  });

  await task.save();

  // Notify admins
  await notifyAdmins({
    title: "New group task created",
    message: `Farmer ${req.user.name} created a new group task: ${title}`,
    relatedId: task._id,
  });

  res.status(201).json({
    success: true,
    message: "Group task created successfully",
    task,
  });
});

// Get farmer's group tasks
exports.getFarmerGroupTasks = asyncHandler(async (req, res) => {
  const farmerId = req.user.id;
  const { status, page = 1, limit = 20 } = req.query;

  const filter = { farmerId };
  if (status) filter.status = status;

  const tasks = await GroupTask.find(filter)
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(parseInt(limit))
    .populate("participants.workerId", "name email phone")
    .populate("participants.workerProfileId", "skills rating");

  const total = await GroupTask.countDocuments(filter);

  res.status(200).json({
    success: true,
    tasks,
    pagination: {
      page: parseInt(page),
      limit: parseInt(limit),
      total,
      pages: Math.ceil(total / limit),
    },
  });
});

// Get single group task details (farmer view)
exports.getFarmerGroupTaskDetails = asyncHandler(async (req, res) => {
  const { taskId } = req.params;
  const farmerId = req.user.id;

  const task = await GroupTask.findById(taskId)
    .populate("participants.workerId", "name email phone avatar")
    .populate("participants.workerProfileId", "skills rating notes pricing.location pricing.amount pricing.unit");

  if (!task) {
    throw new ApiError(404, "Group task not found");
  }
  if (task.farmerId.toString() !== farmerId) {
    throw new ApiError(403, "Unauthorized");
  }

  res.status(200).json({ success: true, task });
});

// Update group task (farmer can update draft/open tasks)
exports.updateGroupTask = asyncHandler(async (req, res) => {
  const { taskId } = req.params;
  const farmerId = req.user.id;

  const task = await GroupTask.findById(taskId);
  if (!task) {
    throw new ApiError(404, "Group task not found");
  }
  if (task.farmerId.toString() !== farmerId) {
    throw new ApiError(403, "Unauthorized");
  }
  if (["completed", "cancelled", "closed"].includes(task.status)) {
    throw new ApiError(400, `Cannot update a ${task.status} task`);
  }

  // Fields that can be updated
  const updatableFields = [
    "title", "description", "category", "location", "geo",
    "startDate", "endDate", "startTime", "endTime",
    "workersNeeded", "paymentType", "paymentAmount",
    "requiredSkills", "experienceRequired",
    "isPublic", "allowAutoApprove", "attachments",
  ];

  updatableFields.forEach((field) => {
    if (req.body[field] !== undefined) {
      task[field] = req.body[field];
    }
  });

  await task.save();

  res.status(200).json({ success: true, message: "Group task updated", task });
});

// Publish task (change from draft to open)
exports.publishGroupTask = asyncHandler(async (req, res) => {
  const { taskId } = req.params;
  const farmerId = req.user.id;

  const task = await GroupTask.findById(taskId);
  if (!task) {
    throw new ApiError(404, "Group task not found");
  }
  if (task.farmerId.toString() !== farmerId) {
    throw new ApiError(403, "Unauthorized");
  }
  if (task.status !== "draft") {
    throw new ApiError(400, "Only draft tasks can be published");
  }

  task.status = "open";
  await task.save();

  // Notify nearby workers if public
  if (task.isPublic && task.geo && task.geo.coordinates) {
    const nearbyWorkers = await Worker.find({
      geo: {
        $near: {
          $geometry: task.geo,
          $maxDistance: 50000, // 50km
        },
      },
      available: true,
      availability: true,
    }).limit(50);

    if (nearbyWorkers.length > 0) {
      const workerUserIds = nearbyWorkers.map((w) => w.userId.toString());
      await Notification.insertMany(
        workerUserIds.map((workerId) => ({
          userId: workerId,
          type: "group_task",
          title: "New group task available",
          message: `New ${task.category} task available: ${task.title}`,
          link: `/dashboard/worker/group-tasks/${task._id}`,
          metadata: { taskId: task._id },
        }))
      );
    }
  }

  res.status(200).json({ success: true, message: "Task published successfully", task });
});

// Close task (stop accepting applications)
exports.closeGroupTask = asyncHandler(async (req, res) => {
  const { taskId } = req.params;
  const farmerId = req.user.id;

  const task = await GroupTask.findById(taskId);
  if (!task) {
    throw new ApiError(404, "Group task not found");
  }
  if (task.farmerId.toString() !== farmerId) {
    throw new ApiError(403, "Unauthorized");
  }
  if (task.status === "completed" || task.status === "cancelled" || task.status === "closed") {
    throw new ApiError(400, `Task is already ${task.status}`);
  }

  task.status = "closed";
  await task.save();

  // Notify applied workers
  const appliedWorkers = task.participants
    .filter((p) => ["applied", "approved"].includes(p.status))
    .map((p) => p.workerId);

  if (appliedWorkers.length > 0) {
    await Notification.insertMany(
      appliedWorkers.map((workerId) => ({
        userId: workerId,
        type: "group_task",
        title: "Group task closed",
        message: `The task "${task.title}" has been closed by the farmer.`,
        link: `/dashboard/worker/group-tasks/${task._id}`,
        metadata: { taskId: task._id },
      }))
    );
  }

  res.status(200).json({ success: true, message: "Task closed", task });
});

// Cancel task
exports.cancelGroupTask = asyncHandler(async (req, res) => {
  const { taskId } = req.params;
  const farmerId = req.user.id;

  const task = await GroupTask.findById(taskId);
  if (!task) {
    throw new ApiError(404, "Group task not found");
  }
  if (task.farmerId.toString() !== farmerId) {
    throw new ApiError(403, "Unauthorized");
  }
  if (task.status === "completed") {
    throw new ApiError(400, "Cannot cancel a completed task");
  }

  task.status = "cancelled";
  await task.save();

  // Notify all participants
  const participantIds = task.participants.map((p) => p.workerId);
  if (participantIds.length > 0) {
    await Notification.insertMany(
      participantIds.map((workerId) => ({
        userId: workerId,
        type: "group_task",
        title: "Group task cancelled",
        message: `The task "${task.title}" has been cancelled by the farmer.`,
        link: `/dashboard/worker/group-tasks/${task._id}`,
        metadata: { taskId: task._id },
      }))
    );
  }

  res.status(200).json({ success: true, message: "Task cancelled", task });
});

// Approve worker application
exports.approveWorker = asyncHandler(async (req, res) => {
  const { taskId } = req.params;
  const { workerId } = req.body;
  const farmerId = req.user.id;

  const task = await GroupTask.findById(taskId);
  if (!task) {
    throw new ApiError(404, "Group task not found");
  }
  if (task.farmerId.toString() !== farmerId) {
    throw new ApiError(403, "Unauthorized");
  }

  try {
    task.approveParticipant(workerId);
    await task.save();

    // Notify worker
    await notifyTaskWorker({
      workerId,
      title: "Application approved",
      message: `Your application for "${task.title}" has been approved!`,
      relatedId: task._id,
    });

    // If task is full, close it
    if (task.isFull) {
      task.status = "closed";
      await task.save();
    }

    res.status(200).json({ success: true, message: "Worker approved", task });
  } catch (error) {
    throw new ApiError(400, error.message);
  }
});

// Reject worker application
exports.rejectWorker = asyncHandler(async (req, res) => {
  const { taskId } = req.params;
  const { workerId, reason } = req.body;
  const farmerId = req.user.id;

  const task = await GroupTask.findById(taskId);
  if (!task) {
    throw new ApiError(404, "Group task not found");
  }
  if (task.farmerId.toString() !== farmerId) {
    throw new ApiError(403, "Unauthorized");
  }

  try {
    task.rejectParticipant(workerId, reason);
    await task.save();

    // Notify worker
    await notifyTaskWorker({
      workerId,
      title: "Application rejected",
      message: `Your application for "${task.title}" was rejected. ${reason ? `Reason: ${reason}` : ""}`,
      relatedId: task._id,
    });

    res.status(200).json({ success: true, message: "Worker rejected", task });
  } catch (error) {
    throw new ApiError(400, error.message);
  }
});

// Start task (change status to in_progress)
exports.startGroupTask = asyncHandler(async (req, res) => {
  const { taskId } = req.params;
  const farmerId = req.user.id;

  const task = await GroupTask.findById(taskId);
  if (!task) {
    throw new ApiError(404, "Group task not found");
  }
  if (task.farmerId.toString() !== farmerId) {
    throw new ApiError(403, "Unauthorized");
  }
  if (task.status !== "open" && task.status !== "closed") {
    throw new ApiError(400, "Task must be open or closed to start");
  }
  if (task.workersJoined === 0) {
    throw new ApiError(400, "Cannot start task with no workers joined");
  }

  task.status = "in_progress";
  await task.save();

  // Notify all joined workers
  const joinedWorkers = task.participants
    .filter((p) => p.status === "joined" || p.status === "approved")
    .map((p) => p.workerId);

  if (joinedWorkers.length > 0) {
    await Notification.insertMany(
      joinedWorkers.map((workerId) => ({
        userId: workerId,
        type: "group_task",
        title: "Task started",
        message: `The task "${task.title}" has started. Please report to the location.`,
        link: `/dashboard/worker/group-tasks/${task._id}`,
        metadata: { taskId: task._id },
      }))
    );
  }

  res.status(200).json({ success: true, message: "Task started", task });
});

// Complete task
exports.completeGroupTask = asyncHandler(async (req, res) => {
  const { taskId } = req.params;
  const { completionNotes } = req.body;
  const farmerId = req.user.id;

  const task = await GroupTask.findById(taskId);
  if (!task) {
    throw new ApiError(404, "Group task not found");
  }
  if (task.farmerId.toString() !== farmerId) {
    throw new ApiError(403, "Unauthorized");
  }
  if (task.status !== "in_progress") {
    throw new ApiError(400, "Only in-progress tasks can be completed");
  }

  // Complete all joined workers who haven't been completed
  for (const participant of task.participants) {
    if (participant.status === "joined" && !participant.completedAt) {
      // Calculate days worked based on task duration
      const startDate = new Date(task.startDate);
      const endDate = new Date();
      const daysWorked = Math.max(1, Math.ceil((endDate - startDate) / (1000 * 60 * 60 * 24)));

      task.completeParticipant(participant.workerId, daysWorked);
    }
  }

  task.status = "completed";
  task.completedAt = new Date();
  task.completionNotes = completionNotes;
  await task.save();

  // Notify all participants
  const participantIds = task.participants.map((p) => p.workerId);
  if (participantIds.length > 0) {
    await Notification.insertMany(
      participantIds.map((workerId) => ({
        userId: workerId,
        type: "group_task",
        title: "Task completed",
        message: `The task "${task.title}" has been marked as completed by the farmer.`,
        link: `/dashboard/worker/group-tasks/${task._id}`,
        metadata: { taskId: task._id },
      }))
    );
  }

  res.status(200).json({ success: true, message: "Task completed", task });
});

// ============ WORKER ROUTES ============

// Browse available group tasks (worker)
exports.browseGroupTasks = asyncHandler(async (req, res) => {
  const workerId = req.user.id;
  const {
    category,
    location,
    lat,
    lng,
    radius = 50000,
    startDate,
    endDate,
    paymentType,
    minPayment,
    maxPayment,
    status = "open",
    page = 1,
    limit = 20,
  } = req.query;

  const filter = { status };
  if (category) filter.category = category;
  if (startDate) filter.startDate = { $gte: new Date(startDate) };
  if (endDate) filter.endDate = { $lte: new Date(endDate) };
  if (paymentType) filter.paymentType = paymentType;
  if (minPayment) filter.paymentAmount = { $gte: parseFloat(minPayment) };
  if (maxPayment) filter.paymentAmount = { ...filter.paymentAmount, $lte: parseFloat(maxPayment) };

  // Location-based search
  if (lat && lng) {
    filter.geo = {
      $near: {
        $geometry: { type: "Point", coordinates: [parseFloat(lng), parseFloat(lat)] },
        $maxDistance: parseInt(radius),
      },
    };
  } else if (location) {
    filter.location = { $regex: location, $options: "i" };
  }

  // Exclude tasks where worker already applied
  const workerAppliedTasks = await GroupTask.find({
    "participants.workerId": workerId,
  }).select("_id");

  const appliedIds = workerAppliedTasks.map((t) => t._id);
  if (appliedIds.length > 0) {
    filter._id = { $nin: appliedIds };
  }

  const tasks = await GroupTask.find(filter)
    .sort({ startDate: 1, createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(parseInt(limit))
    .populate("farmerId", "name avatar");

  const total = await GroupTask.countDocuments(filter);

  res.status(200).json({
    success: true,
    tasks,
    pagination: {
      page: parseInt(page),
      limit: parseInt(limit),
      total,
      pages: Math.ceil(total / limit),
    },
  });
});

// Get worker's group tasks (applications, joined, completed)
exports.getWorkerGroupTasks = asyncHandler(async (req, res) => {
  const workerId = req.user.id;
  const { status } = req.query;

  const filter = { "participants.workerId": workerId };
  if (status) filter["participants.status"] = status;

  const tasks = await GroupTask.find(filter)
    .sort({ createdAt: -1 })
    .populate("farmerId", "name avatar phone location")
    .populate("participants.workerProfileId", "skills rating");

  // Filter participants for this worker
  const workerTasks = tasks.map((task) => {
    const participant = task.participants.find(
      (p) => p.workerId.toString() === workerId.toString()
    );
    return {
      ...task.toObject(),
      myParticipation: participant,
    };
  });

  res.status(200).json({ success: true, tasks: workerTasks });
});

// Get single group task details (worker view)
exports.getWorkerGroupTaskDetails = asyncHandler(async (req, res) => {
  const { taskId } = req.params;
  const workerId = req.user.id;

  const task = await GroupTask.findById(taskId)
    .populate("farmerId", "name avatar phone location")
    .populate("participants.workerId", "name")
    .populate("participants.workerProfileId", "skills rating");

  if (!task) {
    throw new ApiError(404, "Group task not found");
  }

  const myParticipation = task.participants.find(
    (p) => p.workerId.toString() === workerId.toString()
  );

  res.status(200).json({
    success: true,
    task: {
      ...task.toObject(),
      myParticipation,
    },
  });
});

// Apply to group task
exports.applyToGroupTask = asyncHandler(async (req, res) => {
  const { taskId } = req.params;
  const workerId = req.user.id;

  const task = await GroupTask.findById(taskId);
  if (!task) {
    throw new ApiError(404, "Group task not found");
  }
  if (task.status !== "open") {
    throw new ApiError(400, "Task is not accepting applications");
  }
  if (task.isFull) {
    throw new ApiError(400, "Task is full");
  }

  // Check if worker profile exists
  const workerProfile = await Worker.findOne({ userId: workerId });
  if (!workerProfile) {
    throw new ApiError(400, "Please complete your worker profile first");
  }

  try {
    const participant = task.addParticipant(workerId, workerProfile._id);
    await task.save();

    // Notify farmer
    await notifyTaskFarmer({
      farmerId: task.farmerId,
      title: "New worker application",
      message: `A worker has applied for your task "${task.title}"`,
      relatedId: task._id,
    });

    res.status(201).json({
      success: true,
      message: "Application submitted successfully",
      participant,
      autoApproved: participant.status === "approved",
    });
  } catch (error) {
    throw new ApiError(400, error.message);
  }
});

// Worker joins task (after approval)
exports.joinGroupTask = asyncHandler(async (req, res) => {
  const { taskId } = req.params;
  const workerId = req.user.id;

  const task = await GroupTask.findById(taskId);
  if (!task) {
    throw new ApiError(404, "Group task not found");
  }

  try {
    task.joinTask(workerId);
    await task.save();

    // Notify farmer
    await notifyTaskFarmer({
      farmerId: task.farmerId,
      title: "Worker joined task",
      message: `A worker has joined your task "${task.title}"`,
      relatedId: task._id,
    });

    res.status(200).json({ success: true, message: "Successfully joined task", task });
  } catch (error) {
    throw new ApiError(400, error.message);
  }
});

// Worker leaves task
exports.leaveGroupTask = asyncHandler(async (req, res) => {
  const { taskId } = req.params;
  const workerId = req.user.id;

  const task = await GroupTask.findById(taskId);
  if (!task) {
    throw new ApiError(404, "Group task not found");
  }

  const participant = task.participants.find(
    (p) => p.workerId.toString() === workerId.toString()
  );
  if (!participant) {
    throw new ApiError(404, "You are not a participant in this task");
  }
  if (participant.status === "completed") {
    throw new ApiError(400, "Cannot leave a completed task");
  }

  participant.status = "left";
  if (participant.status === "joined" || participant.status === "approved") {
    task.workersJoined = Math.max(0, task.workersJoined - 1);
  }
  await task.save();

  // Notify farmer
  await notifyTaskFarmer({
    farmerId: task.farmerId,
    title: "Worker left task",
    message: `A worker has left your task "${task.title}"`,
    relatedId: task._id,
  });

  res.status(200).json({ success: true, message: "Successfully left task" });
});

// Submit work completion (worker)
exports.submitWorkCompletion = asyncHandler(async (req, res) => {
  const { taskId } = req.params;
  const { daysWorked, notes } = req.body;
  const workerId = req.user.id;

  const task = await GroupTask.findById(taskId);
  if (!task) {
    throw new ApiError(404, "Group task not found");
  }

  const participant = task.participants.find(
    (p) => p.workerId.toString() === workerId.toString()
  );
  if (!participant) {
    throw new ApiError(404, "You are not a participant in this task");
  }
  if (participant.status !== "joined") {
    throw new ApiError(400, "You must be joined to submit completion");
  }

  task.completeParticipant(workerId, daysWorked);
  await task.save();

  // Notify farmer
  await notifyTaskFarmer({
    farmerId: task.farmerId,
    title: "Worker submitted completion",
    message: `A worker has submitted completion for "${task.title}" (${daysWorked} days worked)`,
    relatedId: task._id,
  });

  res.status(200).json({ success: true, message: "Completion submitted for approval" });
});

// ============ ADMIN ROUTES ============

// Get all group tasks (admin)
exports.adminGetAllGroupTasks = asyncHandler(async (req, res) => {
  const { status, category, farmerId, page = 1, limit = 20 } = req.query;

  const filter = {};
  if (status) filter.status = status;
  if (category) filter.category = category;
  if (farmerId) filter.farmerId = farmerId;

  const tasks = await GroupTask.find(filter)
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(parseInt(limit))
    .populate("farmerId", "name email")
    .populate("participants.workerId", "name email");

  const total = await GroupTask.countDocuments(filter);

  res.status(200).json({
    success: true,
    tasks,
    pagination: {
      page: parseInt(page),
      limit: parseInt(limit),
      total,
      pages: Math.ceil(total / limit),
    },
  });
});

// Admin task stats
exports.adminGroupTaskStats = asyncHandler(async (req, res) => {
  const [total, open, inProgress, completed, cancelled, closed, totalWorkers, totalFarmers] = await Promise.all([
    GroupTask.countDocuments(),
    GroupTask.countDocuments({ status: "open" }),
    GroupTask.countDocuments({ status: "in_progress" }),
    GroupTask.countDocuments({ status: "completed" }),
    GroupTask.countDocuments({ status: "cancelled" }),
    GroupTask.countDocuments({ status: "closed" }),
    GroupTask.aggregate([
      { $unwind: "$participants" },
      { $group: { _id: null, count: { $sum: 1 } } },
    ]),
    GroupTask.distinct("farmerId"),
  ]);

  const stats = {
    total,
    open,
    inProgress,
    completed,
    cancelled,
    closed,
    totalWorkerApplications: totalWorkers[0]?.count || 0,
    totalFarmers: totalFarmers.length,
  };

  res.status(200).json({ success: true, stats });
});