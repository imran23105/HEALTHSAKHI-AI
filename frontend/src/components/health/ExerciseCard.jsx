import { Calendar, CheckCircle2, Circle, Clock, Dumbbell, Trash2 } from "lucide-react";
import { Badge, Button, Card } from "../common";

/**
 * Displays an exercise routine card with difficulty, progress bar, and completion toggle.
 */
export default function ExerciseCard({
  id,
  title,
  category,
  difficulty = "Beginner",
  duration,
  intensity,
  schedule,
  notes,
  targetSessionsPerWeek = 3,
  completedDates = [],
  onToggleComplete,
  onDelete,
}) {
  const todayIso = new Date().toISOString().slice(0, 10);
  const completedToday = completedDates.includes(todayIso);
  const completedCount = completedDates.length;
  const pct =
    targetSessionsPerWeek > 0
      ? Math.min(100, Math.round((completedCount / targetSessionsPerWeek) * 100))
      : 0;

  return (
    <Card hoverable className="flex h-full flex-col justify-between p-5">
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <Badge variant="primary" size="sm">
              {category}
            </Badge>
            <Badge variant="outline" size="sm">
              {difficulty}
            </Badge>
          </div>
          {onDelete ? (
            <button
              type="button"
              onClick={() => onDelete(id)}
              aria-label={`Delete routine ${title}`}
              className="rounded-lg p-1 text-[#64748B] hover:bg-rose-50 hover:text-rose-600"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          ) : (
            <Dumbbell className="h-4.5 w-4.5 text-[#102B4E]" aria-hidden="true" />
          )}
        </div>

        <h3 className="mt-4 text-base font-bold text-[#102B4E]">{title}</h3>
        {notes && <p className="mt-1.5 text-xs leading-relaxed text-[#64748B]">{notes}</p>}

        {/* Progress tracker */}
        {onToggleComplete && (
          <div className="mt-4 space-y-1.5">
            <div className="flex items-center justify-between text-xs font-medium">
              <span className="text-[#64748B]">Sessions Logged</span>
              <span className="text-[#102B4E]">
                {completedCount} / {targetSessionsPerWeek} target ({pct}%)
              </span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-[#16A36A] transition-all duration-300"
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>
        )}
      </div>

      <div className="mt-4 space-y-3 border-t border-slate-100 pt-3">
        <div className="flex flex-wrap items-center gap-3 text-xs text-[#64748B]">
          <span className="inline-flex items-center gap-1">
            <Clock className="h-3.5 w-3.5 text-[#16A36A]" aria-hidden="true" />
            {duration}
          </span>
          {schedule && (
            <span className="inline-flex items-center gap-1">
              <Calendar className="h-3.5 w-3.5 text-[#102B4E]" aria-hidden="true" />
              {schedule}
            </span>
          )}
          {intensity && (
            <Badge variant="outline" size="sm">
              {intensity}
            </Badge>
          )}
        </div>

        {onToggleComplete && (
          <Button
            variant={completedToday ? "primary" : "secondary"}
            size="sm"
            fullWidth
            leftIcon={completedToday ? CheckCircle2 : Circle}
            onClick={() => onToggleComplete(id, todayIso)}
          >
            {completedToday ? "Completed Today" : "Mark Done Today"}
          </Button>
        )}
      </div>
    </Card>
  );
}
