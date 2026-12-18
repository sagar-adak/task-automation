/**
 * LocalStorage key restricted strictly to non-sensitive personal UI preferences.
 * No business data, user accounts, tokens, tasks, schedules, or notifications are stored here.
 */
export const STORAGE_KEYS = {
  PERSONAL_PREFS: 'sta_personal_prefs_v1',
};

function safeParse(raw, fallback) {
  if (raw === null || raw === undefined) return fallback;
  try {
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export const storageService = {
  get(key, fallback = null) {
    try {
      return safeParse(window.localStorage.getItem(key), fallback);
    } catch {
      return fallback;
    }
  },

  set(key, value) {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch {
      return false;
    }
  },

  remove(key) {
    try {
      window.localStorage.removeItem(key);
      return true;
    } catch {
      return false;
    }
  },
};
