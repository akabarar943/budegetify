import React, { useMemo, useState } from 'react';
import { SPENDING_CATEGORIES, formatINR } from '../../data/dashboardData';

/**
 * Glowing Multi-Segment Spendings Breakdown Donut Chart
 * Displays total spent in the center of the ring with category hover inspection.
 */
export default function SpendingsDonutChart({
  transactions,
  formatMoney = formatINR,
}) {
  const [hoveredCategory, setHoveredCategory] = useState(null);

  const { segments, totalSpent } = useMemo(() => {
    const spendTxs = transactions.filter((t) => t.type === 'spending');
    const totalsByCat = SPENDING_CATEGORIES.reduce((acc, cat) => {
      acc[cat.name] = 0;
      return acc;
    }, {});

    for (const tx of spendTxs) {
      if (Object.prototype.hasOwnProperty.call(totalsByCat, tx.category)) {
        totalsByCat[tx.category] += tx.amount;
      } else {
        totalsByCat['Other'] = (totalsByCat['Other'] || 0) + tx.amount;
      }
    }

    const total = Object.values(totalsByCat).reduce((sum, val) => sum + val, 0);
    const radius = 62;
    const circumference = 2 * Math.PI * radius;

    let cumulative = 0;
    const computed = SPENDING_CATEGORIES.map((cat) => {
      const value = totalsByCat[cat.name] || 0;
      const pct = total > 0 ? (value / total) * 100 : 0;
      const dashLength = total > 0 ? (value / total) * circumference : 0;
      const offset = -cumulative;
      cumulative += dashLength;

      return {
        ...cat,
        value,
        pct,
        dashLength,
        offset,
        circumference,
      };
    });

    return { segments: computed, totalSpent: total };
  }, [transactions]);

  const activeSegment = segments.find((s) => s.name === hoveredCategory) || null;

  return (
    <div className="flex h-full flex-col justify-between rounded-2xl border border-blue-500/25 bg-[#0F1623] p-5 shadow-[0_0_30px_-15px_rgba(59,130,246,0.3)]">
      <div>
        <p className="text-xs font-semibold tracking-wider text-cyan-300 uppercase">
          Category Mix
        </p>
        <h3 className="mt-1 text-base font-bold text-white">
          Spendings Breakdown
        </h3>
      </div>

      {/* Ring Chart */}
      <div className="my-4 flex items-center justify-center">
        <div className="relative flex h-44 w-44 items-center justify-center">
          <svg viewBox="0 0 160 160" className="h-full w-full -rotate-90 overflow-visible">
            <circle
              cx="80"
              cy="80"
              r="62"
              fill="none"
              stroke="#1E293B"
              strokeWidth="15"
            />
            {segments.map((seg) => {
              if (seg.value <= 0) return null;
              const isHighlighted = hoveredCategory === seg.name;
              return (
                <circle
                  key={seg.name}
                  cx="80"
                  cy="80"
                  r="62"
                  fill="none"
                  stroke={seg.color}
                  strokeWidth={isHighlighted ? 18 : 15}
                  strokeDasharray={`${Math.max(seg.dashLength - 3, 2)} ${seg.circumference}`}
                  strokeDashoffset={seg.offset}
                  strokeLinecap="round"
                  onMouseEnter={() => setHoveredCategory(seg.name)}
                  onMouseLeave={() => setHoveredCategory(null)}
                  style={{
                    filter: `drop-shadow(0 0 ${isHighlighted ? '10px' : '5px'} ${seg.glow})`,
                  }}
                  className="cursor-pointer transition-all duration-200"
                />
              );
            })}
          </svg>

          {/* Center Total */}
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="text-[11px] font-medium text-slate-400">
              {activeSegment ? activeSegment.name : 'Total Spent'}
            </span>
            <span className="mt-0.5 text-lg font-extrabold tracking-tight text-white">
              {formatMoney(activeSegment ? activeSegment.value : totalSpent)}
            </span>
            {activeSegment && (
              <span className="text-[11px] font-semibold text-cyan-300">
                {activeSegment.pct.toFixed(1)}%
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Category Legend */}
      <div className="space-y-2">
        {segments.map((seg) => (
          <div
            key={seg.name}
            onMouseEnter={() => setHoveredCategory(seg.name)}
            onMouseLeave={() => setHoveredCategory(null)}
            className={`flex cursor-pointer items-center justify-between rounded-lg px-2 py-1 text-xs transition ${
              hoveredCategory === seg.name ? 'bg-slate-800/70' : ''
            }`}
          >
            <span className="flex items-center gap-2 text-slate-300">
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{
                  backgroundColor: seg.color,
                  boxShadow: `0 0 8px ${seg.glow}`,
                }}
              />
              {seg.name}
            </span>
            <span className="font-semibold text-white">
              {formatMoney(seg.value)}{' '}
              <span className="text-[11px] font-normal text-slate-400">
                ({Math.round(seg.pct)}%)
              </span>
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
