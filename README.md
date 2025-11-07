# Budget Bucket App

A beautiful, mobile-first budget management application with React frontend and Node.js backend.

## 🎯 Project Status

✅ **Frontend**: Complete UI prototype with authentication integration
✅ **Backend**: Multi-tenant PostgreSQL API with JWT authentication
🔄 **Integration**: Frontend ↔ Backend connected (authentication working)
⏳ **In Progress**: Connecting remaining endpoints (transactions, periods, analytics)

## Features

- **🔐 Authentication**: Email/password + Google OAuth 2.0
- **💰 Dashboard**: View all your budget buckets with visual progress indicators
- **📊 Transactions**: List and filter transactions by bucket and date
- **🗂️ Bucket Management**: Create, edit, and delete budget categories
- **📈 Analytics**: Visualize spending patterns with interactive charts
- **⚙️ Settings**: Manage budget cycles (weekly/fortnightly/monthly)
- **📱 Mobile-First**: Optimized for mobile devices with responsive layout
- **🗄️ Multi-Tenant**: Each user gets their own isolated PostgreSQL database

## Quick Start

See **[INTEGRATION_GUIDE.md](./INTEGRATION_GUIDE.md)** for complete setup instructions.

### Frontend Only

```bash
npm install
npm run dev
```

Access at: http://localhost:5173

### Full Stack (Frontend + Backend)

**Terminal 1 - Backend:**
```bash
cd backend
npm install
cp .env.example .env
# Edit .env with your PostgreSQL credentials and JWT secrets
./setup-databases.sh
npm run dev
```

**Terminal 2 - Frontend:**
```bash
npm install
npm run dev
```

Then:
1. Open http://localhost:5173
2. Register a new account
3. Start using the app!

## Technology Stack

### Frontend
- **React 19** - UI library
- **Vite** - Build tool and dev server
- **React Router** - Client-side routing
- **Bootstrap 5** - CSS framework
- **Recharts** - Charting library
- **Axios** - HTTP client
- **React Context** - State management

### Backend
- **Node.js + Express** - REST API server
- **PostgreSQL** - Multi-tenant database architecture
- **Passport.js** - Authentication (Local + Google OAuth)
- **JWT** - Token-based authentication
- **Bcrypt** - Password hashing
- **Express Validator** - Input validation

## Project Structure

```
budget-bucket-app/
├── src/                    # Frontend React code
│   ├── components/         # Reusable UI components
│   ├── pages/              # Page components
│   ├── services/           # API client
│   ├── context/            # Auth context
│   └── data/               # Mock data (temporary)
├── backend/                # Backend Node.js API
│   ├── src/
│   │   ├── config/         # Database, Passport config
│   │   ├── controllers/    # Request handlers
│   │   ├── routes/         # API routes
│   │   ├── services/       # Business logic
│   │   ├── middleware/     # Auth, validation
│   │   ├── utils/          # Helpers
│   │   └── sql/            # Database schemas
│   └── server.js           # Entry point
├── INTEGRATION_GUIDE.md    # Setup & integration guide
└── README.md               # This file
```

## API Endpoints

### ✅ Currently Working

```
POST   /api/auth/register   - Register new user
POST   /api/auth/login      - Login
POST   /api/auth/refresh    - Refresh token
POST   /api/auth/logout     - Logout
GET    /api/auth/me         - Get current user
GET    /api/settings        - Get settings
PUT    /api/settings        - Update settings
GET    /api/buckets         - List buckets
POST   /api/buckets         - Create bucket
PUT    /api/buckets/:id     - Update bucket
DELETE /api/buckets/:id     - Delete bucket
```

### ⏳ Ready to Implement (Templates Provided)

See `backend/CONTROLLERS_TEMPLATE.md` and `backend/ROUTES_TEMPLATE.md`:
- Transactions (CRUD, CSV import)
- Budget Periods (advance, rollover)
- Accounts (CRUD)
- Categorization Rules
- Analytics (trends, summaries)

## Authentication Flow

1. **Register**: User creates account → Backend creates isolated database → User logged in
2. **Login**: Email/password → JWT access token (15min) + refresh token (30 days)
3. **Protected Routes**: Frontend checks token → Redirects to login if needed
4. **Token Refresh**: Automatic refresh before expiry
5. **Logout**: Invalidates refresh token → Clears local storage

## Database Architecture

- **Master DB** (`budget_master`): User auth, database mappings
- **Template DB** (`budget_user_template`): Blueprint for new users
- **User DBs** (`budget_user_1`, `budget_user_2`, ...): Isolated per-user databases

Each user gets:
- Own settings (budget cycle, currency)
- Own buckets and transactions
- Own accounts and categorization rules
- Complete data isolation

## Development

### Frontend Development

```bash
npm run dev        # Start dev server
npm run build      # Build for production
npm run preview    # Preview production build
```

### Backend Development

```bash
cd backend
npm run dev        # Start with auto-reload (nodemon)
npm start          # Production mode
```

### Testing the Integration

1. Start both frontend and backend
2. Register a new account
3. Check PostgreSQL for new `budget_user_N` database
4. Login and navigate the app
5. Check browser DevTools → Network tab for API calls

## Environment Variables

**Frontend (`.env`):**
```
VITE_API_URL=http://localhost:5000/api
```

**Backend (`backend/.env`):**
```
PORT=5000
DB_HOST=localhost
DB_USER=postgres
DB_PASSWORD=your_password
JWT_SECRET=your_64_char_secret
REFRESH_TOKEN_SECRET=your_64_char_secret
FRONTEND_URL=http://localhost:5173
```

## Next Steps

1. ✅ Complete authentication integration
2. ⏳ Connect buckets API to frontend
3. ⏳ Implement transactions backend endpoints
4. ⏳ Connect transactions to frontend
5. ⏳ Implement periods, accounts, analytics
6. ⏳ Add CSV import functionality
7. ⏳ Add error handling and loading states
8. ⏳ Deploy to production

## Documentation

- **[INTEGRATION_GUIDE.md](./INTEGRATION_GUIDE.md)** - Complete setup and integration guide
- **[backend/README.md](./backend/README.md)** - Backend API documentation
- **[backend/CONTROLLERS_TEMPLATE.md](./backend/CONTROLLERS_TEMPLATE.md)** - Controller patterns
- **[backend/ROUTES_TEMPLATE.md](./backend/ROUTES_TEMPLATE.md)** - Route patterns

## Troubleshooting

**Frontend can't connect to backend?**
- Check backend is running: http://localhost:5000/health
- Verify VITE_API_URL in `.env`
- Check CORS settings in `backend/src/app.js`

**Database connection errors?**
- Verify PostgreSQL is running
- Check credentials in `backend/.env`
- Run `psql -U postgres` to test connection

**Token refresh fails?**
- Normal after backend restart
- Just login again
- Check JWT secrets are set in backend `.env`

See [INTEGRATION_GUIDE.md](./INTEGRATION_GUIDE.md) for more troubleshooting.

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)
- Mobile browsers (iOS Safari, Chrome Mobile)

## License

MIT

---

**Ready to track your budget with style!** 🚀💰📱

Built with React, Node.js, and PostgreSQL • Multi-tenant architecture • JWT authentication • Mobile-first design
