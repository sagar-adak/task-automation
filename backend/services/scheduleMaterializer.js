import Schedule from '../models/Schedule.js';
import Task from '../models/Task.js';
import { getISTNow } from '../utils/istTime.js';

/**
 * Materializes active recurring schedules into daily Task records for the given IST `dateKey`.
 * Uses MongoDB unique index `(schedule, dateKey)` to avoid duplicate tasks on repeated runs.
 *
 * @param {string} [dateKey]
 * @param {string} [weekdayShort]
 * @returns {Promise<number>} Number of newly created tasks.
 */
export async function materializeSchedulesForDate(dateKey, weekdayShort) {
  const ist = getISTNow();
  const targetDateKey = dateKey || ist.dateKey;
  const targetWeekday = weekdayShort || ist.weekdayShort;
  const isWeekend = targetWeekday === 'Sat' || targetWeekday === 'Sun';

  const activeSchedules = await Schedule.find({
    isActive: true,
    recurrence: { $in: isWeekend ? ['daily'] : ['daily', 'weekdays'] },
  });

  let createdCount = 0;

  for (const sched of activeSchedules) {
    try {
      await Task.create({
        title: sched.title,
        description: sched.description,
        startTime: sched.startTime,
        endTime: sched.endTime,
        target: sched.target,
        targetCount: sched.targetCount,
        targetUnit: sched.targetUnit,
        priority: sched.priority,
        status: 'Pending',
        assignedTo: sched.assignedTo,
        assignedEmployeeId: sched.assignedEmployeeId,
        schedule: sched._id,
        category: sched.category,
        isBreak: sched.isBreak,
        recurrence: sched.recurrence,
        reminderMinutesBefore: sched.reminderMinutesBefore,
        dateKey: targetDateKey,
        createdBy: sched.createdBy,
      });
      createdCount += 1;
    } catch (error) {
      if (error?.code !== 11000) {
        throw error;
      }
    }
  }

  return createdCount;
}
