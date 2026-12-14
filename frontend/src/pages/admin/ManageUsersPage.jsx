import { useCallback, useEffect, useState } from "react";
import { Edit2, Search, UserCheck, UserX } from "lucide-react";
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
import { fetchAdminUsers, updateAdminUser } from "../../services/adminService";
import { formatShortDate, getApiErrorMessage } from "../../utils/formatters";

const ROLE_OPTIONS = [
  { label: "All Roles", value: "all" },
  { label: "User", value: "user" },
  { label: "Admin", value: "admin" },
];

const STATUS_OPTIONS = [
  { label: "All Statuses", value: "all" },
  { label: "Active", value: "active" },
  { label: "Inactive", value: "inactive" },
];

export default function ManageUsersPage() {
  const [users, setUsers] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [query, setQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [editingUser, setEditingUser] = useState(null);
  const [saving, setSaving] = useState(false);

  const loadUsers = useCallback(
    async (page = 1) => {
      setLoading(true);
      setError("");
      try {
        const res = await fetchAdminUsers({
          page,
          limit: 10,
          role: roleFilter,
          status: statusFilter,
          q: query.trim() || undefined,
        });
        setUsers(Array.isArray(res?.items) ? res.items : []);
        if (res?.pagination) setPagination(res.pagination);
      } catch (err) {
        setUsers([]);
        setError(getApiErrorMessage(err));
      } finally {
        setLoading(false);
      }
    },
    [roleFilter, statusFilter, query]
  );

  useEffect(() => {
    loadUsers(1);
  }, [loadUsers]);

  const handleToggleActive = async (row) => {
    const nextActive = !row.isActive;
    try {
      await updateAdminUser(row.id, { isActive: nextActive });
      notify.success(nextActive ? "User activated" : "User deactivated");
      loadUsers(pagination.page);
    } catch (err) {
      notify.error("Status update failed", getApiErrorMessage(err));
    }
  };

  const handleSaveUser = async (event) => {
    event.preventDefault();
    if (!editingUser) return;
    setSaving(true);
    try {
      await updateAdminUser(editingUser.id, {
        role: editingUser.role,
        isActive: editingUser.status === "active",
      });
      notify.success("User access updated");
      setEditingUser(null);
      loadUsers(pagination.page);
    } catch (err) {
      notify.error("Update failed", getApiErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const columns = [
    { key: "name", header: "Name" },
    { key: "email", header: "Email" },
    {
      key: "role",
      header: "Role",
      render: (row) => (
        <Badge variant={row.role === "admin" ? "navy" : "outline"} size="sm">
          {row.role}
        </Badge>
      ),
    },
    {
      key: "status",
      header: "Status",
      render: (row) => (
        <Badge variant={row.isActive ? "success" : "danger"} size="sm">
          {row.isActive ? "Active" : "Inactive"}
        </Badge>
      ),
    },
    {
      key: "joined",
      header: "Joined",
      render: (row) => (
        <span className="text-xs text-[#64748B]">{formatShortDate(row.joined)}</span>
      ),
    },
    {
      key: "actions",
      header: "Actions",
      render: (row) => (
        <div className="flex items-center gap-1.5">
          <Button
            variant="ghost"
            size="sm"
            leftIcon={row.isActive ? UserX : UserCheck}
            onClick={() => handleToggleActive(row)}
          >
            {row.isActive ? "Deactivate" : "Activate"}
          </Button>
          <Button
            variant="outline"
            size="sm"
            leftIcon={Edit2}
            onClick={() => setEditingUser({ ...row })}
          >
            Edit
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-[#102B4E]">Manage Users</h2>
        <p className="text-sm text-[#64748B]">
          View basic account details and activation state. Private user health records are not
          exposed here.
        </p>
      </div>

      {!loading && error && (
        <ErrorState
          title="Unable to fetch users"
          message={error}
          onRetry={() => loadUsers(pagination.page)}
        />
      )}

      <Card className="p-4">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="lg:col-span-2">
            <Input
              label="Search users"
              placeholder="Search by name or email..."
              leftIcon={Search}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <Dropdown
            label="Role"
            options={ROLE_OPTIONS}
            value={roleFilter}
            onChange={(val) => setRoleFilter(val)}
          />
          <Dropdown
            label="Status"
            options={STATUS_OPTIONS}
            value={statusFilter}
            onChange={(val) => setStatusFilter(val)}
          />
        </div>
      </Card>

      <DataTable
        columns={columns}
        data={users}
        loading={loading}
        pagination={pagination}
        onPageChange={(p) => loadUsers(p)}
        emptyTitle="No users matched"
        emptyDescription="Try clearing your search or status filters."
      />

      <Modal
        isOpen={Boolean(editingUser)}
        onClose={() => setEditingUser(null)}
        title="Manage User Account"
        description={editingUser?.email}
      >
        {editingUser && (
          <form onSubmit={handleSaveUser} className="space-y-4">
            <div className="rounded-xl border border-slate-200 bg-[#F7FAF8] p-3 text-xs text-[#64748B]">
              <p>
                <strong className="text-[#102B4E]">Name:</strong> {editingUser.name}
              </p>
              <p className="mt-1">
                <strong className="text-[#102B4E]">Joined:</strong>{" "}
                {formatShortDate(editingUser.joined)}
              </p>
            </div>
            <Dropdown
              label="Account Role"
              options={ROLE_OPTIONS.filter((r) => r.value !== "all")}
              value={editingUser.role}
              onChange={(val) => setEditingUser({ ...editingUser, role: val })}
            />
            <Dropdown
              label="Account Status"
              options={STATUS_OPTIONS.filter((s) => s.value !== "all")}
              value={editingUser.status}
              onChange={(val) => setEditingUser({ ...editingUser, status: val })}
            />
            <div className="flex justify-end gap-3 pt-2">
              <Button variant="ghost" onClick={() => setEditingUser(null)}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" loading={saving}>
                Save Changes
              </Button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
