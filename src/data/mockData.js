// Mock data for the Budget Bucket App

export const mockBuckets = [
  { id: 1, name: "Groceries", budget: 400, spent: 287.50, color: "#4CAF50", rollover: true, icon: "shopping-cart" },
  { id: 2, name: "Petrol", budget: 200, spent: 156.20, color: "#2196F3", rollover: false, icon: "gas-pump" },
  { id: 3, name: "Cole's Sports", budget: 100, spent: 45.00, color: "#FF9800", rollover: true, icon: "basketball" },
  { id: 4, name: "Entertainment", budget: 150, spent: 180.00, color: "#F44336", rollover: false, icon: "film" },
  { id: 5, name: "Utilities", budget: 300, spent: 245.67, color: "#9C27B0", rollover: false, icon: "bolt" },
  { id: 6, name: "Dining Out", budget: 200, spent: 145.80, color: "#FF5722", rollover: false, icon: "utensils" },
  { id: 7, name: "Kids Activities", budget: 120, spent: 95.00, color: "#00BCD4", rollover: true, icon: "child" },
  { id: 8, name: "Pet Care", budget: 80, spent: 67.50, color: "#8BC34A", rollover: false, icon: "paw" },
];

export const mockTransactions = [
  { id: 1, date: "2025-11-07", description: "Countdown Supermarket", bucket: "Groceries", bucketId: 1, amount: 87.50, account: "Main Mortgage" },
  { id: 2, date: "2025-11-07", description: "BP Petrol Station", bucket: "Petrol", bucketId: 2, amount: 65.00, account: "Offset" },
  { id: 3, date: "2025-11-06", description: "Rebel Sport - Cricket Gear", bucket: "Cole's Sports", bucketId: 3, amount: 45.00, account: "Main Mortgage" },
  { id: 4, date: "2025-11-06", description: "Netflix Subscription", bucket: "Entertainment", bucketId: 4, amount: 22.99, account: "Main Mortgage" },
  { id: 5, date: "2025-11-05", description: "Pak'n Save", bucket: "Groceries", bucketId: 1, amount: 125.30, account: "Main Mortgage" },
  { id: 6, date: "2025-11-05", description: "Power Bill", bucket: "Utilities", bucketId: 5, amount: 145.67, account: "Second Mortgage" },
  { id: 7, date: "2025-11-04", description: "The Warehouse", bucket: "Kids Activities", bucketId: 7, amount: 45.00, account: "Offset" },
  { id: 8, date: "2025-11-04", description: "Cinema Tickets", bucket: "Entertainment", bucketId: 4, amount: 58.00, account: "Main Mortgage" },
  { id: 9, date: "2025-11-03", description: "Z Energy", bucket: "Petrol", bucketId: 2, amount: 70.20, account: "Offset" },
  { id: 10, date: "2025-11-03", description: "New World", bucket: "Groceries", bucketId: 1, amount: 45.70, account: "Main Mortgage" },
  { id: 11, date: "2025-11-02", description: "McDonald's", bucket: "Dining Out", bucketId: 6, amount: 35.50, account: "Main Mortgage" },
  { id: 12, date: "2025-11-02", description: "Vet Visit", bucket: "Pet Care", bucketId: 8, amount: 67.50, account: "Second Mortgage" },
  { id: 13, date: "2025-11-01", description: "Countdown", bucket: "Groceries", bucketId: 1, amount: 29.00, account: "Main Mortgage" },
  { id: 14, date: "2025-11-01", description: "Domino's Pizza", bucket: "Dining Out", bucketId: 6, amount: 42.90, account: "Offset" },
  { id: 15, date: "2025-10-31", description: "Caltex", bucket: "Petrol", bucketId: 2, amount: 21.00, account: "Offset" },
  { id: 16, date: "2025-10-31", description: "Spotify Premium", bucket: "Entertainment", bucketId: 4, amount: 17.99, account: "Main Mortgage" },
  { id: 17, date: "2025-10-30", description: "Swimming Lessons", bucket: "Kids Activities", bucketId: 7, amount: 50.00, account: "Main Mortgage" },
  { id: 18, date: "2025-10-30", description: "KFC", bucket: "Dining Out", bucketId: 6, amount: 38.40, account: "Offset" },
  { id: 19, date: "2025-10-29", description: "Internet Bill", bucket: "Utilities", bucketId: 5, amount: 100.00, account: "Second Mortgage" },
  { id: 20, date: "2025-10-29", description: "Cinema", bucket: "Entertainment", bucketId: 4, amount: 81.02, account: "Main Mortgage" },
  { id: 21, date: "2025-10-28", description: "Fresh Choice", bucket: "Groceries", bucketId: 1, amount: 95.50, account: "Main Mortgage" },
  { id: 22, date: "2025-10-27", description: "Hell Pizza", bucket: "Dining Out", bucketId: 6, amount: 29.00, account: "Offset" },
  { id: 23, date: "2025-10-26", description: "Mobil", bucket: "Petrol", bucketId: 2, amount: 55.00, account: "Main Mortgage" },
  { id: 24, date: "2025-10-25", description: "Four Square", bucket: "Groceries", bucketId: 1, amount: 15.50, account: "Offset" },
  { id: 25, date: "2025-10-24", description: "Restaurant", bucket: "Dining Out", bucketId: 6, amount: 85.00, account: "Main Mortgage" },
];

export const mockAccounts = [
  { id: 1, name: "Main Mortgage", type: "mortgage", rate: 6.5, balance: 350000 },
  { id: 2, name: "Second Mortgage", type: "mortgage", rate: 7.2, balance: 100000 },
  { id: 3, name: "Offset Account", type: "offset", rate: 6.5, balance: 25000 },
];

export const mockPeriodData = [
  {
    period: "Sep 16-29",
    Groceries: 420,
    Petrol: 180,
    "Cole's Sports": 60,
    Entertainment: 145,
    Utilities: 280,
    "Dining Out": 165,
    "Kids Activities": 110,
    "Pet Care": 75
  },
  {
    period: "Sep 30-Oct 13",
    Groceries: 395,
    Petrol: 195,
    "Cole's Sports": 25,
    Entertainment: 130,
    Utilities: 290,
    "Dining Out": 185,
    "Kids Activities": 95,
    "Pet Care": 80
  },
  {
    period: "Oct 14-27",
    Groceries: 410,
    Petrol: 175,
    "Cole's Sports": 0,
    Entertainment: 155,
    Utilities: 300,
    "Dining Out": 195,
    "Kids Activities": 120,
    "Pet Care": 65
  },
  {
    period: "Oct 28-Nov 10",
    Groceries: 287.50,
    Petrol: 156.20,
    "Cole's Sports": 45,
    Entertainment: 180,
    Utilities: 245.67,
    "Dining Out": 145.80,
    "Kids Activities": 95,
    "Pet Care": 67.50
  },
];

// Current fortnight info
export const currentFortnight = {
  startDate: "2025-10-28",
  endDate: "2025-11-10",
  display: "Oct 28 - Nov 10, 2025"
};

// Settings data
export const settingsData = {
  payday: 1, // Day 1 of the fortnight
  fortnightLength: 14,
  currency: "NZD",
  currencySymbol: "$"
};
