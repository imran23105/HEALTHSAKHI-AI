import api, { setCsrfToken } from "./api";

export const fetchCsrfToken = async () => {
  const { data } = await api.get("/auth/csrf-token");
  if (data?.csrfToken) setCsrfToken(data.csrfToken);
  return data;
};

export const loginUser = async (payload) => {
  const { data } = await api.post("/auth/login", payload);
  return data;
};

export const registerUser = async (payload) => {
  const { data } = await api.post("/auth/register", payload);
  return data;
};

export const forgotPassword = async (payload) => {
  const { data } = await api.post("/auth/forgot-password", payload);
  return data;
};

export const resetPassword = async (payload) => {
  const { data } = await api.post("/auth/reset-password", payload);
  return data;
};

export const logoutUser = async () => {
  const { data } = await api.post("/auth/logout");
  setCsrfToken(null);
  return data;
};

export const fetchCurrentUser = async () => {
  const { data } = await api.get("/auth/me");
  return data;
};

export const fetchUserProfile = async () => {
  const { data } = await api.get("/users/profile");
  return data;
};

export const updateUserProfile = async (payload) => {
  const { data } = await api.put("/users/profile", payload);
  return data;
};

export const updateUserSettings = async (payload) => {
  const { data } = await api.put("/users/settings", payload);
  return data;
};

export const deleteUserAccount = async (payload) => {
  const { data } = await api.delete("/users/account", { data: payload });
  setCsrfToken(null);
  return data;
};

export const submitContactForm = async (payload) => {
  const { data } = await api.post("/contact", payload);
  return data;
};
