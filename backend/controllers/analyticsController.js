import Employee from '../models/Employee.js';
import Task from '../models/Task.js';
import WorkUpdate from '../models/WorkUpdate.js';
import { normalizeAccountStatus, normalizeUserRole } from '../utils/accountStatus.js';
import { getISTNow, getRecentISTDateKeys } from '../utils/istTime.js';

/**
 * GET /api/analytics/dashboard
 * Computes real-time KPI statistics for today (IST) directly from MongoDB Task records.
 */
export async function getDashboardSummary(req, res, next) {
  try {
    const { dateKey } = getISTNow();
    const filter = { dateKey };

    if (normalizeUserRole(req.user.role) !== 'admin') {
      filter.assignedEmployeeId = req.user.employeeId;
    }

    const tasks = await Task.find(filter);

    const total = tasks.length;
    const completed = tasks.filter((t) => t.status === 'Completed').length;
    const inProgress = tasks.filter((t) => t.status === 'In Progress').length;
    const pending = tasks.filter((t) => t.status === 'Pending').length;
    const overdue = tasks.filter((t) => t.status === 'Overdue').length;
    const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;

    const callsCompleted = tasks
      .filter((t) => t.targetUnit === 'calls')
      .reduce((sum, t) => sum + (Number(t.achievedCount) || 0), 0);

    const leadTasks = tasks.filter((t) => t.targetUnit === 'leads');
    const leadsAchieved = leadTasks.reduce((sum, t) => sum + (Number(t.achievedCount) || 0), 0);
    const leadsTarget = leadTasks.reduce((sum, t) => sum + (Number(t.targetCount) || 0), 0);

    return res.status(200).json({
      success: true,
      summary: {
        total,
        completed,
        inProgress,
        pending,
        overdue,
        completionRate,
        callsCompleted,
        leadsAchieved,
        leadsTarget,
      },
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * GET /api/analytics/performance?range=today|7d|30d
 * Computes historical and daily performance metrics strictly from real MongoDB Task,
 * WorkUpdate, and Employee records. Returns empty/zero data when no records exist.
 */
export async function getPerformanceAnalytics(req, res, next) {
  try {
    const range = ['today', '7d', '30d'].includes(req.query?.range) ? req.query.range : '7d';
    const daysCount = range === 'today' ? 1 : range === '30d' ? 30 : 7;
    const dateKeys = getRecentISTDateKeys(daysCount);
    const isAdmin = normalizeUserRole(req.user.role) === 'admin';

    const taskFilter = { dateKey: { $in: dateKeys } };
    const updateFilter = { dateKey: { $in: dateKeys } };

    if (!isAdmin) {
      taskFilter.assignedEmployeeId = req.user.employeeId;
      updateFilter.employeeId = req.user.employeeId;
    }

    const [tasks, workUpdates] = await Promise.all([
      Task.find(taskFilter),
      WorkUpdate.find(updateFilter),
    ]);

    const dailySeries = dateKeys
      .map((dateKey) => {
        const dayTasks = tasks.filter((t) => t.dateKey === dateKey);
        const dayUpdates = workUpdates.filter((u) => u.dateKey === dateKey);

        if (dayTasks.length === 0 && dayUpdates.length === 0) {
          return null;
        }

        const completed = dayTasks.filter((t) => t.status === 'Completed').length;
        const pending = dayTasks.filter(
          (t) => t.status === 'Pending' || t.status === 'In Progress',
        ).length;
        const overdue = dayTasks.filter((t) => t.status === 'Overdue').length;
        const taskCalls = dayTasks
          .filter((t) => t.targetUnit === 'calls')
          .reduce((sum, t) => sum + (Number(t.achievedCount) || 0), 0);
        const updateCalls = dayUpdates.reduce((sum, u) => sum + (Number(u.callsDone) || 0), 0);

        const taskLeads = dayTasks
          .filter((t) => t.targetUnit === 'leads')
          .reduce((sum, t) => sum + (Number(t.achievedCount) || 0), 0);
        const updateLeads = dayUpdates.reduce(
          (sum, u) => sum + (Number(u.leadsGenerated) || 0),
          0,
        );
        const targetLeads = dayTasks
          .filter((t) => t.targetUnit === 'leads')
          .reduce((sum, t) => sum + (Number(t.targetCount) || 0), 0);

        const totalDayTasks = dayTasks.length;
        const completionRate =
          totalDayTasks > 0 ? Math.round((completed / totalDayTasks) * 100) : 0;

        return {
          dateKey,
          day: dateKey.slice(5),
          completed,
          pending,
          overdue,
          calls: Math.max(taskCalls, updateCalls),
          leads: Math.max(taskLeads, updateLeads),
          targetLeads,
          completionRate,
        };
      })
      .filter(Boolean);

    const summary = {
      totalCompleted: dailySeries.reduce((s, d) => s + d.completed, 0),
      totalPending: dailySeries.reduce((s, d) => s + d.pending, 0),
      totalOverdue: dailySeries.reduce((s, d) => s + d.overdue, 0),
      totalCalls: dailySeries.reduce((s, d) => s + d.calls, 0),
      totalLeads: dailySeries.reduce((s, d) => s + d.leads, 0),
      totalLeadTarget: dailySeries.reduce((s, d) => s + d.targetLeads, 0),
    };

    let employeePerformance = [];
    if (isAdmin) {
      const employees = await Employee.find({}).sort({ createdAt: -1 });
      employeePerformance = employees.map((emp) => {
        const empTasks = tasks.filter((t) => t.assignedEmployeeId === emp.employeeId);
        const assigned = empTasks.length;
        const completed = empTasks.filter((t) => t.status === 'Completed').length;
        const pending = empTasks.filter(
          (t) => t.status === 'Pending' || t.status === 'In Progress',
        ).length;
        const overdue = empTasks.filter((t) => t.status === 'Overdue').length;
        const pct = assigned > 0 ? Math.round((completed / assigned) * 100) : 0;

        return {
          id: emp.employeeId,
          name: emp.name,
          designation: emp.designation,
          status: normalizeAccountStatus(emp.status),
          assigned,
          completed,
          pending,
          overdue,
          pct,
        };
      });
    }

    return res.status(200).json({
      success: true,
      range,
      hasData: dailySeries.length > 0 || employeePerformance.some((e) => e.assigned > 0),
      dailySeries,
      summary,
      employeePerformance,
    });
  } catch (error) {
    return next(error);
  }
}
