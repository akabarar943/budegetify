import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  Bell,
  CalendarClock,
  Check,
  CheckCheck,
  ShieldAlert,
  Sparkles,
  X,
} from 'lucide-react';
import { useBudget } from '../../context/BudgetContext';

function getNotificationStyle(category, alertType) {
  if (alertType === 'Combined Budget & Floor Alert') {
    return {
      icon: ShieldAlert,
      badge: 'border-rose-400/45 bg-rose-500/15 text-rose-200',
      iconBox: 'border-rose-400/40 bg-rose-500/15 text-rose-300',
    };
  }
  if (alertType === 'Savings-Floor Alert') {
    return {
      icon: ShieldAlert,
      badge: 'border-amber-400/45 bg-amber-400/15 text-amber-200',
      iconBox: 'border-amber-400/40 bg-amber-400/15 text-amber-300',
    };
  }
  switch (category) {
    case 'Budget Alerts':
      return {
        icon: AlertTriangle,
        badge: 'border-cyan-400/45 bg-cyan-400/15 text-cyan-200',
        iconBox: 'border-cyan-400/40 bg-cyan-400/15 text-cyan-300',
      };
    case 'Savings Milestones':
      return {
        icon: Sparkles,
        badge: 'border-emerald-400/40 bg-emerald-400/10 text-emerald-300',
        iconBox: 'border-emerald-400/35 bg-emerald-400/10 text-emerald-300',
      };
    default:
      return {
        icon: CalendarClock,
        badge: 'border-cyan-400/40 bg-cyan-400/10 text-cyan-300',
        iconBox: 'border-blue-400/35 bg-blue-500/10 text-cyan-300',
      };
  }
}

/**
 * Page 5 — Notifications (/dashboard/notifications)
 * Persistent dark-glass alert feed displaying Alert Type Badge, Current Totals,
 * Configured Threshold, Exact Timestamp, and Clickable Breakdown Report Link.
 */
export default function NotificationsPage() {
  const {
    notifications,
    unreadCount,
    formatMoney,
    markNotificationRead,
    markAllNotificationsRead,
    dismissNotification,
  } = useBudget();

  const [readFilter, setReadFilter] = useState('all'); // 'all' | 'unread'
  const [categoryFilter, setCategoryFilter] = useState('All');

  const categories = [
    'All',
    'Budget Alerts',
    'SIP & Bill Reminders',
    'Savings Milestones',
  ];

  const filtered = useMemo(() => {
    return notifications.filter((item) => {
      if (readFilter === 'unread' && item.read) return false;
      if (categoryFilter !== 'All' && item.category !== categoryFilter) {
        return false;
      }
      return true;
    });
  }, [notifications, readFilter, categoryFilter]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold tracking-tight text-white">
            Notifications &amp; Alerts
          </h2>
          <p className="mt-1 text-sm text-slate-400">
            Deduplicated Spending Warning and Savings-Floor alerts appear here
            with exact thresholds, snapshots, and report links.
          </p>
        </div>

        <button
          type="button"
          onClick={markAllNotificationsRead}
          disabled={unreadCount === 0}
          className="inline-flex items-center gap-2 rounded-xl border border-blue-500/30 bg-[#0F1623] px-4 py-2 text-xs font-semibold text-cyan-300 transition hover:border-cyan-400/60 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <CheckCheck className="h-4 w-4" />
          Mark all as read ({unreadCount})
        </button>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-blue-500/25 bg-[#0F1623] p-4">
        <div className="flex items-center gap-2">
          {['all', 'unread'].map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setReadFilter(tab)}
              className={`rounded-xl px-3.5 py-1.5 text-xs font-bold capitalize transition ${
                readFilter === tab
                  ? 'bg-gradient-to-r from-blue-400 via-cyan-300 to-blue-600 text-slate-950 shadow-[0_0_14px_rgba(56,189,248,0.4)]'
                  : 'border border-slate-700/80 bg-[#080D17] text-slate-300 hover:border-blue-400/50'
              }`}
            >
              {tab === 'unread'
                ? `Unread (${unreadCount})`
                : `All (${notifications.length})`}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoryFilter(cat)}
              className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                categoryFilter === cat
                  ? 'border border-cyan-400/60 bg-cyan-400/15 text-cyan-200'
                  : 'border border-slate-800 bg-[#080D17] text-slate-400 hover:text-slate-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Alerts List */}
      <div className="space-y-3">
        {filtered.map((item) => {
          const style = getNotificationStyle(item.category, item.alertType);
          const Icon = style.icon;
          const hasBudgetDetails =
            typeof item.totalExpensesSnapshot === 'number' &&
            typeof item.remainingBalanceSnapshot === 'number';

          return (
            <article
              key={item.id}
              className={`flex flex-col justify-between gap-4 rounded-2xl border p-5 backdrop-blur-md transition sm:flex-row sm:items-start ${
                item.read
                  ? 'border-blue-500/15 bg-[#0F1623]/70 opacity-85'
                  : 'border-cyan-400/45 bg-[#0F1623] shadow-[0_0_24px_-8px_rgba(34,211,238,0.28)]'
              }`}
            >
              <div className="flex flex-1 items-start gap-4">
                <span
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${style.iconBox}`}
                >
                  <Icon className="h-5 w-5" />
                </span>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold ${style.badge}`}
                    >
                      {item.alertType || item.category}
                    </span>
                    <span className="text-[11px] text-slate-400">
                      {item.timestamp}
                    </span>
                    {!item.read && (
                      <span className="h-2 w-2 rounded-full bg-cyan-300 shadow-[0_0_8px_#22d3ee]" />
                    )}
                  </div>

                  <h3 className="mt-1.5 text-sm font-bold text-white sm:text-base">
                    {item.title}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-300 sm:text-sm">
                    {item.message}
                  </p>

                  {hasBudgetDetails && (
                    <div className="mt-3 grid grid-cols-1 gap-2 rounded-xl border border-blue-500/20 bg-[#080D17] p-3 text-xs sm:grid-cols-3">
                      <div>
                        <span className="text-slate-400">Total Expenses: </span>
                        <strong className="text-white">
                          {formatMoney(item.totalExpensesSnapshot)}
                        </strong>
                      </div>
                      <div>
                        <span className="text-slate-400">Remaining Balance: </span>
                        <strong className="text-cyan-300">
                          {formatMoney(item.remainingBalanceSnapshot)}
                        </strong>
                      </div>
                      <div>
                        <span className="text-slate-400">Threshold: </span>
                        <strong className="text-amber-200">
                          {item.thresholdText}
                        </strong>
                      </div>
                    </div>
                  )}

                  {item.reportPath && (
                    <div className="mt-3">
                      <Link
                        to={item.reportPath}
                        onClick={() => markNotificationRead(item.id)}
                        className="inline-flex items-center gap-1.5 text-xs font-bold text-cyan-300 transition hover:text-cyan-200 hover:underline"
                      >
                        <span>View Breakdown Report</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  )}
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-2 self-end sm:self-start">
                {!item.read && (
                  <button
                    type="button"
                    onClick={() => markNotificationRead(item.id)}
                    className="inline-flex items-center gap-1 rounded-lg border border-blue-500/30 bg-[#080D17] px-3 py-1.5 text-xs font-semibold text-cyan-300 transition hover:border-cyan-400/60"
                  >
                    <Check className="h-3.5 w-3.5" />
                    Mark read
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => dismissNotification(item.id)}
                  className="rounded-lg border border-slate-700/80 bg-[#080D17] p-1.5 text-slate-400 transition hover:border-rose-400/50 hover:text-rose-300"
                  aria-label={`Dismiss ${item.title}`}
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </article>
          );
        })}

        {filtered.length === 0 && (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-blue-500/20 bg-[#0F1623] py-12 text-center">
            <Bell className="h-8 w-8 text-slate-500" />
            <p className="mt-3 text-sm font-semibold text-slate-300">
              No notifications in this view
            </p>
            <p className="mt-1 text-xs text-slate-500">
              You&apos;re all caught up on alerts, bills, and milestones.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
