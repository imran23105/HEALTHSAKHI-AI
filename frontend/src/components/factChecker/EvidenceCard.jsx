import { BookOpenCheck, Calendar, ExternalLink } from "lucide-react";
import { Badge, Card } from "../common";

/**
 * Displays a retrieved medical source evidence record with publication date and link.
 */
export default function EvidenceCard({
  source,
  title,
  summary,
  note,
  url,
  publicationDate,
  verifiedRetrieved = false,
}) {
  return (
    <Card variant="tinted" className="flex h-full flex-col justify-between p-4">
      <div className="flex items-start gap-3">
        <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white text-[#0C6849] ring-1 ring-emerald-200/80">
          <BookOpenCheck className="h-4 w-4" aria-hidden="true" />
        </div>
        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Badge variant="navy" size="sm">
              {source}
            </Badge>
            {verifiedRetrieved && (
              <Badge variant="success" size="sm">
                Retrieved
              </Badge>
            )}
          </div>
          {title && <p className="text-xs font-bold text-[#102B4E]">{title}</p>}
          <p className="text-xs leading-relaxed text-[#64748B]">{summary || note}</p>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-emerald-200/60 pt-2.5 text-[11px] text-[#64748B]">
        <span className="inline-flex items-center gap-1">
          <Calendar className="h-3 w-3 text-[#0C6849]" aria-hidden="true" />
          {publicationDate || "Date unavailable"}
        </span>
        {url && (
          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 font-semibold text-[#0C6849] hover:text-[#16A36A] hover:underline"
          >
            <span>View Source</span>
            <ExternalLink className="h-3 w-3" aria-hidden="true" />
          </a>
        )}
      </div>
    </Card>
  );
}
