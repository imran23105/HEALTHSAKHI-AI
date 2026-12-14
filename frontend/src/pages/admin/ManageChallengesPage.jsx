import { useCallback, useEffect, useState } from "react";
import { Edit2, Globe, GlobeLock, Plus, Search, Trash2 } from "lucide-react";
import {
  Badge,
  Button,
  Card,
  DataTable,
  Dropdown,
  ErrorState,
  Input,
  Modal,
  Textarea,
  notify,
} from "../../components/common";
import {
  createAdminChallenge,
  deleteAdminChallenge,
  fetchAdminChallenges,
  toggleAdminChallengePublish,
  updateAdminChallenge,
} from "../../services/adminService";
import { getApiErrorMessage } from "../../utils/formatters";

const DIFFICULTY_OPTIONS = [
  { label: "All Levels", value: "all" },
  { label: "Beginner", value: "beginner" },
  { label: "Moderate", value: "moderate" },
  { label: "Advanced", value: "advanced" },
];

const PUBLISH_OPTIONS = [
  { label: "All Publication States", value: "all" },
  { label: "Published", value: "true" },
  { label: "Unpublished", value: "false" },
];

export default function ManageChallengesPage() {
  const [challenges, setChallenges] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [query, setQuery] = useState("");
  const [difficultyFilter, setDifficultyFilter] = useState("all");
  const [publishedFilter, setPublishedFilter] = useState("all");
  const [modalOpen, setModalOpen] = useState(false);

  const [form, setForm] = useState({
    id: null,
    title: "",
    category: "Hydration",
    difficulty: "beginner",
    duration: 7,
    description: "",
    published: true,
  });
  const [saving, setSaving] = useState(false);

  const loadChallenges = useCallback(
    async (page = 1) => {
      setLoading(true);
      setError("");
      try {
        const res = await fetchAdminChallenges({
          page,
          limit: 10,
          difficulty: difficultyFilter,
          published: publishedFilter !== "all" ? publishedFilter : undefined,
          q: query.trim() || undefined,
        });
        setChallenges(Array.isArray(res?.items) ? res.items : []);
        if (res?.pagination) setPagination(res.pagination);
      } catch (err) {
        setChallenges([]);
        setError(getApiErrorMessage(err));
      } finally {
        setLoading(false);
      }
    },
    [difficultyFilter, publishedFilter, query]
  );

  useEffect(() => {
    loadChallenges(1);
  }, [loadChallenges]);

  const handleSave = async (event) => {
    event.preventDefault();
    if (!form.title.trim() || !form.description.trim()) {
      notify.error("Title and description are required.");
      return;
    }

    setSaving(true);
    try {
      const payload = {
        title: form.title.trim(),
        category: form.category.trim(),
        difficulty: form.difficulty,
        duration: Number(form.duration) || 7,
        description: form.description.trim(),
        published: form.published,
      };
      if (form.id) {
        await updateAdminChallenge(form.id, payload);
        notify.success("Challenge updated");
      } else {
        await createAdminChallenge(payload);
        notify.success("Challenge created");
      }
      setModalOpen(false);
      loadChallenges(pagination.page);
    } catch (err) {
      notify.error("Save failed", getApiErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleTogglePublish = async (row) => {
    const id = row.id || row._id;
    try {
      await toggleAdminChallengePublish(id, !row.published);
      notify.success(!row.published ? "Challenge published" : "Challenge unpublished");
      loadChallenges(pagination.page);
    } catch (err) {
      notify.error("Publish update failed", getApiErrorMessage(err));
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteAdminChallenge(id);
      notify.success("Challenge deleted");
      loadChallenges(pagination.page);
    } catch (err) {
      notify.error("Delete failed", getApiErrorMessage(err));
    }
  };

  const columns = [
    { key: "title", header: "Challenge Title" },
    {
      key: "category",
      header: "Category",
      render: (row) => (
        <Badge variant="primary" size="sm">
          {row.category}
        </Badge>
      ),
    },
    {
      key: "difficulty",
      header: "Difficulty",
      render: (row) => (
        <Badge variant="outline" size="sm" className="capitalize">
          {row.difficulty}
        </Badge>
      ),
    },
    {
      key: "duration",
      header: "Duration",
      render: (row) => `${row.duration || row.target} days`,
    },
    {
      key: "published",
      header: "Publication",
      render: (row) => (
        <Badge variant={row.published ? "success" : "outline"} size="sm">
          {row.published ? "Published" : "Unpublished"}
        </Badge>
      ),
    },
    {
      key: "actions",
      header: "Actions",
      render: (row) => (
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="sm"
            leftIcon={row.published ? GlobeLock : Globe}
            onClick={() => handleTogglePublish(row)}
          >
            {row.published ? "Unpublish" : "Publish"}
          </Button>
          <button
            type="button"
            onClick={() => {
              setForm({
                id: row.id || row._id,
                title: row.title,
                category: row.category,
                difficulty: String(row.difficulty || "beginner").toLowerCase(),
                duration: row.duration || row.target || 7,
                description: row.description || "",
                published: Boolean(row.published),
              });
              setModalOpen(true);
            }}
            aria-label={`Edit ${row.title}`}
            className="rounded-lg p-1.5 text-[#64748B] hover:bg-slate-100 hover:text-[#102B4E]"
          >
            <Edit2 className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => handleDelete(row.id || row._id)}
            aria-label={`Delete ${row.title}`}
            className="rounded-lg p-1.5 text-[#64748B] hover:bg-rose-50 hover:text-rose-600"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-[#102B4E]">Manage Daily Challenges</h2>
          <p className="text-sm text-[#64748B]">
            Create, edit, publish/unpublish, and maintain daily wellness challenge templates.
          </p>
        </div>
        <Button
          variant="primary"
          leftIcon={Plus}
          onClick={() => {
            setForm({
              id: null,
              title: "",
              category: "Hydration",
              difficulty: "beginner",
              duration: 7,
              description: "",
              published: true,
            });
            setModalOpen(true);
          }}
        >
          Add Challenge
        </Button>
      </div>

      {!loading && error && (
        <ErrorState
          title="Unable to fetch challenges"
          message={error}
          onRetry={() => loadChallenges(pagination.page)}
        />
      )}

      <Card className="p-4">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="lg:col-span-2">
            <Input
              label="Search challenges"
              placeholder="Search by title or category..."
              leftIcon={Search}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <Dropdown
            label="Difficulty"
            options={DIFFICULTY_OPTIONS}
            value={difficultyFilter}
            onChange={(val) => setDifficultyFilter(val)}
          />
          <Dropdown
            label="Publication"
            options={PUBLISH_OPTIONS}
            value={publishedFilter}
            onChange={(val) => setPublishedFilter(val)}
          />
        </div>
      </Card>

      <DataTable
        columns={columns}
        data={challenges}
        loading={loading}
        pagination={pagination}
        onPageChange={(p) => loadChallenges(p)}
        emptyTitle="No challenges found"
        emptyDescription="Adjust filters or create a new challenge template."
      />

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={form.id ? "Edit Challenge" : "Create Challenge"}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <Input
            label="Challenge Title"
            required
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
          />
          <div className="grid gap-4 sm:grid-cols-3">
            <Input
              label="Category"
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
            />
            <Dropdown
              label="Difficulty"
              options={DIFFICULTY_OPTIONS.filter((d) => d.value !== "all")}
              value={form.difficulty}
              onChange={(val) => setForm({ ...form, difficulty: val })}
            />
            <Input
              label="Duration (Days)"
              type="number"
              min={1}
              max={365}
              value={form.duration}
              onChange={(e) => setForm({ ...form, duration: Number(e.target.value) || 7 })}
            />
          </div>
          <Textarea
            label="Description"
            rows={3}
            required
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
          <label className="flex items-center gap-2 text-sm font-medium text-[#102B4E]">
            <input
              type="checkbox"
              checked={form.published}
              onChange={(e) => setForm({ ...form, published: e.target.checked })}
              className="h-4 w-4 rounded border-slate-300 text-[#16A36A]"
            />
            <span>Published for users</span>
          </label>
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="ghost" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" loading={saving}>
              Save Challenge
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
