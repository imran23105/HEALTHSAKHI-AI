import { CheckCircle2, Flame, Play, Trophy } from "lucide-react";
import { Badge, Button, Card } from "../common";

/**
 * Displays a daily health challenge card with start, progress percentage, streak count, and check-in.
 */
export default function ChallengeCard({
  id,
  _id,
  title,
  category,
  difficulty,
  progress = 0,
  target = 7,
  duration = 7,
  progressPercentage,
  currentStreak = 0,
  longestStreak = 0,
  status = "not_joined",
  description,
  onStart,
  onLogProgress,
}) {
  const challengeId = id || _id;
  const totalDays = target || duration || 7;
  const pct =
    typeof progressPercentage === "number"
      ? progressPercentage
      : totalDays > 0
      ? Math.min(100, Math.round((progress / totalDays) * 100))
      : 0;

  const isCompleted = status === "completed";
  const isJoined = status === "active" || isCompleted;

  return (
    <Card hoverable className="flex h-full flex-col justify-between p-5">
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <Badge variant="primary" size="sm">
              {category}
            </Badge>
            {difficulty && (
              <Badge variant="outline" size="sm" className="capitalize">
                {difficulty}
              </Badge>
            )}
          </div>
          {isCompleted ? (
            <Badge variant="success" size="sm" icon={Trophy}>
              Completed
            </Badge>
          ) : (
            <Trophy className="h-4.5 w-4.5 text-[#16A36A]" aria-hidden="true" />
          )}
        </div>

        <h3 className="mt-4 text-base font-bold text-[#102B4E]">{title}</h3>
        <p className="mt-1.5 text-xs leading-relaxed text-[#64748B]">{description}</p>

        {/* Progress percentage bar */}
        <div className="mt-4 space-y-1.5">
          <div className="flex items-center justify-between text-xs font-medium">
            <span className="text-[#64748B]">Progress</span>
            <span className="text-[#102B4E]">
              {progress} / {totalDays} days ({pct}%)
            </span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-[#16A36A] transition-all duration-300"
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>

        {/* Streaks */}
        {isJoined && (
          <div className="mt-3 flex items-center justify-between rounded-xl bg-[#F7FAF8] px-3 py-2 text-xs">
            <span className="inline-flex items-center gap-1 font-semibold text-[#0C6849]">
              <Flame className="h-3.5 w-3.5 text-amber-500" aria-hidden="true" />
              Current Streak: {currentStreak}d
            </span>
            <span className="text-[#64748B]">Best: {longestStreak}d</span>
          </div>
        )}
      </div>

      <div className="mt-5 border-t border-slate-100 pt-4">
        {!isJoined && onStart && (
          <Button
            variant="primary"
            size="sm"
            fullWidth
            leftIcon={Play}
            onClick={() => onStart(challengeId)}
          >
            Start Challenge
          </Button>
        )}

        {status === "active" && onLogProgress && (
          <Button
            variant="secondary"
            size="sm"
            fullWidth
            leftIcon={CheckCircle2}
            onClick={() => onLogProgress(challengeId)}
          >
            Mark Today Complete
          </Button>
        )}

        {isCompleted && (
          <div className="rounded-xl bg-emerald-50 py-2 text-center text-xs font-semibold text-[#0C6849]">
            Challenge Completed
          </div>
        )}
      </div>
    </Card>
  );
}
