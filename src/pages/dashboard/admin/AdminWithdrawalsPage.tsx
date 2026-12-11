import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { CheckCircle2, Clock, IndianRupee, Landmark, Smartphone, Wallet, XCircle } from "lucide-react";
import { toast } from "sonner";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import { OptionSelect } from "@/components/common/AdminFilters";
import { EmptyState, ErrorState, PageHeader, RowsSkeleton, StatCard, StatusBadge } from "@/components/common/StateViews";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useLanguage } from "@/contexts/LanguageContext";
import api, { getErrorMessage } from "@/lib/api";
import { formatDateTime, formatINR } from "@/lib/format";

interface WithdrawalItem {
  _id: string;
  workerId?: { _id: string; name: string; email?: string; phone?: string };
  amount: number;
  method: "bank_transfer" | "upi" | "wallet";
  bankDetails?: {
    accountHolder?: string;
    accountNumber?: string;
    ifsc?: string;
    bankName?: string;
  };
  upiId?: string;
  status: "pending" | "approved" | "rejected" | "completed" | "failed";
  transactionRef?: string;
  adminNotes?: string;
  createdAt: string;
  processedAt?: string;
}

const STATUSES = ["pending", "approved", "completed", "rejected", "failed"];
const METHODS = [
  { value: "bank_transfer", label: "Bank Transfer" },
  { value: "upi", label: "UPI" },
  { value: "wallet", label: "AgroLink Wallet" },
];

const AdminWithdrawalsPage = () => {
  const { t } = useLanguage();
  const qc = useQueryClient();
  const [statusFilter, setStatusFilter] = useState("");
  const [methodFilter, setMethodFilter] = useState("");
  const [selected, setSelected] = useState<{ item: WithdrawalItem; nextStatus: "approved" | "completed" | "rejected" } | null>(null);
  const [transactionRef, setTransactionRef] = useState("");
  const [adminNotes, setAdminNotes] = useState("");

  const query = useQuery({
    queryKey: ["admin-withdrawals", statusFilter, methodFilter],
    queryFn: async () => {
      const params: Record<string, string> = {};
      if (statusFilter) params.status = statusFilter;
      if (methodFilter) params.method = methodFilter;
      const { data } = await api.get<{ success: boolean; withdrawals: WithdrawalItem[] }>("/withdrawals/admin/all", { params });
      return data.withdrawals || [];
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({
      id,
      status,
      ref,
      notes,
    }: {
      id: string;
      status: "approved" | "completed" | "rejected";
      ref?: string;
      notes?: string;
    }) => {
      const { data } = await api.put(`/withdrawals/admin/${id}`, {
        status,
        transactionRef: ref || undefined,
        adminNotes: notes || undefined,
      });
      return data;
    },
    onSuccess: () => {
      toast.success("Withdrawal status updated");
      setSelected(null);
      setTransactionRef("");
      setAdminNotes("");
      void qc.invalidateQueries({ queryKey: ["admin-withdrawals"] });
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  const list = query.data || [];
  const pending = list.filter((w) => w.status === "pending");
  const completed = list.filter((w) => w.status === "completed");
  const totalCompletedAmount = completed.reduce((sum, w) => sum + (w.amount || 0), 0);

  const methodIcon = (method: WithdrawalItem["method"]) => {
    if (method === "bank_transfer") return <Landmark className="h-3.5 w-3.5" />;
    if (method === "upi") return <Smartphone className="h-3.5 w-3.5" />;
    return <Wallet className="h-3.5 w-3.5" />;
  };

  return (
    <DashboardLayout role="admin">
      <PageHeader
        title="Worker Withdrawals"
        subtitle="Review, approve, and settle worker payout requests"
      />

      <div className="agro-stat-grid mb-5">
        <StatCard label="Total Requests" value={list.length} icon={<Wallet className="h-4 w-4" />} />
        <StatCard
          label="Pending Review"
          value={pending.length}
          icon={<Clock className="h-4 w-4" />}
          hint={formatINR(pending.reduce((s, w) => s + w.amount, 0))}
        />
        <StatCard label="Completed Payouts" value={completed.length} icon={<CheckCircle2 className="h-4 w-4" />} />
        <StatCard label="Total Disbursed" value={formatINR(totalCompletedAmount)} icon={<IndianRupee className="h-4 w-4" />} />
      </div>

      <div className="mb-4 flex flex-wrap gap-2">
        <OptionSelect
          label={t("app.table.status")}
          value={statusFilter}
          onChange={setStatusFilter}
          options={[{ value: "", label: t("app.common.all") }, ...STATUSES.map((s) => ({ value: s, label: s }))]}
        />
        <OptionSelect
          label="Method"
          value={methodFilter}
          onChange={setMethodFilter}
          options={[{ value: "", label: t("app.common.all") }, ...METHODS]}
        />
      </div>

      {query.isError ? (
        <ErrorState error={query.error} onRetry={() => void query.refetch()} />
      ) : !query.data ? (
        <RowsSkeleton />
      ) : list.length === 0 ? (
        <EmptyState title="No withdrawal requests found" />
      ) : (
        <div className="agro-table-wrap">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-left text-muted-foreground">
                <th className="p-3">Worker</th>
                <th className="p-3">Method & Account</th>
                <th className="p-3">Requested</th>
                <th className="p-3">{t("app.table.status")}</th>
                <th className="p-3 text-right">{t("app.table.amount")}</th>
                <th className="p-3 text-right">{t("app.table.actions")}</th>
              </tr>
            </thead>
            <tbody>
              {list.map((w) => (
                <tr key={w._id} className="border-b last:border-0 hover:bg-muted/30 transition-colors">
                  <td className="p-3">
                    <div className="font-medium">{w.workerId?.name || "Worker"}</div>
                    <div className="text-xs text-muted-foreground">{w.workerId?.email || w.workerId?.phone || ""}</div>
                  </td>
                  <td className="p-3">
                    <div className="flex items-center gap-1.5 font-medium capitalize">
                      {methodIcon(w.method)}
                      <span>{w.method.replace("_", " ")}</span>
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {w.method === "upi"
                        ? w.upiId
                        : w.method === "bank_transfer" && w.bankDetails
                          ? `${w.bankDetails.bankName || ""} • ${w.bankDetails.accountNumber || ""}`
                          : "Wallet credit"}
                    </div>
                    {w.transactionRef && <div className="text-[11px] font-mono text-emerald-600">Ref: {w.transactionRef}</div>}
                  </td>
                  <td className="p-3 text-xs text-muted-foreground">{formatDateTime(w.createdAt)}</td>
                  <td className="p-3"><StatusBadge status={w.status} /></td>
                  <td className="p-3 text-right font-semibold">{formatINR(w.amount)}</td>
                  <td className="p-3 text-right">
                    <div className="flex justify-end gap-2">
                      {w.status === "pending" && (
                        <>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              setSelected({ item: w, nextStatus: "approved" });
                              setTransactionRef("");
                              setAdminNotes("");
                            }}
                          >
                            Approve
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            className="text-destructive border-destructive/30 hover:bg-destructive/10"
                            onClick={() => {
                              setSelected({ item: w, nextStatus: "rejected" });
                              setTransactionRef("");
                              setAdminNotes("");
                            }}
                          >
                            <XCircle className="h-3.5 w-3.5 mr-1" />
                            Reject
                          </Button>
                        </>
                      )}
                      {(w.status === "pending" || w.status === "approved") && (
                        <Button
                          size="sm"
                          onClick={() => {
                            setSelected({ item: w, nextStatus: "completed" });
                            setTransactionRef(w.transactionRef || "");
                            setAdminNotes(w.adminNotes || "");
                          }}
                        >
                          Mark Paid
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

      <Dialog open={Boolean(selected)} onOpenChange={(open) => !open && setSelected(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="capitalize">
              {selected?.nextStatus === "completed"
                ? "Complete Withdrawal Payout"
                : selected?.nextStatus === "approved"
                  ? "Approve Withdrawal"
                  : "Reject Withdrawal"}
            </DialogTitle>
          </DialogHeader>
          {selected && (
            <div className="space-y-4 py-2">
              <div className="rounded-lg bg-muted p-3 text-sm space-y-1">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Worker</span>
                  <span className="font-medium">{selected.item.workerId?.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Amount</span>
                  <span className="font-bold text-primary">{formatINR(selected.item.amount)}</span>
                </div>
              </div>
              {selected.nextStatus !== "rejected" && (
                <div className="space-y-1.5">
                  <Label htmlFor="txn-ref">Transaction / UTR Reference</Label>
                  <Input
                    id="txn-ref"
                    value={transactionRef}
                    onChange={(e) => setTransactionRef(e.target.value)}
                    placeholder="e.g., UTR1234567890"
                  />
                </div>
              )}
              <div className="space-y-1.5">
                <Label htmlFor="admin-notes">Admin Notes</Label>
                <Textarea
                  id="admin-notes"
                  rows={3}
                  value={adminNotes}
                  onChange={(e) => setAdminNotes(e.target.value)}
                  placeholder={selected.nextStatus === "rejected" ? "Reason for rejection..." : "Optional processing note..."}
                />
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setSelected(null)} disabled={updateMutation.isPending}>
              Cancel
            </Button>
            <Button
              variant={selected?.nextStatus === "rejected" ? "destructive" : "default"}
              disabled={updateMutation.isPending}
              onClick={() => {
                if (!selected) return;
                updateMutation.mutate({
                  id: selected.item._id,
                  status: selected.nextStatus,
                  ref: transactionRef.trim(),
                  notes: adminNotes.trim(),
                });
              }}
            >
              {updateMutation.isPending ? "Saving..." : "Confirm"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
};

export default AdminWithdrawalsPage;
