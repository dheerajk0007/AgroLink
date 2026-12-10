import api from "@/lib/api";

export type GroupTaskCategory =
  | "harvesting"
  | "planting"
  | "weeding"
  | "irrigation"
  | "fertilizing"
  | "spraying"
  | "land_preparation"
  | "other";

export type GroupTaskStatus =
  | "draft"
  | "open"
  | "in_progress"
  | "completed"
  | "cancelled"
  | "closed";

export type ParticipantStatus =
  | "applied"
  | "approved"
  | "rejected"
  | "joined"
  | "completed"
  | "left";

export type PaymentType = "per_day" | "per_acre" | "per_task" | "hourly";

export interface GeoPoint {
  type: "Point";
  coordinates: [number, number]; // [longitude, latitude]
}

export interface Attachment {
  url: string;
  type: "image" | "document" | "map";
  uploadedAt: string;
}

export interface Participant {
  _id: string;
  workerId: string | { _id: string; name: string; email: string; phone?: string; avatar?: string };
  workerProfileId?: string | { skills?: string[]; rating?: number; notes?: string; pricing?: { amount: number; unit: string } };
  status: ParticipantStatus;
  appliedAt: string;
  approvedAt?: string;
  joinedAt?: string;
  completedAt?: string;
  daysWorked: number;
  paymentDue: number;
  paymentPaid: boolean;
  rating?: number;
  review?: string;
  rejectionReason?: string;
}

export interface GroupTask {
  _id: string;
  farmerId: string | { _id: string; name: string; email: string; avatar?: string; phone?: string; location?: string };
  title: string;
  description: string;
  category: GroupTaskCategory;
  location: string;
  geo: GeoPoint;
  startDate: string;
  endDate: string;
  startTime: string;
  endTime: string;
  workersNeeded: number;
  workersJoined: number;
  availableSpots: number;
  isFull: boolean;
  paymentType: PaymentType;
  paymentAmount: number;
  currency: string;
  requiredSkills: string[];
  experienceRequired: number;
  status: GroupTaskStatus;
  participants: Participant[];
  isPublic: boolean;
  allowAutoApprove: boolean;
  completedAt?: string;
  completionNotes?: string;
  attachments: Attachment[];
  createdAt: string;
  updatedAt: string;
  myParticipation?: Participant; // For worker view
}

export interface GroupTaskListResponse {
  success: boolean;
  tasks: GroupTask[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

export interface GroupTaskResponse {
  success: boolean;
  task: GroupTask;
  message?: string;
  participant?: Participant;
  autoApproved?: boolean;
}

export interface GroupTaskStats {
  total: number;
  open: number;
  inProgress: number;
  completed: number;
  cancelled: number;
  closed: number;
  totalWorkerApplications: number;
  totalFarmers: number;
}

export const groupTaskService = {
  // ============ FARMER ============

  // Create group task
  create: async (payload: {
    title: string;
    description: string;
    category: GroupTaskCategory;
    location?: string;
    geo?: GeoPoint;
    startDate: string;
    endDate: string;
    startTime?: string;
    endTime?: string;
    workersNeeded: number;
    paymentType: PaymentType;
    paymentAmount: number;
    requiredSkills?: string[];
    experienceRequired?: number;
    isPublic?: boolean;
    allowAutoApprove?: boolean;
    attachments?: { url: string; type: "image" | "document" | "map" }[];
  }): Promise<GroupTask> => {
    const { data } = await api.post("/group-tasks", payload);
    return data.task;
  },

  // Get farmer's group tasks
  getMyTasks: async (params?: {
    status?: GroupTaskStatus;
    page?: number;
    limit?: number;
  }): Promise<GroupTaskListResponse> => {
    const { data } = await api.get("/group-tasks/my", { params });
    return data;
  },

  // Get single task details (farmer)
  getTaskDetails: async (taskId: string): Promise<GroupTask> => {
    const { data } = await api.get(`/group-tasks/my/${taskId}`);
    return data.task;
  },

  // Update task
  update: async (taskId: string, payload: Partial<GroupTask>): Promise<GroupTask> => {
    const { data } = await api.put(`/group-tasks/my/${taskId}`, payload);
    return data.task;
  },

  // Publish task (draft -> open)
  publish: async (taskId: string): Promise<GroupTask> => {
    const { data } = await api.put(`/group-tasks/my/${taskId}/publish`);
    return data.task;
  },

  // Close task (stop accepting applications)
  close: async (taskId: string): Promise<GroupTask> => {
    const { data } = await api.put(`/group-tasks/my/${taskId}/close`);
    return data.task;
  },

  // Cancel task
  cancel: async (taskId: string): Promise<GroupTask> => {
    const { data } = await api.put(`/group-tasks/my/${taskId}/cancel`);
    return data.task;
  },

  // Approve worker
  approveWorker: async (taskId: string, workerId: string): Promise<GroupTask> => {
    const { data } = await api.put(`/group-tasks/my/${taskId}/approve`, { workerId });
    return data.task;
  },

  // Reject worker
  rejectWorker: async (taskId: string, workerId: string, reason?: string): Promise<GroupTask> => {
    const { data } = await api.put(`/group-tasks/my/${taskId}/reject`, { workerId, reason });
    return data.task;
  },

  // Start task
  startTask: async (taskId: string): Promise<GroupTask> => {
    const { data } = await api.put(`/group-tasks/my/${taskId}/start`);
    return data.task;
  },

  // Complete task
  completeTask: async (taskId: string, completionNotes?: string): Promise<GroupTask> => {
    const { data } = await api.put(`/group-tasks/my/${taskId}/complete`, { completionNotes });
    return data.task;
  },

  // ============ WORKER ============

  // Browse available tasks
  browse: async (params?: {
    category?: GroupTaskCategory;
    location?: string;
    lat?: number;
    lng?: number;
    radius?: number;
    startDate?: string;
    endDate?: string;
    paymentType?: "per_day" | "per_acre" | "per_task" | "hourly";
    minPayment?: number;
    maxPayment?: number;
    status?: GroupTaskStatus;
    page?: number;
    limit?: number;
  }): Promise<GroupTaskListResponse> => {
    const { data } = await api.get("/group-tasks/browse", { params });
    return data;
  },

  // Get worker's tasks
  getWorkerTasks: async (params?: { status?: ParticipantStatus }): Promise<{ success: boolean; tasks: (GroupTask & { myParticipation: Participant })[] }> => {
    const { data } = await api.get("/group-tasks/worker", { params });
    return data;
  },

  // Get task details (worker view)
  getWorkerTaskDetails: async (taskId: string): Promise<GroupTask & { myParticipation: Participant }> => {
    const { data } = await api.get(`/group-tasks/worker/${taskId}`);
    return data.task;
  },

  // Apply to task
  apply: async (taskId: string): Promise<{ participant: Participant; autoApproved: boolean }> => {
    const { data } = await api.post(`/group-tasks/${taskId}/apply`);
    return { participant: data.participant, autoApproved: data.autoApproved };
  },

  // Join task (after approval)
  join: async (taskId: string): Promise<GroupTask> => {
    const { data } = await api.put(`/group-tasks/${taskId}/join`);
    return data.task;
  },

  // Leave task
  leave: async (taskId: string): Promise<{ success: boolean; message: string }> => {
    const { data } = await api.put(`/group-tasks/${taskId}/leave`);
    return data;
  },

  // Submit work completion
  submitCompletion: async (taskId: string, daysWorked: number, notes?: string): Promise<{ success: boolean; message: string }> => {
    const { data } = await api.put(`/group-tasks/${taskId}/submit-completion`, { daysWorked, notes });
    return data;
  },

  // ============ ADMIN ============

  // Get all tasks (admin)
  getAllTasks: async (params?: {
    status?: GroupTaskStatus;
    category?: GroupTaskCategory;
    farmerId?: string;
    page?: number;
    limit?: number;
  }): Promise<GroupTaskListResponse> => {
    const { data } = await api.get("/group-tasks/admin/all", { params });
    return data;
  },

  // Get stats (admin)
  getStats: async (): Promise<GroupTaskStats> => {
    const { data } = await api.get("/group-tasks/admin/stats");
    return data.stats;
  },
};

export default groupTaskService;