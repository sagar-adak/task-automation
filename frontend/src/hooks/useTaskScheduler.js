import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { isAudioUnlocked, playNotificationSound, unlockAudio } from '../utils/soundUtils';
import { formatCountdown, formatTime12, getISTNow } from '../utils/timeUtils';
import { useApp } from './useApp';

/**
 * Coordinates frontend reminder popups, Web Audio chimes, 5-minute snooze timers,
 * next-task countdowns, and periodic polling of backend `node-cron` MongoDB notifications.
 */
export function useTaskScheduler() {
  const {
    tasks,
    notifications,
    istNow,
    settings,
    refreshNotifications,
    refreshTasks,
    startTask,
    completeTask,
  } = useApp();

  const [activePopup, setActivePopup] = useState(null);
  const [soundUnlocked, setSoundUnlocked] = useState(() => isAudioUnlocked());
  const [snoozedTasks, setSnoozedTasks] = useState([]);

  // In-memory deduplication for active tab popups and newly polled backend notifications.
  const triggeredPopupsRef = useRef(new Set());
  const seenNotificationIdsRef = useRef(null);

  const handleEnableSound = useCallback(async () => {
    const unlocked = await unlockAudio();
    setSoundUnlocked(unlocked);
    if (unlocked) {
      await playNotificationSound('default');
      toast.success('Notification sound enabled');
    } else {
      toast.error('Unable to unlock browser audio');
    }
    return unlocked;
  }, []);

  const showReminderPopup = useCallback(
    async ({ kind, task, title, message, soundVariant = 'default', isDemo = false }) => {
      if (settings.popupEnabled || isDemo) {
        setActivePopup({
          id: `popup-${Date.now()}`,
          kind,
          task,
          title,
          message,
          isDemo,
        });
      }

      toast(title, {
        icon: kind === 'overdue' ? '⚠️' : kind === 'break' ? '☕' : '🔔',
        duration: 4500,
      });

      if (settings.soundEnabled) {
        const res = await playNotificationSound(soundVariant);
        if (res.played) {
          setSoundUnlocked(true);
        }
      }
    },
    [settings.popupEnabled, settings.soundEnabled],
  );

  // Detect newly arrived backend cron notifications from polling without duplicating sounds/toasts.
  useEffect(() => {
    if (seenNotificationIdsRef.current === null) {
      seenNotificationIdsRef.current = new Set(notifications.map((n) => n.id));
      return;
    }

    const unseenArrivals = notifications.filter((n) => !seenNotificationIdsRef.current.has(n.id));
    if (unseenArrivals.length === 0) return;

    unseenArrivals.forEach((n) => seenNotificationIdsRef.current.add(n.id));
    const latest = unseenArrivals[0];
    if (!latest.read) {
      const matchedTask = latest.taskId ? tasks.find((t) => t.id === latest.taskId) : null;
      const popupKey = matchedTask ? `${istNow.dateKey}:${latest.type}:${matchedTask.id}` : null;

      if (matchedTask && popupKey && !triggeredPopupsRef.current.has(popupKey)) {
        triggeredPopupsRef.current.add(popupKey);
        showReminderPopup({
          kind: latest.type,
          task: matchedTask,
          title: latest.title,
          message: latest.message,
          soundVariant: latest.type === 'overdue' ? 'overdue' : 'default',
        });
      } else if (settings.soundEnabled) {
        playNotificationSound(latest.type === 'overdue' ? 'overdue' : 'default');
      }
    }
  }, [notifications, tasks, istNow.dateKey, settings.soundEnabled, showReminderPopup]);

  const checkSchedules = useCallback(() => {
    const { dateKey, totalMinutes } = getISTNow();
    const leadMinutes = Number(settings.reminderMinutesBefore ?? 5);

    for (const task of tasks) {
      if (task.status === 'Completed') continue;

      const startMin = task.startMinutes;
      const deadlineMin = task.deadlineMinutes;

      if (startMin !== null) {
        const minsUntilStart = startMin - totalMinutes;

        if (leadMinutes > 0 && minsUntilStart > 0 && minsUntilStart <= leadMinutes) {
          const key = `${dateKey}:upcoming:${task.id}`;
          if (!triggeredPopupsRef.current.has(key)) {
            triggeredPopupsRef.current.add(key);
            showReminderPopup({
              kind: 'upcoming',
              task,
              title: `Upcoming in ${minsUntilStart}m: ${task.title}`,
              message: `Starts at ${formatTime12(task.startTime)} · Target: ${task.target}`,
            });
            break;
          }
        }

        if (totalMinutes >= startMin && totalMinutes <= startMin + 3 && task.status !== 'In Progress') {
          const key = `${dateKey}:start:${task.id}`;
          if (!triggeredPopupsRef.current.has(key)) {
            triggeredPopupsRef.current.add(key);
            const notifType = task.isBreak ? 'break' : 'task_start';
            showReminderPopup({
              kind: notifType,
              task,
              title: task.isBreak ? `Break Time: ${task.title}` : `Task Starting Now: ${task.title}`,
              message: `${task.description || 'Scheduled task'} · Target: ${task.target}`,
            });
            break;
          }
        }
      }

      if (deadlineMin !== null && totalMinutes > deadlineMin && task.status === 'Overdue') {
        const key = `${dateKey}:overdue:${task.id}`;
        if (!triggeredPopupsRef.current.has(key)) {
          triggeredPopupsRef.current.add(key);
          showReminderPopup({
            kind: 'overdue',
            task,
            title: `Overdue Task: ${task.title}`,
            message: `Deadline ${formatTime12(task.endTime) || formatTime12(task.startTime)} passed. Target: ${task.target}`,
            soundVariant: 'overdue',
          });
          break;
        }
      }
    }
  }, [tasks, settings.reminderMinutesBefore, showReminderPopup]);

  // Poll backend notifications/tasks and evaluate active schedule popups.
  useEffect(() => {
    checkSchedules();
    const intervalId = setInterval(() => {
      checkSchedules();
      refreshNotifications();
      refreshTasks();
    }, 20000);
    return () => clearInterval(intervalId);
  }, [checkSchedules, refreshNotifications, refreshTasks]);

  // Recheck schedules and fetch fresh backend notifications when tab becomes active.
  useEffect(() => {
    const handleVisibilityOrFocus = () => {
      if (document.visibilityState === 'visible') {
        checkSchedules();
        refreshNotifications();
        refreshTasks();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityOrFocus);
    window.addEventListener('focus', handleVisibilityOrFocus);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityOrFocus);
      window.removeEventListener('focus', handleVisibilityOrFocus);
    };
  }, [checkSchedules, refreshNotifications, refreshTasks]);

  // Process snoozed reminders with timer cleanup
  useEffect(() => {
    if (snoozedTasks.length === 0) return undefined;

    const timers = snoozedTasks.map((item) => {
      const delay = Math.max(0, item.triggerAt - Date.now());
      return setTimeout(() => {
        const task = tasks.find((t) => t.id === item.taskId) || item.fallbackTask;
        if (task) {
          showReminderPopup({
            kind: 'snoozed',
            task,
            title: `Snoozed Reminder: ${task.title}`,
            message: `Snooze ended · Target: ${task.target}`,
          });
        }
        setSnoozedTasks((prev) => prev.filter((s) => s.id !== item.id));
      }, delay);
    });

    return () => {
      timers.forEach((id) => clearTimeout(id));
    };
  }, [snoozedTasks, tasks, showReminderPopup]);

  const nextTaskCountdown = useMemo(() => {
    const nowSeconds = istNow.totalSeconds;
    const upcoming = tasks
      .filter(
        (t) =>
          t.status === 'Upcoming' &&
          t.startMinutes !== null &&
          t.startMinutes * 60 > nowSeconds,
      )
      .sort((a, b) => a.startMinutes - b.startMinutes)[0];

    if (!upcoming) {
      return { task: null, secondsRemaining: 0, formatted: '--:--' };
    }

    const secondsRemaining = Math.max(0, upcoming.startMinutes * 60 - nowSeconds);
    return {
      task: upcoming,
      secondsRemaining,
      formatted: formatCountdown(secondsRemaining),
    };
  }, [tasks, istNow.totalSeconds]);

  const dismissPopup = useCallback(() => {
    setActivePopup(null);
  }, []);

  const snoozePopup = useCallback(
    (minutes = 5) => {
      if (!activePopup?.task) {
        setActivePopup(null);
        return;
      }
      const targetTask = activePopup.task;
      setSnoozedTasks((prev) => [
        ...prev,
        {
          id: `snooze-${Date.now()}`,
          taskId: targetTask.id,
          fallbackTask: targetTask,
          triggerAt: Date.now() + minutes * 60 * 1000,
        },
      ]);
      toast.success(`Snoozed "${targetTask.title}" for ${minutes} minutes`);
      setActivePopup(null);
    },
    [activePopup],
  );

  const handlePopupStartTask = useCallback(() => {
    if (activePopup?.task && !activePopup.isDemo) {
      startTask(activePopup.task.id);
    }
    setActivePopup(null);
  }, [activePopup, startTask]);

  const handlePopupCompleteTask = useCallback(() => {
    if (activePopup?.task && !activePopup.isDemo) {
      completeTask(activePopup.task.id);
    }
    setActivePopup(null);
  }, [activePopup, completeTask]);

  const triggerTestReminder = useCallback(async () => {
    const targetTask =
      tasks.find((t) => t.status === 'In Progress' || t.status === 'Pending' || t.status === 'Upcoming') ||
      tasks[0] || {
        id: 'preview-reminder',
        title: 'Reminder Preview',
        description: 'Audio & popup preview for scheduled task reminders.',
        startTime: istNow.hhmm,
        endTime: '',
        target: 'Test notification chime & popup',
      };

    await showReminderPopup({
      kind: 'demo',
      task: targetTask,
      title: `Test Reminder: ${targetTask.title}`,
      message: `Reminder preview in Asia/Kolkata timezone · Target: ${targetTask.target}`,
      isDemo: true,
    });
  }, [tasks, istNow.hhmm, showReminderPopup]);

  return {
    activePopup,
    dismissPopup,
    snoozePopup,
    handlePopupStartTask,
    handlePopupCompleteTask,
    triggerTestReminder,
    nextTaskCountdown,
    soundUnlocked,
    handleEnableSound,
  };
}
