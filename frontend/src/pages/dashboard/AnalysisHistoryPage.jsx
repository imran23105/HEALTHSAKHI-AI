import { useCallback, useEffect, useMemo, useState } from "react";
import { Eye, Search, Trash2 } from "lucide-react";
import {
  Badge,
  Button,
  Card,
  DataTable,
  Dropdown,
  ErrorState,
  Input,
  Modal,
  notify,
} from "../../components/common";
import AnalysisResult from "../../components/factChecker/AnalysisResult";
import {
  deleteAnalysisRecord,
  fetchAnalysisById,
  fetchAnalysisHistory,
} from "../../services/factCheckService";
import { formatShortDate, getApiErrorMessage } from "../../utils/formatters";

const TYPE_OPTIONS = [
  { label: "All Input Types", value: "all" },
  { label: "Text", value: "text" },
  { label: "Image", value: "image" },
  { label: "Screenshot", value: "screenshot" },
  { label: "Video", value: "video" },
  { label: "Public URL", value: "url" },
];

export default function AnalysisHistoryPage() {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [selectedReport, setSelectedReport] = useState(null);
  const [loadingReport, setLoadingReport] = useState(false);

  const loadHistory = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await fetchAnalysisHistory();
      setRecords(Array.isArray(data?.items) ? data.items : []);
    } catch (err) {
      setRecords([]);
      setError(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  const filteredRows = useMemo(() => {
    return records.filter((row) => {
      const matchesType = typeFilter === "all" || row.inputType === typeFilter;
      const q = query.trim().toLowerCase();
      const matchesQuery =
        !q ||
        (row.inputSummary || "").toLowerCase().includes(q) ||
        (row.overallSummary || "").toLowerCase().includes(q) ||
        (row.classifications || []).some((c) => c.toLowerCase().includes(q));
      return matchesType && matchesQuery;
    });
  }, [records, typeFilter, query]);

  const handleView = async (id) => {
    setLoadingReport(true);
    try {
      const res = await fetchAnalysisById(id);
      setSelectedReport(res?.item || res);
    } catch (err) {
      notify.error("Could not load report", getApiErrorMessage(err));
    } finally {
      setLoadingReport(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteAnalysisRecord(id);
      setRecords((prev) => prev.filter((item) => (item.id || item._id) !== id));
      if ((selectedReport?.id || selectedReport?._id) === id) {
        setSelectedReport(null);
      }
      notify.success("Analysis record deleted");
    } catch (err) {
      notify.error("Delete failed", getApiErrorMessage(err));
    }
  };

  const columns = [
    {
      key: "inputType",
      header: "Input",
      render: (row) => (
        <Badge variant="navy" size="sm">
          {String(row.inputType || "text").toUpperCase()}
        </Badge>
      ),
    },
    {
      key: "inputSummary",
      header: "Submitted Claim / Source",
      className: "max-w-md",
      render: (row) => (
        <p className="line-clamp-2 text-sm font-medium text-[#102B4E]">
          {row.inputSummary || "Fact-check analysis"}
        </p>
      ),
    },
    {
      key: "classifications",
      header: "Classification",
      render: (row) => (
        <div className="flex flex-wrap gap-1">
          {(row.classifications?.length ? row.classifications : [row.status || "completed"]).map(
            (c) => (
              <Badge key={c} variant="outline" size="sm">
                {c}
              </Badge>
            )
          )}
        </div>
      ),
    },
    {
      key: "createdAt",
      header: "Date",
      render: (row) => (
        <span className="text-xs text-[#64748B]">{formatShortDate(row.createdAt)}</span>
      ),
    },
    {
      key: "actions",
      header: "Actions",
      render: (row) => {
        const recordId = row.id || row._id;
        return (
          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="sm"
              leftIcon={Eye}
              loading={loadingReport}
              onClick={() => handleView(recordId)}
            >
              View
            </Button>
            <button
              type="button"
              onClick={() => handleDelete(recordId)}
              aria-label={`Delete analysis ${recordId}`}
              className="rounded-lg p-1.5 text-[#64748B] hover:bg-rose-50 hover:text-rose-600"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        );
      },
    },
  ];

  return (
    <div className="space-y-6">
      {!loading && error && (
        <ErrorState
          title="Unable to fetch analysis history"
          message={error}
          onRetry={loadHistory}
        />
      )}

      <Card className="p-4">
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="sm:col-span-2">
            <Input
              label="Search saved analyses"
              placeholder="Search by claim, classification, or URL..."
              leftIcon={Search}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <Dropdown
            label="Filter input type"
            options={TYPE_OPTIONS}
            value={typeFilter}
            onChange={(val) => setTypeFilter(val)}
          />
        </div>
      </Card>

      <DataTable
        columns={columns}
        data={filteredRows}
        loading={loading}
        emptyTitle="No saved fact-check history"
        emptyDescription="Verified analyses submitted in the AI Health Fact Checker will appear here."
      />

      <Modal
        isOpen={Boolean(selectedReport)}
        onClose={() => setSelectedReport(null)}
        title="Saved Fact-Check Report"
        size="xl"
      >
        <AnalysisResult result={selectedReport} />
      </Modal>
    </div>
  );
}
