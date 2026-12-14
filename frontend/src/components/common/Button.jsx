import { Link } from "react-router-dom";
import { Loader2 } from "lucide-react";

const VARIANT_CLASSES = {
  primary:
    "bg-[#16A36A] text-white shadow-sm hover:bg-[#0C6849] focus-visible:ring-[#16A36A] border border-transparent",
  secondary:
    "bg-emerald-50 text-[#0C6849] hover:bg-emerald-100 focus-visible:ring-[#16A36A] border border-emerald-200",
  navy:
    "bg-[#102B4E] text-white shadow-sm hover:bg-[#0c213d] focus-visible:ring-[#102B4E] border border-transparent",
  outline:
    "bg-white text-[#102B4E] border border-slate-200 shadow-xs hover:border-[#16A36A]/40 hover:bg-[#F7FAF8] focus-visible:ring-[#16A36A]",
  ghost:
    "bg-transparent text-[#1F2937] hover:bg-slate-100 focus-visible:ring-slate-400 border border-transparent",
  danger:
    "bg-rose-600 text-white shadow-sm hover:bg-rose-700 focus-visible:ring-rose-600 border border-transparent",
};

const SIZE_CLASSES = {
  sm: "h-9 px-3.5 text-sm gap-1.5 rounded-lg",
  md: "h-11 px-5 text-sm gap-2 rounded-xl",
  lg: "h-12 px-6 text-base gap-2.5 rounded-xl",
};

/**
 * Reusable accessible button supporting native button, React Router Link, and anchor modes.
 */
export default function Button({
  children,
  variant = "primary",
  size = "md",
  type = "button",
  loading = false,
  disabled = false,
  fullWidth = false,
  leftIcon: LeftIcon,
  rightIcon: RightIcon,
  to,
  href,
  className = "",
  ...props
}) {
  const isDisabled = disabled || loading;

  const classes = [
    "inline-flex items-center justify-center font-semibold transition-all duration-200 cursor-pointer select-none",
    "focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2",
    "disabled:opacity-60 disabled:pointer-events-none",
    VARIANT_CLASSES[variant] || VARIANT_CLASSES.primary,
    SIZE_CLASSES[size] || SIZE_CLASSES.md,
    fullWidth ? "w-full" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  const content = (
    <>
      {loading ? (
        <Loader2 className="h-4 w-4 animate-spin shrink-0" aria-hidden="true" />
      ) : (
        LeftIcon && <LeftIcon className="h-4 w-4 shrink-0" aria-hidden="true" />
      )}
      <span>{children}</span>
      {!loading && RightIcon && <RightIcon className="h-4 w-4 shrink-0" aria-hidden="true" />}
    </>
  );

  if (to) {
    return (
      <Link to={to} className={classes} {...props}>
        {content}
      </Link>
    );
  }

  if (href) {
    return (
      <a href={href} className={classes} {...props}>
        {content}
      </a>
    );
  }

  return (
    <button type={type} disabled={isDisabled} className={classes} {...props}>
      {content}
    </button>
  );
}
