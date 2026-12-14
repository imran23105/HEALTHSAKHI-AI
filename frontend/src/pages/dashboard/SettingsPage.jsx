import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AlertTriangle, Save, Settings as SettingsIcon, Trash2 } from "lucide-react";
import {
  Badge,
  Button,
  Card,
  ErrorState,
  Input,
  Modal,
  notify,
} from "../../components/common";
import useAuth from "../../hooks/useAuth";
import { deleteUserAccount, updateUserSettings } from "../../services/authService";
import { getApiErrorMessage } from "../../utils/formatters";

export default function SettingsPage() {
  const { user, setUser } = useAuth();
  const navigate = useNavigate();

  const [emailReminders, setEmailReminders] = useState(
    user?.notificationPreferences?.emailReminders ?? true
  );
  const [weeklyDigest, setWeeklyDigest] = useState(
    user?.notificationPreferences?.weeklyDigest ?? false
  );
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [apiError, setApiError] = useState("");
  const [saving, setSaving] = useState(false);

  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deletePassword, setDeletePassword] = useState("");
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (user?.notificationPreferences) {
      setEmailReminders(Boolean(user.notificationPreferences.emailReminders));
      setWeeklyDigest(Boolean(user.notificationPreferences.weeklyDigest));
    }
  }, [user]);

  const handleSave = async (event) => {
    event.preventDefault();
    setApiError("");
    if (newPassword && newPassword.length < 8) {
      notify.error("New password must be at least 8 characters.");
      return;
    }
    if (newPassword && !currentPassword) {
      notify.error("Enter your current password to set a new password.");
      return;
    }

    setSaving(true);
    try {
      const res = await updateUserSettings({
        emailReminders,
        weeklyDigest,
        ...(newPassword ? { currentPassword, newPassword } : {}),
      });
      if (res?.user) {
        setUser(res.user);
      }
      notify.success("Settings updated");
      setCurrentPassword("");
      setNewPassword("");
    } catch (err) {
      const msg = getApiErrorMessage(err);
      setApiError(msg);
      notify.error("Could not save settings", msg);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteAccount = async (event) => {
    event.preventDefault();
    if (!deletePassword) {
      notify.error("Enter your password to confirm account deletion.");
      return;
    }

    setDeleting(true);
    try {
      await deleteUserAccount({ password: deletePassword });
      setUser(null);
      setDeleteModalOpen(false);
      notify.success("Account deleted", "Your account and personal records were removed.");
      navigate("/login", { replace: true });
    } catch (err) {
      notify.error("Account deletion failed", getApiErrorMessage(err));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <Card variant="elevated" className="p-6 sm:p-8">
        <div>
          <Badge variant="navy" icon={SettingsIcon}>
            Account Settings
          </Badge>
          <h2 className="mt-3 text-xl font-bold text-[#102B4E]">
            Notifications &amp; Password Security
          </h2>
          <p className="mt-1 text-sm text-[#64748B]">
            Signed in as {user?.email}
          </p>
        </div>

        {apiError && (
          <ErrorState className="mt-5" title="Unable to save settings" message={apiError} />
        )}

        <form onSubmit={handleSave} className="mt-6 space-y-6">
          <div className="space-y-3 rounded-2xl border border-slate-200 bg-[#F7FAF8] p-4">
            <label className="flex items-center justify-between gap-4 text-sm font-medium text-[#102B4E]">
              <span>Receive reminder notifications</span>
              <input
                type="checkbox"
                checked={emailReminders}
                onChange={(e) => setEmailReminders(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-[#16A36A] focus:ring-[#16A36A]"
              />
            </label>
            <label className="flex items-center justify-between gap-4 border-t border-slate-200/70 pt-3 text-sm font-medium text-[#102B4E]">
              <span>Weekly educational summary email</span>
              <input
                type="checkbox"
                checked={weeklyDigest}
                onChange={(e) => setWeeklyDigest(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-[#16A36A] focus:ring-[#16A36A]"
              />
            </label>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <Input
              label="Current Password"
              type="password"
              placeholder="Required when changing password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
            />
            <Input
              label="New Password"
              type="password"
              placeholder="At least 8 characters"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
            />
          </div>

          <div className="flex justify-end">
            <Button type="submit" variant="primary" leftIcon={Save} loading={saving}>
              Save Settings
            </Button>
          </div>
        </form>
      </Card>

      {/* Account deletion card */}
      <Card className="border-rose-200 bg-rose-50/40 p-6 sm:p-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-rose-700">
              <AlertTriangle className="h-5 w-5" aria-hidden="true" />
              <h3 className="text-base font-bold text-rose-950">Delete Account</h3>
            </div>
            <p className="text-sm text-rose-900/80">
              Permanently remove your account, health profile, saved analyses, reminders, and
              challenge progress. This action cannot be undone.
            </p>
          </div>
          <Button
            variant="danger"
            leftIcon={Trash2}
            onClick={() => setDeleteModalOpen(true)}
            className="shrink-0"
          >
            Delete Account
          </Button>
        </div>
      </Card>

      <Modal
        isOpen={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        title="Confirm Account Deletion"
        description="Enter your password to permanently delete your Arogya Guard account."
      >
        <form onSubmit={handleDeleteAccount} className="space-y-4">
          <Input
            label="Current Password"
            type="password"
            placeholder="Confirm your password"
            required
            value={deletePassword}
            onChange={(e) => setDeletePassword(e.target.value)}
          />
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="ghost" onClick={() => setDeleteModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="danger" loading={deleting}>
              Permanently Delete Account
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
