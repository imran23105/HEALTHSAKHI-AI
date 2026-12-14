import api from "./api";

export const analyzeFactCheck = async (payload) => {
  const isFormData = payload instanceof FormData;
  const { data } = await api.post("/fact-check/analyze", payload, {
    headers: isFormData ? { "Content-Type": "multipart/form-data" } : undefined,
    timeout: 60000,
  });
  return data;
};

export const analyzeClaimText = async (payload) => {
  return analyzeFactCheck({ inputType: "text", ...payload });
};

export const analyzeClaimUrl = async (payload) => {
  return analyzeFactCheck({ inputType: "url", ...payload });
};

export const analyzeClaimMedia = async (formData) => {
  return analyzeFactCheck(formData);
};

export const fetchAnalysisHistory = async (params = {}) => {
  const { data } = await api.get("/fact-check/history", { params });
  return data;
};

export const fetchAnalysisById = async (id) => {
  const { data } = await api.get(`/fact-check/${id}`);
  return data;
};

export const deleteAnalysisRecord = async (id) => {
  const { data } = await api.delete(`/fact-check/${id}`);
  return data;
};
