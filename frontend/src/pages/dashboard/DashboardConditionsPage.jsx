import { useCallback, useEffect, useMemo, useState } from "react";
import { Search } from "lucide-react";
import {
  Card,
  Dropdown,
  EmptyState,
  ErrorState,
  Input,
  Loader,
} from "../../components/common";
import ConditionCard from "../../components/health/ConditionCard";
import { fetchConditions } from "../../services/healthService";
import { getApiErrorMessage } from "../../utils/formatters";

const CATEGORY_OPTIONS = [
  { label: "All Categories", value: "all" },
  { label: "Hormonal & Metabolic", value: "Hormonal & Metabolic" },
  { label: "Dermatological Wellness", value: "Dermatological Wellness" },
  { label: "Metabolic Health", value: "Metabolic Health" },
  { label: "Endocrine Health", value: "Endocrine Health" },
  { label: "Cardiovascular", value: "Cardiovascular" },
  { label: "Hematologic & Nutritional", value: "Hematologic & Nutritional" },
];

export default function DashboardConditionsPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");

  const loadConditions = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await fetchConditions();
      setItems(Array.isArray(data?.items) ? data.items : []);
    } catch (err) {
      setItems([]);
      setError(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadConditions();
  }, [loadConditions]);

  const filtered = useMemo(() => {
    return items.filter((item) => {
      const matchesCat = category === "all" || item.category === category;
      const q = query.trim().toLowerCase();
      const matchesQ =
        !q ||
        (item.title || "").toLowerCase().includes(q) ||
        (item.description || "").toLowerCase().includes(q);
      return matchesCat && matchesQ;
    });
  }, [items, category, query]);

  return (
    <div className="space-y-6">
      {!loading && error && (
        <ErrorState
          title="Unable to load conditions from MongoDB"
          message={error}
          onRetry={loadConditions}
        />
      )}

      <Card className="p-4">
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="sm:col-span-2">
            <Input
              label="Search conditions"
              placeholder="Search PCOS, acne, diabetes, thyroid, hypertension, anaemia..."
              leftIcon={Search}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <Dropdown
            label="Category"
            options={CATEGORY_OPTIONS}
            value={category}
            onChange={(val) => setCategory(val)}
          />
        </div>
      </Card>

      {loading ? (
        <Card className="p-8">
          <Loader centered label="Loading health conditions..." />
        </Card>
      ) : filtered.length === 0 ? (
        <EmptyState
          title="No condition guides found"
          description="Adjust your search filter or check that condition guides are published in MongoDB."
        />
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((item) => (
            <ConditionCard
              key={item.id || item.slug}
              id={item.id}
              slug={item.slug}
              category={item.category}
              title={item.title}
              description={item.description}
              reviewStatus={item.reviewStatus}
              toBase="/dashboard/conditions"
            />
          ))}
        </div>
      )}
    </div>
  );
}
