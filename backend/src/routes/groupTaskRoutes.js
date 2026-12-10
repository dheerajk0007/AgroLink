const express = require("express");
const { protect, authorize } = require("../middleware/auth");
const {
  // Farmer routes
  createGroupTask,
  getFarmerGroupTasks,
  getFarmerGroupTaskDetails,
  updateGroupTask,
  publishGroupTask,
  closeGroupTask,
  cancelGroupTask,
  approveWorker,
  rejectWorker,
  startGroupTask,
  completeGroupTask,
  // Worker routes
  browseGroupTasks,
  getWorkerGroupTasks,
  getWorkerGroupTaskDetails,
  applyToGroupTask,
  joinGroupTask,
  leaveGroupTask,
  submitWorkCompletion,
  // Admin routes
  adminGetAllGroupTasks,
  adminGroupTaskStats,
} = require("../controllers/groupTaskController");

const router = express.Router();

// ============ FARMER ROUTES ============
router.post("/", protect, authorize("farmer"), createGroupTask);
router.get("/my", protect, authorize("farmer"), getFarmerGroupTasks);
router.get("/my/:taskId", protect, authorize("farmer"), getFarmerGroupTaskDetails);
router.put("/my/:taskId", protect, authorize("farmer"), updateGroupTask);
router.put("/my/:taskId/publish", protect, authorize("farmer"), publishGroupTask);
router.put("/my/:taskId/close", protect, authorize("farmer"), closeGroupTask);
router.put("/my/:taskId/cancel", protect, authorize("farmer"), cancelGroupTask);
router.put("/my/:taskId/approve", protect, authorize("farmer"), approveWorker);
router.put("/my/:taskId/reject", protect, authorize("farmer"), rejectWorker);
router.put("/my/:taskId/start", protect, authorize("farmer"), startGroupTask);
router.put("/my/:taskId/complete", protect, authorize("farmer"), completeGroupTask);

// ============ WORKER ROUTES ============
router.get("/browse", protect, authorize("worker"), browseGroupTasks);
router.get("/worker", protect, authorize("worker"), getWorkerGroupTasks);
router.get("/worker/:taskId", protect, authorize("worker"), getWorkerGroupTaskDetails);
router.post("/:taskId/apply", protect, authorize("worker"), applyToGroupTask);
router.put("/:taskId/join", protect, authorize("worker"), joinGroupTask);
router.put("/:taskId/leave", protect, authorize("worker"), leaveGroupTask);
router.put("/:taskId/submit-completion", protect, authorize("worker"), submitWorkCompletion);

// ============ ADMIN ROUTES ============
router.get("/admin/all", protect, authorize("admin"), adminGetAllGroupTasks);
router.get("/admin/stats", protect, authorize("admin"), adminGroupTaskStats);

module.exports = router;