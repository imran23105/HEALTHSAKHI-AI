import api from "./api";

export const fetchReminders = async (params = {}) => {
  const { data } = await api.get("/reminders", { params });
  return data;
};

export const createReminder = async (payload) => {
  const { data } = await api.post("/reminders", payload);
  return data;
};

export const updateReminder = async (id, payload) => {
  const { data } = await api.put(`/reminders/${id}`, payload);
  return data;
};

export const completeReminder = async (id, completed) => {
  const { data } = await api.patch(`/reminders/${id}/complete`, { completed });
  return data;
};

export const toggleReminderStatus = completeReminder;

export const deleteReminder = async (id) => {
  const { data } = await api.delete(`/reminders/${id}`);
  return data;
};

export const getReminderIcsUrl = (id) => {
  const base = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
  return `${base}/reminders/${id}/ics`;
};
