import React, { useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import {
  Bell,
  Calendar,
  LayoutDashboard,
  LogOut,
  Menu,
  PiggyBank,
  Plus,
  PlusCircle,
  Receipt,
  Settings,
  Sparkles,
  TrendingUp,
  Wallet,
  X,
} from 'lucide-react';
import AddEntryModal from '../components/dashboard/AddEntryModal';
import AlertToastContainer from '../components/dashboard/AlertToastContainer';
import { useBudget } from '../context/BudgetContext';
import { MONTH_OPTIONS } from '../data/dashboardData';

const NAV_LINKS = [
  { to: '/dashboard', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/dashboard/transactions', label: 'Add Transactions', icon: PlusCircle },
  { to: '/dashboard/income', label: 'Income', icon: TrendingUp },
  { to: '/dashboard/expenses', label: 'Expenses', icon: Receipt },
  { to: '/dashboard/budget-savings', label: 'Budget & Savings', icon: PiggyBank },
  { to: '/dashboard/insights', label: 'Insights', icon: Sparkles },
  { to: '/dashboard/notifications', label: 'Notifications', icon: Bell, showBadge: true },
  { to: '/dashboard/settings', label: 'Settings', icon: Settings },
];

/**
 * Shared persistent left-sidebar + top header layout for all /dashboard/* routes.
 */
export default function DashboardLayout() {
  const {
    user,
    currencyMeta,
    selectedMonth,
    setSelectedMonth,
    periodKey,
    accounts,
    personalRules,
    savePersonalRule,
    addTransaction,
    unreadCount,
    onLogout,
  } = useBudget();

  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  const displayName = user?.fullName || 'Investor';

  return (
    <div className="flex min-h-screen bg-[#050505] text-slate-100">
      {/* Subtle Ambient Background Glow */}
      <div
        className="pointer-events-none fixed -top-40 left-1/3 h-96 w-96 rounded-full bg-blue-600/10 blur-[140px]"
        aria-hidden="true"
      />

      {/* Mobile Drawer Backdrop */}
      {mobileSidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/75 backdrop-blur-xs lg:hidden"
          onClick={() => setMobileSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Persistent Left Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 shrink-0 flex-col justify-between border-r border-blue-500/20 bg-[#080C14]/95 px-4 py-6 backdrop-blur-md transition-transform duration-200 lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 ${
          mobileSidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div>
          {/* Shiny Blue Budgetify Logo */}
          <div className="flex items-center justify-between px-2">
            <NavLink
              to="/dashboard"
              onClick={() => setMobileSidebarOpen(false)}
              className="flex items-center gap-2.5 focus:outline-none"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-blue-400/40 bg-slate-900 shadow-[0_0_18px_rgba(56,189,248,0.35)]">
                <Wallet className="h-4 w-4 text-cyan-300 drop-shadow-[0_0_8px_rgba(34,211,238,0.85)]" />
              </span>
              <span className="bg-gradient-to-r from-blue-400 via-cyan-300 to-blue-600 bg-clip-text text-xl font-extrabold tracking-tight text-transparent drop-shadow-[0_0_14px_rgba(34,211,238,0.45)]">
                Budgetify
              </span>
            </NavLink>

            <button
              type="button"
              onClick={() => setMobileSidebarOpen(false)}
              className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white lg:hidden"
              aria-label="Close sidebar"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* 6 Sidebar Route Links */}
          <nav className="mt-8 space-y-1.5" aria-label="Dashboard navigation">
            {NAV_LINKS.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={() => setMobileSidebarOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${
                      isActive
                        ? 'bg-gradient-to-r from-blue-400 via-cyan-300 to-blue-600 text-slate-950 shadow-[0_0_20px_rgba(56,189,248,0.38)]'
                        : 'text-slate-400 hover:bg-blue-500/10 hover:text-cyan-200'
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      <span className="flex items-center gap-3">
                        <Icon className="h-4 w-4 shrink-0" />
                        <span>{item.label}</span>
                      </span>

                      {item.showBadge && unreadCount > 0 && (
                        <span
                          className={`inline-flex min-w-[20px] items-center justify-center rounded-full px-1.5 py-0.5 text-[10px] font-extrabold ${
                            isActive
                              ? 'bg-slate-950 text-cyan-300'
                              : 'bg-gradient-to-r from-blue-400 to-cyan-300 text-slate-950 shadow-[0_0_12px_rgba(34,211,238,0.75)]'
                          }`}
                        >
                          {unreadCount}
                        </span>
                      )}
                    </>
                  )}
                </NavLink>
              );
            })}
          </nav>
        </div>

        {/* Bottom User Summary & Logout */}
        <div className="space-y-3 border-t border-blue-500/15 pt-4">
          <div className="rounded-xl border border-blue-500/20 bg-[#0F1623] px-3 py-2.5">
            <div className="flex items-center justify-between gap-2">
              <p className="truncate text-xs font-semibold text-white">
                {displayName}
              </p>
              <span className="rounded-md border border-cyan-400/30 bg-cyan-400/10 px-1.5 py-0.5 text-[10px] font-bold text-cyan-300">
                {currencyMeta.code}
              </span>
            </div>
            <p className="mt-0.5 truncate text-[11px] text-slate-400">
              {user?.email || 'member@budgetify.app'}
            </p>
          </div>

          <button
            type="button"
            onClick={onLogout}
            className="flex w-full items-center gap-3 rounded-xl border border-slate-800 bg-slate-950/70 px-3.5 py-2.5 text-sm font-semibold text-slate-300 transition hover:border-rose-400/40 hover:bg-rose-500/10 hover:text-rose-300"
          >
            <LogOut className="h-4 w-4" />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Column */}
      <div className="relative z-10 flex min-w-0 flex-1 flex-col">
        {/* Top Header */}
        <header className="sticky top-0 z-30 flex flex-wrap items-center justify-between gap-4 border-b border-blue-500/20 bg-[#050505]/85 px-4 py-4 backdrop-blur-md sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileSidebarOpen(true)}
              className="inline-flex rounded-xl border border-blue-500/30 bg-[#0F1623] p-2 text-slate-200 hover:border-cyan-400/60 lg:hidden"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div>
              <h1 className="text-lg font-bold tracking-tight text-white sm:text-xl">
                Welcome back,{' '}
                <span className="bg-gradient-to-r from-blue-400 via-cyan-300 to-blue-500 bg-clip-text text-transparent">
                  {displayName}
                </span>
              </h1>
              <p className="text-xs text-slate-400">
                Budgetify Command Center · {selectedMonth} · {currencyMeta.code} ({currencyMeta.symbol})
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Month Selector */}
            <div className="relative">
              <Calendar className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-cyan-300" />
              <select
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(e.target.value)}
                aria-label="Select month"
                className="appearance-none rounded-xl border border-blue-500/30 bg-[#0F1623] py-2 pr-8 pl-8 text-xs font-semibold text-slate-100 focus:border-cyan-400 focus:outline-none sm:text-sm"
              >
                {MONTH_OPTIONS.map((m) => (
                  <option key={m} value={m} className="bg-slate-900">
                    {m}
                  </option>
                ))}
              </select>
              <span className="pointer-events-none absolute top-1/2 right-2.5 -translate-y-1/2 text-[10px] text-slate-400">
                ▼
              </span>
            </div>

            {/* Quick + Add Entry Modal Trigger */}
            <button
              type="button"
              onClick={() => setIsAddModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-blue-400 via-cyan-300 to-blue-600 px-3.5 py-2 text-xs font-bold text-slate-950 shadow-[0_0_22px_rgba(56,189,248,0.45)] transition hover:brightness-110 sm:px-4 sm:text-sm"
            >
              <Plus className="h-4 w-4" />
              <span>Add Entry</span>
            </button>
          </div>
        </header>

        {/* Active Sub-Page Outlet */}
        <main className="mx-auto w-full max-w-[1440px] flex-1 p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>

      {/* Top-Right In-App Alert Toasts */}
      <AlertToastContainer />

      {/* Quick + Add Entry Modal with Auto-Categorisation */}
      <AddEntryModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onAddEntry={addTransaction}
        accounts={accounts}
        personalRules={personalRules}
        onSaveRule={savePersonalRule}
        currencySymbol={currencyMeta.symbol}
        defaultDate={`${periodKey}-15`}
      />
    </div>
  );
}
