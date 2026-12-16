export const MONTH_OPTIONS = [
  'December 2026',
  'November 2026',
  'October 2026',
];

export const CURRENCY_META = {
  INR: { code: 'INR', symbol: '₹', locale: 'en-IN', label: 'INR (₹) — Indian Rupee' },
  USD: { code: 'USD', symbol: '$', locale: 'en-US', label: 'USD ($) — US Dollar' },
  EUR: { code: 'EUR', symbol: '€', locale: 'en-IE', label: 'EUR (€) — Euro' },
};

export function formatCurrency(amount, currencyCode = 'INR') {
  const meta = CURRENCY_META[currencyCode] || CURRENCY_META.INR;
  return `${meta.symbol}${Math.round(Number(amount) || 0).toLocaleString(meta.locale)}`;
}

export function formatINR(amount) {
  return formatCurrency(amount, 'INR');
}

export const INITIAL_ACCOUNTS = [
  {
    id: 'savings',
    name: 'Primary Savings Account',
    subtitle: 'HDFC •• 4821',
    kind: 'bank',
    tag: 'Savings',
    balance: 114300,
  },
  {
    id: 'upi',
    name: 'UPI Spending Wallet',
    subtitle: 'Instant UPI Lite',
    kind: 'bank',
    tag: 'Active',
    balance: 28200,
  },
  {
    id: 'investments',
    name: 'Mutual Funds & SIPs',
    subtitle: 'Nifty 50 & Flexi Cap',
    kind: 'investment',
    tag: '+14.2% ROI',
    balance: 85400,
  },
];

export const INITIAL_MONTHLY_CASHFLOW = [
  { month: 'Jan', fullMonth: 'January 2026', income: 54000, spendings: 27400 },
  { month: 'Feb', fullMonth: 'February 2026', income: 55200, spendings: 24900 },
  { month: 'Mar', fullMonth: 'March 2026', income: 58000, spendings: 29100 },
  { month: 'Apr', fullMonth: 'April 2026', income: 56500, spendings: 25600 },
  { month: 'May', fullMonth: 'May 2026', income: 60000, spendings: 28300 },
  { month: 'Jun', fullMonth: 'June 2026', income: 59400, spendings: 26800 },
  { month: 'Jul', fullMonth: 'July 2026', income: 61000, spendings: 27100 },
  { month: 'Aug', fullMonth: 'August 2026', income: 62500, spendings: 28900 },
  { month: 'Sep', fullMonth: 'September 2026', income: 59800, spendings: 25400 },
  { month: 'Oct', fullMonth: 'October 2026', income: 63200, spendings: 27600 },
  { month: 'Nov', fullMonth: 'November 2026', income: 59960, spendings: 26400 },
  { month: 'Dec', fullMonth: 'December 2026', income: 65000, spendings: 24800 },
];

export const SPENDING_CATEGORIES = [
  { name: 'Food & Dining', color: '#22D3EE', glow: 'rgba(34,211,238,0.65)' },
  { name: 'Transport', color: '#0EA5E9', glow: 'rgba(14,165,233,0.65)' },
  { name: 'Shopping', color: '#60A5FA', glow: 'rgba(96,165,250,0.65)' },
  { name: 'Education', color: '#38BDF8', glow: 'rgba(56,189,248,0.65)' },
  { name: 'Bills & Utilities', color: '#3B82F6', glow: 'rgba(59,130,246,0.65)' },
  { name: 'Entertainment', color: '#818CF8', glow: 'rgba(129,140,248,0.65)' },
  { name: 'Health', color: '#34D399', glow: 'rgba(52,211,153,0.65)' },
  { name: 'Other', color: '#64748B', glow: 'rgba(100,116,139,0.55)' },
];

export const INITIAL_CATEGORY_BUDGETS = {
  'Food & Dining': 10000,
  Transport: 5000,
  Shopping: 6000,
  Education: 4000,
  'Bills & Utilities': 7000,
  Entertainment: 3500,
  Health: 2500,
  Other: 2000,
};

export const PRIOR_MONTH_CATEGORY_SPENDS = {
  'Food & Dining': 6600,
  Transport: 4100,
  Shopping: 4200,
  Education: 2500,
  'Bills & Utilities': 6200,
  Entertainment: 2100,
  Health: 1800,
  Other: 1200,
};

export const ENTRY_CATEGORIES = {
  income: ['Salary', 'Freelance', 'Dividends/Returns', 'Other'],
  spending: SPENDING_CATEGORIES.map((c) => c.name),
  investment: ['Mutual Funds & SIPs', 'Index Funds', 'Stocks', 'Gold ETF'],
};

export const INITIAL_TRANSACTIONS = [
  {
    id: 'tx-1',
    title: 'Monthly Tech Salary',
    type: 'income',
    category: 'Salary',
    accountId: 'savings',
    amount: 55000,
    date: '2026-12-01',
    notes: 'Primary payroll deposit',
  },
  {
    id: 'tx-2',
    title: 'UI Design Retainer',
    type: 'income',
    category: 'Freelance',
    accountId: 'savings',
    amount: 10000,
    date: '2026-12-10',
    notes: 'December design sprint invoice',
  },
  {
    id: 'tx-3',
    title: 'Nifty 50 Index SIP',
    type: 'investment',
    category: 'Mutual Funds & SIPs',
    accountId: 'investments',
    amount: 8500,
    date: '2026-12-05',
    notes: 'Automated monthly index SIP',
  },
  {
    id: 'tx-4',
    title: 'Whole Foods & Dining',
    type: 'spending',
    category: 'Food & Dining',
    accountId: 'upi',
    amount: 7400,
    date: '2026-12-14',
    notes: 'Groceries & weekend dining',
  },
  {
    id: 'tx-5',
    title: 'Rent & Fiber Utilities',
    type: 'spending',
    category: 'Bills & Utilities',
    accountId: 'savings',
    amount: 6200,
    date: '2026-12-08',
    notes: 'Electricity, fiber internet & maintenance',
  },
  {
    id: 'tx-6',
    title: 'Winter Apparel & Gear',
    type: 'spending',
    category: 'Shopping',
    accountId: 'upi',
    amount: 5100,
    date: '2026-12-12',
    notes: 'Seasonal wardrobe essentials',
  },
  {
    id: 'tx-7',
    title: 'Metro & Airport Cabs',
    type: 'spending',
    category: 'Transport',
    accountId: 'upi',
    amount: 3700,
    date: '2026-12-13',
    notes: 'Commute & airport rides',
  },
  {
    id: 'tx-8',
    title: 'Cloud & Music Suite',
    type: 'spending',
    category: 'Subscriptions',
    accountId: 'upi',
    amount: 2400,
    date: '2026-12-11',
    notes: 'Monthly SaaS & streaming renewals',
  },
];

export const INITIAL_SAVINGS_GOALS = [
  {
    id: 'goal-1',
    name: 'Emergency Fund',
    targetAmount: 150000,
    savedAmount: 110000,
    deadline: 'Mar 2027',
  },
  {
    id: 'goal-2',
    name: 'Buying Vehicles',
    targetAmount: 90000,
    savedAmount: 42000,
    deadline: 'Aug 2027',
  },
  {
    id: 'goal-3',
    name: 'Tech Fund',
    targetAmount: 60000,
    savedAmount: 38500,
    deadline: 'May 2027',
  },
  {
    id: 'goal-4',
    name: 'International Trips',
    targetAmount: 150000,
    savedAmount: 35000,
    deadline: 'Nov 2027',
  },
];

export const INITIAL_NOTIFICATIONS = [
  {
    id: 'notif-1',
    category: 'SIP & Bill Reminders',
    title: 'Upcoming Nifty 50 SIP Auto-Debit',
    message: 'Your scheduled SIP of 8,500 will auto-debit on December 18.',
    timestamp: '2 hours ago',
    read: false,
  },
  {
    id: 'notif-2',
    category: 'SIP & Bill Reminders',
    title: 'Fiber & Electricity Bill Due Soon',
    message: 'Utility bill of 2,450 is scheduled for December 22.',
    timestamp: 'Yesterday',
    read: false,
  },
  {
    id: 'notif-3',
    category: 'Savings Milestones',
    title: 'Emergency Fund Crossed 73%',
    message: 'You are only 40,000 away from your 6-month runway safety net.',
    timestamp: '3 days ago',
    read: true,
  },
];

export const UPCOMING_CALENDAR_EVENTS = [
  {
    day: 18,
    title: 'SIP Auto-Debit · Nifty 50',
    amount: '8,500',
    type: 'investment',
  },
  {
    day: 22,
    title: 'Fiber & Electricity Bill',
    amount: '2,450',
    type: 'bill',
  },
  {
    day: 28,
    title: 'Emergency Vault Goal',
    amount: '10,000',
    type: 'milestone',
  },
  {
    day: 31,
    title: 'Monthly Salary Payday',
    amount: '+65,000',
    type: 'payday',
  },
];
