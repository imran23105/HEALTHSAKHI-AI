import {
  AlertOctagon,
  AlertTriangle,
  Calendar,
  CheckCircle2,
  ExternalLink,
  HelpCircle,
  Info,
  ShieldAlert,
} from "lucide-react";
import { Badge, Card } from "../common";

const CLASSIFICATION_STYLES = {
  "Evidence Supported": { variant: "success", icon: CheckCircle2 },
  "Partially Supported": { variant: "warning", icon: HelpCircle },
  "Insufficient Evidence": { variant: "neutral", icon: Info },
  "Misleading or Potentially Harmful": { variant: "danger", icon: AlertOctagon },
};

const QUALITY_VARIANTS = {
  High: "success",
  Moderate: "primary",
  Low: "warning",
  Insufficient: "outline",
};

/**
 * Displays a single extracted claim with classification, explanation, evidence,
 * quality rating, source URLs, publication dates, limitations, and safety warnings.
 */
export default function ClaimCard({ claim }) {
  if (!claim) return null;

  const originalClaim = claim.originalClaim || claim.statement || "";
  const classification = claim.classification || "Insufficient Evidence";
  const cfg = CLASSIFICATION_STYLES[classification] || CLASSIFICATION_STYLES["Insufficient Evidence"];
  const quality = claim.evidenceQuality || "Insufficient";

  const supporting = claim.supportingEvidence || [];
  const contradictory = claim.contradictoryEvidence || [];
  const sourceUrls = claim.sourceUrls || [];
  const publicationDates = claim.publicationDates || [];
  const limitations = claim.limitations || [];
  const safetyWarnings = claim.safetyWarnings || [];

  return (
    <Card className="space-y-4 p-5">
      {/* Header: Original claim + classification + evidence quality */}
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-3.5">
        <div className="flex-1 space-y-1">
          <p className="text-[11px] font-semibold tracking-wide text-[#64748B] uppercase">
            Extracted Claim
          </p>
          <p className="text-sm font-bold text-[#102B4E]">&ldquo;{originalClaim}&rdquo;</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant={cfg.variant} size="sm" icon={cfg.icon}>
            {classification}
          </Badge>
          <Badge variant={QUALITY_VARIANTS[quality] || "outline"} size="sm">
            Evidence Quality: {quality}
          </Badge>
        </div>
      </div>

      {/* Simple-language explanation */}
      {claim.explanation && (
        <div className="space-y-1">
          <p className="text-xs font-semibold text-[#102B4E]">Simple-Language Explanation</p>
          <p className="text-sm leading-relaxed text-[#1F2937]">{claim.explanation}</p>
        </div>
      )}

      {/* Supporting & Contradictory evidence */}
      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-xl border border-emerald-200/70 bg-[#F7FAF8] p-3.5">
          <p className="text-xs font-bold text-[#0C6849]">Supporting Evidence</p>
          {supporting.length === 0 ? (
            <p className="mt-1.5 text-xs text-[#64748B]">
              No direct supporting records retrieved for this claim.
            </p>
          ) : (
            <ul className="mt-2 space-y-2">
              {supporting.map((item, idx) => (
                <li key={idx} className="text-xs text-[#1F2937]">
                  <span className="font-semibold text-[#102B4E]">[{item.source}]</span>{" "}
                  {item.title || item.summary}
                  {item.publicationDate && (
                    <span className="ml-1 text-[#64748B]">({item.publicationDate})</span>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="rounded-xl border border-amber-200/70 bg-amber-50/40 p-3.5">
          <p className="text-xs font-bold text-amber-900">Contradictory Evidence</p>
          {contradictory.length === 0 ? (
            <p className="mt-1.5 text-xs text-[#64748B]">
              No contradictory records retrieved or applicable.
            </p>
          ) : (
            <ul className="mt-2 space-y-2">
              {contradictory.map((item, idx) => (
                <li key={idx} className="text-xs text-[#1F2937]">
                  <span className="font-semibold text-[#102B4E]">[{item.source}]</span>{" "}
                  {item.title || item.summary}
                  {item.publicationDate && (
                    <span className="ml-1 text-[#64748B]">({item.publicationDate})</span>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Source URLs & Publication Dates */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-semibold text-[#102B4E]">Source URLs:</span>
          {sourceUrls.length === 0 ? (
            <span className="text-[#64748B]">None retrieved</span>
          ) : (
            sourceUrls.map((url) => (
              <a
                key={url}
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-medium text-[#0C6849] underline hover:text-[#16A36A]"
              >
                <span className="max-w-[200px] truncate">{url}</span>
                <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
              </a>
            ))
          )}
        </div>

        <div className="flex items-center gap-1.5 text-[#64748B]">
          <Calendar className="h-3.5 w-3.5 text-[#102B4E]" aria-hidden="true" />
          <span>
            Publication Dates:{" "}
            {publicationDates.length > 0 ? publicationDates.join(", ") : "Unavailable"}
          </span>
        </div>
      </div>

      {/* Limitations & Safety Warnings */}
      <div className="grid gap-3 md:grid-cols-2">
        {limitations.length > 0 && (
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs text-[#64748B]">
            <p className="flex items-center gap-1.5 font-semibold text-[#102B4E]">
              <AlertTriangle className="h-3.5 w-3.5 text-amber-600" aria-hidden="true" />
              Limitations
            </p>
            <ul className="mt-1.5 space-y-1">
              {limitations.map((lim, i) => (
                <li key={i}>&bull; {lim}</li>
              ))}
            </ul>
          </div>
        )}

        {safetyWarnings.length > 0 && (
          <div className="rounded-xl border border-rose-200/80 bg-rose-50/50 p-3 text-xs text-rose-900">
            <p className="flex items-center gap-1.5 font-semibold text-rose-950">
              <ShieldAlert className="h-3.5 w-3.5 text-rose-600" aria-hidden="true" />
              Safety Warnings
            </p>
            <ul className="mt-1.5 space-y-1">
              {safetyWarnings.map((warn, i) => (
                <li key={i}>&bull; {warn}</li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </Card>
  );
}
