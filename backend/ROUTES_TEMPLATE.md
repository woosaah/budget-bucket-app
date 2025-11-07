# Routes Template

All remaining routes follow the same pattern. Use these as templates.

## Common Pattern for All Routes

```javascript
import express from 'express';
import { body, param, query } from 'express-validator';
import { authenticateToken } from '../middleware/auth.js';
import { switchToUserDatabase } from '../middleware/dbSwitch.js';
import { handleValidationErrors } from '../middleware/validation.js';
import { asyncHandler } from '../middleware/errorHandler.js';
import { /* controllers */ } from '../controllers/xxx.controller.js';

const router = express.Router();

// All routes except auth require authentication and user database
router.use(authenticateToken, switchToUserDatabase);

// Define routes with validation
router.get('/', asyncHandler(controllerFunction));
router.post('/', [validation], handleValidationErrors, asyncHandler(controllerFunction));

export default router;
```

## Transactions Routes (`src/routes/transactions.routes.js`)

```javascript
router.get('/', asyncHandler(getAllTransactions)); // With query params: bucket_id, account_id, start_date, end_date, limit
router.get('/recent', asyncHandler(getRecentTransactions));
router.get('/:id', param('id').isInt(), handleValidationErrors, asyncHandler(getTransaction));
router.post('/', [
  body('account_id').isInt(),
  body('amount').isFloat({ min: 0 }),
  body('description').isString(),
  body('transaction_date').isDate(),
  body('bucket_id').optional().isInt(),
], handleValidationErrors, asyncHandler(createTransaction));
router.put('/:id', updateTransactionValidation, handleValidationErrors, asyncHandler(updateTransaction));
router.delete('/:id', param('id').isInt(), handleValidationErrors, asyncHandler(deleteTransaction));
router.post('/bulk', asyncHandler(createBulkTransactions));
router.post('/import', multer.single('file'), asyncHandler(importTransactions)); // Use multer for CSV upload
```

## Periods Routes (`src/routes/periods.routes.js`)

```javascript
router.get('/', asyncHandler(getAllPeriods));
router.get('/current', asyncHandler(getCurrentPeriod));
router.get('/next', asyncHandler(getNextPeriod)); // Preview next period
router.get('/:id', param('id').isInt(), handleValidationErrors, asyncHandler(getPeriod));
router.get('/:id/summary', param('id').isInt(), handleValidationErrors, asyncHandler(getPeriodSummary));
router.post('/', createPeriodValidation, handleValidationErrors, asyncHandler(createPeriod));
router.post('/advance', asyncHandler(advancePeriod)); // Advance to next period
router.put('/:id', updatePeriodValidation, handleValidationErrors, asyncHandler(updatePeriod));
```

## Accounts Routes (`src/routes/accounts.routes.js`)

```javascript
router.get('/', asyncHandler(getAllAccounts));
router.get('/:id', param('id').isInt(), handleValidationErrors, asyncHandler(getAccount));
router.get('/:id/balance', param('id').isInt(), handleValidationErrors, asyncHandler(getAccountBalance));
router.post('/', createAccountValidation, handleValidationErrors, asyncHandler(createAccount));
router.put('/:id', updateAccountValidation, handleValidationErrors, asyncHandler(updateAccount));
router.delete('/:id', param('id').isInt(), handleValidationErrors, asyncHandler(deleteAccount));
```

## Rules Routes (`src/routes/rules.routes.js`)

```javascript
router.get('/', asyncHandler(getAllRules));
router.get('/:id', param('id').isInt(), handleValidationErrors, asyncHandler(getRule));
router.post('/', createRuleValidation, handleValidationErrors, asyncHandler(createRule));
router.put('/:id', updateRuleValidation, handleValidationErrors, asyncHandler(updateRule));
router.delete('/:id', param('id').isInt(), handleValidationErrors, asyncHandler(deleteRule));
router.post('/test', [
  body('merchant_pattern').isString(),
  body('merchant_name').isString(),
  body('match_type').isIn(['contains', 'starts_with', 'ends_with', 'exact', 'regex']),
], handleValidationErrors, asyncHandler(testRule));
router.post('/apply/:transactionId', param('transactionId').isInt(), handleValidationErrors, asyncHandler(applyRuleToTransaction));
```

## Analytics Routes (`src/routes/analytics.routes.js`)

```javascript
router.get('/summary', asyncHandler(getDashboardSummary));
router.get('/trends', query('periods').optional().isInt({ min: 1, max: 12 }), asyncHandler(getSpendingTrends));
router.get('/by-bucket', asyncHandler(getSpendingByBucket));
router.get('/by-account', asyncHandler(getSpendingByAccount));
router.get('/comparison', asyncHandler(getBudgetComparison));
router.get('/top-merchants', query('limit').optional().isInt({ min: 1, max: 50 }), asyncHandler(getTopMerchants));
```

## Admin Routes (`src/routes/admin.routes.js`)

```javascript
router.get('/databases', asyncHandler(getUserDatabases));
router.post('/databases', [
  body('name').isString(),
], handleValidationErrors, asyncHandler(createDatabase));
router.post('/databases/:name/share', [
  param('name').isString(),
  body('user_email').isEmail(),
  body('access_level').isIn(['owner', 'admin', 'member']),
], handleValidationErrors, asyncHandler(shareDatabase));
router.delete('/databases/:name/access/:userId', [
  param('name').isString(),
  param('userId').isInt(),
], handleValidationErrors, asyncHandler(revokeAccess));
```

## Validation Examples

```javascript
// Date validation
body('transaction_date').isISO8601().withMessage('Invalid date format')

// Optional fields
body('notes').optional().isString().isLength({ max: 1000 })

// Custom validation
body('amount').custom((value) => {
  if (value < 0) {
    throw new Error('Amount must be positive');
  }
  return true;
})

// Conditional validation
body('bucket_id').if(body('transaction_type').equals('expense')).isInt()
```
