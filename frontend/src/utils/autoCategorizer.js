/**
 * Intelligent Auto-Categorisation Engine for Budgetify
 * Matches user-saved Personal Rules first (high confidence), then built-in keyword rules
 * across the 8 standard expense categories, Income, and Investment categories.
 */

export const CATEGORY_RULES_STORAGE_KEY = 'budgetify_category_rules';

export const BUILTIN_CATEGORY_RULES = [
  // 8 Standard Expense Categories
  {
    category: 'Food & Dining',
    type: 'spending',
    keywords: [
      'swiggy',
      'zomato',
      'chai',
      'canteen',
      'coffee',
      'cafe',
      'starbucks',
      'lunch',
      'dinner',
      'breakfast',
      'restaurant',
      'biryani',
      'pizza',
      'burger',
      'blinkit',
      'zepto',
      'instamart',
      'grocery',
      'groceries',
      'bakery',
      'food',
      'meal',
    ],
  },
  {
    category: 'Transport',
    type: 'spending',
    keywords: [
      'uber',
      'ola',
      'rapido',
      'metro',
      'petrol',
      'diesel',
      'fuel',
      'cab',
      'taxi',
      'auto',
      'rickshaw',
      'train',
      'flight',
      'bus',
      'parking',
      'toll',
      'irctc',
      'indigo',
    ],
  },
  {
    category: 'Shopping',
    type: 'spending',
    keywords: [
      'amazon',
      'flipkart',
      'myntra',
      'ajio',
      'nykaa',
      'zara',
      'h&m',
      'uniqlo',
      'mall',
      'shoes',
      'clothes',
      'apparel',
      'electronics',
      'gadget',
      'shopping',
      'decathlon',
    ],
  },
  {
    category: 'Education',
    type: 'spending',
    keywords: [
      'college fees',
      'college',
      'tuition',
      'fees',
      'books',
      'book',
      'course',
      'courses',
      'udemy',
      'coursera',
      'edx',
      'exam',
      'school',
      'university',
      'coaching',
      'notebook',
      'stationery',
      'library',
      'certification',
      'bootcamp',
      'workshop',
    ],
  },
  {
    category: 'Bills & Utilities',
    type: 'spending',
    keywords: [
      'electricity',
      'water bill',
      'gas bill',
      'wifi',
      'broadband',
      'fiber',
      'airtel',
      'jio',
      'recharge',
      'rent',
      'maintenance',
      'dth',
      'utility',
      'utilities',
      'emi',
      'bill',
      'insurance',
    ],
  },
  {
    category: 'Entertainment',
    type: 'spending',
    keywords: [
      'movie',
      'movies',
      'cinema',
      'pvr',
      'inox',
      'bookmyshow',
      'game',
      'games',
      'gaming',
      'steam',
      'playstation',
      'xbox',
      'netflix',
      'spotify',
      'prime',
      'youtube',
      'hotstar',
      'disney',
      'subscription',
      'subscriptions',
      'concert',
      'bowling',
      'icloud',
      'chatgpt',
      'saas',
    ],
  },
  {
    category: 'Health',
    type: 'spending',
    keywords: [
      'hospital',
      'pharmacy',
      'medicine',
      'medicines',
      'doctor',
      'clinic',
      'dentist',
      'apollo',
      'pharmeasy',
      '1mg',
      'netmeds',
      'gym',
      'fitness',
      'cult',
      'yoga',
      'checkup',
      'lab',
      'diagnostic',
      'health',
      'therapy',
    ],
  },
  // Income categories
  {
    category: 'Salary',
    type: 'income',
    keywords: ['salary', 'stipend', 'payroll', 'paycheck', 'wages', 'ctc'],
  },
  {
    category: 'Freelance',
    type: 'income',
    keywords: [
      'freelance',
      'client',
      'retainer',
      'invoice',
      'consulting',
      'gig',
      'upwork',
      'fiverr',
      'payout',
    ],
  },
  {
    category: 'Dividends/Returns',
    type: 'income',
    keywords: ['dividend', 'interest', 'yield', 'returns', 'coupon'],
  },
  {
    category: 'Other',
    type: 'income',
    keywords: ['refund', 'cashback', 'gift', 'bonus', 'reimbursement'],
  },
  // Investment categories
  {
    category: 'Mutual Funds & SIPs',
    type: 'investment',
    keywords: [
      'sip',
      'mutual fund',
      'elss',
      'flexi cap',
      'groww',
      'zerodha',
      'coin',
      'kuvera',
    ],
  },
  {
    category: 'Index Funds',
    type: 'investment',
    keywords: ['index fund', 'nifty', 'sensex', 'sp500', 's&p'],
  },
  {
    category: 'Stocks',
    type: 'investment',
    keywords: ['stock', 'stocks', 'equity', 'shares', 'nse', 'bse', 'ipo'],
  },
  {
    category: 'Gold ETF',
    type: 'investment',
    keywords: ['gold', 'sgb', 'gold etf', 'sovereign gold'],
  },
];

const STOP_WORDS = new Set([
  'a',
  'an',
  'the',
  'for',
  'at',
  'on',
  'in',
  'to',
  'from',
  'with',
  'of',
  'by',
  'and',
  'or',
  'paid',
  'pay',
  'spent',
  'bought',
  'buy',
  'received',
  'got',
  'my',
  'rs',
  'inr',
  'via',
  'upi',
  'card',
  'cash',
  'order',
  'payment',
]);

/**
 * Extracts a clean representative keyword from a user's note for personal rule creation.
 */
export function extractMainKeyword(noteText = '') {
  const cleaned = String(noteText)
    .toLowerCase()
    .replace(/[^a-z0-9\s/-]/g, ' ')
    .trim();

  if (!cleaned) return '';

  const tokens = cleaned
    .split(/\s+/)
    .filter((t) => t.length >= 2 && !STOP_WORDS.has(t) && !/^\d+$/.test(t));

  if (tokens.length > 0) {
    return tokens.reduce(
      (best, curr) => (curr.length > best.length ? curr : best),
      tokens[0]
    );
  }

  const fallbackTokens = cleaned.split(/\s+/).filter((t) => t.length >= 2);
  return fallbackTokens[0] || cleaned.slice(0, 24);
}

function matchesKeyword(normalizedText, keyword) {
  const kw = String(keyword || '').trim().toLowerCase();
  if (!kw) return false;
  if (kw.includes(' ')) {
    return normalizedText.includes(kw);
  }
  const escaped = kw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const wordRegex = new RegExp(`(^|[^a-z0-9])${escaped}([^a-z0-9]|$)`, 'i');
  return wordRegex.test(normalizedText) || normalizedText.includes(kw);
}

/**
 * Predicts category and confidence ('high' | 'low') from a note string.
 * Priority:
 *   1. User's saved Personal Rules (always high confidence)
 *   2. Built-in keyword rules (high confidence)
 *   3. Fallback to 'Other' (or type default) with low confidence
 */
export function predictCategory(noteText, personalRules = [], activeType = null) {
  const raw = String(noteText || '');
  const normalized = raw.trim().toLowerCase();

  if (!normalized) {
    return null;
  }

  // 1. Priority: Personal Rules (exact keyword/phrase matches always high confidence)
  const sortedPersonal = [...personalRules].sort(
    (a, b) => (b.keyword?.length || 0) - (a.keyword?.length || 0)
  );

  for (const rule of sortedPersonal) {
    if (matchesKeyword(normalized, rule.keyword)) {
      return {
        category: rule.category,
        type: rule.type || activeType || 'spending',
        confidence: 'high',
        matchedKeyword: rule.keyword,
        source: 'personal',
      };
    }
  }

  // 2. Built-in keyword rules (prefer activeType match first, then global match)
  const prioritizedBuiltin = activeType
    ? [
        ...BUILTIN_CATEGORY_RULES.filter((r) => r.type === activeType),
        ...BUILTIN_CATEGORY_RULES.filter((r) => r.type !== activeType),
      ]
    : BUILTIN_CATEGORY_RULES;

  for (const ruleGroup of prioritizedBuiltin) {
    for (const kw of ruleGroup.keywords) {
      if (matchesKeyword(normalized, kw)) {
        return {
          category: ruleGroup.category,
          type: ruleGroup.type,
          confidence: 'high',
          matchedKeyword: kw,
          source: 'builtin',
        };
      }
    }
  }

  // 3. No clear keyword matched -> suggest 'Other' with low confidence
  const fallbackCategory =
    activeType === 'investment' ? 'Mutual Funds & SIPs' : 'Other';

  return {
    category: fallbackCategory,
    type: activeType || 'spending',
    confidence: 'low',
    matchedKeyword: extractMainKeyword(raw),
    source: 'fallback',
  };
}
