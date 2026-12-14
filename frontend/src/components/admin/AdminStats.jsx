import { Activity, FileText, Stethoscope, Users } from "lucide-react";
import { Card } from "../common";

const DEFAULT_ADMIN_STATS = [
  { label: "Registered Users", value: "0", note: "Total user accounts", icon: Users },
  { label: "Active Users", value: "0", note: "Active accounts", icon: Activity },
  { label: "Condition Guides", value: "0", note: "In database", icon: Stethoscope },
  { label: "Articles & Challenges", value: "0 / 0", note: "Published items", icon: FileText },
];

const ICONS = [Users, Activity, Stethoscope, FileText];

/**
 * Displays live MongoDB summary statistics cards in the Admin Console.
 */
export default function AdminStats({ stats = [] }) {
  const items =
    stats && stats.length > 0
      ? stats.map((item, idx) => ({
          ...item,
          icon: item.icon || ICONS[idx % ICONS.length],
        }))
      : DEFAULT_ADMIN_STATS;

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {items.map((stat) => {
        const Icon = stat.icon;
        return (
          <Card key={stat.label} className="p-5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#102B4E]/10 text-[#102B4E]">
              <Icon className="h-5 w-5" aria-hidden="true" />
            </div>
            <p className="mt-4 text-2xl font-extrabold text-[#102B4E]">{stat.value}</p>
            <p className="mt-0.5 text-sm font-semibold text-[#1F2937]">{stat.label}</p>
            <p className="mt-1 text-xs text-[#64748B]">{stat.note}</p>
          </Card>
        );
      })}
    </div>
  );
}
