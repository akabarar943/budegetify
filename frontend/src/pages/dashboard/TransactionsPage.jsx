import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import {
  CustomCategoryInput,
  PersonalRulesDrawer,
  PredictionBadge,
  SaveRuleToggle,
} from '../../components/dashboard/AutoCategoryWidgets';
import { useBudget } from '../../context/BudgetContext';
import { ENTRY_CATEGORIES } from '../../data/dashboardData';
import {
  extractMainKeyword,
  predictCategory,
} from '../../utils/autoCategorizer';

const TYPES = [
  { id: 'spending', label: 'Spending' },
  { id: 'income', label: 'Income' },
  { id: 'investment', label: 'Investment' },
];

/**
 * Page 2 — Add Transactions (/dashboard/transactions)
 * Includes real-time auto-categorisation, "Other" custom category input,
 * low-confidence prompt, personal rule memory, and searchable history table.
 */
export default function TransactionsPage() {
  const {
    currencyMeta,
    formatMoney,
    periodKey,
    accounts,
    periodTransactions: transactions,
    personalRules,
    savePersonalRule,
    deletePersonalRule,
    addTransaction,
    updateTransaction,
    deleteTransaction,
  } = useBudget();

  // Form State
  const [editingId, setEditingId] = useState(null);
  const [type, setType] = useState('spending');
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
  const [filterType, setFilterType] = useState('all');
  const [filterCategory, setFilterCategory] = useState('all');

  const accountNameMap = useMemo(
    () => new Map(accounts.map((a) => [a.id, a.name])),
    [accounts]
  );

  const allCategories = useMemo(() => {
    const base = Object.values(ENTRY_CATEGORIES).flat();
    const txCats = transactions.map((t) => t.category).filter(Boolean);
    return Array.from(new Set([...base, ...txCats]));
  }, [transactions]);

  const prediction = useMemo(() => {
    if (!notes || !notes.trim()) return null;
    return predictCategory(notes, personalRules, type);
  }, [notes, personalRules, type]);

  const effectiveCategory =
    category === 'Other' ? customCategory.trim() || 'Other' : category;

  const userCorrectedCategory = Boolean(
    prediction &&
      ((hasManualCategory && effectiveCategory !== prediction.category) ||
        (category === 'Other' &&
          customCategory.trim() &&
          customCategory.trim() !== prediction.category))
  );

  const applyPredictedCategory = (pred, targetType) => {
    const validList = ENTRY_CATEGORIES[targetType] || ENTRY_CATEGORIES.spending;
    if (validList.includes(pred.category)) {
      setCategory(pred.category);
      if (pred.category !== 'Other') {
        setCustomCategory('');
      }
    } else {
      // Custom category saved in a Personal Rule
      setCategory('Other');
      setCustomCategory(pred.category);
    }
    setCustomCategoryError('');
  };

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

    const pred = predictCategory(nextNotes, personalRules, type);
    if (pred && !hasManualCategory) {
      const nextType =
        pred.confidence === 'high' && pred.type && pred.type !== type
          ? pred.type
          : type;
      if (nextType !== type) {
        setType(nextType);
      }
      applyPredictedCategory(pred, nextType);
    }

    setRuleKeyword(extractMainKeyword(nextNotes));
  };

  const handleTypeChange = (nextType) => {
    setType(nextType);
    setHasManualCategory(false);
    setSaveRuleChecked(false);
    setLowConfidenceConfirmed(false);
    setCustomCategory('');
    setCustomCategoryError('');

    const pred = notes.trim()
      ? predictCategory(notes, personalRules, nextType)
      : null;

    if (pred && ENTRY_CATEGORIES[nextType].includes(pred.category)) {
      setCategory(pred.category);
    } else if (pred && pred.source === 'personal' && pred.type === nextType) {
      setCategory('Other');
      setCustomCategory(pred.category);
    } else {
      setCategory(ENTRY_CATEGORIES[nextType][0]);
    }

    if (!editingId) {
      if (nextType === 'investment') {
        const inv = accounts.find((a) => a.kind === 'investment');
        if (inv) setAccountId(inv.id);
      } else if (nextType === 'income') {
        const bank = accounts.find((a) => a.kind === 'bank');
        if (bank) setAccountId(bank.id);
      }
    }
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

  const resetForm = () => {
    setEditingId(null);
    setType('spending');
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
    setType(tx.type);
    setTitle(tx.title);
    setAmount(String(tx.amount));
    const standardList = ENTRY_CATEGORIES[tx.type] || [];
    if (standardList.includes(tx.category) && tx.category !== 'Other') {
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
      setFormError('Please enter a title (at least 2 characters).');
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

    // Save personal rule if user corrected the category and opted to remember it
    if (userCorrectedCategory && saveRuleChecked && ruleKeyword.trim()) {
      savePersonalRule({
        keyword: ruleKeyword,
        category: finalCategory,
        type,
      });
    }

    // Preserve exact original note text without trimming or appending tags
    const payload = {
      title: title.trim(),
      type,
      category: finalCategory,
      accountId,
      amount: Math.round(num),
      date: date || '2026-12-15',
      notes,
    };

    if (editingId) {
      updateTransaction(editingId, payload);
      setFeedback('Transaction updated across Overview and Budget & Savings.');
      resetForm();
    } else {
      addTransaction(payload);
      setFeedback('Entry added and synced live to Overview and Budget & Savings.');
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

  const filteredTransactions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return transactions.filter((tx) => {
      if (filterType !== 'all' && tx.type !== filterType) return false;
      if (filterCategory !== 'all' && tx.category !== filterCategory) return false;
      if (!q) return true;
      return (
        tx.title.toLowerCase().includes(q) ||
        tx.category.toLowerCase().includes(q) ||
        (tx.notes || '').toLowerCase().includes(q)
      );
    });
  }, [transactions, searchQuery, filterType, filterCategory]);

  const highlightLowConfidenceSelect = Boolean(
    prediction && prediction.confidence === 'low' && !lowConfidenceConfirmed
  );

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-extrabold tracking-tight text-white">
          Add &amp; Manage Transactions
        </h2>
        <p className="mt-1 text-sm text-slate-400">
          Log inflows, spendings, or investments with real-time smart
          auto-categorisation and custom category support.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[420px_1fr]">
        {/* Left/Top: Transaction Entry Form */}
        <section className="h-fit rounded-2xl border border-blue-500/25 bg-[#0F1623] p-6 shadow-[0_0_30px_-15px_rgba(59,130,246,0.3)]">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-white">
              {editingId ? 'Edit Transaction' : 'New Transaction Entry'}
            </h3>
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

          {/* Type Switcher */}
          <div className="mt-4 grid grid-cols-3 gap-1.5 rounded-xl border border-blue-500/20 bg-[#080D17] p-1">
            {TYPES.map((t) => {
              const active = type === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => handleTypeChange(t.id)}
                  className={`rounded-lg py-2 text-xs font-bold transition ${
                    active
                      ? 'bg-gradient-to-r from-blue-400 via-cyan-300 to-blue-600 text-slate-950 shadow-[0_0_14px_rgba(56,189,248,0.45)]'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {t.label}
                </button>
              );
            })}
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

          <form onSubmit={handleSubmit} className="mt-4 space-y-4">
            <div>
              <label
                htmlFor="tx-title"
                className="mb-1.5 block text-xs font-medium text-slate-300"
              >
                Title
              </label>
              <input
                id="tx-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Specialty Coffee or Client Payout"
                className="w-full rounded-xl border border-slate-700/80 bg-[#080D17] px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="tx-amount"
                  className="mb-1.5 block text-xs font-medium text-slate-300"
                >
                  Amount ({currencyMeta.symbol})
                </label>
                <input
                  id="tx-amount"
                  type="number"
                  min="1"
                  step="1"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="2500"
                  className="w-full rounded-xl border border-slate-700/80 bg-[#080D17] px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="tx-date"
                  className="mb-1.5 block text-xs font-medium text-slate-300"
                >
                  Date
                </label>
                <input
                  id="tx-date"
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full rounded-xl border border-slate-700/80 bg-[#080D17] px-3.5 py-2.5 text-sm text-white focus:border-cyan-400 focus:outline-none"
                />
              </div>
            </div>

            {/* Note / Description with Real-Time Category Prediction */}
            <div>
              <label
                htmlFor="tx-notes"
                className="mb-1.5 block text-xs font-medium text-slate-300"
              >
                Note / Description (Auto-Categorises)
              </label>
              <textarea
                id="tx-notes"
                rows={2}
                value={notes}
                onChange={(e) => handleNoteChange(e.target.value)}
                placeholder='Try "college fees", "pharmacy", "netflix", or "swiggy"...'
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
                  htmlFor="tx-category"
                  className="mb-1.5 block text-xs font-medium text-slate-300"
                >
                  Category
                </label>
                <select
                  id="tx-category"
                  value={category}
                  onChange={(e) => handleCategorySelect(e.target.value)}
                  className={`w-full rounded-xl border bg-[#080D17] px-3 py-2.5 text-sm text-white transition focus:outline-none ${
                    highlightLowConfidenceSelect
                      ? 'border-amber-400/80 ring-2 ring-amber-400/25 focus:border-amber-300'
                      : 'border-slate-700/80 focus:border-cyan-400'
                  }`}
                >
                  {ENTRY_CATEGORIES[type].map((cat) => (
                    <option key={cat} value={cat} className="bg-slate-900">
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="tx-account"
                  className="mb-1.5 block text-xs font-medium text-slate-300"
                >
                  Bank Account
                </label>
                <select
                  id="tx-account"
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

            {/* Custom Category Input when "Other" is selected */}
            <CustomCategoryInput
              visible={category === 'Other'}
              value={customCategory}
              onChange={(val) => {
                setCustomCategory(val);
                if (customCategoryError) setCustomCategoryError('');
                setLowConfidenceConfirmed(true);
              }}
              error={customCategoryError}
              inputId="tx-custom-category"
            />

            {/* Save as Personal Rule Checkbox when user corrects predicted category */}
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
              <span>{editingId ? 'Save Changes' : 'Log Transaction'}</span>
            </button>
          </form>
        </section>

        {/* Right/Bottom: Searchable, Filterable Full Transaction History Table */}
        <section className="rounded-2xl border border-blue-500/25 bg-[#0F1623] p-6 shadow-[0_0_30px_-15px_rgba(59,130,246,0.3)]">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-bold text-white">
                Transaction History ({filteredTransactions.length})
              </h3>
              <p className="text-xs text-slate-400">
                Search, filter, edit, or delete entries
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <div className="relative">
                <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search title or notes..."
                  aria-label="Search transactions"
                  className="w-48 rounded-xl border border-slate-700/80 bg-[#080D17] py-1.5 pr-3 pl-8 text-xs text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none sm:w-56"
                />
              </div>

              <select
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
                aria-label="Filter by type"
                className="rounded-xl border border-slate-700/80 bg-[#080D17] px-3 py-1.5 text-xs text-white focus:border-cyan-400 focus:outline-none"
              >
                <option value="all" className="bg-slate-900">
                  All Types
                </option>
                <option value="income" className="bg-slate-900">
                  Income
                </option>
                <option value="spending" className="bg-slate-900">
                  Spending
                </option>
                <option value="investment" className="bg-slate-900">
                  Investment
                </option>
              </select>

              <select
                value={filterCategory}
                onChange={(e) => setFilterCategory(e.target.value)}
                aria-label="Filter by category"
                className="rounded-xl border border-slate-700/80 bg-[#080D17] px-3 py-1.5 text-xs text-white focus:border-cyan-400 focus:outline-none"
              >
                <option value="all" className="bg-slate-900">
                  All Categories
                </option>
                {allCategories.map((cat) => (
                  <option key={cat} value={cat} className="bg-slate-900">
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="mt-5 overflow-x-auto">
            <table className="w-full min-w-[620px] text-left text-xs">
              <thead>
                <tr className="border-b border-slate-800 text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
                  <th className="pb-3 pr-4">Title &amp; Notes</th>
                  <th className="pb-3 pr-4">Category</th>
                  <th className="pb-3 pr-4">Account</th>
                  <th className="pb-3 pr-4">Date</th>
                  <th className="pb-3 pr-4 text-right">Amount</th>
                  <th className="pb-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {filteredTransactions.map((tx) => {
                  const isIncome = tx.type === 'income';
                  const isInvestment = tx.type === 'investment';
                  return (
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
                        {accountNameMap.get(tx.accountId) || 'Primary Account'}
                      </td>
                      <td className="py-3 pr-4 text-slate-400">{tx.date}</td>
                      <td
                        className={`py-3 pr-4 text-right font-bold ${
                          isIncome
                            ? 'text-emerald-300'
                            : isInvestment
                            ? 'text-cyan-300'
                            : 'text-rose-300'
                        }`}
                      >
                        {isIncome ? '+' : isInvestment ? '↗ ' : '-'}
                        {formatMoney(tx.amount)}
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
                  );
                })}
                {filteredTransactions.length === 0 && (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-sm text-slate-400">
                      No transactions match your current filters.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      {/* Collapsible "My Auto-Categorisation Rules" Drawer */}
      <PersonalRulesDrawer
        rules={personalRules}
        onDeleteRule={deletePersonalRule}
      />
    </div>
  );
}
