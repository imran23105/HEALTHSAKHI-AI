import { Loader2 } from "lucide-react";

const SIZE_CLASSES = {
  sm: "h-4 w-4",
  md: "h-6 w-6",
  lg: "h-9 w-9",
};

/**
 * Accessible loading spinner with optional status label.
 */
export function Loader({ size = "md", label, centered = false, className = "" }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={`inline-flex items-center gap-2.5 text-[#0C6849] ${
        centered ? "w-full justify-center py-8" : ""
      } ${className}`}
    >
      <Loader2
        className={`animate-spin text-[#16A36A] ${SIZE_CLASSES[size] || SIZE_CLASSES.md}`}
        aria-hidden="true"
      />
      {label ? (
        <span className="text-sm font-medium text-[#64748B]">{label}</span>
      ) : (
        <span className="sr-only">Loading</span>
      )}
    </div>
  );
}

/**
 * Subtle content skeleton placeholder block.
 */
export function Skeleton({ className = "h-4 w-full" }) {
  return (
    <div
      aria-hidden="true"
      className={`animate-pulse rounded-lg bg-slate-200/75 ${className}`}
    />
  );
}

export default Loader;
