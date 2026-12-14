import {
  AlertCircle,
  BookOpenCheck,
  CheckCircle2,
  ExternalLink,
  FlaskConical,
  ShieldAlert,
  Sparkles,
} from "lucide-react";
import { Badge, Card } from "../common";

const EVIDENCE_BADGE_VARIANT = {
  "Well-Documented": "success",
  "Moderate / Formulation-Dependent": "primary",
  "Limited Evidence": "warning",
  "Insufficient Evidence": "outline",
};

/**
 * Ingredient detail card displaying all 6 required result categories.
 */
export default function IngredientCard({ ingredient }) {
  if (!ingredient) return null;

  const evidenceLabel = ingredient.evidenceAvailability || "Limited Evidence";
  const sourceUrls = ingredient.sourceUrls || [];

  return (
    <Card className="flex h-full flex-col justify-between space-y-4 p-5">
      <div className="space-y-3">
        <div className="flex flex-wrap items-start justify-between gap-2 border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <FlaskConical className="h-4.5 w-4.5 shrink-0 text-[#16A36A]" aria-hidden="true" />
            <h4 className="text-base font-bold text-[#102B4E]">{ingredient.name}</h4>
          </div>
          <Badge variant={EVIDENCE_BADGE_VARIANT[evidenceLabel] || "outline"} size="sm">
            {evidenceLabel}
          </Badge>
        </div>

        <div className="space-y-2.5 text-xs">
          <div>
            <p className="font-semibold text-[#102B4E]">Ingredient Function</p>
            <p className="mt-0.5 leading-relaxed text-[#64748B]">
              {ingredient.ingredientFunction}
            </p>
          </div>

          <div className="rounded-xl border border-emerald-200/70 bg-[#F7FAF8] p-2.5">
            <p className="flex items-center gap-1.5 font-semibold text-[#0C6849]">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              Potential Benefits
            </p>
            <p className="mt-1 leading-relaxed text-[#1F2937]">
              {ingredient.potentialBenefits}
            </p>
          </div>

          <div className="rounded-xl border border-amber-200/70 bg-amber-50/40 p-2.5">
            <p className="flex items-center gap-1.5 font-semibold text-amber-900">
              <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" />
              Potential Irritation
            </p>
            <p className="mt-1 leading-relaxed text-[#1F2937]">
              {ingredient.potentialIrritation}
            </p>
          </div>

          <div>
            <p className="flex items-center gap-1.5 font-semibold text-[#102B4E]">
              <CheckCircle2 className="h-3.5 w-3.5 text-[#16A36A]" aria-hidden="true" />
              Known Allergen Information
            </p>
            <p className="mt-0.5 leading-relaxed text-[#64748B]">
              {ingredient.knownAllergenInfo}
            </p>
          </div>

          <div>
            <p className="flex items-center gap-1.5 font-semibold text-rose-800">
              <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
              Special Precautions
            </p>
            <p className="mt-0.5 leading-relaxed text-[#64748B]">
              {ingredient.specialPrecautions}
            </p>
          </div>
        </div>
      </div>

      <div className="border-t border-slate-100 pt-3 text-[11px] text-[#64748B]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1 font-medium text-[#102B4E]">
            <BookOpenCheck className="h-3.5 w-3.5 text-[#16A36A]" aria-hidden="true" />
            Evidence: {evidenceLabel}
          </span>
          {sourceUrls.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {sourceUrls.map((url, idx) => (
                <a
                  key={url}
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-semibold text-[#0C6849] hover:underline"
                >
                  <span>Source {idx + 1}</span>
                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </a>
              ))}
            </div>
          )}
        </div>
      </div>
    </Card>
  );
}
