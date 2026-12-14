const VARIANT_CLASSES = {
  default: "bg-white border border-slate-200/90 shadow-xs",
  elevated: "bg-white border border-slate-200/80 shadow-md shadow-slate-900/[0.04]",
  tinted: "bg-[#F7FAF8] border border-emerald-200/70",
  navy: "bg-[#102B4E] text-white border border-[#102B4E]",
};

/**
 * Reusable surface card container with optional hover transition.
 */
export function Card({
  children,
  variant = "default",
  hoverable = false,
  padding = "md",
  className = "",
  ...props
}) {
  const paddingClasses = {
    none: "",
    sm: "p-4",
    md: "p-6",
    lg: "p-8",
  };

  return (
    <div
      className={`rounded-2xl transition-all duration-200 ${
        VARIANT_CLASSES[variant] || VARIANT_CLASSES.default
      } ${paddingClasses[padding] ?? paddingClasses.md} ${
        hoverable
          ? "hover:-translate-y-0.5 hover:border-[#16A36A]/35 hover:shadow-lg hover:shadow-[#102B4E]/[0.06]"
          : ""
      } ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}

export function CardHeader({ children, className = "" }) {
  return <div className={`space-y-1.5 ${className}`}>{children}</div>;
}

export function CardTitle({ children, className = "", as: Component = "h3" }) {
  return (
    <Component className={`text-lg font-semibold text-[#102B4E] ${className}`}>
      {children}
    </Component>
  );
}

export function CardDescription({ children, className = "" }) {
  return <p className={`text-sm leading-relaxed text-[#64748B] ${className}`}>{children}</p>;
}

export function CardContent({ children, className = "" }) {
  return <div className={`mt-4 ${className}`}>{children}</div>;
}

export function CardFooter({ children, className = "" }) {
  return (
    <div className={`mt-5 flex items-center justify-between gap-3 border-t border-slate-100 pt-4 ${className}`}>
      {children}
    </div>
  );
}

export default Card;
