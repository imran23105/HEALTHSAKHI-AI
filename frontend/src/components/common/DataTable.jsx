import { ChevronLeft, ChevronRight } from "lucide-react";
import Button from "./Button";
import { Loader } from "./Loader";
import { EmptyState } from "./StateBanner";

/**
 * Responsive data table component with loading, empty state, and optional pagination controls.
 */
export default function DataTable({
  columns = [],
  data = [],
  loading = false,
  emptyTitle = "No records available",
  emptyDescription = "Adjust your search or filters, or add a new item.",
  rowKey = "id",
  pagination,
  onPageChange,
}) {
  if (loading) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-8">
        <Loader centered label="Loading records..." />
      </div>
    );
  }

  if (!data || data.length === 0) {
    return <EmptyState title={emptyTitle} description={emptyDescription} />;
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
          <thead className="bg-[#F7FAF8] text-xs font-semibold tracking-wide text-[#64748B] uppercase">
            <tr>
              {columns.map((col) => (
                <th key={col.key} scope="col" className="px-5 py-3.5 whitespace-nowrap">
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 bg-white">
            {data.map((row, idx) => (
              <tr
                key={row[rowKey] ?? row._id ?? idx}
                className="transition-colors hover:bg-[#F7FAF8]/70"
              >
                {columns.map((col) => (
                  <td
                    key={col.key}
                    className={`px-5 py-4 align-middle text-[#1F2937] ${col.className || ""}`}
                  >
                    {col.render ? col.render(row) : row[col.key]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {pagination && pagination.total > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 bg-[#F7FAF8] px-5 py-3 text-xs text-[#64748B]">
          <span>
            Showing page <strong className="text-[#102B4E]">{pagination.page}</strong> of{" "}
            <strong className="text-[#102B4E]">{pagination.totalPages}</strong> (
            {pagination.total} total)
          </span>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              leftIcon={ChevronLeft}
              disabled={pagination.page <= 1}
              onClick={() => onPageChange?.(pagination.page - 1)}
            >
              Previous
            </Button>
            <Button
              variant="outline"
              size="sm"
              rightIcon={ChevronRight}
              disabled={pagination.page >= pagination.totalPages}
              onClick={() => onPageChange?.(pagination.page + 1)}
            >
              Next
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
