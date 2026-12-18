import Employee from '../models/Employee.js';
import User from '../models/User.js';
import {
  ACCOUNT_STATUSES,
  escapeRegex,
  normalizeAccountStatus,
  normalizeUserRole,
} from '../utils/accountStatus.js';
import { revokeUserSessions } from '../utils/sessionUtils.js';

function formatEmployee(empDoc) {
  return {
    id: empDoc.employeeId,
    _id: empDoc._id.toString(),
    employeeId: empDoc.employeeId,
    name: empDoc.name,
    email: empDoc.email,
    designation: empDoc.designation,
    department: empDoc.department || 'Operations',
    phone: empDoc.phone || '',
    shift: empDoc.shift || '10:00 AM - 07:00 PM IST',
    avatarColor: empDoc.avatarColor || 'bg-indigo-600',
    status: normalizeAccountStatus(empDoc.status),
    createdAt: empDoc.createdAt,
    baselineAssigned: 0,
    baselineCompleted: 0,
  };
}

async function findEmployeeByParam(idParam) {
  const trimmed = String(idParam || '').trim();
  if (!trimmed) return null;

  return Employee.findOne({
    $or: [
      { employeeId: trimmed.toUpperCase() },
      ...(trimmed.match(/^[0-9a-fA-F]{24}$/) ? [{ _id: trimmed }] : []),
    ],
  });
}

async function syncEmployeeStatusWithUser(employeeDoc, nextStatus) {
  employeeDoc.status = nextStatus;
  await employeeDoc.save();

  const linkedUser = await User.findOne({
    $or: [
      { employeeId: employeeDoc.employeeId },
      ...(employeeDoc.user ? [{ _id: employeeDoc.user }] : []),
    ],
  }).select('_id');

  await User.updateOne(
    {
      $or: [
        { employeeId: employeeDoc.employeeId },
        ...(employeeDoc.user ? [{ _id: employeeDoc.user }] : []),
      ],
    },
    {
      $set: {
        status: nextStatus,
        name: employeeDoc.name,
        email: employeeDoc.email,
        designation: employeeDoc.designation,
        department: employeeDoc.department,
        shift: employeeDoc.shift,
      },
    },
  );

  if (linkedUser && nextStatus !== 'active') {
    await revokeUserSessions(linkedUser._id);
  }
}

/**
 * GET /api/employees
 * Admin sees all employees (pending, active, rejected, inactive).
 * Employees see a limited read-only directory of active team members.
 */
export async function getEmployees(req, res, next) {
  try {
    const isAdmin = normalizeUserRole(req.user.role) === 'admin';
    const query = isAdmin ? {} : { status: { $in: ['active', 'Active'] } };
    const employees = await Employee.find(query).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      employees: employees.map(formatEmployee),
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * GET /api/employees/pending
 * Admin-only endpoint returning pending employee registration requests.
 */
export async function getPendingEmployees(req, res, next) {
  try {
    const pendingEmployees = await Employee.find({
      status: { $in: ['pending', 'Pending Approval'] },
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      employees: pendingEmployees.map(formatEmployee),
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * POST /api/employees
 * Admin-only endpoint to create a new employee and optional linked login account.
 */
export async function createEmployee(req, res, next) {
  let createdEmployeeId = null;

  try {
    const employeeId =
      typeof req.body?.employeeId === 'string'
        ? req.body.employeeId.trim().toUpperCase()
        : '';
    const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
    const email =
      typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const designation =
      typeof req.body?.designation === 'string' ? req.body.designation.trim() : '';
    const department =
      typeof req.body?.department === 'string' ? req.body.department.trim() : 'Operations';
    const phone = typeof req.body?.phone === 'string' ? req.body.phone.trim() : '';
    const shift =
      typeof req.body?.shift === 'string' ? req.body.shift.trim() : '10:00 AM - 07:00 PM IST';
    const status = ACCOUNT_STATUSES.includes(normalizeAccountStatus(req.body?.status))
      ? normalizeAccountStatus(req.body?.status || 'active')
      : 'active';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (!employeeId || !name || !email || !designation) {
      return res.status(400).json({
        success: false,
        message: 'Employee ID, name, email, and designation are required.',
      });
    }

    const emailPattern = new RegExp(`^${escapeRegex(email)}$`, 'i');
    const existing = await Employee.findOne({ $or: [{ employeeId }, { email: emailPattern }] });
    if (existing) {
      return res.status(409).json({
        success: false,
        message: 'An employee with this Employee ID or email already exists.',
      });
    }

    const employeeDoc = await Employee.create({
      employeeId,
      name,
      email,
      designation,
      department,
      phone,
      shift,
      avatarColor: req.body?.avatarColor || 'bg-indigo-600',
      status,
    });
    createdEmployeeId = employeeDoc._id;

    if (password) {
      if (password.length < 6) {
        await Employee.findByIdAndDelete(createdEmployeeId);
        return res.status(400).json({
          success: false,
          message: 'Password must be at least 6 characters long.',
        });
      }

      const existingUser = await User.findOne({
        $or: [{ employeeId }, { email: emailPattern }],
      });
      if (existingUser) {
        await Employee.findByIdAndDelete(createdEmployeeId);
        return res.status(409).json({
          success: false,
          message: 'A user login account with this Employee ID or email already exists.',
        });
      }

      const userDoc = await User.create({
        name,
        email,
        password,
        role: 'employee',
        employeeId,
        employee: employeeDoc._id,
        designation,
        department,
        shift,
        avatarColor: employeeDoc.avatarColor,
        status,
      });
      employeeDoc.user = userDoc._id;
      await employeeDoc.save();
    }

    return res.status(201).json({
      success: true,
      message: 'Employee created successfully.',
      employee: formatEmployee(employeeDoc),
    });
  } catch (error) {
    if (createdEmployeeId) {
      await Employee.findByIdAndDelete(createdEmployeeId).catch(() => {});
    }
    return next(error);
  }
}

/**
 * PATCH /api/employees/:id/approve
 * Admin-only endpoint to approve a pending employee registration and set status to `active`.
 */
export async function approveEmployee(req, res, next) {
  try {
    const employeeDoc = await findEmployeeByParam(req.params.id);
    if (!employeeDoc) {
      return res.status(404).json({
        success: false,
        message: 'Employee not found.',
      });
    }

    await syncEmployeeStatusWithUser(employeeDoc, 'active');

    return res.status(200).json({
      success: true,
      message: `${employeeDoc.name} has been approved and activated.`,
      employee: formatEmployee(employeeDoc),
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * PATCH /api/employees/:id/reject
 * Admin-only endpoint to reject a pending employee registration (`rejected`).
 */
export async function rejectEmployee(req, res, next) {
  try {
    const employeeDoc = await findEmployeeByParam(req.params.id);
    if (!employeeDoc) {
      return res.status(404).json({
        success: false,
        message: 'Employee not found.',
      });
    }

    await syncEmployeeStatusWithUser(employeeDoc, 'rejected');

    return res.status(200).json({
      success: true,
      message: `${employeeDoc.name}'s registration request has been rejected.`,
      employee: formatEmployee(employeeDoc),
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * PATCH /api/employees/:id/status
 * Admin-only endpoint to activate (`active`) or deactivate (`inactive`) an employee account.
 */
export async function updateEmployeeStatus(req, res, next) {
  try {
    const employeeDoc = await findEmployeeByParam(req.params.id);
    if (!employeeDoc) {
      return res.status(404).json({
        success: false,
        message: 'Employee not found.',
      });
    }

    const requestedStatus = normalizeAccountStatus(req.body?.status);
    if (!['active', 'inactive', 'rejected', 'pending'].includes(requestedStatus)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid account status.',
      });
    }

    await syncEmployeeStatusWithUser(employeeDoc, requestedStatus);

    return res.status(200).json({
      success: true,
      message: `${employeeDoc.name}'s status updated to ${requestedStatus}.`,
      employee: formatEmployee(employeeDoc),
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * PATCH /api/employees/:id
 * Admin-only endpoint to update employee profile details and sync linked User account.
 */
export async function updateEmployee(req, res, next) {
  try {
    const employeeDoc = await findEmployeeByParam(req.params.id);

    if (!employeeDoc) {
      return res.status(404).json({
        success: false,
        message: 'Employee not found.',
      });
    }

    const allowedFields = ['name', 'email', 'designation', 'department', 'phone', 'shift'];
    for (const field of allowedFields) {
      if (req.body?.[field] !== undefined) {
        employeeDoc[field] =
          field === 'email'
            ? String(req.body[field]).trim().toLowerCase()
            : String(req.body[field]).trim();
      }
    }

    const nextStatus =
      req.body?.status !== undefined
        ? normalizeAccountStatus(req.body.status)
        : normalizeAccountStatus(employeeDoc.status);

    await syncEmployeeStatusWithUser(employeeDoc, nextStatus);

    return res.status(200).json({
      success: true,
      message: 'Employee updated successfully.',
      employee: formatEmployee(employeeDoc),
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * DELETE /api/employees/:id
 * Admin-only endpoint to remove an employee and linked employee User account.
 */
export async function deleteEmployee(req, res, next) {
  try {
    const employeeDoc = await findEmployeeByParam(req.params.id);

    if (!employeeDoc) {
      return res.status(404).json({
        success: false,
        message: 'Employee not found.',
      });
    }

    const linkedUser = await User.findOne({
      employeeId: employeeDoc.employeeId,
      role: { $in: ['employee', 'Employee'] },
    }).select('_id');

    if (linkedUser) {
      await revokeUserSessions(linkedUser._id);
      await User.deleteOne({ _id: linkedUser._id });
    }
    await employeeDoc.deleteOne();

    return res.status(200).json({
      success: true,
      message: 'Employee deleted successfully.',
    });
  } catch (error) {
    return next(error);
  }
}
