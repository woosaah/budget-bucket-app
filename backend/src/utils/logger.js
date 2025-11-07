/**
 * Simple logger utility
 * In production, consider using Winston or Pino
 */

const LOG_LEVELS = {
  ERROR: 'ERROR',
  WARN: 'WARN',
  INFO: 'INFO',
  DEBUG: 'DEBUG',
};

function formatMessage(level, message, meta = {}) {
  const timestamp = new Date().toISOString();
  const metaStr = Object.keys(meta).length > 0 ? JSON.stringify(meta) : '';
  return `[${timestamp}] [${level}] ${message} ${metaStr}`;
}

export function error(message, meta = {}) {
  console.error(formatMessage(LOG_LEVELS.ERROR, message, meta));
}

export function warn(message, meta = {}) {
  console.warn(formatMessage(LOG_LEVELS.WARN, message, meta));
}

export function info(message, meta = {}) {
  console.log(formatMessage(LOG_LEVELS.INFO, message, meta));
}

export function debug(message, meta = {}) {
  if (process.env.NODE_ENV !== 'production') {
    console.log(formatMessage(LOG_LEVELS.DEBUG, message, meta));
  }
}

export default {
  error,
  warn,
  info,
  debug,
};
