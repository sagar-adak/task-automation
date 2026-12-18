import { Plus, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import ConfirmDialog from '../components/ConfirmDialog';
import TargetProgressModal from '../components/tasks/TargetProgressModal';
import TaskCard from '../components/tasks/TaskCard';
import TaskFormModal from '../components/tasks/TaskFormModal';
import { useApp } from '../hooks/useApp';

const EMPTY_FORM = {
  title: '',
  description: '',
  startTime: '10:00',
  endTime: '11:00',
  target: '',
  targetCount: 10,
  targetUnit: 'calls',
  priority: 'Medium',
  assignedTo: 'EMP-101',
  recurrence: 'daily',
  reminderMinutesBefore: 5,
  isBreak: false,
};

export default function TaskManagement() {
  const {
    tasks,
    employees,
    role,
    activeEmployee,
    addTask,
    editTask,
    deleteTask,
    startTask,
    completeTask,
    updateTaskProgress,
  } = useApp();

  const isAdmin = role === 'Admin';

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState('All');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingTaskId, setEditingTaskId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [progressTarget, setProgressTarget] = useState(null);
  const [progressValue, setProgressValue] = useState(0);
  const [progressNote, setProgressNote] = useState('');

  const filteredTasks = useMemo(() => {
    const query = search.trim().toLowerCase();
    return tasks.filter((task) => {
      const matchesSearch =
        !query ||
        task.title.toLowerCase().includes(query) ||
        task.description.toLowerCase().includes(query) ||
        task.target.toLowerCase().includes(query) ||
        task.assignedEmployeeName.toLowerCase().includes(query);
      const matchesStatus = statusFilter === 'All' || task.status === statusFilter;
      const matchesPriority = priorityFilter === 'All' || task.priority === priorityFilter;
      return matchesSearch && matchesStatus && matchesPriority;
    });
  }, [tasks, search, statusFilter, priorityFilter]);

  const openAddModal = () => {
    setEditingTaskId(null);
    setForm({
      ...EMPTY_FORM,
      assignedTo: employees[0]?.id || activeEmployee?.id || '',
    });
    setModalOpen(true);
  };

  const openEditModal = (task) => {
    setEditingTaskId(task.id);
    setForm({
      title: task.title,
      description: task.description || '',
      startTime: task.startTime || '10:00',
      endTime: task.endTime || '',
      target: task.target || '',
      targetCount: task.targetCount || 1,
      targetUnit: task.targetUnit || 'tasks',
      priority: task.priority || 'Medium',
      assignedTo: task.assignedTo || 'EMP-101',
      recurrence: task.recurrence || 'daily',
      reminderMinutesBefore: task.reminderMinutesBefore ?? 5,
      isBreak: Boolean(task.isBreak),
    });
    setModalOpen(true);
  };

  const handleSaveTask = (e) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    if (editingTaskId) {
      editTask(editingTaskId, form);
    } else {
      addTask(form);
    }
    setModalOpen(false);
  };

  const openProgressModal = (task) => {
    setProgressTarget(task);
    setProgressValue(task.achievedCount ?? 0);
    setProgressNote(task.note ?? '');
  };

  const handleSaveProgress = (e) => {
    e.preventDefault();
    if (!progressTarget) return;
    updateTaskProgress(progressTarget.id, progressValue, progressNote);
    setProgressTarget(null);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:flex-row sm:items-center dark:border-slate-800 dark:bg-slate-900">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">
            {isAdmin ? 'Task Management' : 'My Tasks'}
          </h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {isAdmin
              ? 'Create, schedule, assign, and track daily target achievements in MongoDB Atlas'
              : 'Start your assigned tasks, update target progress, and mark tasks as completed'}
          </p>
        </div>

        {isAdmin && (
          <button
            type="button"
            onClick={openAddModal}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-indigo-700"
          >
            <Plus className="h-4 w-4" />
            Add New Task
          </button>
        )}
      </div>

      {/* Search & Filter Bar */}
      <div className="grid grid-cols-1 gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs md:grid-cols-4 dark:border-slate-800 dark:bg-slate-900">
        <div className="relative md:col-span-2">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by task name, target, description, or employee..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pr-3 pl-10 text-sm focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
        >
          <option value="All">All Statuses</option>
          <option value="In Progress">In Progress</option>
          <option value="Pending">Pending</option>
          <option value="Upcoming">Upcoming</option>
          <option value="Completed">Completed</option>
          <option value="Overdue">Overdue</option>
        </select>

        <select
          value={priorityFilter}
          onChange={(e) => setPriorityFilter(e.target.value)}
          className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
        >
          <option value="All">All Priorities</option>
          <option value="High">High Priority</option>
          <option value="Medium">Medium Priority</option>
          <option value="Low">Low Priority</option>
        </select>
      </div>

      {/* Task Cards Grid */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {filteredTasks.map((task) => (
          <TaskCard
            key={task.id}
            task={task}
            isAdmin={isAdmin}
            onEdit={openEditModal}
            onDelete={setDeleteTarget}
            onStart={startTask}
            onComplete={completeTask}
            onUpdateProgress={openProgressModal}
          />
        ))}
      </div>

      {filteredTasks.length === 0 && (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400">
          {tasks.length === 0
            ? 'No tasks assigned yet.'
            : 'No tasks matched your current search or filters.'}
        </div>
      )}

      {isAdmin && (
        <TaskFormModal
          open={modalOpen}
          isEditing={Boolean(editingTaskId)}
          form={form}
          employees={employees}
          onChange={setForm}
          onSubmit={handleSaveTask}
          onClose={() => setModalOpen(false)}
        />
      )}

      <TargetProgressModal
        task={progressTarget}
        value={progressValue}
        note={progressNote}
        onValueChange={setProgressValue}
        onNoteChange={setProgressNote}
        onSubmit={handleSaveProgress}
        onClose={() => setProgressTarget(null)}
      />

      {isAdmin && (
        <ConfirmDialog
          open={Boolean(deleteTarget)}
          title="Delete Task?"
          message={
            deleteTarget ? (
              <>
                Are you sure you want to remove <strong>{deleteTarget.title}</strong> from the
                schedule? This action cannot be undone.
              </>
            ) : null
          }
          confirmLabel="Confirm Delete"
          onCancel={() => setDeleteTarget(null)}
          onConfirm={() => {
            deleteTask(deleteTarget.id);
            setDeleteTarget(null);
          }}
        />
      )}
    </div>
  );
}
