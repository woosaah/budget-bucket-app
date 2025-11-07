# Budget Bucket App - Frontend-Backend Integration Guide

This guide explains how to run the complete Budget Bucket application with both frontend and backend communicating.

## Prerequisites

- **Node.js** v16 or higher
- **PostgreSQL** 12 or higher
- **npm** or yarn

## Quick Start (Development)

### 1. Set Up Backend

```bash
# Navigate to backend directory
cd backend

# Install dependencies
npm install

# Copy environment variables
cp .env.example .env

# Edit .env and configure:
# - PostgreSQL credentials
# - Generate JWT secrets (instructions below)
# - (Optional) Google OAuth credentials

# Generate JWT secrets
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
# Copy output and paste as JWT_SECRET in .env
# Run again for REFRESH_TOKEN_SECRET

# Set up PostgreSQL databases
./setup-databases.sh
# Or manually:
# psql -U postgres -c "CREATE DATABASE budget_master;"
# psql -U postgres -c "CREATE DATABASE budget_user_template;"
# psql -U postgres -c "UPDATE pg_database SET datistemplate = TRUE WHERE datname = 'budget_user_template';"
# psql -U postgres -d budget_master -f src/sql/master_schema.sql
# psql -U postgres -d budget_user_template -f src/sql/template_schema.sql
# psql -U postgres -d budget_user_template -f src/sql/seed_data.sql

# Start backend server (runs on port 5000)
npm run dev
```

### 2. Set Up Frontend

```bash
# Open a new terminal
# Navigate to project root
cd /path/to/budget-bucket-app

# Install dependencies
npm install

# Start frontend (runs on port 5173)
npm run dev
```

### 3. Access the Application

Open your browser and navigate to:
- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:5000/api
- **Health Check**: http://localhost:5000/health

## Using the Application

### First Time Setup

1. **Register an Account**:
   - Open http://localhost:5173
   - You'll be redirected to /login
   - Click "Sign up" to create an account
   - Fill in:
     - Display Name (e.g., "John Doe")
     - Email
     - Password (must be 8+ chars with uppercase, lowercase, and number)
   - Click "Sign Up"

2. **Automatic Database Creation**:
   - Backend automatically creates a new database for your user
   - Database name: `budget_user_1` (or next available ID)
   - Seeded with default buckets and settings

3. **Start Using the App**:
   - View your dashboard with default buckets
   - Navigate using bottom navigation bar
   - Explore different pages

### Features Currently Working

✅ **Authentication**
- Register new account
- Login with email/password
- JWT token-based authentication
- Automatic token refresh
- Logout

✅ **Dashboard**
- View all budget buckets (using mock data for now)
- See budget progress and status
- Color-coded indicators

✅ **Settings**
- View user account information
- Logout functionality
- View accounts and budget cycle settings (mock data)

✅ **Navigation**
- Protected routes (require login)
- Smooth page transitions
- Mobile-friendly bottom nav

### Features Using Mock Data (Until Backend Complete)

⏳ **Buckets** - Currently shows mock data, ready for API integration
⏳ **Transactions** - Shows mock transactions
⏳ **Analytics** - Shows mock charts
⏳ **CSV Import** - UI ready, needs backend endpoint

## Architecture Overview

### Frontend (React + Vite)
```
Port: 5173
URL: http://localhost:5173
Tech: React 19, React Router, Bootstrap, Recharts
```

**Key Files**:
- `src/services/api.js` - API client with axios interceptors
- `src/context/AuthContext.jsx` - Authentication state management
- `src/components/ProtectedRoute.jsx` - Route protection
- `src/pages/Login.jsx` - Login page
- `src/pages/Register.jsx` - Registration page

### Backend (Node.js + Express)
```
Port: 5000
URL: http://localhost:5000/api
Tech: Express, PostgreSQL, Passport.js, JWT
```

**Databases**:
- `budget_master` - User authentication and database mappings
- `budget_user_template` - Template cloned for each new user
- `budget_user_N` - Individual user databases (created on registration)

## API Integration Status

### ✅ Implemented & Working

| Endpoint | Method | Description | Status |
|----------|--------|-------------|--------|
| `/api/auth/register` | POST | Register new user | ✅ Working |
| `/api/auth/login` | POST | Login with email/password | ✅ Working |
| `/api/auth/logout` | POST | Logout user | ✅ Working |
| `/api/auth/refresh` | POST | Refresh access token | ✅ Working |
| `/api/auth/me` | GET | Get current user | ✅ Working |
| `/api/settings` | GET | Get user settings | ✅ Ready |
| `/api/settings` | PUT | Update settings | ✅ Ready |
| `/api/buckets` | GET | List all buckets | ✅ Ready |
| `/api/buckets` | POST | Create bucket | ✅ Ready |
| `/api/buckets/:id` | PUT | Update bucket | ✅ Ready |
| `/api/buckets/:id` | DELETE | Delete bucket | ✅ Ready |

### ⏳ Ready for Implementation (Templates Provided)

| Endpoint | Method | Description | Template |
|----------|--------|-------------|----------|
| `/api/transactions/*` | ALL | Transaction CRUD | `CONTROLLERS_TEMPLATE.md` |
| `/api/periods/*` | ALL | Budget periods | `CONTROLLERS_TEMPLATE.md` |
| `/api/accounts/*` | ALL | Accounts CRUD | `CONTROLLERS_TEMPLATE.md` |
| `/api/rules/*` | ALL | Categorization rules | `CONTROLLERS_TEMPLATE.md` |
| `/api/analytics/*` | ALL | Analytics & trends | `CONTROLLERS_TEMPLATE.md` |

## Environment Variables

### Backend (`.env`)
```env
PORT=5000
NODE_ENV=development

DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=your_password
MASTER_DB_NAME=budget_master
TEMPLATE_DB_NAME=budget_user_template

JWT_SECRET=your_64_char_secret
JWT_EXPIRE=15m
REFRESH_TOKEN_SECRET=your_64_char_secret
REFRESH_TOKEN_EXPIRE=30d

FRONTEND_URL=http://localhost:3000
```

### Frontend (`.env`)
```env
VITE_API_URL=http://localhost:5000/api
```

## CORS Configuration

Backend is configured to accept requests from `http://localhost:3000`. If your frontend runs on a different port (e.g., 5173), update:

**Backend** - `backend/src/app.js`:
```javascript
cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true,
})
```

**Or set in .env**:
```
FRONTEND_URL=http://localhost:5173
```

## Troubleshooting

### Frontend Can't Connect to Backend

**Error**: `Network Error` or `CORS policy`

**Solution**:
1. Verify backend is running: http://localhost:5000/health
2. Check FRONTEND_URL in backend `.env`
3. Check VITE_API_URL in frontend `.env`
4. Restart both servers after env changes

### Token Refresh Fails

**Error**: 401 Unauthorized after some time

**Solution**:
- This is normal if you stop/restart backend
- Frontend automatically tries to refresh
- If it fails, you'll be redirected to login
- Just login again

### Database Connection Error

**Error**: `Failed to connect to master database`

**Solution**:
1. Check PostgreSQL is running: `sudo systemctl status postgresql`
2. Verify credentials in backend `.env`
3. Test connection: `psql -U postgres -d budget_master`

### "Database already exists" Error

**Error**: When running database setup

**Solution**:
- This is normal - databases already exist
- Setup script will skip creation
- Just continue with schema migration

## Next Steps

### To Complete Full Integration

1. **Implement Remaining Backend Controllers**:
   - Use templates in `backend/CONTROLLERS_TEMPLATE.md`
   - Implement: transactions, periods, accounts, rules, analytics

2. **Update Frontend Components**:
   - Replace mock data with API calls
   - Add loading states
   - Add error handling
   - Example:
   ```javascript
   // In Dashboard.jsx
   import { bucketsAPI } from '../services/api';

   useEffect(() => {
     async function loadBuckets() {
       try {
         const response = await bucketsAPI.getAllBuckets();
         setBuckets(response.data.data);
       } catch (error) {
         console.error('Failed to load buckets:', error);
       }
     }
     loadBuckets();
   }, []);
   ```

3. **Add Error Handling**:
   - Toast notifications for errors
   - Loading spinners
   - Retry logic

4. **Add Form Validation**:
   - Client-side validation
   - Match backend validation rules

## Testing Checklist

- [ ] Backend starts without errors
- [ ] Frontend starts and loads
- [ ] Can register new account
- [ ] New database created for user
- [ ] Can login with email/password
- [ ] Dashboard loads after login
- [ ] Can navigate between pages
- [ ] Settings shows user info
- [ ] Logout works correctly
- [ ] Protected routes redirect to login
- [ ] Token refresh works automatically

## Development Tips

### Hot Reload

Both frontend and backend support hot reload:
- Frontend: Vite detects changes automatically
- Backend: nodemon restarts on file changes

### Inspecting API Calls

Use browser DevTools:
1. Open Network tab
2. Filter by "Fetch/XHR"
3. See all API requests and responses
4. Check Authorization headers

### Database Inspection

```bash
# Connect to master database
psql -U postgres -d budget_master

# List all users
SELECT id, email, display_name, database_name FROM users;

# Connect to user database
psql -U postgres -d budget_user_1

# View settings
SELECT * FROM settings;

# View buckets
SELECT * FROM buckets;
```

## Production Deployment

For production deployment, see:
- `backend/README.md` - Backend deployment guide
- `README.md` - Frontend build instructions

Key points:
- Set `NODE_ENV=production`
- Use strong JWT secrets
- Enable HTTPS
- Use proper database credentials
- Configure firewall rules
- Set up database backups

---

**Your frontend and backend are now integrated and ready to use!** 🚀
