import { validationResult } from 'express-validator';
import { HTTP_STATUS, ERROR_CODES } from '../config/constants.js';

/**
 * Middleware to handle validation errors from express-validator
 * Must be used after validation chains
 */
export function handleValidationErrors(req, res, next) {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    return res.status(HTTP_STATUS.BAD_REQUEST).json({
      success: false,
      error: {
        code: ERROR_CODES.VALIDATION_ERROR,
        message: 'Validation failed',
        details: errors.array().map((err) => ({
          field: err.path || err.param,
          message: err.msg,
          value: err.value,
        })),
      },
    });
  }

  next();
}

export default {
  handleValidationErrors,
};
