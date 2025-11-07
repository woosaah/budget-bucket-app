# Budget Bucket App - Frontend Prototype

A beautiful, mobile-first budget management application built with React. This is a frontend-only prototype using mock data to demonstrate the UI/UX and functionality.

## Features

- **Dashboard**: View all your budget buckets at a glance with visual progress indicators
- **Transactions**: List and filter all transactions by bucket and date
- **Bucket Management**: Create, edit, and delete budget categories (buckets)
- **Analytics**: Visualize spending patterns with interactive charts
- **Settings**: Manage accounts, payday settings, and app preferences
- **Mobile-First Design**: Optimized for mobile devices with responsive layout
- **Quick Add Button**: Floating action button for easy transaction entry

## Technology Stack

- **React 19** - UI library
- **Vite** - Build tool and dev server
- **React Router** - Client-side routing
- **Bootstrap 5** - CSS framework
- **React Bootstrap** - Bootstrap components for React
- **Recharts** - Charting library for analytics
- **React Icons** - Icon library
- **Mock Data** - Hardcoded JSON data (no backend)

## Getting Started

### Prerequisites

- Node.js (v16 or higher)
- npm (comes with Node.js)

### Installation

1. Clone or download this repository
2. Install dependencies:

```bash
npm install
```

### Running the App

Start the development server:

```bash
npm run dev
```

The app will open at `http://localhost:5173` (or another port if 5173 is busy).

### Building for Production

Create a production build:

```bash
npm run build
```

Preview the production build:

```bash
npm run preview
```

## Project Structure

```
budget-bucket-app/
├── src/
│   ├── components/          # Reusable UI components
│   │   ├── AddTransactionModal.jsx
│   │   ├── BucketCard.jsx
│   │   ├── Header.jsx
│   │   ├── NavBar.jsx
│   │   ├── ProgressBar.jsx
│   │   ├── QuickAddButton.jsx
│   │   └── TransactionItem.jsx
│   ├── pages/              # Page components (routes)
│   │   ├── Dashboard.jsx   # Home page with bucket cards
│   │   ├── Transactions.jsx # Transaction list with filters
│   │   ├── Buckets.jsx     # Bucket management
│   │   ├── Analytics.jsx   # Charts and insights
│   │   └── Settings.jsx    # App settings
│   ├── data/               # Mock data
│   │   └── mockData.js     # All hardcoded data
│   ├── App.jsx             # Main app component with routing
│   ├── main.jsx            # App entry point
│   └── index.css           # Global styles
├── index.html              # HTML template
├── package.json            # Dependencies and scripts
├── vite.config.js          # Vite configuration
└── README.md              # This file
```

## Mock Data

All data is stored in `src/data/mockData.js` including:

- **8 Budget Buckets** (Groceries, Petrol, Sports, Entertainment, etc.)
- **25 Transactions** spanning multiple fortnights
- **3 Mortgage Accounts** (Main, Second, Offset)
- **Historical Period Data** for analytics charts
- **Current Fortnight Info** (Oct 28 - Nov 10, 2025)

## Key Features Explained

### Dashboard
- Displays summary of total budget, spent, and remaining
- Shows all buckets with visual progress bars
- Color-coded status indicators (green, yellow, red)
- Floating "+" button to add transactions

### Transactions
- Filterable list by bucket and date range
- Color-coded by bucket
- Shows running total of filtered transactions
- Mobile-friendly card layout

### Buckets Management
- Add, edit, delete buckets
- Set fortnightly budget amounts
- Choose bucket colors
- Enable/disable rollover for unused budget

### Analytics
- Budget vs Actual bar chart
- Spending by bucket pie chart
- Spending trend line chart over time
- Top 5 spending categories ranking

### Settings
- View payday configuration
- List mortgage accounts with balances
- Import/Export placeholders (non-functional)
- App version and about info

## Design Highlights

- **Mobile-First**: Optimized for 375px-428px width (iPhone sizes)
- **Touch Targets**: Minimum 44px for all buttons and interactive elements
- **Color Scheme**: Blue primary, green/yellow/red status colors
- **Smooth Animations**: Subtle hover effects and transitions
- **Bottom Navigation**: Fixed nav bar for easy thumb access on mobile

## What's NOT Included (By Design)

This is a frontend prototype only:

- ❌ No backend API
- ❌ No database
- ❌ No data persistence (refresh resets to mock data)
- ❌ No authentication
- ❌ No actual CSV import/export
- ❌ No form validation (basic HTML validation only)

## Next Steps for Backend Integration

When ready to add a backend:

1. **Create API endpoints** for:
   - GET/POST/PUT/DELETE buckets
   - GET/POST/DELETE transactions
   - GET accounts and settings

2. **Replace mock data** with API calls using fetch or axios

3. **Add state management** (Redux, Zustand, or Context API)

4. **Implement authentication** (JWT, OAuth, etc.)

5. **Add real CSV import/export** functionality

6. **Database schema** should include:
   - Users table
   - Buckets table (with user_id foreign key)
   - Transactions table (with bucket_id and user_id)
   - Accounts table
   - Settings table

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)
- Mobile browsers (iOS Safari, Chrome Mobile)

## License

This is a personal project prototype. Feel free to use and modify as needed.

## Acknowledgments

Built as a visual prototype to demonstrate the Budget Bucket app concept. Perfect for gathering user feedback and testing UX before backend development.

---

**Ready to show Alysha and your mates!** 🚀💰📱
