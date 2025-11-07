import { BUDGET_CYCLES } from '../config/constants.js';

/**
 * Add days to a date
 * @param {Date} date - Starting date
 * @param {number} days - Number of days to add
 * @returns {Date} New date
 */
export function addDays(date, days) {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
}

/**
 * Add months to a date
 * @param {Date} date - Starting date
 * @param {number} months - Number of months to add
 * @returns {Date} New date
 */
export function addMonths(date, months) {
  const result = new Date(date);
  result.setMonth(result.getMonth() + months);
  return result;
}

/**
 * Set day of month (with overflow protection)
 * @param {Date} date - Date to modify
 * @param {number} day - Day of month (1-31)
 * @returns {Date} New date
 */
export function setDayOfMonth(date, day) {
  const result = new Date(date);
  const lastDay = new Date(result.getFullYear(), result.getMonth() + 1, 0).getDate();
  result.setDate(Math.min(day, lastDay));
  return result;
}

/**
 * Get the Monday of the current week
 * @param {Date} date - Any date
 * @returns {Date} Monday of that week
 */
export function getMondayOfWeek(date) {
  const result = new Date(date);
  const day = result.getDay();
  const diff = (day === 0 ? -6 : 1) - day; // Adjust for Sunday (0)
  result.setDate(result.getDate() + diff);
  result.setHours(0, 0, 0, 0);
  return result;
}

/**
 * Get a specific day of week relative to a date
 * @param {Date} date - Reference date
 * @param {number} targetDay - Target day (1=Mon, 7=Sun)
 * @param {boolean} forward - Look forward (true) or backward (false)
 * @returns {Date} The target day
 */
export function getDayOfWeek(date, targetDay, forward = false) {
  const result = new Date(date);
  const currentDay = result.getDay() || 7; // Convert Sunday (0) to 7
  const targetDayAdjusted = targetDay;

  let diff = targetDayAdjusted - currentDay;

  if (forward && diff <= 0) {
    diff += 7;
  } else if (!forward && diff > 0) {
    diff -= 7;
  }

  result.setDate(result.getDate() + diff);
  result.setHours(0, 0, 0, 0);
  return result;
}

/**
 * Calculate the first period for a new user
 * @param {Date} startDate - User's starting date
 * @param {string} budgetCycle - 'weekly'|'fortnightly'|'monthly'
 * @param {number} cycleStartDay - Day to start cycle (1-7 for week, 1-31 for month)
 * @returns {Object} { start_date, end_date, period_type }
 */
export function calculateFirstPeriod(startDate, budgetCycle, cycleStartDay) {
  const start = new Date(startDate);
  start.setHours(0, 0, 0, 0);

  let periodStart, periodEnd;

  if (budgetCycle === BUDGET_CYCLES.WEEKLY) {
    // Find the most recent occurrence of cycleStartDay
    periodStart = getDayOfWeek(start, cycleStartDay, false);
    if (periodStart > start) {
      periodStart = addDays(periodStart, -7);
    }
    periodEnd = addDays(periodStart, 6); // 7 day period
  } else if (budgetCycle === BUDGET_CYCLES.FORTNIGHTLY) {
    // Find the most recent occurrence of cycleStartDay
    periodStart = getDayOfWeek(start, cycleStartDay, false);
    if (periodStart > start) {
      periodStart = addDays(periodStart, -7);
    }
    periodEnd = addDays(periodStart, 13); // 14 day period
  } else if (budgetCycle === BUDGET_CYCLES.MONTHLY) {
    // Monthly cycle starting on specific day of month
    const currentMonth = start.getMonth();
    const currentYear = start.getFullYear();

    periodStart = new Date(currentYear, currentMonth, cycleStartDay);
    periodStart.setHours(0, 0, 0, 0);

    // If start date is before the cycle start day, go back a month
    if (start < periodStart) {
      periodStart = new Date(currentYear, currentMonth - 1, cycleStartDay);
    }

    // End date is day before next cycle start
    const nextPeriodStart = new Date(periodStart);
    nextPeriodStart.setMonth(nextPeriodStart.getMonth() + 1);
    periodEnd = addDays(nextPeriodStart, -1);
  } else {
    throw new Error(`Invalid budget cycle: ${budgetCycle}`);
  }

  return {
    start_date: formatDate(periodStart),
    end_date: formatDate(periodEnd),
    period_type: budgetCycle,
  };
}

/**
 * Calculate next period dates
 * @param {Date} currentEndDate - End date of current period
 * @param {string} budgetCycle - 'weekly'|'fortnightly'|'monthly'
 * @param {number} cycleStartDay - Day to start cycle
 * @returns {Object} { start_date, end_date }
 */
export function calculateNextPeriod(currentEndDate, budgetCycle, cycleStartDay) {
  const currentEnd = new Date(currentEndDate);
  currentEnd.setHours(0, 0, 0, 0);

  const periodStart = addDays(currentEnd, 1);
  let periodEnd;

  if (budgetCycle === BUDGET_CYCLES.WEEKLY) {
    periodEnd = addDays(periodStart, 6); // 7 day period
  } else if (budgetCycle === BUDGET_CYCLES.FORTNIGHTLY) {
    periodEnd = addDays(periodStart, 13); // 14 day period
  } else if (budgetCycle === BUDGET_CYCLES.MONTHLY) {
    // Next period starts on the same day of next month
    const nextMonthStart = new Date(periodStart);
    nextMonthStart.setMonth(nextMonthStart.getMonth() + 1);
    nextMonthStart.setDate(cycleStartDay);
    periodEnd = addDays(nextMonthStart, -1);
  } else {
    throw new Error(`Invalid budget cycle: ${budgetCycle}`);
  }

  return {
    start_date: formatDate(periodStart),
    end_date: formatDate(periodEnd),
  };
}

/**
 * Format date as YYYY-MM-DD
 * @param {Date} date - Date to format
 * @returns {string} Formatted date string
 */
export function formatDate(date) {
  const d = new Date(date);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Parse date string (YYYY-MM-DD) to Date object
 * @param {string} dateString - Date string
 * @returns {Date} Date object
 */
export function parseDate(dateString) {
  return new Date(dateString + 'T00:00:00');
}

/**
 * Get cycle length in days
 * @param {string} budgetCycle - Budget cycle type
 * @returns {number} Number of days
 */
export function getCycleLengthDays(budgetCycle) {
  switch (budgetCycle) {
    case BUDGET_CYCLES.WEEKLY:
      return 7;
    case BUDGET_CYCLES.FORTNIGHTLY:
      return 14;
    case BUDGET_CYCLES.MONTHLY:
      return 30; // Approximate
    default:
      throw new Error(`Invalid budget cycle: ${budgetCycle}`);
  }
}

export default {
  addDays,
  addMonths,
  setDayOfMonth,
  getMondayOfWeek,
  getDayOfWeek,
  calculateFirstPeriod,
  calculateNextPeriod,
  formatDate,
  parseDate,
  getCycleLengthDays,
};
