import React, { useMemo } from 'react';
import {
  Activity,
  ArrowDownRight,
  ArrowUpRight,
  Cpu,
  Flame,
  ShieldCheck,
  TrendingUp,
} from 'lucide-react';
import { useBudget } from '../../context/BudgetContext';
import {
  PRIOR_MONTH_CATEGORY_SPENDS,
  SPENDING_CATEGORIES,
} from '../../data/dashboardData';

function HealthGauge({ score, savingsRate }) {
  const size = 160;
  const strokeWidth = 14;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (Math.min(100, score) / 100) * circumference;

  return (
    <div className="relative flex h-40 w-40 items-center justify-center">
      <svg width={size} height={size} className="-rotate-90 overflow-visible">
        <defs>
          <linearGradient id="healthGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#60a5fa" />
            <stop offset="50%" stopColor="#67e8f9" />
            <stop offset="100%" stopColor="#2563eb" />
          </linearGradient>
        </defs>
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
          stroke="url(#healthGrad)"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{ filter: 'drop-shadow(0 0 10px rgba(34,211,238,0.6))' }}
          className="transition-all duration-700"
        />
      </svg>
      <div className="absolute text-center">
        <p className="text-3xl font-extrabold text-white">{score}</p>
        <p className="text-[11px] font-semibold text-cyan-300">
          {savingsRate}% Saved
        </p>
      </div>
    </div>
  );
}

/**
 * Page 4 — Insights (/dashboard/insights)
 * Smart financial analytics ready for Python FastAPI telemetry integration.
 */
export default function InsightsPage() {
  const {
    formatMoney,
    categorySpentMap,
    categoryBudgets,
    totalIncome,
    totalSpendings,
    savingsRate,
    healthScore,
    projectedTotalSpend,
    projectedMonthEndSavings,
  } = useBudget();

  const categoryTrends = useMemo(() => {
    return SPENDING_CATEGORIES.map((cat) => {
      const current = categorySpentMap[cat.name] || 0;
      const prior = PRIOR_MONTH_CATEGORY_SPENDS[cat.name] || current;
      const limit = categoryBudgets[cat.name] || 5000;
      const deltaPct =
        prior > 0 ? Math.round(((current - prior) / prior) * 100) : 0;
      const budgetPct = limit > 0 ? Math.round((current / limit) * 100) : 0;

      return {
        ...cat,
        current,
        prior,
        limit,
        deltaPct,
        budgetPct,
      };
    }).sort((a, b) => b.current - a.current);
  }, [categorySpentMap, categoryBudgets]);

  const topLeak = categoryTrends[0];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold tracking-tight text-white">
            Smart Financial Insights
          </h2>
          <p className="mt-1 text-sm text-slate-400">
            Real-time savings velocity, leak detection, and month-end cash-flow
            projections.
          </p>
        </div>

        <span className="inline-flex items-center gap-2 rounded-full border border-cyan-400/35 bg-cyan-400/10 px-3.5 py-1.5 text-xs font-semibold text-cyan-300">
          <Cpu className="h-3.5 w-3.5" />
          FastAPI Analytics Engine Ready
        </span>
      </div>

      {/* Top Grid: Savings Rate & Health Score Gauge + Month-End Forecast */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Monthly Savings Rate & Health Score Gauge */}
        <section className="flex flex-col justify-between rounded-2xl border border-blue-500/25 bg-[#0F1623] p-6 shadow-[0_0_30px_-15px_rgba(59,130,246,0.3)] sm:flex-row sm:items-center sm:gap-6">
          <div className="flex justify-center">
            <HealthGauge score={healthScore} savingsRate={savingsRate} />
          </div>

          <div className="mt-5 flex-1 space-y-3 sm:mt-0">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-500/30 bg-blue-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-cyan-300">
              <ShieldCheck className="h-3.5 w-3.5" />
              Financial Health Score
            </span>
            <h3 className="text-lg font-bold text-white">
              {healthScore >= 75
                ? 'Strong Wealth Momentum'
                : healthScore >= 55
                ? 'Balanced Cash Flow'
                : 'Tight Budget Headroom'}
            </h3>
            <p className="text-xs leading-relaxed text-slate-300">
              You are currently retaining{' '}
              <strong className="text-cyan-300">{savingsRate}%</strong> of your{' '}
              {formatMoney(totalIncome)} monthly inflow. Keeping discretionary
              categories below 80% keeps your score optimal.
            </p>

            <div className="grid grid-cols-2 gap-3 pt-1">
              <div className="rounded-xl border border-blue-500/20 bg-[#080D17] p-3">
                <p className="text-[11px] text-slate-400">Net Retained</p>
                <p className="mt-0.5 text-sm font-extrabold text-emerald-300">
                  {formatMoney(Math.max(0, totalIncome - totalSpendings))}
                </p>
              </div>
              <div className="rounded-xl border border-blue-500/20 bg-[#080D17] p-3">
                <p className="text-[11px] text-slate-400">Daily Spend Pace</p>
                <p className="mt-0.5 text-sm font-extrabold text-white">
                  {formatMoney(Math.round(totalSpendings / 15))}/day
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Projected Month-End Savings Forecast Card */}
        <section className="flex flex-col justify-between rounded-2xl border border-blue-500/25 bg-[#0F1623] p-6 shadow-[0_0_30px_-15px_rgba(59,130,246,0.3)]">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wider text-cyan-300 uppercase">
                <TrendingUp className="h-3.5 w-3.5" />
                Month-End Forecast
              </span>
              <span className="rounded-full border border-blue-500/25 bg-[#080D17] px-2.5 py-0.5 text-[11px] font-semibold text-blue-200">
                31-Day Projection
              </span>
            </div>

            <h3 className="mt-2 text-lg font-bold text-white">
              Projected Month-End Savings
            </h3>
            <p className="mt-2 bg-gradient-to-r from-blue-400 via-cyan-300 to-blue-500 bg-clip-text text-3xl font-extrabold tracking-tight text-transparent">
              {formatMoney(projectedMonthEndSavings)}
            </p>
            <p className="mt-2 text-xs leading-relaxed text-slate-300">
              At your current daily spend rate, total December spendings are
              projected to reach{' '}
              <strong className="text-white">
                {formatMoney(projectedTotalSpend)}
              </strong>{' '}
              against {formatMoney(totalIncome)} in monthly income.
            </p>
          </div>

          <div className="mt-5 rounded-xl border border-cyan-400/25 bg-[#080D17] p-4">
            <div className="flex items-center justify-between text-xs">
              <span className="inline-flex items-center gap-1.5 font-semibold text-amber-300">
                <Flame className="h-3.5 w-3.5" />
                Primary Spend Focus: {topLeak?.name}
              </span>
              <span className="font-bold text-white">
                {formatMoney(topLeak?.current || 0)}
              </span>
            </div>
            <p className="mt-1.5 text-[11px] text-slate-400">
              Trimming {topLeak?.name} by 15% adds{' '}
              <strong className="text-cyan-300">
                {formatMoney(Math.round((topLeak?.current || 0) * 0.15))}
              </strong>{' '}
              directly to your end-of-month surplus.
            </p>
          </div>
        </section>
      </div>

      {/* Bottom Section: Top Spending Leaks & Category Trends Comparison Cards */}
      <section className="rounded-2xl border border-blue-500/25 bg-[#0F1623] p-6">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold tracking-wider text-cyan-300 uppercase">
              Leak Detection
            </p>
            <h3 className="mt-1 text-lg font-bold text-white">
              Top Spending Leaks &amp; Category Trends
            </h3>
          </div>
          <Activity className="h-5 w-5 text-cyan-300" />
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {categoryTrends.map((item) => {
            const up = item.deltaPct > 0;
            return (
              <div
                key={item.name}
                className="rounded-2xl border border-blue-500/20 bg-[#080D17] p-4 transition hover:border-cyan-400/45"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-2 text-sm font-bold text-white">
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{
                        backgroundColor: item.color,
                        boxShadow: `0 0 8px ${item.glow}`,
                      }}
                    />
                    {item.name}
                  </span>

                  <span
                    className={`inline-flex items-center gap-0.5 rounded-full border px-2 py-0.5 text-[11px] font-bold ${
                      up
                        ? 'border-amber-400/35 bg-amber-400/10 text-amber-300'
                        : 'border-emerald-400/35 bg-emerald-400/10 text-emerald-300'
                    }`}
                  >
                    {up ? (
                      <ArrowUpRight className="h-3 w-3" />
                    ) : (
                      <ArrowDownRight className="h-3 w-3" />
                    )}
                    {up ? `+${item.deltaPct}%` : `${item.deltaPct}%`} vs Nov
                  </span>
                </div>

                <div className="mt-3 flex items-baseline justify-between">
                  <span className="text-xl font-extrabold text-white">
                    {formatMoney(item.current)}
                  </span>
                  <span className="text-xs text-slate-400">
                    Prior: {formatMoney(item.prior)}
                  </span>
                </div>

                <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${Math.min(100, item.budgetPct)}%`,
                      backgroundColor: item.color,
                    }}
                  />
                </div>

                <p className="mt-2 text-[11px] text-slate-400">
                  Using <strong className="text-slate-200">{item.budgetPct}%</strong>{' '}
                  of {formatMoney(item.limit)} monthly budget
                </p>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
