import { DEFAULT_GLOBAL_SETTINGS, DEFAULT_PERSONAL_PREFS } from '../data/defaultSettings';
import { apiRequest } from './apiClient';
import { STORAGE_KEYS, storageService } from './storageService';

/**
 * Splits settings persistence cleanly:
 * - Personal UI preferences (`theme`, `soundEnabled`, `popupEnabled`) in LocalStorage.
 * - Global automation & office schedule settings in MongoDB Atlas (`/api/settings`).
 */
export const settingsService = {
  getPersonalPrefs() {
    const stored = storageService.get(STORAGE_KEYS.PERSONAL_PREFS, null);
    if (stored && typeof stored === 'object') {
      return {
        soundEnabled:
          stored.soundEnabled !== undefined
            ? Boolean(stored.soundEnabled)
            : DEFAULT_PERSONAL_PREFS.soundEnabled,
        popupEnabled:
          stored.popupEnabled !== undefined
            ? Boolean(stored.popupEnabled)
            : DEFAULT_PERSONAL_PREFS.popupEnabled,
        theme: stored.theme === 'dark' ? 'dark' : 'light',
      };
    }
    storageService.set(STORAGE_KEYS.PERSONAL_PREFS, DEFAULT_PERSONAL_PREFS);
    return DEFAULT_PERSONAL_PREFS;
  },

  savePersonalPrefs(prefs) {
    const sanitized = {
      soundEnabled: Boolean(prefs.soundEnabled),
      popupEnabled: Boolean(prefs.popupEnabled),
      theme: prefs.theme === 'dark' ? 'dark' : 'light',
    };
    storageService.set(STORAGE_KEYS.PERSONAL_PREFS, sanitized);
    return sanitized;
  },

  async getGlobalSettings() {
    try {
      const data = await apiRequest('/settings', { method: 'GET' });
      return { ...DEFAULT_GLOBAL_SETTINGS, ...(data.settings || {}) };
    } catch {
      return DEFAULT_GLOBAL_SETTINGS;
    }
  },

  async updateGlobalSettings(partial) {
    const data = await apiRequest('/settings', {
      method: 'PATCH',
      body: partial,
    });
    return data.settings;
  },
};
