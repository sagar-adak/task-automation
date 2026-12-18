import Notification from '../models/Notification.js';

/**
 * Persists a notification in MongoDB Atlas.
 * When `eventKey` is provided, MongoDB's unique index prevents duplicate reminders.
 *
 * @param {Object} payload
 * @returns {Promise<import('mongoose').Document|null>}
 */
export async function createNotificationSafe(payload) {
  try {
    return await Notification.create({
      recipientUser: payload.recipientUser || null,
      recipientEmployeeId: payload.recipientEmployeeId || null,
      task: payload.task || null,
      schedule: payload.schedule || null,
      type: payload.type || 'info',
      title: payload.title,
      message: payload.message,
      read: false,
      ...(payload.eventKey ? { eventKey: payload.eventKey } : {}),
    });
  } catch (error) {
    // Ignore duplicate key errors on `eventKey` so cron jobs remain idempotent.
    if (error?.code === 11000) {
      return null;
    }
    throw error;
  }
}
