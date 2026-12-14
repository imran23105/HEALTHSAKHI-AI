export const isNotificationSupported = () =>
  typeof window !== "undefined" && "Notification" in window;

export const getNotificationPermission = () =>
  isNotificationSupported() ? Notification.permission : "unsupported";

/**
 * Registers the Arogya Guard Service Worker if supported by the browser.
 */
export const registerReminderServiceWorker = async () => {
  if (typeof navigator === "undefined" || !("serviceWorker" in navigator)) {
    return null;
  }
  try {
    return await navigator.serviceWorker.register("/sw.js");
  } catch {
    return null;
  }
};

/**
 * Explicitly requests browser notification permission from the user.
 */
export const requestBrowserNotificationPermission = async () => {
  if (!isNotificationSupported()) {
    return "unsupported";
  }
  const result = await Notification.requestPermission();
  if (result === "granted") {
    await registerReminderServiceWorker();
  }
  return result;
};

/**
 * Dispatches a reminder notification via the Service Worker when available,
 * falling back to window.Notification.
 */
export const showReminderNotification = async (title, body, tag = "arogya-guard-reminder") => {
  if (!isNotificationSupported() || Notification.permission !== "granted") {
    return false;
  }

  const reg = await registerReminderServiceWorker();
  if (reg && reg.showNotification) {
    await reg.showNotification(title, {
      body,
      tag,
      data: { url: "/dashboard/reminders" },
    });
    return true;
  }

  new Notification(title, { body, tag });
  return true;
};

export const parseTimeToMinutes = (timeStr = "") => {
  const match = String(timeStr).trim().match(/^(\d{1,2}):(\d{2})(?:\s*(AM|PM))?$/i);
  if (!match) return null;
  let hours = Number(match[1]);
  const minutes = Number(match[2]);
  const meridiem = match[3]?.toUpperCase();
  if (meridiem === "PM" && hours < 12) hours += 12;
  if (meridiem === "AM" && hours === 12) hours = 0;
  return hours * 60 + minutes;
};
