import express from 'express';
import { body } from 'express-validator';
import { getSettings, updateSettings } from '../controllers/settings.controller.js';
import { authenticateToken } from '../middleware/auth.js';
import { switchToUserDatabase } from '../middleware/dbSwitch.js';
import { handleValidationErrors } from '../middleware/validation.js';
import { asyncHandler } from '../middleware/errorHandler.js';
import { isValidBudgetCycle, isValidCurrency, isValidCycleStartDay } from '../utils/validators.js';

const router = express.Router();

// All routes require authentication and user database
router.use(authenticateToken, switchToUserDatabase);

// Validation for updating settings
const updateSettingsValidation = [
  body('budget_cycle')
    .optional()
    .custom((value) => isValidBudgetCycle(value))
    .withMessage('Invalid budget cycle'),
  body('cycle_start_day')
    .optional()
    .isInt({ min: 1, max: 31 })
    .withMessage('Cycle start day must be between 1 and 31')
    .custom((value, { req }) => {
      if (req.body.budget_cycle) {
        return isValidCycleStartDay(value, req.body.budget_cycle);
      }
      return true;
    })
    .withMessage('Invalid cycle start day for the selected budget cycle'),
  body('pay_day').optional().isString().withMessage('Pay day must be a string'),
  body('currency')
    .optional()
    .custom((value) => isValidCurrency(value))
    .withMessage('Invalid currency'),
];

// GET /api/settings - Get settings
router.get('/', asyncHandler(getSettings));

// PUT /api/settings - Update settings
router.put('/', updateSettingsValidation, handleValidationErrors, asyncHandler(updateSettings));

export default router;
