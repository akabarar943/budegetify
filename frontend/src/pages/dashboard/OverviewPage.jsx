import React from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowDownLeft,
  ArrowRight,
  ArrowUpRight,
  Car,
  CreditCard,
  Gem,
  Landmark,
  PiggyBank,
  Receipt,
  Repeat,
  ShoppingBag,
  TrendingUp,
  Utensils,
  Wallet,
  Zap,
} from 'lucide-react';
import CashflowBarChart from '../../components/dashboard/CashflowBarChart';
import SpendingsDonutChart from '../../components/dashboard/SpendingsDonutChart';
import { useBudget } from '../../context/BudgetContext';

function getTransactionIcon(category, type) {
  if (type === 'income') return ArrowDownLeft;
  if (type === 'investment') return Gem;
  switch (category) {
    case 'Food & Dining':
      return Utensils;
    case 'Transport':
      return Car;
    case 'Bills & Utilities':
      return Zap;
    case 'Shopping':
      return ShoppingBag;
    case 'Subscriptions':
      return Repeat;
    default:
      return CreditCard;
  }
}

/**
 * Page 1 — Overview (/dashboard)
 * Master command center pulling live totals from BudgetContext across all sub-pages.
 */
export default function OverviewPage() {
  const {
    currencyMeta,
    formatMoney,
    selectedMonth,
    accounts,
    periodTransactions,
    savingsGoals,
    monthlyCashflow,
    budgetMetrics,
    totalBankBalance,
    totalInvestmentsBalance,
    totalSavingsVaults,
    totalIncome,
    totalSpendings,
    totalMonthlyBudget,
    budgetUsedPercent,
  } = useBudget();

  const bankAccountCount = accounts.filter((a) => a.kind === 'bank').length;

  return (
    <div className="space-y-6">
      {/* Negative Budget Validation Warning Banner */}
      {budgetMetrics.exceedsIncome && (
        <div
          role="alert"
          className="flex items-center justify-between gap-3 rounded-2xl border border-amber-400/50 bg-amber-400/10 px-5 py-3.5 text-xs text-amber-200 sm:text-sm"
        >
          <span className="flex items-center gap-2.5">
            <AlertTriangle className="h-4 w-4 shrink-0 text-amber-300" />
            <span>{budgetMetrics.validationWarning}</span>
          </span>
          <Link
            to="/dashboard/budget-savings"
            className="shrink-0 font-bold text-cyan-300 hover:underline"
          >
            Adjust Goal →
          </Link>
        </div>
      )}

      {/* TOP ROW — 4 Core KPI Summary Cards */}
      <section
        aria-label="Core KPI summary"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        {/* KPI 1: Total Bank Balance */}
        <div className="rounded-2xl border border-blue-500/25 bg-[#0F1623] p-5 transition hover:border-blue-400/50 hover:shadow-[0_0_24px_rgba(59,130,246,0.2)]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold tracking-wider text-slate-400 uppercase">
              Total Bank Balance
            </span>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-blue-400/30 bg-blue-500/10 text-cyan-300">
              <Landmark className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-3 text-2xl font-extrabold tracking-tight text-white">
            {formatMoney(totalBankBalance)}
          </p>
          <p className="mt-1.5 text-xs font-medium text-blue-300">
            {bankAccountCount} {bankAccountCount === 1 ? 'Account' : 'Accounts'} Active
          </p>
        </div>

        {/* KPI 2: Monthly Income */}
        <div className="rounded-2xl border border-blue-500/25 bg-[#0F1623] p-5 transition hover:border-cyan-400/50 hover:shadow-[0_0_24px_rgba(34,211,238,0.2)]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold tracking-wider text-slate-400 uppercase">
              Monthly Income
            </span>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-cyan-400/30 bg-cyan-400/10 text-cyan-300">
              <TrendingUp className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-3 text-2xl font-extrabold tracking-tight text-white">
            +{formatMoney(totalIncome)}
          </p>
          <p className="mt-1.5 inline-flex items-center gap-1 text-xs font-semibold text-cyan-300">
            <ArrowUpRight className="h-3.5 w-3.5" />
            +8.4% vs last month
          </p>
        </div>

        {/* KPI 3: Monthly Spendings (synced with Budget & Savings limit) */}
        <div className="rounded-2xl border border-blue-500/25 bg-[#0F1623] p-5 transition hover:border-blue-400/50 hover:shadow-[0_0_24px_rgba(59,130,246,0.2)]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold tracking-wider text-slate-400 uppercase">
              Monthly Spendings
            </span>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-blue-400/30 bg-blue-500/10 text-blue-300">
              <Receipt className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-3 text-2xl font-extrabold tracking-tight text-white">
            {formatMoney(totalSpendings)}
          </p>
          <div className="mt-2 space-y-1.5">
            <div className="flex items-center justify-between text-[11px]">
              <span className="font-medium text-slate-400">
                {budgetUsedPercent}% of {formatMoney(totalMonthlyBudget)} spendable
              </span>
              <span className="font-semibold text-cyan-300">
                Left: {formatMoney(budgetMetrics.remainingBalance)}
              </span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  budgetUsedPercent >= 80
                    ? 'bg-gradient-to-r from-amber-400 to-rose-400 shadow-[0_0_10px_rgba(251,191,36,0.65)]'
                    : 'bg-gradient-to-r from-blue-400 via-cyan-300 to-blue-600 shadow-[0_0_10px_rgba(56,189,248,0.65)]'
                }`}
                style={{ width: `${budgetUsedPercent}%` }}
              />
            </div>
          </div>
        </div>

        {/* KPI 4: Investments / Savings Vault */}
        <div className="rounded-2xl border border-blue-500/25 bg-[#0F1623] p-5 transition hover:border-cyan-400/50 hover:shadow-[0_0_24px_rgba(34,211,238,0.2)]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold tracking-wider text-slate-400 uppercase">
              Investments &amp; Vaults
            </span>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-cyan-300/35 bg-gradient-to-br from-blue-500/20 to-cyan-400/15 text-cyan-200">
              <Gem className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-3 text-2xl font-extrabold tracking-tight text-white">
            {formatMoney(totalInvestmentsBalance + totalSavingsVaults)}
          </p>
          <p className="mt-1.5 text-xs font-semibold text-cyan-300">
            Portfolio {formatMoney(totalInvestmentsBalance)} · Vaults{' '}
            {formatMoney(totalSavingsVaults)}
          </p>
        </div>
      </section>

      {/* MIDDLE ROW — 65% Cash Flow Chart / 35% Accounts & Portfolio Panel */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-[1.85fr_1fr]">
        <CashflowBarChart
          data={monthlyCashflow}
          activeMonthLabel={selectedMonth}
          formatMoney={formatMoney}
          currencySymbol={currencyMeta.symbol}
        />

        <div className="flex flex-col justify-between rounded-2xl border border-blue-500/25 bg-[#0F1623] p-5 shadow-[0_0_30px_-15px_rgba(59,130,246,0.3)] sm:p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold tracking-wider text-cyan-300 uppercase">
                Connected Accounts
              </p>
              <h3 className="mt-1 text-lg font-bold text-white">
                Balances &amp; Portfolio
              </h3>
            </div>
            <Link
              to="/dashboard/settings"
              className="rounded-full border border-blue-500/25 bg-slate-950/70 px-2.5 py-1 text-[11px] font-semibold text-blue-200 transition hover:border-cyan-400/50 hover:text-cyan-300"
            >
              Manage
            </Link>
          </div>

          <div className="mt-5 space-y-3">
            {accounts.map((acc) => {
              const Icon =
                acc.kind === 'investment'
                  ? Gem
                  : acc.id === 'upi'
                  ? Wallet
                  : Landmark;
              return (
                <div
                  key={acc.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-blue-500/20 bg-[#080D17] p-4 transition hover:border-cyan-400/45"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-blue-400/30 bg-blue-500/10 text-cyan-300">
                      <Icon className="h-4 w-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-white">
                        {acc.name}
                      </p>
                      <p className="truncate text-xs text-slate-400">
                        {acc.subtitle}
                      </p>
                    </div>
                  </div>

                  <div className="text-right">
                    <p className="text-sm font-extrabold text-white">
                      {formatMoney(acc.balance)}
                    </p>
                    <span
                      className={`mt-1 inline-block rounded-full border px-2 py-0.5 text-[10px] font-semibold ${
                        acc.kind === 'investment'
                          ? 'border-cyan-400/35 bg-cyan-400/10 text-cyan-300'
                          : 'border-blue-500/25 bg-blue-500/10 text-blue-200'
                      }`}
                    >
                      {acc.tag}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-4 flex items-center justify-between border-t border-slate-800/80 pt-3 text-xs text-slate-400">
            <span>Combined Assets</span>
            <span className="font-bold text-cyan-300">
              {formatMoney(totalBankBalance + totalInvestmentsBalance)}
            </span>
          </div>
        </div>
      </section>

      {/* BOTTOM ROW — 3-Column Modular Bento Grid */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Left Card: Savings Goal Progress Preview */}
        <div className="flex h-full flex-col justify-between rounded-2xl border border-blue-500/25 bg-[#0F1623] p-5 shadow-[0_0_30px_-15px_rgba(59,130,246,0.3)]">
          <div>
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="text-xs font-semibold tracking-wider text-cyan-300 uppercase">
                  Vaults Preview
                </p>
                <h3 className="mt-1 text-base font-bold text-white">
                  Savings Goal Progress
                </h3>
              </div>
              <Link
                to="/dashboard/budget-savings"
                className="inline-flex items-center gap-1 rounded-lg border border-blue-500/30 bg-slate-950/70 px-2.5 py-1 text-[11px] font-semibold text-cyan-300 transition hover:border-cyan-400/60"
              >
                <span>Manage</span>
                <ArrowRight className="h-3 w-3" />
              </Link>
            </div>

            <div className="mt-4 space-y-3.5">
              {savingsGoals.slice(0, 3).map((goal) => {
                const pct = Math.min(
                  100,
                  Math.round((goal.savedAmount / goal.targetAmount) * 100)
                );
                return (
                  <div
                    key={goal.id}
                    className="rounded-xl border border-blue-500/15 bg-[#080D17] p-3.5"
                  >
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="inline-flex items-center gap-2 font-semibold text-white">
                        <PiggyBank className="h-3.5 w-3.5 text-cyan-300" />
                        {goal.name}
                      </span>
                      <span className="font-bold text-cyan-300">{pct}%</span>
                    </div>
                    <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-800">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-blue-400 via-cyan-300 to-blue-600 shadow-[0_0_10px_rgba(34,211,238,0.55)] transition-all duration-500"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <div className="mt-1.5 flex items-center justify-between text-[11px] text-slate-400">
                      <span>{formatMoney(goal.savedAmount)} saved</span>
                      <span>Goal: {formatMoney(goal.targetAmount)}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-4 flex items-center justify-between border-t border-slate-800/80 pt-3 text-xs text-slate-400">
            <span>Total Vault Reserve</span>
            <span className="font-bold text-white">
              {formatMoney(totalSavingsVaults)}
            </span>
          </div>
        </div>

        {/* Center Card: Spendings Breakdown Donut Chart */}
        <SpendingsDonutChart
          transactions={periodTransactions}
          formatMoney={formatMoney}
        />

        {/* Right Card: Recent Transactions Feed */}
        <div className="flex h-full flex-col rounded-2xl border border-blue-500/25 bg-[#0F1623] p-5 shadow-[0_0_30px_-15px_rgba(59,130,246,0.3)]">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold tracking-wider text-cyan-300 uppercase">
                Ledger Feed
              </p>
              <h3 className="mt-1 text-base font-bold text-white">
                Recent Transactions
              </h3>
            </div>
            <Link
              to="/dashboard/transactions"
              className="rounded-lg border border-blue-500/30 bg-slate-950/70 px-2.5 py-1 text-[11px] font-semibold text-cyan-300 transition hover:border-cyan-400/60"
            >
              + Add / View All
            </Link>
          </div>

          <div className="mt-4 max-h-[340px] flex-1 space-y-2.5 overflow-y-auto pr-1">
            {periodTransactions.slice(0, 7).map((tx) => {
              const Icon = getTransactionIcon(tx.category, tx.type);
              const isIncome = tx.type === 'income';
              const isInvestment = tx.type === 'investment';

              return (
                <div
                  key={tx.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-slate-800/90 bg-[#080D17]/85 px-3.5 py-2.5 transition hover:border-blue-500/35"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border ${
                        isIncome
                          ? 'border-emerald-400/30 bg-emerald-400/10 text-emerald-300'
                          : isInvestment
                          ? 'border-cyan-400/30 bg-cyan-400/10 text-cyan-300'
                          : 'border-blue-500/25 bg-blue-500/10 text-blue-300'
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-white sm:text-sm">
                        {tx.title}
                      </p>
                      <p className="truncate text-[11px] text-slate-400">
                        {tx.category} • {tx.date}
                      </p>
                    </div>
                  </div>

                  <span
                    className={`shrink-0 text-xs font-bold sm:text-sm ${
                      isIncome
                        ? 'text-emerald-300'
                        : isInvestment
                        ? 'text-cyan-300'
                        : 'text-rose-300'
                    }`}
                  >
                    {isIncome ? '+' : isInvestment ? '↗ ' : '-'}
                    {formatMoney(tx.amount)}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
