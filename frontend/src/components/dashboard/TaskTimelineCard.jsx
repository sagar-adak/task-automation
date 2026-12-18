import { Link } from 'react-router-dom';
import { formatTime12 } from '../../utils/timeUtils';
import { StatusBadge } from '../TaskBadges';

/**
 * Renders the chronological daily task timeline card on the Dashboard.
 */
export default function TaskTimelineCard({ tasks, onStartTask, onCompleteTask }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs xl:col-span-2 dark:border-slate-800 dark:bg-slate-900">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            Today&apos;s Task Timeline
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Chronological schedule in Asia/Kolkata timezone
          </p>
        </div>
        <Link
          to="/schedule"
          className="text-xs font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
        >
          View All ({tasks.length})
        </Link>
      </div>

      {tasks.length > 0 ? (
        <div className="max-h-96 space-y-2.5 overflow-y-auto pr-1">
          {tasks.map((task) => (
            <div
              key={task.id}
              className={`flex flex-col justify-between gap-3 rounded-xl border p-3.5 transition sm:flex-row sm:items-center ${
                task.status === 'In Progress'
                  ? 'border-indigo-200 bg-indigo-50/40 dark:border-indigo-800 dark:bg-indigo-950/25'
                  : task.status === 'Overdue'
                    ? 'border-rose-200 bg-rose-50/35 dark:border-rose-900 dark:bg-rose-950/20'
                    : 'border-slate-100 bg-slate-50/60 dark:border-slate-800 dark:bg-slate-800/40'
              }`}
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-semibold text-indigo-700 dark:text-indigo-300">
                    {formatTime12(task.startTime)}
                    {task.endTime ? ` - ${formatTime12(task.endTime)}` : ''}
                  </span>
                  <StatusBadge status={task.status} />
                </div>
                <p className="mt-1 truncate text-sm font-semibold text-slate-900 dark:text-white">
                  {task.title}
                </p>
                <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                  Target: {task.target}
                </p>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                {task.status !== 'Completed' && task.status !== 'In Progress' && (
                  <button
                    type="button"
                    onClick={() => onStartTask(task.id)}
                    className="rounded-lg border border-indigo-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-50 dark:border-indigo-800 dark:bg-slate-900 dark:text-indigo-300"
                  >
                    Start
                  </button>
                )}
                {task.status !== 'Completed' && (
                  <button
                    type="button"
                    onClick={() => onCompleteTask(task.id)}
                    className="rounded-lg bg-emerald-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
                  >
                    Done
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/60 p-8 text-center text-sm text-slate-500 dark:border-slate-800 dark:bg-slate-800/40 dark:text-slate-400">
          No tasks assigned for today.
        </div>
      )}
    </div>
  );
}
