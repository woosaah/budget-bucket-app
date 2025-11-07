import { HTTP_STATUS, ERROR_CODES } from '../config/constants.js';
import logger from '../utils/logger.js';

/**
 * Get user settings
 * GET /api/settings
 */
export async function getSettings(req, res, next) {
  try {
    const result = await req.db.query('SELECT * FROM settings WHERE id = 1');

    if (result.rows.length === 0) {
      // Create default settings if none exist
      const defaultResult = await req.db.query(
        `INSERT INTO settings (id, budget_cycle, cycle_start_day, pay_day, currency)
         VALUES (1, 'fortnightly', 1, 'Monday', 'NZD')
         RETURNING *`
      );

      return res.status(HTTP_STATUS.OK).json({
        success: true,
        data: defaultResult.rows[0],
      });
    }

    res.status(HTTP_STATUS.OK).json({
      success: true,
      data: result.rows[0],
    });
  } catch (error) {
    logger.error('Get settings error:', { error: error.message });
    next(error);
  }
}

/**
 * Update settings
 * PUT /api/settings
 */
export async function updateSettings(req, res, next) {
  try {
    const { budget_cycle, cycle_start_day, pay_day, currency } = req.body;

    // Build update query dynamically
    const updates = [];
    const values = [];
    let paramCount = 1;

    if (budget_cycle !== undefined) {
      updates.push(`budget_cycle = $${paramCount++}`);
      values.push(budget_cycle);
    }

    if (cycle_start_day !== undefined) {
      updates.push(`cycle_start_day = $${paramCount++}`);
      values.push(cycle_start_day);
    }

    if (pay_day !== undefined) {
      updates.push(`pay_day = $${paramCount++}`);
      values.push(pay_day);
    }

    if (currency !== undefined) {
      updates.push(`currency = $${paramCount++}`);
      values.push(currency);
    }

    if (updates.length === 0) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({
        success: false,
        error: {
          code: ERROR_CODES.VALIDATION_ERROR,
          message: 'No fields to update',
        },
      });
    }

    updates.push(`updated_at = CURRENT_TIMESTAMP`);

    const query = `UPDATE settings SET ${updates.join(', ')} WHERE id = 1 RETURNING *`;

    const result = await req.db.query(query, values);

    if (result.rows.length === 0) {
      return res.status(HTTP_STATUS.NOT_FOUND).json({
        success: false,
        error: {
          code: ERROR_CODES.NOT_FOUND,
          message: 'Settings not found',
        },
      });
    }

    logger.info('Settings updated', {
      userId: req.user.id,
      updates: Object.keys(req.body),
    });

    res.status(HTTP_STATUS.OK).json({
      success: true,
      data: result.rows[0],
      message: 'Settings updated successfully',
    });
  } catch (error) {
    logger.error('Update settings error:', { error: error.message });
    next(error);
  }
}

export default {
  getSettings,
  updateSettings,
};
