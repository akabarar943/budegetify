import React, { useEffect, useMemo, useState } from 'react';
import { Plus, X } from 'lucide-react';
import {
  CustomCategoryInput,
  PredictionBadge,
  SaveRuleToggle,
} from './AutoCategoryWidgets';
import { ENTRY_CATEGORIES } from '../../data/dashboardData';
import {
  extractMainKeyword,
  predictCategory,
} from '../../utils/autoCategorizer';

const ENTRY_TYPES = [
  { id: 'spending', label: 'Spending' },
  { id: 'income', label: 'Income' },
  { id: 'investment', label: 'Investment' },
];

/**
 * Dark Glass Modal for logging new Income, Spending, or Investment entries
 * with real-time Auto-Categorisation, "Other" custom category input, and Personal Rule memory.
 */
export default function AddEntryModal({
  isOpen,
  onClose,
  onAddEntry,
  accounts,
  personalRules = [],
  onSaveRule,
  currencySymbol = '₹',
  defaultDate = '2026-12-15',
  defaultType = 'spending',
}) {
  const [type, setType] = useState(defaultType);
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState(ENTRY_CATEGORIES[defaultType][0]);
  const [customCategory, setCustomCategory] = useState('');
  const [customCategoryError, setCustomCategoryError] = useState('');
  const [accountId, setAccountId] = useState('upi');
  const [date, setDate] = useState(defaultDate);
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');

  const [hasManualCategory, setHasManualCategory] = useState(false);
  const [lowConfidenceConfirmed, setLowConfidenceConfirmed] = useState(false);
  const [saveRuleChecked, setSaveRuleChecked] = useState(false);
  const [ruleKeyword, setRuleKeyword] = useState('');

  useEffect(() => {
    if (isOpen) {
      setType(defaultType);
      setCategory(ENTRY_CATEGORIES[defaultType][0]);
      setCustomCategory('');
      setCustomCategoryError('');
      setAccountId(
        defaultType === 'investment'
          ? 'investments'
          : defaultType === 'income'
          ? 'savings'
          : 'upi'
      );
      setTitle('');
      setAmount('');
      setDate(defaultDate);
      setNotes('');
      setError('');
      setHasManualCategory(false);
      setLowConfidenceConfirmed(false);
      setSaveRuleChecked(false);
      setRuleKeyword('');
    }
  }, [isOpen, defaultType, defaultDate]);

  const prediction = useMemo(() => {
    if (!notes || !notes.trim()) return null;
    return predictCategory(notes, personalRules, type);
  }, [notes, personalRules, type]);

  if (!isOpen) return null;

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

  const applyPredictedCategory = (pred, targetType) => {
    const validList = ENTRY_CATEGORIES[targetType] || ENTRY_CATEGORIES.spending;
    if (validList.includes(pred.category)) {
      setCategory(pred.category);
      if (pred.category !== 'Other') {
        setCustomCategory('');
      }
    } else {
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

  const handleTypeSwitch = (nextType) => {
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

    if (nextType === 'investment') {
      setAccountId('investments');
    } else if (nextType === 'income') {
      setAccountId('savings');
    } else {
      setAccountId('upi');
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

  const handleSubmit = (e) => {
    e.preventDefault();
    setCustomCategoryError('');
    const numericAmount = Number(amount);

    if (title.trim().length < 2) {
      setError('Please enter a short description (at least 2 characters).');
      return;
    }
    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      setError(`Please enter a valid amount greater than ${currencySymbol}0.`);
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

    if (
      userCorrectedCategory &&
      saveRuleChecked &&
      ruleKeyword.trim() &&
      typeof onSaveRule === 'function'
    ) {
      onSaveRule({
        keyword: ruleKeyword,
        category: finalCategory,
        type,
      });
    }

    onAddEntry({
      id: `tx-${Date.now()}`,
      title: title.trim(),
      type,
      category: finalCategory,
      accountId,
      amount: Math.round(numericAmount),
      date: date || defaultDate,
      notes,
    });

    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-entry-modal-title"
    >
      <div className="max-h-[92vh] w-full max-w-md overflow-y-auto rounded-2xl border border-blue-500/35 bg-[#0F1623]/95 p-6 shadow-[0_0_50px_-10px_rgba(56,189,248,0.45)] backdrop-blur-md">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2
              id="add-entry-modal-title"
              className="text-lg font-bold text-white"
            >
              Add New Entry
            </h2>
            <p className="mt-0.5 text-xs text-slate-400">
              Updates your KPI cards, charts, and ledger immediately.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-800 hover:text-white"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Type Switcher */}
        <div className="mt-5 grid grid-cols-3 gap-1.5 rounded-xl border border-blue-500/20 bg-[#080D17] p-1">
          {ENTRY_TYPES.map((item) => {
            const active = type === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleTypeSwitch(item.id)}
                className={`rounded-lg py-2 text-xs font-bold transition ${
                  active
                    ? 'bg-gradient-to-r from-blue-400 via-cyan-300 to-blue-600 text-slate-950 shadow-[0_0_14px_rgba(56,189,248,0.45)]'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {error && (
            <div
              role="alert"
              className="rounded-xl border border-rose-400/35 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-300"
            >
              {error}
            </div>
          )}

          <div>
            <label
              htmlFor="entry-title"
              className="mb-1.5 block text-xs font-medium text-slate-300"
            >
              Title
            </label>
            <input
              id="entry-title"
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (error) setError('');
              }}
              placeholder={
                type === 'income'
                  ? 'e.g. Freelance Sprint Bonus'
                  : type === 'investment'
                  ? 'e.g. Flexi Cap SIP Top-up'
                  : 'e.g. Specialty Coffee & Lunch'
              }
              className="w-full rounded-xl border border-slate-700/80 bg-[#080D17] px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="entry-amount"
                className="mb-1.5 block text-xs font-medium text-slate-300"
              >
                Amount ({currencySymbol})
              </label>
              <input
                id="entry-amount"
                type="number"
                min="1"
                step="1"
                value={amount}
                onChange={(e) => {
                  setAmount(e.target.value);
                  if (error) setError('');
                }}
                placeholder="2500"
                className="w-full rounded-xl border border-slate-700/80 bg-[#080D17] px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20 focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="entry-date"
                className="mb-1.5 block text-xs font-medium text-slate-300"
              >
                Date
              </label>
              <input
                id="entry-date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full rounded-xl border border-slate-700/80 bg-[#080D17] px-3.5 py-2.5 text-sm text-white focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="entry-notes"
              className="mb-1.5 block text-xs font-medium text-slate-300"
            >
              Note / Description (Auto-Categorises)
            </label>
            <textarea
              id="entry-notes"
              rows={2}
              value={notes}
              onChange={(e) => handleNoteChange(e.target.value)}
              placeholder='Try "college fees", "pharmacy", "movies", or "uber"...'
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
                htmlFor="entry-category"
                className="mb-1.5 block text-xs font-medium text-slate-300"
              >
                Category
              </label>
              <select
                id="entry-category"
                value={category}
                onChange={(e) => handleCategorySelect(e.target.value)}
                className={`w-full rounded-xl border bg-[#080D17] px-3 py-2.5 text-sm text-white focus:outline-none ${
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
                htmlFor="entry-account"
                className="mb-1.5 block text-xs font-medium text-slate-300"
              >
                Account
              </label>
              <select
                id="entry-account"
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
            inputId="modal-custom-category"
          />

          <SaveRuleToggle
            visible={userCorrectedCategory}
            checked={saveRuleChecked}
            onCheckedChange={setSaveRuleChecked}
            keyword={ruleKeyword}
            onKeywordChange={setRuleKeyword}
            selectedCategory={effectiveCategory}
          />

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-700 px-4 py-2 text-xs font-semibold text-slate-300 transition hover:bg-slate-800 hover:text-white sm:text-sm"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-blue-400 via-cyan-300 to-blue-600 px-4 py-2 text-xs font-bold text-slate-950 drop-shadow-[0_0_14px_rgba(56,189,248,0.45)] transition hover:brightness-110 sm:text-sm"
            >
              <Plus className="h-4 w-4" />
              Save Entry
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
