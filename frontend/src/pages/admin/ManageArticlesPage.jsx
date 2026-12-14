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
  createAdminArticle,
  deleteAdminArticle,
  fetchAdminArticles,
  toggleAdminArticlePublish,
  updateAdminArticle,
} from "../../services/adminService";
import { formatShortDate, getApiErrorMessage } from "../../utils/formatters";

const STATUS_OPTIONS = [
  { label: "All Statuses", value: "all" },
  { label: "Published", value: "published" },
  { label: "Draft", value: "draft" },
];

const CATEGORY_OPTIONS = [
  { label: "All Categories", value: "all" },
  { label: "Nutrition Guide", value: "Nutrition Guide" },
  { label: "Media Literacy", value: "Media Literacy" },
  { label: "Label Reading", value: "Label Reading" },
  { label: "Clinical Visits", value: "Clinical Visits" },
];

const REVIEW_OPTIONS = [
  { label: "Draft (Unreviewed)", value: "draft" },
  { label: "In Review", value: "in_review" },
  { label: "Approved (Medically Reviewed)", value: "approved" },
];

export default function ManageArticlesPage() {
  const [articles, setArticles] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [query, setQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [modalOpen, setModalOpen] = useState(false);

  const [form, setForm] = useState({
    id: null,
    title: "",
    category: "Nutrition Guide",
    status: "published",
    reviewStatus: "draft",
    publishedAt: new Date().toISOString().slice(0, 10),
    readTime: "5 min",
    summary: "",
    content: "",
    references: [],
  });
  const [srcTitle, setSrcTitle] = useState("");
  const [srcName, setSrcName] = useState("");
  const [srcUrl, setSrcUrl] = useState("");
  const [saving, setSaving] = useState(false);

  const loadArticles = useCallback(
    async (page = 1) => {
      setLoading(true);
      setError("");
      try {
        const res = await fetchAdminArticles({
          page,
          limit: 10,
          category: categoryFilter,
          status: statusFilter,
          q: query.trim() || undefined,
        });
        setArticles(Array.isArray(res?.items) ? res.items : []);
        if (res?.pagination) setPagination(res.pagination);
      } catch (err) {
        setArticles([]);
        setError(getApiErrorMessage(err));
      } finally {
        setLoading(false);
      }
    },
    [categoryFilter, statusFilter, query]
  );

  useEffect(() => {
    loadArticles(1);
  }, [loadArticles]);

  const handleAddSource = () => {
    if (!srcTitle.trim()) return;
    setForm((prev) => ({
      ...prev,
      references: [
        ...prev.references,
        { title: srcTitle.trim(), source: srcName.trim(), url: srcUrl.trim() },
      ],
    }));
    setSrcTitle("");
    setSrcName("");
    setSrcUrl("");
  };

  const handleSave = async (event) => {
    event.preventDefault();
    if (!form.title.trim()) {
      notify.error("Article title is required.");
      return;
    }

    setSaving(true);
    try {
      const payload = {
        title: form.title.trim(),
        category: form.category,
        status: form.status,
        published: form.status === "published",
        publishedAt: form.publishedAt || undefined,
        reviewStatus: form.reviewStatus,
        readTime: form.readTime,
        summary: form.summary,
        content: form.content || form.summary || form.title,
        references: form.references,
      };
      if (form.id) {
        await updateAdminArticle(form.id, payload);
        notify.success("Article updated");
      } else {
        await createAdminArticle(payload);
        notify.success("Article created");
      }
      setModalOpen(false);
      loadArticles(pagination.page);
    } catch (err) {
      notify.error("Save failed", getApiErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleTogglePublish = async (row) => {
    const id = row.id || row._id;
    try {
      await toggleAdminArticlePublish(id, !row.published);
      notify.success(!row.published ? "Article published" : "Article unpublished");
      loadArticles(pagination.page);
    } catch (err) {
      notify.error("Publish update failed", getApiErrorMessage(err));
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteAdminArticle(id);
      notify.success("Article deleted");
      loadArticles(pagination.page);
    } catch (err) {
      notify.error("Delete failed", getApiErrorMessage(err));
    }
  };

  const columns = [
    { key: "title", header: "Article Title" },
    {
      key: "category",
      header: "Category",
      render: (row) => (
        <Badge variant="outline" size="sm">
          {row.category}
        </Badge>
      ),
    },
    {
      key: "reviewStatus",
      header: "Review & Date",
      render: (row) => (
        <div className="space-y-1">
          <Badge variant={row.reviewStatus === "approved" ? "success" : "warning"} size="sm">
            {row.reviewStatus || "draft"}
          </Badge>
          <p className="text-[11px] text-[#64748B]">
            {row.publishedAt ? formatShortDate(row.publishedAt) : "Not dated"}
          </p>
        </div>
      ),
    },
    {
      key: "references",
      header: "Sources",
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
            onClick={() => {
              setForm({
                id: row.id || row._id,
                title: row.title,
                category: row.category,
                status: row.published ? "published" : "draft",
                reviewStatus: row.reviewStatus || "draft",
                publishedAt: row.publishedAt
                  ? new Date(row.publishedAt).toISOString().slice(0, 10)
                  : new Date().toISOString().slice(0, 10),
                readTime: row.readTime || "5 min",
                summary: row.summary || "",
                content: row.content || "",
                references: Array.isArray(row.references) ? [...row.references] : [],
              });
              setSrcTitle("");
              setSrcName("");
              setSrcUrl("");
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
          <h2 className="text-xl font-bold text-[#102B4E]">Manage Educational Articles</h2>
          <p className="text-sm text-[#64748B]">
            Author, manage sources, track review dates, and publish/unpublish articles.
          </p>
        </div>
        <Button
          variant="primary"
          leftIcon={Plus}
          onClick={() => {
            setForm({
              id: null,
              title: "",
              category: "Nutrition Guide",
              status: "draft",
              reviewStatus: "draft",
              publishedAt: new Date().toISOString().slice(0, 10),
              readTime: "5 min",
              summary: "",
              content: "",
              references: [],
            });
            setModalOpen(true);
          }}
        >
          New Article
        </Button>
      </div>

      {!loading && error && (
        <ErrorState
          title="Unable to fetch articles"
          message={error}
          onRetry={() => loadArticles(pagination.page)}
        />
      )}

      <Card className="p-4">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="lg:col-span-2">
            <Input
              label="Search articles"
              placeholder="Search by title or category..."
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
            options={STATUS_OPTIONS}
            value={statusFilter}
            onChange={(val) => setStatusFilter(val)}
          />
        </div>
      </Card>

      <DataTable
        columns={columns}
        data={articles}
        loading={loading}
        pagination={pagination}
        onPageChange={(p) => loadArticles(p)}
        emptyTitle="No articles found"
        emptyDescription="Adjust filters or create a new educational article."
      />

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={form.id ? "Edit Article" : "Create Article"}
        size="lg"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <Input
            label="Article Title"
            required
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
          />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Dropdown
              label="Category"
              options={CATEGORY_OPTIONS.filter((c) => c.value !== "all")}
              value={form.category}
              onChange={(val) => setForm({ ...form, category: val })}
            />
            <Dropdown
              label="Publication"
              options={STATUS_OPTIONS.filter((s) => s.value !== "all")}
              value={form.status}
              onChange={(val) => setForm({ ...form, status: val })}
            />
            <Dropdown
              label="Review Status"
              options={REVIEW_OPTIONS}
              value={form.reviewStatus}
              onChange={(val) => setForm({ ...form, reviewStatus: val })}
            />
            <Input
              label="Review / Pub Date"
              type="date"
              value={form.publishedAt}
              onChange={(e) => setForm({ ...form, publishedAt: e.target.value })}
            />
          </div>
          <Input
            label="Short Summary"
            value={form.summary}
            onChange={(e) => setForm({ ...form, summary: e.target.value })}
          />
          <Textarea
            label="Article Content"
            rows={4}
            placeholder="Write educational guidance..."
            value={form.content}
            onChange={(e) => setForm({ ...form, content: e.target.value })}
          />

          {/* Manage Sources */}
          <div className="space-y-2 rounded-xl border border-slate-200 bg-[#F7FAF8] p-4">
            <p className="text-xs font-bold text-[#102B4E]">
              Article Sources ({form.references.length})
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
                placeholder="Source title"
                value={srcTitle}
                onChange={(e) => setSrcTitle(e.target.value)}
              />
              <Input
                placeholder="Organization (WHO, ICMR...)"
                value={srcName}
                onChange={(e) => setSrcName(e.target.value)}
              />
              <div className="flex gap-2">
                <Input
                  placeholder="https://..."
                  value={srcUrl}
                  onChange={(e) => setSrcUrl(e.target.value)}
                />
                <Button variant="secondary" size="sm" onClick={handleAddSource}>
                  Add
                </Button>
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <Button variant="ghost" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" loading={saving}>
              Save Article
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
