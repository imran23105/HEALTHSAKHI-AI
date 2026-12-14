import api from "./api";

export const fetchChallenges = async (params = {}) => {
  const { data } = await api.get("/challenges", { params });
  return data;
};

export const fetchChallengeById = async (id) => {
  const { data } = await api.get(`/challenges/${id}`);
  return data;
};

export const startChallenge = async (id) => {
  const { data } = await api.post(`/challenges/${id}/start`);
  return data;
};

export const updateChallengeProgress = async (id, payload = {}) => {
  const { data } = await api.patch(`/challenges/${id}/progress`, payload);
  return data;
};

export const fetchMyChallengeProgress = async () => {
  const { data } = await api.get("/challenges/my-progress");
  return data;
};

export const joinChallenge = startChallenge;
export const completeChallengeStep = updateChallengeProgress;

export const fetchAchievements = async () => {
  const { data } = await api.get("/challenges/achievements");
  return data;
};
