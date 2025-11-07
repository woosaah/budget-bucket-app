// Application constants

export const AUTH_PROVIDERS = {
  LOCAL: 'local',
  GOOGLE: 'google',
};

export const ACCESS_LEVELS = {
  OWNER: 'owner',
  ADMIN: 'admin',
  MEMBER: 'member',
};

export const BUDGET_CYCLES = {
  WEEKLY: 'weekly',
  FORTNIGHTLY: 'fortnightly',
  MONTHLY: 'monthly',
};

export const TRANSACTION_TYPES = {
  EXPENSE: 'expense',
  INCOME: 'income',
  TRANSFER: 'transfer',
};

export const MATCH_TYPES = {
  CONTAINS: 'contains',
  STARTS_WITH: 'starts_with',
  ENDS_WITH: 'ends_with',
  EXACT: 'exact',
  REGEX: 'regex',
};

export const ACCOUNT_TYPES = {
  CHECKING: 'checking',
  SAVINGS: 'savings',
  MORTGAGE: 'mortgage',
  OFFSET: 'offset',
  CREDIT_CARD: 'credit_card',
};

export const CURRENCIES = {
  NZD: 'NZD',
  AUD: 'AUD',
  USD: 'USD',
  GBP: 'GBP',
  EUR: 'EUR',
};

export const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  NO_CONTENT: 204,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  INTERNAL_SERVER_ERROR: 500,
};

export const ERROR_CODES = {
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  AUTH_ERROR: 'AUTH_ERROR',
  NOT_FOUND: 'NOT_FOUND',
  DUPLICATE: 'DUPLICATE',
  DATABASE_ERROR: 'DATABASE_ERROR',
  FORBIDDEN: 'FORBIDDEN',
  SERVER_ERROR: 'SERVER_ERROR',
};

export const JWT_CONFIG = {
  ACCESS_TOKEN_EXPIRY: process.env.JWT_EXPIRE || '15m',
  REFRESH_TOKEN_EXPIRY: process.env.REFRESH_TOKEN_EXPIRE || '30d',
};

export default {
  AUTH_PROVIDERS,
  ACCESS_LEVELS,
  BUDGET_CYCLES,
  TRANSACTION_TYPES,
  MATCH_TYPES,
  ACCOUNT_TYPES,
  CURRENCIES,
  HTTP_STATUS,
  ERROR_CODES,
  JWT_CONFIG,
};
