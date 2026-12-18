import { apiRequest } from './apiClient';

/**
 * Task, recurring daily schedule, and hourly work update service connected to MongoDB Atlas.
 */
export const taskService = {
  async getTasks(isAdmin, dateKey) {
    const query = dateKey ? `?dateKey=${encodeURIComponent(dateKey)}` : '';
    const path = isAdmin ? `/tasks${query}` : `/tasks/my-tasks${query}`;
    const data = await apiRequest(path, { method: 'GET' });
    return data.tasks || [];
  },

  async createTask(payload) {
    const data = await apiRequest('/tasks', {
      method: 'POST',
      body: payload,
    });
    return data.task;
  },

  async updateTask(taskId, updates) {
    const data = await apiRequest(`/tasks/${encodeURIComponent(taskId)}`, {
      method: 'PATCH',
      body: updates,
    });
    return data.task;
  },

  async updateTaskStatus(taskId, status) {
    const data = await apiRequest(`/tasks/${encodeURIComponent(taskId)}/status`, {
      method: 'PATCH',
      body: { status },
    });
    return data.task;
  },

  async updateTaskProgress(taskId, achievedCount, note) {
    const data = await apiRequest(`/tasks/${encodeURIComponent(taskId)}/progress`, {
      method: 'PATCH',
      body: { achievedCount, note },
    });
    return data.task;
  },

  async deleteTask(taskId) {
    return apiRequest(`/tasks/${encodeURIComponent(taskId)}`, {
      method: 'DELETE',
    });
  },

  async getSchedules() {
    const data = await apiRequest('/schedules', { method: 'GET' });
    return data.schedules || [];
  },

  async createSchedule(payload) {
    const data = await apiRequest('/schedules', {
      method: 'POST',
      body: payload,
    });
    return data.schedule;
  },

  async deleteSchedule(scheduleId) {
    return apiRequest(`/schedules/${encodeURIComponent(scheduleId)}`, {
      method: 'DELETE',
    });
  },

  async getWorkUpdates() {
    const data = await apiRequest('/work-updates', { method: 'GET' });
    return data.workUpdates || [];
  },

  async submitWorkUpdate(payload) {
    const data = await apiRequest('/work-updates', {
      method: 'POST',
      body: payload,
    });
    return data.workUpdate;
  },
};
