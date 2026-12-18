import { ArrowRight, CheckCircle2, Play, Timer } from 'lucide-react';
import { Link } from 'react-router-dom';
import { formatTime12 } from '../../utils/timeUtils';
import { PriorityBadge, StatusBadge } from '../TaskBadges';

/**
 * Displays the Current Active Task card and the Next Upcoming Task card with live countdown.
 */
export default function ActiveTaskPanels({
  activeTask,
  nextTask,
  nextTaskCountdown,
  isAdmin = false,
  onStartTask,
  onCompleteTask,
}) {
  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
      {/* Current Active Task */}
      <div className="flex flex-col justify-between rounded-2xl border border-indigo-200 bg-white p-5 shadow-xs dark:border-indigo-900/70 dark:bg-slate-900">
        <div>
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
              <Play className="h-3.5 w-3.5" />
              Current Active Task
            </span>
            {activeTask && <StatusBadge status={activeTask.status} />}
          </div>

          {activeTask ? (
            <div className="mt-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                  {activeTask.title}
                </h3>
                <PriorityBadge priority={activeTask.priority} />
              </div>
              <p className="text-sm text-slate-600 dark:text-slate-300">
                {activeTask.description}
              </p>

              <div className="grid grid-cols-2 gap-3 rounded-xl bg-slate-50 p-3 text-xs dark:bg-slate-800/70">
                <div>
                  <span className="text-slate-500 dark:text-slate-400">Time Slot</span>
                  <p className="mt-0.5 font-semibold text-slate-900 dark:text-white">
                    {formatTime12(activeTask.startTime)} - {formatTime12(activeTask.endTime)}
                  </p>
                </div>
                <div>
                  <span className="text-slate-500 dark:text-slate-400">Target</span>
                  <p className="mt-0.5 font-semibold text-slate-900 dark:text-white">
                    {activeTask.target}
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <div className="mt-6 rounded-xl bg-slate-50 p-4 text-center text-sm text-slate-500 dark:bg-slate-800/60 dark:text-slate-400">
              No active task right now. Check your upcoming schedule or start a pending task.
            </div>
          )}
        </div>

        {activeTask && (
          <div className="mt-4 flex flex-wrap gap-2 border-t border-slate-100 pt-4 dark:border-slate-800">
            {activeTask.status !== 'In Progress' && (
              <button
                type="button"
                onClick={() => onStartTask(activeTask.id)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
              >
                <Play className="h-3.5 w-3.5" />
                Start Task
              </button>
            )}
            <button
              type="button"
              onClick={() => onCompleteTask(activeTask.id)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              Mark Completed
            </button>
            <Link
              to="/tasks"
              className="ml-auto inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-700 dark:text-indigo-400"
            >
              {isAdmin ? 'Manage Tasks' : 'My Tasks'} <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        )}
      </div>

      {/* Next Upcoming Task + Live Countdown */}
      <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div>
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              <Timer className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
              Next Upcoming Task
            </span>
            {nextTaskCountdown?.task && (
              <span className="rounded-lg bg-indigo-50 px-2.5 py-1 font-mono text-xs font-bold text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300">
                Starts in {nextTaskCountdown.formatted}
              </span>
            )}
          </div>

          {nextTask ? (
            <div className="mt-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                  {nextTask.title}
                </h3>
                <PriorityBadge priority={nextTask.priority} />
              </div>
              <p className="text-sm text-slate-600 dark:text-slate-300">
                {nextTask.description}
              </p>

              <div className="grid grid-cols-2 gap-3 rounded-xl bg-slate-50 p-3 text-xs dark:bg-slate-800/70">
                <div>
                  <span className="text-slate-500 dark:text-slate-400">Scheduled Time</span>
                  <p className="mt-0.5 font-semibold text-slate-900 dark:text-white">
                    {formatTime12(nextTask.startTime)} - {formatTime12(nextTask.endTime)}
                  </p>
                </div>
                <div>
                  <span className="text-slate-500 dark:text-slate-400">Target</span>
                  <p className="mt-0.5 font-semibold text-slate-900 dark:text-white">
                    {nextTask.target}
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <div className="mt-6 rounded-xl bg-slate-50 p-4 text-center text-sm text-slate-500 dark:bg-slate-800/60 dark:text-slate-400">
              No more upcoming tasks scheduled for today.
            </div>
          )}
        </div>

        <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-4 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
          <span>Auto-reminder triggers 5 minutes prior</span>
          <Link
            to="/schedule"
            className="inline-flex items-center gap-1 font-semibold text-indigo-600 hover:text-indigo-700 dark:text-indigo-400"
          >
            Full Schedule <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}
