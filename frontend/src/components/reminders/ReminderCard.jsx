import {
  BellRing,
  Calendar,
  CalendarPlus,
  CheckCircle2,
  Circle,
  Clock,
  Edit2,
  Trash2,
} from "lucide-react";
import { Badge, Card } from "../common";
import { getReminderIcsUrl } from "../../services/reminderService";
import { formatShortDate } from "../../utils/formatters";

const TYPE_LABELS = {
  medication: "Medication",
  exercise: "Exercise",
  water: "Water",
  sleep: "Sleep",
  doctor_appointment: "Doctor Appointment",
  general_wellness: "General Wellness",
  hydration: "Water",
  movement: "Exercise",
};

/**
 * Displays a health or habit reminder card with complete, edit, calendar export, and delete actions.
 */
export default function ReminderCard({
  id,
  _id,
  title,
  type = "general_wellness",
  instructions,
  date,
  time,
  repeatFrequency = "daily",
  completed = false,
  completedAt,
  onToggle,
  onEdit,
  onDelete,
}) {
  const reminderId = id || _id;
  const typeLabel = TYPE_LABELS[type] || type;

  return (
    <Card className="p-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-3">
          <button
            type="button"
            onClick={() => onToggle?.(reminderId, !completed)}
            aria-label={completed ? `Mark ${title} active` : `Mark ${title} completed`}
            className="mt-0.5 text-[#16A36A] transition-colors hover:text-[#0C6849]"
          >
            {completed ? (
              <CheckCircle2 className="h-5 w-5" />
            ) : (
              <Circle className="h-5 w-5 text-slate-400" />
            )}
          </button>

          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <p
                className={`text-sm font-semibold ${
                  completed ? "text-[#64748B] line-through" : "text-[#102B4E]"
                }`}
              >
                {title}
              </p>
              <Badge variant={type === "medication" ? "navy" : "outline"} size="sm">
                {typeLabel}
              </Badge>
            </div>

            {instructions && (
              <p className="text-xs leading-relaxed text-[#64748B]">{instructions}</p>
            )}

            {type === "medication" && (
              <p className="text-[11px] font-medium text-[#0C6849]">
                Follow user- or prescriber-provided instructions only.
              </p>
            )}

            <div className="flex flex-wrap items-center gap-3 text-xs text-[#64748B]">
              {date && (
                <span className="inline-flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5 text-[#102B4E]" aria-hidden="true" />
                  {formatShortDate(date)}
                </span>
              )}
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3.5 w-3.5 text-[#16A36A]" aria-hidden="true" />
                {time}
              </span>
              <span className="inline-flex items-center gap-1 capitalize">
                <BellRing className="h-3.5 w-3.5 text-[#102B4E]" aria-hidden="true" />
                {repeatFrequency}
              </span>
              {completed && completedAt && (
                <span className="text-emerald-700">
                  Completed {formatShortDate(completedAt)}
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1 self-end sm:self-start">
          <a
            href={getReminderIcsUrl(reminderId)}
            title="Download .ics calendar reminder for offline device alerts"
            aria-label={`Export ${title} to calendar`}
            className="rounded-lg p-1.5 text-[#64748B] transition-colors hover:bg-emerald-50 hover:text-[#0C6849]"
          >
            <CalendarPlus className="h-4 w-4" />
          </a>
          {onEdit && (
            <button
              type="button"
              onClick={() => onEdit(reminderId)}
              aria-label={`Edit reminder ${title}`}
              className="rounded-lg p-1.5 text-[#64748B] transition-colors hover:bg-slate-100 hover:text-[#102B4E]"
            >
              <Edit2 className="h-4 w-4" />
            </button>
          )}
          {onDelete && (
            <button
              type="button"
              onClick={() => onDelete(reminderId)}
              aria-label={`Delete reminder ${title}`}
              className="rounded-lg p-1.5 text-[#64748B] transition-colors hover:bg-rose-50 hover:text-rose-600"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>
    </Card>
  );
}
