import { AlertCircle, Inbox, Info, RefreshCw } from "lucide-react";
import Button from "./Button";
import Card from "./Card";

/**
 * Reusable empty-state placeholder for lists and data views.
 */
export function EmptyState({
  icon: Icon = Inbox,
  title = "No items found",
  description = "There is nothing to display here yet.",
  action,
  className = "",
}) {
  return (
    <Card variant="tinted" className={`p-8 text-center ${className}`}>
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-[#0C6849] shadow-xs ring-1 ring-emerald-200/80">
        <Icon className="h-6 w-6" aria-hidden="true" />
      </div>
      <h3 className="mt-4 text-base font-bold text-[#102B4E]">{title}</h3>
      <p className="mx-auto mt-1.5 max-w-md text-sm text-[#64748B]">{description}</p>
      {action && <div className="mt-5 flex justify-center gap-3">{action}</div>}
    </Card>
  );
}

/**
 * Reusable API/network error state with optional retry and demo preview actions.
 */
export function ErrorState({
  title = "Unable to load live data",
  message,
  onRetry,
  secondaryAction,
  className = "",
}) {
  return (
    <div
      role="alert"
      className={`rounded-2xl border border-rose-200 bg-rose-50/70 p-5 text-sm text-rose-900 ${className}`}
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" aria-hidden="true" />
          <div>
            <p className="font-semibold text-rose-950">{title}</p>
            {message && <p className="mt-0.5 text-rose-800">{message}</p>}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {onRetry && (
            <Button variant="outline" size="sm" leftIcon={RefreshCw} onClick={onRetry}>
              Retry
            </Button>
          )}
          {secondaryAction}
        </div>
      </div>
    </div>
  );
}

/**
 * Explicit banner indicating when clearly labelled Demo Preview content is shown.
 */
export function DemoBanner({ message, action, className = "" }) {
  return (
    <div
      className={`flex flex-col gap-3 rounded-2xl border border-amber-200 bg-amber-50/80 px-4 py-3 text-xs text-amber-950 sm:flex-row sm:items-center sm:justify-between ${className}`}
    >
      <div className="flex items-start gap-2.5 sm:items-center">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-700 sm:mt-0" aria-hidden="true" />
        <p>
          <strong className="font-semibold">Demo Preview Content:</strong>{" "}
          {message ||
            "Showing clearly labelled sample data for UI preview only. Live backend records are not loaded."}
        </p>
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
