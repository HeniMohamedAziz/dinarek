// Helper utilities for Dinarek Budget Calculator

export const CURRENCIES = [
  { code: 'TND', symbol: 'DT', name: 'Tunisian Dinar', decimals: 3 },
  { code: 'USD', symbol: '$', name: 'US Dollar', decimals: 2 },
  { code: 'EUR', symbol: '€', name: 'Euro', decimals: 2 }
];

export const DEFAULT_CATEGORIES = [
  { id: 'food', name: 'Food & Groceries', icon: 'Utensils', color: '#ff9100', defaultLimit: 600, type: 'expense' },
  { id: 'housing', name: 'Rent & Housing', icon: 'Home', color: '#2979ff', defaultLimit: 800, type: 'expense' },
  { id: 'transport', name: 'Transport & Gas', icon: 'Car', color: '#00e5ff', defaultLimit: 250, type: 'expense' },
  { id: 'bills', name: 'Bills & Utilities', icon: 'Zap', color: '#ffd600', defaultLimit: 200, type: 'expense' },
  { id: 'entertainment', name: 'Entertainment & Fun', icon: 'Film', color: '#ff4081', defaultLimit: 200, type: 'expense' },
  { id: 'shopping', name: 'Shopping & Clothes', icon: 'ShoppingBag', color: '#d500f9', defaultLimit: 300, type: 'expense' },
  { id: 'health', name: 'Health & Pharmacy', icon: 'HeartPulse', color: '#ff1744', defaultLimit: 150, type: 'expense' },
  { id: 'education', name: 'Education & Courses', icon: 'GraduationCap', color: '#00b0ff', defaultLimit: 150, type: 'expense' },
  { id: 'savings', name: 'Invest & Savings', icon: 'PiggyBank', color: '#00e676', defaultLimit: 500, type: 'expense' },
  { id: 'other_expense', name: 'Other Expenses', icon: 'MoreHorizontal', color: '#9e9e9e', defaultLimit: 150, type: 'expense' },
  
  // Income categories
  { id: 'salary', name: 'Salary & Wages', icon: 'Briefcase', color: '#00e676', type: 'income' },
  { id: 'freelance', name: 'Freelance & Side Gig', icon: 'Laptop', color: '#00b0ff', type: 'income' },
  { id: 'investments', name: 'Investments & Dividends', icon: 'TrendingUp', color: '#ffd600', type: 'income' },
  { id: 'gifts', name: 'Gifts & Allowance', icon: 'Gift', color: '#ff4081', type: 'income' },
  { id: 'other_income', name: 'Other Income', icon: 'Coins', color: '#b388ff', type: 'income' },

  // Transfer category
  { id: 'transfer', name: 'Transfer Funds', icon: 'ArrowLeftRight', color: '#00b0ff', type: 'transfer' }
];

// Format amount with currency symbol and precision
export function formatCurrency(amount, currencyCode = 'TND') {
  const num = Number(amount) || 0;
  const curr = CURRENCIES.find(c => c.code === currencyCode) || CURRENCIES[0];
  
  const formatted = num.toLocaleString(undefined, {
    minimumFractionDigits: curr.decimals,
    maximumFractionDigits: curr.decimals
  });
  
  if (curr.code === 'TND') {
    return `${formatted} DT`;
  }
  return `${curr.symbol}${formatted}`;
}

// Format short date (e.g. 12 Sep, 2026)
export function formatDate(dateString) {
  if (!dateString) return '';
  const d = new Date(dateString);
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });
}

// Get current month string YYYY-MM
export function getCurrentMonthKey() {
  const d = new Date();
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  return `${year}-${month}`;
}

// Format Month Name (e.g. September 2026)
export function formatMonthName(monthKey) {
  if (!monthKey) return '';
  const [year, month] = monthKey.split('-');
  const d = new Date(year, parseInt(month) - 1, 1);
  return d.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
}

// Get Previous Month key (YYYY-MM)
export function getPrevMonthKey(monthKey) {
  if (!monthKey) return getCurrentMonthKey();
  const [year, month] = monthKey.split('-').map(Number);
  const d = new Date(year, month - 2, 1);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  return `${y}-${m}`;
}

// Get Next Month key (YYYY-MM)
export function getNextMonthKey(monthKey) {
  if (!monthKey) return getCurrentMonthKey();
  const [year, month] = monthKey.split('-').map(Number);
  const d = new Date(year, month, 1);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  return `${y}-${m}`;
}

// Payment Accounts / Wallets
export const PAYMENT_ACCOUNTS = [
  { id: 'cash', name: 'Cash Wallet', icon: 'Banknote', color: '#00e676', description: 'Pocket cash' },
  { id: 'bank', name: 'Bank Card', icon: 'CreditCard', color: '#00b0ff', description: 'BIAT, Attijari, BNA' },
  { id: 'd17', name: 'D17 / Flouci', icon: 'Smartphone', color: '#ffd600', description: 'Mobile wallets' },
  { id: 'savings', name: 'Savings / Coffre', icon: 'PiggyBank', color: '#ff4081', description: 'Emergency reserve' }
];

// Initial clean state with no mock data
export const INITIAL_TRANSACTIONS = [];

export const INITIAL_BUDGET_LIMITS = {
  food: 500,
  housing: 800,
  transport: 250,
  bills: 180,
  entertainment: 200,
  shopping: 300,
  health: 150,
  education: 150,
  savings: 500,
  other_expense: 150
};
