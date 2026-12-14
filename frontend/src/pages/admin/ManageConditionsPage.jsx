import { useCallback, useEffect, useState } from "react";
import { Edit2, Globe, GlobeLock, Plus, Search, Trash2, X } from "lucide-react";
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
  createAdminCondition,
  deleteAdminCondition,
  fetchAdminConditions,
  toggleAdminConditionPublish,
  updateAdminCondition,
} from "../../services/adminService";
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

const PUBLISH_FILTER_OPTIONS = [
  { label: "All Publication States", value: "all" },
  { label: "Published", value: "true" },
  { label: "Unpublished", value: "false" },
];

const REVIEW_OPTIONS = [
  { label: "Draft (Unreviewed)", value: "draft" },
  { label: "In Review", value: "in_review" },
  { label: "Approved (Medically Reviewed)", value: "approved" },
  { label: "Archived", value: "archived" },
];

export default function ManageConditionsPage() {
  const [items, setItems] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [query, setQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [publishedFilter, setPublishedFilter] = useState("all");

  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    id: null,
    title: "",
    category: "Metabolic Health",
    description: "",
    reviewStatus: "draft",
    published: true,
    references: [],
  });
  const [newRefTitle, setNewRefTitle] = useState("");
  const [newRefSource, setNewRefSource] = useState("");
  const [newRefUrl, setNewRefUrl] = useState("");
  const [saving, setSaving] = useState(false);

  const loadConditions = useCallback(
    async (page = 1) => {
      setLoading(true);
      setError("");
      try {
        const res = await fetchAdminConditions({
          page,
          limit: 10,
          category: categoryFilter,
          published: publishedFilter !== "all" ? publishedFilter : undefined,
          q: query.trim() || undefined,
        });
        setItems(Array.isArray(res?.items) ? res.items : []);
        if (res?.pagination) setPagination(res.pagination);
      } catch (err) {
        setItems([]);
        setError(getApiErrorMessage(err));
      } finally {
        setLoading(false);
      }
    },
    [categoryFilter, publishedFilter, query]
  );

  useEffect(() => {
    loadConditions(1);
  }, [loadConditions]);

  const openCreate = () => {
    setForm({
      id: null,
      title: "",
      category: "Metabolic Health",
      description: "",
      reviewStatus: "draft",
      published: false,
      references: [],
    });
    setNewRefTitle("");
    setNewRefSource("");
    setNewRefUrl("");
    setModalOpen(true);
  };

  const openEdit = (row) => {
    setForm({
      id: row.id || row._id,
      title: row.title || "",
      category: row.category || "Metabolic Health",
      description: row.description || row.summary || "",
      reviewStatus: row.reviewStatus || "draft",
      published: Boolean(row.published),
      references: Array.isArray(row.references) ? [...row.references] : [],
    });
    setNewRefTitle("");
    setNewRefSource("");
    setNewRefUrl("");
    setModalOpen(true);
  };

  const handleAddReference = () => {
    if (!newRefTitle.trim()) return;
    setForm((prev) => ({
      ...prev,
      references: [
        ...prev.references,
        {
          title: newRefTitle.trim(),
          source: newRefSource.trim(),
          url: newRefUrl.trim(),
        },
      ],
    }));
    setNewRefTitle("");
    setNewRefSource("");
    setNewRefUrl("");
  };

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
        category: form.category,
        description: form.description.trim(),
        overview: form.description.trim(),
        reviewStatus: form.reviewStatus,
        published: form.published,
        references: form.references,
      };
      if (form.id) {
        await updateAdminCondition(form.id, payload);
        notify.success("Condition guide updated");
      } else {
        await createAdminCondition(payload);
        notify.success("Condition guide created");
      }
      setModalOpen(false);
      loadConditions(pagination.page);
    } catch (err) {
      notify.error("Save failed", getApiErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleTogglePublish = async (row) => {
    const id = row.id || row._id;
    try {
      await toggleAdminConditionPublish(id, !row.published);
      notify.success(!row.published ? "Condition published" : "Condition unpublished");
      loadConditions(pagination.page);
    } catch (err) {
      notify.error("Publish update failed", getApiErrorMessage(err));
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteAdminCondition(id);
      notify.success("Condition deleted");
      loadConditions(pagination.page);
    } catch (err) {
      notify.error("Delete failed", getApiErrorMessage(err));
    }
  };

  const columns = [
    { key: "title", header: "Condition Title" },
    {
      key: "category",
      header: "Category",
      render: (row) => (
        <Badge variant="navy" size="sm">
          {row.category}
        </Badge>
      ),
    },
    {
      key: "reviewStatus",
      header: "Review Status",
      render: (row) => (
        <Badge variant={row.reviewStatus === "approved" ? "success" : "warning"} size="sm">
          {row.reviewStatus || "draft"}
        </Badge>
      ),
    },
    {
      key: "references",
      header: "References",
      render: (row) => (
        <span className="text-xs text-[#64748B]">{(row.references || []).length} sources</span>
      ),
    },
    {
      key: "published",
      header: "Publication",
      render: (row) => (
        <Badge variant={row.published ? "primary" : "outline"} size="sm">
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
            onClick={() => openEdit(row)}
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
          <h2 className="text-xl font-bold text-[#102B4E]">Manage Health Conditions</h2>
          <p className="text-sm text-[#64748B]">
            Create, edit, publish/unpublish, and manage medical references &amp; review status.
          </p>
        </div>
        <Button variant="primary" leftIcon={Plus} onClick={openCreate}>
          Add Condition
        </Button>
      </div>

      {!loading && error && (
        <ErrorState
          title="Unable to fetch conditions"
          message={error}
          onRetry={() => loadConditions(pagination.page)}
        />
      )}

      <Card className="p-4">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="lg:col-span-2">
            <Input
              label="Search conditions"
              placeholder="Search by title or overview..."
              leftIcon={Search}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <Dropdown
            label="Category"
            options={CATEGORY_OPTIONS}
            value={categoryFilter}
            onChange={(val) => setCategoryFilter(val)}
          />
          <Dropdown
            label="Publication"
            options={PUBLISH_FILTER_OPTIONS}
            value={publishedFilter}
            onChange={(val) => setPublishedFilter(val)}
          />
        </div>
      </Card>

      <DataTable
        columns={columns}
        data={items}
        loading={loading}
        pagination={pagination}
        onPageChange={(p) => loadConditions(p)}
        emptyTitle="No condition guides found"
        emptyDescription="Adjust filters or create a new condition guide."
      />

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={form.id ? "Edit Condition Guide" : "New Condition Guide"}
        size="lg"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <Input
            label="Condition Title"
            required
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <Dropdown
              label="Category"
              options={CATEGORY_OPTIONS.filter((c) => c.value !== "all")}
              value={form.category}
              onChange={(val) => setForm({ ...form, category: val })}
            />
            <Dropdown
              label="Medical Review Status"
              options={REVIEW_OPTIONS}
              value={form.reviewStatus}
              onChange={(val) => setForm({ ...form, reviewStatus: val })}
            />
          </div>
          <Textarea
            label="Educational Overview"
            rows={4}
            required
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />

          {/* Manage References */}
          <div className="space-y-2 rounded-xl border border-slate-200 bg-[#F7FAF8] p-4">
            <p className="text-xs font-bold text-[#102B4E]">
              References ({form.references.length})
            </p>
            {form.references.map((ref, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between gap-2 rounded-lg bg-white px-3 py-2 text-xs"
              >
                <span className="truncate">
                  {ref.source ? `[${ref.source}] ` : ""}
                  {ref.title}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setForm((prev) => ({
                      ...prev,
                      references: prev.references.filter((_, i) => i !== idx),
                    }))
                  }
                  className="text-rose-600 hover:text-rose-800"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
            <div className="grid gap-2 pt-2 sm:grid-cols-3">
              <Input
                placeholder="Reference title"
                value={newRefTitle}
                onChange={(e) => setNewRefTitle(e.target.value)}
              />
              <Input
                placeholder="Source (WHO, NICE...)"
                value={newRefSource}
                onChange={(e) => setNewRefSource(e.target.value)}
              />
              <div className="flex gap-2">
                <Input
                  placeholder="https://..."
                  value={newRefUrl}
                  onChange={(e) => setNewRefUrl(e.target.value)}
                />
                <Button variant="secondary" size="sm" onClick={handleAddReference}>
                  Add
                </Button>
              </div>
            </div>
          </div>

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
              Save Condition
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
