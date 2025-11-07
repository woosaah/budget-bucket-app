import { parse } from 'csv-parse/sync';
import { applyCategorization } from './categorization.service.js';
import logger from '../utils/logger.js';

/**
 * Parse CSV file and import transactions
 * @param {Buffer} fileBuffer - CSV file buffer
 * @param {Pool} db - Database pool
 * @param {Object} options - Import options
 * @returns {Promise<Object>} Import results
 */
export async function importTransactionsFromCSV(fileBuffer, db, options = {}) {
  const { filename = 'unknown.csv', autoCategorize = true } = options;

  try {
    // Parse CSV
    const records = parse(fileBuffer, {
      columns: true, // Use first row as headers
      skip_empty_lines: true,
      trim: true,
      cast: true,
      cast_date: false, // Handle dates manually
    });

    logger.info('CSV parsed', { filename, rowCount: records.length });

    const importResults = {
      total: records.length,
      successful: 0,
      failed: 0,
      errors: [],
      transactionIds: [],
    };

    // Get default account (first one)
    const defaultAccountResult = await db.query(
      'SELECT id FROM accounts WHERE is_active = true ORDER BY display_order LIMIT 1'
    );
    const defaultAccountId =
      defaultAccountResult.rows.length > 0 ? defaultAccountResult.rows[0].id : null;

    // Get current period
    const currentPeriodResult = await db.query(
      'SELECT id FROM budget_periods WHERE is_current = true LIMIT 1'
    );
    const currentPeriodId =
      currentPeriodResult.rows.length > 0 ? currentPeriodResult.rows[0].id : null;

    // Create import batch ID
    const importBatchId = Date.now();

    // Process each record
    for (let i = 0; i < records.length; i++) {
      const record = records[i];

      try {
        // Map CSV columns to transaction fields
        // Expected columns: date, description, amount, merchant (optional), account (optional)
        const transactionData = mapCSVRecord(record);

        // Validate required fields
        if (!transactionData.transaction_date || !transactionData.amount) {
          importResults.errors.push({
            row: i + 1,
            error: 'Missing required fields (date or amount)',
            record,
          });
          importResults.failed++;
          continue;
        }

        // Get or create account
        let accountId = defaultAccountId;
        if (transactionData.account_name) {
          const accountResult = await db.query(
            'SELECT id FROM accounts WHERE LOWER(name) = LOWER($1)',
            [transactionData.account_name]
          );

          if (accountResult.rows.length > 0) {
            accountId = accountResult.rows[0].id;
          }
        }

        // Auto-categorize if enabled
        let bucketId = null;
        if (autoCategorize && transactionData.merchant) {
          bucketId = await applyCategorization(db, transactionData.merchant);
        }

        // Insert transaction
        const result = await db.query(
          `INSERT INTO transactions
           (account_id, bucket_id, period_id, amount, description, merchant, transaction_date, transaction_type, is_imported, import_batch_id)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
           RETURNING id`,
          [
            accountId,
            bucketId,
            currentPeriodId,
            transactionData.amount,
            transactionData.description,
            transactionData.merchant,
            transactionData.transaction_date,
            transactionData.transaction_type || 'expense',
            true,
            importBatchId,
          ]
        );

        const transactionId = result.rows[0].id;
        importResults.transactionIds.push(transactionId);
        importResults.successful++;

        // Update bucket balance if categorized
        if (bucketId) {
          await db.query(
            'UPDATE buckets SET current_balance = current_balance - $1 WHERE id = $2',
            [Math.abs(transactionData.amount), bucketId]
          );

          // Update snapshot
          await db.query(
            `UPDATE bucket_snapshots
             SET spent = spent + $1
             WHERE period_id = $2 AND bucket_id = $3`,
            [Math.abs(transactionData.amount), currentPeriodId, bucketId]
          );
        }
      } catch (error) {
        importResults.errors.push({
          row: i + 1,
          error: error.message,
          record,
        });
        importResults.failed++;
        logger.error('Error importing transaction row:', {
          row: i + 1,
          error: error.message,
        });
      }
    }

    // Log import history
    await db.query(
      `INSERT INTO import_history (filename, row_count, successful_count, failed_count, notes)
       VALUES ($1, $2, $3, $4, $5)`,
      [filename, importResults.total, importResults.successful, importResults.failed, null]
    );

    logger.info('CSV import completed', {
      filename,
      successful: importResults.successful,
      failed: importResults.failed,
    });

    return importResults;
  } catch (error) {
    logger.error('CSV import error:', { error: error.message, filename });
    throw error;
  }
}

/**
 * Map CSV record to transaction data
 * Handles various CSV formats
 * @param {Object} record - CSV record
 * @returns {Object} Transaction data
 */
function mapCSVRecord(record) {
  // Common column name variations
  const dateFields = ['date', 'Date', 'Transaction Date', 'transaction_date', 'Date Posted'];
  const amountFields = ['amount', 'Amount', 'Value', 'Debit', 'Credit'];
  const descriptionFields = ['description', 'Description', 'Details', 'Memo', 'Narrative'];
  const merchantFields = ['merchant', 'Merchant', 'Payee', 'Vendor'];
  const accountFields = ['account', 'Account', 'Account Name'];

  // Find matching fields
  const dateField = dateFields.find((f) => record[f] !== undefined);
  const amountField = amountFields.find((f) => record[f] !== undefined);
  const descriptionField = descriptionFields.find((f) => record[f] !== undefined);
  const merchantField = merchantFields.find((f) => record[f] !== undefined);
  const accountField = accountFields.find((f) => record[f] !== undefined);

  // Parse date
  let transactionDate = null;
  if (dateField && record[dateField]) {
    transactionDate = parseDate(record[dateField]);
  }

  // Parse amount
  let amount = 0;
  if (amountField && record[amountField]) {
    amount = parseAmount(record[amountField]);
  }

  // Get description
  let description = descriptionField ? record[descriptionField] : 'Imported transaction';

  // Get merchant (fallback to description)
  let merchant = merchantField ? record[merchantField] : description;

  // Get account name
  let accountName = accountField ? record[accountField] : null;

  return {
    transaction_date: transactionDate,
    amount: Math.abs(amount), // Store as positive
    description,
    merchant,
    account_name: accountName,
    transaction_type: amount < 0 ? 'expense' : 'income',
  };
}

/**
 * Parse date string to YYYY-MM-DD format
 * @param {string} dateStr - Date string
 * @returns {string} Formatted date
 */
function parseDate(dateStr) {
  try {
    // Try various date formats
    const date = new Date(dateStr);

    if (isNaN(date.getTime())) {
      throw new Error('Invalid date');
    }

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
  } catch (error) {
    logger.error('Date parse error:', { dateStr, error: error.message });
    return null;
  }
}

/**
 * Parse amount string to number
 * @param {string|number} amountStr - Amount string
 * @returns {number} Parsed amount
 */
function parseAmount(amountStr) {
  try {
    if (typeof amountStr === 'number') {
      return amountStr;
    }

    // Remove currency symbols, commas, spaces
    const cleaned = String(amountStr)
      .replace(/[$€£¥,\s]/g, '')
      .trim();

    // Handle parentheses for negative numbers
    if (cleaned.startsWith('(') && cleaned.endsWith(')')) {
      return -parseFloat(cleaned.slice(1, -1));
    }

    return parseFloat(cleaned);
  } catch (error) {
    logger.error('Amount parse error:', { amountStr, error: error.message });
    return 0;
  }
}

export default {
  importTransactionsFromCSV,
};
