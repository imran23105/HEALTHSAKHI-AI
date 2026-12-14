import { useEffect, useState } from "react";
import { Save, UserCheck } from "lucide-react";
import {
  Badge,
  Button,
  Card,
  Dropdown,
  ErrorState,
  Input,
  Loader,
  Textarea,
  notify,
} from "../../components/common";
import useAuth from "../../hooks/useAuth";
import { fetchUserProfile, updateUserProfile } from "../../services/authService";
import { getApiErrorMessage } from "../../utils/formatters";

const ACTIVITY_LEVELS = [
  { label: "Mostly Sedentary", value: "sedentary" },
  { label: "Lightly Active", value: "light" },
  { label: "Moderately Active", value: "moderate" },
  { label: "Very Active", value: "active" },
];

const splitCsv = (str) =>
  str
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);

export default function HealthProfilePage() {
  const { user, setUser } = useAuth();
  const [name, setName] = useState(user?.name || "");
  const [ageRange, setAgeRange] = useState("");
  const [activityLevel, setActivityLevel] = useState("light");
  const [allergiesText, setAllergiesText] = useState("");
  const [healthPreferencesText, setHealthPreferencesText] = useState("");
  const [dietaryPreferencesText, setDietaryPreferencesText] = useState("");
  const [healthConcernsText, setHealthConcernsText] = useState("");

  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    const loadProfile = async () => {
      setLoading(true);
      setApiError("");
      try {
        const res = await fetchUserProfile();
        if (!active) return;
        if (res?.user) {
          setName(res.user.name || "");
          setUser(res.user);
        }
        const p = res?.profile;
        if (p) {
          setAgeRange(p.ageRange || "");
          setActivityLevel(p.activityLevel || "light");
          setAllergiesText((p.allergies || []).join(", "));
          setHealthPreferencesText((p.healthPreferences || []).join(", "));
          setDietaryPreferencesText((p.dietaryPreferences || []).join(", "));
          setHealthConcernsText((p.healthConcerns || []).join(", "));
        }
      } catch (err) {
        if (active) setApiError(getApiErrorMessage(err));
      } finally {
        if (active) setLoading(false);
      }
    };
    loadProfile();
    return () => {
      active = false;
    };
  }, [setUser]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (name.trim().length < 2) {
      notify.error("Name must be at least 2 characters.");
      return;
    }

    setSaving(true);
    setApiError("");
    try {
      const res = await updateUserProfile({
        name: name.trim(),
        ageRange: ageRange.trim(),
        activityLevel,
        allergies: splitCsv(allergiesText),
        healthPreferences: splitCsv(healthPreferencesText),
        dietaryPreferences: splitCsv(dietaryPreferencesText),
        healthConcerns: splitCsv(healthConcernsText),
      });
      if (res?.user) {
        setUser(res.user);
      }
      notify.success("Profile updated successfully");
    } catch (err) {
      const msg = getApiErrorMessage(err);
      setApiError(msg);
      notify.error("Profile update failed", msg);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <Card variant="elevated" className="p-6 sm:p-8">
        <div className="space-y-2">
          <Badge variant="primary" icon={UserCheck}>
            Personal Preferences
          </Badge>
          <h2 className="text-xl font-bold text-[#102B4E]">Health Profile</h2>
          <p className="text-sm text-[#64748B]">
            Manage your personal profile and lifestyle preferences stored securely in MongoDB.
          </p>
        </div>

        {apiError && (
          <ErrorState
            className="mt-5"
            title="Unable to sync profile"
            message={apiError}
          />
        )}

        {loading ? (
          <div className="py-10">
            <Loader centered label="Loading profile..." />
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-5">
            <div className="grid gap-5 sm:grid-cols-2">
              <Input
                label="Full Name"
                placeholder="Enter your name"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
              <Input
                label="Age Range (Optional)"
                placeholder="e.g., 25–34"
                value={ageRange}
                onChange={(e) => setAgeRange(e.target.value)}
              />
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <Dropdown
                label="Typical Activity Level"
                options={ACTIVITY_LEVELS}
                value={activityLevel}
                onChange={(val) => setActivityLevel(val)}
              />
              <Input
                label="Allergies (Comma-separated)"
                placeholder="e.g., Peanuts, Shellfish"
                value={allergiesText}
                onChange={(e) => setAllergiesText(e.target.value)}
              />
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <Input
                label="Health Preferences (Comma-separated)"
                placeholder="e.g., Sleep hygiene, Label literacy"
                value={healthPreferencesText}
                onChange={(e) => setHealthPreferencesText(e.target.value)}
              />
              <Input
                label="Dietary Preferences (Comma-separated)"
                placeholder="e.g., Vegetarian, Low added sugar"
                value={dietaryPreferencesText}
                onChange={(e) => setDietaryPreferencesText(e.target.value)}
              />
            </div>

            <Textarea
              label="Optional Self-Reported Health Concerns (Comma-separated)"
              rows={3}
              placeholder="e.g., Afternoon fatigue, mild seasonal allergies"
              value={healthConcernsText}
              onChange={(e) => setHealthConcernsText(e.target.value)}
            />

            <div className="flex justify-end">
              <Button type="submit" variant="primary" leftIcon={Save} loading={saving}>
                Save Health Profile
              </Button>
            </div>
          </form>
        )}
      </Card>
    </div>
  );
}
