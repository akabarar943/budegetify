import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowUpRight,
  Coins,
  PiggyBank,
  Sparkles,
  TrendingUp,
} from 'lucide-react';

const CURRENCY_SYMBOL_MAP = {
  INR: '₹',
  USD: '$',
  EUR: '€',
};

const CATEGORY_STREAMS = [
  {
    id: 'all',
    label: 'All Streams',
    ringLabel: 'Monthly Savings',
    percent: 76,
    baseBalance: 248650,
    monthlyDelta: 46800,
    spendLimitUsed: 42,
    note: '+18.4% savings velocity this month',
  },
  {
    id: 'investments',
    label: 'Investments',
    ringLabel: 'SIP & Index Auto-Save',
    percent: 84,
    baseBalance: 164200,
    monthlyDelta: 28500,
    spendLimitUsed: 18,
    note: 'Auto-invested before discretionary spend',
  },
  {
    id: 'upi',
    label: 'UPI & Dining',
    ringLabel: 'Budget Headroom',
    percent: 68,
    baseBalance: 38450,
    monthlyDelta: 11200,
    spendLimitUsed: 54,
    note: 'Chai, cabs & dining tracked in real time',
  },
  {
    id: 'vaults',
    label: 'Goal Vaults',
    ringLabel: 'Emergency Runway',
    percent: 91,
    baseBalance: 46000,
    monthlyDelta: 7100,
    spendLimitUsed: 12,
    note: 'Locked milestone · 6.2 months runway',
  },
];

function SavingsRing({ percent, label, size = 84 }) {
  const strokeWidth = 7;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (percent / 100) * circumference;

  return (
    <div className="flex flex-col items-center gap-1.5">
      <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="-rotate-90 overflow-visible">
          <defs>
            <linearGradient id="ringBlueGrad" x1="0%" y1="0%" x2="100%" y2="100%">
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
            stroke="rgba(30,41,59,0.9)"
            strokeWidth={strokeWidth}
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="url(#ringBlueGrad)"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            className="transition-all duration-700 ease-out drop-shadow-[0_0_8px_rgba(34,211,238,0.75)]"
          />
        </svg>
        <span className="absolute text-sm font-extrabold text-white">
          {percent}%
        </span>
      </div>
      <span className="text-[11px] font-medium text-slate-400">{label}</span>
    </div>
  );
}

/**
 * Interactive animated money-management dashboard preview for the left hero showcase.
 */
export default function HeroDashboardPreview({ currencyCode = 'INR' }) {
  const [activeCategory, setActiveCategory] = useState('all');
  const [tickerOffset, setTickerOffset] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      setTickerOffset((prev) => (prev + 1) % 4);
    }, 2200);
    return () => clearInterval(id);
  }, []);

  const stream = useMemo(
    () =>
      CATEGORY_STREAMS.find((c) => c.id === activeCategory) || CATEGORY_STREAMS[0],
    [activeCategory]
  );

  const symbol = CURRENCY_SYMBOL_MAP[currencyCode] || '₹';

  const formatMoney = (inrValue) => {
    const liveAdjusted = inrValue + tickerOffset * 340;
    if (currencyCode === 'INR') {
      return `${symbol}${liveAdjusted.toLocaleString('en-IN')}`;
    }
    const converted = Math.round(liveAdjusted / 18);
    return `${symbol}${converted.toLocaleString('en-US')}`;
  };

  return (
    <div className="relative rounded-2xl border border-blue-500/30 bg-slate-900/75 p-5 shadow-[0_0_45px_-10px_rgba(59,130,246,0.3)] backdrop-blur-md sm:p-6">
      {/* Top Bar: Live Ticker Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="relative flex h-2.5 w-2.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-cyan-400 opacity-75" />
            <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-cyan-300 shadow-[0_0_10px_#22d3ee]" />
          </span>
          <span className="text-xs font-semibold tracking-wider text-cyan-300 uppercase">
            Live Wealth Command Preview
          </span>
        </div>

        <span className="inline-flex items-center gap-1 rounded-full border border-blue-400/30 bg-blue-500/10 px-2.5 py-1 text-[11px] font-semibold text-blue-200">
          <Sparkles className="h-3 w-3 text-cyan-300" />
          Auto-Sync Active
        </span>
      </div>

      {/* Category Pills */}
      <div
        className="mt-4 flex flex-wrap gap-2"
        role="group"
        aria-label="Preview finance categories"
      >
        {CATEGORY_STREAMS.map((item) => {
          const isActive = item.id === activeCategory;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveCategory(item.id)}
              className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                isActive
                  ? 'bg-gradient-to-r from-blue-400 via-cyan-300 to-blue-600 text-slate-950 shadow-[0_0_16px_rgba(56,189,248,0.45)]'
                  : 'border border-blue-500/25 bg-slate-950/70 text-slate-300 hover:border-cyan-400/50 hover:text-cyan-200'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      {/* Main Ticker + Savings Rings Grid */}
      <div className="mt-5 grid gap-5 sm:grid-cols-[1.2fr_1fr] sm:items-center">
        {/* Live Balance Ticker + Sparkline */}
        <div className="rounded-xl border border-blue-500/20 bg-[#070B14]/90 p-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-xs text-slate-400">Tracked Net Balance</p>
              <p className="mt-1 text-2xl font-extrabold tracking-tight text-white transition-all duration-500 sm:text-3xl">
                {formatMoney(stream.baseBalance)}
              </p>
            </div>
            <span className="inline-flex items-center gap-0.5 rounded-lg border border-cyan-400/30 bg-cyan-400/10 px-2 py-1 text-xs font-bold text-cyan-300">
              <ArrowUpRight className="h-3.5 w-3.5" />
              +{formatMoney(stream.monthlyDelta)}
            </span>
          </div>

          <p className="mt-2 flex items-center gap-1.5 text-xs text-blue-200/80">
            <TrendingUp className="h-3.5 w-3.5 text-cyan-300" />
            <span>{stream.note}</span>
          </p>

          {/* Animated SVG Growth Line */}
          <div className="mt-4 h-16 w-full">
            <svg
              viewBox="0 0 240 60"
              className="h-full w-full overflow-visible"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id="heroChartLine" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#60a5fa" />
                  <stop offset="50%" stopColor="#67e8f9" />
                  <stop offset="100%" stopColor="#2563eb" />
                </linearGradient>
                <linearGradient id="heroChartArea" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#22d3ee" stopOpacity="0.28" />
                  <stop offset="100%" stopColor="#2563eb" stopOpacity="0" />
                </linearGradient>
              </defs>
              <path
                d="M4 52 C 36 48, 56 36, 86 38 C 118 40, 142 20, 174 22 C 198 24, 216 11, 234 6 L 234 58 L 4 58 Z"
                fill="url(#heroChartArea)"
              />
              <path
                d="M4 52 C 36 48, 56 36, 86 38 C 118 40, 142 20, 174 22 C 198 24, 216 11, 234 6"
                fill="none"
                stroke="url(#heroChartLine)"
                strokeWidth="2.8"
                strokeLinecap="round"
                className="animate-budgetify-line drop-shadow-[0_0_8px_rgba(34,211,238,0.8)]"
              />
              <circle
                cx="234"
                cy="6"
                r="4"
                className="fill-cyan-300 drop-shadow-[0_0_10px_rgba(34,211,238,1)]"
              />
            </svg>
          </div>
        </div>

        {/* Animated Savings Rings */}
        <div className="flex flex-col justify-between gap-4 rounded-xl border border-blue-500/20 bg-[#070B14]/90 p-4">
          <div className="flex items-center justify-around gap-3">
            <SavingsRing percent={stream.percent} label={stream.ringLabel} size={86} />
            <SavingsRing
              percent={100 - stream.spendLimitUsed}
              label="Spend Safe"
              size={74}
            />
          </div>

          <div className="flex items-center justify-between border-t border-slate-800/90 pt-3 text-[11px] text-slate-400">
            <span className="inline-flex items-center gap-1.5 text-slate-300">
              <PiggyBank className="h-3.5 w-3.5 text-cyan-300" />
              Goal-Lock Active
            </span>
            <span className="animate-budgetify-float inline-flex items-center gap-1 font-semibold text-cyan-300">
              <Coins className="h-3.5 w-3.5" />
              Zero Leaks
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
