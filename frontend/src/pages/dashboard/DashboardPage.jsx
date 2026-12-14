import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, BellRing, History, Trophy } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  Badge,
  Button,
  Card,
  EmptyState,
  ErrorState,
  Loader,
} from "../../components/common";
import HealthOverview from "../../components/dashboard/HealthOverview";
import QuickActions from "../../components/dashboard/QuickActions";
import useAuth from "../../hooks/useAuth";
import { fetchDashboardSummary } from "../../services/healthService";
import { formatShortDate, getApiErrorMessage } from "../../utils/formatters";

export default function DashboardPage() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await fetchDashboardSummary();
      setData(response);
    } catch (err) {
      setData(null);
      setError(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const weeklyChart = data?.weeklyActivity || [];
  const recentActivity = data?.recentActivity || [];
  const reminders = data?.reminders || [];
  const challenges = data?.challenges || [];

  return (
    <div className="space-y-8">
      <Card variant="tinted" className="p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold text-[#102B4E]">
              Welcome{user?.name ? `, ${user.name}` : ""}
            </h2>
            <p className="mt-1 text-sm text-[#64748B]">
              Signed in as {user?.email || "Authenticated Member"} &bull; Manage your fact-checks,
              product reviews, and daily wellness habits.
            </p>
          </div>
          <Button to="/dashboard/profile" variant="outline" size="sm">
            Health Profile
          </Button>
        </div>
      </Card>

      {!loading && error && (
        <ErrorState
          title="Unable to load dashboard summary"
          message={error}
          onRetry={loadDashboard}
        />
      )}

      <section className="space-y-4">
        <h2 className="text-lg font-bold text-[#102B4E]">Quick Actions</h2>
        <QuickActions />
      </section>

      <section className="space-y-4">
        <h2 className="text-lg font-bold text-[#102B4E]">Health Overview</h2>
        {loading ? (
          <Card className="p-8">
            <Loader centered label="Loading overview..." />
          </Card>
        ) : (
          <HealthOverview metrics={data?.overviewMetrics || []} />
        )}
      </section>

      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="p-6 lg:col-span-7">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-[#102B4E]">Weekly Activity Chart</h2>
              <p className="text-xs text-[#64748B]">
                Verifications and daily habit check-ins across the past 7 days
              </p>
            </div>
          </div>

          <div className="mt-6 h-64 w-full">
            {weeklyChart.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={weeklyChart} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis dataKey="day" tick={{ fontSize: 12, fill: "#64748B" }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: "#64748B" }} />
                  <Tooltip />
                  <Bar dataKey="checks" name="Checks" fill="#16A36A" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="habits" name="Habits" fill="#102B4E" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <EmptyState
                title="No weekly activity yet"
                description="Run a health fact check or log daily habits to populate your weekly chart."
                className="h-full"
              />
            )}
          </div>
        </Card>

        <Card className="p-6 lg:col-span-5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <History className="h-4.5 w-4.5 text-[#16A36A]" aria-hidden="true" />
              <h2 className="text-base font-bold text-[#102B4E]">Recent Activity</h2>
            </div>
            <Link
              to="/dashboard/history"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#0C6849] hover:text-[#16A36A]"
            >
              <span>History</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-4 space-y-3">
            {recentActivity.length === 0 ? (
              <EmptyState
                title="No recent analyses"
                description="Your recent fact-checks and product scans will appear here."
              />
            ) : (
              recentActivity.map((item) => (
                <div
                  key={item.id}
                  className="rounded-xl border border-slate-200 bg-[#F7FAF8] p-3.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <Badge variant="outline" size="sm">
                      {item.type}
                    </Badge>
                    <span className="text-xs text-[#64748B]">
                      {item.date === "Demo Preview" ? item.date : formatShortDate(item.date)}
                    </span>
                  </div>
                  <p className="mt-2 text-sm font-semibold text-[#102B4E]">{item.title}</p>
                  <p className="mt-1 text-xs font-medium text-[#0C6849]">{item.status}</p>
                </div>
              ))
            )}
          </div>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <BellRing className="h-4.5 w-4.5 text-[#16A36A]" aria-hidden="true" />
              <h2 className="text-base font-bold text-[#102B4E]">Upcoming Reminders</h2>
            </div>
            <Button to="/dashboard/reminders" variant="ghost" size="sm" rightIcon={ArrowRight}>
              Manage
            </Button>
          </div>

          <div className="mt-4 space-y-3">
            {reminders.length === 0 ? (
              <EmptyState
                title="No reminders scheduled"
                description="Set daily hydration, movement, or sleep reminders."
                action={
                  <Button to="/dashboard/reminders" variant="secondary" size="sm">
                    Create Reminder
                  </Button>
                }
              />
            ) : (
              reminders.map((rem) => (
                <div
                  key={rem.id}
                  className="flex items-center justify-between rounded-xl border border-slate-200 p-3.5"
                >
                  <div>
                    <p className="text-sm font-semibold text-[#102B4E]">{rem.title}</p>
                    <p className="text-xs text-[#64748B]">
                      {rem.time} &bull; {rem.repeatFrequency || rem.frequency}
                    </p>
                  </div>
                  <Badge variant={rem.completed ? "success" : "outline"} size="sm">
                    {rem.completed ? "Done" : "Pending"}
                  </Badge>
                </div>
              ))
            )}
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Trophy className="h-4.5 w-4.5 text-[#16A36A]" aria-hidden="true" />
              <h2 className="text-base font-bold text-[#102B4E]">Daily Challenges</h2>
            </div>
            <Button to="/dashboard/challenges" variant="ghost" size="sm" rightIcon={ArrowRight}>
              Explore
            </Button>
          </div>

          <div className="mt-4 space-y-3">
            {challenges.length === 0 ? (
              <EmptyState
                title="No active challenges"
                description="Join a manageable habit challenge to build steady daily consistency."
                action={
                  <Button to="/dashboard/challenges" variant="secondary" size="sm">
                    Browse Challenges
                  </Button>
                }
              />
            ) : (
              challenges.slice(0, 2).map((ch) => (
                <div key={ch.id} className="rounded-xl border border-slate-200 p-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-semibold text-[#102B4E]">{ch.title}</p>
                    <Badge variant="primary" size="sm">
                      {ch.progress}/{ch.target} days
                    </Badge>
                  </div>
                  <p className="mt-1 text-xs text-[#64748B]">{ch.description}</p>
                </div>
              ))
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
