import React, { useMemo, useState } from 'react';
import { formatINR } from '../../data/dashboardData';

/**
 * Responsive Monthly Income vs. Spendings Vertical Bar Chart
 * Mutes inactive months (#1E293B) and highlights the active month in electric blue (#3B82F6)
 * with a cyan top glow and interactive hover tooltips.
 */
export default function CashflowBarChart({
  data,
  activeMonthLabel = 'December 2026',
  formatMoney = formatINR,
  currencySymbol = '₹',
}) {
  const [hoveredIndex, setHoveredIndex] = useState(null);

  const activeShortMonth = useMemo(() => {
    const firstWord = activeMonthLabel.split(' ')[0] || 'December';
    return firstWord.slice(0, 3);
  }, [activeMonthLabel]);

  const maxValue = useMemo(() => {
    const rawMax = Math.max(
      ...data.map((d) => Math.max(d.income, d.spendings)),
      70000
    );
    return Math.ceil(rawMax / 10000) * 10000;
  }, [data]);

  const hoveredItem = hoveredIndex !== null ? data[hoveredIndex] : null;
  const activeItem =
    data.find((d) => d.month === activeShortMonth) || data[data.length - 1];

  return (
    <div className="flex h-full flex-col justify-between rounded-2xl border border-blue-500/25 bg-[#0F1623] p-5 shadow-[0_0_30px_-15px_rgba(59,130,246,0.35)] sm:p-6">
      {/* Header & Legend */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold tracking-wider text-cyan-300 uppercase">
            Cash Flow Analytics
          </p>
          <h3 className="mt-1 text-lg font-bold text-white">
            Monthly Income vs. Spendings
          </h3>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-xs text-slate-300">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.8)]" />
            Income ({activeShortMonth})
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-cyan-300/80" />
            Spendings
          </span>
          <span className="inline-flex items-center gap-1.5 text-slate-400">
            <span className="h-2.5 w-2.5 rounded-sm bg-[#1E293B]" />
            Prior Months
          </span>
        </div>
      </div>

      {/* Interactive Tooltip Strip */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-blue-500/20 bg-[#080D17] px-4 py-2.5 text-xs">
        <span className="font-semibold text-slate-200">
          {(hoveredItem || activeItem).fullMonth}
        </span>
        <div className="flex flex-wrap items-center gap-4">
          <span className="text-cyan-300">
            Income: <strong>{formatMoney((hoveredItem || activeItem).income)}</strong>
          </span>
          <span className="text-slate-300">
            Spendings: <strong>{formatMoney((hoveredItem || activeItem).spendings)}</strong>
          </span>
          <span className="font-semibold text-emerald-300">
            Net:{' '}
            {formatMoney(
              (hoveredItem || activeItem).income -
                (hoveredItem || activeItem).spendings
            )}
          </span>
        </div>
      </div>

      {/* Vertical Bar Chart */}
      <div className="relative mt-6 flex h-56 items-end gap-2 sm:gap-3">
        {/* Horizontal subtle grid lines */}
        <div
          className="pointer-events-none absolute inset-x-0 top-0 bottom-7 flex flex-col justify-between"
          aria-hidden="true"
        >
          {[1, 0.75, 0.5, 0.25, 0].map((ratio) => (
            <div
              key={ratio}
              className="flex items-center gap-2 border-b border-dashed border-slate-800/80 pb-0.5"
            >
              <span className="w-10 text-[10px] text-slate-500">
                {ratio === 0
                  ? `${currencySymbol}0`
                  : `${currencySymbol}${Math.round((maxValue * ratio) / 1000)}k`}
              </span>
            </div>
          ))}
        </div>

        <div className="relative z-10 flex h-full w-full items-end justify-between gap-1.5 pl-11 sm:gap-2.5">
          {data.map((item, idx) => {
            const isActive = item.month === activeShortMonth;
            const isHovered = idx === hoveredIndex;
            const incomePct = Math.max(8, Math.round((item.income / maxValue) * 100));
            const spendPct = Math.max(
              6,
              Math.round((item.spendings / maxValue) * 100)
            );

            return (
              <div
                key={item.month}
                onMouseEnter={() => setHoveredIndex(idx)}
                onMouseLeave={() => setHoveredIndex(null)}
                className="group relative flex h-full flex-1 flex-col items-center justify-end"
              >
                {/* Floating Hover Tooltip */}
                {isHovered && (
                  <div className="pointer-events-none absolute -top-14 left-1/2 z-20 -translate-x-1/2 whitespace-nowrap rounded-lg border border-cyan-400/40 bg-slate-950/95 px-2.5 py-1.5 text-[11px] shadow-[0_0_20px_rgba(34,211,238,0.28)]">
                    <p className="font-bold text-white">{item.month}</p>
                    <p className="text-cyan-300">In: {formatMoney(item.income)}</p>
                    <p className="text-slate-300">Out: {formatMoney(item.spendings)}</p>
                  </div>
                )}

                {/* Paired Vertical Bars */}
                <div className="flex h-[calc(100%-1.75rem)] w-full items-end justify-center gap-1">
                  {/* Income Bar */}
                  <div
                    className={`relative w-1/2 max-w-[18px] rounded-t-md transition-all duration-300 ${
                      isActive
                        ? 'bg-[#3B82F6] shadow-[0_0_18px_rgba(59,130,246,0.75)]'
                        : isHovered
                        ? 'bg-blue-500/75'
                        : 'bg-[#1E293B]'
                    }`}
                    style={{ height: `${incomePct}%` }}
                  >
                    {isActive && (
                      <span className="absolute inset-x-0 top-0 h-1 rounded-t-md bg-cyan-300 shadow-[0_0_10px_#22d3ee]" />
                    )}
                  </div>

                  {/* Spendings Bar */}
                  <div
                    className={`w-1/2 max-w-[14px] rounded-t-md transition-all duration-300 ${
                      isActive
                        ? 'bg-cyan-300/80 shadow-[0_0_12px_rgba(34,211,238,0.45)]'
                        : isHovered
                        ? 'bg-cyan-400/50'
                        : 'bg-slate-800/90'
                    }`}
                    style={{ height: `${spendPct}%` }}
                  />
                </div>

                {/* Month Label */}
                <span
                  className={`mt-2 text-[11px] font-semibold transition ${
                    isActive
                      ? 'text-cyan-300'
                      : isHovered
                      ? 'text-white'
                      : 'text-slate-500'
                  }`}
                >
                  {item.month}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
