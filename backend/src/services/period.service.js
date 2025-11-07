import { calculateFirstPeriod, calculateNextPeriod, formatDate } from '../utils/dateCalculations.js';
import logger from '../utils/logger.js';

/**
 * Get current budget period
 * @param {Pool} db - Database pool
 * @returns {Promise<Object>} Current period
 */
export async function getCurrentPeriod(db) {
  try {
    const result = await db.query(
      'SELECT * FROM budget_periods WHERE is_current = true LIMIT 1'
    );

    return result.rows[0] || null;
  } catch (error) {
    logger.error('Error getting current period:', { error: error.message });
    throw error;
  }
}

/**
 * Get settings
 * @param {Pool} db - Database pool
 * @returns {Promise<Object>} Settings
 */
export async function getSettings(db) {
  try {
    const result = await db.query('SELECT * FROM settings WHERE id = 1');
    return result.rows[0] || null;
  } catch (error) {
    logger.error('Error getting settings:', { error: error.message });
    throw error;
  }
}

/**
 * Create first period for a new user
 * @param {Pool} db - Database pool
 * @param {Date} startDate - User's starting date
 * @returns {Promise<Object>} Created period
 */
export async function createFirstPeriod(db, startDate = new Date()) {
  try {
    // Get settings
    const settings = await getSettings(db);

    if (!settings) {
      throw new Error('Settings not found');
    }

    // Calculate first period dates
    const periodData = calculateFirstPeriod(
      startDate,
      settings.budget_cycle,
      settings.cycle_start_day
    );

    // Create period
    const result = await db.query(
      `INSERT INTO budget_periods (start_date, end_date, period_type, is_current)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [periodData.start_date, periodData.end_date, periodData.period_type, true]
    );

    const period = result.rows[0];

    // Initialize bucket balances for this period
    await initializeBucketBalances(db, period.id);

    logger.info('First period created', { periodId: period.id, dates: periodData });

    return period;
  } catch (error) {
    logger.error('Error creating first period:', { error: error.message });
    throw error;
  }
}

/**
 * Initialize bucket balances for a period
 * @param {Pool} db - Database pool
 * @param {number} periodId - Period ID
 */
async function initializeBucketBalances(db, periodId) {
  try {
    const bucketsResult = await db.query(
      'SELECT id, budget_amount, current_balance FROM buckets WHERE is_active = true'
    );

    const buckets = bucketsResult.rows;

    // Set current_balance to budget_amount for each bucket
    for (const bucket of buckets) {
      await db.query('UPDATE buckets SET current_balance = budget_amount WHERE id = $1', [
        bucket.id,
      ]);

      // Create snapshot
      await db.query(
        `INSERT INTO bucket_snapshots (period_id, bucket_id, allocated, spent, rollover_from_previous)
         VALUES ($1, $2, $3, $4, $5)`,
        [periodId, bucket.id, bucket.budget_amount, 0, 0]
      );
    }

    logger.info('Bucket balances initialized', { periodId, bucketCount: buckets.length });
  } catch (error) {
    logger.error('Error initializing bucket balances:', { error: error.message });
    throw error;
  }
}

/**
 * Advance to next period (rollover logic)
 * @param {Pool} db - Database pool
 * @returns {Promise<Object>} New period
 */
export async function advancePeriod(db) {
  try {
    // Get current settings
    const settings = await getSettings(db);

    if (!settings) {
      throw new Error('Settings not found');
    }

    // Get current period
    const currentPeriod = await getCurrentPeriod(db);

    if (!currentPeriod) {
      // No current period, create first one
      return await createFirstPeriod(db);
    }

    // Calculate new period dates
    const newDates = calculateNextPeriod(
      new Date(currentPeriod.end_date),
      settings.budget_cycle,
      settings.cycle_start_day
    );

    // Get buckets with rollover enabled
    const bucketsResult = await db.query(
      'SELECT id, budget_amount, current_balance, rollover_enabled FROM buckets WHERE is_active = true'
    );

    const buckets = bucketsResult.rows;

    // Create snapshots for old period
    for (const bucket of buckets) {
      const snapshotResult = await db.query(
        'SELECT allocated, spent FROM bucket_snapshots WHERE period_id = $1 AND bucket_id = $2',
        [currentPeriod.id, bucket.id]
      );

      let spent = 0;
      let allocated = bucket.budget_amount;

      if (snapshotResult.rows.length > 0) {
        const snapshot = snapshotResult.rows[0];
        spent = snapshot.spent || 0;
        allocated = snapshot.allocated || bucket.budget_amount;
      }

      // Update snapshot with final spent amount
      await db.query(
        `UPDATE bucket_snapshots
         SET spent = $1
         WHERE period_id = $2 AND bucket_id = $3`,
        [spent, currentPeriod.id, bucket.id]
      );
    }

    // Set old period is_current = false
    await db.query('UPDATE budget_periods SET is_current = false WHERE id = $1', [
      currentPeriod.id,
    ]);

    // Create new period
    const newPeriodResult = await db.query(
      `INSERT INTO budget_periods (start_date, end_date, period_type, is_current)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [newDates.start_date, newDates.end_date, settings.budget_cycle, true]
    );

    const newPeriod = newPeriodResult.rows[0];

    // Reset bucket balances with rollover
    for (const bucket of buckets) {
      let rolloverAmount = 0;

      if (bucket.rollover_enabled) {
        // Calculate rollover from previous period
        const remaining = bucket.current_balance || 0;
        if (remaining > 0) {
          rolloverAmount = remaining;
        }
      }

      const newBalance = bucket.budget_amount + rolloverAmount;

      // Update bucket current_balance
      await db.query('UPDATE buckets SET current_balance = $1 WHERE id = $2', [
        newBalance,
        bucket.id,
      ]);

      // Create snapshot for new period
      await db.query(
        `INSERT INTO bucket_snapshots (period_id, bucket_id, allocated, spent, rollover_from_previous)
         VALUES ($1, $2, $3, $4, $5)`,
        [newPeriod.id, bucket.id, newBalance, 0, rolloverAmount]
      );
    }

    logger.info('Advanced to new period', {
      oldPeriodId: currentPeriod.id,
      newPeriodId: newPeriod.id,
      dates: newDates,
    });

    return newPeriod;
  } catch (error) {
    logger.error('Error advancing period:', { error: error.message });
    throw error;
  }
}

/**
 * Get period summary (spending by bucket)
 * @param {Pool} db - Database pool
 * @param {number} periodId - Period ID
 * @returns {Promise<Object>} Period summary
 */
export async function getPeriodSummary(db, periodId) {
  try {
    const result = await db.query(
      `SELECT
        bs.bucket_id,
        b.name as bucket_name,
        b.color,
        bs.allocated,
        bs.spent,
        bs.rollover_from_previous,
        (bs.allocated - bs.spent) as remaining
       FROM bucket_snapshots bs
       JOIN buckets b ON b.id = bs.bucket_id
       WHERE bs.period_id = $1
       ORDER BY b.display_order`,
      [periodId]
    );

    return result.rows;
  } catch (error) {
    logger.error('Error getting period summary:', { error: error.message, periodId });
    throw error;
  }
}

/**
 * Preview next period dates without creating
 * @param {Pool} db - Database pool
 * @returns {Promise<Object>} Next period dates
 */
export async function previewNextPeriod(db) {
  try {
    const settings = await getSettings(db);
    const currentPeriod = await getCurrentPeriod(db);

    if (!currentPeriod) {
      return calculateFirstPeriod(new Date(), settings.budget_cycle, settings.cycle_start_day);
    }

    const nextDates = calculateNextPeriod(
      new Date(currentPeriod.end_date),
      settings.budget_cycle,
      settings.cycle_start_day
    );

    return {
      ...nextDates,
      period_type: settings.budget_cycle,
    };
  } catch (error) {
    logger.error('Error previewing next period:', { error: error.message });
    throw error;
  }
}

export default {
  getCurrentPeriod,
  getSettings,
  createFirstPeriod,
  advancePeriod,
  getPeriodSummary,
  previewNextPeriod,
};
