export const IST_TIMEZONE = 'Asia/Kolkata';

/**
 * Returns structured current date and time fields locked to the Asia/Kolkata (IST) timezone.
 *
 * @param {Date} [date=new Date()] - Optional date instance to format.
 * @returns {Object} IST dateKey (YYYY-MM-DD), formatted labels, and minute/second counters.
 */
export function getISTNow(date = new Date()) {
  const partsFormatter = new Intl.DateTimeFormat('en-US', {
    timeZone: IST_TIMEZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
    weekday: 'short',
  });

  const parts = partsFormatter.formatToParts(date).reduce((acc, part) => {
    acc[part.type] = part.value;
    return acc;
  }, {});

  // Normalize 24:xx edge cases in some ICU implementations using modulo 24.
  const hours = Number(parts.hour) % 24;
  const minutes = Number(parts.minute);
  const seconds = Number(parts.second);
  const dateKey = `${parts.year}-${parts.month}-${parts.day}`;

  const formattedDate = new Intl.DateTimeFormat('en-IN', {
    timeZone: IST_TIMEZONE,
    weekday: 'long',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date);

  const formattedTime = new Intl.DateTimeFormat('en-IN', {
    timeZone: IST_TIMEZONE,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  }).format(date);

  return {
    dateKey,
    formattedDate,
    formattedTime,
    hours,
    minutes,
    seconds,
    totalMinutes: hours * 60 + minutes,
    totalSeconds: hours * 3600 + minutes * 60 + seconds,
    weekdayShort: parts.weekday,
    hhmm: `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`,
  };
}

/**
 * Parses an "HH:mm" 24-hour time string into total minutes since midnight.
 *
 * @param {string} timeStr - 24-hour time string (e.g., "14:15").
 * @returns {number|null} Total minutes or null when invalid/empty.
 */
export function parseTimeToMinutes(timeStr) {
  if (!timeStr || typeof timeStr !== 'string' || !timeStr.includes(':')) {
    return null;
  }

  const [hourStr, minuteStr] = timeStr.split(':');
  const hour = Number(hourStr);
  const minute = Number(minuteStr);

  if (Number.isNaN(hour) || Number.isNaN(minute)) {
    return null;
  }

  return hour * 60 + minute;
}

/**
 * Converts a 24-hour "HH:mm" string into a 12-hour display label (e.g., "02:15 PM").
 *
 * @param {string} timeStr - 24-hour time string.
 * @returns {string} Formatted 12-hour label or em-dash when empty.
 */
export function formatTime12(timeStr) {
  if (!timeStr) return '—';

  const totalMinutes = parseTimeToMinutes(timeStr);
  if (totalMinutes === null) return '—';

  const hours24 = Math.floor(totalMinutes / 60) % 24;
  const mins = totalMinutes % 60;
  const period = hours24 >= 12 ? 'PM' : 'AM';
  const hours12 = hours24 % 12 === 0 ? 12 : hours24 % 12;

  return `${String(hours12).padStart(2, '0')}:${String(mins).padStart(2, '0')} ${period}`;
}

/**
 * Resolves a task's effective deadline in minutes since midnight.
 * Open-ended milestones without an endTime (such as 02:15 PM Work Update) receive a 30-minute window.
 *
 * @param {Object} task - Task object containing startTime and optional endTime.
 * @returns {number|null} Deadline in minutes since midnight.
 */
export function getTaskDeadlineMinutes(task) {
  const start = parseTimeToMinutes(task.startTime);
  const end = parseTimeToMinutes(task.endTime);

  if (end !== null) return end;
  if (start !== null) return start + 30;
  return null;
}

/**
 * Computes the effective status of a MongoDB task for today based on IST clock time
 * and the persisted task status.
 *
 * @param {Object} task - Scheduled task document from MongoDB.
 * @param {number} currentMinutes - Current IST minutes since midnight.
 * @returns {'Upcoming'|'Pending'|'In Progress'|'Completed'|'Overdue'} Effective task status.
 */
export function computeTaskStatus(task, currentMinutes) {
  if (task.status === 'Completed') {
    return 'Completed';
  }

  if (task.status === 'In Progress') {
    return 'In Progress';
  }

  if (task.status === 'Overdue') {
    return 'Overdue';
  }

  const startMinutes = parseTimeToMinutes(task.startTime);
  const deadlineMinutes = getTaskDeadlineMinutes(task);

  if (startMinutes === null) {
    return task.status || 'Pending';
  }

  if (currentMinutes < startMinutes) {
    return 'Upcoming';
  }

  if (deadlineMinutes !== null && currentMinutes > deadlineMinutes) {
    return 'Overdue';
  }

  return 'Pending';
}

/**
 * Formats a remaining duration in seconds as "MM:SS" or "HH:MM:SS".
 *
 * @param {number} totalSeconds - Seconds remaining until task start.
 * @returns {string} Zero-padded countdown string.
 */
export function formatCountdown(totalSeconds) {
  if (totalSeconds === null || totalSeconds === undefined || totalSeconds <= 0) {
    return '00:00';
  }

  const hrs = Math.floor(totalSeconds / 3600);
  const mins = Math.floor((totalSeconds % 3600) / 60);
  const secs = Math.floor(totalSeconds % 60);

  if (hrs > 0) {
    return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }

  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

/**
 * Formats an ISO timestamp into a concise IST date-time string for notification history.
 *
 * @param {string} isoString - ISO 8601 timestamp.
 * @returns {string} Formatted IST timestamp or empty string if invalid.
 */
export function formatTimestampIST(isoString) {
  if (!isoString) return '';

  try {
    return new Intl.DateTimeFormat('en-IN', {
      timeZone: IST_TIMEZONE,
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    }).format(new Date(isoString));
  } catch {
    return '';
  }
}
