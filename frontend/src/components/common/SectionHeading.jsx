import Badge from "./Badge";

/**
 * Standardized section heading with optional eyebrow badge, description, and action slot.
 */
export default function SectionHeading({
  eyebrow,
  eyebrowIcon,
  title,
  description,
  align = "center",
  action,
  className = "",
}) {
  const isCentered = align === "center";

  return (
    <div
      className={`flex flex-col gap-4 ${
        isCentered
          ? "mx-auto max-w-2xl items-center text-center"
          : "md:flex-row md:items-end md:justify-between"
      } ${className}`}
    >
      <div className={isCentered ? "space-y-3" : "max-w-2xl space-y-3"}>
        {eyebrow && (
          <div>
            <Badge variant="primary" icon={eyebrowIcon}>
              {eyebrow}
            </Badge>
          </div>
        )}
        <h2 className="text-2xl font-bold tracking-tight text-[#102B4E] sm:text-3xl lg:text-[2.125rem] lg:leading-tight">
          {title}
        </h2>
        {description && (
          <p className="text-base leading-relaxed text-[#64748B] sm:text-[1.0625rem]">
            {description}
          </p>
        )}
      </div>
      {action && !isCentered && <div className="shrink-0">{action}</div>}
    </div>
  );
}
