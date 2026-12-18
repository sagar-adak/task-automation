import Employee from '../models/Employee.js';
import Schedule from '../models/Schedule.js';
import { materializeSchedulesForDate } from '../services/scheduleMaterializer.js';
import { normalizeUserRole } from '../utils/accountStatus.js';

function formatSchedule(doc) {
  const emp = doc.assignedTo && typeof doc.assignedTo === 'object' ? doc.assignedTo : null;
  return {
    id: doc._id.toString(),
    _id: doc._id.toString(),
    title: doc.title,
    description: doc.description || '',
    startTime: doc.startTime,
    endTime: doc.endTime || '',
    target: doc.target,
    targetCount: doc.targetCount,
    targetUnit: doc.targetUnit,
    priority: doc.priority,
    assignedTo: doc.assignedEmployeeId,
    assignedEmployeeId: doc.assignedEmployeeId,
    assignedEmployeeName: emp?.name || doc.assignedEmployeeId,
    category: doc.category || 'calls',
    isBreak: Boolean(doc.isBreak),
    recurrence: doc.recurrence || 'daily',
    reminderMinutesBefore: doc.reminderMinutesBefore ?? 5,
    timezone: doc.timezone || 'Asia/Kolkata',
    isActive: Boolean(doc.isActive),
  };
}

/**
 * GET /api/schedules
 * Admin sees all daily schedule templates; Employees see only schedules assigned to them.
 */
export async function getSchedules(req, res, next) {
  try {
    const filter =
      normalizeUserRole(req.user.role) === 'admin'
        ? {}
        : { assignedEmployeeId: req.user.employeeId, isActive: true };

    const schedules = await Schedule.find(filter)
      .populate('assignedTo', 'name employeeId')
      .sort({ startTime: 1 });

    return res.status(200).json({
      success: true,
      schedules: schedules.map(formatSchedule),
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * POST /api/schedules
 * Admin-only endpoint to create a recurring daily schedule template and materialize today's task.
 */
export async function createSchedule(req, res, next) {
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
        message: 'Title, start time, and assigned employee are required.',
      });
    }

    const employee = await Employee.findOne({ employeeId: assignedEmployeeId });
    if (!employee) {
      return res.status(404).json({
        success: false,
        message: `Employee "${assignedEmployeeId}" not found.`,
      });
    }

    const scheduleDoc = await Schedule.create({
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
      assignedTo: employee._id,
      assignedEmployeeId: employee.employeeId,
      category: req.body?.category || 'calls',
      isBreak: Boolean(req.body?.isBreak),
      recurrence: ['daily', 'weekdays', 'once'].includes(req.body?.recurrence)
        ? req.body.recurrence
        : 'daily',
      reminderMinutesBefore: Number(req.body?.reminderMinutesBefore ?? 5),
      timezone: 'Asia/Kolkata',
      isActive: req.body?.isActive !== undefined ? Boolean(req.body.isActive) : true,
      createdBy: req.user._id,
    });

    await materializeSchedulesForDate();
    await scheduleDoc.populate('assignedTo', 'name employeeId');

    return res.status(201).json({
      success: true,
      message: 'Schedule created successfully.',
      schedule: formatSchedule(scheduleDoc),
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * PATCH /api/schedules/:id
 * Admin-only endpoint to update a schedule template.
 */
export async function updateSchedule(req, res, next) {
  try {
    const scheduleDoc = await Schedule.findById(req.params.id);
    if (!scheduleDoc) {
      return res.status(404).json({ success: false, message: 'Schedule not found.' });
    }

    const nextEmployeeId =
      typeof req.body?.assignedTo === 'string'
        ? req.body.assignedTo.trim().toUpperCase()
        : typeof req.body?.assignedEmployeeId === 'string'
          ? req.body.assignedEmployeeId.trim().toUpperCase()
          : null;

    if (nextEmployeeId && nextEmployeeId !== scheduleDoc.assignedEmployeeId) {
      const employee = await Employee.findOne({ employeeId: nextEmployeeId });
      if (!employee) {
        return res.status(404).json({ success: false, message: 'Employee not found.' });
      }
      scheduleDoc.assignedTo = employee._id;
      scheduleDoc.assignedEmployeeId = employee.employeeId;
    }

    const fields = [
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
    for (const field of fields) {
      if (req.body?.[field] !== undefined) {
        scheduleDoc[field] =
          typeof req.body[field] === 'string' ? req.body[field].trim() : req.body[field];
      }
    }

    if (req.body?.targetCount !== undefined) {
      scheduleDoc.targetCount = Math.max(1, Number(req.body.targetCount) || 1);
    }
    if (req.body?.reminderMinutesBefore !== undefined) {
      scheduleDoc.reminderMinutesBefore = Math.max(0, Number(req.body.reminderMinutesBefore) || 0);
    }
    if (req.body?.isBreak !== undefined) {
      scheduleDoc.isBreak = Boolean(req.body.isBreak);
    }
    if (req.body?.isActive !== undefined) {
      scheduleDoc.isActive = Boolean(req.body.isActive);
    }

    await scheduleDoc.save();
    await scheduleDoc.populate('assignedTo', 'name employeeId');

    return res.status(200).json({
      success: true,
      message: 'Schedule updated.',
      schedule: formatSchedule(scheduleDoc),
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * DELETE /api/schedules/:id
 */
export async function deleteSchedule(req, res, next) {
  try {
    const deleted = await Schedule.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Schedule not found.' });
    }
    return res.status(200).json({ success: true, message: 'Schedule deleted.' });
  } catch (error) {
    return next(error);
  }
}
