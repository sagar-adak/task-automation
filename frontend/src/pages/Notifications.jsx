import {
  AlertTriangle,
  Bell,
  CheckCheck,
  CheckCircle2,
  Clock,
  Coffee,
  MessageSquareText,
  Play,
  Trash2,
  Volume2,
  Zap,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import ConfirmDialog from '../components/ConfirmDialog';
import { useApp } from '../hooks/useApp';
import { formatTimestampIST } from '../utils/timeUtils';

const TYPE_META = {
  task_start: {
    label: 'Task Start',
    icon: Play,
    badge: 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300',
  },
  upcoming: {
    label: 'Upcoming',
    icon: Clock,
    badge: 'bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300',
  },
  overdue: {
    label: 'Overdue Warning',
    icon: AlertTriangle,
    badge: 'bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300',
  },
  break: {
    label: 'Break Reminder',
    icon: Coffee,
    badge: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300',
  },
  hourly_update: {
    label: 'Hourly Update',
    icon: MessageSquareText,
    badge: 'bg-violet-50 text-violet-700 dark:bg-violet-950/60 dark:text-violet-300',
  },
  task_completed: {
    label: 'Completed',
    icon: CheckCircle2,
    badge: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300',
  },
};

export default function Notifications() {
  const {
    notifications,
    unreadCount,
    markNotificationRead,
    markAllNotificationsRead,
    clearNotifications,
  } = useApp();

  const scheduler = useOutletContext();
  const [typeFilter, setTypeFilter] = useState('all');
  const [confirmClear, setConfirmClear] = useState(false);

  const filtered = useMemo(() => {
    if (typeFilter === 'all') return notifications;
    if (typeFilter === 'unread') return notifications.filter((n) => !n.read);
    return notifications.filter((n) => n.type === typeFilter);
  }, [notifications, typeFilter]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:flex-row lg:items-center dark:border-slate-800 dark:bg-slate-900">
        <div>
          <div className="flex items-center gap-2">
            <Bell className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">
              Notification Center
            </h2>
            {unreadCount > 0 && (
              <span className="rounded-full bg-indigo-600 px-2.5 py-0.5 text-xs font-bold text-white">
                {unreadCount} unread
              </span>
            )}
          </div>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Automated task start, upcoming, break, overdue, and hourly work update history
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {scheduler && (
            <>
              <button
                type="button"
                onClick={scheduler.handleEnableSound}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                <Volume2 className="h-3.5 w-3.5 text-indigo-600" />
                {scheduler.soundUnlocked ? 'Sound Enabled' : 'Enable Sound'}
              </button>
              <button
                type="button"
                onClick={scheduler.triggerTestReminder}
                className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
              >
                <Zap className="h-3.5 w-3.5" />
                Test Reminder
              </button>
            </>
          )}

          <button
            type="button"
            onClick={markAllNotificationsRead}
            disabled={unreadCount === 0}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            <CheckCheck className="h-3.5 w-3.5 text-emerald-600" />
            Mark All Read
          </button>

          <button
            type="button"
            onClick={() => setConfirmClear(true)}
            disabled={notifications.length === 0}
            className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100 disabled:opacity-40 dark:border-rose-900 dark:bg-rose-950/50 dark:text-rose-300"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Clear History
          </button>
        </div>
      </div>

      {/* Category Filter Pills */}
      <div className="flex flex-wrap gap-2">
        {[
          { key: 'all', label: `All (${notifications.length})` },
          { key: 'unread', label: `Unread (${unreadCount})` },
          { key: 'task_start', label: 'Task Starts' },
          { key: 'upcoming', label: 'Upcoming (5m)' },
          { key: 'overdue', label: 'Overdue Warnings' },
          { key: 'break', label: 'Breaks' },
          { key: 'hourly_update', label: 'Hourly Updates' },
          { key: 'task_completed', label: 'Completed' },
        ].map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setTypeFilter(tab.key)}
            className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
              typeFilter === tab.key
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Notifications List */}
      <div className="space-y-3">
        {filtered.map((item) => {
          const meta = TYPE_META[item.type] || TYPE_META.task_start;
          const Icon = meta.icon;

          return (
            <div
              key={item.id}
              onClick={() => !item.read && markNotificationRead(item.id)}
              className={`flex cursor-pointer flex-col justify-between gap-3 rounded-2xl border p-4 transition sm:flex-row sm:items-center ${
                item.read
                  ? 'border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900'
                  : 'border-indigo-200 bg-indigo-50/50 shadow-xs dark:border-indigo-800 dark:bg-indigo-950/25'
              }`}
            >
              <div className="flex items-start gap-3.5">
                <div className={`mt-0.5 rounded-xl p-2.5 ${meta.badge}`}>
                  <Icon className="h-4 w-4" />
                </div>

                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`rounded-md px-2 py-0.5 text-[11px] font-semibold ${meta.badge}`}>
                      {meta.label}
                    </span>
                    {!item.read && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-indigo-600 px-2 py-0.5 text-[10px] font-bold text-white">
                        Unread
                      </span>
                    )}
                    <span className="text-xs text-slate-400">
                      {formatTimestampIST(item.timestamp)} IST
                    </span>
                  </div>

                  <h3 className="mt-1.5 text-sm font-bold text-slate-900 dark:text-white">
                    {item.title}
                  </h3>
                  <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">
                    {item.message}
                  </p>
                </div>
              </div>

              {!item.read && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    markNotificationRead(item.id);
                  }}
                  className="shrink-0 self-start rounded-xl border border-indigo-200 bg-white px-3 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-50 sm:self-center dark:border-indigo-800 dark:bg-slate-800 dark:text-indigo-300"
                >
                  Mark Read
                </button>
              )}
            </div>
          );
        })}

        {filtered.length === 0 && (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400">
            {notifications.length === 0
              ? 'No notifications.'
              : 'No notifications found in this category.'}
          </div>
        )}
      </div>

      <ConfirmDialog
        open={confirmClear}
        title="Clear Notification History?"
        message="All saved notifications will be removed from your notification history."
        confirmLabel="Clear All"
        onCancel={() => setConfirmClear(false)}
        onConfirm={() => {
          clearNotifications();
          setConfirmClear(false);
        }}
      />
    </div>
  );
}
