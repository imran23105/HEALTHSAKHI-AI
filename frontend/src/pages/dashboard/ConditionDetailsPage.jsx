import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import {
  Activity,
  AlertTriangle,
  Apple,
  ArrowLeft,
  BookOpen,
  Calendar,
  CheckCircle2,
  ClipboardList,
  Dumbbell,
  ExternalLink,
  FileEdit,
  MoonStar,
  ShieldAlert,
  Stethoscope,
} from "lucide-react";
import {
  Badge,
  Button,
  Card,
  ErrorState,
  Loader,
  PageContainer,
} from "../../components/common";
import { fetchConditionBySlug } from "../../services/healthService";
import { formatShortDate, getApiErrorMessage } from "../../utils/formatters";

function SectionListCard({ icon: Icon, title, items = [], tone = "default" }) {
  if (!items || items.length === 0) return null;

  const toneStyles = {
    default: "border-slate-200 bg-white",
    emerald: "border-emerald-200/70 bg-[#F7FAF8]",
    amber: "border-amber-200 bg-amber-50/40",
    rose: "border-rose-200 bg-rose-50/40",
  };

  return (
    <Card className={`p-6 ${toneStyles[tone] || toneStyles.default}`}>
      <div className="flex items-center gap-2.5">
        <Icon className="h-5 w-5 shrink-0 text-[#16A36A]" aria-hidden="true" />
        <h3 className="text-base font-bold text-[#102B4E]">{title}</h3>
      </div>
      <ul className="mt-3.5 space-y-2 text-sm leading-relaxed text-[#64748B]">
        {items.map((entry, idx) => (
          <li key={idx} className="flex items-start gap-2">
            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#16A36A]" />
            <span>{entry}</span>
          </li>
        ))}
      </ul>
    </Card>
  );
}

export default function ConditionDetailsPage({ backTo = "/dashboard/conditions" }) {
  const { slug, id } = useParams();
  const lookupKey = slug || id;

  const [condition, setCondition] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      setError("");
      try {
        const res = await fetchConditionBySlug(lookupKey);
        if (active) setCondition(res?.item || res);
      } catch (err) {
        if (active) {
          setCondition(null);
          setError(getApiErrorMessage(err));
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, [lookupKey]);

  const isApproved = condition?.reviewStatus === "approved";

  const content = (
    <div className="space-y-6">
      <div>
        <Button to={backTo} variant="outline" size="sm" leftIcon={ArrowLeft}>
          Back to Health Conditions
        </Button>
      </div>

      {loading && (
        <Card className="p-8">
          <Loader centered label="Loading medically reviewed guide..." />
        </Card>
      )}

      {!loading && error && (
        <ErrorState title="Unable to load condition guide" message={error} />
      )}

      {!loading && condition && (
        <div className="space-y-6">
          {/* Header & Overview */}
          <Card variant="elevated" className="p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="navy" icon={Stethoscope}>
                  {condition.category || "Health Condition"}
                </Badge>
                <Badge
                  variant={isApproved ? "success" : "warning"}
                  icon={isApproved ? CheckCircle2 : FileEdit}
                >
                  {isApproved
                    ? condition.reviewNote || "Medically Reviewed"
                    : "Unreviewed Educational Draft"}
                </Badge>
              </div>
              {condition.publishedAt && (
                <span className="inline-flex items-center gap-1.5 text-xs text-[#64748B]">
                  <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                  Published: {formatShortDate(condition.publishedAt)}
                </span>
              )}
            </div>

            <h1 className="mt-4 text-2xl font-bold text-[#102B4E] sm:text-3xl">
              {condition.title}
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-[#1F2937]">
              {condition.overview || condition.description}
            </p>
          </Card>

          {/* Unreviewed draft notice */}
          {!isApproved && (
            <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-950">
              <strong>Unreviewed Educational Draft:</strong> This entry has not yet completed
              editorial medical review. Verify all details with a qualified healthcare clinician.
            </div>
          )}

          {/* Core Sections Grid */}
          <div className="grid gap-6 lg:grid-cols-2">
            <SectionListCard
              icon={Activity}
              title="Common Symptoms"
              items={condition.symptoms}
            />
            <SectionListCard
              icon={AlertTriangle}
              title="Risk Factors"
              items={condition.riskFactors}
              tone="amber"
            />
            <SectionListCard
              icon={ClipboardList}
              title="Diagnostic Information"
              items={condition.diagnosticInfo}
            />
            <SectionListCard
              icon={CheckCircle2}
              title="Lifestyle Education"
              items={condition.lifestyleGuidance}
              tone="emerald"
            />
            <SectionListCard
              icon={Apple}
              title="Nutrition Education"
              items={condition.nutrition}
            />
            <SectionListCard
              icon={Dumbbell}
              title="Exercise & Movement"
              items={condition.exercise}
            />
            <SectionListCard
              icon={MoonStar}
              title="Sleep & Stress Management"
              items={condition.sleepAndStress}
            />
            <SectionListCard
              icon={Stethoscope}
              title="Treatment Overview"
              items={condition.treatmentOverview}
            />
          </div>

          <SectionListCard
            icon={ShieldAlert}
            title="When to Seek Professional Medical Attention"
            items={condition.whenToSeekAttention}
            tone="rose"
          />

          {/* References */}
          <Card className="p-6">
            <div className="flex items-center gap-2">
              <BookOpen className="h-5 w-5 text-[#16A36A]" aria-hidden="true" />
              <h3 className="text-base font-bold text-[#102B4E]">References</h3>
            </div>
            {(!condition.references || condition.references.length === 0) ? (
              <p className="mt-3 text-xs text-[#64748B]">
                No external references listed for this record.
              </p>
            ) : (
              <ul className="mt-3 space-y-2.5 text-sm">
                {condition.references.map((ref, idx) => (
                  <li key={idx} className="flex flex-wrap items-center gap-2">
                    {ref.source && (
                      <Badge variant="outline" size="sm">
                        {ref.source}
                      </Badge>
                    )}
                    {ref.url ? (
                      <a
                        href={ref.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-medium text-[#0C6849] hover:underline"
                      >
                        <span>{ref.title}</span>
                        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                    ) : (
                      <span className="text-[#1F2937]">{ref.title}</span>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </Card>

          {/* Educational Disclaimer */}
          <div className="rounded-xl bg-[#102B4E] p-4 text-xs text-slate-200">
            <strong className="text-white">Educational Scope:</strong> This guide supports
            health literacy and preparation for clinical consultations. It does not diagnose
            conditions, prescribe treatment, or claim cures.
          </div>
        </div>
      )}
    </div>
  );

  // When rendered on public route (/conditions/:slug), wrap in PageContainer
  if (backTo === "/conditions") {
    return <PageContainer className="py-12 sm:py-16">{content}</PageContainer>;
  }
  return content;
}
