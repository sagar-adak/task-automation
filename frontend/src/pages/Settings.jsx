import { Bell, Clock, Moon, Settings as SettingsIcon, Sun, Volume2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { useOutletContext } from 'react-router-dom';
import { useApp } from '../hooks/useApp';

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export default function Settings() {
  const { settings, updateSettings, role } = useApp();
  const isAdmin = role === 'Admin';
  const scheduler = useOutletContext();

  const toggleWorkingDay = (day) => {
    const exists = settings.workingDays.includes(day);
    const next = exists
      ? settings.workingDays.filter((d) => d !== day)
      : [...settings.workingDays, day];
    updateSettings({ workingDays: next });
    toast.success('Working days updated');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center gap-2">
          <SettingsIcon className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">
            {isAdmin ? 'Application Settings' : 'Personal Settings'}
          </h2>
        </div>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          {isAdmin
            ? 'Configure global reminder schedules in MongoDB Atlas and personal UI preferences'
            : 'Manage your personal notification, reminder sound, and appearance preferences'}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* Notifications & Audio */}
        <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3 dark:border-slate-800">
            <Bell className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Reminder & Notification Preferences
            </h3>
          </div>

          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-semibold text-slate-900 dark:text-white">
                Reminder Sound Effects
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Play audio alert when tasks start or become overdue
              </p>
            </div>
            <input
              type="checkbox"
              checked={settings.soundEnabled}
              onChange={(e) => {
                updateSettings({ soundEnabled: e.target.checked });
                if (e.target.checked && scheduler) scheduler.handleEnableSound();
              }}
              className="h-5 w-5 rounded border-slate-300 text-indigo-600"
            />
          </div>

          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-semibold text-slate-900 dark:text-white">
                Popup Task Notifications
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Display interactive modal popup for scheduled tasks
              </p>
            </div>
            <input
              type="checkbox"
              checked={settings.popupEnabled}
              onChange={(e) => updateSettings({ popupEnabled: e.target.checked })}
              className="h-5 w-5 rounded border-slate-300 text-indigo-600"
            />
          </div>

          {isAdmin && (
            <>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Upcoming Reminder Lead Time
                </label>
                <select
                  value={settings.reminderMinutesBefore}
                  onChange={(e) =>
                    updateSettings({ reminderMinutesBefore: Number(e.target.value) })
                  }
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                >
                  <option value={0}>Disabled (at start time only)</option>
                  <option value={5}>5 minutes before start</option>
                  <option value={10}>10 minutes before start</option>
                  <option value={15}>15 minutes before start</option>
                  <option value={30}>30 minutes before start</option>
                </select>
              </div>

              <div className="flex items-center justify-between pt-1">
                <div>
                  <p className="text-sm font-semibold text-slate-900 dark:text-white">
                    Hourly Work Update Reminders
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Prompt employees to submit progress periodically during shift
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={settings.hourlyUpdateEnabled}
                  onChange={(e) => updateSettings({ hourlyUpdateEnabled: e.target.checked })}
                  className="h-5 w-5 rounded border-slate-300 text-indigo-600"
                />
              </div>

              {settings.hourlyUpdateEnabled && (
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Work Update Interval
                  </label>
                  <select
                    value={settings.hourlyUpdateIntervalMinutes}
                    onChange={(e) =>
                      updateSettings({ hourlyUpdateIntervalMinutes: Number(e.target.value) })
                    }
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  >
                    <option value={30}>Every 30 minutes</option>
                    <option value={60}>Every 60 minutes (Hourly)</option>
                    <option value={90}>Every 90 minutes</option>
                    <option value={120}>Every 2 hours</option>
                  </select>
                </div>
              )}
            </>
          )}

          {scheduler && (
            <button
              type="button"
              onClick={scheduler.handleEnableSound}
              className="inline-flex items-center gap-2 rounded-xl border border-indigo-200 bg-indigo-50 px-3.5 py-2 text-xs font-semibold text-indigo-700 hover:bg-indigo-100 dark:border-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-300"
            >
              <Volume2 className="h-4 w-4" />
              Test & Unlock Browser Audio
            </button>
          )}
        </div>

        {/* Office Schedule & Appearance */}
        <div className="space-y-5">
          {isAdmin && (
            <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center gap-2 border-b border-slate-100 pb-3 dark:border-slate-800">
                <Clock className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Office Hours & Working Days (IST)
                </h3>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Office Start Time
                  </label>
                  <input
                    type="time"
                    value={settings.officeStartTime}
                    onChange={(e) => updateSettings({ officeStartTime: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Office End Time
                  </label>
                  <input
                    type="time"
                    value={settings.officeEndTime}
                    onChange={(e) => updateSettings({ officeEndTime: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                </div>
              </div>

              <div>
                <p className="mb-2 text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Working Days
                </p>
                <div className="flex flex-wrap gap-2">
                  {WEEKDAYS.map((day) => {
                    const active = settings.workingDays.includes(day);
                    return (
                      <button
                        key={day}
                        type="button"
                        onClick={() => toggleWorkingDay(day)}
                        className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                          active
                            ? 'bg-indigo-600 text-white'
                            : 'border border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
                        }`}
                      >
                        {day}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* Appearance */}
          <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-slate-900 dark:text-white">
                  Appearance Mode
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Switch between light SaaS theme and dark mode
                </p>
              </div>
              <div className="inline-flex rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
                <button
                  type="button"
                  onClick={() => updateSettings({ theme: 'light' })}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold ${
                    settings.theme === 'light'
                      ? 'bg-white text-indigo-700 shadow-xs'
                      : 'text-slate-500 dark:text-slate-300'
                  }`}
                >
                  <Sun className="h-3.5 w-3.5" />
                  Light
                </button>
                <button
                  type="button"
                  onClick={() => updateSettings({ theme: 'dark' })}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold ${
                    settings.theme === 'dark'
                      ? 'bg-indigo-600 text-white shadow-xs'
                      : 'text-slate-500'
                  }`}
                >
                  <Moon className="h-3.5 w-3.5" />
                  Dark
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
