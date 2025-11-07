import express from 'express';
import passport from 'passport';
import { body } from 'express-validator';
import { register, login, refresh, logout, getCurrentUser } from '../controllers/auth.controller.js';
import { authenticateToken } from '../middleware/auth.js';
import { handleValidationErrors } from '../middleware/validation.js';
import { asyncHandler } from '../middleware/errorHandler.js';
import { validatePassword } from '../utils/validators.js';

const router = express.Router();

// Validation chains
const registerValidation = [
  body('email').isEmail().withMessage('Valid email required').normalizeEmail(),
  body('password')
    .custom((value) => {
      const result = validatePassword(value);
      if (!result.valid) {
        throw new Error(result.message);
      }
      return true;
    })
    .withMessage('Password does not meet requirements'),
  body('displayName').trim().isLength({ min: 1, max: 255 }).withMessage('Display name required'),
];

const loginValidation = [
  body('email').isEmail().withMessage('Valid email required').normalizeEmail(),
  body('password').notEmpty().withMessage('Password required'),
];

// POST /api/auth/register - Register new user
router.post('/register', registerValidation, handleValidationErrors, asyncHandler(register));

// POST /api/auth/login - Login with email/password
router.post('/login', loginValidation, handleValidationErrors, asyncHandler(login));

// POST /api/auth/refresh - Refresh access token
router.post('/refresh', asyncHandler(refresh));

// POST /api/auth/logout - Logout (invalidate refresh token)
router.post('/logout', asyncHandler(logout));

// GET /api/auth/me - Get current user info
router.get('/me', authenticateToken, asyncHandler(getCurrentUser));

// GET /api/auth/google - Initiate Google OAuth
router.get(
  '/google',
  passport.authenticate('google', {
    scope: ['profile', 'email'],
    session: false,
  })
);

// GET /api/auth/google/callback - Google OAuth callback
router.get(
  '/google/callback',
  passport.authenticate('google', { session: false, failureRedirect: '/login' }),
  (req, res) => {
    // req.user contains the result from authenticateGoogleUser
    const { user, accessToken, refreshToken } = req.user;

    // Redirect to frontend with tokens
    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
    res.redirect(
      `${frontendUrl}/auth/callback?accessToken=${accessToken}&refreshToken=${refreshToken}`
    );
  }
);

export default router;
