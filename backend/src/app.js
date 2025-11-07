import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import passport from 'passport';
import { configurePassport } from './config/passport.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import logger from './utils/logger.js';

// Import routes
import authRoutes from './routes/auth.routes.js';
import settingsRoutes from './routes/settings.routes.js';
import bucketsRoutes from './routes/buckets.routes.js';
// TODO: Import remaining routes when created
// import transactionsRoutes from './routes/transactions.routes.js';
// import periodsRoutes from './routes/periods.routes.js';
// import accountsRoutes from './routes/accounts.routes.js';
// import rulesRoutes from './routes/rules.routes.js';
// import analyticsRoutes from './routes/analytics.routes.js';
// import adminRoutes from './routes/admin.routes.js';

const app = express();

// Configure Passport
configurePassport();

// Middleware
app.use(helmet()); // Security headers
app.use(
  cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    credentials: true,
  })
); // CORS
app.use(express.json()); // Parse JSON bodies
app.use(express.urlencoded({ extended: true })); // Parse URL-encoded bodies
app.use(morgan('combined')); // HTTP logging
app.use(passport.initialize()); // Passport initialization

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Budget Bucket API is running',
    timestamp: new Date().toISOString(),
  });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/settings', settingsRoutes);
app.use('/api/buckets', bucketsRoutes);
// TODO: Add remaining routes when created
// app.use('/api/transactions', transactionsRoutes);
// app.use('/api/periods', periodsRoutes);
// app.use('/api/accounts', accountsRoutes);
// app.use('/api/rules', rulesRoutes);
// app.use('/api/analytics', analyticsRoutes);
// app.use('/api/admin', adminRoutes);

// 404 handler
app.use(notFoundHandler);

// Global error handler (must be last)
app.use(errorHandler);

// Log that app is configured
logger.info('Express app configured successfully');

export default app;
