import { BUDGET_CYCLES, CURRENCIES, MATCH_TYPES, ACCOUNT_TYPES, TRANSACTION_TYPES } from '../config/constants.js';

/**
 * Validate email format
 * @param {string} email - Email to validate
 * @returns {boolean} True if valid
 */
export function isValidEmail(email) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

/**
 * Validate password strength
 * @param {string} password - Password to validate
 * @returns {Object} { valid: boolean, message: string }
 */
export function validatePassword(password) {
  if (!password || password.length < 8) {
    return { valid: false, message: 'Password must be at least 8 characters long' };
  }

  if (!/[a-z]/.test(password)) {
    return { valid: false, message: 'Password must contain at least one lowercase letter' };
  }

  if (!/[A-Z]/.test(password)) {
    return { valid: false, message: 'Password must contain at least one uppercase letter' };
  }

  if (!/[0-9]/.test(password)) {
    return { valid: false, message: 'Password must contain at least one number' };
  }

  return { valid: true, message: 'Password is valid' };
}

/**
 * Validate budget cycle
 * @param {string} cycle - Budget cycle to validate
 * @returns {boolean} True if valid
 */
export function isValidBudgetCycle(cycle) {
  return Object.values(BUDGET_CYCLES).includes(cycle);
}

/**
 * Validate currency code
 * @param {string} currency - Currency code to validate
 * @returns {boolean} True if valid
 */
export function isValidCurrency(currency) {
  return Object.values(CURRENCIES).includes(currency);
}

/**
 * Validate cycle start day based on budget cycle
 * @param {number} day - Day to validate
 * @param {string} budgetCycle - Budget cycle type
 * @returns {boolean} True if valid
 */
export function isValidCycleStartDay(day, budgetCycle) {
  if (!Number.isInteger(day) || day < 1) {
    return false;
  }

  if (budgetCycle === BUDGET_CYCLES.WEEKLY || budgetCycle === BUDGET_CYCLES.FORTNIGHTLY) {
    return day >= 1 && day <= 7; // 1 = Monday, 7 = Sunday
  }

  if (budgetCycle === BUDGET_CYCLES.MONTHLY) {
    return day >= 1 && day <= 31; // Day of month
  }

  return false;
}

/**
 * Validate match type for categorization rules
 * @param {string} matchType - Match type to validate
 * @returns {boolean} True if valid
 */
export function isValidMatchType(matchType) {
  return Object.values(MATCH_TYPES).includes(matchType);
}

/**
 * Validate account type
 * @param {string} accountType - Account type to validate
 * @returns {boolean} True if valid
 */
export function isValidAccountType(accountType) {
  return Object.values(ACCOUNT_TYPES).includes(accountType);
}

/**
 * Validate transaction type
 * @param {string} transactionType - Transaction type to validate
 * @returns {boolean} True if valid
 */
export function isValidTransactionType(transactionType) {
  return Object.values(TRANSACTION_TYPES).includes(transactionType);
}

/**
 * Validate hex color code
 * @param {string} color - Color code to validate
 * @returns {boolean} True if valid
 */
export function isValidHexColor(color) {
  const hexColorRegex = /^#[0-9A-Fa-f]{6}$/;
  return hexColorRegex.test(color);
}

/**
 * Validate date string (YYYY-MM-DD)
 * @param {string} dateString - Date string to validate
 * @returns {boolean} True if valid
 */
export function isValidDateString(dateString) {
  const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
  if (!dateRegex.test(dateString)) {
    return false;
  }

  const date = new Date(dateString);
  return date instanceof Date && !isNaN(date);
}

/**
 * Validate positive decimal number
 * @param {number|string} value - Value to validate
 * @returns {boolean} True if valid
 */
export function isPositiveDecimal(value) {
  const num = parseFloat(value);
  return !isNaN(num) && num >= 0;
}

export default {
  isValidEmail,
  validatePassword,
  isValidBudgetCycle,
  isValidCurrency,
  isValidCycleStartDay,
  isValidMatchType,
  isValidAccountType,
  isValidTransactionType,
  isValidHexColor,
  isValidDateString,
  isPositiveDecimal,
};
