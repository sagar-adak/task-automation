/**
 * Computes assigned, completed, pending, overdue, and performance percentage metrics
 * for each employee strictly from real MongoDB task records.
 *
 * @param {Array<Object>} employees - Employee directory records from MongoDB.
 * @param {Array<Object>} allTasks - All tasks enriched with computed daily status.
 * @returns {Array<Object>} Enriched employee metrics rows.
 */
export function computeEmployeeMetrics(employees, allTasks) {
  return employees.map((employee) => {
    const employeeTasks = allTasks.filter((task) => task.assignedTo === employee.id);

    const assignedCount = employeeTasks.length;
    const completedCount = employeeTasks.filter((task) => task.status === 'Completed').length;
    const overdueCount = employeeTasks.filter((task) => task.status === 'Overdue').length;
    const pendingCount = employeeTasks.filter((task) => task.status !== 'Completed').length;
    const performance =
      assignedCount > 0 ? Math.round((completedCount / assignedCount) * 100) : 0;

    return {
      ...employee,
      assignedCount,
      completedCount,
      pendingCount,
      overdueCount,
      performance,
    };
  });
}
