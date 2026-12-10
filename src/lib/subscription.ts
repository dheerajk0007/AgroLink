import api from "@/lib/api";

// Original types for worker hire limits
export type SubscriptionPlanCode =
  | "farmer_free"
  | "farmer_pro"
  | "equipment_owner"
  | "enterprise";

export type AppRole = "farmer" | "worker" | "equipment_owner" | "admin";

export interface UserPlan {
  id: string;
  role: AppRole;
  planCode: SubscriptionPlanCode;
}

export interface HireBookingRecord {
  type: "worker" | "equipment" | "fertilizer" | string;
  createdAt: string | Date;
  status?: string;
}

export interface WorkerHirePermission {
  allowed: boolean;
  reason: string;
  used: number;
  limit: number | null;
}

export const PLAN_WORKER_HIRE_LIMIT: Record<SubscriptionPlanCode, number | null> = {
  farmer_free: 3,
  farmer_pro: null,
  equipment_owner: null,
  enterprise: null,
};

export const getMonthRange = (referenceDate: Date = new Date()) => {
  const monthStart = new Date(
    Date.UTC(referenceDate.getUTCFullYear(), referenceDate.getUTCMonth(), 1)
  );
  const monthEnd = new Date(
    Date.UTC(referenceDate.getUTCFullYear(), referenceDate.getUTCMonth() + 1, 1)
  );
  return { monthStart, monthEnd };
};

export const countMonthlyWorkerHires = (
  history: HireBookingRecord[],
  referenceDate: Date = new Date()
) => {
  const { monthStart, monthEnd } = getMonthRange(referenceDate);
  return history.filter((item) => {
    const createdAt = new Date(item.createdAt);
    const normalizedType = String(item.type || "").toLowerCase();
    const normalizedStatus = String(item.status || "").toLowerCase();
    const isWorkerHire = normalizedType === "worker";
    const isCancelled = normalizedStatus === "cancelled" || normalizedStatus === "rejected";
    const inMonth = createdAt >= monthStart && createdAt < monthEnd;

    return isWorkerHire && !isCancelled && inMonth;
  }).length;
};

export const canHireWorker = (
  user: UserPlan,
  monthlyBookings: HireBookingRecord[],
  referenceDate: Date = new Date()
): WorkerHirePermission => {
  const used = countMonthlyWorkerHires(monthlyBookings, referenceDate);
  const limit = PLAN_WORKER_HIRE_LIMIT[user.planCode];

  if (limit === null) {
    return {
      allowed: true,
      reason: "Unlimited worker hires for this plan",
      used,
      limit: null,
    };
  }

  if (used >= limit) {
    return {
      allowed: false,
      reason: `Monthly worker hire limit reached (${used}/${limit})`,
      used,
      limit,
    };
  }

  return {
    allowed: true,
    reason: `Worker hire available (${used}/${limit} used this month)`,
    used,
    limit,
  };
};

// New types for subscription management
export type PlanType = "basic" | "premium" | "enterprise";
export type BillingCycle = "monthly" | "quarterly" | "yearly";
export type PaymentStatus = "pending" | "paid" | "failed" | "cancelled" | "refunded";

export interface Plan {
  type: PlanType;
  name: string;
  price: number;
  features: string[];
  isPopular?: boolean;
}

export interface Subscription {
  _id: string;
  userId: string;
  planType: PlanType;
  features: string[];
  price: number;
  billingCycle: BillingCycle;
  validFrom: string;
  validUntil: string;
  autoRenewal: boolean;
  paymentStatus: PaymentStatus;
  paymentMethod?: string;
  transactionId?: string;
  cancelledAt?: string;
  cancellationReason?: string;
  createdAt: string;
  updatedAt: string;
  isActive?: boolean;
  daysRemaining?: number;
  planName?: string;
}

export interface SubscriptionHistory {
  subscriptions: Subscription[];
  transactions: Transaction[];
}

export interface Transaction {
  _id: string;
  userId: string;
  type: string;
  purpose: string;
  amount: number;
  status: string;
  description: string;
  relatedId: string;
  relatedModel: string;
  paymentMethod: string;
  mode: string;
  transactionRef: string;
  razorpayOrderId: string;
  paidAt?: string;
  createdAt: string;
}

export const subscriptionService = {
  // Get available plans
  getPlans: async (): Promise<Plan[]> => {
    const { data } = await api.get("/subscription/plans");
    return data.plans;
  },

  // Get current user's subscription
  getMySubscription: async (): Promise<Subscription | null> => {
    const { data } = await api.get("/subscription/my");
    return data.subscription;
  },

  // Subscribe to a plan
  subscribe: async (payload: {
    planType: PlanType;
    billingCycle?: BillingCycle;
    paymentMethod?: string;
  }): Promise<{ subscription: Subscription; checkout?: unknown }> => {
    const { data } = await api.post("/subscription/subscribe", payload);
    return { subscription: data.subscription, checkout: data.checkout };
  },

  // Verify subscription payment
  verifyPayment: async (payload: {
    transactionId?: string;
    razorpay_order_id?: string;
    razorpay_payment_id?: string;
    razorpay_signature?: string;
  }): Promise<{ success: boolean; message: string }> => {
    const { data } = await api.post("/subscription/verify", payload);
    return data;
  },

  // Cancel subscription
  cancel: async (reason?: string): Promise<{ success: boolean; message: string }> => {
    const { data } = await api.put("/subscription/cancel", { reason });
    return data;
  },

  // Get subscription history
  getHistory: async (): Promise<SubscriptionHistory> => {
    const { data } = await api.get("/subscription/history");
    return data;
  },

  // Admin: Get all subscriptions
  getAllSubscriptions: async (params?: { planType?: PlanType; paymentStatus?: PaymentStatus }): Promise<Subscription[]> => {
    const { data } = await api.get("/subscription/admin/all", { params });
    return data.subscriptions;
  },

  // Admin: Update subscription
  updateSubscription: async (
    subscriptionId: string,
    payload: { planType?: PlanType; paymentStatus?: PaymentStatus; validUntil?: string; autoRenewal?: boolean }
  ): Promise<Subscription> => {
    const { data } = await api.put(`/subscription/admin/${subscriptionId}`, payload);
    return data.subscription;
  },
};

export default subscriptionService;