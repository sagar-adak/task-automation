import Notification from '../models/Notification.js';
import { normalizeUserRole } from '../utils/accountStatus.js';

function formatNotification(doc) {
  return {
    id: doc._id.toString(),
    _id: doc._id.toString(),
    type: doc.type,
    title: doc.title,
    message: doc.message,
    taskId: doc.task ? doc.task.toString() : null,
    employeeId: doc.recipientEmployeeId || null,
    read: Boolean(doc.read),
    timestamp: doc.createdAt,
  };
}

function buildVisibilityFilter(user) {
  if (normalizeUserRole(user.role) === 'admin') {
    return {};
  }
  return {
    $or: [{ recipientUser: user._id }, { recipientEmployeeId: user.employeeId }],
  };
}

/**
 * GET /api/notifications
 * Admin retrieves notifications; Employees receive only their own notifications.
 */
export async function getNotifications(req, res, next) {
  try {
    const filter = buildVisibilityFilter(req.user);
    const items = await Notification.find(filter).sort({ createdAt: -1 }).limit(120);

    return res.status(200).json({
      success: true,
      notifications: items.map(formatNotification),
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * GET /api/notifications/unread-count
 */
export async function getUnreadCount(req, res, next) {
  try {
    const filter = { ...buildVisibilityFilter(req.user), read: false };
    const unreadCount = await Notification.countDocuments(filter);

    return res.status(200).json({
      success: true,
      unreadCount,
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * PATCH /api/notifications/:id/read
 */
export async function markNotificationRead(req, res, next) {
  try {
    const doc = await Notification.findById(req.params.id);
    if (!doc) {
      return res.status(404).json({ success: false, message: 'Notification not found.' });
    }

    const isAdmin = normalizeUserRole(req.user.role) === 'admin';
    const isOwner =
      doc.recipientUser?.toString() === req.user._id.toString() ||
      doc.recipientEmployeeId === req.user.employeeId;

    if (!isAdmin && !isOwner) {
      return res.status(403).json({
        success: false,
        message: 'Access denied for this notification.',
      });
    }

    doc.read = true;
    await doc.save();

    return res.status(200).json({
      success: true,
      notification: formatNotification(doc),
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * PATCH /api/notifications/read-all
 */
export async function markAllNotificationsRead(req, res, next) {
  try {
    const filter = { ...buildVisibilityFilter(req.user), read: false };
    await Notification.updateMany(filter, { $set: { read: true } });

    return res.status(200).json({
      success: true,
      message: 'All notifications marked as read.',
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * DELETE /api/notifications
 */
export async function clearNotifications(req, res, next) {
  try {
    const filter = buildVisibilityFilter(req.user);
    await Notification.deleteMany(filter);

    return res.status(200).json({
      success: true,
      message: 'Notification history cleared.',
    });
  } catch (error) {
    return next(error);
  }
}
