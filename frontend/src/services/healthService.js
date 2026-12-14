import api from "./api";

export const fetchDashboardSummary = async () => {
  const { data } = await api.get("/health/dashboard");
  return data;
};

export const fetchConditions = async (params = {}) => {
  const { data } = await api.get("/health/conditions", { params });
  return data;
};

export const fetchConditionBySlug = async (slug) => {
  const { data } = await api.get(`/health/conditions/${slug}`);
  return data;
};

export const fetchConditionById = fetchConditionBySlug;

export const fetchArticles = async (params = {}) => {
  const { data } = await api.get("/health/articles", { params });
  return data;
};

export const fetchArticleById = async (id) => {
  const { data } = await api.get(`/health/articles/${id}`);
  return data;
};

export const fetchExercisePlans = async () => {
  const { data } = await api.get("/health/exercises");
  return data;
};

export const createExercisePlan = async (payload) => {
  const { data } = await api.post("/health/exercises", payload);
  return data;
};

export const toggleExerciseComplete = async (id, date) => {
  const { data } = await api.patch(`/health/exercises/${id}/complete`, date ? { date } : {});
  return data;
};

export const deleteExercisePlan = async (id) => {
  const { data } = await api.delete(`/health/exercises/${id}`);
  return data;
};

export const fetchNutritionGuides = async (params = {}) => {
  const { data } = await api.get("/health/nutrition", { params });
  return data;
};

export const fetchHealthProfile = async () => {
  const { data } = await api.get("/health/profile");
  return data;
};

export const updateHealthProfile = async (payload) => {
  const { data } = await api.put("/health/profile", payload);
  return data;
};
