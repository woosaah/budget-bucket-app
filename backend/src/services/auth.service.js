import bcrypt from 'bcrypt';
import { getMasterPool } from '../config/database.js';
import { generateAccessToken, generateRefreshToken } from '../utils/jwt.js';
import { createUserDatabase, grantDatabaseAccess } from './database.service.js';
import { AUTH_PROVIDERS, ACCESS_LEVELS } from '../config/constants.js';
import logger from '../utils/logger.js';

const SALT_ROUNDS = 10;

/**
 * Register a new user with email/password
 * @param {Object} userData - User registration data
 * @returns {Promise<Object>} User object and tokens
 */
export async function registerUser({ email, password, displayName }) {
  const masterPool = getMasterPool();

  try {
    // Check if user already exists
    const existingUser = await masterPool.query('SELECT id FROM users WHERE email = $1', [email]);

    if (existingUser.rows.length > 0) {
      throw new Error('User with this email already exists');
    }

    // Hash password
    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

    // Create user in master database
    const userResult = await masterPool.query(
      `INSERT INTO users (email, password_hash, display_name, auth_provider, database_name, email_verified, last_login)
       VALUES ($1, $2, $3, $4, $5, $6, NOW())
       RETURNING id, email, display_name, auth_provider, database_name, created_at`,
      [email, passwordHash, displayName, AUTH_PROVIDERS.LOCAL, '', false]
    );

    const user = userResult.rows[0];

    // Create user's database
    const databaseName = await createUserDatabase(user.id);

    // Update user with database name
    await masterPool.query('UPDATE users SET database_name = $1 WHERE id = $2', [databaseName, user.id]);

    // Grant owner access
    await grantDatabaseAccess(user.id, databaseName, ACCESS_LEVELS.OWNER);

    user.database_name = databaseName;

    // Generate tokens
    const tokenPayload = {
      id: user.id,
      email: user.email,
      database_name: databaseName,
    };

    const accessToken = generateAccessToken(tokenPayload);
    const refreshToken = generateRefreshToken(tokenPayload);

    // Store refresh token
    await storeRefreshToken(user.id, refreshToken);

    logger.info('User registered successfully', { userId: user.id, email: user.email });

    return {
      user: {
        id: user.id,
        email: user.email,
        displayName: user.display_name,
        authProvider: user.auth_provider,
        databaseName: user.database_name,
      },
      accessToken,
      refreshToken,
    };
  } catch (error) {
    logger.error('Registration error:', { error: error.message, email });
    throw error;
  }
}

/**
 * Login user with email/password
 * @param {string} email - User email
 * @param {string} password - User password
 * @returns {Promise<Object>} User object and tokens
 */
export async function loginUser(email, password) {
  const masterPool = getMasterPool();

  try {
    // Get user from database
    const result = await masterPool.query(
      'SELECT id, email, password_hash, display_name, auth_provider, database_name, is_active FROM users WHERE email = $1',
      [email]
    );

    if (result.rows.length === 0) {
      throw new Error('Invalid email or password');
    }

    const user = result.rows[0];

    // Check if user is active
    if (!user.is_active) {
      throw new Error('User account is disabled');
    }

    // Check if user uses local auth
    if (user.auth_provider !== AUTH_PROVIDERS.LOCAL) {
      throw new Error(`This account uses ${user.auth_provider} authentication`);
    }

    // Verify password
    const passwordValid = await bcrypt.compare(password, user.password_hash);

    if (!passwordValid) {
      throw new Error('Invalid email or password');
    }

    // Update last login
    await masterPool.query('UPDATE users SET last_login = NOW() WHERE id = $1', [user.id]);

    // Generate tokens
    const tokenPayload = {
      id: user.id,
      email: user.email,
      database_name: user.database_name,
    };

    const accessToken = generateAccessToken(tokenPayload);
    const refreshToken = generateRefreshToken(tokenPayload);

    // Store refresh token
    await storeRefreshToken(user.id, refreshToken);

    logger.info('User logged in successfully', { userId: user.id, email: user.email });

    return {
      user: {
        id: user.id,
        email: user.email,
        displayName: user.display_name,
        authProvider: user.auth_provider,
        databaseName: user.database_name,
      },
      accessToken,
      refreshToken,
    };
  } catch (error) {
    logger.error('Login error:', { error: error.message, email });
    throw error;
  }
}

/**
 * Create or login user via Google OAuth
 * @param {Object} profile - Google profile data
 * @returns {Promise<Object>} User object and tokens
 */
export async function authenticateGoogleUser(profile) {
  const masterPool = getMasterPool();

  try {
    const { id: googleId, emails, displayName, photos } = profile;
    const email = emails[0].value;
    const avatarUrl = photos && photos[0] ? photos[0].value : null;

    // Check if user exists
    let result = await masterPool.query('SELECT * FROM users WHERE google_id = $1 OR email = $2', [
      googleId,
      email,
    ]);

    let user;

    if (result.rows.length === 0) {
      // Create new user
      const userResult = await masterPool.query(
        `INSERT INTO users (email, google_id, display_name, avatar_url, auth_provider, database_name, email_verified, last_login)
         VALUES ($1, $2, $3, $4, $5, $6, $7, NOW())
         RETURNING id, email, display_name, auth_provider, database_name`,
        [email, googleId, displayName, avatarUrl, AUTH_PROVIDERS.GOOGLE, '', true]
      );

      user = userResult.rows[0];

      // Create user's database
      const databaseName = await createUserDatabase(user.id);

      // Update user with database name
      await masterPool.query('UPDATE users SET database_name = $1 WHERE id = $2', [
        databaseName,
        user.id,
      ]);

      // Grant owner access
      await grantDatabaseAccess(user.id, databaseName, ACCESS_LEVELS.OWNER);

      user.database_name = databaseName;

      logger.info('New Google user created', { userId: user.id, email });
    } else {
      user = result.rows[0];

      // Update last login and avatar
      await masterPool.query(
        'UPDATE users SET last_login = NOW(), avatar_url = $1 WHERE id = $2',
        [avatarUrl, user.id]
      );

      logger.info('Google user logged in', { userId: user.id, email });
    }

    // Generate tokens
    const tokenPayload = {
      id: user.id,
      email: user.email,
      database_name: user.database_name,
    };

    const accessToken = generateAccessToken(tokenPayload);
    const refreshToken = generateRefreshToken(tokenPayload);

    // Store refresh token
    await storeRefreshToken(user.id, refreshToken);

    return {
      user: {
        id: user.id,
        email: user.email,
        displayName: user.display_name,
        avatarUrl: user.avatar_url,
        authProvider: user.auth_provider,
        databaseName: user.database_name,
      },
      accessToken,
      refreshToken,
    };
  } catch (error) {
    logger.error('Google auth error:', { error: error.message });
    throw error;
  }
}

/**
 * Store refresh token in database
 * @param {number} userId - User ID
 * @param {string} refreshToken - Refresh token
 */
async function storeRefreshToken(userId, refreshToken, req = {}) {
  const masterPool = getMasterPool();

  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + 30); // 30 days

  try {
    await masterPool.query(
      `INSERT INTO user_sessions (user_id, refresh_token, expires_at, ip_address, user_agent)
       VALUES ($1, $2, $3, $4, $5)`,
      [userId, refreshToken, expiresAt, req.ip || null, req.headers?.['user-agent'] || null]
    );
  } catch (error) {
    logger.error('Error storing refresh token:', { error: error.message, userId });
  }
}

/**
 * Refresh access token using refresh token
 * @param {string} refreshToken - Refresh token
 * @returns {Promise<Object>} New access token
 */
export async function refreshAccessToken(refreshToken) {
  const masterPool = getMasterPool();

  try {
    // Verify and decode refresh token
    const { verifyRefreshToken } = await import('../utils/jwt.js');
    const decoded = verifyRefreshToken(refreshToken);

    // Check if refresh token exists and is valid
    const result = await masterPool.query(
      'SELECT user_id, expires_at FROM user_sessions WHERE refresh_token = $1',
      [refreshToken]
    );

    if (result.rows.length === 0) {
      throw new Error('Invalid refresh token');
    }

    const session = result.rows[0];

    if (new Date(session.expires_at) < new Date()) {
      // Token expired, delete it
      await masterPool.query('DELETE FROM user_sessions WHERE refresh_token = $1', [refreshToken]);
      throw new Error('Refresh token expired');
    }

    // Get user data
    const userResult = await masterPool.query(
      'SELECT id, email, database_name FROM users WHERE id = $1 AND is_active = true',
      [session.user_id]
    );

    if (userResult.rows.length === 0) {
      throw new Error('User not found or inactive');
    }

    const user = userResult.rows[0];

    // Generate new access token
    const tokenPayload = {
      id: user.id,
      email: user.email,
      database_name: user.database_name,
    };

    const accessToken = generateAccessToken(tokenPayload);

    return { accessToken };
  } catch (error) {
    logger.error('Token refresh error:', { error: error.message });
    throw error;
  }
}

/**
 * Logout user (invalidate refresh token)
 * @param {string} refreshToken - Refresh token
 */
export async function logoutUser(refreshToken) {
  const masterPool = getMasterPool();

  try {
    await masterPool.query('DELETE FROM user_sessions WHERE refresh_token = $1', [refreshToken]);
    logger.info('User logged out');
  } catch (error) {
    logger.error('Logout error:', { error: error.message });
    throw error;
  }
}

export default {
  registerUser,
  loginUser,
  authenticateGoogleUser,
  refreshAccessToken,
  logoutUser,
};
