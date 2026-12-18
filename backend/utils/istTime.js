export const IST_TIMEZONE = 'Asia/Kolkata';

/**
 * Returns current date and time components in the Asia/Kolkata (IST) timezone.
 *
 * @param {Date} [date=new Date()]
 * @returns {Object}
 */
export function getISTNow(date = new Date()) {
  const formatter = new Intl.DateTimeFormat('en-US', {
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

  const parts = formatter.formatToParts(date).reduce((acc, part) => {
    acc[part.type] = part.value;
    return acc;
  }, {});

  const hours = Number(parts.hour) % 24;
  const minutes = Number(parts.minute);
  const seconds = Number(parts.second);
  const dateKey = `${parts.year}-${parts.month}-${parts.day}`;

  return {
    dateKey,
    hours,
    minutes,
    seconds,
    totalMinutes: hours * 60 + minutes,
    weekdayShort: parts.weekday,
    hhmm: `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`,
  };
}

/**
 * Returns an array of IST `dateKey` strings (`YYYY-MM-DD`) for the last `days` days including today.
 *
 * @param {number} days
 * @returns {string[]}
 */
export function getRecentISTDateKeys(days = 7) {
  const keys = [];
  const now = Date.now();
  for (let i = days - 1; i >= 0; i -= 1) {
    const d = new Date(now - i * 24 * 60 * 60 * 1000);
    keys.push(getISTNow(d).dateKey);
  }
  return keys;
}

/**
 * Parses an "HH:mm" string into minutes since midnight.
 *
 * @param {string} timeStr
 * @returns {number|null}
 */
export function parseTimeToMinutes(timeStr) {
  if (!timeStr || typeof timeStr !== 'string' || !timeStr.includes(':')) return null;
  const [hStr, mStr] = timeStr.split(':');
  const h = Number(hStr);
  const m = Number(mStr);
  if (Number.isNaN(h) || Number.isNaN(m)) return null;
  return h * 60 + m;
}

/**
 * Resolves a task's deadline in minutes since midnight.
 *
 * @param {Object} task
 * @returns {number|null}
 */
export function getTaskDeadlineMinutes(task) {
  const start = parseTimeToMinutes(task.startTime);
  const end = parseTimeToMinutes(task.endTime);
  if (end !== null) return end;
  if (start !== null) return start + 30;
  return null;
}

/**
 * Formats an "HH:mm" 24-hour string into a 12-hour label.
 *
 * @param {string} timeStr
 * @returns {string}
 */
export function formatTime12(timeStr) {
  const total = parseTimeToMinutes(timeStr);
  if (total === null) return '—';
  const hrs = Math.floor(total / 60) % 24;
  const mins = total % 60;
  const period = hrs >= 12 ? 'PM' : 'AM';
  const hrs12 = hrs % 12 === 0 ? 12 : hrs % 12;
  return `${String(hrs12).padStart(2, '0')}:${String(mins).padStart(2, '0')} ${period}`;
}
