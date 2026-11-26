// Every figure on the site lives here and nowhere else. The Rivera household,
// Austin, Texas — Maya & Daniel, Leo (9) and Sofia (6), November 2026.
// All figures were checked to add up before they were written in:
//   income $7,850 = 4,900 + 2,650 + 185 + 115
//   November spending $5,912 = the ten category actuals below
//   saved $1,938 = 7,850 − 5,912, a 24.7% savings rate.

export const HOUSEHOLD = {
  name: 'The Rivera Household',
  members: 'Maya & Daniel Rivera · Leo (9) · Sofia (6)',
  place: 'Austin, Texas',
  month: 'November 2026',
  monthKey: 'nov',
};

export const CATEGORIES = [
  { id: 'housing', name: 'Housing', color: '#1d4a38', budget: 1950 },
  { id: 'groceries', name: 'Groceries', color: '#d98e32', budget: 750 },
  { id: 'dining', name: 'Dining out', color: '#c65d3b', budget: 400 },
  { id: 'transport', name: 'Transport', color: '#4a7a96', budget: 380 },
  { id: 'utilities', name: 'Utilities', color: '#7a9e4b', budget: 300 },
  { id: 'childcare', name: 'Childcare', color: '#8a6fb8', budget: 640 },
  { id: 'health', name: 'Health', color: '#3f8f7a', budget: 280 },
  { id: 'fun', name: 'Fun & treats', color: '#d9a441', budget: 180 },
  { id: 'clothing', name: 'Clothing', color: '#a06b4a', budget: 160 },
  { id: 'home', name: 'Home & misc', color: '#6b7f5e', budget: 650 },
];

// Actual spending per category, September / October / November 2026.
// November sums to $5,912; October to $5,812; September to $5,432.
export const MONTHLY_ACTUALS = {
  sep: { housing: 1950, groceries: 743, dining: 402, transport: 388, utilities: 295, childcare: 640, health: 231, fun: 164, clothing: 98, home: 521 },
  oct: { housing: 1950, groceries: 788, dining: 441, transport: 405, utilities: 311, childcare: 640, health: 289, fun: 211, clothing: 173, home: 604 },
  nov: { housing: 1950, groceries: 812, dining: 486, transport: 412, utilities: 318, childcare: 640, health: 265, fun: 198, clothing: 145, home: 686 },
};

export const INCOME_SOURCES = [
  { source: 'Daniel — salary, software engineer', detail: 'Paid twice a month, 1st & 15th', amount: 4900 },
  { source: 'Maya — salary, school nurse', detail: 'Paid twice a month, 5th & 20th', amount: 2650 },
  { source: 'Etsy shop — Maya’s handmade quilts', detail: 'Varies; November was a good month', amount: 185 },
  { source: 'Interest — high-yield savings', detail: 'Paid monthly on the 28th', amount: 115 },
];

export const MONTHLY_INCOME = { sep: 7720, oct: 7850, nov: 7850 };

export const TRANSACTIONS = [
  { date: '2026-11-03', merchant: 'H-E-B', category: 'groceries', amount: 132.4, note: 'Weekly shop — produce, pantry' },
  { date: '2026-11-04', merchant: 'Shell', category: 'transport', amount: 48.2, note: 'Gas for Daniel’s commute' },
  { date: '2026-11-06', merchant: 'H-E-B', category: 'groceries', amount: 96.75, note: 'Weekly shop — Leo’s lunchbox week' },
  { date: '2026-11-08', merchant: 'Chipotle', category: 'dining', amount: 34.6, note: 'Family lunch after soccer' },
  { date: '2026-11-10', merchant: 'Austin Energy', category: 'utilities', amount: 142.0, note: 'Electric bill — autopay' },
  { date: '2026-11-12', merchant: 'Target', category: 'home', amount: 87.3, note: 'Sofia’s new bedsheets + lamp' },
  { date: '2026-11-14', merchant: 'CVS Pharmacy', category: 'health', amount: 42.15, note: 'Leo’s allergy medicine' },
  { date: '2026-11-17', merchant: 'H-E-B', category: 'groceries', amount: 118.55, note: 'Weekly shop + Thanksgiving prep' },
  { date: '2026-11-19', merchant: 'AMC Theatres', category: 'fun', amount: 46.0, note: 'Movie night — Leo & Sofia' },
  { date: '2026-11-22', merchant: 'Amazon', category: 'home', amount: 64.99, note: 'Replacement vacuum filter' },
];

// Twelve bills. Monthly total: $2,983.
export const BILLS = [
  { id: 'mortgage', name: 'Mortgage', payee: 'First Texas Bank', amount: 1950, due: 1, autopay: true, paid: true },
  { id: 'gym', name: 'Gym membership', payee: 'Gold’s Gym', amount: 54, due: 5, autopay: true, paid: true },
  { id: 'kids', name: 'Kids’ activities', payee: 'Swim & piano lessons', amount: 120, due: 6, autopay: false, paid: true },
  { id: 'electric', name: 'Electric', payee: 'Austin Energy', amount: 142, due: 8, autopay: true, paid: false },
  { id: 'streaming', name: 'Streaming', payee: 'Netflix + Disney+', amount: 38, due: 9, autopay: true, paid: false },
  { id: 'trash', name: 'Trash & recycling', payee: 'City of Austin', amount: 42, due: 10, autopay: true, paid: false },
  { id: 'water', name: 'Water', payee: 'Austin Water', amount: 68, due: 12, autopay: true, paid: false },
  { id: 'internet', name: 'Internet', payee: 'Spectrum', amount: 89, due: 15, autopay: true, paid: false },
  { id: 'phones', name: 'Phones', payee: 'T-Mobile', amount: 132, due: 18, autopay: true, paid: false },
  { id: 'car-insurance', name: 'Car insurance', payee: 'Geico', amount: 187, due: 21, autopay: false, paid: false },
  { id: 'home-insurance', name: 'Home insurance', payee: 'State Farm', amount: 96, due: 24, autopay: false, paid: false },
  { id: 'pet', name: 'Pet care', payee: 'Biscuit the dog — vet fund', amount: 65, due: 27, autopay: false, paid: false },
];

export const GOALS = [
  { id: 'emergency', name: 'Emergency fund', why: 'Six months of essentials, for peace of mind', saved: 9400, target: 12000, monthly: 400 },
  { id: 'vacation', name: 'Family vacation', why: 'A week at the Gulf Coast next spring', saved: 1850, target: 2400, monthly: 150 },
  { id: 'car', name: 'New car', why: 'Replace Daniel’s 2013 sedan before it gives up', saved: 5200, target: 8000, monthly: 300 },
  { id: 'college', name: 'College fund', why: 'Leo and Sofia, a little every month', saved: 3150, target: 5000, monthly: 250 },
];

// Six months of history. Saved = income − spending; rate = saved ÷ income.
// Jun 30.2% · Jul 28.8% · Aug 27.9% · Sep 29.6% · Oct 26.0% · Nov 24.7%.
export const HISTORY = [
  { key: 'jun', income: 7650, spending: 5340 },
  { key: 'jul', income: 7700, spending: 5480 },
  { key: 'aug', income: 7780, spending: 5610 },
  { key: 'sep', income: 7720, spending: 5432 },
  { key: 'oct', income: 7850, spending: 5812 },
  { key: 'nov', income: 7850, spending: 5912 },
];

// The household's actual November split, for the 50/30/20 comparison.
// Needs $5,083 (housing, groceries, transport, utilities, childcare, health,
// home & misc) · Wants $829 (dining, fun, clothing) · Savings $1,938.
export const SPLIT_503020 = {
  needs: 5083,
  wants: 829,
  savings: 1938,
  total: 7850,
};

export function categoryById(id) {
  return CATEGORIES.find((c) => c.id === id);
}

export function monthSpending(key) {
  const actuals = MONTHLY_ACTUALS[key];
  return CATEGORIES.reduce((sum, c) => sum + (actuals[c.id] || 0), 0);
}

export function monthBudgetTotal() {
  return CATEGORIES.reduce((sum, c) => sum + c.budget, 0);
}
