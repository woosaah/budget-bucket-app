import express from 'express';
import { body, param } from 'express-validator';
import {
  getAllBuckets,
  getBucket,
  createBucket,
  updateBucket,
  deleteBucket,
} from '../controllers/buckets.controller.js';
import { authenticateToken } from '../middleware/auth.js';
import { switchToUserDatabase } from '../middleware/dbSwitch.js';
import { handleValidationErrors } from '../middleware/validation.js';
import { asyncHandler } from '../middleware/errorHandler.js';
import { isValidHexColor, isPositiveDecimal } from '../utils/validators.js';

const router = express.Router();

// All routes require authentication and user database
router.use(authenticateToken, switchToUserDatabase);

// Validation for creating bucket
const createBucketValidation = [
  body('name').trim().isLength({ min: 1, max: 255 }).withMessage('Bucket name required'),
  body('budget_amount')
    .custom((value) => isPositiveDecimal(value))
    .withMessage('Budget amount must be a positive number'),
  body('rollover_enabled').optional().isBoolean().withMessage('Rollover enabled must be boolean'),
  body('color')
    .optional()
    .custom((value) => isValidHexColor(value))
    .withMessage('Invalid hex color'),
  body('icon').optional().isString().withMessage('Icon must be a string'),
];

// Validation for updating bucket
const updateBucketValidation = [
  param('id').isInt().withMessage('Invalid bucket ID'),
  body('name').optional().trim().isLength({ min: 1, max: 255 }).withMessage('Invalid bucket name'),
  body('budget_amount')
    .optional()
    .custom((value) => isPositiveDecimal(value))
    .withMessage('Budget amount must be a positive number'),
  body('rollover_enabled').optional().isBoolean().withMessage('Rollover enabled must be boolean'),
  body('color')
    .optional()
    .custom((value) => isValidHexColor(value))
    .withMessage('Invalid hex color'),
  body('icon').optional().isString().withMessage('Icon must be a string'),
];

// GET /api/buckets - Get all buckets
router.get('/', asyncHandler(getAllBuckets));

// GET /api/buckets/:id - Get single bucket
router.get('/:id', param('id').isInt(), handleValidationErrors, asyncHandler(getBucket));

// POST /api/buckets - Create bucket
router.post('/', createBucketValidation, handleValidationErrors, asyncHandler(createBucket));

// PUT /api/buckets/:id - Update bucket
router.put('/:id', updateBucketValidation, handleValidationErrors, asyncHandler(updateBucket));

// DELETE /api/buckets/:id - Delete bucket
router.delete('/:id', param('id').isInt(), handleValidationErrors, asyncHandler(deleteBucket));

export default router;
