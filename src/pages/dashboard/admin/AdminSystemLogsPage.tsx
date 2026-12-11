import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Database, Download, FileJson, ShieldAlert, ShieldCheck, Activity } from "lucide-react";
import { toast } from "sonner";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import { OptionSelect } from "@/components/common/AdminFilters";
import { PaginationBar } from "@/components/common/PaginationBar";
import { EmptyState, ErrorState, PageHeader, RowsSkeleton, StatCard, StatusBadge } from "@/components/common/StateViews";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/contexts/LanguageContext";
import api, { getErrorMessage } from "@/lib/api";
import { formatDateTime } from "@/lib/format";
import { downloadCsv } from "@/services/orders";
import type { Pagination } from "@/types/api";

interface AuditLogEntry {
  _id: string;
  actorId?: { _id: string; name?: string; email?: string; role?: string } | null;
  action: string;
  targetType?: string;
  targetId?: string;
  severity?: "info" | "warning" | "critical";
  ip?: string;
  details?: Record<string, unknown>;
  createdAt: string;
}

const SEVERITIES = ["info", "warning", "critical"];

const AdminSystemLogsPage = () => {
  const { t } = useLanguage();
  const [severity, setSeverity] = useState("");
  const [targetType, setTargetType] = useState("");
  const [page, setPage] = useState(1);

  const logsQuery = useQuery({
    queryKey: ["admin-audit-logs", severity, targetType, page],
    queryFn: async () => {
      const params: Record<string, string | number> = { page, limit: 20 };
      if (severity) params.severity = severity;
      if (targetType) params.targetType = targetType;
      const { data } = await api.get<{ success: boolean; data: AuditLogEntry[]; pagination: Pagination }>("/admin/audit-logs", { params });
      return data;
    },
  });

  const exportAuditJson = () => {
    const rows = logsQuery.data?.data || [];
    const blob = new Blob([JSON.stringify({ exportedAt: new Date().toISOString(), count: rows.length, logs: rows }, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `agrolink-audit-logs-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Audit logs backup downloaded");
  };

  const logs = logsQuery.data?.data || [];
  const total = logsQuery.data?.pagination?.total || 0;
  const warnings = logs.filter((l) => l.severity === "warning" || l.severity === "critical").length;

  return (
    <DashboardLayout role="admin">
      <PageHeader
        title="System Logs & Backup"
        subtitle="Real-time audit trail, security events, and platform data backup exports"
      />

      {/* Data Management: Backup & Recovery Controls */}
      <section className="agro-card p-5 mb-6 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <Database className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-semibold text-sm text-foreground">Data Backup &amp; Export Recovery</h3>
              <p className="text-xs text-muted-foreground">Download point-in-time CSV/JSON snapshots of core platform collections</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              size="sm"
              variant="outline"
              className="gap-1.5 text-xs"
              onClick={() => void downloadCsv("/admin/exports/users", "users-backup.csv").catch((e) => toast.error(getErrorMessage(e)))}
            >
              <Download className="h-3.5 w-3.5" /> Users CSV
            </Button>
            <Button
              size="sm"
              variant="outline"
              className="gap-1.5 text-xs"
              onClick={() => void downloadCsv("/admin/exports/orders", "bookings-backup.csv").catch((e) => toast.error(getErrorMessage(e)))}
            >
              <Download className="h-3.5 w-3.5" /> Bookings CSV
            </Button>
            <Button
              size="sm"
              variant="outline"
              className="gap-1.5 text-xs"
              onClick={() => void downloadCsv("/payments/admin/export", "payments-backup.csv").catch((e) => toast.error(getErrorMessage(e)))}
            >
              <Download className="h-3.5 w-3.5" /> Payments CSV
            </Button>
            <Button
              size="sm"
              variant="secondary"
              className="gap-1.5 text-xs"
              onClick={exportAuditJson}
              disabled={logs.length === 0}
            >
              <FileJson className="h-3.5 w-3.5" /> Audit Logs JSON
            </Button>
          </div>
        </div>
      </section>

      <div className="agro-stat-grid mb-5">
        <StatCard label="Total Logged Events" value={total} icon={<Activity className="h-4 w-4" />} />
        <StatCard label="Page Entries" value={logs.length} icon={<ShieldCheck className="h-4 w-4" />} />
        <StatCard label="Warnings / Critical" value={warnings} icon={<ShieldAlert className="h-4 w-4" />} />
      </div>

      <div className="mb-4 flex flex-wrap gap-2">
        <OptionSelect
          label="Severity"
          value={severity}
          onChange={(v) => { setSeverity(v); setPage(1); }}
          options={[{ value: "", label: t("app.common.all") }, ...SEVERITIES.map((s) => ({ value: s, label: s }))]}
        />
        <OptionSelect
          label="Entity"
          value={targetType}
          onChange={(v) => { setTargetType(v); setPage(1); }}
          options={[
            { value: "", label: t("app.common.all") },
            { value: "User", label: "User" },
            { value: "Order", label: "Booking / Order" },
            { value: "Transaction", label: "Payment" },
            { value: "Offer", label: "Offer" },
          ]}
        />
      </div>

      {logsQuery.isError ? (
        <ErrorState error={logsQuery.error} onRetry={() => void logsQuery.refetch()} />
      ) : !logsQuery.data ? (
        <RowsSkeleton />
      ) : logs.length === 0 ? (
        <EmptyState title="No system audit logs found" />
      ) : (
        <div className="agro-table-wrap">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-left text-muted-foreground">
                <th className="p-3">Timestamp</th>
                <th className="p-3">Action</th>
                <th className="p-3">Actor</th>
                <th className="p-3">Target</th>
                <th className="p-3">Severity</th>
                <th className="p-3">IP</th>
              </tr>
            </thead>
            <tbody>
              {logs.map((log) => (
                <tr key={log._id} className="border-b last:border-0 hover:bg-muted/30 transition-colors">
                  <td className="p-3 text-xs text-muted-foreground whitespace-nowrap">{formatDateTime(log.createdAt)}</td>
                  <td className="p-3 font-mono text-xs font-medium">{log.action}</td>
                  <td className="p-3">
                    <div className="text-xs font-medium">{log.actorId?.name || "System"}</div>
                    <div className="text-[11px] text-muted-foreground">{log.actorId?.role || ""}</div>
                  </td>
                  <td className="p-3 text-xs">
                    {log.targetType ? <Badge variant="outline" className="text-[10px] mr-1">{log.targetType}</Badge> : "—"}
                    {log.targetId ? <span className="font-mono text-[11px] text-muted-foreground">{String(log.targetId).slice(-6)}</span> : null}
                  </td>
                  <td className="p-3">
                    <StatusBadge status={log.severity || "info"} />
                  </td>
                  <td className="p-3 font-mono text-xs text-muted-foreground">{log.ip || "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <PaginationBar pagination={logsQuery.data?.pagination} onPage={setPage} />
    </DashboardLayout>
  );
};

export default AdminSystemLogsPage;
