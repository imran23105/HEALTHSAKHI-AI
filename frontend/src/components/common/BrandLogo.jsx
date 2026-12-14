import { Link } from "react-router-dom";

/**
 * Brand logo mark and wordmark for Arogya Guard.
 */
export default function BrandLogo({
  to = "/",
  variant = "dark",
  showTagline = false,
  className = "",
}) {
  const isLight = variant === "light";

  const content = (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <span
        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl shadow-sm ${
          isLight
            ? "bg-white/10 ring-1 ring-white/20"
            : "bg-gradient-to-br from-[#16A36A] to-[#0C6849]"
        }`}
        aria-hidden="true"
      >
        <svg
          width="22"
          height="22"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M12 21C12 21 4.5 16.2 4.5 9.8C4.5 6.8 6.8 4.5 9.7 4.5C11.1 4.5 12.2 5.1 12 5.4C11.8 5.1 12.9 4.5 14.3 4.5C17.2 4.5 19.5 6.8 19.5 9.8C19.5 16.2 12 21 12 21Z"
            stroke="white"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M7.5 12H10L11.4 9.2L13 14.4L14.3 12H16.5"
            stroke="white"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
      <span className="flex flex-col leading-tight">
        <span
          className={`text-lg font-bold tracking-tight ${
            isLight ? "text-white" : "text-[#102B4E]"
          }`}
        >
          Arogya <span className={isLight ? "text-emerald-300" : "text-[#16A36A]"}>Guard</span>
        </span>
        {showTagline && (
          <span
            className={`text-[11px] font-medium ${
              isLight ? "text-slate-300" : "text-[#64748B]"
            }`}
          >
            Verify. Understand. Live Better.
          </span>
        )}
      </span>
    </span>
  );

  if (!to) return content;

  return (
    <Link
      to={to}
      className="inline-flex items-center rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-[#16A36A] focus-visible:ring-offset-2"
      aria-label="Arogya Guard Home"
    >
      {content}
    </Link>
  );
}
