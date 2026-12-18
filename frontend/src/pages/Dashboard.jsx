import { Bell, Send, Volume2, Zap } from 'lucide-react';
import { useState } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import WorkUpdateModal from '../components/WorkUpdateModal';
import ActiveTaskPanels from '../components/dashboard/ActiveTaskPanels';
import DashboardStats from '../components/dashboard/DashboardStats';
import TaskTimelineCard from '../components/dashboard/TaskTimelineCard';
import { useApp } from '../hooks/useApp';
import { formatTimestampIST } from '../utils/timeUtils';

export default function Dashboard() {
  const {
    activeEmployee,
    role,
    stats,
    tasks,
    notifications,
    workUpdates,
    startTask,
    completeTask,
    submitWorkUpdate,
    istNow,
  } = useApp();

  const scheduler = useOutletContext();
  const [updateModalOpen, setUpdateModalOpen] = useState(false);

  const recentNotifications = notifications.slice(0, 5);
  const { activeTask, nextTask } = stats;

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:flex-row sm:items-center dark:border-slate-800 dark:bg-slate-900">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-xl font-bold text-slate-900 sm:text-2xl dark:text-white">
              Welcome back, {activeEmployee?.name}
            </h2>
            <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300">
              {role} View
            </span>
          </div>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {activeEmployee?.designation} · Shift {activeEmployee?.shift} · {istNow.formattedDate}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setUpdateModalOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50 px-3.5 py-2 text-xs font-semibold text-indigo-700 transition hover:bg-indigo-100 dark:border-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-300"
          >
            <Send className="h-3.5 w-3.5" />
            Submit Work Update
          </button>

          {scheduler && (
            <>
              <button
                type="button"
                onClick={scheduler.handleEnableSound}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 transition hover:bg-slate-50 md:hidden dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                <Volume2 className="h-3.5 w-3.5" />
                {scheduler.soundUnlocked ? 'Sound On' : 'Enable Sound'}
              </button>
              <button
                type="button"
                onClick={scheduler.triggerTestReminder}
                className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-indigo-700 sm:hidden"
              >
                <Zap className="h-3.5 w-3.5" />
                Test Reminder
              </button>
            </>
          )}
        </div>
      </div>

      <DashboardStats stats={stats} />

      <ActiveTaskPanels
        activeTask={activeTask}
        nextTask={nextTask}
        nextTaskCountdown={scheduler?.nextTaskCountdown}
        isAdmin={role === 'Admin'}
        onStartTask={startTask}
        onCompleteTask={completeTask}
      />

      {/* Today's Task Timeline & Recent Notifications */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        <TaskTimelineCard
          tasks={tasks}
          onStartTask={startTask}
          onCompleteTask={completeTask}
        />

        {/* Recent Notifications & Hourly Updates */}
        <div className="flex flex-col gap-5">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Bell className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Recent Notifications
                </h3>
              </div>
              <Link
                to="/notifications"
                className="text-xs font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
              >
                Open Center
              </Link>
            </div>

            {recentNotifications.length > 0 ? (
              <div className="space-y-2.5">
                {recentNotifications.map((item) => (
                  <div
                    key={item.id}
                    className={`rounded-xl border p-3 text-xs ${
                      item.read
                        ? 'border-slate-100 bg-slate-50/70 dark:border-slate-800 dark:bg-slate-800/40'
                        : 'border-indigo-200 bg-indigo-50/60 dark:border-indigo-900 dark:bg-indigo-950/30'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-semibold text-slate-900 dark:text-white">{item.title}</p>
                      {!item.read && (
                        <span className="h-2 w-2 shrink-0 rounded-full bg-indigo-600" />
                      )}
                    </div>
                    <p className="mt-1 text-slate-600 dark:text-slate-300">{item.message}</p>
                    <p className="mt-1.5 text-[11px] text-slate-400">
                      {formatTimestampIST(item.timestamp)}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-500 dark:text-slate-400">
                No notifications yet.
              </p>
            )}
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Latest Work Updates
              </h3>
              <button
                type="button"
                onClick={() => setUpdateModalOpen(true)}
                className="text-xs font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
              >
                + Log Update
              </button>
            </div>
            {workUpdates.length > 0 ? (
              <div className="mt-3 space-y-2">
                {workUpdates.slice(0, 2).map((update) => (
                  <div
                    key={update.id}
                    className="rounded-xl bg-slate-50 p-3 text-xs dark:bg-slate-800/60"
                  >
                    <p className="font-semibold text-slate-800 dark:text-slate-200">
                      {update.employeeName} · {update.callsDone} calls / {update.leadsGenerated}{' '}
                      leads
                    </p>
                    <p className="mt-1 text-slate-600 dark:text-slate-300">{update.summary}</p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
                No work updates submitted yet.
              </p>
            )}
          </div>
        </div>
      </div>

      <WorkUpdateModal
        open={updateModalOpen}
        onClose={() => setUpdateModalOpen(false)}
        onSubmit={submitWorkUpdate}
        employeeName={activeEmployee?.name || 'Employee'}
      />
    </div>
  );
}
