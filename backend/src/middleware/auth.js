import { verifyAccessToken } from '../utils/jwt.js';
import { HTTP_STATUS, ERROR_CODES } from '../config/constants.js';

/**
 * Middleware to verify JWT access token
 * Attaches user data to req.user
 */
export function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

  if (!token) {
    return res.status(HTTP_STATUS.UNAUTHORIZED).json({
      success: false,
      error: {
        code: ERROR_CODES.AUTH_ERROR,
        message: 'Access token required',
      },
    });
  }

  try {
    const decoded = verifyAccessToken(token);
    req.user = decoded; // Attach user data to request
    next();
  } catch (error) {
    return res.status(HTTP_STATUS.UNAUTHORIZED).json({
      success: false,
      error: {
        code: ERROR_CODES.AUTH_ERROR,
        message: 'Invalid or expired token',
      },
    });
  }
}

/**
 * Optional auth middleware - doesn't fail if no token
 * Useful for endpoints that work with or without auth
 */
export function optionalAuth(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (token) {
    try {
      const decoded = verifyAccessToken(token);
      req.user = decoded;
    } catch (error) {
      // Token exists but is invalid - ignore for optional auth
      req.user = null;
    }
  }

  next();
}

export default {
  authenticateToken,
  optionalAuth,
};
