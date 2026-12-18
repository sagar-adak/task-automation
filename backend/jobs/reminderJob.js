import mongoose from 'mongoose';
import cron from 'node-cron';
import { getOrCreateGlobalSettings } from '../controllers/settingsController.js';
import Employee from '../models/Employee.js';
import Task from '../models/Task.js';
import { createNotificationSafe } from '../services/notificationHelper.js';
import { materializeSchedulesForDate } from '../services/scheduleMaterializer.js';
import {
  formatTime12,
  getISTNow,
  getTaskDeadlineMinutes,
  parseTimeToMinutes,
} from '../utils/istTime.js';

let cronTask = null;

/**
 * Evaluates today's MongoDB tasks and active employees in `Asia/Kolkata` timezone,
 * generating persistent, duplicate-free notifications for:
 * - Pre-start upcoming reminders (e.g., 5 minutes before start)
 * - Task / Break start alerts
 * - Automatic Overdue status transitions and warnings
 * - Configurable hourly work update reminders during working hours
 */
export async function runReminderEvaluation() {
  if (mongoose.connection.readyState !== 1) return;

  const ist = getISTNow();
  const { dateKey, totalMinutes, weekdayShort } = ist;

  const settings = await getOrCreateGlobalSettings();
  if (!settings.workingDays.includes(weekdayShort)) return;

  // Ensure active daily/weekday recurring schedules exist as today's tasks.
  await materializeSchedulesForDate(dateKey, weekdayShort);

  const tasks = await Task.find({
    dateKey,
    status: { $ne: 'Completed' },
  }).populate('assignedTo', 'user employeeId name');

  for (const task of tasks) {
    const startMin = parseTimeToMinutes(task.startTime);
    const deadlineMin = getTaskDeadlineMinutes(task);
    const leadMinutes = Number(
      task.reminderMinutesBefore ?? settings.reminderMinutesBefore ?? 5,
    );
    const recipientUser = task.assignedTo?.user || null;

    if (startMin !== null) {
      const minsUntilStart = startMin - totalMinutes;

      // 1. Pre-start reminder
      if (leadMinutes > 0 && minsUntilStart > 0 && minsUntilStart <= leadMinutes) {
        await createNotificationSafe({
          recipientUser,
          recipientEmployeeId: task.assignedEmployeeId,
          task: task._id,
          schedule: task.schedule || null,
          type: 'upcoming',
          title: `Upcoming in ${minsUntilStart}m: ${task.title}`,
          message: `Starts at ${formatTime12(task.startTime)} · Target: ${task.target}`,
          eventKey: `${dateKey}:upcoming:${task._id}`,
        });
      }

      // 2. Task / Break start reminder
      if (totalMinutes >= startMin && totalMinutes <= startMin + 2 && task.status === 'Pending') {
        await createNotificationSafe({
          recipientUser,
          recipientEmployeeId: task.assignedEmployeeId,
          task: task._id,
          schedule: task.schedule || null,
          type: task.isBreak ? 'break' : 'task_start',
          title: task.isBreak ? `Break Time: ${task.title}` : `Task Starting Now: ${task.title}`,
          message: `${task.description || 'Scheduled task'} · Target: ${task.target}`,
          eventKey: `${dateKey}:start:${task._id}`,
        });
      }
    }

    // 3. Overdue task transition & warning
    if (deadlineMin !== null && totalMinutes > deadlineMin && task.status !== 'Overdue') {
      task.status = 'Overdue';
      await task.save();

      await createNotificationSafe({
        recipientUser,
        recipientEmployeeId: task.assignedEmployeeId,
        task: task._id,
        schedule: task.schedule || null,
        type: 'overdue',
        title: `Overdue Task: ${task.title}`,
        message: `Scheduled deadline ${formatTime12(task.endTime) || formatTime12(task.startTime)} passed. Target: ${task.target}`,
        eventKey: `${dateKey}:overdue:${task._id}`,
      });
    }
  }

  // 4. Configurable hourly work update reminders for active employees
  if (settings.hourlyUpdateEnabled) {
    const officeStart = parseTimeToMinutes(settings.officeStartTime) ?? 600;
    const officeEnd = parseTimeToMinutes(settings.officeEndTime) ?? 1140;
    const interval = Math.max(15, Number(settings.hourlyUpdateIntervalMinutes) || 60);

    if (totalMinutes >= officeStart + interval && totalMinutes <= officeEnd) {
      const elapsed = totalMinutes - officeStart;
      const slotIndex = Math.floor(elapsed / interval);
      const minsIntoSlot = elapsed % interval;

      if (slotIndex >= 1 && minsIntoSlot <= 1) {
        const activeEmployees = await Employee.find({
          status: { $in: ['active', 'Active'] },
        }).select('user employeeId');

        for (const emp of activeEmployees) {
          await createNotificationSafe({
            recipientUser: emp.user || null,
            recipientEmployeeId: emp.employeeId,
            type: 'hourly_update',
            title: 'Hourly Work Update Reminder',
            message: 'Please log your hourly call count, positive leads, and task progress.',
            eventKey: `${dateKey}:hourly:${slotIndex}:${emp.employeeId}`,
          });
        }
      }
    }
  }
}

/**
 * Starts the server-side `node-cron` task reminder scheduler locked to `Asia/Kolkata`.
 */
export function startReminderJob() {
  if (cronTask) return cronTask;

  cronTask = cron.schedule(
    '* * * * *',
    async () => {
      try {
        await runReminderEvaluation();
      } catch (error) {
        console.error('[Cron] Reminder job error:', error.message);
      }
    },
    {
      timezone: 'Asia/Kolkata',
    },
  );

  console.log('[Cron] Server-side task reminder scheduler started (TZ=Asia/Kolkata)');
  return cronTask;
}
