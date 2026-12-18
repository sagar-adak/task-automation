import { apiRequest } from './apiClient';

/**
 * Employee directory & Admin approval service connected to `/api/employees`.
 */
export const employeeService = {
  async getEmployees() {
    const data = await apiRequest('/employees', { method: 'GET' });
    return data.employees || [];
  },

  async getPendingEmployees() {
    const data = await apiRequest('/employees/pending', { method: 'GET' });
    return data.employees || [];
  },

  async createEmployee(payload) {
    const data = await apiRequest('/employees', {
      method: 'POST',
      body: payload,
    });
    return data.employee;
  },

  async approveEmployee(employeeId) {
    const data = await apiRequest(`/employees/${encodeURIComponent(employeeId)}/approve`, {
      method: 'PATCH',
    });
    return data.employee;
  },

  async rejectEmployee(employeeId) {
    const data = await apiRequest(`/employees/${encodeURIComponent(employeeId)}/reject`, {
      method: 'PATCH',
    });
    return data.employee;
  },

  async updateEmployeeStatus(employeeId, status) {
    const data = await apiRequest(`/employees/${encodeURIComponent(employeeId)}/status`, {
      method: 'PATCH',
      body: { status },
    });
    return data.employee;
  },

  async updateEmployee(employeeId, updates) {
    const data = await apiRequest(`/employees/${encodeURIComponent(employeeId)}`, {
      method: 'PATCH',
      body: updates,
    });
    return data.employee;
  },

  async deleteEmployee(employeeId) {
    return apiRequest(`/employees/${encodeURIComponent(employeeId)}`, {
      method: 'DELETE',
    });
  },
};
