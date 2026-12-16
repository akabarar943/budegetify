import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  CURRENCY_META,
  INITIAL_ACCOUNTS,
  INITIAL_CATEGORY_BUDGETS,
  INITIAL_MONTHLY_CASHFLOW,
  INITIAL_NOTIFICATIONS,
  INITIAL_SAVINGS_GOALS,
  INITIAL_TRANSACTIONS,
  MONTH_OPTIONS,
  SPENDING_CATEGORIES,
  formatCurrency,
} from '../data/dashboardData';
import { getToken, storeSession } from '../services/authService';
import { CATEGORY_RULES_STORAGE_KEY } from '../utils/autoCategorizer';
import {
  computeBudgetMetrics,
  evaluateThresholdAlerts,
  getPeriodKeyFromMonth,
} from '../utils/budgetEngine';

const BudgetContext = createContext(null);

const PLANNED_BUDGET_STORAGE_KEY = 'budgetify_planned_budget_v1';
const TRIGGERED_ALERTS_STORAGE_KEY = 'budgetify_triggered_alerts_v1';
const NOTIFICATIONS_STORAGE_KEY = 'budgetify_notifications_v1';

function safeLoadStorage(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
}

function safeSaveStorage(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors
  }
}

export function BudgetProvider({ initialUser, onLogout, children }) {
  const [user, setUser] = useState(
    initialUser || {
      fullName: 'Investor',
      email: 'member@budgetify.app',
      primaryCurrency: 'INR',
    }
  );

  const [currency, setCurrency] = useState(
    initialUser?.primaryCurrency && CURRENCY_META[initialUser.primaryCurrency]
      ? initialUser.primaryCurrency
      : 'INR'
  );

  const [selectedMonth, setSelectedMonth] = useState(MONTH_OPTIONS[0]);
  const periodKey = getPeriodKeyFromMonth(selectedMonth);

  const [accounts, setAccounts] = useState(INITIAL_ACCOUNTS);
  const [transactions, setTransactions] = useState(INITIAL_TRANSACTIONS);
  const [categoryBudgets, setCategoryBudgets] = useState(INITIAL_CATEGORY_BUDGETS);
  const [savingsGoals, setSavingsGoals] = useState(INITIAL_SAVINGS_GOALS);
  const [goalLockVaults, setGoalLockVaults] = useState([
    {
      id: 'vault-1',
      name: 'Home Downpayment Lock',
      targetAmount: 500000,
      savedAmount: 285000,
      lockDate: 'Locked until Dec 2027',
    },
    {
      id: 'vault-2',
      name: 'Tax Shield Vault',
      targetAmount: 150000,
      savedAmount: 112500,
      lockDate: 'Locked until Mar 2027',
    },
    {
      id: 'vault-3',
      name: 'Retirement Index Lock',
      targetAmount: 1000000,
      savedAmount: 410000,
      lockDate: 'Locked until 2032',
    },
  ]);

  const [vaultOverflowMap, setVaultOverflowMap] = useState({
    'Food & Dining': true,
    Transport: true,
    Shopping: true,
    Education: false,
    'Bills & Utilities': false,
    Entertainment: false,
    Health: false,
    Other: false,
  });

  // Planned Spendable Budget & Threshold Configuration
  const [plannedConfig, setPlannedConfig] = useState(() =>
    safeLoadStorage(PLANNED_BUDGET_STORAGE_KEY, {
      savingsGoal: 25000,
      customSpendingWarning: null,
      customSavingsFloor: null,
    })
  );

  // Per-period deduplicated alert flags
  const [triggeredAlertsByPeriod, setTriggeredAlertsByPeriod] = useState(() =>
    safeLoadStorage(TRIGGERED_ALERTS_STORAGE_KEY, {})
  );

  const [notifications, setNotifications] = useState(() =>
    safeLoadStorage(NOTIFICATIONS_STORAGE_KEY, INITIAL_NOTIFICATIONS)
  );
  const [activeToasts, setActiveToasts] = useState([]);

  const [personalRules, setPersonalRules] = useState(() =>
    safeLoadStorage(CATEGORY_RULES_STORAGE_KEY, [])
  );

  const [notificationPrefs, setNotificationPrefs] = useState({
    budgetWarnings: true,
    billReminders: true,
    warningThresholdPct: 80,
  });

  // Gate flag so threshold alerts only evaluate on user transactions / threshold edits
  const shouldEvaluateAlertRef = useRef(false);

  const currencyMeta = CURRENCY_META[currency] || CURRENCY_META.INR;

  const formatMoney = useCallback(
    (amount) => formatCurrency(amount, currency),
    [currency]
  );

  // Persist notifications, config, and alert flags cleanly
  useEffect(() => {
    safeSaveStorage(NOTIFICATIONS_STORAGE_KEY, notifications);
  }, [notifications]);

  useEffect(() => {
    safeSaveStorage(PLANNED_BUDGET_STORAGE_KEY, plannedConfig);
  }, [plannedConfig]);

  useEffect(() => {
    safeSaveStorage(TRIGGERED_ALERTS_STORAGE_KEY, triggeredAlertsByPeriod);
  }, [triggeredAlertsByPeriod]);

  // Core Budget Metrics for the active period
  const budgetMetrics = useMemo(
    () =>
      computeBudgetMetrics({
        transactions,
        periodKey,
        savingsGoal: plannedConfig.savingsGoal,
        customSpendingWarning: plannedConfig.customSpendingWarning,
        customSavingsFloor: plannedConfig.customSavingsFloor,
      }),
    [transactions, periodKey, plannedConfig]
  );

  const activePeriodTriggeredAlerts = useMemo(
    () =>
      triggeredAlertsByPeriod[periodKey] || {
        spendingWarning: false,
        savingsFloor: false,
      },
    [triggeredAlertsByPeriod, periodKey]
  );

  // Evaluate Dual Thresholds & Deduplicate per Period
  useEffect(() => {
    if (!shouldEvaluateAlertRef.current) return;
    shouldEvaluateAlertRef.current = false;

    const hasActivity =
      budgetMetrics.totalIncome > 0 || budgetMetrics.totalExpenses > 0;
    if (!hasActivity) return;

    const { nextFlags, alert } = evaluateThresholdAlerts({
      totalExpenses: budgetMetrics.totalExpenses,
      remainingBalance: budgetMetrics.remainingBalance,
      spendingWarningThreshold: budgetMetrics.spendingWarningThreshold,
      minSavingsFloorThreshold: budgetMetrics.minSavingsFloorThreshold,
      triggeredAlerts: activePeriodTriggeredAlerts,
      periodKey,
      budgetWarningsEnabled: notificationPrefs.budgetWarnings,
      formatMoney,
    });

    if (!alert) return;

    setTriggeredAlertsByPeriod((prev) => ({
      ...prev,
      [periodKey]: nextFlags,
    }));

    setNotifications((prev) => [alert, ...prev]);
    setActiveToasts((prev) => [alert, ...prev].slice(0, 3));

    if (
      typeof window !== 'undefined' &&
      'Notification' in window &&
      window.Notification.permission === 'granted'
    ) {
      try {
        new window.Notification(`Budgetify · ${alert.alertType}`, {
          body: alert.message,
        });
      } catch {
        // Ignore browser notification errors in restricted contexts
      }
    }
  }, [
    budgetMetrics,
    activePeriodTriggeredAlerts,
    periodKey,
    notificationPrefs.budgetWarnings,
    formatMoney,
  ]);

  const dismissToast = useCallback((toastId) => {
    setActiveToasts((prev) => prev.filter((t) => t.id !== toastId));
  }, []);

  // Budget configuration setters
  const setMonthlySavingsGoal = useCallback((value) => {
    const clean = Math.max(0, Math.round(Number(value) || 0));
    shouldEvaluateAlertRef.current = true;
    setPlannedConfig((prev) => ({ ...prev, savingsGoal: clean }));
  }, []);

  const setCustomSpendingWarning = useCallback((value) => {
    shouldEvaluateAlertRef.current = true;
    setPlannedConfig((prev) => ({
      ...prev,
      customSpendingWarning:
        value === null || value === ''
          ? null
          : Math.max(0, Math.round(Number(value) || 0)),
    }));
  }, []);

  const setCustomSavingsFloor = useCallback((value) => {
    shouldEvaluateAlertRef.current = true;
    setPlannedConfig((prev) => ({
      ...prev,
      customSavingsFloor:
        value === null || value === ''
          ? null
          : Math.max(0, Math.round(Number(value) || 0)),
    }));
  }, []);

  const resetBudgetAlertState = useCallback(() => {
    shouldEvaluateAlertRef.current = false;
    setTriggeredAlertsByPeriod((prev) => ({
      ...prev,
      [periodKey]: { spendingWarning: false, savingsFloor: false },
    }));
    setActiveToasts([]);
  }, [periodKey]);

  // Compute current spent per spending category in active period
  const categorySpentMap = useMemo(() => {
    const map = SPENDING_CATEGORIES.reduce((acc, c) => {
      acc[c.name] = 0;
      return acc;
    }, {});

    for (const tx of budgetMetrics.periodTransactions) {
      if (tx.type !== 'spending') continue;
      map[tx.category] = (map[tx.category] || 0) + tx.amount;
    }
    return map;
  }, [budgetMetrics.periodTransactions]);

  // Add transaction + update account + schedule threshold evaluation
  const addTransaction = useCallback((entry) => {
    const normalized = {
      ...entry,
      id: entry.id || `tx-${Date.now()}`,
      amount: Math.max(1, Math.round(Number(entry.amount) || 0)),
    };

    shouldEvaluateAlertRef.current = true;
    setTransactions((prev) => [normalized, ...prev]);

    setAccounts((prev) =>
      prev.map((acc) => {
        if (acc.id !== normalized.accountId) return acc;
        if (normalized.type === 'income' || normalized.type === 'investment') {
          return { ...acc, balance: acc.balance + normalized.amount };
        }
        return { ...acc, balance: Math.max(0, acc.balance - normalized.amount) };
      })
    );
  }, []);

  // Delete transaction + reverse account delta
  const deleteTransaction = useCallback(
    (txId) => {
      const target = transactions.find((t) => t.id === txId);
      if (!target) return;

      setTransactions((prev) => prev.filter((t) => t.id !== txId));

      setAccounts((prev) =>
        prev.map((acc) => {
          if (acc.id !== target.accountId) return acc;
          if (target.type === 'income' || target.type === 'investment') {
            return { ...acc, balance: Math.max(0, acc.balance - target.amount) };
          }
          return { ...acc, balance: acc.balance + target.amount };
        })
      );
    },
    [transactions]
  );

  // Edit transaction + apply net deltas cleanly
  const updateTransaction = useCallback(
    (txId, updatedFields) => {
      const existing = transactions.find((t) => t.id === txId);
      if (!existing) return;

      const nextTx = {
        ...existing,
        ...updatedFields,
        amount: Math.max(
          1,
          Math.round(Number(updatedFields.amount) || existing.amount)
        ),
      };

      shouldEvaluateAlertRef.current = true;
      setTransactions((prev) => prev.map((t) => (t.id === txId ? nextTx : t)));

      setAccounts((prev) =>
        prev.map((acc) => {
          let balance = acc.balance;
          if (acc.id === existing.accountId) {
            if (existing.type === 'income' || existing.type === 'investment') {
              balance -= existing.amount;
            } else {
              balance += existing.amount;
            }
          }
          if (acc.id === nextTx.accountId) {
            if (nextTx.type === 'income' || nextTx.type === 'investment') {
              balance += nextTx.amount;
            } else {
              balance -= nextTx.amount;
            }
          }
          return { ...acc, balance: Math.max(0, balance) };
        })
      );
    },
    [transactions]
  );

  // Update monthly category budget limit
  const updateCategoryBudget = useCallback((category, newLimit) => {
    const limit = Math.max(500, Math.round(Number(newLimit) || 0));
    setCategoryBudgets((prev) => ({ ...prev, [category]: limit }));
  }, []);

  // Create custom savings goal
  const createSavingsGoal = useCallback(
    ({ name, targetAmount, initialAmount, deadline }) => {
      const newGoal = {
        id: `goal-${Date.now()}`,
        name: name.trim(),
        targetAmount: Math.max(1000, Math.round(Number(targetAmount) || 10000)),
        savedAmount: Math.max(0, Math.round(Number(initialAmount) || 0)),
        deadline: deadline?.trim() || 'Dec 2027',
      };
      setSavingsGoals((prev) => [newGoal, ...prev]);
    },
    []
  );

  const updateSavingsGoalTarget = useCallback((goalId, newTarget) => {
    const target = Math.max(1000, Math.round(Number(newTarget) || 0));
    setSavingsGoals((prev) =>
      prev.map((g) => (g.id === goalId ? { ...g, targetAmount: target } : g))
    );
  }, []);

  const contributeToLockedVault = useCallback(
    (vaultId, amount, sourceAccountId = 'savings') => {
      const addAmt = Math.max(1, Math.round(Number(amount) || 0));
      const vault = goalLockVaults.find((v) => v.id === vaultId);
      if (!vault) return;

      const nextSaved = vault.savedAmount + addAmt;
      setGoalLockVaults((prev) =>
        prev.map((v) =>
          v.id === vaultId ? { ...v, savedAmount: v.savedAmount + addAmt } : v
        )
      );

      if (sourceAccountId) {
        setAccounts((prev) =>
          prev.map((acc) =>
            acc.id === sourceAccountId
              ? { ...acc, balance: Math.max(0, acc.balance - addAmt) }
              : acc
          )
        );
      }

      if (nextSaved >= vault.targetAmount) {
        setNotifications((prev) => [
          {
            id: `notif-${Date.now()}`,
            category: 'Savings Milestones',
            title: `${vault.name} Milestone Unlocked!`,
            message: `You reached ${formatCurrency(
              vault.targetAmount,
              currency
            )} in ${vault.name}.`,
            timestamp: new Date().toLocaleString('en-IN'),
            read: false,
          },
          ...prev,
        ]);
      }
    },
    [goalLockVaults, currency]
  );

  const toggleVaultOverflow = useCallback((category) => {
    setVaultOverflowMap((prev) => ({
      ...prev,
      [category]: !prev[category],
    }));
  }, []);

  const contributeToGoal = useCallback(
    (goalId, amount, sourceAccountId = 'savings') => {
      const addAmt = Math.max(1, Math.round(Number(amount) || 0));
      const goal = savingsGoals.find((g) => g.id === goalId);
      if (!goal) return;

      const nextSaved = goal.savedAmount + addAmt;

      setSavingsGoals((prev) =>
        prev.map((g) =>
          g.id === goalId ? { ...g, savedAmount: g.savedAmount + addAmt } : g
        )
      );

      if (sourceAccountId) {
        setAccounts((prev) =>
          prev.map((acc) =>
            acc.id === sourceAccountId
              ? { ...acc, balance: Math.max(0, acc.balance - addAmt) }
              : acc
          )
        );
      }

      if (nextSaved >= goal.targetAmount) {
        setNotifications((prev) => [
          {
            id: `notif-${Date.now()}`,
            category: 'Savings Milestones',
            title: `${goal.name} Goal Reached!`,
            message: `Congratulations — you reached ${formatCurrency(
              goal.targetAmount,
              currency
            )} in your ${goal.name} vault.`,
            timestamp: new Date().toLocaleString('en-IN'),
            read: false,
          },
          ...prev,
        ]);
      }
    },
    [savingsGoals, currency]
  );

  // Personal auto-categorisation rules
  const savePersonalRule = useCallback(({ keyword, category, type = 'spending' }) => {
    const cleanKeyword = String(keyword || '').trim().toLowerCase();
    if (!cleanKeyword || !category) return;

    setPersonalRules((prev) => {
      const filtered = prev.filter(
        (r) => r.keyword.toLowerCase() !== cleanKeyword
      );
      const next = [
        {
          id: `rule-${Date.now()}`,
          keyword: cleanKeyword,
          category,
          type,
          createdAt: new Date().toISOString(),
        },
        ...filtered,
      ];
      safeSaveStorage(CATEGORY_RULES_STORAGE_KEY, next);
      return next;
    });
  }, []);

  const deletePersonalRule = useCallback((ruleId) => {
    setPersonalRules((prev) => {
      const next = prev.filter((r) => r.id !== ruleId);
      safeSaveStorage(CATEGORY_RULES_STORAGE_KEY, next);
      return next;
    });
  }, []);

  // Notification actions
  const markNotificationRead = useCallback((id) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }, []);

  const dismissNotification = useCallback((id) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  }, []);

  // Settings actions
  const updateProfile = useCallback(
    ({ fullName, email }) => {
      const nextUser = {
        ...user,
        fullName: fullName.trim() || user.fullName,
        email: email.trim().toLowerCase() || user.email,
      };
      setUser(nextUser);
      const token = getToken();
      if (token) {
        storeSession({ token, user: nextUser }, true);
      }
    },
    [user]
  );

  const updateCurrency = useCallback(
    (nextCurrency) => {
      if (!CURRENCY_META[nextCurrency]) return;
      setCurrency(nextCurrency);
      const nextUser = { ...user, primaryCurrency: nextCurrency };
      setUser(nextUser);
      const token = getToken();
      if (token) {
        storeSession({ token, user: nextUser }, true);
      }
    },
    [user]
  );

  const addAccount = useCallback(({ name, subtitle, kind = 'bank', balance = 0 }) => {
    const acc = {
      id: `acc-${Date.now()}`,
      name: name.trim(),
      subtitle: subtitle.trim() || 'Linked Account',
      kind,
      tag: kind === 'investment' ? 'Portfolio' : 'Active',
      balance: Math.max(0, Math.round(Number(balance) || 0)),
    };
    setAccounts((prev) => [...prev, acc]);
  }, []);

  const removeAccount = useCallback((accountId) => {
    setAccounts((prev) => {
      if (prev.length <= 1) return prev;
      return prev.filter((a) => a.id !== accountId);
    });
  }, []);

  // Derived Totals
  const totals = useMemo(() => {
    const totalBankBalance = accounts
      .filter((a) => a.kind === 'bank')
      .reduce((sum, a) => sum + a.balance, 0);

    const totalInvestmentsBalance = accounts
      .filter((a) => a.kind === 'investment')
      .reduce((sum, a) => sum + a.balance, 0);

    const totalSavingsVaults =
      savingsGoals.reduce((sum, g) => sum + g.savedAmount, 0) +
      goalLockVaults.reduce((sum, v) => sum + v.savedAmount, 0);

    const totalIncome = budgetMetrics.totalIncome;
    const totalSpendings = budgetMetrics.totalExpenses;

    const totalMonthlyBudget =
      budgetMetrics.plannedSpendableAmount > 0 || budgetMetrics.exceedsIncome
        ? budgetMetrics.plannedSpendableAmount
        : Object.values(categoryBudgets).reduce((sum, val) => sum + val, 0);

    const budgetUsedPercent =
      totalMonthlyBudget > 0
        ? Math.min(100, Math.round((totalSpendings / totalMonthlyBudget) * 100))
        : totalSpendings > 0
        ? 100
        : 0;

    const savingsRate =
      totalIncome > 0
        ? Math.max(
            0,
            Math.round(((totalIncome - totalSpendings) / totalIncome) * 100)
          )
        : 0;

    const budgetScore = Math.max(0, 100 - budgetUsedPercent);
    const healthScore = Math.min(
      99,
      Math.max(40, Math.round(savingsRate * 0.65 + budgetScore * 0.6))
    );

    const dailySpendVelocity = totalSpendings / 15;
    const projectedTotalSpend = Math.round(dailySpendVelocity * 31);
    const projectedMonthEndSavings = totalIncome - projectedTotalSpend;

    const activeShortMonth = selectedMonth.split(' ')[0]?.slice(0, 3) || 'Dec';
    const monthlyCashflow = INITIAL_MONTHLY_CASHFLOW.map((item) =>
      item.month === activeShortMonth
        ? { ...item, income: totalIncome, spendings: totalSpendings }
        : item
    );

    const unreadCount = notifications.filter((n) => !n.read).length;

    return {
      totalBankBalance,
      totalInvestmentsBalance,
      totalSavingsVaults,
      totalIncome,
      totalSpendings,
      totalMonthlyBudget,
      budgetUsedPercent,
      savingsRate,
      healthScore,
      projectedTotalSpend,
      projectedMonthEndSavings,
      monthlyCashflow,
      unreadCount,
    };
  }, [
    accounts,
    savingsGoals,
    goalLockVaults,
    budgetMetrics,
    categoryBudgets,
    selectedMonth,
    notifications,
  ]);

  const value = {
    user,
    currency,
    currencyMeta,
    formatMoney,
    selectedMonth,
    setSelectedMonth,
    periodKey,
    accounts,
    transactions,
    periodTransactions: budgetMetrics.periodTransactions,
    categoryBudgets,
    categorySpentMap,
    savingsGoals,
    goalLockVaults,
    vaultOverflowMap,
    plannedConfig,
    budgetMetrics,
    triggeredAlerts: activePeriodTriggeredAlerts,
    activeToasts,
    dismissToast,
    setMonthlySavingsGoal,
    setCustomSpendingWarning,
    setCustomSavingsFloor,
    resetBudgetAlertState,
    notifications,
    personalRules,
    notificationPrefs,
    setNotificationPrefs,
    savePersonalRule,
    deletePersonalRule,
    addTransaction,
    updateTransaction,
    deleteTransaction,
    updateCategoryBudget,
    createSavingsGoal,
    updateSavingsGoalTarget,
    contributeToGoal,
    contributeToLockedVault,
    toggleVaultOverflow,
    markNotificationRead,
    markAllNotificationsRead,
    dismissNotification,
    updateProfile,
    updateCurrency,
    addAccount,
    removeAccount,
    onLogout,
    ...totals,
  };

  return (
    <BudgetContext.Provider value={value}>{children}</BudgetContext.Provider>
  );
}

export function useBudget() {
  const ctx = useContext(BudgetContext);
  if (!ctx) {
    throw new Error('useBudget must be used inside a BudgetProvider');
  }
  return ctx;
}
