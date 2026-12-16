import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  CheckCircle2,
  Flame,
  Pencil,
  Plus,
  Receipt,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import {
  CustomCategoryInput,
  PredictionBadge,
  SaveRuleToggle,
} from '../../components/dashboard/AutoCategoryWidgets';
import { useBudget } from '../../context/BudgetContext';
import {
  ENTRY_CATEGORIES,
  SPENDING_CATEGORIES,
} from '../../data/dashboardData';
import {
  extractMainKeyword,
  predictCategory,
} from '../../utils/autoCategorizer';

/**
 * Dedicated Expenses Page (/dashboard/expenses)
 */
export default function ExpensesPage() {
  const {
    currencyMeta,
    formatMoney,
    periodKey,
    accounts,
    periodTransactions: transactions,
    personalRules,
    savePersonalRule,
    categoryBudgets,
    categorySpentMap,
    totalSpendings,
    totalMonthlyBudget,
    budgetUsedPercent,
    addTransaction,
    updateTransaction,
    deleteTransaction,
  } = useBudget();

  // Quick "+ Log Expense" Inline Form State
  const [editingId, setEditingId] = useState(null);
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState(ENTRY_CATEGORIES.spending[0]);
  const [customCategory, setCustomCategory] = useState('');
  const [customCategoryError, setCustomCategoryError] = useState('');
  const [accountId, setAccountId] = useState(
    accounts[1]?.id || accounts[0]?.id || 'upi'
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

  // Auto-Categorisation Interaction State
  const [hasManualCategory, setHasManualCategory] = useState(false);
  const [lowConfidenceConfirmed, setLowConfidenceConfirmed] = useState(false);
  const [saveRuleChecked, setSaveRuleChecked] = useState(false);
  const [ruleKeyword, setRuleKeyword] = useState('');

  // Table Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState('all');
  const [filterAccountId, setFilterAccountId] = useState('all');

  const accountNameMap = useMemo(
    () => new Map(accounts.map((a) => [a.id, a.name])),
    [accounts]
  );

  const expenseTransactions = useMemo(
    () => transactions.filter((t) => t.type === 'spending'),
    [transactions]
  );

  const filterCategoryOptions = useMemo(() => {
    const txCats = expenseTransactions.map((t) => t.category).filter(Boolean);
    return Array.from(new Set([...ENTRY_CATEGORIES.spending, ...txCats]));
  }, [expenseTransactions]);

  const { dailyAverage, highestCategory, categoryComparisons } = useMemo(() => {
    const dailyAvg = Math.round(totalSpendings / 15);
    const standardNames = new Set(SPENDING_CATEGORIES.map((c) => c.name));

    const standardRows = SPENDING_CATEGORIES.map((cat) => {
      const spent = categorySpentMap[cat.name] || 0;
      const limit = categoryBudgets[cat.name] || 5000;
      const pct = limit > 0 ? Math.round((spent / limit) * 100) : 0;
      return { ...cat, spent, limit, pct, isCustom: false };
    });

    // Include custom / legacy categories present in current spendings
    const customRows = Object.entries(categorySpentMap)
      .filter(([name, spent]) => !standardNames.has(name) && spent > 0)
      .map(([name, spent]) => {
        const limit = categoryBudgets['Other'] || 2000;
        const pct = limit > 0 ? Math.round((spent / limit) * 100) : 0;
        return {
          name,
          color: '#38BDF8',
          glow: 'rgba(56,189,248,0.55)',
          spent,
          limit,
          pct,
          isCustom: true,
        };
      });

    const rows = [...standardRows, ...customRows];
    const sorted = [...rows].sort((a, b) => b.spent - a.spent);
    return {
      dailyAverage: dailyAvg,
      highestCategory: sorted[0] || { name: 'Food & Dining', spent: 0 },
      categoryComparisons: rows,
    };
  }, [totalSpendings, categorySpentMap, categoryBudgets]);

  const prediction = useMemo(() => {
    if (!notes || !notes.trim()) return null;
    return predictCategory(notes, personalRules, 'spending');
  }, [notes, personalRules]);

  const effectiveCategory =
    category === 'Other' ? customCategory.trim() || 'Other' : category;

  const userCorrectedCategory = Boolean(
    prediction &&
      ((hasManualCategory && effectiveCategory !== prediction.category) ||
        (category === 'Other' &&
          customCategory.trim() &&
          customCategory.trim() !== prediction.category))
  );

  const highlightLowConfidenceSelect = Boolean(
    prediction && prediction.confidence === 'low' && !lowConfidenceConfirmed
  );

  const handleNoteChange = (nextNotes) => {
    setNotes(nextNotes);
    setLowConfidenceConfirmed(false);

    if (!nextNotes.trim()) {
      setHasManualCategory(false);
      setSaveRuleChecked(false);
      setRuleKeyword('');
      setCustomCategoryError('');
      return;
    }

    const pred = predictCategory(nextNotes, personalRules, 'spending');
    if (pred && !hasManualCategory) {
      if (ENTRY_CATEGORIES.spending.includes(pred.category)) {
        setCategory(pred.category);
        if (pred.category !== 'Other') setCustomCategory('');
      } else {
        setCategory('Other');
        setCustomCategory(pred.category);
      }
      setCustomCategoryError('');
    }

    setRuleKeyword(extractMainKeyword(nextNotes));
  };

  const handleCategorySelect = (nextCategory) => {
    setCategory(nextCategory);
    setHasManualCategory(true);
    setLowConfidenceConfirmed(true);
    setCustomCategoryError('');
    if (nextCategory !== 'Other') {
      setCustomCategory('');
    }
    if (prediction && nextCategory !== prediction.category) {
      setRuleKeyword((prev) => prev || extractMainKeyword(notes));
    } else {
      setSaveRuleChecked(false);
    }
  };

  const filteredExpenses = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return expenseTransactions.filter((tx) => {
      if (filterCategory !== 'all' && tx.category !== filterCategory) return false;
      if (filterAccountId !== 'all' && tx.accountId !== filterAccountId) {
        return false;
      }
      if (!q) return true;
      return (
        tx.title.toLowerCase().includes(q) ||
        tx.category.toLowerCase().includes(q) ||
        (tx.notes || '').toLowerCase().includes(q)
      );
    });
  }, [expenseTransactions, searchQuery, filterCategory, filterAccountId]);

  const resetForm = () => {
    setEditingId(null);
    setTitle('');
    setAmount('');
    setCategory(ENTRY_CATEGORIES.spending[0]);
    setCustomCategory('');
    setCustomCategoryError('');
    setAccountId(accounts[1]?.id || accounts[0]?.id || 'upi');
    setDate('2026-12-15');
    setNotes('');
    setFormError('');
    setHasManualCategory(false);
    setLowConfidenceConfirmed(false);
    setSaveRuleChecked(false);
    setRuleKeyword('');
  };

  const handleStartEdit = (tx) => {
    setEditingId(tx.id);
    setTitle(tx.title);
    setAmount(String(tx.amount));
    if (ENTRY_CATEGORIES.spending.includes(tx.category) && tx.category !== 'Other') {
      setCategory(tx.category);
      setCustomCategory('');
    } else {
      setCategory('Other');
      setCustomCategory(tx.category === 'Other' ? '' : tx.category);
    }
    setCustomCategoryError('');
    setAccountId(tx.accountId);
    setDate(tx.date);
    setNotes(tx.notes || '');
    setFormError('');
    setFeedback('');
    setHasManualCategory(true);
    setLowConfidenceConfirmed(true);
    setSaveRuleChecked(false);
    setRuleKeyword(extractMainKeyword(tx.notes || ''));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setFormError('');
    setCustomCategoryError('');
    setFeedback('');

    const num = Number(amount);
    if (title.trim().length < 2) {
      setFormError('Please enter an expense title (at least 2 characters).');
      return;
    }
    if (!Number.isFinite(num) || num <= 0) {
      setFormError(
        `Please enter a valid amount greater than ${currencyMeta.symbol}0.`
      );
      return;
    }
    if (category === 'Other' && !customCategory.trim()) {
      setCustomCategoryError(
        'Please write your custom category name when "Other" is selected.'
      );
      return;
    }

    const finalCategory =
      category === 'Other' ? customCategory.trim() : category;

    if (userCorrectedCategory && saveRuleChecked && ruleKeyword.trim()) {
      savePersonalRule({
        keyword: ruleKeyword,
        category: finalCategory,
        type: 'spending',
      });
    }

    const payload = {
      title: title.trim(),
      type: 'spending',
      category: finalCategory,
      accountId,
      amount: Math.round(num),
      date: date || '2026-12-15',
      notes,
    };

    if (editingId) {
      updateTransaction(editingId, payload);
      setFeedback('Expense updated and synced across Overview and Budgets.');
      resetForm();
    } else {
      addTransaction(payload);
      setFeedback('Expense logged! Overview and category budgets updated.');
      setTitle('');
      setAmount('');
      setNotes('');
      setCustomCategory('');
      setCustomCategoryError('');
      setHasManualCategory(false);
      setLowConfidenceConfirmed(false);
      setSaveRuleChecked(false);
      setRuleKeyword('');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-extrabold tracking-tight text-white">
          Expenses &amp; Spend Control
        </h2>
        <p className="mt-1 text-sm text-slate-400">
          Inspect category outflows against your Budget &amp; Savings limits and
          log daily expenses in real time.
        </p>
      </div>

      {/* Top KPI Strip (3 Cards) */}
      <section className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="rounded-2xl border border-blue-500/25 bg-[#0F1623] p-5 transition hover:border-blue-400/50">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold tracking-wider text-slate-400 uppercase">
              Total Monthly Expenses
            </span>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-blue-400/30 bg-blue-500/10 text-blue-300">
              <Receipt className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-3 text-2xl font-extrabold tracking-tight text-white">
            {formatMoney(totalSpendings)}
          </p>
          <p className="mt-1.5 text-xs text-slate-400">
            <strong className="text-cyan-300">{budgetUsedPercent}%</strong> of{' '}
            {formatMoney(totalMonthlyBudget)} monthly budget
          </p>
        </div>

        <div className="rounded-2xl border border-blue-500/25 bg-[#0F1623] p-5 transition hover:border-cyan-400/50">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold tracking-wider text-slate-400 uppercase">
              Daily Average Spend
            </span>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-cyan-400/30 bg-cyan-400/10 text-cyan-300">
              <Activity className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-3 text-2xl font-extrabold tracking-tight text-white">
            {formatMoney(dailyAverage)}
            <span className="text-sm font-semibold text-slate-400">/day</span>
          </p>
          <p className="mt-1.5 text-xs text-slate-400">
            Across {expenseTransactions.length} transactions in December
          </p>
        </div>

        <div className="rounded-2xl border border-blue-500/25 bg-[#0F1623] p-5 transition hover:border-amber-400/40">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold tracking-wider text-slate-400 uppercase">
              Highest Spending Category
            </span>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-amber-400/30 bg-amber-400/10 text-amber-300">
              <Flame className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
            <span className="rounded-full border border-cyan-400/35 bg-cyan-400/10 px-3 py-1 text-xs font-bold text-cyan-200">
              {highestCategory.name}
            </span>
            <span className="text-xl font-extrabold text-white">
              {formatMoney(highestCategory.spent)}
            </span>
          </div>
          <p className="mt-2 text-xs text-slate-400">
            {totalSpendings > 0
              ? `${Math.round(
                  (highestCategory.spent / totalSpendings) * 100
                )}% of total monthly spend`
              : 'No expenses logged yet'}
          </p>
        </div>
      </section>

      {/* Category-Wise Expenses Breakdown vs. Budget Limits + Quick "+ Log Expense" Form */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1.15fr_1fr]">
        <section className="rounded-2xl border border-blue-500/25 bg-[#0F1623] p-6 shadow-[0_0_30px_-15px_rgba(59,130,246,0.3)]">
          <div>
            <p className="text-xs font-semibold tracking-wider text-cyan-300 uppercase">
              Category vs. Budget Limit
            </p>
            <h3 className="mt-1 text-lg font-bold text-white">
              Expenses Breakdown
            </h3>
          </div>

          <div className="mt-5 space-y-3.5">
            {categoryComparisons.map((cat) => {
              const barWidth = Math.min(100, cat.pct);
              const isAlert = cat.pct >= 80;

              return (
                <div
                  key={cat.name}
                  className="rounded-xl border border-blue-500/15 bg-[#080D17] p-3.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="flex items-center gap-2 font-bold text-white">
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{
                          backgroundColor: cat.color,
                          boxShadow: `0 0 8px ${cat.glow}`,
                        }}
                      />
                      {cat.name}
                      {cat.isCustom && (
                        <span className="rounded-full border border-cyan-400/30 bg-cyan-400/10 px-2 py-0.5 text-[10px] font-semibold text-cyan-300">
                          Custom
                        </span>
                      )}
                    </span>

                    <div className="flex items-center gap-2">
                      <span className="font-bold text-white">
                        {formatMoney(cat.spent)}
                      </span>
                      <span className="text-slate-500">/</span>
                      <span className="text-slate-400">
                        {formatMoney(cat.limit)}
                      </span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                          isAlert
                            ? 'bg-amber-400/15 text-amber-300'
                            : 'bg-blue-500/15 text-cyan-300'
                        }`}
                      >
                        {cat.pct}%
                      </span>
                    </div>
                  </div>

                  <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-slate-800">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${barWidth}%`,
                        backgroundColor: isAlert ? '#F59E0B' : cat.color,
                        boxShadow: `0 0 10px ${cat.glow}`,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Quick "+ Log Expense" Inline Form */}
        <section className="h-fit rounded-2xl border border-blue-500/25 bg-[#0F1623] p-6 shadow-[0_0_30px_-15px_rgba(59,130,246,0.3)]">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold tracking-wider text-cyan-300 uppercase">
                Quick Action
              </p>
              <h3 className="mt-1 text-lg font-bold text-white">
                {editingId ? 'Edit Expense Entry' : '+ Log Expense'}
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
                htmlFor="exp-title"
                className="mb-1 block text-xs font-medium text-slate-300"
              >
                Expense Title
              </label>
              <input
                id="exp-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Uber Ride or Grocery Run"
                className="w-full rounded-xl border border-slate-700/80 bg-[#080D17] px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="exp-amount"
                  className="mb-1 block text-xs font-medium text-slate-300"
                >
                  Amount ({currencyMeta.symbol})
                </label>
                <input
                  id="exp-amount"
                  type="number"
                  min="1"
                  step="1"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="850"
                  className="w-full rounded-xl border border-slate-700/80 bg-[#080D17] px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="exp-date"
                  className="mb-1 block text-xs font-medium text-slate-300"
                >
                  Date
                </label>
                <input
                  id="exp-date"
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full rounded-xl border border-slate-700/80 bg-[#080D17] px-3.5 py-2.5 text-sm text-white focus:border-cyan-400 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="exp-notes"
                className="mb-1 block text-xs font-medium text-slate-300"
              >
                Note / Description (Auto-Categorises)
              </label>
              <input
                id="exp-notes"
                type="text"
                value={notes}
                onChange={(e) => handleNoteChange(e.target.value)}
                placeholder='Try "college books", "pharmacy", or "swiggy"...'
                className="w-full rounded-xl border border-slate-700/80 bg-[#080D17] px-3.5 py-2 text-sm text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
              />
              <PredictionBadge
                prediction={prediction}
                categoryConfirmed={lowConfidenceConfirmed}
                onConfirmLowConfidence={() => setLowConfidenceConfirmed(true)}
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="exp-category"
                  className="mb-1 block text-xs font-medium text-slate-300"
                >
                  Category
                </label>
                <select
                  id="exp-category"
                  value={category}
                  onChange={(e) => handleCategorySelect(e.target.value)}
                  className={`w-full rounded-xl border bg-[#080D17] px-3 py-2.5 text-sm text-white focus:outline-none ${
                    highlightLowConfidenceSelect
                      ? 'border-amber-400/80 ring-2 ring-amber-400/25 focus:border-amber-300'
                      : 'border-slate-700/80 focus:border-cyan-400'
                  }`}
                >
                  {ENTRY_CATEGORIES.spending.map((cat) => (
                    <option key={cat} value={cat} className="bg-slate-900">
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="exp-account"
                  className="mb-1 block text-xs font-medium text-slate-300"
                >
                  Payment Account
                </label>
                <select
                  id="exp-account"
                  value={accountId}
                  onChange={(e) => setAccountId(e.target.value)}
                  className="w-full rounded-xl border border-slate-700/80 bg-[#080D17] px-3 py-2.5 text-sm text-white focus:border-cyan-400 focus:outline-none"
                >
                  {accounts.map((acc) => (
                    <option key={acc.id} value={acc.id} className="bg-slate-900">
                      {acc.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <CustomCategoryInput
              visible={category === 'Other'}
              value={customCategory}
              onChange={(val) => {
                setCustomCategory(val);
                if (customCategoryError) setCustomCategoryError('');
                setLowConfidenceConfirmed(true);
              }}
              error={customCategoryError}
              inputId="exp-custom-category"
            />

            <SaveRuleToggle
              visible={userCorrectedCategory}
              checked={saveRuleChecked}
              onCheckedChange={setSaveRuleChecked}
              keyword={ruleKeyword}
              onKeywordChange={setRuleKeyword}
              selectedCategory={effectiveCategory}
            />

            <button
              type="submit"
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-400 via-cyan-300 to-blue-600 px-4 py-2.5 text-sm font-bold text-slate-950 shadow-[0_0_20px_rgba(56,189,248,0.45)] transition hover:brightness-110"
            >
              <Plus className="h-4 w-4" />
              <span>{editingId ? 'Save Expense Update' : '+ Log Expense'}</span>
            </button>
          </form>
        </section>
      </div>

      {/* Filtered Expenses Ledger Table */}
      <section className="rounded-2xl border border-blue-500/25 bg-[#0F1623] p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-white">
              Expenses Ledger ({filteredExpenses.length})
            </h3>
            <p className="text-xs text-slate-400">
              Filter by category or payment account and edit or delete entries
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search expenses..."
                aria-label="Search expenses ledger"
                className="w-44 rounded-xl border border-slate-700/80 bg-[#080D17] py-1.5 pr-3 pl-8 text-xs text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none sm:w-52"
              />
            </div>

            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              aria-label="Filter expenses by category"
              className="rounded-xl border border-slate-700/80 bg-[#080D17] px-3 py-1.5 text-xs text-white focus:border-cyan-400 focus:outline-none"
            >
              <option value="all" className="bg-slate-900">
                All Categories
              </option>
              {filterCategoryOptions.map((cat) => (
                <option key={cat} value={cat} className="bg-slate-900">
                  {cat}
                </option>
              ))}
            </select>

            <select
              value={filterAccountId}
              onChange={(e) => setFilterAccountId(e.target.value)}
              aria-label="Filter expenses by payment account"
              className="rounded-xl border border-slate-700/80 bg-[#080D17] px-3 py-1.5 text-xs text-white focus:border-cyan-400 focus:outline-none"
            >
              <option value="all" className="bg-slate-900">
                All Accounts
              </option>
              {accounts.map((acc) => (
                <option key={acc.id} value={acc.id} className="bg-slate-900">
                  {acc.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-5 overflow-x-auto">
          <table className="w-full min-w-[620px] text-left text-xs">
            <thead>
              <tr className="border-b border-slate-800 text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
                <th className="pb-3 pr-4">Expense</th>
                <th className="pb-3 pr-4">Category</th>
                <th className="pb-3 pr-4">Payment Account</th>
                <th className="pb-3 pr-4">Date</th>
                <th className="pb-3 pr-4 text-right">Amount</th>
                <th className="pb-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {filteredExpenses.map((tx) => (
                <tr key={tx.id} className="transition hover:bg-blue-500/5">
                  <td className="py-3 pr-4">
                    <p className="font-semibold text-white">{tx.title}</p>
                    {tx.notes && (
                      <p className="mt-0.5 whitespace-pre-wrap text-[11px] text-slate-400">
                        {tx.notes}
                      </p>
                    )}
                  </td>
                  <td className="py-3 pr-4">
                    <span className="rounded-full border border-blue-500/25 bg-slate-950/80 px-2.5 py-0.5 text-[11px] font-medium text-blue-200">
                      {tx.category}
                    </span>
                  </td>
                  <td className="py-3 pr-4 text-slate-300">
                    {accountNameMap.get(tx.accountId) || 'UPI Spending Wallet'}
                  </td>
                  <td className="py-3 pr-4 text-slate-400">{tx.date}</td>
                  <td className="py-3 pr-4 text-right font-bold text-rose-300">
                    -{formatMoney(tx.amount)}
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
              {filteredExpenses.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-sm text-slate-400">
                    No expense entries match your current filters.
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
