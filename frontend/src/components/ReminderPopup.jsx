import { AlarmClock, BellRing, CheckCircle2, Clock, Play, Target, X } from 'lucide-react';
import { formatTime12 } from '../utils/timeUtils';

export default function ReminderPopup({
  popup,
  onStartTask,
  onCompleteTask,
  onSnooze,
  onDismiss,
}) {
  if (!popup || !popup.task) return null;

  const { task, kind, title, isDemo } = popup;

  const headerTone =
    kind === 'overdue'
      ? 'bg-rose-600'
      : kind === 'break'
        ? 'bg-emerald-600'
        : 'bg-indigo-600';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="reminder-popup-title"
    >
      <div className="w-full max-w-lg overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-slate-900">
        {/* Top Banner */}
        <div className={`flex items-center justify-between px-5 py-4 text-white ${headerTone}`}>
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/20">
              <BellRing className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-white/85">
                {isDemo
                  ? 'Demo Reminder Preview'
                  : kind === 'overdue'
                    ? 'Overdue Task Warning'
                    : kind === 'upcoming'
                      ? 'Upcoming Task Reminder (5 Min)'
                      : kind === 'break'
                        ? 'Scheduled Break Reminder'
                        : 'Task Start Reminder'}
              </p>
              <h2 id="reminder-popup-title" className="text-base font-bold">
                {title}
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={onDismiss}
            className="rounded-lg p-1.5 text-white/80 transition hover:bg-white/15 hover:text-white"
            aria-label="Close reminder"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body Details */}
        <div className="space-y-4 p-5">
          <div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">{task.title}</h3>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
              {task.description || 'Scheduled operational task in your daily workflow.'}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5 sm:grid-cols-3 dark:border-slate-800 dark:bg-slate-800/70">
            <div className="flex items-start gap-2">
              <Target className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600 dark:text-indigo-400" />
              <div>
                <p className="text-[11px] font-semibold uppercase text-slate-500 dark:text-slate-400">
                  Target
                </p>
                <p className="text-xs font-semibold text-slate-900 dark:text-white">
                  {task.target}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-2">
              <Clock className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600 dark:text-indigo-400" />
              <div>
                <p className="text-[11px] font-semibold uppercase text-slate-500 dark:text-slate-400">
                  Start Time
                </p>
                <p className="text-xs font-semibold text-slate-900 dark:text-white">
                  {formatTime12(task.startTime)}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-2">
              <AlarmClock className="mt-0.5 h-4 w-4 shrink-0 text-rose-500" />
              <div>
                <p className="text-[11px] font-semibold uppercase text-slate-500 dark:text-slate-400">
                  Deadline
                </p>
                <p className="text-xs font-semibold text-slate-900 dark:text-white">
                  {task.endTime ? formatTime12(task.endTime) : 'Same Window'}
                </p>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="grid grid-cols-1 gap-2.5 pt-1 sm:grid-cols-2">
            <button
              type="button"
              onClick={onStartTask}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-indigo-700"
            >
              <Play className="h-4 w-4" />
              Start Task
            </button>

            <button
              type="button"
              onClick={onCompleteTask}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-emerald-700"
            >
              <CheckCircle2 className="h-4 w-4" />
              Mark as Completed
            </button>

            <button
              type="button"
              onClick={() => onSnooze(5)}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              <AlarmClock className="h-4 w-4 text-amber-500" />
              Snooze for 5 Minutes
            </button>

            <button
              type="button"
              onClick={onDismiss}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800/50 dark:text-slate-300 dark:hover:bg-slate-700"
            >
              Dismiss
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
