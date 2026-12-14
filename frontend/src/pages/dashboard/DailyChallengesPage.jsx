import { useCallback, useEffect, useState } from "react";
import { Award, CheckCircle2, Flame, History, Trophy } from "lucide-react";
import {
  Badge,
  Card,
  EmptyState,
  ErrorState,
  Loader,
  notify,
} from "../../components/common";
import AchievementBadge from "../../components/challenges/AchievementBadge";
import ChallengeCard from "../../components/challenges/ChallengeCard";
import {
  fetchChallenges,
  fetchMyChallengeProgress,
  startChallenge,
  updateChallengeProgress,
} from "../../services/challengeService";
import { formatShortDate, getApiErrorMessage } from "../../utils/formatters";

export default function DailyChallengesPage() {
  const [challenges, setChallenges] = useState([]);
  const [myProgress, setMyProgress] = useState({
    active: [],
    completedHistory: [],
    overallLongestStreak: 0,
    achievements: [],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [chRes, progRes] = await Promise.all([
        fetchChallenges(),
        fetchMyChallengeProgress(),
      ]);
      setChallenges(Array.isArray(chRes?.items) ? chRes.items : []);
      setMyProgress({
        active: progRes?.active || [],
        completedHistory: progRes?.completedHistory || [],
        overallLongestStreak: progRes?.overallLongestStreak || 0,
        achievements: progRes?.achievements || [],
      });
    } catch (err) {
      setChallenges([]);
      setError(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleStart = async (id) => {
    try {
      await startChallenge(id);
      notify.success("Challenge started");
      loadData();
    } catch (err) {
      notify.error("Could not start challenge", getApiErrorMessage(err));
    }
  };

  const handleLogProgress = async (id) => {
    try {
      const res = await updateChallengeProgress(id);
      if (res?.alreadyCheckedInToday) {
        notify.info("Already checked in today for this challenge");
      } else if (res?.item?.status === "completed") {
        notify.success("Congratulations! Challenge completed.");
      } else {
        notify.success("Daily progress logged");
      }
      loadData();
    } catch (err) {
      notify.error("Could not log progress", getApiErrorMessage(err));
    }
  };

  const earnedBadgesCount = myProgress.achievements.filter((b) => b.earned).length;

  return (
    <div className="space-y-8">
      {/* Summary metrics */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="flex items-center gap-3.5 p-5">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-[#16A36A]">
            <Trophy className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <p className="text-xl font-extrabold text-[#102B4E]">
              {myProgress.active.length}
            </p>
            <p className="text-xs font-medium text-[#64748B]">Active Challenges</p>
          </div>
        </Card>

        <Card className="flex items-center gap-3.5 p-5">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
            <Flame className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <p className="text-xl font-extrabold text-[#102B4E]">
              {myProgress.overallLongestStreak} days
            </p>
            <p className="text-xs font-medium text-[#64748B]">Longest Streak</p>
          </div>
        </Card>

        <Card className="flex items-center gap-3.5 p-5">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#102B4E]/10 text-[#102B4E]">
            <Award className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <p className="text-xl font-extrabold text-[#102B4E]">
              {earnedBadgesCount} / {myProgress.achievements.length}
            </p>
            <p className="text-xs font-medium text-[#64748B]">Achievement Badges</p>
          </div>
        </Card>
      </div>

      {!loading && error && (
        <ErrorState title="Unable to load challenges" message={error} onRetry={loadData} />
      )}

      {/* Challenge Catalog */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold text-[#102B4E]">Daily Health Challenges</h2>
            <p className="text-xs text-[#64748B]">
              Start sustainable wellness challenges, log daily check-ins, and build streaks.
            </p>
          </div>
        </div>

        {loading ? (
          <Card className="p-8">
            <Loader centered label="Loading challenges..." />
          </Card>
        ) : challenges.length === 0 ? (
          <EmptyState
            icon={Trophy}
            title="No published challenges available"
            description="Run the backend seeder or add challenges from the Admin Console."
          />
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {challenges.map((ch) => (
              <ChallengeCard
                key={ch.id || ch._id}
                {...ch}
                onStart={handleStart}
                onLogProgress={handleLogProgress}
              />
            ))}
          </div>
        )}
      </section>

      {/* Achievement Badges */}
      <section className="space-y-4">
        <h2 className="text-lg font-bold text-[#102B4E]">Achievement Badges</h2>
        {myProgress.achievements.length === 0 ? (
          <EmptyState
            title="No achievement milestones yet"
            description="Start a challenge and log daily progress to unlock badges."
          />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {myProgress.achievements.map((b) => (
              <AchievementBadge key={b.id} {...b} />
            ))}
          </div>
        )}
      </section>

      {/* Completion History */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <History className="h-5 w-5 text-[#16A36A]" aria-hidden="true" />
          <h2 className="text-lg font-bold text-[#102B4E]">Completion History</h2>
        </div>

        {myProgress.completedHistory.length === 0 ? (
          <EmptyState
            title="No completed challenges yet"
            description="Completed challenges and their milestone dates will be recorded here."
          />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            {myProgress.completedHistory.map((item) => (
              <Card key={item.id} variant="tinted" className="p-4">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-4.5 w-4.5 text-[#16A36A]" aria-hidden="true" />
                    <p className="text-sm font-bold text-[#102B4E]">{item.title}</p>
                  </div>
                  <Badge variant="success" size="sm">
                    100%
                  </Badge>
                </div>
                <p className="mt-1 text-xs text-[#64748B]">
                  Completed {formatShortDate(item.completedAt)} &bull; Longest streak:{" "}
                  {item.longestStreak} days
                </p>
              </Card>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
