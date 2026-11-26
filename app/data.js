// Nest Egg data: one sample household, November 2026.
// Every figure is fixed sample data. The app derives all totals from these
// rows, so the overview, planner and ledger can never disagree.
export const MONTH = { year: 2026, month: 11, label: 'November 2026', daysInMonth: 30, dayToday: 26 };
export const INCOME_DEFAULT = 5850;

export const CATEGORIES = [
  { id: 'housing',   name: 'Housing',     color: '#2f6b4f', kind: 'need',  planned: 1850 },
  { id: 'groceries', name: 'Groceries',   color: '#d9a441', kind: 'need',  planned: 640 },
  { id: 'transport', name: 'Transport',   color: '#4a6f8a', kind: 'need',  planned: 380 },
  { id: 'utilities', name: 'Utilities',   color: '#7a6a9b', kind: 'need',  planned: 240 },
  { id: 'dining',    name: 'Dining out',  color: '#c96f3f', kind: 'want',  planned: 220 },
  { id: 'health',    name: 'Health',      color: '#5a8a6d', kind: 'need',  planned: 150 },
  { id: 'kids',      name: 'Kids & school', color: '#a4442f', kind: 'need', planned: 320 },
  { id: 'fun',       name: 'Fun & treats', color: '#c98a3f', kind: 'want', planned: 180 },
  { id: 'other',     name: 'Everything else', color: '#8a7a5a', kind: 'want', planned: 170 },
  { id: 'savings',   name: 'Savings',     color: '#224e3a', kind: 'save',  planned: 1700 },
];

export const catById = Object.fromEntries(CATEGORIES.map((c) => [c.id, c]));

// Transactions: category sums are the month's real spending.
// Housing 1850 · Groceries 512 · Transport 296 · Utilities 208 · Dining 187
// Health 86 · Kids 274 · Fun 142 · Other 96 · Savings 1700 (moved on payday).
export const SEED_TRANSACTIONS = [
  { date: '2026-11-01', desc: 'November rent', cat: 'housing', amount: 1850.00 },
  { date: '2026-11-02', desc: 'Emergency fund transfer', cat: 'savings', amount: 900.00 },
  { date: '2026-11-02', desc: 'Holiday fund transfer', cat: 'savings', amount: 500.00 },
  { date: '2026-11-02', desc: 'New car fund transfer', cat: 'savings', amount: 300.00 },
  { date: '2026-11-03', desc: 'Weekly shop — supermarket', cat: 'groceries', amount: 132.40 },
  { date: '2026-11-03', desc: 'Fuel', cat: 'transport', amount: 45.00 },
  { date: '2026-11-04', desc: 'School lunches — November', cat: 'kids', amount: 120.00 },
  { date: '2026-11-05', desc: 'Dinner at Mario’s', cat: 'dining', amount: 42.50 },
  { date: '2026-11-06', desc: 'Pharmacy — cold medicine', cat: 'health', amount: 34.60 },
  { date: '2026-11-07', desc: 'Weekly shop — market', cat: 'groceries', amount: 98.75 },
  { date: '2026-11-07', desc: 'Cinema — two tickets', cat: 'fun', amount: 32.00 },
  { date: '2026-11-08', desc: 'Electric bill', cat: 'utilities', amount: 82.00 },
  { date: '2026-11-09', desc: 'Fuel', cat: 'transport', amount: 42.50 },
  { date: '2026-11-10', desc: 'Haircut', cat: 'other', amount: 28.00 },
  { date: '2026-11-11', desc: 'Metro card top-up', cat: 'transport', amount: 120.00 },
  { date: '2026-11-12', desc: 'Weekly shop — supermarket', cat: 'groceries', amount: 121.30 },
  { date: '2026-11-12', desc: 'Takeaway Thai', cat: 'dining', amount: 38.00 },
  { date: '2026-11-13', desc: 'Board game — family night', cat: 'fun', amount: 45.99 },
  { date: '2026-11-14', desc: 'Water bill', cat: 'utilities', amount: 38.00 },
  { date: '2026-11-15', desc: 'Kids’ swimming lessons', cat: 'kids', amount: 85.50 },
  { date: '2026-11-16', desc: 'Dentist check-up', cat: 'health', amount: 51.40 },
  { date: '2026-11-17', desc: 'Lunch with friends', cat: 'dining', amount: 56.75 },
  { date: '2026-11-18', desc: 'Weekly shop — supermarket', cat: 'groceries', amount: 86.20 },
  { date: '2026-11-18', desc: 'Fuel', cat: 'transport', amount: 48.50 },
  { date: '2026-11-19', desc: 'Streaming subscription', cat: 'fun', amount: 14.99 },
  { date: '2026-11-20', desc: 'Internet bill', cat: 'utilities', amount: 59.00 },
  { date: '2026-11-20', desc: 'School books', cat: 'kids', amount: 68.50 },
  { date: '2026-11-21', desc: 'Household supplies', cat: 'other', amount: 41.25 },
  { date: '2026-11-22', desc: 'Pizza night', cat: 'dining', amount: 28.40 },
  { date: '2026-11-23', desc: 'Mobile top-up', cat: 'utilities', amount: 29.00 },
  { date: '2026-11-24', desc: 'Weekly shop — market', cat: 'groceries', amount: 73.35 },
  { date: '2026-11-24', desc: 'Ice cream after school', cat: 'fun', amount: 18.50 },
  { date: '2026-11-25', desc: 'Parking — city centre', cat: 'transport', amount: 40.00 },
  { date: '2026-11-25', desc: 'Birthday gift for aunt', cat: 'other', amount: 26.75 },
  { date: '2026-11-26', desc: 'Coffee and cake', cat: 'dining', amount: 21.35 },
  { date: '2026-11-26', desc: 'Picture book', cat: 'fun', amount: 30.52 },
];

export const SEED_GOALS = [
  { id: 'emergency', name: 'Emergency fund', target: 12000, saved: 8400, note: 'Six months of essentials, for the month nobody plans.', monthly: 900 },
  { id: 'holiday', name: 'Family holiday — Japan', target: 4500, saved: 2850, note: 'Flights and a week in Kyoto next spring.', monthly: 500 },
  { id: 'car', name: 'Next car', target: 8000, saved: 2300, note: 'The old one has 190,000 miles on it. It knows.', monthly: 300 },
  { id: 'deposit', name: 'Home deposit top-up', target: 20000, saved: 6400, note: 'A little extra every month, for the move in a few years.', monthly: 0 },
];

export const BILLS = [
  { desc: 'Rent — December', when: 'Dec 1', amount: 1850 },
  { desc: 'Internet bill', when: 'Dec 5', amount: 59 },
  { desc: 'Metro card top-up', when: 'Dec 10', amount: 120 },
  { desc: 'Home insurance', when: 'Dec 15', amount: 86 },
  { desc: 'Kids’ swimming — December', when: 'Dec 15', amount: 85.50 },
];

// 2026 so far: take-home pay is $5,850 every month; spent excludes savings.
export const YEAR_MONTHS = [
  { m: 'Jan', spent: 4430, saved: 1420 }, { m: 'Feb', spent: 4470, saved: 1380 },
  { m: 'Mar', spent: 4200, saved: 1650 }, { m: 'Apr', spent: 4560, saved: 1290 },
  { m: 'May', spent: 4110, saved: 1740 }, { m: 'Jun', spent: 4270, saved: 1580 },
  { m: 'Jul', spent: 4640, saved: 1210 }, { m: 'Aug', spent: 4160, saved: 1690 },
  { m: 'Sep', spent: 4310, saved: 1540 }, { m: 'Oct', spent: 4380, saved: 1470 },
  { m: 'Nov', spent: 3651, saved: 1700, partial: true },
  { m: 'Dec', spent: null, saved: null, planned: true },
];

export const money = (n) => '$' + n.toLocaleString('en-US', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });
export const pct = (n) => Math.round(n * 10) / 10 + '%';
