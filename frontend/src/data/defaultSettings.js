/**
 * Non-sensitive personal UI preferences (theme, reminder sound, popup toggle).
 */
export const DEFAULT_PERSONAL_PREFS = {
  soundEnabled: true,
  popupEnabled: true,
  theme: 'light',
};

/**
 * Default fallback shape for global automation settings before backend hydration.
 */
export const DEFAULT_GLOBAL_SETTINGS = {
  reminderMinutesBefore: 5,
  hourlyUpdateEnabled: true,
  hourlyUpdateIntervalMinutes: 60,
  workingDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
  officeStartTime: '10:00',
  officeEndTime: '19:00',
};

export const DEFAULT_SETTINGS = {
  ...DEFAULT_PERSONAL_PREFS,
  ...DEFAULT_GLOBAL_SETTINGS,
};
