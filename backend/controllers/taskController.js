import Employee from '../models/Employee.js';
import Task from '../models/Task.js';
import { createNotificationSafe } from '../services/notificationHelper.js';
import { materializeSchedulesForDate } from '../services/scheduleMaterializer.js';
import { normalizeUserRole } from '../utils/accountStatus.js';
import { formatTime12, getISTNow } from '../utils/istTime.js';

function formatTask(taskDoc) {
  const empDoc =
    taskDoc.assignedTo && typeof taskDoc.assignedTo === 'object' ? taskDoc.assignedTo : null;

  return {
    id: taskDoc._id.toString(),
    _id: taskDoc._id.toString(),
    title: taskDoc.title,
    description: taskDoc.description || '',
    startTime: taskDoc.startTime,
    endTime: taskDoc.endTime || '',
    target: taskDoc.target,
    targetCount: taskDoc.targetCount,
    targetUnit: taskDoc.targetUnit,
    achievedCount: taskDoc.achievedCount ?? 0,
    note: taskDoc.note || '',
    priority: taskDoc.priority,
    status: taskDoc.status,
    assignedTo: taskDoc.assignedEmployeeId,
    assignedEmployeeId: taskDoc.assignedEmployeeId,
    assignedEmployeeName: empDoc?.name || taskDoc.assignedEmployeeId,
    category: taskDoc.category || 'calls',
    isBreak: Boolean(taskDoc.isBreak),
    recurrence: taskDoc.recurrence || 'daily',
    reminderMinutesBefore: taskDoc.reminderMinutesBefore ?? 5,
    dateKey: taskDoc.dateKey,
    startedAt: taskDoc.startedAt || null,
    completedAt: taskDoc.completedAt || null,
    createdAt: taskDoc.createdAt,
  };
}

/**
 * POST /api/tasks
 * Admin-only endpoint to create and assign a task in MongoDB Atlas.
 */
export async function createTask(req, res, next) {
  try {
    const title = typeof req.body?.title === 'string' ? req.body.title.trim() : '';
    const startTime = typeof req.body?.startTime === 'string' ? req.body.startTime.trim() : '';
    const assignedEmployeeId =
      typeof req.body?.assignedTo === 'string'
        ? req.body.assignedTo.trim().toUpperCase()
        : typeof req.body?.assignedEmployeeId === 'string'
          ? req.body.assignedEmployeeId.trim().toUpperCase()
          : '';

    if (!title || !startTime || !assignedEmployeeId) {
      return res.status(400).json({
        success: false,
        message: 'Task title, start time, and assigned employee are required.',
      });
    }

    const employee = await Employee.findOne({ employeeId: assignedEmployeeId });
    if (!employee) {
      return res.status(404).json({
        success: false,
        message: `Assigned employee "${assignedEmployeeId}" not found.`,
      });
    }

    const { dateKey } = getISTNow();

    const taskDoc = await Task.create({
      title,
      description: req.body?.description?.trim() || '',
      startTime,
      endTime: req.body?.endTime?.trim() || '',
      target: req.body?.target?.trim() || 'Daily target',
      targetCount: Math.max(1, Number(req.body?.targetCount) || 1),
      targetUnit: req.body?.targetUnit?.trim() || 'tasks',
      priority: ['High', 'Medium', 'Low'].includes(req.body?.priority)
        ? req.body.priority
        : 'Medium',
      status: 'Pending',
      assignedTo: employee._id,
      assignedEmployeeId: employee.employeeId,
      category: req.body?.category || 'calls',
      isBreak: Boolean(req.body?.isBreak),
      recurrence: ['daily', 'weekdays', 'once'].includes(req.body?.recurrence)
        ? req.body.recurrence
        : 'daily',
      reminderMinutesBefore: Number(req.body?.reminderMinutesBefore ?? 5),
      dateKey: req.body?.dateKey || dateKey,
      createdBy: req.user._id,
    });

    await taskDoc.populate('assignedTo', 'name employeeId');

    return res.status(201).json({
      success: true,
      message: `Task "${taskDoc.title}" created.`,
      task: formatTask(taskDoc),
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * GET /api/tasks
 * Admin views all tasks (optionally filtered by dateKey/status/employeeId).
 * Employees only receive tasks assigned to them.
 */
export async function getTasks(req, res, next) {
  try {
    const { dateKey } = getISTNow();
    const targetDateKey = req.query?.dateKey || dateKey;

    if (targetDateKey === dateKey) {
      await materializeSchedulesForDate(dateKey);
    }

    const filter = { dateKey: targetDateKey };
    if (normalizeUserRole(req.user.role) !== 'admin') {
      filter.assignedEmployeeId = req.user.employeeId;
    } else if (req.query?.employeeId) {
      filter.assignedEmployeeId = String(req.query.employeeId).trim().toUpperCase();
    }

    const tasks = await Task.find(filter)
      .populate('assignedTo', 'name employeeId')
      .sort({ startTime: 1, createdAt: 1 });

    return res.status(200).json({
      success: true,
      tasks: tasks.map(formatTask),
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * GET /api/tasks/my-tasks
 * Returns tasks assigned to the authenticated user for today (or `?dateKey=`).
 */
export async function getMyTasks(req, res, next) {
  try {
    const { dateKey } = getISTNow();
    const targetDateKey = req.query?.dateKey || dateKey;

    if (targetDateKey === dateKey) {
      await materializeSchedulesForDate(dateKey);
    }

    const tasks = await Task.find({
      dateKey: targetDateKey,
      assignedEmployeeId: req.user.employeeId,
    })
      .populate('assignedTo', 'name employeeId')
      .sort({ startTime: 1, createdAt: 1 });

    return res.status(200).json({
      success: true,
      tasks: tasks.map(formatTask),
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * GET /api/tasks/:id
 */
export async function getTaskById(req, res, next) {
  try {
    const taskDoc = await Task.findById(req.params.id).populate('assignedTo', 'name employeeId');
    if (!taskDoc) {
      return res.status(404).json({ success: false, message: 'Task not found.' });
    }

    const isAdmin = normalizeUserRole(req.user.role) === 'admin';
    if (!isAdmin && taskDoc.assignedEmployeeId !== req.user.employeeId) {
      return res.status(403).json({ success: false, message: 'Access denied for this task.' });
    }

    return res.status(200).json({ success: true, task: formatTask(taskDoc) });
  } catch (error) {
    return next(error);
  }
}

/**
 * PATCH /api/tasks/:id
 * Admin-only endpoint to update task details, assignment, deadlines, and targets.
 */
export async function updateTask(req, res, next) {
  try {
    const taskDoc = await Task.findById(req.params.id);
    if (!taskDoc) {
      return res.status(404).json({ success: false, message: 'Task not found.' });
    }

    const nextEmployeeId =
      typeof req.body?.assignedTo === 'string'
        ? req.body.assignedTo.trim().toUpperCase()
        : typeof req.body?.assignedEmployeeId === 'string'
          ? req.body.assignedEmployeeId.trim().toUpperCase()
          : null;

    if (nextEmployeeId && nextEmployeeId !== taskDoc.assignedEmployeeId) {
      const employee = await Employee.findOne({ employeeId: nextEmployeeId });
      if (!employee) {
        return res.status(404).json({
          success: false,
          message: `Assigned employee "${nextEmployeeId}" not found.`,
        });
      }
      taskDoc.assignedTo = employee._id;
      taskDoc.assignedEmployeeId = employee.employeeId;
    }

    const editableFields = [
      'title',
      'description',
      'startTime',
      'endTime',
      'target',
      'targetUnit',
      'priority',
      'category',
      'recurrence',
    ];
    for (const field of editableFields) {
      if (req.body?.[field] !== undefined) {
        taskDoc[field] =
          typeof req.body[field] === 'string' ? req.body[field].trim() : req.body[field];
      }
    }

    if (req.body?.targetCount !== undefined) {
      taskDoc.targetCount = Math.max(1, Number(req.body.targetCount) || 1);
    }
    if (req.body?.reminderMinutesBefore !== undefined) {
      taskDoc.reminderMinutesBefore = Math.max(0, Number(req.body.reminderMinutesBefore) || 0);
    }
    if (req.body?.isBreak !== undefined) {
      taskDoc.isBreak = Boolean(req.body.isBreak);
    }

    await taskDoc.save();
    await taskDoc.populate('assignedTo', 'name employeeId');

    return res.status(200).json({
      success: true,
      message: 'Task updated.',
      task: formatTask(taskDoc),
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * PATCH /api/tasks/:id/status
 * Allows Admin or the assigned Employee to start, complete, or update status of a task.
 */
export async function updateTaskStatus(req, res, next) {
  try {
    const taskDoc = await Task.findById(req.params.id).populate('assignedTo', 'name employeeId user');
    if (!taskDoc) {
      return res.status(404).json({ success: false, message: 'Task not found.' });
    }

    const isAdmin = normalizeUserRole(req.user.role) === 'admin';
    if (!isAdmin && taskDoc.assignedEmployeeId !== req.user.employeeId) {
      return res.status(403).json({
        success: false,
        message: 'You can only update tasks assigned to you.',
      });
    }

    const nextStatus = req.body?.status;
    if (!['Pending', 'In Progress', 'Completed', 'Overdue'].includes(nextStatus)) {
      return res.status(400).json({ success: false, message: 'Invalid task status.' });
    }

    const ist = getISTNow();
    taskDoc.status = nextStatus;

    if (nextStatus === 'In Progress') {
      taskDoc.startedAt = taskDoc.startedAt || ist.hhmm;
      await createNotificationSafe({
        recipientUser: taskDoc.assignedTo?.user || req.user._id,
        recipientEmployeeId: taskDoc.assignedEmployeeId,
        task: taskDoc._id,
        type: 'task_start',
        title: `Started: ${taskDoc.title}`,
        message: `${taskDoc.title} is now In Progress (${taskDoc.target}).`,
      });
    }

    if (nextStatus === 'Completed') {
      taskDoc.completedAt = ist.hhmm;
      taskDoc.achievedCount = Math.max(
        Number(taskDoc.achievedCount) || 0,
        Number(taskDoc.targetCount) || 1,
      );
      await createNotificationSafe({
        recipientUser: taskDoc.assignedTo?.user || req.user._id,
        recipientEmployeeId: taskDoc.assignedEmployeeId,
        task: taskDoc._id,
        type: 'task_completed',
        title: `Completed: ${taskDoc.title}`,
        message: `Target "${taskDoc.target}" completed at ${formatTime12(ist.hhmm)}.`,
      });
    }

    await taskDoc.save();

    return res.status(200).json({
      success: true,
      message: `Task marked as ${nextStatus}.`,
      task: formatTask(taskDoc),
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * PATCH /api/tasks/:id/progress
 * Allows Admin or the assigned Employee to log numeric target progress and notes.
 */
export async function updateTaskProgress(req, res, next) {
  try {
    const taskDoc = await Task.findById(req.params.id).populate('assignedTo', 'name employeeId');
    if (!taskDoc) {
      return res.status(404).json({ success: false, message: 'Task not found.' });
    }

    const isAdmin = normalizeUserRole(req.user.role) === 'admin';
    if (!isAdmin && taskDoc.assignedEmployeeId !== req.user.employeeId) {
      return res.status(403).json({
        success: false,
        message: 'You can only update progress on tasks assigned to you.',
      });
    }

    if (req.body?.achievedCount !== undefined) {
      taskDoc.achievedCount = Math.max(0, Number(req.body.achievedCount) || 0);
    }
    if (req.body?.note !== undefined) {
      taskDoc.note = String(req.body.note).trim();
    }

    await taskDoc.save();

    return res.status(200).json({
      success: true,
      message: 'Task progress saved.',
      task: formatTask(taskDoc),
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * DELETE /api/tasks/:id
 * Admin-only endpoint to delete a task.
 */
export async function deleteTask(req, res, next) {
  try {
    const taskDoc = await Task.findByIdAndDelete(req.params.id);
    if (!taskDoc) {
      return res.status(404).json({ success: false, message: 'Task not found.' });
    }

    return res.status(200).json({
      success: true,
      message: 'Task deleted.',
    });
  } catch (error) {
    return next(error);
  }
}
