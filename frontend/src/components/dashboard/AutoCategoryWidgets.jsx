import React, { useState } from 'react';
import {
  AlertTriangle,
  BookmarkCheck,
  ChevronDown,
  Sparkles,
  Tag,
  Trash2,
} from 'lucide-react';

/**
 * Live prediction pill & low-confidence confirmation prompt displayed below Note/Description.
 */
export function PredictionBadge({
  prediction,
  categoryConfirmed,
  onConfirmLowConfidence,
}) {
  if (!prediction) return null;

  const isLow = prediction.confidence === 'low' && !categoryConfirmed;

  return (
    <div className="mt-2 space-y-2">
      <div className="flex flex-wrap items-center gap-2">
        <span
          className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-semibold transition ${
            isLow
              ? 'border-amber-400/40 bg-amber-400/10 text-amber-200'
              : 'border-cyan-400/45 bg-gradient-to-r from-blue-500/20 to-cyan-400/15 text-cyan-200 shadow-[0_0_16px_rgba(34,211,238,0.22)]'
          }`}
        >
          <Sparkles className="h-3 w-3 text-cyan-300" />
          <span>Predicted: {prediction.category}</span>
        </span>

        {prediction.source === 'personal' && (
          <span className="rounded-full border border-emerald-400/35 bg-emerald-400/10 px-2 py-0.5 text-[10px] font-bold text-emerald-300">
            Personal Rule
          </span>
        )}
      </div>

      {isLow && (
        <div
          role="status"
          className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-400/35 bg-amber-400/10 px-3 py-2 text-[11px] text-amber-200"
        >
          <span className="inline-flex items-center gap-1.5">
            <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-amber-300" />
            <span>
              Low confidence — please confirm or choose the right category
            </span>
          </span>
          {typeof onConfirmLowConfidence === 'function' && (
            <button
              type="button"
              onClick={onConfirmLowConfidence}
              className="rounded-lg border border-amber-300/40 bg-amber-300/15 px-2 py-0.5 text-[10px] font-bold text-amber-100 transition hover:bg-amber-300/25"
            >
              Confirm
            </button>
          )}
        </div>
      )}
    </div>
  );
}

/**
 * Checkbox & editable keyword input shown underneath the Category dropdown
 * whenever the user manually corrects the predicted category.
 */
export function SaveRuleToggle({
  visible,
  checked,
  onCheckedChange,
  keyword,
  onKeywordChange,
  selectedCategory,
}) {
  if (!visible) return null;

  return (
    <div className="mt-2.5 rounded-xl border border-blue-500/30 bg-blue-500/10 p-3 text-xs">
      <label className="flex cursor-pointer items-start gap-2.5 text-slate-200">
        <input
          type="checkbox"
          checked={checked}
          onChange={(e) => onCheckedChange(e.target.checked)}
          className="mt-0.5 h-4 w-4 shrink-0 accent-cyan-300"
        />
        <span className="leading-relaxed">
          Save rule: Always categorise notes containing{' '}
          <span className="font-semibold text-cyan-300">
            &ldquo;{keyword || '...'}&rdquo;
          </span>{' '}
          as{' '}
          <strong className="text-white">{selectedCategory}</strong>
        </span>
      </label>

      {checked && (
        <div className="mt-2.5 flex items-center gap-2 pl-6">
          <label
            htmlFor="rule-keyword-input"
            className="text-[11px] text-slate-400"
          >
            Keyword:
          </label>
          <input
            id="rule-keyword-input"
            type="text"
            value={keyword}
            onChange={(e) => onKeywordChange(e.target.value)}
            placeholder="e.g. chai, landlord"
            className="w-full max-w-[200px] rounded-lg border border-cyan-400/40 bg-[#080D17] px-2.5 py-1 text-xs text-white placeholder-slate-500 focus:border-cyan-300 focus:outline-none"
          />
        </div>
      )}
    </div>
  );
}

/**
 * Glowing-blue custom category text input revealed when "Other" is selected.
 */
export function CustomCategoryInput({
  visible,
  value,
  onChange,
  error,
  inputId = 'custom-category-input',
}) {
  if (!visible) return null;

  return (
    <div className="mt-2.5 space-y-1.5 transition-all duration-200">
      <label
        htmlFor={inputId}
        className="flex items-center gap-1.5 text-xs font-medium text-cyan-300"
      >
        <Tag className="h-3.5 w-3.5" />
        <span>Custom Category</span>
      </label>
      <input
        id={inputId}
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Write your custom category (e.g., Bike Maintenance, Gifts)..."
        aria-invalid={Boolean(error)}
        className={`w-full rounded-xl border bg-[#080D17] px-3.5 py-2.5 text-sm text-white placeholder-slate-500 transition focus:outline-none ${
          error
            ? 'border-rose-400/80 shadow-[0_0_16px_rgba(244,63,94,0.2)] focus:border-rose-300'
            : 'border-cyan-400/60 shadow-[0_0_18px_rgba(34,211,238,0.22)] focus:border-cyan-300 focus:ring-2 focus:ring-cyan-400/25'
        }`}
      />
      {error && <p className="text-xs text-rose-400">{error}</p>}
    </div>
  );
}

/**
 * Collapsible "My Auto-Categorisation Rules" drawer/card for Add Transactions.
 */
export function PersonalRulesDrawer({ rules, onDeleteRule }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <section className="rounded-2xl border border-blue-500/25 bg-[#0F1623] shadow-[0_0_30px_-15px_rgba(59,130,246,0.25)]">
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        className="flex w-full items-center justify-between gap-3 px-6 py-4 text-left"
      >
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-blue-400/35 bg-blue-500/10 text-cyan-300">
            <BookmarkCheck className="h-4 w-4" />
          </span>
          <div>
            <h3 className="text-sm font-bold text-white sm:text-base">
              My Auto-Categorisation Rules ({rules.length})
            </h3>
            <p className="text-xs text-slate-400">
              Personal keyword overrides matched with high confidence before
              built-in rules
            </p>
          </div>
        </div>

        <ChevronDown
          className={`h-5 w-5 shrink-0 text-cyan-300 transition-transform duration-200 ${
            isOpen ? 'rotate-180' : ''
          }`}
        />
      </button>

      {isOpen && (
        <div className="border-t border-slate-800/80 px-6 py-4">
          {rules.length === 0 ? (
            <p className="text-xs text-slate-400">
              No personal rules saved yet. When you correct a predicted category
              in the form above and check &ldquo;Save rule&rdquo;, it will appear
              here.
            </p>
          ) : (
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
              {rules.map((rule) => (
                <div
                  key={rule.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-blue-500/20 bg-[#080D17] px-3.5 py-2.5 text-xs"
                >
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-cyan-300">
                      &ldquo;{rule.keyword}&rdquo;
                    </p>
                    <p className="mt-0.5 truncate text-[11px] text-slate-300">
                      → {rule.category}{' '}
                      <span className="text-slate-500 capitalize">
                        ({rule.type})
                      </span>
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onDeleteRule(rule.id)}
                    className="shrink-0 rounded-lg border border-slate-700/80 p-1.5 text-slate-400 transition hover:border-rose-400/50 hover:text-rose-300"
                    aria-label={`Delete rule for ${rule.keyword}`}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
