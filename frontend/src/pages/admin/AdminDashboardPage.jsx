import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  Cpu,
  FileText,
  Search,
  Stethoscope,
  Trophy,
  Users,
} from "lucide-react";
import AdminStats from "../../components/admin/AdminStats";
import {
  Badge,
  Card,
  DataTable,
  Dropdown,
  ErrorState,
  Input,
  Loader,
} from "../../components/common";
import { fetchAdminLogs, fetchAdminStats } from "../../services/adminService";
import { formatShortDate, getApiErrorMessage } from "../../utils/formatters";

const QUICK_MODULES = [
  {
    title: "Manage Users",
    description: "Search accounts, view basic account status, and activate/deactivate access.",
    to: "/admin/users",
    icon: Users,
  },
  {
    title: "Manage Conditions",
    description: "Create, review, publish/unpublish, and cite condition guides.",
    to: "/admin/conditions",
    icon: Stethoscope,
  },
  {
    title: "Manage Articles",
    description: "Author, manage sources, set review dates, and publish articles.",
    to: "/admin/articles",
    icon: FileText,
  },
  {
    title: "Manage Challenges",
    description: "Create, edit, publish/unpublish, and maintain daily wellness challenges.",
    to: "/admin/challenges",
    icon: Trophy,
  },
];

const LOG_CATEGORY_OPTIONS = [
  { label: "All Categories", value: "all" },
  { label: "AI Integration", value: "ai" },
  { label: "Authentication", value: "auth" },
  { label: "Admin Actions", value: "admin" },
  { label: "API Errors", value: "api" },
];

const LOG_LEVEL_OPTIONS = [
  { label: "All Levels", value: "all" },
  { label: "Error", value: "error" },
  { label: "Warning", value: "warn" },
  { label: "Info", value: "info" },
];

export default function AdminDashboardPage() {
  const [stats, setStats] = useState([]);
  const [aiMonitoring, setAiMonitoring] = useState(null);
  const [loadingStats, setLoadingStats] = useState(true);
  const [statsError, setStatsError] = useState("");

  // Logs state
  const [logs, setLogs] = useState([]);
  const [logsPagination, setLogsPagination] = useState({ page: 1, limit: 8, total: 0, totalPages: 1 });
  const [logsLoading, setLogsLoading] = useState(true);
  const [logCategory, setLogCategory] = useState("all");
  const [logLevel, setLogLevel] = useState("all");
  const [logQuery, setLogQuery] = useState("");

  const loadStats = useCallback(async () => {
    setLoadingStats(true);
    setStatsError("");
    try {
      const res = await fetchAdminStats();
      setStats(Array.isArray(res?.stats) ? res.stats : []);
      setAiMonitoring(res?.aiMonitoring || null);
    } catch (err) {
      setStats([]);
      setStatsError(getApiErrorMessage(err));
    } finally {
      setLoadingStats(false);
    }
  }, []);

  const loadLogs = useCallback(
    async (page = 1) => {
      setLogsLoading(true);
      try {
        const res = await fetchAdminLogs({
          page,
          limit: 8,
          category: logCategory,
          level: logLevel,
          q: logQuery.trim() || undefined,
        });
        setLogs(Array.isArray(res?.items) ? res.items : []);
        if (res?.pagination) setLogsPagination(res.pagination);
      } catch {
        setLogs([]);
      } finally {
        setLogsLoading(false);
      }
    },
    [logCategory, logLevel, logQuery]
  );

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  useEffect(() => {
    loadLogs(1);
  }, [loadLogs]);

  const logColumns = [
    {
      key: "level",
      header: "Level",
      render: (row) => (
        <Badge
          variant={
            row.level === "error" ? "danger" : row.level === "warn" ? "warning" : "primary"
          }
          size="sm"
        >
          {row.level}
        </Badge>
      ),
    },
    {
      key: "category",
      header: "Category",
      render: (row) => (
        <Badge variant="navy" size="sm">
          {row.category}
        </Badge>
      ),
    },
    { key: "action", header: "Action" },
    {
      key: "message",
      header: "Message",
      className: "max-w-md",
      render: (row) => <p className="line-clamp-2 text-xs text-[#64748B]">{row.message}</p>,
    },
    {
      key: "createdAt",
      header: "Time",
      render: (row) => (
        <span className="text-xs text-[#64748B]">{formatShortDate(row.createdAt)}</span>
      ),
    },
  ];

  return (
    <div className="space-y-8">
      {!loadingStats && statsError && (
        <ErrorState
          title="Unable to load platform statistics"
          message={statsError}
          onRetry={loadStats}
        />
      )}

      {/* Platform Statistics */}
      <section className="space-y-4">
        <h2 className="text-lg font-bold text-[#102B4E]">Platform Statistics</h2>
        {loadingStats ? (
          <Card className="p-8">
            <Loader centered label="Loading platform statistics..." />
          </Card>
        ) : (
          <AdminStats stats={stats} />
        )}
      </section>

      {/* AI Integration Error Monitoring */}
      <section className="space-y-4">
        <h2 className="text-lg font-bold text-[#102B4E]">AI Integration Monitoring</h2>
        <Card className="p-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-[#16A36A]">
                <Cpu className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <p className="text-sm font-bold text-[#102B4E]">
                  Provider: {aiMonitoring?.provider || "openai"}
                </p>
                <p className="text-xs text-[#64748B]">
                  Logged AI Integration Errors: {aiMonitoring?.aiErrorsCount ?? 0}
                </p>
              </div>
            </div>
            <Badge variant={aiMonitoring?.aiConfigured ? "success" : "warning"}>
              {aiMonitoring?.aiConfigured ? "AI Credentials Configured" : "AI Disabled / Unconfigured"}
            </Badge>
          </div>

          {aiMonitoring?.recentAiErrors?.length > 0 ? (
            <ul className="mt-4 space-y-2.5">
              {aiMonitoring.recentAiErrors.map((err) => (
                <li
                  key={err.id || err._id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-rose-200/70 bg-rose-50/40 px-4 py-2.5 text-xs"
                >
                  <div className="flex items-center gap-2 text-rose-950">
                    <AlertTriangle className="h-4 w-4 shrink-0 text-rose-600" />
                    <span className="font-semibold">{err.action}:</span>
                    <span>{err.message}</span>
                  </div>
                  <span className="text-[#64748B]">
                    HTTP {err.statusCode || 500} &bull; {formatShortDate(err.createdAt)}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-4 text-xs text-[#64748B]">
              No recent AI integration errors recorded in MongoDB.
            </p>
          )}
        </Card>
      </section>

      {/* Quick Management Links */}
      <section className="space-y-4">
        <h2 className="text-lg font-bold text-[#102B4E]">Content &amp; User Management</h2>
        <div className="grid gap-5 sm:grid-cols-2">
          {QUICK_MODULES.map((mod) => {
            const Icon = mod.icon;
            return (
              <Link key={mod.to} to={mod.to} className="group block">
                <Card hoverable className="flex h-full items-start justify-between gap-4 p-6">
                  <div className="flex items-start gap-4">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#102B4E]/10 text-[#102B4E] group-hover:bg-[#16A36A] group-hover:text-white">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-[#102B4E]">{mod.title}</h3>
                      <p className="mt-1 text-sm text-[#64748B]">{mod.description}</p>
                    </div>
                  </div>
                  <ArrowRight className="mt-1 h-4 w-4 shrink-0 text-[#64748B] group-hover:text-[#16A36A]" />
                </Card>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Application Activity Logs */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <Activity className="h-5 w-5 text-[#16A36A]" aria-hidden="true" />
          <h2 className="text-lg font-bold text-[#102B4E]">Application Activity Logs</h2>
        </div>

        <Card className="p-4">
          <div className="grid gap-4 sm:grid-cols-4">
            <div className="sm:col-span-2">
              <Input
                label="Search logs"
                placeholder="Search action or message..."
                leftIcon={Search}
                value={logQuery}
                onChange={(e) => setLogQuery(e.target.value)}
              />
            </div>
            <Dropdown
              label="Category"
              options={LOG_CATEGORY_OPTIONS}
              value={logCategory}
              onChange={(val) => setLogCategory(val)}
            />
            <Dropdown
              label="Level"
              options={LOG_LEVEL_OPTIONS}
              value={logLevel}
              onChange={(val) => setLogLevel(val)}
            />
          </div>
        </Card>

        <DataTable
          columns={logColumns}
          data={logs}
          loading={logsLoading}
          pagination={logsPagination}
          onPageChange={(p) => loadLogs(p)}
          emptyTitle="No activity logs recorded yet"
          emptyDescription="Authentication events, admin updates, and AI error events appear here."
        />
      </section>
    </div>
  );
}
