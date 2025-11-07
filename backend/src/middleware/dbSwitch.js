import { getUserPool } from '../config/database.js';
import { HTTP_STATUS, ERROR_CODES } from '../config/constants.js';
import logger from '../utils/logger.js';

/**
 * Middleware to switch to user's database
 * Must be used AFTER authenticateToken middleware
 * Attaches database pool to req.db
 */
export function switchToUserDatabase(req, res, next) {
  if (!req.user || !req.user.database_name) {
    logger.error('Database switch failed: No user or database_name in request');
    return res.status(HTTP_STATUS.UNAUTHORIZED).json({
      success: false,
      error: {
        code: ERROR_CODES.AUTH_ERROR,
        message: 'User authentication required',
      },
    });
  }

  try {
    const databaseName = req.user.database_name;
    const userPool = getUserPool(databaseName);

    // Attach pool to request for use in controllers
    req.db = userPool;
    req.dbName = databaseName;

    logger.debug(`Switched to database: ${databaseName}`, { userId: req.user.id });
    next();
  } catch (error) {
    logger.error('Database switch error:', { error: error.message, userId: req.user.id });
    return res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
      success: false,
      error: {
        code: ERROR_CODES.DATABASE_ERROR,
        message: 'Failed to connect to user database',
      },
    });
  }
}

/**
 * Middleware to attach master database pool
 * Used for auth endpoints that need to query master database
 */
export function useMasterDatabase(req, res, next) {
  const { getMasterPool } = await import('../config/database.js');
  req.db = getMasterPool();
  next();
}

export default {
  switchToUserDatabase,
  useMasterDatabase,
};
