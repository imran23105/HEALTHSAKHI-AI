import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Bell, BellRing, CalendarClock, Plus, ShieldAlert } from "lucide-react";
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
import ReminderCard from "../../components/reminders/ReminderCard";
import {
  completeReminder,
  createReminder,
  deleteReminder,
  fetchReminders,
  updateReminder,
} from "../../services/reminderService";
import { getApiErrorMessage } from "../../utils/formatters";
import {
  getNotificationPermission,
  parseTimeToMinutes,
  registerReminderServiceWorker,
  requestBrowserNotificationPermission,
  showReminderNotification,
} from "../../utils/notifications";

const TYPE_OPTIONS = [
  { label: "Medication", value: "medication" },
  { label: "Exercise", value: "exercise" },
  { label: "Water", value: "water" },
  { label: "Sleep", value: "sleep" },
  { label: "Doctor Appointments", value: "doctor_appointment" },
  { label: "General Wellness", value: "general_wellness" },
];

const FREQUENCY_OPTIONS = [
  { label: "Once", value: "once" },
  { label: "Daily", value: "daily" },
  { label: "Weekdays", value: "weekdays" },
  { label: "Weekly", value: "weekly" },
];

const todayInputDate = () => new Date().toISOString().slice(0, 10);

export default function RemindersPage() {
  const [reminders, setReminders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeTab, setActiveTab] = useState("upcoming");
  const [typeFilter, setTypeFilter] = useState("all");

  // Create form
  const [title, setTitle] = useState("");
  const [type, setType] = useState("water");
  const [date, setDate] = useState(todayInputDate);
  const [time, setTime] = useState("09:00");
  const [repeatFrequency, setRepeatFrequency] = useState("daily");
  const [instructions, setInstructions] = useState("");
  const [saving, setSaving] = useState(false);

  // Edit modal
  const [editing, setEditing] = useState(null);
  const [updating, setUpdating] = useState(false);

  // Browser notification state
  const [permission, setPermission] = useState(getNotificationPermission);
  const notifiedIdsRef = useRef(new Set());

  const loadReminders = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetchReminders();
      setReminders(Array.isArray(res?.items) ? res.items : []);
    } catch (err) {
      setReminders([]);
      setError(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadReminders();
    if (getNotificationPermission() === "granted") {
      registerReminderServiceWorker();
    }
  }, [loadReminders]);

  // Active tab periodic check for due reminders when browser permission is granted
  useEffect(() => {
    if (permission !== "granted") return undefined;

    const checkDue = () => {
      const now = new Date();
      const todayIso = now.toISOString().slice(0, 10);
      const nowMinutes = now.getHours() * 60 + now.getMinutes();

      reminders.forEach((rem) => {
        if (rem.completed) return;
        const remId = rem.id || rem._id;
        const key = `${remId}-${todayIso}`;
        if (notifiedIdsRef.current.has(key)) return;

        const targetMinutes = parseTimeToMinutes(rem.time);
        if (targetMinutes === null) return;
        if (nowMinutes >= targetMinutes && nowMinutes - targetMinutes <= 2) {
          notifiedIdsRef.current.add(key);
          showReminderNotification(
            `Arogya Guard Reminder: ${rem.title}`,
            rem.instructions || `Scheduled for ${rem.time}`,
            key
          );
        }
      });
    };

    const timer = setInterval(checkDue, 30000);
    return () => clearInterval(timer);
  }, [permission, reminders]);

  const handleRequestNotifications = async () => {
    const result = await requestBrowserNotificationPermission();
    setPermission(result);
    if (result === "granted") {
      notify.success("Browser notifications enabled");
    } else if (result === "denied") {
      notify.warning("Browser notifications blocked in browser settings");
    } else if (result === "unsupported") {
      notify.info("Notifications are not supported in this browser");
    }
  };

  const handleTestNotification = async () => {
    const sent = await showReminderNotification(
      "Arogya Guard Reminder Test",
      "Your reminder notifications are configured and active.",
      "test-notification"
    );
    if (sent) {
      notify.success("Test notification sent");
    } else {
      notify.error("Enable browser notifications first");
    }
  };

  const handleCreate = async (event) => {
    event.preventDefault();
    if (title.trim().length < 2) {
      notify.error("Enter a reminder title (at least 2 characters).");
      return;
    }
    setSaving(true);
    try {
      const created = await createReminder({
        title: title.trim(),
        type,
        date,
        time,
        repeatFrequency,
        instructions: instructions.trim(),
      });
      setReminders((prev) => [created, ...prev]);
      setTitle("");
      setInstructions("");
      notify.success("Reminder saved");
    } catch (err) {
      notify.error("Could not create reminder", getApiErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async (id, completed) => {
    try {
      const updated = await completeReminder(id, completed);
      setReminders((prev) =>
        prev.map((item) => ((item.id || item._id) === id ? updated : item))
      );
      notify.success(completed ? "Reminder marked completed" : "Reminder moved to upcoming");
    } catch (err) {
      notify.error("Update failed", getApiErrorMessage(err));
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteReminder(id);
      setReminders((prev) => prev.filter((item) => (item.id || item._id) !== id));
      notify.success("Reminder deleted");
    } catch (err) {
      notify.error("Delete failed", getApiErrorMessage(err));
    }
  };

  const openEditModal = (id) => {
    const found = reminders.find((r) => (r.id || r._id) === id);
    if (!found) return;
    setEditing({
      id,
      title: found.title,
      type: found.type || "general_wellness",
      date: found.date ? new Date(found.date).toISOString().slice(0, 10) : todayInputDate(),
      time: found.time || "09:00",
      repeatFrequency: found.repeatFrequency || "daily",
      instructions: found.instructions || "",
    });
  };

  const handleSaveEdit = async (event) => {
    event.preventDefault();
    if (!editing || editing.title.trim().length < 2) {
      notify.error("Enter a valid reminder title.");
      return;
    }
    setUpdating(true);
    try {
      const updated = await updateReminder(editing.id, {
        title: editing.title.trim(),
        type: editing.type,
        date: editing.date,
        time: editing.time,
        repeatFrequency: editing.repeatFrequency,
        instructions: editing.instructions.trim(),
      });
      setReminders((prev) =>
        prev.map((item) => ((item.id || item._id) === editing.id ? updated : item))
      );
      setEditing(null);
      notify.success("Reminder updated");
    } catch (err) {
      notify.error("Could not update reminder", getApiErrorMessage(err));
    } finally {
      setUpdating(false);
    }
  };

  const upcomingList = useMemo(
    () =>
      reminders.filter(
        (r) => !r.completed && (typeFilter === "all" || r.type === typeFilter)
      ),
    [reminders, typeFilter]
  );

  const historyList = useMemo(
    () =>
      reminders.filter(
        (r) =>
          (r.completed || (r.completionHistory?.length || 0) > 0) &&
          (typeFilter === "all" || r.type === typeFilter)
      ),
    [reminders, typeFilter]
  );

  const displayedList = activeTab === "upcoming" ? upcomingList : historyList;

  return (
    <div className="space-y-6">
      {/* Reliable Notification Strategy Card */}
      <Card variant="tinted" className="p-5">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <Bell className="h-4.5 w-4.5 text-[#16A36A]" aria-hidden="true" />
              <h2 className="text-sm font-bold text-[#102B4E]">
                Notification &amp; Background Scheduling
              </h2>
              <Badge
                variant={
                  permission === "granted"
                    ? "success"
                    : permission === "denied"
                    ? "danger"
                    : "outline"
                }
                size="sm"
              >
                Browser Permission: {permission}
              </Badge>
            </div>
            <p className="text-xs leading-relaxed text-[#64748B]">
              Enable browser notifications for Service Worker alerts while active, use the
              backend email scheduler (when SMTP is enabled in Settings), or export any
              reminder as a calendar <code className="font-mono">.ics</code> file for native
              phone/OS alerts even when the browser is closed.
            </p>
          </div>

          <div className="flex flex-wrap gap-2 shrink-0">
            {permission !== "granted" ? (
              <Button variant="primary" size="sm" onClick={handleRequestNotifications}>
                Enable Browser Notifications
              </Button>
            ) : (
              <Button variant="outline" size="sm" onClick={handleTestNotification}>
                Test Notification
              </Button>
            )}
          </div>
        </div>
      </Card>

      {!loading && error && (
        <ErrorState title="Unable to load reminders" message={error} onRetry={loadReminders} />
      )}

      {/* Create New Reminder Form */}
      <Card variant="elevated" className="p-6">
        <h2 className="text-base font-bold text-[#102B4E]">Create Smart Reminder</h2>
        <form onSubmit={handleCreate} className="mt-4 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="sm:col-span-2">
              <Input
                label="Reminder Title"
                placeholder="e.g., Morning water glass, 20-min walk, Doctor checkup"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>
            <Dropdown
              label="Reminder Type"
              options={TYPE_OPTIONS}
              value={type}
              onChange={(val) => setType(val)}
            />
            <Dropdown
              label="Repeat Frequency"
              options={FREQUENCY_OPTIONS}
              value={repeatFrequency}
              onChange={(val) => setRepeatFrequency(val)}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <Input
              label="Date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
            <Input
              label="Time"
              type="time"
              value={time}
              onChange={(e) => setTime(e.target.value)}
            />
            <Input
              label="Instructions / Notes (Optional)"
              placeholder={
                type === "medication"
                  ? "Enter exact prescriber-provided instructions"
                  : "Optional notes..."
              }
              value={instructions}
              onChange={(e) => setInstructions(e.target.value)}
            />
          </div>

          {type === "medication" && (
            <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50/70 p-3 text-xs text-amber-950">
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
              <p>
                <strong>Prescriber Instructions Only:</strong> Medication reminders must
                follow instructions provided by your clinician or pharmacist. Arogya Guard
                never independently prescribes doses.
              </p>
            </div>
          )}

          <div className="flex justify-end">
            <Button type="submit" variant="primary" leftIcon={Plus} loading={saving}>
              Save Reminder
            </Button>
          </div>
        </form>
      </Card>

      {/* Tabs: Upcoming vs Reminder History + Type filter */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setActiveTab("upcoming")}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-4 py-2 text-sm font-semibold transition-colors ${
              activeTab === "upcoming"
                ? "border-[#16A36A] bg-[#16A36A] text-white"
                : "border-slate-200 bg-white text-[#1F2937] hover:bg-[#F7FAF8]"
            }`}
          >
            <BellRing className="h-4 w-4" aria-hidden="true" />
            <span>Upcoming ({upcomingList.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("history")}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-4 py-2 text-sm font-semibold transition-colors ${
              activeTab === "history"
                ? "border-[#102B4E] bg-[#102B4E] text-white"
                : "border-slate-200 bg-white text-[#1F2937] hover:bg-[#F7FAF8]"
            }`}
          >
            <CalendarClock className="h-4 w-4" aria-hidden="true" />
            <span>Reminder History ({historyList.length})</span>
          </button>
        </div>

        <div className="w-full sm:w-56">
          <Dropdown
            options={[{ label: "All Types", value: "all" }, ...TYPE_OPTIONS]}
            value={typeFilter}
            onChange={(val) => setTypeFilter(val)}
          />
        </div>
      </div>

      {loading ? (
        <Card className="p-8">
          <Loader centered label="Loading reminders..." />
        </Card>
      ) : displayedList.length === 0 ? (
        <EmptyState
          icon={BellRing}
          title={
            activeTab === "upcoming"
              ? "No upcoming reminders"
              : "No completed reminder history yet"
          }
          description={
            activeTab === "upcoming"
              ? "Create a reminder above to schedule wellness, water, exercise, or medication prompts."
              : "Completed reminders will appear here."
          }
        />
      ) : (
        <div className="space-y-3">
          {displayedList.map((item) => (
            <ReminderCard
              key={item.id || item._id}
              {...item}
              onToggle={handleToggle}
              onEdit={openEditModal}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}

      {/* Edit Reminder Modal */}
      <Modal
        isOpen={Boolean(editing)}
        onClose={() => setEditing(null)}
        title="Update Reminder"
      >
        {editing && (
          <form onSubmit={handleSaveEdit} className="space-y-4">
            <Input
              label="Reminder Title"
              required
              value={editing.title}
              onChange={(e) => setEditing({ ...editing, title: e.target.value })}
            />
            <div className="grid gap-4 sm:grid-cols-2">
              <Dropdown
                label="Reminder Type"
                options={TYPE_OPTIONS}
                value={editing.type}
                onChange={(val) => setEditing({ ...editing, type: val })}
              />
              <Dropdown
                label="Repeat Frequency"
                options={FREQUENCY_OPTIONS}
                value={editing.repeatFrequency}
                onChange={(val) => setEditing({ ...editing, repeatFrequency: val })}
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="Date"
                type="date"
                value={editing.date}
                onChange={(e) => setEditing({ ...editing, date: e.target.value })}
              />
              <Input
                label="Time"
                type="time"
                value={editing.time}
                onChange={(e) => setEditing({ ...editing, time: e.target.value })}
              />
            </div>
            <Textarea
              label="Instructions / Notes"
              rows={2}
              value={editing.instructions}
              onChange={(e) => setEditing({ ...editing, instructions: e.target.value })}
            />
            <div className="flex justify-end gap-3 pt-2">
              <Button variant="ghost" onClick={() => setEditing(null)}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" loading={updating}>
                Save Changes
              </Button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
