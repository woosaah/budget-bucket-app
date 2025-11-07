# Controllers Template

This file shows the structure for all remaining controllers. Follow these patterns to implement them.

## Transactions Controller (`src/controllers/transactions.controller.js`)

```javascript
// GET /api/transactions - List all transactions with filters
export async function getAllTransactions(req, res, next) {
  const { bucket_id, account_id, start_date, end_date, limit = 100 } = req.query;
  // Build WHERE clause based on filters
  // Query: SELECT t.*, b.name as bucket_name, a.name as account_name FROM transactions t ...
}

// GET /api/transactions/:id - Get single transaction
// POST /api/transactions - Create transaction (update bucket balance)
// PUT /api/transactions/:id - Update transaction
// DELETE /api/transactions/:id - Delete transaction
// POST /api/transactions/bulk - Create multiple transactions
// POST /api/transactions/import - Import from CSV (use multer middleware)
// GET /api/transactions/recent - Get recent 50 transactions
```

## Periods Controller (`src/controllers/periods.controller.js`)

```javascript
import { getCurrentPeriod, advancePeriod, getPeriodSummary, previewNextPeriod } from '../services/period.service.js';

// GET /api/periods - List all periods
// GET /api/periods/current - Get current period (use service)
// GET /api/periods/:id - Get single period
// POST /api/periods - Create new period (manual)
// PUT /api/periods/:id - Update period
// POST /api/periods/advance - Advance to next period (use service)
// GET /api/periods/:id/summary - Get period summary (use service)
// GET /api/periods/next - Preview next period dates (use service)
```

## Accounts Controller (`src/controllers/accounts.controller.js`)

```javascript
// GET /api/accounts - List all accounts
// GET /api/accounts/:id - Get single account
// POST /api/accounts - Create account
// PUT /api/accounts/:id - Update account
// DELETE /api/accounts/:id - Soft delete account
// GET /api/accounts/:id/balance - Get current balance
```

## Rules Controller (`src/controllers/rules.controller.js`)

```javascript
import { testRule, categorizeTransaction } from '../services/categorization.service.js';

// GET /api/rules - List all categorization rules
// GET /api/rules/:id - Get single rule
// POST /api/rules - Create rule
// PUT /api/rules/:id - Update rule
// DELETE /api/rules/:id - Delete rule
// POST /api/rules/test - Test rule (use service.testRule)
// POST /api/rules/apply/:transactionId - Apply rules to transaction (use service.categorizeTransaction)
```

## Analytics Controller (`src/controllers/analytics.controller.js`)

```javascript
// GET /api/analytics/summary - Dashboard summary
// Query current period, sum buckets spent, calculate totals

// GET /api/analytics/trends - Spending trends over last N periods
// Query bucket_snapshots for last N periods, group by bucket

// GET /api/analytics/by-bucket - Spending by bucket (pie chart data)
// Query current period transactions grouped by bucket

// GET /api/analytics/by-account - Spending by account
// Query transactions grouped by account

// GET /api/analytics/comparison - Budget vs actual
// Query buckets with budget_amount vs current period spent

// GET /api/analytics/top-merchants - Top spending merchants
// Query transactions grouped by merchant, order by total DESC
```

## Admin Controller (`src/controllers/admin.controller.js`)

```javascript
import { getUserDatabases, grantDatabaseAccess, revokeDatabaseAccess } from '../services/database.service.js';

// GET /api/admin/databases - List user's accessible databases (use service)
// POST /api/admin/databases - Create new database for user
// POST /api/admin/databases/:name/share - Share database with another user (use service)
// DELETE /api/admin/databases/:name/access/:userId - Remove user access (use service)
```

## Pattern for All Controllers

1. Import necessary services and utilities
2. Use `req.db` for database queries (attached by dbSwitch middleware)
3. Use `req.user` for authenticated user data (attached by auth middleware)
4. Return consistent JSON format:
   ```json
   {
     "success": true/false,
     "data": {...},
     "message": "...",
     "error": { "code": "...", "message": "..." }
   }
   ```
5. Use HTTP_STATUS constants for status codes
6. Use logger for error logging
7. Use `next(error)` to pass errors to global error handler
8. Validate inputs in routes using express-validator

## Example Complete Controller Function

```javascript
export async function createTransaction(req, res, next) {
  try {
    const { account_id, bucket_id, amount, description, merchant, transaction_date, transaction_type } = req.body;

    // Insert transaction
    const result = await req.db.query(
      `INSERT INTO transactions (account_id, bucket_id, period_id, amount, description, merchant, transaction_date, transaction_type)
       VALUES ($1, $2, (SELECT id FROM budget_periods WHERE is_current = true), $3, $4, $5, $6, $7)
       RETURNING *`,
      [account_id, bucket_id, amount, description, merchant, transaction_date, transaction_type || 'expense']
    );

    const transaction = result.rows[0];

    // Update bucket balance if bucket specified
    if (bucket_id) {
      await req.db.query(
        'UPDATE buckets SET current_balance = current_balance - $1 WHERE id = $2',
        [Math.abs(amount), bucket_id]
      );

      // Update snapshot
      await req.db.query(
        `UPDATE bucket_snapshots
         SET spent = spent + $1
         WHERE period_id = $2 AND bucket_id = $3`,
        [Math.abs(amount), transaction.period_id, bucket_id]
      );
    }

    logger.info('Transaction created', { transactionId: transaction.id, userId: req.user.id });

    res.status(HTTP_STATUS.CREATED).json({
      success: true,
      data: transaction,
      message: 'Transaction created successfully',
    });
  } catch (error) {
    logger.error('Create transaction error:', { error: error.message });
    next(error);
  }
}
```
