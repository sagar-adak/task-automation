/**
 * Computes aggregate daily KPI metrics, active/next task pointers, and call/lead totals
 * from the currently visible tasks in Asia/Kolkata timezone.
 *
 * @param {Array<Object>} visibleTasks - Tasks filtered by active role/employee.
 * @param {number} currentTotalMinutes - Current IST time in minutes since midnight.
 * @returns {Object} Derived dashboard statistics and active/next task references.
 */
export function computeDashboardStats(visibleTasks, currentTotalMinutes) {
  const total = visibleTasks.length;
  const completed = visibleTasks.filter((task) => task.status === 'Completed').length;
  const inProgress = visibleTasks.filter((task) => task.status === 'In Progress').length;
  const pending = visibleTasks.filter(
    (task) => task.status === 'Pending' || task.status === 'Upcoming',
  ).length;
  const actionablePending = visibleTasks.filter((task) => task.status === 'Pending').length;
  const upcoming = visibleTasks.filter((task) => task.status === 'Upcoming').length;
  const overdue = visibleTasks.filter((task) => task.status === 'Overdue').length;
  const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;

  // Prefer an explicitly started task; fall back to the first task currently due.
  const activeTask =
    visibleTasks.find((task) => task.status === 'In Progress') ||
    visibleTasks.find((task) => task.status === 'Pending') ||
    null;

  const nextTask =
    visibleTasks.find(
      (task) =>
        task.status === 'Upcoming' &&
        task.startMinutes !== null &&
        task.startMinutes > currentTotalMinutes,
    ) || null;

  const callsCompleted = visibleTasks
    .filter((task) => task.targetUnit === 'calls')
    .reduce((sum, task) => sum + (Number(task.achievedCount) || 0), 0);

  const leadsTasks = visibleTasks.filter((task) => task.targetUnit === 'leads');
  const leadsAchieved = leadsTasks.reduce(
    (sum, task) => sum + (Number(task.achievedCount) || 0),
    0,
  );
  const leadsTarget =
    leadsTasks.reduce((sum, task) => sum + (Number(task.targetCount) || 0), 0) || 15;

  return {
    total,
    completed,
    inProgress,
    pending,
    actionablePending,
    upcoming,
    overdue,
    completionRate,
    activeTask,
    nextTask,
    callsCompleted,
    leadsAchieved,
    leadsTarget,
  };
}
