import { Activity, BellRing, FlaskConical, ShieldCheck, Trophy } from "lucide-react";
import { Badge, Card } from "../common";

const DEFAULT_EMPTY_METRICS = [
  { label: "Fact Checks", value: "0", subtitle: "No live checks yet", icon: ShieldCheck },
  { label: "Products Reviewed", value: "0", subtitle: "No labels scanned yet", icon: FlaskConical },
  { label: "Active Reminders", value: "0", subtitle: "No schedules saved", icon: BellRing },
  { label: "Challenge Progress", value: "0", subtitle: "Join a challenge", icon: Trophy },
];

const ICON_MAP = [ShieldCheck, FlaskConical, BellRing, Trophy];

/**
 * Displays user overview metrics cleanly with empty-state defaults and optional demo badge.
 */
export default function HealthOverview({ metrics = [], isDemo = false }) {
  const items =
    metrics && metrics.length > 0
      ? metrics.map((m, idx) => ({
          ...m,
          icon: m.icon || ICON_MAP[idx % ICON_MAP.length] || Activity,
        }))
      : DEFAULT_EMPTY_METRICS;

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {items.map((item) => {
        const Icon = item.icon;
        return (
          <Card key={item.label} className="p-5">
            <div className="flex items-start justify-between gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-[#16A36A]">
                <Icon className="h-5 w-5" aria-hidden="true" />
              </div>
              {isDemo && (
                <Badge variant="warning" size="sm">
                  Demo
                </Badge>
              )}
            </div>
            <p className="mt-4 text-2xl font-extrabold text-[#102B4E]">{item.value}</p>
            <p className="mt-0.5 text-sm font-semibold text-[#1F2937]">{item.label}</p>
            <p className="mt-1 text-xs text-[#64748B]">{item.subtitle}</p>
          </Card>
        );
      })}
    </div>
  );
}
