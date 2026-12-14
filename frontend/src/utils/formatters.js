/**
 * Extracts a readable error message from an Axios error or generic Error.
 */
export const getApiErrorMessage = (
  error,
  fallback = "Unable to connect to the backend service. Verify the API server is running."
) => {
  if (!error) return fallback;
  if (error.response?.data?.message) return error.response.data.message;
  if (error.response?.status === 404) {
    return "This API endpoint is not yet implemented on the backend server.";
  }
  if (error.code === "ERR_NETWORK") {
    return "Backend API is unreachable. Ensure the Express server is running and accessible.";
  }
  return error.message || fallback;
};

export const formatFileSize = (bytes = 0) => {
  if (!bytes) return "0 B";
  const units = ["B", "KB", "MB", "GB"];
  const index = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  return `${(bytes / 1024 ** index).toFixed(index === 0 ? 0 : 1)} ${units[index]}`;
};

export const formatShortDate = (dateValue) => {
  if (!dateValue) return "—";
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return String(dateValue);
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
};
