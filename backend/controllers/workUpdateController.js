import Employee from '../models/Employee.js';
import User from '../models/User.js';
import WorkUpdate from '../models/WorkUpdate.js';
import { createNotificationSafe } from '../services/notificationHelper.js';
import { normalizeUserRole } from '../utils/accountStatus.js';
import { getISTNow } from '../utils/istTime.js';

function formatWorkUpdate(doc) {
  return {
    id: doc._id.toString(),
    dateKey: doc.dateKey,
    employeeId: doc.employeeId,
    employeeName: doc.employeeName,
    summary: doc.summary,
    callsDone: doc.callsDone,
    leadsGenerated: doc.leadsGenerated,
    submittedAt: doc.createdAt,
  };
}

/**
 * GET /api/work-updates
 * Admin sees all updates; Employees see only their own work updates.
 */
export async function getWorkUpdates(req, res, next) {
  try {
    const filter =
      normalizeUserRole(req.user.role) === 'admin'
        ? {}
        : { employeeId: req.user.employeeId };

    const items = await WorkUpdate.find(filter).sort({ createdAt: -1 }).limit(100);

    return res.status(200).json({
      success: true,
      workUpdates: items.map(formatWorkUpdate),
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * POST /api/work-updates
 * Saves an hourly work update to MongoDB Atlas and notifies Admin users.
 */
export async function createWorkUpdate(req, res, next) {
  try {
    const summary = typeof req.body?.summary === 'string' ? req.body.summary.trim() : '';
    if (!summary) {
      return res.status(400).json({
        success: false,
        message: 'Work update summary is required.',
      });
    }

    const callsDone = Math.max(0, Number(req.body?.callsDone) || 0);
    const leadsGenerated = Math.max(0, Number(req.body?.leadsGenerated) || 0);
    const { dateKey } = getISTNow();
    const empDoc = await Employee.findOne({ employeeId: req.user.employeeId });

    const entry = await WorkUpdate.create({
      employee: empDoc?._id || null,
      employeeId: req.user.employeeId,
      employeeName: req.user.name,
      dateKey,
      summary,
      callsDone,
      leadsGenerated,
    });

    // Notify Admins and confirm to the submitting employee.
    const admins = await User.find({
      role: { $in: ['admin', 'Admin'] },
      status: { $in: ['active', 'Active'] },
    }).select('_id employeeId');

    await createNotificationSafe({
      recipientUser: req.user._id,
      recipientEmployeeId: req.user.employeeId,
      type: 'hourly_update',
      title: `Work Update Submitted by ${req.user.name}`,
      message: `${summary} (Calls: ${callsDone}, Positive Leads: ${leadsGenerated})`,
    });

    for (const admin of admins) {
      if (admin._id.toString() === req.user._id.toString()) continue;
      await createNotificationSafe({
        recipientUser: admin._id,
        recipientEmployeeId: admin.employeeId,
        type: 'hourly_update',
        title: `Work Update Submitted by ${req.user.name}`,
        message: `${summary} (Calls: ${callsDone}, Positive Leads: ${leadsGenerated})`,
      });
    }

    return res.status(201).json({
      success: true,
      message: 'Work update submitted.',
      workUpdate: formatWorkUpdate(entry),
    });
  } catch (error) {
    return next(error);
  }
}
