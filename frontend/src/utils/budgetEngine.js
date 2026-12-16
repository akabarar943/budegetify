/**
 * Planned Spendable Budget Engine & Deduplicated Dual-Alert Evaluator
 */

export const MONTH_TO_PERIOD_KEY = {
  'December 2026': '2026-12',
  'November 2026': '2026-11',
  'October 2026': '2026-10',
};

export function getPeriodKeyFromMonth(monthLabel) {
  return MONTH_TO_PERIOD_KEY[monthLabel] || '2026-12';
}

export function formatExactTimestamp(date = new Date()) {
  return date.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  });
}

/**
 * Computes core budget figures and negative-budget validation guard.
 * Formulas:
 *   Total Income = sum of valid income entries in active period
 *   Total Expenses = sum of valid spending entries in active period
 *   Planned Spendable Amount = max(0, Total Income - Savings Goal)
 *   Remaining Balance = Total Income - Total Expenses
 */
export function computeBudgetMetrics({
  transactions = [],
  periodKey = '2026-12',
  savingsGoal = 25000,
  customSpendingWarning = null,
  customSavingsFloor = null,
}) {
  const periodTransactions = transactions.filter((tx) =>
    String(tx.date || '').startsWith(periodKey)
  );

  const totalIncome = periodTransactions
    .filter((tx) => tx.type === 'income' && Number(tx.amount) > 0)
    .reduce((sum, tx) => sum + Number(tx.amount), 0);

  const totalExpenses = periodTransactions
    .filter((tx) => tx.type === 'spending' && Number(tx.amount) > 0)
    .reduce((sum, tx) => sum + Number(tx.amount), 0);

  const normalizedGoal = Math.max(0, Math.round(Number(savingsGoal) || 0));
  const rawPlannedSpendable = totalIncome - normalizedGoal;
  const exceedsIncome = normalizedGoal > totalIncome;
  const plannedSpendableAmount = Math.max(0, rawPlannedSpendable);
  const remainingBalance = totalIncome - totalExpenses;

  const spendingWarningThreshold =
    customSpendingWarning !== null && customSpendingWarning !== ''
      ? Math.max(0, Math.round(Number(customSpendingWarning) || 0))
      : plannedSpendableAmount;

  const minSavingsFloorThreshold =
    customSavingsFloor !== null && customSavingsFloor !== ''
      ? Math.max(0, Math.round(Number(customSavingsFloor) || 0))
      : normalizedGoal;

  return {
    periodKey,
    periodTransactions,
    totalIncome,
    totalExpenses,
    savingsGoal: normalizedGoal,
    rawPlannedSpendable,
    plannedSpendableAmount,
    exceedsIncome,
    validationWarning: exceedsIncome
      ? 'Savings goal exceeds total income for this period. Increase income or lower your savings target.'
      : null,
    remainingBalance,
    spendingWarningThreshold,
    minSavingsFloorThreshold,
  };
}

/**
 * Evaluates Spending Warning and Savings-Floor Alert triggers with strict per-period deduplication.
 * Coinciding breaches on the same evaluation emit a single combined alert.
 */
export function evaluateThresholdAlerts({
  totalExpenses,
  remainingBalance,
  spendingWarningThreshold,
  minSavingsFloorThreshold,
  triggeredAlerts = { spendingWarning: false, savingsFloor: false },
  periodKey = '2026-12',
  budgetWarningsEnabled = true,
  formatMoney = (val) => `₹${Math.round(val).toLocaleString('en-IN')}`,
  now = new Date(),
}) {
  if (!budgetWarningsEnabled) {
    return { nextFlags: triggeredAlerts, alert: null };
  }

  const spendingBreached =
    totalExpenses > 0 &&
    spendingWarningThreshold > 0 &&
    totalExpenses >= spendingWarningThreshold;

  const floorBreached =
    (totalExpenses > 0 || remainingBalance !== 0) &&
    minSavingsFloorThreshold > 0 &&
    remainingBalance < minSavingsFloorThreshold;

  const shouldFireSpending = spendingBreached && !triggeredAlerts.spendingWarning;
  const shouldFireFloor = floorBreached && !triggeredAlerts.savingsFloor;

  if (!shouldFireSpending && !shouldFireFloor) {
    return { nextFlags: triggeredAlerts, alert: null };
  }

  const nextFlags = {
    spendingWarning: triggeredAlerts.spendingWarning || shouldFireSpending,
    savingsFloor: triggeredAlerts.savingsFloor || shouldFireFloor,
  };

  const exactTimestamp = formatExactTimestamp(now);
  const reportPath = `/dashboard/expenses?period=${encodeURIComponent(periodKey)}`;

  let alertType = 'Spending Warning';
  let title = 'Spending Warning Threshold Reached';
  let thresholdText = `Spending Limit: ${formatMoney(spendingWarningThreshold)}`;
  let message = `Total expenses (${formatMoney(
    totalExpenses
  )}) reached your configured limit of ${formatMoney(spendingWarningThreshold)}.`;

  if (shouldFireSpending && shouldFireFloor) {
    alertType = 'Combined Budget & Floor Alert';
    title = 'Spending Warning & Savings-Floor Alert';
    thresholdText = `Spending Limit: ${formatMoney(
      spendingWarningThreshold
    )} · Savings Floor: ${formatMoney(minSavingsFloorThreshold)}`;
    message = `Expenses (${formatMoney(
      totalExpenses
    )}) crossed ${formatMoney(
      spendingWarningThreshold
    )} and remaining balance (${formatMoney(
      remainingBalance
    )}) dropped below your ${formatMoney(minSavingsFloorThreshold)} savings floor.`;
  } else if (shouldFireFloor) {
    alertType = 'Savings-Floor Alert';
    title = 'Minimum Savings-Floor Alert';
    thresholdText = `Savings Floor: ${formatMoney(minSavingsFloorThreshold)}`;
    message = `Remaining balance (${formatMoney(
      remainingBalance
    )}) fell below your minimum savings floor of ${formatMoney(
      minSavingsFloorThreshold
    )}.`;
  }

  const alert = {
    id: `alert-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    category: 'Budget Alerts',
    alertType,
    title,
    message,
    totalExpensesSnapshot: totalExpenses,
    remainingBalanceSnapshot: remainingBalance,
    thresholdText,
    spendingWarningThreshold,
    minSavingsFloorThreshold,
    periodKey,
    timestamp: exactTimestamp,
    reportPath,
    read: false,
  };

  return { nextFlags, alert };
}
