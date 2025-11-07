import {
  registerUser,
  loginUser,
  refreshAccessToken,
  logoutUser,
} from '../services/auth.service.js';
import { getMasterPool } from '../config/database.js';
import { HTTP_STATUS, ERROR_CODES } from '../config/constants.js';
import logger from '../utils/logger.js';

/**
 * Register a new user
 * POST /api/auth/register
 */
export async function register(req, res, next) {
  try {
    const { email, password, displayName } = req.body;

    const result = await registerUser({ email, password, displayName });

    res.status(HTTP_STATUS.CREATED).json({
      success: true,
      data: result,
      message: 'User registered successfully',
    });
  } catch (error) {
    logger.error('Registration controller error:', { error: error.message });
    next(error);
  }
}

/**
 * Login with email/password
 * POST /api/auth/login
 */
export async function login(req, res, next) {
  try {
    const { email, password } = req.body;

    const result = await loginUser(email, password);

    res.status(HTTP_STATUS.OK).json({
      success: true,
      data: result,
      message: 'Login successful',
    });
  } catch (error) {
    logger.error('Login controller error:', { error: error.message });

    // Return 401 for auth failures
    if (error.message.includes('Invalid') || error.message.includes('disabled')) {
      return res.status(HTTP_STATUS.UNAUTHORIZED).json({
        success: false,
        error: {
          code: ERROR_CODES.AUTH_ERROR,
          message: error.message,
        },
      });
    }

    next(error);
  }
}

/**
 * Refresh access token
 * POST /api/auth/refresh
 */
export async function refresh(req, res, next) {
  try {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({
        success: false,
        error: {
          code: ERROR_CODES.VALIDATION_ERROR,
          message: 'Refresh token required',
        },
      });
    }

    const result = await refreshAccessToken(refreshToken);

    res.status(HTTP_STATUS.OK).json({
      success: true,
      data: result,
      message: 'Token refreshed successfully',
    });
  } catch (error) {
    logger.error('Token refresh controller error:', { error: error.message });

    return res.status(HTTP_STATUS.UNAUTHORIZED).json({
      success: false,
      error: {
        code: ERROR_CODES.AUTH_ERROR,
        message: error.message,
      },
    });
  }
}

/**
 * Logout (invalidate refresh token)
 * POST /api/auth/logout
 */
export async function logout(req, res, next) {
  try {
    const { refreshToken } = req.body;

    if (refreshToken) {
      await logoutUser(refreshToken);
    }

    res.status(HTTP_STATUS.OK).json({
      success: true,
      message: 'Logged out successfully',
    });
  } catch (error) {
    logger.error('Logout controller error:', { error: error.message });
    next(error);
  }
}

/**
 * Get current user info
 * GET /api/auth/me
 */
export async function getCurrentUser(req, res, next) {
  try {
    const userId = req.user.id;
    const masterPool = getMasterPool();

    const result = await masterPool.query(
      'SELECT id, email, display_name, avatar_url, auth_provider, database_name, created_at, last_login FROM users WHERE id = $1',
      [userId]
    );

    if (result.rows.length === 0) {
      return res.status(HTTP_STATUS.NOT_FOUND).json({
        success: false,
        error: {
          code: ERROR_CODES.NOT_FOUND,
          message: 'User not found',
        },
      });
    }

    const user = result.rows[0];

    res.status(HTTP_STATUS.OK).json({
      success: true,
      data: {
        id: user.id,
        email: user.email,
        displayName: user.display_name,
        avatarUrl: user.avatar_url,
        authProvider: user.auth_provider,
        databaseName: user.database_name,
        createdAt: user.created_at,
        lastLogin: user.last_login,
      },
    });
  } catch (error) {
    logger.error('Get current user error:', { error: error.message });
    next(error);
  }
}

export default {
  register,
  login,
  refresh,
  logout,
  getCurrentUser,
};
