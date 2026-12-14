import api from "./api";

export const analyzeProduct = async (payload) => {
  const isFormData = payload instanceof FormData;
  const { data } = await api.post("/products/analyze", payload, {
    headers: isFormData ? { "Content-Type": "multipart/form-data" } : undefined,
    timeout: 60000,
  });
  return data;
};

export const fetchProductHistory = async (params = {}) => {
  const { data } = await api.get("/products/history", { params });
  return data;
};

export const fetchProductById = async (id) => {
  const { data } = await api.get(`/products/${id}`);
  return data;
};

export const deleteProductAnalysis = async (id) => {
  const { data } = await api.delete(`/products/${id}`);
  return data;
};
