const VARIANT_CLASSES = {
  primary: "bg-emerald-50 text-[#0C6849] border-emerald-200",
  darkGreen: "bg-[#0C6849] text-white border-[#0C6849]",
  navy: "bg-[#102B4E]/10 text-[#102B4E] border-[#102B4E]/20",
  neutral: "bg-slate-100 text-[#1F2937] border-slate-200",
  success: "bg-emerald-50 text-emerald-800 border-emerald-200",
  warning: "bg-amber-50 text-amber-800 border-amber-200",
  danger: "bg-rose-50 text-rose-800 border-rose-200",
  outline: "bg-white text-[#64748B] border-slate-200",
};

const SIZE_CLASSES = {
  sm: "px-2.5 py-0.5 text-xs gap-1",
  md: "px-3 py-1 text-xs font-semibold gap-1.5",
};

/**
 * Reusable status and category badge component.
 */
export default function Badge({
  children,
  variant = "primary",
  size = "md",
  icon: Icon,
  dot = false,
  className = "",
}) {
  return (
    <span
      className={`inline-flex items-center rounded-full border font-medium leading-none whitespace-nowrap ${
        VARIANT_CLASSES[variant] || VARIANT_CLASSES.primary
      } ${SIZE_CLASSES[size] || SIZE_CLASSES.md} ${className}`}
    >
      {dot && (
        <span
          className="h-1.5 w-1.5 rounded-full bg-current opacity-80"
          aria-hidden="true"
        />
      )}
      {Icon && <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />}
      <span>{children}</span>
    </span>
  );
}
