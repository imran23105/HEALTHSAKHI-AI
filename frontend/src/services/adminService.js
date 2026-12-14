import api from "./api";

export const fetchAdminStats = async () => {
  const { data } = await api.get("/admin/stats");
  return data;
};

export const fetchAdminLogs = async (params = {}) => {
  const { data } = await api.get("/admin/logs", { params });
  return data;
};

export const fetchAdminUsers = async (params = {}) => {
  const { data } = await api.get("/admin/users", { params });
  return data;
};

export const updateAdminUser = async (id, payload) => {
  const { data } = await api.patch(`/admin/users/${id}`, payload);
  return data;
};

export const fetchAdminConditions = async (params = {}) => {
  const { data } = await api.get("/admin/conditions", { params });
  return data;
};

export const createAdminCondition = async (payload) => {
  const { data } = await api.post("/admin/conditions", payload);
  return data;
};

export const updateAdminCondition = async (id, payload) => {
  const { data } = await api.put(`/admin/conditions/${id}`, payload);
  return data;
};

export const toggleAdminConditionPublish = async (id, published) => {
  const { data } = await api.patch(`/admin/conditions/${id}/publish`, { published });
  return data;
};

export const deleteAdminCondition = async (id) => {
  const { data } = await api.delete(`/admin/conditions/${id}`);
  return data;
};

export const fetchAdminArticles = async (params = {}) => {
  const { data } = await api.get("/admin/articles", { params });
  return data;
};

export const createAdminArticle = async (payload) => {
  const { data } = await api.post("/admin/articles", payload);
  return data;
};

export const updateAdminArticle = async (id, payload) => {
  const { data } = await api.put(`/admin/articles/${id}`, payload);
  return data;
};

export const toggleAdminArticlePublish = async (id, published) => {
  const { data } = await api.patch(`/admin/articles/${id}/publish`, { published });
  return data;
};

export const deleteAdminArticle = async (id) => {
  const { data } = await api.delete(`/admin/articles/${id}`);
  return data;
};

export const fetchAdminChallenges = async (params = {}) => {
  const { data } = await api.get("/admin/challenges", { params });
  return data;
};

export const createAdminChallenge = async (payload) => {
  const { data } = await api.post("/admin/challenges", payload);
  return data;
};

export const updateAdminChallenge = async (id, payload) => {
  const { data } = await api.put(`/admin/challenges/${id}`, payload);
  return data;
};

export const toggleAdminChallengePublish = async (id, published) => {
  const { data } = await api.patch(`/admin/challenges/${id}/publish`, { published });
  return data;
};

export const deleteAdminChallenge = async (id) => {
  const { data } = await api.delete(`/admin/challenges/${id}`);
  return data;
};
