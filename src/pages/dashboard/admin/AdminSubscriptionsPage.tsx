import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Crown, IndianRupee, RotateCcw, ShieldCheck, Users } from "lucide-react";
import { toast } from "sonner";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import { OptionSelect } from "@/components/common/AdminFilters";
import { EmptyState, ErrorState, PageHeader, RowsSkeleton, StatCard, StatusBadge } from "@/components/common/StateViews";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/contexts/LanguageContext";
import api, { getErrorMessage } from "@/lib/api";
import { formatDate, formatINR } from "@/lib/format";

interface AdminSubscriptionItem {
  _id: string;
  userId?: { _id: string; name: string; email?: string; role?: string };
  planType: "basic" | "premium" | "enterprise";
  price: number;
  billingCycle: "monthly" | "quarterly" | "yearly";
  validFrom: string;
  validUntil: string;
  autoRenewal: boolean;
  paymentStatus: "pending" | "paid" | "failed" | "cancelled" | "refunded";
}

const PLANS = ["basic", "premium", "enterprise"];
const PAY_STATUSES = ["paid", "pending", "cancelled", "failed", "refunded"];

const AdminSubscriptionsPage = () => {
  const { t } = useLanguage();
  const qc = useQueryClient();
  const [planFilter, setPlanFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const query = useQuery({
    queryKey: ["admin-subscriptions", planFilter, statusFilter],
    queryFn: async () => {
      const params: Record<string, string> = {};
      if (planFilter) params.planType = planFilter;
      if (statusFilter) params.paymentStatus = statusFilter;
      const { data } = await api.get<{ success: boolean; subscriptions: AdminSubscriptionItem[] }>("/subscription/admin/all", { params });
      return data.subscriptions || [];
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, paymentStatus }: { id: string; paymentStatus: string }) => {
      const { data } = await api.put(`/subscription/admin/${id}`, { paymentStatus });
      return data;
    },
    onSuccess: () => {
      toast.success("Subscription updated");
      void qc.invalidateQueries({ queryKey: ["admin-subscriptions"] });
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  const list = query.data || [];
  const activePaid = list.filter((s) => s.paymentStatus === "paid");
  const totalRevenue = activePaid.reduce((sum, s) => sum + (s.price || 0), 0);

  return (
    <DashboardLayout role="admin">
      <PageHeader
        title="Platform Subscriptions"
        subtitle="Monitor active plans, billing cycles, and subscriber statuses"
      />

      <div className="agro-stat-grid mb-5">
        <StatCard label="Total Subscriptions" value={list.length} icon={<Users className="h-4 w-4" />} />
        <StatCard label="Paid Active Plans" value={activePaid.length} icon={<Crown className="h-4 w-4" />} />
        <StatCard
          label="Enterprise / Premium"
          value={list.filter((s) => s.planType !== "basic").length}
          icon={<ShieldCheck className="h-4 w-4" />}
        />
        <StatCard label="Subscription Value" value={formatINR(totalRevenue)} icon={<IndianRupee className="h-4 w-4" />} />
      </div>

      <div className="mb-4 flex flex-wrap gap-2">
        <OptionSelect
          label="Plan"
          value={planFilter}
          onChange={setPlanFilter}
          options={[{ value: "", label: t("app.common.all") }, ...PLANS.map((p) => ({ value: p, label: p }))]}
        />
        <OptionSelect
          label={t("app.table.status")}
          value={statusFilter}
          onChange={setStatusFilter}
          options={[{ value: "", label: t("app.common.all") }, ...PAY_STATUSES.map((s) => ({ value: s, label: s }))]}
        />
      </div>

      {query.isError ? (
        <ErrorState error={query.error} onRetry={() => void query.refetch()} />
      ) : !query.data ? (
        <RowsSkeleton />
      ) : list.length === 0 ? (
        <EmptyState title="No subscriptions found" />
      ) : (
        <div className="agro-table-wrap">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-left text-muted-foreground">
                <th className="p-3">{t("app.table.user")}</th>
                <th className="p-3">Plan & Cycle</th>
                <th className="p-3">Validity</th>
                <th className="p-3">{t("app.table.status")}</th>
                <th className="p-3 text-right">{t("app.table.amount")}</th>
                <th className="p-3 text-right">{t("app.table.actions")}</th>
              </tr>
            </thead>
            <tbody>
              {list.map((s) => (
                <tr key={s._id} className="border-b last:border-0 hover:bg-muted/30 transition-colors">
                  <td className="p-3">
                    <div className="font-medium">{s.userId?.name || "User"}</div>
                    <div className="text-xs text-muted-foreground">
                      {s.userId?.email} {s.userId?.role ? `· ${s.userId.role}` : ""}
                    </div>
                  </td>
                  <td className="p-3">
                    <div className="flex items-center gap-2">
                      <Badge variant={s.planType === "enterprise" ? "default" : "secondary"} className="capitalize">
                        {s.planType}
                      </Badge>
                      <span className="text-xs text-muted-foreground capitalize">{s.billingCycle}</span>
                      {s.autoRenewal && <RotateCcw className="h-3 w-3 text-emerald-600" aria-label="Auto-renewal" />}
                    </div>
                  </td>
                  <td className="p-3 text-xs text-muted-foreground">
                    {formatDate(s.validFrom)} → {formatDate(s.validUntil)}
                  </td>
                  <td className="p-3"><StatusBadge status={s.paymentStatus} /></td>
                  <td className="p-3 text-right font-semibold">{formatINR(s.price)}</td>
                  <td className="p-3 text-right">
                    <div className="flex justify-end gap-2">
                      {s.paymentStatus !== "paid" && (
                        <Button
                          size="sm"
                          variant="outline"
                          disabled={updateMutation.isPending}
                          onClick={() => updateMutation.mutate({ id: s._id, paymentStatus: "paid" })}
                        >
                          Activate
                        </Button>
                      )}
                      {s.paymentStatus === "paid" && (
                        <Button
                          size="sm"
                          variant="outline"
                          disabled={updateMutation.isPending}
                          onClick={() => updateMutation.mutate({ id: s._id, paymentStatus: "cancelled" })}
                        >
                          Cancel
                        </Button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </DashboardLayout>
  );
};

export default AdminSubscriptionsPage;
