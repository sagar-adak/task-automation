import { useCallback, useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { DEFAULT_GLOBAL_SETTINGS } from '../data/defaultSettings';
import { useAuth } from '../hooks/useAuth';
import { employeeService } from '../services/employeeService';
import { notificationService } from '../services/notificationService';
import { settingsService } from '../services/settingsService';
import { taskService } from '../services/taskService';
import { playNotificationSound } from '../utils/soundUtils';
import { computeDashboardStats } from '../utils/taskStats';
import {
  computeTaskStatus,
  getISTNow,
  getTaskDeadlineMinutes,
  parseTimeToMinutes,
} from '../utils/timeUtils';
import { AppContext } from './appContextInstance';

const PERSONAL_PREF_KEYS = ['soundEnabled', 'popupEnabled', 'theme'];

/**
 * Provides shared application state backed by MongoDB Atlas REST APIs.
 * LocalStorage is strictly limited to non-sensitive personal UI preferences
 * (`soundEnabled`, `popupEnabled`, `theme`).
 */
export function AppProvider({ children }) {
  const { user } = useAuth();
  const [istNow, setIstNow] = useState(() => getISTNow());

  const [tasks, setTasks] = useState([]);
  const [schedules, setSchedules] = useState([]);
  const [workUpdates, setWorkUpdates] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [dataLoading, setDataLoading] = useState(true);

  const [personalPrefs, setPersonalPrefs] = useState(() => settingsService.getPersonalPrefs());
  const [globalSettings, setGlobalSettings] = useState(DEFAULT_GLOBAL_SETTINGS);

  const role = user?.role === 'admin' ? 'Admin' : 'Employee';
  const isAdmin = role === 'Admin';
  const activeEmployeeId = user?.employeeId || '';

  const settings = useMemo(
    () => ({ ...globalSettings, ...personalPrefs }),
    [globalSettings, personalPrefs],
  );

  // Live 1-second Asia/Kolkata clock tick
  useEffect(() => {
    const timer = setInterval(() => {
      setIstNow(getISTNow());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Sync theme mode with document root
  useEffect(() => {
    const root = document.documentElement;
    if (personalPrefs.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [personalPrefs.theme]);

  const refreshTasks = useCallback(async () => {
    if (!user) return;
    try {
      const list = await taskService.getTasks(user.role === 'admin');
      setTasks(list);
    } catch {
      // Preserve existing state on transient polling failure
    }
  }, [user]);

  const refreshNotifications = useCallback(async () => {
    if (!user) return;
    try {
      const list = await notificationService.getNotifications();
      setNotifications(list);
    } catch {
      // Preserve existing state on transient polling failure
    }
  }, [user]);

  // Hydrate all real business data from MongoDB Atlas once authenticated.
  useEffect(() => {
    let active = true;
    if (!user) return undefined;

    Promise.all([
      taskService.getTasks(user.role === 'admin').catch(() => []),
      taskService.getSchedules().catch(() => []),
      employeeService.getEmployees().catch(() => []),
      notificationService.getNotifications().catch(() => []),
      taskService.getWorkUpdates().catch(() => []),
      settingsService.getGlobalSettings().catch(() => DEFAULT_GLOBAL_SETTINGS),
    ])
      .then(([taskList, scheduleList, empList, notifList, updateList, serverSettings]) => {
        if (!active) return;
        setTasks(taskList);
        setSchedules(scheduleList);
        setEmployees(empList);
        setNotifications(notifList);
        setWorkUpdates(updateList);
        setGlobalSettings(serverSettings);
      })
      .finally(() => {
        if (active) setDataLoading(false);
      });

    return () => {
      active = false;
    };
  }, [user]);

  const activeEmployee = useMemo(() => {
    const matched = employees.find((e) => e.id === activeEmployeeId);
    if (matched) return matched;
    if (user) {
      return {
        id: user.employeeId,
        name: user.name,
        email: user.email,
        designation: user.designation || (user.role === 'admin' ? 'Administrator' : 'Employee'),
        department: user.department || 'Operations',
        shift: user.shift || '10:00 AM - 07:00 PM IST',
        avatarColor: user.avatarColor || 'bg-indigo-600',
      };
    }
    return null;
  }, [employees, activeEmployeeId, user]);

  const markNotificationRead = useCallback(async (id) => {
    try {
      await notificationService.markRead(id);
      setNotifications((prev) =>
        prev.map((item) => (item.id === id ? { ...item, read: true } : item)),
      );
    } catch (error) {
      toast.error(error?.message || 'Failed to mark notification read');
    }
  }, []);

  const markAllNotificationsRead = useCallback(async () => {
    try {
      await notificationService.markAllRead();
      setNotifications((prev) => prev.map((item) => ({ ...item, read: true })));
    } catch (error) {
      toast.error(error?.message || 'Failed to mark notifications read');
    }
  }, []);

  const clearNotifications = useCallback(async () => {
    try {
      await notificationService.clearNotifications();
      setNotifications([]);
      toast.success('Notification history cleared');
    } catch (error) {
      toast.error(error?.message || 'Failed to clear notifications');
    }
  }, []);

  const unreadCount = useMemo(
    () => notifications.filter((item) => !item.read).length,
    [notifications],
  );

  // Enrich MongoDB tasks with live Asia/Kolkata time status and employee name.
  const tasksWithStatus = useMemo(() => {
    const empMap = new Map(employees.map((e) => [e.id, e]));

    return [...tasks]
      .sort((a, b) => {
        const minA = parseTimeToMinutes(a.startTime) ?? 9999;
        const minB = parseTimeToMinutes(b.startTime) ?? 9999;
        return minA - minB;
      })
      .map((task) => {
        const status = computeTaskStatus(task, istNow.totalMinutes);
        const assignedEmployee = empMap.get(task.assignedTo) || null;
        return {
          ...task,
          status,
          assignedEmployeeName:
            assignedEmployee?.name || task.assignedEmployeeName || task.assignedTo,
          assignedEmployee,
          startMinutes: parseTimeToMinutes(task.startTime),
          deadlineMinutes: getTaskDeadlineMinutes(task),
        };
      });
  }, [tasks, istNow.totalMinutes, employees]);

  const visibleTasks = useMemo(() => {
    if (isAdmin) return tasksWithStatus;
    return tasksWithStatus.filter((task) => task.assignedTo === activeEmployeeId);
  }, [tasksWithStatus, isAdmin, activeEmployeeId]);

  const stats = useMemo(
    () => computeDashboardStats(visibleTasks, istNow.totalMinutes),
    [visibleTasks, istNow.totalMinutes],
  );

  const addTask = useCallback(
    async (taskInput) => {
      if (!isAdmin) return null;
      try {
        const created = await taskService.createTask({
          title: taskInput.title.trim(),
          description: taskInput.description?.trim() || '',
          startTime: taskInput.startTime || '10:00',
          endTime: taskInput.endTime || '',
          target: taskInput.target?.trim() || 'Daily target',
          targetCount: Number(taskInput.targetCount) || 1,
          targetUnit: taskInput.targetUnit || 'tasks',
          priority: taskInput.priority || 'Medium',
          assignedTo: taskInput.assignedTo || activeEmployeeId,
          category: taskInput.category || 'calls',
          isBreak: Boolean(taskInput.isBreak),
          recurrence: taskInput.recurrence || 'daily',
          reminderMinutesBefore: Number(taskInput.reminderMinutesBefore ?? 5),
          dateKey: istNow.dateKey,
        });
        setTasks((prev) => [...prev, created]);
        toast.success(`Task "${created.title}" created`);
        return created;
      } catch (error) {
        toast.error(error?.message || 'Failed to create task');
        return null;
      }
    },
    [isAdmin, activeEmployeeId, istNow.dateKey],
  );

  const editTask = useCallback(
    async (taskId, updates) => {
      if (!isAdmin) return null;
      try {
        const updated = await taskService.updateTask(taskId, updates);
        setTasks((prev) => prev.map((t) => (t.id === taskId ? updated : t)));
        toast.success('Task updated');
        return updated;
      } catch (error) {
        toast.error(error?.message || 'Failed to update task');
        return null;
      }
    },
    [isAdmin],
  );

  const deleteTask = useCallback(
    async (taskId) => {
      if (!isAdmin) return;
      try {
        await taskService.deleteTask(taskId);
        setTasks((prev) => prev.filter((t) => t.id !== taskId));
        toast.success('Task deleted');
      } catch (error) {
        toast.error(error?.message || 'Failed to delete task');
      }
    },
    [isAdmin],
  );

  const startTask = useCallback(
    async (taskId) => {
      try {
        const updated = await taskService.updateTaskStatus(taskId, 'In Progress');
        setTasks((prev) => prev.map((t) => (t.id === taskId ? updated : t)));
        toast.success(`Started "${updated.title}"`);
        refreshNotifications();
      } catch (error) {
        toast.error(error?.message || 'Failed to start task');
      }
    },
    [refreshNotifications],
  );

  const completeTask = useCallback(
    async (taskId) => {
      try {
        const updated = await taskService.updateTaskStatus(taskId, 'Completed');
        setTasks((prev) => prev.map((t) => (t.id === taskId ? updated : t)));
        if (personalPrefs.soundEnabled) {
          playNotificationSound('complete');
        }
        toast.success(`Completed "${updated.title}"`);
        refreshNotifications();
      } catch (error) {
        toast.error(error?.message || 'Failed to complete task');
      }
    },
    [personalPrefs.soundEnabled, refreshNotifications],
  );

  const updateTaskProgress = useCallback(async (taskId, achievedCount, note) => {
    try {
      const updated = await taskService.updateTaskProgress(taskId, achievedCount, note);
      setTasks((prev) => prev.map((t) => (t.id === taskId ? updated : t)));
      toast.success('Progress saved');
    } catch (error) {
      toast.error(error?.message || 'Failed to update progress');
    }
  }, []);

  const createSchedule = useCallback(
    async (scheduleInput) => {
      if (!isAdmin) return null;
      try {
        const created = await taskService.createSchedule(scheduleInput);
        setSchedules((prev) => [...prev, created]);
        await refreshTasks();
        toast.success(`Recurring schedule "${created.title}" created`);
        return created;
      } catch (error) {
        toast.error(error?.message || 'Failed to create schedule');
        return null;
      }
    },
    [isAdmin, refreshTasks],
  );

  const deleteSchedule = useCallback(
    async (scheduleId) => {
      if (!isAdmin) return;
      try {
        await taskService.deleteSchedule(scheduleId);
        setSchedules((prev) => prev.filter((s) => s.id !== scheduleId));
        toast.success('Schedule deleted');
      } catch (error) {
        toast.error(error?.message || 'Failed to delete schedule');
      }
    },
    [isAdmin],
  );

  const addEmployee = useCallback(
    async (empData) => {
      if (!isAdmin) return null;
      try {
        const created = await employeeService.createEmployee({
          employeeId: empData.id?.trim(),
          name: empData.name.trim(),
          designation: empData.designation.trim(),
          department: empData.department?.trim() || 'Operations',
          email: empData.email?.trim() || '',
          phone: empData.phone?.trim() || '',
          shift: empData.shift?.trim() || '10:00 AM - 07:00 PM IST',
          avatarColor: empData.avatarColor || 'bg-indigo-600',
          status: empData.status || 'active',
          password: empData.password || undefined,
        });
        setEmployees((prev) => [created, ...prev]);
        toast.success(`Employee ${created.name} added`);
        return created;
      } catch (error) {
        toast.error(error?.message || 'Failed to add employee');
        return null;
      }
    },
    [isAdmin],
  );

  const editEmployee = useCallback(
    async (empId, updates) => {
      if (!isAdmin) return null;
      try {
        const updated = await employeeService.updateEmployee(empId, updates);
        setEmployees((prev) => prev.map((emp) => (emp.id === empId ? updated : emp)));
        toast.success('Employee updated');
        return updated;
      } catch (error) {
        toast.error(error?.message || 'Failed to update employee');
        return null;
      }
    },
    [isAdmin],
  );

  const approveEmployee = useCallback(
    async (empId) => {
      if (!isAdmin) return null;
      try {
        const updated = await employeeService.approveEmployee(empId);
        setEmployees((prev) => prev.map((emp) => (emp.id === empId ? updated : emp)));
        toast.success(`${updated.name} approved and activated`);
        return updated;
      } catch (error) {
        toast.error(error?.message || 'Failed to approve employee');
        return null;
      }
    },
    [isAdmin],
  );

  const rejectEmployee = useCallback(
    async (empId) => {
      if (!isAdmin) return null;
      try {
        const updated = await employeeService.rejectEmployee(empId);
        setEmployees((prev) => prev.map((emp) => (emp.id === empId ? updated : emp)));
        toast.success(`${updated.name}'s registration rejected`);
        return updated;
      } catch (error) {
        toast.error(error?.message || 'Failed to reject employee');
        return null;
      }
    },
    [isAdmin],
  );

  const toggleEmployeeStatus = useCallback(
    async (empId, status) => {
      if (!isAdmin) return null;
      try {
        const updated = await employeeService.updateEmployeeStatus(empId, status);
        setEmployees((prev) => prev.map((emp) => (emp.id === empId ? updated : emp)));
        toast.success(`${updated.name} is now ${status}`);
        return updated;
      } catch (error) {
        toast.error(error?.message || 'Failed to update employee status');
        return null;
      }
    },
    [isAdmin],
  );

  const deleteEmployee = useCallback(
    async (empId) => {
      if (!isAdmin) return;
      try {
        await employeeService.deleteEmployee(empId);
        setEmployees((prev) => prev.filter((emp) => emp.id !== empId));
        toast.success('Employee removed');
      } catch (error) {
        toast.error(error?.message || 'Failed to delete employee');
      }
    },
    [isAdmin],
  );

  const submitWorkUpdate = useCallback(
    async ({ summary, callsDone, leadsGenerated }) => {
      try {
        const entry = await taskService.submitWorkUpdate({
          summary: summary.trim(),
          callsDone: Number(callsDone) || 0,
          leadsGenerated: Number(leadsGenerated) || 0,
        });
        setWorkUpdates((prev) => [entry, ...prev]);
        toast.success('Work update submitted');
        refreshNotifications();
      } catch (error) {
        toast.error(error?.message || 'Failed to submit work update');
      }
    },
    [refreshNotifications],
  );

  const updateSettings = useCallback(
    async (partial) => {
      const personalUpdates = {};
      const globalUpdates = {};

      for (const [key, val] of Object.entries(partial)) {
        if (PERSONAL_PREF_KEYS.includes(key)) {
          personalUpdates[key] = val;
        } else if (isAdmin) {
          globalUpdates[key] = val;
        }
      }

      if (Object.keys(personalUpdates).length > 0) {
        setPersonalPrefs((prev) => settingsService.savePersonalPrefs({ ...prev, ...personalUpdates }));
      }

      if (Object.keys(globalUpdates).length > 0 && isAdmin) {
        try {
          const updatedGlobal = await settingsService.updateGlobalSettings(globalUpdates);
          setGlobalSettings((prev) => ({ ...prev, ...updatedGlobal }));
          toast.success('Global settings saved');
        } catch (error) {
          toast.error(error?.message || 'Failed to save global settings');
        }
      }
    },
    [isAdmin],
  );

  const value = {
    istNow,
    dataLoading,
    tasks: visibleTasks,
    allTasks: tasksWithStatus,
    schedules,
    workUpdates,
    employees,
    activeEmployee,
    activeEmployeeId,
    role,
    notifications,
    unreadCount,
    settings,
    stats,
    refreshTasks,
    refreshNotifications,
    addTask,
    editTask,
    deleteTask,
    startTask,
    completeTask,
    updateTaskProgress,
    createSchedule,
    deleteSchedule,
    addEmployee,
    editEmployee,
    approveEmployee,
    rejectEmployee,
    toggleEmployeeStatus,
    deleteEmployee,
    submitWorkUpdate,
    markNotificationRead,
    markAllNotificationsRead,
    clearNotifications,
    updateSettings,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}
