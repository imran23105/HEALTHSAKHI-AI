/**
 * Responsive page container providing consistent horizontal bounds and vertical padding.
 */
export default function PageContainer({
  children,
  className = "",
  size = "default",
  as: Component = "div",
}) {
  const maxWidths = {
    narrow: "max-w-4xl",
    default: "max-w-7xl",
    wide: "max-w-[1400px]",
  };

  return (
    <Component
      className={`mx-auto w-full px-4 sm:px-6 lg:px-8 ${maxWidths[size] || maxWidths.default} ${className}`}
    >
      {children}
    </Component>
  );
}
