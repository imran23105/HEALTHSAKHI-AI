import { Check, Copy, ExternalLink, FlaskConical, ShieldAlert } from "lucide-react";
import { useState } from "react";
import { Badge, Button, Card, DemoBanner, notify } from "../common";
import IngredientCard from "./IngredientCard";

function formatProductReportText(record) {
  const details = record?.analysis?.ingredientDetails || [];
  const lines = [
    "AROGYA GUARD — PRODUCT & INGREDIENT ANALYSIS REPORT",
    `Product: ${record.productName} (${record.brand})`,
    `Category: ${record.productType || "Skincare / Consumer Product"}`,
    `Identified Ingredients: ${(record.ingredients || []).join(", ")}`,
    "",
    `Summary: ${record.analysis?.summary || record.summary || ""}`,
    "",
    "INGREDIENT BREAKDOWN:",
  ];

  details.forEach((d, idx) => {
    lines.push(
      `${idx + 1}. ${d.name} [${d.evidenceAvailability}]`,
      `   Function: ${d.ingredientFunction}`,
      `   Benefits: ${d.potentialBenefits}`,
      `   Irritation: ${d.potentialIrritation}`,
      `   Allergens: ${d.knownAllergenInfo}`,
      `   Precautions: ${d.specialPrecautions}`,
      ""
    );
  });

  lines.push(
    `Notice: ${
      record.analysis?.safetyNote ||
      "Ingredient names alone do not make a product universally safe or unsafe."
    }`
  );
  return lines.join("\n");
}

/**
 * Displays complete Product Analysis Report with ingredient list, ingredient detail cards,
 * formulation considerations, retrieved references, and non-binary safety context.
 */
export default function ProductAnalysis({ analysis }) {
  const [copied, setCopied] = useState(false);

  if (!analysis) return null;

  const inner = analysis.analysis || analysis;
  const ingredients = analysis.ingredients || [];
  const details = inner.ingredientDetails || [];
  const considerations = inner.formulationConsiderations || [];
  const cautions = inner.cautions || [];
  const sourcesRetrieved = inner.sourcesRetrieved || [];

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(formatProductReportText(analysis));
      setCopied(true);
      notify.success("Product report copied to clipboard");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      notify.error("Unable to copy report in this browser context");
    }
  };

  return (
    <Card variant="elevated" className="space-y-6 p-6">
      {analysis.isDemo && (
        <DemoBanner message="Clearly labelled demonstration product analysis shown because live AI credentials are not configured." />
      )}

      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4">
        <div className="flex items-start gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-[#16A36A]">
            <FlaskConical className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-lg font-bold text-[#102B4E]">
                {analysis.productName || "Analyzed Product"}
              </h3>
              {analysis.productType && (
                <Badge variant="navy" size="sm">
                  {analysis.productType}
                </Badge>
              )}
            </div>
            {analysis.brand && (
              <p className="text-xs font-medium text-[#64748B]">Brand: {analysis.brand}</p>
            )}
          </div>
        </div>

        <Button
          variant="outline"
          size="sm"
          leftIcon={copied ? Check : Copy}
          onClick={handleCopy}
        >
          {copied ? "Copied" : "Copy Report"}
        </Button>
      </div>

      {/* Summary */}
      {inner.summary && (
        <div className="rounded-2xl border border-emerald-200/70 bg-[#F7FAF8] p-4">
          <p className="text-xs font-bold tracking-wide text-[#0C6849] uppercase">
            Formulation Overview
          </p>
          <p className="mt-1.5 text-sm leading-relaxed text-[#1F2937]">{inner.summary}</p>
        </div>
      )}

      {/* Identified Ingredient List */}
      {ingredients.length > 0 && (
        <div className="space-y-2.5">
          <h4 className="text-xs font-semibold tracking-wide text-[#64748B] uppercase">
            Identified Ingredient List ({ingredients.length})
          </h4>
          <div className="flex flex-wrap gap-2">
            {ingredients.map((item) => (
              <Badge key={item} variant="outline" size="sm">
                {item}
              </Badge>
            ))}
          </div>
        </div>
      )}

      {/* Ingredient Detail Cards */}
      {details.length > 0 && (
        <div className="space-y-3">
          <h4 className="text-xs font-semibold tracking-wide text-[#64748B] uppercase">
            Ingredient Detail Cards ({details.length})
          </h4>
          <div className="grid gap-4 md:grid-cols-2">
            {details.map((item, idx) => (
              <IngredientCard key={item.name || idx} ingredient={item} />
            ))}
          </div>
        </div>
      )}

      {/* Formulation Considerations & Usage Cautions */}
      {(considerations.length > 0 || cautions.length > 0) && (
        <div className="grid gap-4 md:grid-cols-2">
          {considerations.length > 0 && (
            <div className="rounded-xl border border-slate-200 bg-white p-4 text-xs text-[#64748B]">
              <p className="font-bold text-[#102B4E]">
                Concentration, Exposure &amp; Context
              </p>
              <ul className="mt-2 space-y-1.5">
                {considerations.map((note, idx) => (
                  <li key={idx}>&bull; {note}</li>
                ))}
              </ul>
            </div>
          )}

          {cautions.length > 0 && (
            <div className="rounded-xl border border-amber-200 bg-amber-50/50 p-4 text-xs text-amber-950">
              <p className="font-bold">Practical Usage Precautions</p>
              <ul className="mt-2 space-y-1.5">
                {cautions.map((c, idx) => (
                  <li key={idx}>&bull; {c}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {/* Retrieved Reference Records */}
      {sourcesRetrieved.length > 0 && (
        <div className="space-y-2">
          <h4 className="text-xs font-semibold tracking-wide text-[#64748B] uppercase">
            Retrieved Reference Records
          </h4>
          <div className="grid gap-2 sm:grid-cols-2">
            {sourcesRetrieved.map((ref, idx) => (
              <a
                key={`${ref.url}-${idx}`}
                href={ref.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-[#F7FAF8] px-3.5 py-2.5 text-xs hover:border-[#16A36A]"
              >
                <span className="truncate font-medium text-[#102B4E]">
                  [{ref.source}] {ref.title}
                </span>
                <ExternalLink className="h-3.5 w-3.5 shrink-0 text-[#0C6849]" />
              </a>
            ))}
          </div>
        </div>
      )}

      {/* Mandatory Non-Binary Safety Notice */}
      <div className="rounded-xl bg-[#102B4E] p-4 text-xs text-slate-200">
        <div className="flex items-start gap-2.5">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300" aria-hidden="true" />
          <p className="leading-relaxed">
            <strong className="text-white">Context &amp; Individual Suitability:</strong>{" "}
            {inner.safetyNote ||
              "Ingredient names alone do not make a product universally safe or unsafe. Suitability depends on concentrations, formulation, rinse-off vs. leave-on exposure, allergies, and individual circumstances."}
          </p>
        </div>
      </div>
    </Card>
  );
}
