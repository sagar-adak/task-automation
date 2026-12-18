import { apiRequest } from './apiClient';

/**
 * Notification service connected to MongoDB Atlas `/api/notifications`.
 */
export const notificationService = {
  async getNotifications() {
    const data = await apiRequest('/notifications', { method: 'GET' });
    return data.notifications || [];
  },

  async markRead(notificationId) {
    const data = await apiRequest(`/notifications/${encodeURIComponent(notificationId)}/read`, {
      method: 'PATCH',
    });
    return data.notification;
  },

  async markAllRead() {
    return apiRequest('/notifications/read-all', {
      method: 'PATCH',
    });
  },

  async clearNotifications() {
    return apiRequest('/notifications', {
      method: 'DELETE',
    });
  },
};
