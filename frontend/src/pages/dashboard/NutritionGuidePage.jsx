import { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  Apple,
  BookOpen,
  Calendar,
  CheckCircle2,
  ExternalLink,
  FileEdit,
  Utensils,
} from "lucide-react";
import {
  Badge,
  Card,
  EmptyState,
  ErrorState,
  Loader,
} from "../../components/common";
import {
  fetchHealthProfile,
  fetchNutritionGuides,
} from "../../services/healthService";
import { formatShortDate, getApiErrorMessage } from "../../utils/formatters";

const DIETARY_FILTERS = [
  { id: "all", label: "All Guides" },
  { id: "indian", label: "Indian Foods" },
  { id: "vegetarian", label: "Vegetarian" },
  { id: "non-vegetarian", label: "Non-Vegetarian" },
  { id: "vegan", label: "Vegan" },
  { id: "affordable", label: "Affordable" },
  { id: "allergies", label: "Allergy Considerations" },
];

export default function NutritionGuidePage() {
  const [guides, setGuides] = useState([]);
  const [userAllergies, setUserAllergies] = useState([]);
  const [activeTag, setActiveTag] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadGuides = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [guideRes, profileRes] = await Promise.allSettled([
        fetchNutritionGuides(),
        fetchHealthProfile(),
      ]);

      if (guideRes.status === "fulfilled") {
        setGuides(Array.isArray(guideRes.value?.items) ? guideRes.value.items : []);
      } else {
        throw guideRes.reason;
      }

      if (profileRes.status === "fulfilled") {
        setUserAllergies(profileRes.value?.profile?.allergies || []);
      }
    } catch (err) {
      setGuides([]);
      setError(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadGuides();
  }, [loadGuides]);

  const filtered = useMemo(() => {
    if (activeTag === "all") return guides;
    return guides.filter((g) => (g.tags || []).includes(activeTag));
  }, [guides, activeTag]);

  return (
    <div className="space-y-8">
      <div>
        <Badge variant="primary" icon={Apple}>
          Nutrition Guide
        </Badge>
        <h2 className="mt-3 text-xl font-bold text-[#102B4E]">
          Balanced Eating, Indian Meal Ideas &amp; Allergy Awareness
        </h2>
        <p className="mt-1 text-sm text-[#64748B]">
          Educational nutrition resources stored in MongoDB—focused on practical everyday
          balance without unsafe or restrictive diet prescriptions.
        </p>
      </div>

      {/* General Balanced Eating Education Banner */}
      <Card variant="tinted" className="p-6">
        <div className="flex items-start gap-3">
          <Utensils className="mt-0.5 h-5 w-5 shrink-0 text-[#16A36A]" aria-hidden="true" />
          <div className="space-y-1.5">
            <h3 className="text-base font-bold text-[#102B4E]">
              General Balanced Plate Education
            </h3>
            <p className="text-sm leading-relaxed text-[#64748B]">
              A flexible everyday approach fills half the plate with colorful vegetables, a
              quarter with protein (dal, rajma, paneer, tofu, eggs, fish, or lean poultry),
              and a quarter with whole grains or millets—alongside adequate water and mindful
              oil, salt, and added sugar moderation.
            </p>
            {userAllergies.length > 0 && (
              <p className="pt-1 text-xs font-semibold text-amber-900">
                Your saved allergy notes from Health Profile: {userAllergies.join(", ")}
              </p>
            )}
          </div>
        </div>
      </Card>

      {/* Dietary Preference & Affordability Filter Chips */}
      <div className="flex flex-wrap gap-2">
        {DIETARY_FILTERS.map((f) => (
          <button
            key={f.id}
            type="button"
            onClick={() => setActiveTag(f.id)}
            className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
              activeTag === f.id
                ? "border-[#16A36A] bg-[#16A36A] text-white"
                : "border-slate-200 bg-white text-[#1F2937] hover:bg-[#F7FAF8]"
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {!loading && error && (
        <ErrorState
          title="Unable to load nutrition guides from MongoDB"
          message={error}
          onRetry={loadGuides}
        />
      )}

      {loading ? (
        <Card className="p-8">
          <Loader centered label="Loading nutrition guides..." />
        </Card>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={Apple}
          title="No nutrition guides found for this filter"
          description="Try selecting All Guides or seed the educational nutrition articles in MongoDB."
        />
      ) : (
        <div className="space-y-5">
          {filtered.map((item) => {
            const isApproved = item.reviewStatus === "approved";
            return (
              <Card key={item.id || item.slug} variant="elevated" className="space-y-4 p-6">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge
                      variant={isApproved ? "success" : "warning"}
                      size="sm"
                      icon={isApproved ? CheckCircle2 : FileEdit}
                    >
                      {isApproved
                        ? item.reviewNote || "Medically Reviewed"
                        : "Unreviewed Educational Draft"}
                    </Badge>
                    {(item.tags || []).map((t) => (
                      <Badge key={t} variant="outline" size="sm">
                        {t}
                      </Badge>
                    ))}
                  </div>
                  {item.publishedAt && (
                    <span className="inline-flex items-center gap-1 text-xs text-[#64748B]">
                      <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                      {formatShortDate(item.publishedAt)}
                    </span>
                  )}
                </div>

                <div>
                  <h3 className="text-lg font-bold text-[#102B4E]">{item.title}</h3>
                  {item.summary && (
                    <p className="mt-1 text-sm font-medium text-[#0C6849]">{item.summary}</p>
                  )}
                  <p className="mt-2 text-sm leading-relaxed text-[#64748B]">
                    {item.content}
                  </p>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  {item.mealHighlights?.length > 0 && (
                    <div className="rounded-xl border border-emerald-200/70 bg-[#F7FAF8] p-4">
                      <p className="text-xs font-bold text-[#0C6849]">
                        Practical Meal Options
                      </p>
                      <ul className="mt-2 space-y-1.5 text-xs text-[#1F2937]">
                        {item.mealHighlights.map((m, idx) => (
                          <li key={idx}>&bull; {m}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {item.allergyConsiderations?.length > 0 && (
                    <div className="rounded-xl border border-amber-200 bg-amber-50/40 p-4">
                      <p className="flex items-center gap-1.5 text-xs font-bold text-amber-950">
                        <AlertTriangle className="h-3.5 w-3.5 text-amber-700" aria-hidden="true" />
                        Allergy Considerations
                      </p>
                      <ul className="mt-2 space-y-1.5 text-xs text-amber-950">
                        {item.allergyConsiderations.map((a, idx) => (
                          <li key={idx}>&bull; {a}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>

                {item.references?.length > 0 && (
                  <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3 text-xs">
                    <span className="inline-flex items-center gap-1 font-semibold text-[#102B4E]">
                      <BookOpen className="h-3.5 w-3.5 text-[#16A36A]" aria-hidden="true" />
                      References:
                    </span>
                    {item.references.map((ref, idx) => (
                      <a
                        key={idx}
                        href={ref.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-medium text-[#0C6849] hover:underline"
                      >
                        <span>
                          {ref.source ? `[${ref.source}] ` : ""}
                          {ref.title}
                        </span>
                        <ExternalLink className="h-3 w-3" aria-hidden="true" />
                      </a>
                    ))}
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
