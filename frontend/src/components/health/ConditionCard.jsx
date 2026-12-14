import { Link } from "react-router-dom";
import { ArrowRight, CheckCircle2, FileEdit, Stethoscope } from "lucide-react";
import { Badge, Card } from "../common";

/**
 * Displays an educational health condition card with review status and link to full details.
 */
export default function ConditionCard({
  id,
  slug,
  category,
  title,
  summary,
  description,
  reviewStatus = "draft",
  toBase = "/dashboard/conditions",
}) {
  const routeKey = slug || id;
  const isApproved = reviewStatus === "approved";

  return (
    <Card hoverable className="flex h-full flex-col justify-between">
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Badge variant="navy" size="sm">
            {category || "General Wellness"}
          </Badge>
          <Badge
            variant={isApproved ? "success" : "warning"}
            size="sm"
            icon={isApproved ? CheckCircle2 : FileEdit}
          >
            {isApproved ? "Reviewed" : "Unreviewed Draft"}
          </Badge>
        </div>

        <div className="mt-4 flex items-start gap-2.5">
          <Stethoscope className="mt-0.5 h-5 w-5 shrink-0 text-[#16A36A]" aria-hidden="true" />
          <h3 className="text-base font-bold text-[#102B4E]">{title}</h3>
        </div>
        <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-[#64748B]">
          {summary || description}
        </p>
      </div>

      <div className="mt-5 border-t border-slate-100 pt-3">
        <Link
          to={`${toBase}/${routeKey}`}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0C6849] hover:text-[#16A36A]"
        >
          <span>Read complete guide</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>
    </Card>
  );
}
