import { Check, Copy, Database, ShieldAlert, ShieldCheck } from "lucide-react";
import { useState } from "react";
import { Badge, Button, Card, DemoBanner, notify } from "../common";
import ClaimCard from "./ClaimCard";
import EvidenceCard from "./EvidenceCard";

function formatReportForClipboard(result) {
  const lines = [
    "AROGYA GUARD — FACT CHECK REPORT",
    `Input Type: ${result.inputType || "text"}`,
    `Input Summary: ${result.inputSummary || ""}`,
    "",
    `Overall Summary: ${result.overallSummary || result.summary || ""}`,
    "",
    "CLAIMS:",
  ];

  const claims = result.extractedClaims || result.claims || [];
  claims.forEach((c, idx) => {
    lines.push(
      `${idx + 1}. "${c.originalClaim || c.statement}"`,
      `   Classification: ${c.classification}`,
      `   Evidence Quality: ${c.evidenceQuality || "Insufficient"}`,
      `   Explanation: ${c.explanation || ""}`,
      `   Source URLs: ${(c.sourceUrls || []).join(", ") || "None retrieved"}`,
      `   Publication Dates: ${(c.publicationDates || []).join(", ") || "Unavailable"}`,
      `   Limitations: ${(c.limitations || []).join("; ") || "None noted"}`,
      `   Safety Warnings: ${(c.safetyWarnings || []).join("; ") || "Consult a healthcare professional."}`,
      ""
    );
  });

  lines.push(
    `Disclaimer: ${
      result.safetyDisclaimer ||
      "Educational health literacy report only. Not a medical diagnosis or prescription."
    }`
  );
  return lines.join("\n");
}

/**
 * Structured Fact-Check Result Report with Copy Result, ClaimCards, EvidenceCards, and source provenance.
 */
export default function AnalysisResult({ result }) {
  const [copied, setCopied] = useState(false);

  if (!result) return null;

  const claims = result.extractedClaims || result.claims || [];
  const evidence = result.evidence || [];
  const sourcesQueried = result.sourcesQueried || [];
  const sourcesRetrieved = result.sourcesRetrieved || [];

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(formatReportForClipboard(result));
      setCopied(true);
      notify.success("Copied analysis report to clipboard");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      notify.error("Unable to copy to clipboard in this browser context");
    }
  };

  return (
    <Card variant="elevated" className="space-y-6 p-6">
      {result.isDemo && (
        <DemoBanner message="Clearly labelled demonstration report shown because live AI credentials are not configured." />
      )}

      {/* Report header + Copy button */}
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-[#16A36A]" aria-hidden="true" />
            <h3 className="text-lg font-bold text-[#102B4E]">Fact-Check Result Report</h3>
            {result.inputType && (
              <Badge variant="navy" size="sm">
                {String(result.inputType).toUpperCase()}
              </Badge>
            )}
          </div>
          {result.inputSummary && (
            <p className="text-xs text-[#64748B]">Input: {result.inputSummary}</p>
          )}
        </div>

        <Button
          variant="outline"
          size="sm"
          leftIcon={copied ? Check : Copy}
          onClick={handleCopy}
        >
          {copied ? "Copied" : "Copy Result"}
        </Button>
      </div>

      {/* Overall summary */}
      {(result.overallSummary || result.summary) && (
        <div className="rounded-2xl border border-emerald-200/70 bg-[#F7FAF8] p-4">
          <p className="text-xs font-bold tracking-wide text-[#0C6849] uppercase">
            Overall Assessment
          </p>
          <p className="mt-1.5 text-sm leading-relaxed text-[#1F2937]">
            {result.overallSummary || result.summary}
          </p>
        </div>
      )}

      {/* Extracted text preview for OCR / Audio / URL */}
      {result.extractedText && result.inputType !== "text" && (
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
          <p className="text-xs font-bold text-[#102B4E]">Extracted Content Preview</p>
          <p className="mt-1.5 line-clamp-4 text-xs leading-relaxed text-[#64748B]">
            {result.extractedText}
          </p>
        </div>
      )}

      {/* Trusted sources transparency bar */}
      {sourcesQueried.length > 0 && (
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex items-center gap-2 text-xs font-bold text-[#102B4E]">
            <Database className="h-4 w-4 text-[#16A36A]" aria-hidden="true" />
            <span>Trusted Sources Transparency</span>
          </div>
          <div className="mt-2.5 flex flex-wrap gap-2">
            {sourcesQueried.map((src) => {
              const hit = sourcesRetrieved.includes(src);
              return (
                <Badge key={src} variant={hit ? "success" : "outline"} size="sm">
                  {src}: {hit ? "Retrieved" : "No match retrieved"}
                </Badge>
              );
            })}
          </div>
        </div>
      )}

      {/* Claims breakdown */}
      {claims.length > 0 && (
        <div className="space-y-3">
          <h4 className="text-xs font-semibold tracking-wide text-[#64748B] uppercase">
            Claim-by-Claim Analysis ({claims.length})
          </h4>
          <div className="space-y-4">
            {claims.map((claim, idx) => (
              <ClaimCard key={claim.originalClaim || idx} claim={claim} />
            ))}
          </div>
        </div>
      )}

      {/* Retrieved evidence pool */}
      {evidence.length > 0 && (
        <div className="space-y-3">
          <h4 className="text-xs font-semibold tracking-wide text-[#64748B] uppercase">
            Retrieved Reference Records ({evidence.length})
          </h4>
          <div className="grid gap-3 sm:grid-cols-2">
            {evidence.map((ev, idx) => (
              <EvidenceCard key={ev.url || idx} {...ev} />
            ))}
          </div>
        </div>
      )}

      {/* Global limitations & medical disclaimer */}
      <div className="rounded-xl border border-slate-200 bg-[#102B4E] p-4 text-xs text-slate-200">
        <div className="flex items-start gap-2.5">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300" aria-hidden="true" />
          <div className="space-y-1">
            <p className="font-semibold text-white">Medical Information Disclaimer</p>
            <p className="leading-relaxed">
              {result.safetyDisclaimer ||
                "This report provides educational context only and does not diagnose medical conditions or prescribe treatments. Discuss personal health decisions with a qualified clinician."}
            </p>
          </div>
        </div>
      </div>
    </Card>
  );
}
