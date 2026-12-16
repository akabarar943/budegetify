import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowUpRight,
  Briefcase,
  CheckCircle2,
  Landmark,
  Pencil,
  Plus,
  Search,
  Trash2,
  TrendingUp,
  X,
} from 'lucide-react';
import { useBudget } from '../../context/BudgetContext';
import { ENTRY_CATEGORIES } from '../../data/dashboardData';

const INCOME_SOURCES = [
  { name: 'Salary', color: '#22D3EE', glow: 'rgba(34,211,238,0.65)' },
  { name: 'Freelance', color: '#3B82F6', glow: 'rgba(59,130,246,0.65)' },
  { name: 'Dividends/Returns', color: '#34D399', glow: 'rgba(52,211,153,0.65)' },
  { name: 'Other', color: '#818CF8', glow: 'rgba(129,140,248,0.65)' },
];

const PRIOR_MONTH_INCOME = 59960;

/**
 * Dedicated Income Page (/dashboard/income)
 */
export default function IncomePage() {
  const {
    currencyMeta,
    formatMoney,
    periodKey,
    accounts,
    periodTransactions: transactions,
    totalIncome,
    addTransaction,
    updateTransaction,
    deleteTransaction,
  } = useBudget();

  const bankAccounts = useMemo(
    () => accounts.filter((a) => a.kind === 'bank'),
    [accounts]
  );

  // Quick "+ Log Income" Inline Form State
  const [editingId, setEditingId] = useState(null);
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState(ENTRY_CATEGORIES.income[0]);
  const [accountId, setAccountId] = useState(
    bankAccounts[0]?.id || accounts[0]?.id || 'savings'
  );
  const [date, setDate] = useState(`${periodKey}-15`);
  const [notes, setNotes] = useState('');
  const [formError, setFormError] = useState('');
  const [feedback, setFeedback] = useState('');

  useEffect(() => {
    if (!editingId) {
      setDate(`${periodKey}-15`);
    }
  }, [periodKey, editingId]);

  // Search & Hover State
  const [searchQuery, setSearchQuery] = useState('');
  const [hoveredSource, setHoveredSource] = useState(null);

  const accountNameMap = useMemo(
    () => new Map(accounts.map((a) => [a.id, a.name])),
    [accounts]
  );

  const incomeTransactions = useMemo(
    () => transactions.filter((t) => t.type === 'income'),
    [transactions]
  );

  const { salaryTotal, sideTotal, salaryPct, momGrowthPct, sourceBreakdown } =
    useMemo(() => {
      const sums = INCOME_SOURCES.reduce((acc, s) => {
        acc[s.name] = 0;
        return acc;
      }, {});

      for (const tx of incomeTransactions) {
        const key = Object.prototype.hasOwnProperty.call(sums, tx.category)
          ? tx.category
          : 'Other';
        sums[key] += tx.amount;
      }

      const salary = sums['Salary'] || 0;
      const side = Math.max(0, totalIncome - salary);
      const sPct = totalIncome > 0 ? Math.round((salary / totalIncome) * 100) : 0;
      const mom =
        PRIOR_MONTH_INCOME > 0
          ? (((totalIncome - PRIOR_MONTH_INCOME) / PRIOR_MONTH_INCOME) * 100).toFixed(
              1
            )
          : '0.0';

      const radius = 58;
      const circumference = 2 * Math.PI * radius;
      let cumulative = 0;

      const breakdown = INCOME_SOURCES.map((src) => {
        const value = sums[src.name] || 0;
        const pct = totalIncome > 0 ? (value / totalIncome) * 100 : 0;
        const dashLength = totalIncome > 0 ? (value / totalIncome) * circumference : 0;
        const offset = -cumulative;
        cumulative += dashLength;

        return {
          ...src,
          value,
          pct,
          dashLength,
          offset,
          circumference,
        };
      });

      return {
        salaryTotal: salary,
        sideTotal: side,
        salaryPct: sPct,
        momGrowthPct: mom,
        sourceBreakdown: breakdown,
      };
    }, [incomeTransactions, totalIncome]);

  const filteredIncome = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return incomeTransactions;
    return incomeTransactions.filter(
      (tx) =>
        tx.title.toLowerCase().includes(q) ||
        tx.category.toLowerCase().includes(q) ||
        (tx.notes || '').toLowerCase().includes(q)
    );
  }, [incomeTransactions, searchQuery]);

  const activeSourceSegment =
    sourceBreakdown.find((s) => s.name === hoveredSource) || null;

  const resetForm = () => {
    setEditingId(null);
    setTitle('');
    setAmount('');
    setCategory(ENTRY_CATEGORIES.income[0]);
    setAccountId(bankAccounts[0]?.id || accounts[0]?.id || 'savings');
    setDate('2026-12-15');
    setNotes('');
    setFormError('');
  };

  const handleStartEdit = (tx) => {
    setEditingId(tx.id);
    setTitle(tx.title);
    setAmount(String(tx.amount));
    setCategory(
      ENTRY_CATEGORIES.income.includes(tx.category) ? tx.category : 'Other'
    );
    setAccountId(tx.accountId);
    setDate(tx.date);
    setNotes(tx.notes || '');
    setFormError('');
    setFeedback('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setFormError('');
    setFeedback('');

    const num = Number(amount);
    if (title.trim().length < 2) {
      setFormError('Please enter an income title (at least 2 characters).');
      return;
    }
    if (!Number.isFinite(num) || num <= 0) {
      setFormError(
        `Please enter a valid amount greater than ${currencyMeta.symbol}0.`
      );
      return;
    }

    const payload = {
      title: title.trim(),
      type: 'income',
      category,
      accountId,
      amount: Math.round(num),
      date: date || '2026-12-15',
      notes: notes.trim(),
    };

    if (editingId) {
      updateTransaction(editingId, payload);
      setFeedback('Income entry updated and synced with Overview.');
      resetForm();
    } else {
      addTransaction(payload);
      setFeedback('Income logged! Overview and bank balance updated.');
      setTitle('');
      setAmount('');
      setNotes('');
    }
  };

  const isPositiveGrowth = Number(momGrowthPct) >= 0;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-extrabold tracking-tight text-white">
          Income Streams
        </h2>
        <p className="mt-1 text-sm text-slate-400">
          Track monthly inflows, salary vs. side-income splits, and source
          distribution in real time.
        </p>
      </div>

      {/* Top KPI Strip (3 Cards) */}
      <section className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="rounded-2xl border border-blue-500/25 bg-[#0F1623] p-5 transition hover:border-cyan-400/50">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold tracking-wider text-slate-400 uppercase">
              Total Monthly Income
            </span>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-cyan-400/30 bg-cyan-400/10 text-cyan-300">
              <TrendingUp className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-3 text-2xl font-extrabold tracking-tight text-white">
            +{formatMoney(totalIncome)}
          </p>
          <p className="mt-1.5 text-xs text-slate-400">
            Across {incomeTransactions.length} credited inflows this month
          </p>
        </div>

        <div className="rounded-2xl border border-blue-500/25 bg-[#0F1623] p-5 transition hover:border-blue-400/50">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold tracking-wider text-slate-400 uppercase">
              Salary vs. Side / Freelance
            </span>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-blue-400/30 bg-blue-500/10 text-blue-300">
              <Briefcase className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-3 flex items-baseline justify-between gap-2">
            <span className="text-lg font-extrabold text-white">
              {formatMoney(salaryTotal)}
            </span>
            <span className="text-xs font-semibold text-cyan-300">
              +{formatMoney(sideTotal)} side
            </span>
          </div>
          <div className="mt-2.5 flex h-2 w-full overflow-hidden rounded-full bg-slate-800">
            <div
              className="h-full bg-gradient-to-r from-cyan-300 to-blue-500 transition-all duration-500"
              style={{ width: `${salaryPct}%` }}
            />
          </div>
          <div className="mt-1.5 flex justify-between text-[11px] text-slate-400">
            <span>Salary {salaryPct}%</span>
            <span>Side / Other {100 - salaryPct}%</span>
          </div>
        </div>

        <div className="rounded-2xl border border-blue-500/25 bg-[#0F1623] p-5 transition hover:border-cyan-400/50">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold tracking-wider text-slate-400 uppercase">
              Month-over-Month Growth
            </span>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-cyan-400/30 bg-cyan-400/10 text-cyan-300">
              <ArrowUpRight className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-3 bg-gradient-to-r from-blue-400 via-cyan-300 to-blue-500 bg-clip-text text-3xl font-extrabold tracking-tight text-transparent drop-shadow-[0_0_12px_rgba(34,211,238,0.45)]">
            {isPositiveGrowth ? `+${momGrowthPct}%` : `${momGrowthPct}%`}
          </p>
          <p className="mt-1.5 text-xs text-slate-400">
            Compared to {formatMoney(PRIOR_MONTH_INCOME)} in November
          </p>
        </div>
      </section>

      {/* Visual Chart + Quick "+ Log Income" Inline Form */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1.15fr_1fr]">
        {/* Income Sources Breakdown Visual Chart */}
        <section className="flex flex-col justify-between rounded-2xl border border-blue-500/25 bg-[#0F1623] p-6 shadow-[0_0_30px_-15px_rgba(59,130,246,0.3)]">
          <div>
            <p className="text-xs font-semibold tracking-wider text-cyan-300 uppercase">
              Distribution
            </p>
            <h3 className="mt-1 text-lg font-bold text-white">
              Monthly Income Sources Breakdown
            </h3>
          </div>

          <div className="my-6 grid items-center gap-6 sm:grid-cols-[180px_1fr]">
            {/* Ring Chart */}
            <div className="relative mx-auto flex h-40 w-40 items-center justify-center">
              <svg
                viewBox="0 0 150 150"
                className="h-full w-full -rotate-90 overflow-visible"
              >
                <circle
                  cx="75"
                  cy="75"
                  r="58"
                  fill="none"
                  stroke="#1E293B"
                  strokeWidth="14"
                />
                {sourceBreakdown.map((seg) => {
                  if (seg.value <= 0) return null;
                  const active = hoveredSource === seg.name;
                  return (
                    <circle
                      key={seg.name}
                      cx="75"
                      cy="75"
                      r="58"
                      fill="none"
                      stroke={seg.color}
                      strokeWidth={active ? 17 : 14}
                      strokeDasharray={`${Math.max(seg.dashLength - 3, 2)} ${seg.circumference}`}
                      strokeDashoffset={seg.offset}
                      strokeLinecap="round"
                      onMouseEnter={() => setHoveredSource(seg.name)}
                      onMouseLeave={() => setHoveredSource(null)}
                      style={{
                        filter: `drop-shadow(0 0 ${active ? '10px' : '5px'} ${seg.glow})`,
                      }}
                      className="cursor-pointer transition-all duration-200"
                    />
                  );
                })}
              </svg>
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="text-[11px] font-medium text-slate-400">
                  {activeSourceSegment ? activeSourceSegment.name : 'Total Inflow'}
                </span>
                <span className="mt-0.5 text-base font-extrabold text-white">
                  {formatMoney(
                    activeSourceSegment ? activeSourceSegment.value : totalIncome
                  )}
                </span>
              </div>
            </div>

            {/* Horizontal Source Bars */}
            <div className="space-y-3">
              {sourceBreakdown.map((src) => (
                <div
                  key={src.name}
                  onMouseEnter={() => setHoveredSource(src.name)}
                  onMouseLeave={() => setHoveredSource(null)}
                  className={`rounded-xl border p-3 transition ${
                    hoveredSource === src.name
                      ? 'border-cyan-400/50 bg-[#080D17]'
                      : 'border-blue-500/15 bg-[#080D17]/80'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="flex items-center gap-2 font-semibold text-white">
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{
                          backgroundColor: src.color,
                          boxShadow: `0 0 8px ${src.glow}`,
                        }}
                      />
                      {src.name}
                    </span>
                    <span className="font-bold text-cyan-300">
                      {formatMoney(src.value)}{' '}
                      <span className="font-normal text-slate-400">
                        ({Math.round(src.pct)}%)
                      </span>
                    </span>
                  </div>
                  <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${Math.round(src.pct)}%`,
                        backgroundColor: src.color,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Quick "+ Log Income" Inline Form */}
        <section className="rounded-2xl border border-blue-500/25 bg-[#0F1623] p-6 shadow-[0_0_30px_-15px_rgba(59,130,246,0.3)]">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold tracking-wider text-cyan-300 uppercase">
                Quick Action
              </p>
              <h3 className="mt-1 text-lg font-bold text-white">
                {editingId ? 'Edit Income Entry' : '+ Log Income'}
              </h3>
            </div>
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-700 px-2.5 py-1 text-xs text-slate-300 hover:bg-slate-800"
              >
                <X className="h-3.5 w-3.5" />
                Cancel
              </button>
            )}
          </div>

          {formError && (
            <div
              role="alert"
              className="mt-4 rounded-xl border border-rose-400/35 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-300"
            >
              {formError}
            </div>
          )}

          {feedback && (
            <div
              role="status"
              className="mt-4 flex items-center gap-2 rounded-xl border border-emerald-400/30 bg-emerald-500/10 px-3.5 py-2.5 text-xs text-emerald-300"
            >
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>{feedback}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
            <div>
              <label
                htmlFor="inc-title"
                className="mb-1 block text-xs font-medium text-slate-300"
              >
                Title / Source Description
              </label>
              <input
                id="inc-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Monthly Salary or Design Retainer"
                className="w-full rounded-xl border border-slate-700/80 bg-[#080D17] px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="inc-amount"
                  className="mb-1 block text-xs font-medium text-slate-300"
                >
                  Amount ({currencyMeta.symbol})
                </label>
                <input
                  id="inc-amount"
                  type="number"
                  min="1"
                  step="1"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="15000"
                  className="w-full rounded-xl border border-slate-700/80 bg-[#080D17] px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="inc-date"
                  className="mb-1 block text-xs font-medium text-slate-300"
                >
                  Date
                </label>
                <input
                  id="inc-date"
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full rounded-xl border border-slate-700/80 bg-[#080D17] px-3.5 py-2.5 text-sm text-white focus:border-cyan-400 focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="inc-source"
                  className="mb-1 block text-xs font-medium text-slate-300"
                >
                  Income Source
                </label>
                <select
                  id="inc-source"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full rounded-xl border border-slate-700/80 bg-[#080D17] px-3.5 py-2.5 text-sm text-white focus:border-cyan-400 focus:outline-none"
                >
                  {ENTRY_CATEGORIES.income.map((cat) => (
                    <option key={cat} value={cat} className="bg-slate-900">
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="inc-account"
                  className="mb-1 block text-xs font-medium text-slate-300"
                >
                  Credited Account
                </label>
                <select
                  id="inc-account"
                  value={accountId}
                  onChange={(e) => setAccountId(e.target.value)}
                  className="w-full rounded-xl border border-slate-700/80 bg-[#080D17] px-3.5 py-2.5 text-sm text-white focus:border-cyan-400 focus:outline-none"
                >
                  {accounts.map((acc) => (
                    <option key={acc.id} value={acc.id} className="bg-slate-900">
                      {acc.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label
                htmlFor="inc-notes"
                className="mb-1 block text-xs font-medium text-slate-300"
              >
                Notes (Optional)
              </label>
              <input
                id="inc-notes"
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Client invoice, bonus cycle, or payout ref"
                className="w-full rounded-xl border border-slate-700/80 bg-[#080D17] px-3.5 py-2 text-sm text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
              />
            </div>

            <button
              type="submit"
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-400 via-cyan-300 to-blue-600 px-4 py-2.5 text-sm font-bold text-slate-950 shadow-[0_0_20px_rgba(56,189,248,0.45)] transition hover:brightness-110"
            >
              <Plus className="h-4 w-4" />
              <span>{editingId ? 'Save Income Update' : '+ Log Income'}</span>
            </button>
          </form>
        </section>
      </div>

      {/* Filtered Income Ledger Table */}
      <section className="rounded-2xl border border-blue-500/25 bg-[#0F1623] p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-white">
              Income Ledger ({filteredIncome.length})
            </h3>
            <p className="text-xs text-slate-400">
              All inflows credited across your linked accounts
            </p>
          </div>

          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search income entries..."
              aria-label="Search income ledger"
              className="w-56 rounded-xl border border-slate-700/80 bg-[#080D17] py-1.5 pr-3 pl-8 text-xs text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
            />
          </div>
        </div>

        <div className="mt-5 overflow-x-auto">
          <table className="w-full min-w-[600px] text-left text-xs">
            <thead>
              <tr className="border-b border-slate-800 text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
                <th className="pb-3 pr-4">Entry</th>
                <th className="pb-3 pr-4">Source Tag</th>
                <th className="pb-3 pr-4">Account Credited</th>
                <th className="pb-3 pr-4">Date</th>
                <th className="pb-3 pr-4 text-right">Amount</th>
                <th className="pb-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {filteredIncome.map((tx) => (
                <tr key={tx.id} className="transition hover:bg-blue-500/5">
                  <td className="py-3 pr-4">
                    <p className="font-semibold text-white">{tx.title}</p>
                    {tx.notes && (
                      <p className="mt-0.5 text-[11px] text-slate-400">
                        {tx.notes}
                      </p>
                    )}
                  </td>
                  <td className="py-3 pr-4">
                    <span className="rounded-full border border-cyan-400/30 bg-cyan-400/10 px-2.5 py-0.5 text-[11px] font-semibold text-cyan-300">
                      {tx.category}
                    </span>
                  </td>
                  <td className="py-3 pr-4">
                    <span className="inline-flex items-center gap-1.5 text-slate-300">
                      <Landmark className="h-3.5 w-3.5 text-blue-300" />
                      {accountNameMap.get(tx.accountId) || 'Primary Savings'}
                    </span>
                  </td>
                  <td className="py-3 pr-4 text-slate-400">{tx.date}</td>
                  <td className="py-3 pr-4 text-right font-bold text-emerald-300">
                    +{formatMoney(tx.amount)}
                  </td>
                  <td className="py-3 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleStartEdit(tx)}
                        className="rounded-lg border border-slate-700/80 p-1.5 text-slate-300 transition hover:border-cyan-400/50 hover:text-cyan-300"
                        aria-label={`Edit ${tx.title}`}
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteTransaction(tx.id)}
                        className="rounded-lg border border-slate-700/80 p-1.5 text-slate-300 transition hover:border-rose-400/50 hover:text-rose-300"
                        aria-label={`Delete ${tx.title}`}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredIncome.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-sm text-slate-400">
                    No income entries match your search.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
