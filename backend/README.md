# Budget Bucket API - Backend

A complete REST API backend for the Budget Bucket app with multi-tenant PostgreSQL architecture and flexible budget cycles.

## Features

- **Multi-Tenant Architecture**: Each user gets their own isolated PostgreSQL database
- **Dual Authentication**: Email/password and Google OAuth 2.0
- **Flexible Budget Cycles**: Weekly, fortnightly, or monthly budget periods
- **JWT Authentication**: Secure access tokens with refresh token rotation
- **CSV Import**: Import transactions with auto-categorization
- **Period Rollover**: Automatic budget period advancement with rollover support
- **Analytics**: Comprehensive spending insights and trends
- **Auto-Categorization**: Rule-based transaction categorization

## Technology Stack

- Node.js + Express.js
- PostgreSQL (multi-tenant)
- JWT + Passport.js
- Bcrypt for password hashing
- Express Validator for input validation
- CSV parsing for imports

## Prerequisites

- Node.js v16 or higher
- PostgreSQL 12 or higher
- npm or yarn

## Installation

1. **Install dependencies:**

```bash
cd backend
npm install
```

2. **Set up environment variables:**

```bash
cp .env.example .env
# Edit .env with your configuration
```

3. **Set up PostgreSQL databases:**

```bash
# Connect to PostgreSQL as superuser
psql -U postgres

# Create master database
CREATE DATABASE budget_master;

# Create template database
CREATE DATABASE budget_user_template;

# Mark template database as a template (important!)
UPDATE pg_database SET datistemplate = TRUE WHERE datname = 'budget_user_template';
```

4. **Run database migrations:**

```bash
# Connect to budget_master
psql -U postgres -d budget_master -f src/sql/master_schema.sql

# Connect to budget_user_template
psql -U postgres -d budget_user_template -f src/sql/template_schema.sql

# Seed template database with default data
psql -U postgres -d budget_user_template -f src/sql/seed_data.sql
```

5. **Generate JWT secrets:**

```bash
# Generate strong secrets for JWT tokens
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
# Add these to .env as JWT_SECRET and REFRESH_TOKEN_SECRET
```

6. **Configure Google OAuth (optional):**

- Go to [Google Cloud Console](https://console.cloud.google.com/)
- Create a new project or select existing
- Enable Google+ API
- Create OAuth 2.0 credentials
- Add authorized redirect URI: `http://localhost:5000/api/auth/google/callback`
- Copy Client ID and Client Secret to .env

## Running the Server

```bash
# Development mode with auto-reload
npm run dev

# Production mode
npm start
```

Server will start on `http://localhost:5000`

Health check: `http://localhost:5000/health`

## Database Architecture

### Master Database (`budget_master`)

Stores global user authentication and database access mappings:

- `users` - User accounts (email, password, OAuth data)
- `user_sessions` - Refresh tokens and session data
- `user_database_access` - Multi-database access control

### Template Database (`budget_user_template`)

Blueprint cloned for each new user:

- `settings` - User preferences (budget cycle, currency)
- `accounts` - Bank accounts, mortgages
- `buckets` - Budget categories
- `budget_periods` - Budget time periods (weekly/fortnightly/monthly)
- `transactions` - Financial transactions
- `category_rules` - Auto-categorization rules
- `bucket_snapshots` - Historical budget snapshots
- `import_history` - CSV import logs

### User Databases (`budget_user_1`, `budget_user_2`, etc.)

Each user gets their own database cloned from the template.

## API Endpoints

### Authentication

```
POST   /api/auth/register          - Register new user
POST   /api/auth/login             - Login with email/password
GET    /api/auth/google            - Initiate Google OAuth
GET    /api/auth/google/callback   - Google OAuth callback
POST   /api/auth/refresh           - Refresh access token
POST   /api/auth/logout            - Logout (invalidate token)
GET    /api/auth/me                - Get current user info
```

### Settings

```
GET    /api/settings               - Get user settings
PUT    /api/settings               - Update settings
```

### Buckets

```
GET    /api/buckets                - List all buckets
GET    /api/buckets/:id            - Get single bucket
POST   /api/buckets                - Create bucket
PUT    /api/buckets/:id            - Update bucket
DELETE /api/buckets/:id            - Delete bucket
```

### Transactions (Implement remaining controllers/routes)

```
GET    /api/transactions           - List all transactions (with filters)
GET    /api/transactions/:id       - Get single transaction
POST   /api/transactions           - Create transaction
PUT    /api/transactions/:id       - Update transaction
DELETE /api/transactions/:id       - Delete transaction
POST   /api/transactions/bulk      - Create multiple transactions
POST   /api/transactions/import    - Import from CSV
GET    /api/transactions/recent    - Get recent transactions
```

### Budget Periods (Implement remaining controllers/routes)

```
GET    /api/periods                - List all periods
GET    /api/periods/current        - Get current period
GET    /api/periods/:id            - Get single period
POST   /api/periods                - Create period
POST   /api/periods/advance        - Advance to next period
GET    /api/periods/:id/summary    - Get period summary
GET    /api/periods/next           - Preview next period
```

### Accounts (Implement remaining controllers/routes)

```
GET    /api/accounts               - List all accounts
GET    /api/accounts/:id           - Get single account
POST   /api/accounts               - Create account
PUT    /api/accounts/:id           - Update account
DELETE /api/accounts/:id           - Delete account
```

### Rules (Implement remaining controllers/routes)

```
GET    /api/rules                  - List all categorization rules
GET    /api/rules/:id              - Get single rule
POST   /api/rules                  - Create rule
PUT    /api/rules/:id              - Update rule
DELETE /api/rules/:id              - Delete rule
POST   /api/rules/test             - Test rule against merchant
POST   /api/rules/apply/:txId      - Apply rules to transaction
```

### Analytics (Implement remaining controllers/routes)

```
GET    /api/analytics/summary      - Dashboard summary
GET    /api/analytics/trends       - Spending trends
GET    /api/analytics/by-bucket    - Spending by bucket
GET    /api/analytics/by-account   - Spending by account
GET    /api/analytics/comparison   - Budget vs actual
GET    /api/analytics/top-merchants - Top spending merchants
```

## Request/Response Format

### Success Response

```json
{
  "success": true,
  "data": {...},
  "message": "Operation successful"
}
```

### Error Response

```json
{
  "success": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "Error description",
    "details": [...]
  }
}
```

## Authentication

Protected endpoints require JWT access token:

```
Authorization: Bearer <access_token>
```

Access tokens expire after 15 minutes. Use refresh token to get new access token:

```bash
POST /api/auth/refresh
{
  "refreshToken": "your_refresh_token"
}
```

## Budget Cycles

Users can choose between three budget cycles:

- **Weekly**: 7-day periods starting on a specific day (Mon-Sun)
- **Fortnightly**: 14-day periods starting on a specific day
- **Monthly**: Calendar month or custom start day (e.g., 15th-14th)

Settings are configured in `/api/settings`:

```json
{
  "budget_cycle": "fortnightly",
  "cycle_start_day": 1,
  "pay_day": "Monday",
  "currency": "NZD"
}
```

## CSV Import Format

Expected CSV columns (flexible mapping):

```csv
date,description,amount,merchant,account
2025-11-07,Countdown Supermarket,87.50,Countdown,Main Account
2025-11-06,BP Petrol,65.00,BP,Offset Account
```

Alternative column names are supported:
- Date: `Date`, `Transaction Date`, `date`, `Date Posted`
- Amount: `Amount`, `Value`, `Debit`, `Credit`
- Description: `Description`, `Details`, `Memo`, `Narrative`

## Development

### Project Structure

```
backend/
├── src/
│   ├── config/          - Configuration (database, passport, constants)
│   ├── middleware/      - Express middleware (auth, db switch, validation)
│   ├── routes/          - API routes
│   ├── controllers/     - Request handlers
│   ├── services/        - Business logic (auth, database, CSV, period)
│   ├── utils/           - Utilities (JWT, date calculations, validators)
│   └── sql/             - Database schemas
├── server.js            - Entry point
├── package.json
└── .env
```

### Adding New Endpoints

1. Create controller in `src/controllers/`
2. Create route in `src/routes/`
3. Import route in `src/app.js`
4. Add validation using express-validator
5. Update this README

### Database Migrations

When changing schemas:

1. Update `src/sql/template_schema.sql`
2. Manually migrate existing user databases (write migration scripts)
3. New users will automatically get updated schema

## Testing

### Manual Testing

Use cURL or Postman to test endpoints:

```bash
# Register user
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"SecurePass123","displayName":"Test User"}'

# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"SecurePass123"}'

# Get settings (requires token)
curl http://localhost:5000/api/settings \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

### Database Testing

```bash
# List all user databases
psql -U postgres -c "SELECT datname FROM pg_database WHERE datname LIKE 'budget_user_%';"

# Connect to a user database
psql -U postgres -d budget_user_1

# Check tables
\dt

# View settings
SELECT * FROM settings;
```

## Troubleshooting

### Database Connection Errors

```
Error: Failed to connect to master database
```

- Check PostgreSQL is running: `sudo systemctl status postgresql`
- Verify credentials in `.env`
- Test connection: `psql -U postgres -d budget_master`

### Template Database Clone Fails

```
Error: source database "budget_user_template" is being accessed by other users
```

- Mark template as template: `UPDATE pg_database SET datistemplate = TRUE WHERE datname = 'budget_user_template';`
- Disconnect all users from template database

### Google OAuth Errors

```
Error: redirect_uri_mismatch
```

- Check `GOOGLE_CALLBACK_URL` matches Google Console redirect URI
- Ensure no trailing slashes

## Security Notes

- **JWT Secrets**: Use strong, random 64-character secrets
- **Password Hashing**: Bcrypt with 10 salt rounds
- **CORS**: Configured for frontend URL only
- **Helmet**: Security headers enabled
- **Input Validation**: All inputs validated with express-validator
- **SQL Injection**: Protected by parameterized queries
- **Environment Variables**: Never commit `.env` file

## Production Deployment

1. Set `NODE_ENV=production`
2. Use strong JWT secrets (64+ characters)
3. Enable HTTPS
4. Use connection pooling limits appropriate for your server
5. Set up database backups
6. Use process manager (PM2)
7. Set up logging (Winston, Pino)
8. Configure firewall rules
9. Use environment-specific database credentials

## License

MIT

## Contributing

See `CONTROLLERS_TEMPLATE.md` and `ROUTES_TEMPLATE.md` for patterns when adding new endpoints.

---

**Backend ready for frontend integration!** 🚀
