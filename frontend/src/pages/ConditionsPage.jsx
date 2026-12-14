import { useCallback, useEffect, useMemo, useState } from "react";
import { Search, Stethoscope } from "lucide-react";
import {
  Card,
  Dropdown,
  EmptyState,
  ErrorState,
  Input,
  Loader,
  PageContainer,
  SectionHeading,
} from "../components/common";
import ConditionCard from "../components/health/ConditionCard";
import { fetchConditions } from "../services/healthService";

const CATEGORY_OPTIONS = [
  { label: "All Categories", value: "all" },
  { label: "Hormonal & Metabolic", value: "Hormonal & Metabolic" },
  { label: "Dermatological Wellness", value: "Dermatological Wellness" },
  { label: "Metabolic Health", value: "Metabolic Health" },
  { label: "Endocrine Health", value: "Endocrine Health" },
  { label: "Cardiovascular", value: "Cardiovascular" },
  { label: "Hematologic & Nutritional", value: "Hematologic & Nutritional" },
];

export default function ConditionsPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");

  const loadConditions = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetchConditions();
      setItems(Array.isArray(res?.items) ? res.items : []);
    } catch (err) {
      setItems([]);
      setError(err?.response?.data?.message || err?.message || "Unable to load conditions.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadConditions();
  }, [loadConditions]);

  const filtered = useMemo(() => {
    return items.filter((item) => {
      const matchesCategory = category === "all" || item.category === category;
      const q = query.trim().toLowerCase();
      const matchesQuery =
        !q ||
        (item.title || "").toLowerCase().includes(q) ||
        (item.description || "").toLowerCase().includes(q);
      return matchesCategory && matchesQuery;
    });
  }, [items, query, category]);

  return (
    <PageContainer className="py-14 sm:py-20">
      <SectionHeading
        eyebrow="Conditions"
        eyebrowIcon={Stethoscope}
        title="Medically Reviewed Health Condition Guides"
        description="Explore structured, referenced educational guides stored in MongoDB to prepare informed questions for healthcare visits."
      />

      <div className="mt-10 grid gap-4 rounded-2xl border border-slate-200 bg-white p-4 sm:grid-cols-3">
        <div className="sm:col-span-2">
          <Input
            label="Search conditions"
            placeholder="Search PCOS, diabetes, thyroid, hypertension, anaemia..."
            leftIcon={Search}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <Dropdown
          label="Filter category"
          options={CATEGORY_OPTIONS}
          value={category}
          onChange={(val) => setCategory(val)}
        />
      </div>

      {!loading && error && (
        <ErrorState
          className="mt-8"
          title="Unable to load condition guides from MongoDB"
          message={error}
          onRetry={loadConditions}
        />
      )}

      {loading ? (
        <Card className="mt-8 p-8">
          <Loader centered label="Loading condition guides..." />
        </Card>
      ) : filtered.length === 0 ? (
        <EmptyState
          className="mt-8"
          title="No condition guides matched"
          description="Try clearing your search filter or run the database seeder if the catalog is empty."
        />
      ) : (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((topic) => (
            <ConditionCard
              key={topic.id || topic.slug}
              id={topic.id}
              slug={topic.slug}
              category={topic.category}
              title={topic.title}
              description={topic.description}
              reviewStatus={topic.reviewStatus}
              toBase="/conditions"
            />
          ))}
        </div>
      )}
    </PageContainer>
  );
}
