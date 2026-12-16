import React, { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  RotateCcw,
  ShieldAlert,
} from 'lucide-react';
import { useBudget } from '../../context/BudgetContext';

/**
 * Planned Spendable Budget Engine & Independent Threshold Controls Panel.
 * Shared across /dashboard/budget-savings and /dashboard/settings.
 */
export default function PlannedBudgetPanel({ compact = false }) {
  const {
    currencyMeta,
    formatMoney,
    selectedMonth,
    plannedConfig,
    budgetMetrics,
    triggeredAlerts,
    setMonthlySavingsGoal,
    setCustomSpendingWarning,
    setCustomSavingsFloor,
    resetBudgetAlertState,
  } = useBudget();

  const [resetNotice, setResetNotice] = useState(false);

  const handleResetAlerts = () => {
    resetBudgetAlertState();
    setResetNotice(true);
    setTimeout(() => setResetNotice(false), 2400);
  };

  return (
    <div className="space-y-5 rounded-2xl border border-blue-500/25 bg-[#080D17]/90 p-5">
      {/* Header & Reset Button */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold tracking-wider text-cyan-300 uppercase">
            Planned Spendable Budget Engine · {selectedMonth}
          </p>
          <h4 className="mt-0.5 text-base font-bold text-white">
            Spendable Guardrails &amp; Alert Thresholds
          </h4>
        </div>

        <button
          type="button"
          onClick={handleResetAlerts}
          className="inline-flex items-center gap-1.5 rounded-xl border border-blue-500/35 bg-[#0F1623] px-3.5 py-2 text-xs font-semibold text-cyan-300 transition hover:border-cyan-400/70 hover:bg-blue-500/10"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>Reset Budget / Alert State</span>
        </button>
      </div>

      {resetNotice && (
        <div
          role="status"
          className="flex items-center gap-2 rounded-xl border border-emerald-400/30 bg-emerald-500/10 px-3.5 py-2 text-xs text-emerald-300"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>Alert state reset for {selectedMonth}. Thresholds are armed again.</span>
        </div>
      )}

      {/* Negative Budget Prevention Warning Banner */}
      {budgetMetrics.exceedsIncome && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-amber-400/50 bg-amber-400/10 p-3.5 text-xs text-amber-200"
        >
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
          <span>{budgetMetrics.validationWarning}</span>
        </div>
      )}

      {/* Live 5-Card Side-by-Side Status Strip */}
      <div
        className={`grid gap-3 ${
          compact ? 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-5' : 'grid-cols-2 sm:grid-cols-5'
        }`}
      >
        <div className="rounded-xl border border-blue-500/20 bg-[#0F1623] p-3">
          <p className="text-[11px] text-slate-400">Total Income</p>
          <p className="mt-1 text-base font-extrabold text-white">
            {formatMoney(budgetMetrics.totalIncome)}
          </p>
        </div>

        <div className="rounded-xl border border-blue-500/20 bg-[#0F1623] p-3">
          <p className="text-[11px] text-slate-400">Savings Goal</p>
          <p className="mt-1 text-base font-extrabold text-cyan-300">
            {formatMoney(budgetMetrics.savingsGoal)}
          </p>
        </div>

        <div className="rounded-xl border border-cyan-400/30 bg-[#0F1623] p-3">
          <p className="text-[11px] text-slate-400">Planned Spendable</p>
          <p className="mt-1 text-base font-extrabold text-white">
            {formatMoney(budgetMetrics.plannedSpendableAmount)}
          </p>
        </div>

        <div className="rounded-xl border border-blue-500/20 bg-[#0F1623] p-3">
          <p className="text-[11px] text-slate-400">Total Expenses</p>
          <p className="mt-1 text-base font-extrabold text-rose-300">
            {formatMoney(budgetMetrics.totalExpenses)}
          </p>
        </div>

        <div className="rounded-xl border border-blue-500/20 bg-[#0F1623] p-3 col-span-2 sm:col-span-1">
          <p className="text-[11px] text-slate-400">Remaining Balance</p>
          <p
            className={`mt-1 text-base font-extrabold ${
              budgetMetrics.remainingBalance < budgetMetrics.minSavingsFloorThreshold
                ? 'text-amber-300'
                : 'text-emerald-300'
            }`}
          >
            {formatMoney(budgetMetrics.remainingBalance)}
          </p>
        </div>
      </div>

      {/* Independent Threshold Inputs */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div>
          <label
            htmlFor="planned-savings-goal"
            className="mb-1 block text-xs font-medium text-slate-300"
          >
            Monthly Savings Goal ({currencyMeta.symbol})
          </label>
          <input
            id="planned-savings-goal"
            type="number"
            min="0"
            step="500"
            value={plannedConfig.savingsGoal}
            onChange={(e) => setMonthlySavingsGoal(e.target.value)}
            className="w-full rounded-xl border border-slate-700/80 bg-[#0F1623] px-3 py-2 text-sm text-white focus:border-cyan-400 focus:outline-none"
          />
          <p className="mt-1 text-[11px] text-slate-400">
            Planned Spendable = Income − Goal
          </p>
        </div>

        <div>
          <div className="mb-1 flex items-center justify-between">
            <label
              htmlFor="spending-warning-threshold"
              className="text-xs font-medium text-slate-300"
            >
              Spending Warning ({currencyMeta.symbol})
            </label>
            {plannedConfig.customSpendingWarning !== null && (
              <button
                type="button"
                onClick={() => setCustomSpendingWarning(null)}
                className="text-[10px] font-semibold text-cyan-300 hover:underline"
              >
                Use Auto
              </button>
            )}
          </div>
          <input
            id="spending-warning-threshold"
            type="number"
            min="0"
            step="500"
            value={
              plannedConfig.customSpendingWarning !== null
                ? plannedConfig.customSpendingWarning
                : budgetMetrics.plannedSpendableAmount
            }
            onChange={(e) => setCustomSpendingWarning(e.target.value)}
            className="w-full rounded-xl border border-slate-700/80 bg-[#0F1623] px-3 py-2 text-sm text-white focus:border-cyan-400 focus:outline-none"
          />
          <p className="mt-1 text-[11px] text-slate-400">
            {plannedConfig.customSpendingWarning === null
              ? 'Synced to Planned Spendable'
              : 'Custom spending threshold active'}
          </p>
        </div>

        <div>
          <div className="mb-1 flex items-center justify-between">
            <label
              htmlFor="savings-floor-threshold"
              className="text-xs font-medium text-slate-300"
            >
              Min Savings-Floor ({currencyMeta.symbol})
            </label>
            {plannedConfig.customSavingsFloor !== null && (
              <button
                type="button"
                onClick={() => setCustomSavingsFloor(null)}
                className="text-[10px] font-semibold text-cyan-300 hover:underline"
              >
                Use Auto
              </button>
            )}
          </div>
          <input
            id="savings-floor-threshold"
            type="number"
            min="0"
            step="500"
            value={
              plannedConfig.customSavingsFloor !== null
                ? plannedConfig.customSavingsFloor
                : budgetMetrics.savingsGoal
            }
            onChange={(e) => setCustomSavingsFloor(e.target.value)}
            className="w-full rounded-xl border border-slate-700/80 bg-[#0F1623] px-3 py-2 text-sm text-white focus:border-cyan-400 focus:outline-none"
          />
          <p className="mt-1 text-[11px] text-slate-400">
            {plannedConfig.customSavingsFloor === null
              ? 'Synced to Savings Goal'
              : 'Custom savings floor active'}
          </p>
        </div>
      </div>

      {/* Deduplication Status Badges */}
      <div className="flex flex-wrap items-center gap-2.5 border-t border-slate-800/80 pt-3 text-[11px]">
        <span
          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-semibold ${
            triggeredAlerts.spendingWarning
              ? 'border-amber-400/40 bg-amber-400/10 text-amber-200'
              : 'border-cyan-400/30 bg-cyan-400/10 text-cyan-200'
          }`}
        >
          <AlertTriangle className="h-3 w-3" />
          Spending Warning:{' '}
          {triggeredAlerts.spendingWarning ? 'Fired (Deduplicated)' : 'Armed'}
        </span>

        <span
          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-semibold ${
            triggeredAlerts.savingsFloor
              ? 'border-rose-400/40 bg-rose-500/10 text-rose-200'
              : 'border-cyan-400/30 bg-cyan-400/10 text-cyan-200'
          }`}
        >
          <ShieldAlert className="h-3 w-3" />
          Savings-Floor Alert:{' '}
          {triggeredAlerts.savingsFloor ? 'Fired (Deduplicated)' : 'Armed'}
        </span>
      </div>
    </div>
  );
}
