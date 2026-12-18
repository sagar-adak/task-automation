import { CheckCircle2, Edit3, Play, Repeat, Target, Trash2 } from 'lucide-react';
import { formatTime12 } from '../../utils/timeUtils';
import { PriorityBadge, StatusBadge } from '../TaskBadges';

/**
 * Displays a single task card with schedule metadata, target progress bar, and quick actions.
 */
export default function TaskCard({
  task,
  isAdmin = false,
  onEdit,
  onDelete,
  onStart,
  onComplete,
  onUpdateProgress,
}) {
  const achievementPercentage = Math.min(
    100,
    Math.round(((task.achievedCount || 0) / Math.max(1, task.targetCount || 1)) * 100),
  );

  return (
    <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition hover:border-indigo-200 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-800">
      <div>
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge status={task.status} />
            <PriorityBadge priority={task.priority} />
            <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
              <Repeat className="h-3 w-3" />
              {task.recurrence}
            </span>
          </div>

          {isAdmin && (
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => onEdit(task)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-indigo-600 dark:hover:bg-slate-800"
                title="Edit task"
              >
                <Edit3 className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => onDelete(task)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/50"
                title="Delete task"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>

        <h3 className="mt-3 text-base font-bold text-slate-900 dark:text-white">{task.title}</h3>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{task.description}</p>

        <div className="mt-4 grid grid-cols-2 gap-3 rounded-xl bg-slate-50 p-3 text-xs dark:bg-slate-800/70">
          <div>
            <span className="text-slate-500 dark:text-slate-400">Schedule (IST)</span>
            <p className="mt-0.5 font-semibold text-slate-900 dark:text-white">
              {formatTime12(task.startTime)}
              {task.endTime ? ` - ${formatTime12(task.endTime)}` : ''}
            </p>
          </div>
          <div>
            <span className="text-slate-500 dark:text-slate-400">Assigned To</span>
            <p className="mt-0.5 font-semibold text-slate-900 dark:text-white">
              {task.assignedEmployeeName}
            </p>
          </div>
          <div>
            <span className="text-slate-500 dark:text-slate-400">Target</span>
            <p className="mt-0.5 font-semibold text-slate-900 dark:text-white">{task.target}</p>
          </div>
          <div>
            <span className="text-slate-500 dark:text-slate-400">Reminder Lead</span>
            <p className="mt-0.5 font-semibold text-slate-900 dark:text-white">
              {task.reminderMinutesBefore ?? 5} min before
            </p>
          </div>
        </div>

        {/* Target Achievement Progress */}
        <div className="mt-3">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-slate-600 dark:text-slate-300">
              Target Achievement: {task.achievedCount || 0} / {task.targetCount || 1}{' '}
              {task.targetUnit}
            </span>
            <span className="font-bold text-indigo-600 dark:text-indigo-400">
              {achievementPercentage}%
            </span>
          </div>
          <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
            <div
              className={`h-full rounded-full transition-all ${
                task.status === 'Completed' ? 'bg-emerald-500' : 'bg-indigo-600'
              }`}
              style={{ width: `${achievementPercentage}%` }}
            />
          </div>
          {task.note && (
            <p className="mt-1.5 text-[11px] italic text-slate-500 dark:text-slate-400">
              Note: {task.note}
            </p>
          )}
        </div>
      </div>

      {/* Action Buttons */}
      <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3.5 dark:border-slate-800">
        {task.status !== 'Completed' && task.status !== 'In Progress' && (
          <button
            type="button"
            onClick={() => onStart(task.id)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700"
          >
            <Play className="h-3.5 w-3.5" />
            Start Task
          </button>
        )}

        {task.status !== 'Completed' && (
          <button
            type="button"
            onClick={() => onComplete(task.id)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
          >
            <CheckCircle2 className="h-3.5 w-3.5" />
            Mark Completed
          </button>
        )}

        <button
          type="button"
          onClick={() => onUpdateProgress(task)}
          className="ml-auto inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          <Target className="h-3.5 w-3.5 text-indigo-600" />
          Update Achievement
        </button>
      </div>
    </div>
  );
}
