import { CalendarClock, CheckCircle2, Coffee, Play, Plus, Timer, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { PriorityBadge, StatusBadge } from '../components/TaskBadges';
import TaskFormModal from '../components/tasks/TaskFormModal';
import { useApp } from '../hooks/useApp';
import { formatTime12 } from '../utils/timeUtils';

const STATUS_FILTERS = ['All', 'In Progress', 'Pending', 'Upcoming', 'Completed', 'Overdue'];

const EMPTY_SCHEDULE_FORM = {
  title: '',
  description: '',
  startTime: '10:00',
  endTime: '11:00',
  target: '',
  targetCount: 10,
  targetUnit: 'calls',
  priority: 'Medium',
  assignedTo: '',
  recurrence: 'daily',
  reminderMinutesBefore: 5,
  isBreak: false,
};

export default function DailySchedule() {
  const {
    tasks,
    schedules,
    employees,
    role,
    activeEmployee,
    startTask,
    completeTask,
    createSchedule,
    deleteSchedule,
    istNow,
  } = useApp();
  const isAdmin = role === 'Admin';
  const scheduler = useOutletContext();
  const [statusFilter, setStatusFilter] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_SCHEDULE_FORM);

  const filteredTasks =
    statusFilter === 'All' ? tasks : tasks.filter((task) => task.status === statusFilter);

  const openScheduleModal = () => {
    setForm({
      ...EMPTY_SCHEDULE_FORM,
      assignedTo: employees[0]?.id || '',
    });
    setModalOpen(true);
  };

  const handleSaveSchedule = async (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.assignedTo) return;
    await createSchedule(form);
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:flex-row sm:items-center dark:border-slate-800 dark:bg-slate-900">
        <div>
          <div className="flex items-center gap-2">
            <CalendarClock className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">
              {isAdmin ? 'Daily Schedule' : 'My Daily Schedule'}
            </h2>
          </div>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {isAdmin
              ? `Live shift timeline in Asia/Kolkata timezone · ${istNow.formattedDate} (${istNow.formattedTime})`
              : `Assigned schedule for ${activeEmployee?.name} in Asia/Kolkata timezone · ${istNow.formattedDate} (${istNow.formattedTime})`}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {scheduler?.nextTaskCountdown?.task && (
            <div className="flex items-center gap-2.5 rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-2.5 dark:border-indigo-800 dark:bg-indigo-950/60">
              <Timer className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
              <div className="text-xs">
                <p className="font-medium text-slate-600 dark:text-slate-300">
                  Next: {scheduler.nextTaskCountdown.task.title}
                </p>
                <p className="font-mono text-sm font-bold text-indigo-700 dark:text-indigo-300">
                  Starts in {scheduler.nextTaskCountdown.formatted}
                </p>
              </div>
            </div>
          )}

          {isAdmin && (
            <button
              type="button"
              onClick={openScheduleModal}
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2.5 text-xs font-semibold text-white shadow-xs hover:bg-indigo-700"
            >
              <Plus className="h-4 w-4" />
              Add Daily Schedule
            </button>
          )}
        </div>
      </div>

      {/* Status Filter Pills */}
      <div className="flex flex-wrap gap-2">
        {STATUS_FILTERS.map((status) => {
          const count =
            status === 'All' ? tasks.length : tasks.filter((t) => t.status === status).length;
          return (
            <button
              key={status}
              type="button"
              onClick={() => setStatusFilter(status)}
              className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                statusFilter === status
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300'
              }`}
            >
              {status} ({count})
            </button>
          );
        })}
      </div>

      {/* Today's Scheduled Tasks Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-left text-sm dark:divide-slate-800">
            <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:bg-slate-800/70 dark:text-slate-400">
              <tr>
                <th className="px-4 py-3.5">Time (IST)</th>
                <th className="px-4 py-3.5">Task & Description</th>
                <th className="px-4 py-3.5">Target</th>
                <th className="px-4 py-3.5">Priority</th>
                <th className="px-4 py-3.5">Assigned To</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filteredTasks.map((task) => (
                <tr
                  key={task.id}
                  className={`transition hover:bg-slate-50/80 dark:hover:bg-slate-800/40 ${
                    task.status === 'In Progress' ? 'bg-indigo-50/35 dark:bg-indigo-950/20' : ''
                  }`}
                >
                  <td className="whitespace-nowrap px-4 py-4 font-mono text-xs font-semibold text-slate-700 dark:text-slate-200">
                    <div>{formatTime12(task.startTime)}</div>
                    <div className="text-[11px] font-normal text-slate-400">
                      to {task.endTime ? formatTime12(task.endTime) : '—'}
                    </div>
                  </td>

                  <td className="max-w-xs px-4 py-4">
                    <div className="flex items-center gap-2">
                      {task.isBreak && <Coffee className="h-4 w-4 shrink-0 text-emerald-500" />}
                      <span className="font-semibold text-slate-900 dark:text-white">
                        {task.title}
                      </span>
                    </div>
                    <p className="mt-1 line-clamp-2 text-xs text-slate-500 dark:text-slate-400">
                      {task.description}
                    </p>
                  </td>

                  <td className="px-4 py-4 text-xs font-medium text-slate-700 dark:text-slate-200">
                    <div>{task.target}</div>
                    {task.achievedCount > 0 && (
                      <div className="mt-0.5 text-[11px] text-indigo-600 dark:text-indigo-400">
                        Progress: {task.achievedCount} / {task.targetCount} {task.targetUnit}
                      </div>
                    )}
                  </td>

                  <td className="whitespace-nowrap px-4 py-4">
                    <PriorityBadge priority={task.priority} />
                  </td>

                  <td className="whitespace-nowrap px-4 py-4 text-xs text-slate-700 dark:text-slate-300">
                    {task.assignedEmployeeName}
                  </td>

                  <td className="whitespace-nowrap px-4 py-4">
                    <StatusBadge status={task.status} />
                  </td>

                  <td className="whitespace-nowrap px-4 py-4 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      {task.status !== 'Completed' && task.status !== 'In Progress' && (
                        <button
                          type="button"
                          onClick={() => startTask(task.id)}
                          className="inline-flex items-center gap-1 rounded-lg border border-indigo-200 bg-indigo-50 px-2.5 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-100 dark:border-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-300"
                        >
                          <Play className="h-3 w-3" />
                          Start
                        </button>
                      )}
                      {task.status !== 'Completed' && (
                        <button
                          type="button"
                          onClick={() => completeTask(task.id)}
                          className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
                        >
                          <CheckCircle2 className="h-3 w-3" />
                          Complete
                        </button>
                      )}
                      {task.status === 'Completed' && (
                        <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
                          Done {task.completedAt ? `(${formatTime12(task.completedAt)})` : ''}
                        </span>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredTasks.length === 0 && (
          <div className="p-10 text-center text-sm text-slate-500 dark:text-slate-400">
            {tasks.length === 0
              ? 'No schedules available.'
              : `No schedules match the "${statusFilter}" filter.`}
          </div>
        )}
      </div>

      {/* Admin Recurring Schedule Templates */}
      {isAdmin && schedules.length > 0 && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            Configured Recurring Schedule Templates ({schedules.length})
          </h3>
          <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-2">
            {schedules.map((sched) => (
              <div
                key={sched.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3 text-xs dark:border-slate-800 dark:bg-slate-800/40"
              >
                <div>
                  <p className="font-semibold text-slate-900 dark:text-white">
                    {sched.title} ({formatTime12(sched.startTime)}
                    {sched.endTime ? ` - ${formatTime12(sched.endTime)}` : ''})
                  </p>
                  <p className="mt-0.5 text-slate-500 dark:text-slate-400">
                    {sched.assignedEmployeeName} · {sched.recurrence} · Target: {sched.target}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => deleteSchedule(sched.id)}
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/50"
                  title="Delete schedule template"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {isAdmin && (
        <TaskFormModal
          open={modalOpen}
          isEditing={false}
          form={form}
          employees={employees}
          onChange={setForm}
          onSubmit={handleSaveSchedule}
          onClose={() => setModalOpen(false)}
        />
      )}
    </div>
  );
}
