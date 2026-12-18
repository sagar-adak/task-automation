import { apiRequest } from './apiClient';

/**
 * Dashboard & performance analytics service backed by real MongoDB aggregations.
 */
export const analyticsService = {
  async getDashboardSummary() {
    const data = await apiRequest('/analytics/dashboard', { method: 'GET' });
    return data.summary;
  },

  async getPerformanceAnalytics(range = '7d') {
    return apiRequest(`/analytics/performance?range=${encodeURIComponent(range)}`, {
      method: 'GET',
    });
  },
};
