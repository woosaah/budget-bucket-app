import { HTTP_STATUS, ERROR_CODES } from '../config/constants.js';
import logger from '../utils/logger.js';

/**
 * Get all buckets
 * GET /api/buckets
 */
export async function getAllBuckets(req, res, next) {
  try {
    const result = await req.db.query(
      'SELECT * FROM buckets WHERE is_active = true ORDER BY display_order, id'
    );

    res.status(HTTP_STATUS.OK).json({
      success: true,
      data: result.rows,
    });
  } catch (error) {
    logger.error('Get all buckets error:', { error: error.message });
    next(error);
  }
}

/**
 * Get single bucket
 * GET /api/buckets/:id
 */
export async function getBucket(req, res, next) {
  try {
    const { id } = req.params;

    const result = await req.db.query('SELECT * FROM buckets WHERE id = $1', [id]);

    if (result.rows.length === 0) {
      return res.status(HTTP_STATUS.NOT_FOUND).json({
        success: false,
        error: {
          code: ERROR_CODES.NOT_FOUND,
          message: 'Bucket not found',
        },
      });
    }

    res.status(HTTP_STATUS.OK).json({
      success: true,
      data: result.rows[0],
    });
  } catch (error) {
    logger.error('Get bucket error:', { error: error.message });
    next(error);
  }
}

/**
 * Create bucket
 * POST /api/buckets
 */
export async function createBucket(req, res, next) {
  try {
    const { name, budget_amount, rollover_enabled, color, icon, notes } = req.body;

    const result = await req.db.query(
      `INSERT INTO buckets (name, budget_amount, current_balance, rollover_enabled, color, icon, notes)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [name, budget_amount, budget_amount, rollover_enabled || false, color || '#2196F3', icon || 'box', notes]
    );

    logger.info('Bucket created', { bucketId: result.rows[0].id, userId: req.user.id });

    res.status(HTTP_STATUS.CREATED).json({
      success: true,
      data: result.rows[0],
      message: 'Bucket created successfully',
    });
  } catch (error) {
    logger.error('Create bucket error:', { error: error.message });
    next(error);
  }
}

/**
 * Update bucket
 * PUT /api/buckets/:id
 */
export async function updateBucket(req, res, next) {
  try {
    const { id } = req.params;
    const { name, budget_amount, rollover_enabled, color, icon, notes } = req.body;

    const updates = [];
    const values = [];
    let paramCount = 1;

    if (name !== undefined) {
      updates.push(`name = $${paramCount++}`);
      values.push(name);
    }
    if (budget_amount !== undefined) {
      updates.push(`budget_amount = $${paramCount++}`);
      values.push(budget_amount);
    }
    if (rollover_enabled !== undefined) {
      updates.push(`rollover_enabled = $${paramCount++}`);
      values.push(rollover_enabled);
    }
    if (color !== undefined) {
      updates.push(`color = $${paramCount++}`);
      values.push(color);
    }
    if (icon !== undefined) {
      updates.push(`icon = $${paramCount++}`);
      values.push(icon);
    }
    if (notes !== undefined) {
      updates.push(`notes = $${paramCount++}`);
      values.push(notes);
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

    values.push(id);
    const query = `UPDATE buckets SET ${updates.join(', ')} WHERE id = $${paramCount} RETURNING *`;

    const result = await req.db.query(query, values);

    if (result.rows.length === 0) {
      return res.status(HTTP_STATUS.NOT_FOUND).json({
        success: false,
        error: {
          code: ERROR_CODES.NOT_FOUND,
          message: 'Bucket not found',
        },
      });
    }

    res.status(HTTP_STATUS.OK).json({
      success: true,
      data: result.rows[0],
      message: 'Bucket updated successfully',
    });
  } catch (error) {
    logger.error('Update bucket error:', { error: error.message });
    next(error);
  }
}

/**
 * Delete bucket (soft delete)
 * DELETE /api/buckets/:id
 */
export async function deleteBucket(req, res, next) {
  try {
    const { id } = req.params;

    const result = await req.db.query(
      'UPDATE buckets SET is_active = false WHERE id = $1 RETURNING *',
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(HTTP_STATUS.NOT_FOUND).json({
        success: false,
        error: {
          code: ERROR_CODES.NOT_FOUND,
          message: 'Bucket not found',
        },
      });
    }

    res.status(HTTP_STATUS.OK).json({
      success: true,
      message: 'Bucket deleted successfully',
    });
  } catch (error) {
    logger.error('Delete bucket error:', { error: error.message });
    next(error);
  }
}

export default {
  getAllBuckets,
  getBucket,
  createBucket,
  updateBucket,
  deleteBucket,
};
