import React, { useState } from 'react';
import {
  Car,
  Check,
  Lock,
  Pencil,
  PiggyBank,
  Plane,
  Plus,
  Sparkles,
} from 'lucide-react';
import PlannedBudgetPanel from '../../components/dashboard/PlannedBudgetPanel';
import { useBudget } from '../../context/BudgetContext';
import { SPENDING_CATEGORIES } from '../../data/dashboardData';

function getGoalIconConfig(name) {
  const lower = String(name || '').toLowerCase();
  if (lower.includes('vehicle') || lower.includes('car') || lower.includes('bike')) {
    return {
      Icon: Car,
      iconClass: 'text-blue-400 drop-shadow-[0_0_8px_rgba(96,165,250,0.85)]',
      boxClass: 'border-blue-400/40 bg-blue-500/15',
    };
  }
  if (lower.includes('trip') || lower.includes('travel') || lower.includes('international')) {
    return {
      Icon: Plane,
      iconClass: 'text-cyan-300 drop-shadow-[0_0_8px_rgba(34,211,238,0.85)]',
      boxClass: 'border-cyan-400/40 bg-cyan-400/15',
    };
  }
  return {
    Icon: PiggyBank,
    iconClass: 'text-cyan-300',
    boxClass: 'border-blue-500/30 bg-blue-500/10',
  };
}

function GoalRing({ percent, size = 64 }) {
  const strokeWidth = 6;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (Math.min(100, percent) / 100) * circumference;

  return (
    <div
      className="relative flex shrink-0 items-center justify-center"
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} className="-rotate-90 overflow-visible">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#1E293B"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#22D3EE"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{ filter: 'drop-shadow(0 0 8px rgba(34,211,238,0.65))' }}
          className="transition-all duration-500"
        />
      </svg>
      <span className="absolute text-xs font-extrabold text-white">
        {Math.min(100, percent)}%
      </span>
    </div>
  );
}

/**
 * Page 3 — Budget & Savings (/dashboard/budget-savings)
 * Order:
 * 1. Page Header: Budget & Savings
 * 2. Top Section: Goal-Lock Vaults
 * 3. Second Section: Savings Goals
 * 4. Third Section: Budget & Savings Vaults
 */
export default function BudgetSavingsPage() {
  const {
    currencyMeta,
    formatMoney,
    categoryBudgets,
    categorySpentMap,
    totalMonthlyBudget,
    totalSpendings,
    updateCategoryBudget,
    savingsGoals,
    goalLockVaults,
    vaultOverflowMap,
    createSavingsGoal,
    updateSavingsGoalTarget,
    contributeToGoal,
    contributeToLockedVault,
    toggleVaultOverflow,
  } = useBudget();

  // Locked Vault Fund Inputs
  const [vaultFundById, setVaultFundById] = useState({});

  // Savings Goals Edit & Deposit Inputs
  const [editingGoalId, setEditingGoalId] = useState(null);
  const [draftGoalTarget, setDraftGoalTarget] = useState('');
  const [fundAmountByGoal, setFundAmountByGoal] = useState({});

  // New Savings Goal Form
  const [goalName, setGoalName] = useState('');
  const [goalTarget, setGoalTarget] = useState('');
  const [goalInitial, setGoalInitial] = useState('');
  const [goalDeadline, setGoalDeadline] = useState('Dec 2027');

  // Category Budget Limit Editing
  const [editingCategory, setEditingCategory] = useState(null);
  const [draftLimit, setDraftLimit] = useState('');

  const handleVaultAddFunds = (vaultId) => {
    const raw = Number(vaultFundById[vaultId] || 5000);
    if (!Number.isFinite(raw) || raw <= 0) return;
    contributeToLockedVault(vaultId, raw);
    setVaultFundById((prev) => ({ ...prev, [vaultId]: '' }));
  };

  const startEditingGoalTarget = (goal) => {
    setEditingGoalId(goal.id);
    setDraftGoalTarget(String(goal.targetAmount));
  };

  const saveGoalTarget = (goalId) => {
    const val = Number(draftGoalTarget);
    if (Number.isFinite(val) && val >= 1000) {
      updateSavingsGoalTarget(goalId, val);
    }
    setEditingGoalId(null);
  };

  const handleCustomFund = (goalId, presetAmount = null) => {
    const raw =
      presetAmount !== null
        ? presetAmount
        : Number(fundAmountByGoal[goalId] || 2000);
    if (!Number.isFinite(raw) || raw <= 0) return;
    contributeToGoal(goalId, raw);
    if (presetAmount === null) {
      setFundAmountByGoal((prev) => ({ ...prev, [goalId]: '' }));
    }
  };

  const handleCreateGoal = (e) => {
    e.preventDefault();
    if (goalName.trim().length < 2 || Number(goalTarget) < 1000) return;
    createSavingsGoal({
      name: goalName,
      targetAmount: goalTarget,
      initialAmount: goalInitial || 0,
      deadline: goalDeadline,
    });
    setGoalName('');
    setGoalTarget('');
    setGoalInitial('');
  };

  const startEditingBudget = (category, currentLimit) => {
    setEditingCategory(category);
    setDraftLimit(String(currentLimit));
  };

  const saveBudgetLimit = (category) => {
    const val = Number(draftLimit);
    if (Number.isFinite(val) && val >= 500) {
      updateCategoryBudget(category, val);
    }
    setEditingCategory(null);
  };

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div>
        <h2 className="text-2xl font-extrabold tracking-tight text-white">
          Budget &amp; Savings
        </h2>
        <p className="mt-1 text-sm text-slate-400">
          Manage locked milestone vaults, flexible everyday savings goals, and
          monthly category spending limits synced with Overview.
        </p>
      </div>

      {/* TOP SECTION: Goal-Lock Vaults */}
      <section className="rounded-2xl border border-blue-500/25 bg-[#0F1623] p-6 shadow-[0_0_30px_-15px_rgba(59,130,246,0.3)]">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wider text-cyan-300 uppercase">
              <Lock className="h-3.5 w-3.5" />
              Locked Milestones
            </span>
            <h3 className="mt-1 text-lg font-bold text-white">
              Goal-Lock Vaults
            </h3>
          </div>
          <span className="rounded-full border border-cyan-400/30 bg-cyan-400/10 px-3 py-1 text-xs font-semibold text-cyan-300">
            {goalLockVaults.length} Active Locked Vaults
          </span>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-3">
          {goalLockVaults.map((vault) => {
            const pct = Math.min(
              100,
              Math.round((vault.savedAmount / vault.targetAmount) * 100)
            );
            return (
              <div
                key={vault.id}
                className="flex flex-col justify-between rounded-2xl border border-blue-500/25 bg-[#080D17] p-5 transition hover:border-cyan-400/55 hover:shadow-[0_0_24px_rgba(34,211,238,0.16)]"
              >
                <div className="flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-500/30 bg-blue-500/10 px-2.5 py-0.5 text-[10px] font-semibold text-blue-200">
                      <Lock className="h-3 w-3 text-cyan-300" />
                      {vault.lockDate}
                    </span>
                    <h4 className="mt-2 truncate text-base font-bold text-white">
                      {vault.name}
                    </h4>
                    <p className="mt-1 text-xs text-slate-300">
                      <strong className="text-white">
                        {formatMoney(vault.savedAmount)}
                      </strong>{' '}
                      of {formatMoney(vault.targetAmount)}
                    </p>
                  </div>
                  <GoalRing percent={pct} />
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-800/80 pt-3">
                  <input
                    type="number"
                    min="500"
                    step="500"
                    value={vaultFundById[vault.id] ?? ''}
                    onChange={(e) =>
                      setVaultFundById((prev) => ({
                        ...prev,
                        [vault.id]: e.target.value,
                      }))
                    }
                    placeholder={`${currencyMeta.symbol}5,000`}
                    aria-label={`Add funds to ${vault.name}`}
                    className="w-24 rounded-lg border border-slate-700/80 bg-slate-950 px-2.5 py-1.5 text-xs text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => handleVaultAddFunds(vault.id)}
                    className="inline-flex items-center gap-1 rounded-lg bg-gradient-to-r from-blue-400 via-cyan-300 to-blue-600 px-3 py-1.5 text-xs font-bold text-slate-950 shadow-[0_0_12px_rgba(56,189,248,0.4)] transition hover:brightness-110"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    + Add Funds
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* SECOND SECTION: Savings Goals */}
      <section className="grid grid-cols-1 gap-6 xl:grid-cols-[1fr_340px]">
        <div className="space-y-4">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wider text-cyan-300 uppercase">
              <PiggyBank className="h-3.5 w-3.5" />
              Flexible Targets
            </span>
            <h3 className="mt-1 text-lg font-bold text-white">
              Savings Goals
            </h3>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {savingsGoals.map((goal) => {
              const pct = Math.min(
                100,
                Math.round((goal.savedAmount / goal.targetAmount) * 100)
              );
              const isEditingGoal = editingGoalId === goal.id;
              const { Icon: GoalIcon, iconClass, boxClass } = getGoalIconConfig(
                goal.name
              );

              return (
                <div
                  key={goal.id}
                  className="flex flex-col justify-between rounded-2xl border border-blue-500/25 bg-[#0F1623] p-5 transition hover:border-cyan-400/50"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex min-w-0 items-start gap-3">
                        <span
                          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border ${boxClass}`}
                        >
                          <GoalIcon className={`h-4 w-4 ${iconClass}`} />
                        </span>
                        <div className="min-w-0">
                          <span className="text-[11px] font-semibold text-cyan-300">
                            Target · {goal.deadline}
                          </span>
                          <h4 className="mt-0.5 truncate text-base font-bold text-white">
                            {goal.name}
                          </h4>
                        </div>
                      </div>

                      {isEditingGoal ? (
                        <div className="flex items-center gap-1">
                          <input
                            type="number"
                            min="1000"
                            step="1000"
                            value={draftGoalTarget}
                            onChange={(e) => setDraftGoalTarget(e.target.value)}
                            aria-label={`Edit target for ${goal.name}`}
                            className="w-24 rounded-lg border border-cyan-400/60 bg-slate-950 px-2 py-1 text-xs text-white focus:outline-none"
                          />
                          <button
                            type="button"
                            onClick={() => saveGoalTarget(goal.id)}
                            className="rounded-lg bg-cyan-400 p-1 text-slate-950"
                            aria-label="Save goal target"
                          >
                            <Check className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => startEditingGoalTarget(goal)}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-700 px-2 py-1 text-[11px] font-semibold text-slate-300 transition hover:border-cyan-400/50 hover:text-cyan-300"
                        >
                          <Pencil className="h-3 w-3" />
                          Edit Target
                        </button>
                      )}
                    </div>

                    <div className="mt-3">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-slate-300">
                          <strong className="text-white">
                            {formatMoney(goal.savedAmount)}
                          </strong>{' '}
                          of {formatMoney(goal.targetAmount)}
                        </span>
                        <span className="font-bold text-cyan-300">{pct}%</span>
                      </div>
                      <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-800">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-blue-400 via-cyan-300 to-blue-600 shadow-[0_0_10px_rgba(34,211,238,0.55)] transition-all duration-500"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Quick Deposit Controls */}
                  <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-800/80 pt-3">
                    <button
                      type="button"
                      onClick={() => handleCustomFund(goal.id, 1000)}
                      className="rounded-lg border border-blue-500/30 bg-[#080D17] px-2.5 py-1.5 text-[11px] font-semibold text-cyan-300 transition hover:border-cyan-400/60"
                    >
                      +{formatMoney(1000)}
                    </button>
                    <input
                      type="number"
                      min="100"
                      step="500"
                      value={fundAmountByGoal[goal.id] ?? ''}
                      onChange={(e) =>
                        setFundAmountByGoal((prev) => ({
                          ...prev,
                          [goal.id]: e.target.value,
                        }))
                      }
                      placeholder={`${currencyMeta.symbol}2,000`}
                      aria-label={`Deposit amount for ${goal.name}`}
                      className="w-20 rounded-lg border border-slate-700/80 bg-[#080D17] px-2 py-1.5 text-xs text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => handleCustomFund(goal.id, null)}
                      className="inline-flex items-center gap-1 rounded-lg bg-gradient-to-r from-blue-400 via-cyan-300 to-blue-600 px-3 py-1.5 text-xs font-bold text-slate-950 shadow-[0_0_12px_rgba(56,189,248,0.4)] transition hover:brightness-110"
                    >
                      + Add Funds
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Create New Savings Goal Form */}
        <div className="h-fit rounded-2xl border border-blue-500/25 bg-[#0F1623] p-6">
          <h4 className="text-base font-bold text-white">Create Savings Goal</h4>
          <p className="mt-1 text-xs text-slate-400">
            Add a flexible goal synced with your Overview KPI.
          </p>

          <form onSubmit={handleCreateGoal} className="mt-4 space-y-3.5">
            <div>
              <label
                htmlFor="goal-name"
                className="mb-1 block text-xs font-medium text-slate-300"
              >
                Goal Name
              </label>
              <input
                id="goal-name"
                type="text"
                value={goalName}
                onChange={(e) => setGoalName(e.target.value)}
                placeholder="e.g. Japan Trip Fund"
                required
                className="w-full rounded-xl border border-slate-700/80 bg-[#080D17] px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="goal-target"
                className="mb-1 block text-xs font-medium text-slate-300"
              >
                Target Amount ({currencyMeta.symbol})
              </label>
              <input
                id="goal-target"
                type="number"
                min="1000"
                step="1000"
                value={goalTarget}
                onChange={(e) => setGoalTarget(e.target.value)}
                placeholder="120000"
                required
                className="w-full rounded-xl border border-slate-700/80 bg-[#080D17] px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="goal-initial"
                  className="mb-1 block text-xs font-medium text-slate-300"
                >
                  Starting Deposit
                </label>
                <input
                  id="goal-initial"
                  type="number"
                  min="0"
                  step="500"
                  value={goalInitial}
                  onChange={(e) => setGoalInitial(e.target.value)}
                  placeholder="10000"
                  className="w-full rounded-xl border border-slate-700/80 bg-[#080D17] px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="goal-deadline"
                  className="mb-1 block text-xs font-medium text-slate-300"
                >
                  Target Date
                </label>
                <input
                  id="goal-deadline"
                  type="text"
                  value={goalDeadline}
                  onChange={(e) => setGoalDeadline(e.target.value)}
                  className="w-full rounded-xl border border-slate-700/80 bg-[#080D17] px-3 py-2 text-sm text-white focus:border-cyan-400 focus:outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-400 via-cyan-300 to-blue-600 px-4 py-2.5 text-sm font-bold text-slate-950 shadow-[0_0_20px_rgba(56,189,248,0.45)] transition hover:brightness-110"
            >
              <Plus className="h-4 w-4" />
              Create Goal
            </button>
          </form>
        </div>
      </section>

      {/* THIRD SECTION: Budget & Savings Vaults */}
      <section className="rounded-2xl border border-blue-500/25 bg-[#0F1623] p-6 shadow-[0_0_30px_-15px_rgba(59,130,246,0.3)]">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wider text-cyan-300 uppercase">
              <Sparkles className="h-3.5 w-3.5" />
              Spending Guardrails &amp; Auto-Sweep
            </span>
            <h3 className="mt-1 text-lg font-bold text-white">
              Budget &amp; Savings Vaults
            </h3>
          </div>

          <div className="rounded-xl border border-blue-500/25 bg-[#080D17] px-4 py-2 text-xs">
            <span className="text-slate-400">Total Spent / Planned Spendable: </span>
            <strong className="text-white">{formatMoney(totalSpendings)}</strong>{' '}
            <span className="text-slate-500">/</span>{' '}
            <strong className="text-cyan-300">{formatMoney(totalMonthlyBudget)}</strong>
          </div>
        </div>

        {/* Planned Spendable Budget Engine & Threshold Controls */}
        <div className="mt-6">
          <PlannedBudgetPanel />
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
          {SPENDING_CATEGORIES.map((cat) => {
            const limit = categoryBudgets[cat.name] || 5000;
            const spent = categorySpentMap[cat.name] || 0;
            const remaining = limit - spent;
            const pct = limit > 0 ? Math.min(100, Math.round((spent / limit) * 100)) : 0;
            const isWarning = pct >= 80;
            const isEditing = editingCategory === cat.name;
            const overflowEnabled = Boolean(vaultOverflowMap[cat.name]);

            return (
              <div
                key={cat.name}
                className={`rounded-2xl border p-4 transition ${
                  isWarning
                    ? 'border-amber-400/50 bg-[#080D17]'
                    : 'border-blue-500/20 bg-[#080D17]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span
                      className="h-3 w-3 rounded-full"
                      style={{
                        backgroundColor: cat.color,
                        boxShadow: `0 0 8px ${cat.glow}`,
                      }}
                    />
                    <span className="text-sm font-bold text-white">{cat.name}</span>
                  </div>

                  {isEditing ? (
                    <div className="flex items-center gap-1.5">
                      <input
                        type="number"
                        min="500"
                        step="500"
                        value={draftLimit}
                        onChange={(e) => setDraftLimit(e.target.value)}
                        aria-label={`Edit limit for ${cat.name}`}
                        className="w-24 rounded-lg border border-cyan-400/60 bg-slate-950 px-2 py-1 text-xs text-white focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => saveBudgetLimit(cat.name)}
                        className="rounded-lg bg-cyan-400 p-1 text-slate-950"
                        aria-label="Save budget limit"
                      >
                        <Check className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => startEditingBudget(cat.name, limit)}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-700 px-2.5 py-1 text-[11px] font-semibold text-slate-300 transition hover:border-cyan-400/50 hover:text-cyan-300"
                    >
                      <Pencil className="h-3 w-3" />
                      <span>Limit: {formatMoney(limit)}</span>
                    </button>
                  )}
                </div>

                <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-800">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      isWarning
                        ? 'bg-gradient-to-r from-amber-400 to-rose-400'
                        : 'bg-gradient-to-r from-blue-400 via-cyan-300 to-blue-600'
                    }`}
                    style={{ width: `${pct}%` }}
                  />
                </div>

                <div className="mt-2.5 flex items-center justify-between text-xs">
                  <span className="text-slate-400">
                    Spent: <strong className="text-white">{formatMoney(spent)}</strong>{' '}
                    ({pct}%)
                  </span>
                  <span
                    className={`font-semibold ${
                      remaining < 0
                        ? 'text-rose-300'
                        : isWarning
                        ? 'text-amber-300'
                        : 'text-cyan-300'
                    }`}
                  >
                    {remaining >= 0
                      ? `${formatMoney(remaining)} left`
                      : `${formatMoney(Math.abs(remaining))} over`}
                  </span>
                </div>

                {/* Automated Vault Overflow Toggle */}
                <label className="mt-3 flex cursor-pointer items-center justify-between border-t border-slate-800/80 pt-2.5 text-[11px] text-slate-300">
                  <span>Auto-sweep unspent surplus to Goal-Lock Vault</span>
                  <input
                    type="checkbox"
                    checked={overflowEnabled}
                    onChange={() => toggleVaultOverflow(cat.name)}
                    className="h-4 w-4 accent-cyan-300"
                  />
                </label>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
