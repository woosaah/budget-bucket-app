import { MATCH_TYPES } from '../config/constants.js';
import logger from '../utils/logger.js';

/**
 * Apply categorization rules to a merchant name
 * @param {Pool} db - Database pool
 * @param {string} merchantName - Merchant name to match
 * @returns {Promise<number|null>} Bucket ID or null if no match
 */
export async function applyCategorization(db, merchantName) {
  if (!merchantName) {
    return null;
  }

  try {
    // Get all active rules ordered by priority
    const rulesResult = await db.query(
      `SELECT id, merchant_pattern, bucket_id, match_type
       FROM category_rules
       WHERE is_active = true AND auto_apply = true
       ORDER BY priority DESC, id ASC`
    );

    const rules = rulesResult.rows;

    // Try each rule until we find a match
    for (const rule of rules) {
      if (matchesMerchant(merchantName, rule.merchant_pattern, rule.match_type)) {
        logger.debug('Categorization match found', {
          merchant: merchantName,
          ruleId: rule.id,
          bucketId: rule.bucket_id,
        });

        return rule.bucket_id;
      }
    }

    logger.debug('No categorization match found', { merchant: merchantName });
    return null;
  } catch (error) {
    logger.error('Categorization error:', { error: error.message, merchant: merchantName });
    return null;
  }
}

/**
 * Test if merchant name matches pattern based on match type
 * @param {string} merchantName - Merchant name
 * @param {string} pattern - Pattern to match
 * @param {string} matchType - Match type
 * @returns {boolean} True if matches
 */
function matchesMerchant(merchantName, pattern, matchType) {
  const merchant = merchantName.toLowerCase().trim();
  const pat = pattern.toLowerCase().trim();

  switch (matchType) {
    case MATCH_TYPES.CONTAINS:
      return merchant.includes(pat);

    case MATCH_TYPES.STARTS_WITH:
      return merchant.startsWith(pat);

    case MATCH_TYPES.ENDS_WITH:
      return merchant.endsWith(pat);

    case MATCH_TYPES.EXACT:
      return merchant === pat;

    case MATCH_TYPES.REGEX:
      try {
        const regex = new RegExp(pat, 'i'); // Case insensitive
        return regex.test(merchant);
      } catch (error) {
        logger.error('Invalid regex pattern:', { pattern, error: error.message });
        return false;
      }

    default:
      logger.warn('Unknown match type:', { matchType });
      return false;
  }
}

/**
 * Test a rule against a merchant name (for UI preview)
 * @param {string} merchantName - Merchant name
 * @param {string} pattern - Pattern to match
 * @param {string} matchType - Match type
 * @returns {Object} Test result
 */
export function testRule(merchantName, pattern, matchType) {
  try {
    const matches = matchesMerchant(merchantName, pattern, matchType);

    return {
      matches,
      merchant: merchantName,
      pattern,
      matchType,
    };
  } catch (error) {
    return {
      matches: false,
      error: error.message,
    };
  }
}

/**
 * Apply categorization to an existing uncategorized transaction
 * @param {Pool} db - Database pool
 * @param {number} transactionId - Transaction ID
 * @returns {Promise<Object>} Updated transaction
 */
export async function categorizeTransaction(db, transactionId) {
  try {
    // Get transaction
    const transResult = await db.query(
      'SELECT id, merchant, bucket_id, period_id, amount FROM transactions WHERE id = $1',
      [transactionId]
    );

    if (transResult.rows.length === 0) {
      throw new Error('Transaction not found');
    }

    const transaction = transResult.rows[0];

    // Skip if already categorized
    if (transaction.bucket_id) {
      return {
        success: false,
        message: 'Transaction already categorized',
        transaction,
      };
    }

    // Apply categorization
    const bucketId = await applyCategorization(db, transaction.merchant);

    if (!bucketId) {
      return {
        success: false,
        message: 'No matching rule found',
        transaction,
      };
    }

    // Update transaction
    await db.query('UPDATE transactions SET bucket_id = $1 WHERE id = $2', [
      bucketId,
      transaction.id,
    ]);

    // Update bucket balance
    await db.query('UPDATE buckets SET current_balance = current_balance - $1 WHERE id = $2', [
      Math.abs(transaction.amount),
      bucketId,
    ]);

    // Update snapshot if period exists
    if (transaction.period_id) {
      await db.query(
        `UPDATE bucket_snapshots
         SET spent = spent + $1
         WHERE period_id = $2 AND bucket_id = $3`,
        [Math.abs(transaction.amount), transaction.period_id, bucketId]
      );
    }

    logger.info('Transaction categorized', {
      transactionId: transaction.id,
      bucketId,
    });

    return {
      success: true,
      message: 'Transaction categorized successfully',
      transaction: {
        ...transaction,
        bucket_id: bucketId,
      },
    };
  } catch (error) {
    logger.error('Transaction categorization error:', {
      error: error.message,
      transactionId,
    });
    throw error;
  }
}

export default {
  applyCategorization,
  testRule,
  categorizeTransaction,
};
