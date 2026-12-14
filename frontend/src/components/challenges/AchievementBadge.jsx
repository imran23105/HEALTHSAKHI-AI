import { Award } from "lucide-react";
import { Card } from "../common";

/**
 * Displays a habit milestone badge with earned or locked state.
 */
export default function AchievementBadge({ title, criteria, earned = false }) {
  return (
    <Card
      variant={earned ? "tinted" : "default"}
      className={`flex items-center gap-3.5 p-4 ${earned ? "" : "opacity-75"}`}
    >
      <div
        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
          earned
            ? "bg-[#16A36A] text-white"
            : "bg-slate-100 text-[#64748B]"
        }`}
      >
        <Award className="h-5 w-5" aria-hidden="true" />
      </div>
      <div className="min-w-0">
        <p className="truncate text-sm font-bold text-[#102B4E]">{title}</p>
        <p className="mt-0.5 text-xs text-[#64748B]">{criteria}</p>
      </div>
    </Card>
  );
}
