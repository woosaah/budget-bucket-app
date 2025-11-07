import passport from 'passport';
import { Strategy as LocalStrategy } from 'passport-local';
import { Strategy as GoogleStrategy } from 'passport-google-oauth20';
import { Strategy as JwtStrategy, ExtractJwt } from 'passport-jwt';
import { getMasterPool } from './database.js';
import { authenticateGoogleUser } from '../services/auth.service.js';
import bcrypt from 'bcrypt';
import logger from '../utils/logger.js';

/**
 * Configure Passport strategies
 */
export function configurePassport() {
  // JWT Strategy (for protected routes)
  passport.use(
    new JwtStrategy(
      {
        jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
        secretOrKey: process.env.JWT_SECRET,
      },
      async (payload, done) => {
        try {
          const masterPool = getMasterPool();
          const result = await masterPool.query('SELECT * FROM users WHERE id = $1', [payload.id]);

          if (result.rows.length === 0) {
            return done(null, false);
          }

          return done(null, result.rows[0]);
        } catch (error) {
          return done(error, false);
        }
      }
    )
  );

  // Local Strategy (email/password)
  passport.use(
    new LocalStrategy(
      {
        usernameField: 'email',
        passwordField: 'password',
      },
      async (email, password, done) => {
        try {
          const masterPool = getMasterPool();
          const result = await masterPool.query('SELECT * FROM users WHERE email = $1', [email]);

          if (result.rows.length === 0) {
            return done(null, false, { message: 'Invalid email or password' });
          }

          const user = result.rows[0];

          if (user.auth_provider !== 'local') {
            return done(null, false, {
              message: `This account uses ${user.auth_provider} authentication`,
            });
          }

          const passwordValid = await bcrypt.compare(password, user.password_hash);

          if (!passwordValid) {
            return done(null, false, { message: 'Invalid email or password' });
          }

          return done(null, user);
        } catch (error) {
          return done(error);
        }
      }
    )
  );

  // Google OAuth Strategy
  if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
    passport.use(
      new GoogleStrategy(
        {
          clientID: process.env.GOOGLE_CLIENT_ID,
          clientSecret: process.env.GOOGLE_CLIENT_SECRET,
          callbackURL: process.env.GOOGLE_CALLBACK_URL || 'http://localhost:5000/api/auth/google/callback',
        },
        async (accessToken, refreshToken, profile, done) => {
          try {
            const result = await authenticateGoogleUser(profile);
            return done(null, result);
          } catch (error) {
            logger.error('Google OAuth error:', { error: error.message });
            return done(error, null);
          }
        }
      )
    );
  } else {
    logger.warn('Google OAuth not configured - missing GOOGLE_CLIENT_ID or GOOGLE_CLIENT_SECRET');
  }

  // Serialize user (not used in JWT auth, but required by Passport)
  passport.serializeUser((user, done) => {
    done(null, user.id);
  });

  // Deserialize user
  passport.deserializeUser(async (id, done) => {
    try {
      const masterPool = getMasterPool();
      const result = await masterPool.query('SELECT * FROM users WHERE id = $1', [id]);

      if (result.rows.length === 0) {
        return done(null, false);
      }

      done(null, result.rows[0]);
    } catch (error) {
      done(error, null);
    }
  });

  logger.info('Passport configured successfully');
}

export default {
  configurePassport,
};
