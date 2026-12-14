import { useCallback, useEffect, useMemo, useState } from "react";
import { CheckCircle2, Dumbbell, Plus } from "lucide-react";
import {
  Badge,
  Button,
  Card,
  Dropdown,
  EmptyState,
  ErrorState,
  Input,
  Loader,
  Modal,
  Textarea,
  notify,
} from "../../components/common";
import ExerciseCard from "../../components/health/ExerciseCard";
import {
  createExercisePlan,
  deleteExercisePlan,
  fetchExercisePlans,
  toggleExerciseComplete,
} from "../../services/healthService";
import { getApiErrorMessage } from "../../utils/formatters";

const CATEGORY_OPTIONS = [
  { label: "All Categories", value: "all" },
  { label: "Walking", value: "Walking" },
  { label: "Strength", value: "Strength" },
  { label: "Stretching", value: "Stretching" },
  { label: "Recovery", value: "Recovery" },
];

const DIFFICULTY_OPTIONS = [
  { label: "All Difficulty Levels", value: "all" },
  { label: "Beginner", value: "Beginner" },
  { label: "Moderate", value: "Moderate" },
  { label: "Advanced", value: "Advanced" },
];

export default function ExercisePlannerPage() {
  const [plans, setPlans] = useState([]);
  const [suggestions, setSuggestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [category, setCategory] = useState("all");
  const [difficulty, setDifficulty] = useState("all");
  const [modalOpen, setModalOpen] = useState(false);

  const [form, setForm] = useState({
    title: "",
    category: "Walking",
    difficulty: "Beginner",
    duration: "25 min",
    intensity: "Low–Moderate",
    schedule: "Mon, Wed, Fri",
    targetSessionsPerWeek: 3,
    notes: "",
  });
  const [saving, setSaving] = useState(false);

  const loadPlans = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetchExercisePlans();
      setPlans(Array.isArray(res?.items) ? res.items : []);
      setSuggestions(Array.isArray(res?.suggestions) ? res.suggestions : []);
    } catch (err) {
      setPlans([]);
      setError(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPlans();
  }, [loadPlans]);

  const filteredPlans = useMemo(() => {
    return plans.filter((p) => {
      const matchCat = category === "all" || p.category === category;
      const matchDiff = difficulty === "all" || p.difficulty === difficulty;
      return matchCat && matchDiff;
    });
  }, [plans, category, difficulty]);

  const filteredSuggestions = useMemo(() => {
    return suggestions.filter((s) => {
      const matchCat = category === "all" || s.category === category;
      const matchDiff = difficulty === "all" || s.difficulty === difficulty;
      return matchCat && matchDiff;
    });
  }, [suggestions, category, difficulty]);

  // Weekly progress summary across saved user routines
  const weeklyProgress = useMemo(() => {
    const totalTarget = plans.reduce((acc, p) => acc + (p.targetSessionsPerWeek || 3), 0);
    const totalCompleted = plans.reduce(
      (acc, p) => acc + (p.completedDates?.length || 0),
      0
    );
    const pct = totalTarget > 0 ? Math.min(100, Math.round((totalCompleted / totalTarget) * 100)) : 0;
    return { totalTarget, totalCompleted, pct };
  }, [plans]);

  const handleCreate = async (event) => {
    event.preventDefault();
    if (!form.title.trim()) {
      notify.error("Enter a routine title.");
      return;
    }
    setSaving(true);
    try {
      const res = await createExercisePlan(form);
      const created = res?.item || res;
      setPlans((prev) => [created, ...prev]);
      notify.success("Exercise routine saved to MongoDB");
      setModalOpen(false);
    } catch (err) {
      notify.error("Could not save routine", getApiErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleAddSuggestion = async (sug) => {
    try {
      const res = await createExercisePlan({
        title: sug.title,
        category: sug.category,
        difficulty: sug.difficulty,
        duration: sug.duration,
        intensity: sug.intensity,
        schedule: sug.schedule,
        targetSessionsPerWeek: sug.targetSessionsPerWeek || 3,
        notes: sug.notes,
      });
      const created = res?.item || res;
      setPlans((prev) => [created, ...prev]);
      notify.success("Added activity to your weekly plan");
    } catch (err) {
      notify.error("Could not add activity", getApiErrorMessage(err));
    }
  };

  const handleToggleComplete = async (id, date) => {
    try {
      const res = await toggleExerciseComplete(id, date);
      const updated = res?.item;
      if (updated) {
        setPlans((prev) =>
          prev.map((item) => ((item.id || item._id) === id ? updated : item))
        );
      }
      notify.success(res?.completedToday ? "Marked activity completed today" : "Completion removed");
    } catch (err) {
      notify.error("Could not update progress", getApiErrorMessage(err));
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteExercisePlan(id);
      setPlans((prev) => prev.filter((item) => (item.id || item._id) !== id));
      notify.success("Routine deleted");
    } catch (err) {
      notify.error("Delete failed", getApiErrorMessage(err));
    }
  };

  return (
    <div className="space-y-8">
      {/* Header & Add button */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Badge variant="primary" icon={Dumbbell}>
            Exercise Planner
          </Badge>
          <h2 className="mt-2 text-xl font-bold text-[#102B4E]">
            Weekly Movement Plans &amp; Activity Tracking
          </h2>
          <p className="text-sm text-[#64748B]">
            Build sustainable routines across walking, strength education, stretching, and
            active recovery.
          </p>
        </div>
        <Button variant="primary" leftIcon={Plus} onClick={() => setModalOpen(true)}>
          Create Custom Routine
        </Button>
      </div>

      {!loading && error && (
        <ErrorState
          title="Unable to load exercise plans"
          message={error}
          onRetry={loadPlans}
        />
      )}

      {/* Weekly Progress Tracking Bar */}
      <Card variant="tinted" className="p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="h-5 w-5 text-[#16A36A]" aria-hidden="true" />
            <div>
              <p className="text-sm font-bold text-[#102B4E]">Weekly Activity Progress</p>
              <p className="text-xs text-[#64748B]">
                {weeklyProgress.totalCompleted} of {weeklyProgress.totalTarget || 0} planned
                sessions logged
              </p>
            </div>
          </div>
          <Badge variant="primary">{weeklyProgress.pct}% Completed</Badge>
        </div>
        <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-white">
          <div
            className="h-full rounded-full bg-[#16A36A] transition-all duration-300"
            style={{ width: `${weeklyProgress.pct}%` }}
          />
        </div>
      </Card>

      {/* Filters */}
      <Card className="p-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <Dropdown
            label="Filter by Activity Type"
            options={CATEGORY_OPTIONS}
            value={category}
            onChange={(val) => setCategory(val)}
          />
          <Dropdown
            label="Filter by Difficulty Level"
            options={DIFFICULTY_OPTIONS}
            value={difficulty}
            onChange={(val) => setDifficulty(val)}
          />
        </div>
      </Card>

      {/* User's Saved Weekly Plans */}
      <section className="space-y-4">
        <h3 className="text-lg font-bold text-[#102B4E]">My Weekly Activity Plans</h3>
        {loading ? (
          <Card className="p-8">
            <Loader centered label="Loading your weekly plans..." />
          </Card>
        ) : filteredPlans.length === 0 ? (
          <EmptyState
            icon={Dumbbell}
            title="No custom routines added yet"
            description="Create a routine or add one of the daily activity suggestions below to start tracking progress."
          />
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredPlans.map((item) => (
              <ExerciseCard
                key={item.id || item._id}
                {...item}
                id={item.id || item._id}
                onToggleComplete={handleToggleComplete}
                onDelete={handleDelete}
              />
            ))}
          </div>
        )}
      </section>

      {/* Daily Activity Suggestions */}
      {filteredSuggestions.length > 0 && (
        <section className="space-y-4">
          <div>
            <h3 className="text-lg font-bold text-[#102B4E]">
              Daily Activity Suggestions &amp; Education
            </h3>
            <p className="text-xs text-[#64748B]">
              Add any balanced walking, strength, stretching, or recovery guide directly to
              your weekly tracker.
            </p>
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            {filteredSuggestions.map((sug) => (
              <Card key={sug.id} className="flex flex-col justify-between p-5">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <Badge variant="navy" size="sm">
                      {sug.category}
                    </Badge>
                    <Badge variant="outline" size="sm">
                      {sug.difficulty}
                    </Badge>
                  </div>
                  <h4 className="mt-3 text-base font-bold text-[#102B4E]">{sug.title}</h4>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#64748B]">{sug.notes}</p>
                </div>
                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                  <span className="text-xs text-[#64748B]">
                    {sug.duration} &bull; {sug.schedule}
                  </span>
                  <Button
                    variant="secondary"
                    size="sm"
                    leftIcon={Plus}
                    onClick={() => handleAddSuggestion(sug)}
                  >
                    Add to Plan
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        </section>
      )}

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Create Weekly Exercise Routine"
        description="Set a realistic movement routine with difficulty and weekly session target."
      >
        <form onSubmit={handleCreate} className="space-y-4">
          <Input
            label="Routine Title"
            placeholder="e.g., Post-Dinner Neighborhood Walk"
            required
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <Dropdown
              label="Activity Type"
              options={CATEGORY_OPTIONS.filter((c) => c.value !== "all")}
              value={form.category}
              onChange={(val) => setForm({ ...form, category: val })}
            />
            <Dropdown
              label="Difficulty Level"
              options={DIFFICULTY_OPTIONS.filter((d) => d.value !== "all")}
              value={form.difficulty}
              onChange={(val) => setForm({ ...form, difficulty: val })}
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <Input
              label="Duration"
              value={form.duration}
              onChange={(e) => setForm({ ...form, duration: e.target.value })}
            />
            <Input
              label="Schedule"
              value={form.schedule}
              onChange={(e) => setForm({ ...form, schedule: e.target.value })}
            />
            <Input
              label="Weekly Target"
              type="number"
              min={1}
              max={14}
              value={form.targetSessionsPerWeek}
              onChange={(e) =>
                setForm({ ...form, targetSessionsPerWeek: Number(e.target.value) || 3 })
              }
            />
          </div>
          <Textarea
            label="Notes"
            rows={3}
            placeholder="Warm-up, stretching, or pacing reminders..."
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
          />
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="ghost" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" loading={saving}>
              Save Routine
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
