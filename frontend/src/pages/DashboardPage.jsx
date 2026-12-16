import React, { useMemo, useState } from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  Calendar,
  Car,
  CreditCard,
  Gem,
  Landmark,
  LayoutDashboard,
  LogOut,
  Menu,
  Plus,
  Receipt,
  Repeat,
  ShoppingBag,
  TrendingUp,
  Utensils,
  Wallet,
  X,
  Zap,
} from 'lucide-react';
import CashflowBarChart from '../components/dashboard/CashflowBarChart';
import SpendingsDonutChart from '../components/dashboard/SpendingsDonutChart';
import BillsCalendarCard from '../components/dashboard/BillsCalendarCard';
import AddEntryModal from '../components/dashboard/AddEntryModal';
import {
  INITIAL_ACCOUNTS,
  INITIAL_MONTHLY_CASHFLOW,
  INITIAL_TRANSACTIONS,
  MONTH_OPTIONS,
  formatINR,
} from '../data/dashboardData';

const SIDEBAR_TABS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'income', label: 'Income', icon: TrendingUp },
  { id: 'spendings', label: 'Spendings', icon: Receipt },
  { id: 'bank-accounts', label: 'Bank Accounts', icon: Landmark },
  { id: 'investments', label: 'Investments', icon: Gem },
];

const MONTHLY_BUDGET_LIMIT = 40000;

function getTransactionIcon(category, type) {
  if (type === 'income') return ArrowDownLeft;
  if (type === 'investment') return Gem;
  switch (category) {
    case 'Food & Dining':
      return Utensils;
    case 'Transport':
      return Car;
    case 'Bills & Utilities':
      return Zap;
    case 'Shopping':
      return ShoppingBag;
    case 'Subscriptions':
      return Repeat;
    default:
      return CreditCard;
  }
}

/**
 * Post-Login Budgetify Modular Dark-Mode Bento Dashboard (/dashboard)
 */
export default function DashboardPage({ user, onLogout }) {
  const [activeTab, setActiveTab] = useState('overview');
  const [selectedMonth, setSelectedMonth] = useState(MONTH_OPTIONS[0]);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  const [accounts, setAccounts] = useState(INITIAL_ACCOUNTS);
  const [transactions, setTransactions] = useState(INITIAL_TRANSACTIONS);
  const [monthlyCashflow, setMonthlyCashflow] = useState(INITIAL_MONTHLY_CASHFLOW);

  const displayName = user?.fullName || 'Investor';

  // Derive live KPI metrics directly from state
  const { bankTotal, investmentTotal, monthIncome, monthSpendings, budgetPercent } =
    useMemo(() => {
      const bankSum = accounts
        .filter((a) => a.kind === 'bank')
        .reduce((sum, a) => sum + a.balance, 0);
      const investSum = accounts
        .filter((a) => a.kind === 'investment')
        .reduce((sum, a) => sum + a.balance, 0);

      const incomeSum = transactions
        .filter((t) => t.type === 'income')
        .reduce((sum, t) => sum + t.amount, 0);
      const spendSum = transactions
        .filter((t) => t.type === 'spending')
        .reduce((sum, t) => sum + t.amount, 0);

      const pct = Math.min(100, Math.round((spendSum / MONTHLY_BUDGET_LIMIT) * 100));

      return {
        bankTotal: bankSum,
        investmentTotal: investSum,
        monthIncome: incomeSum,
        monthSpendings: spendSum,
        budgetPercent: pct,
      };
    }, [accounts, transactions]);

  const handleAddEntry = (entry) => {
    setTransactions((prev) => [entry, ...prev]);

    setAccounts((prev) =>
      prev.map((acc) => {
        if (acc.id !== entry.accountId) return acc;
        if (entry.type === 'income' || entry.type === 'investment') {
          return { ...acc, balance: acc.balance + entry.amount };
        }
        return { ...acc, balance: Math.max(0, acc.balance - entry.amount) };
      })
    );

    if (entry.type === 'income' || entry.type === 'spending') {
      setMonthlyCashflow((prev) =>
        prev.map((item) => {
          if (item.month !== 'Dec') return item;
          return {
            ...item,
            income:
              entry.type === 'income' ? item.income + entry.amount : item.income,
            spendings:
              entry.type === 'spending'
                ? item.spendings + entry.amount
                : item.spendings,
          };
        })
      );
    }
  };

  const defaultModalType =
    activeTab === 'income'
      ? 'income'
      : activeTab === 'investments'
      ? 'investment'
      : 'spending';

  const visibleTransactions = useMemo(() => {
    if (activeTab === 'income') {
      return transactions.filter((t) => t.type === 'income');
    }
    if (activeTab === 'spendings') {
      return transactions.filter((t) => t.type === 'spending');
    }
    if (activeTab === 'investments') {
      return transactions.filter((t) => t.type === 'investment');
    }
    return transactions;
  }, [activeTab, transactions]);

  return (
    <div className="flex min-h-screen bg-[#050505] text-slate-100">
      {/* Subtle Ambient Background Glow */}
      <div
        className="pointer-events-none fixed -top-40 left-1/3 h-96 w-96 rounded-full bg-blue-600/10 blur-[140px]"
        aria-hidden="true"
      />

      {/* Mobile Sidebar Backdrop */}
      {mobileSidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/70 backdrop-blur-xs lg:hidden"
          onClick={() => setMobileSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Left Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col justify-between border-r border-blue-500/20 bg-[#080C14]/95 px-4 py-6 backdrop-blur-md transition-transform duration-200 lg:static lg:translate-x-0 ${
          mobileSidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div>
          {/* Shiny Blue Budgetify Logo */}
          <div className="flex items-center justify-between px-2">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-blue-400/40 bg-slate-900 shadow-[0_0_18px_rgba(56,189,248,0.35)]">
                <Wallet className="h-4 w-4 text-cyan-300 drop-shadow-[0_0_8px_rgba(34,211,238,0.85)]" />
              </span>
              <span className="bg-gradient-to-r from-blue-400 via-cyan-300 to-blue-600 bg-clip-text text-xl font-extrabold tracking-tight text-transparent drop-shadow-[0_0_14px_rgba(34,211,238,0.45)]">
                Budgetify
              </span>
            </div>

            <button
              type="button"
              onClick={() => setMobileSidebarOpen(false)}
              className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white lg:hidden"
              aria-label="Close sidebar"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Navigation Tabs */}
          <nav className="mt-8 space-y-1.5" aria-label="Dashboard navigation">
            {SIDEBAR_TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(tab.id);
                    setMobileSidebarOpen(false);
                  }}
                  className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${
                    isActive
                      ? 'bg-gradient-to-r from-blue-400 via-cyan-300 to-blue-600 text-slate-950 shadow-[0_0_20px_rgba(56,189,248,0.38)]'
                      : 'text-slate-400 hover:bg-blue-500/10 hover:text-cyan-200'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom User Profile + Logout */}
        <div className="space-y-3 border-t border-blue-500/15 pt-4">
          <div className="rounded-xl border border-blue-500/20 bg-[#0F1623] px-3 py-2.5">
            <p className="truncate text-xs font-semibold text-white">
              {displayName}
            </p>
            <p className="truncate text-[11px] text-slate-400">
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

      {/* Main Content Area */}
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
                Your live financial command center · {selectedMonth}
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

            {/* Glowing Electric-Blue + Add Entry Button */}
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

        {/* Dashboard Body */}
        <main className="mx-auto w-full max-w-[1440px] flex-1 space-y-6 p-4 sm:p-6 lg:p-8">
          {/* TOP ROW — 4 Core KPI Summary Cards */}
          <section
            aria-label="Core KPI summary"
            className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
          >
            {/* KPI 1: Bank Accounts */}
            <div className="rounded-2xl border border-blue-500/25 bg-[#0F1623] p-5 transition hover:border-blue-400/50 hover:shadow-[0_0_24px_rgba(59,130,246,0.2)]">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold tracking-wider text-slate-400 uppercase">
                  Bank Accounts
                </span>
                <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-blue-400/30 bg-blue-500/10 text-cyan-300">
                  <Landmark className="h-4 w-4" />
                </span>
              </div>
              <p className="mt-3 text-2xl font-extrabold tracking-tight text-white">
                {formatINR(bankTotal)}
              </p>
              <p className="mt-1.5 text-xs font-medium text-blue-300">
                3 Accounts Active
              </p>
            </div>

            {/* KPI 2: Income */}
            <div className="rounded-2xl border border-blue-500/25 bg-[#0F1623] p-5 transition hover:border-cyan-400/50 hover:shadow-[0_0_24px_rgba(34,211,238,0.2)]">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold tracking-wider text-slate-400 uppercase">
                  Income
                </span>
                <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-cyan-400/30 bg-cyan-400/10 text-cyan-300">
                  <TrendingUp className="h-4 w-4" />
                </span>
              </div>
              <p className="mt-3 text-2xl font-extrabold tracking-tight text-white">
                +{formatINR(monthIncome)}
              </p>
              <p className="mt-1.5 inline-flex items-center gap-1 text-xs font-semibold text-cyan-300">
                <ArrowUpRight className="h-3.5 w-3.5" />
                +8.4% vs last month
              </p>
            </div>

            {/* KPI 3: Spendings */}
            <div className="rounded-2xl border border-blue-500/25 bg-[#0F1623] p-5 transition hover:border-blue-400/50 hover:shadow-[0_0_24px_rgba(59,130,246,0.2)]">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold tracking-wider text-slate-400 uppercase">
                  Spendings
                </span>
                <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-blue-400/30 bg-blue-500/10 text-blue-300">
                  <Receipt className="h-4 w-4" />
                </span>
              </div>
              <p className="mt-3 text-2xl font-extrabold tracking-tight text-white">
                {formatINR(monthSpendings)}
              </p>
              <div className="mt-2 space-y-1.5">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-medium text-slate-400">
                    {budgetPercent}% of {formatINR(MONTHLY_BUDGET_LIMIT)} budget
                  </span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-blue-400 via-cyan-300 to-blue-600 shadow-[0_0_10px_rgba(56,189,248,0.65)] transition-all duration-500"
                    style={{ width: `${budgetPercent}%` }}
                  />
                </div>
              </div>
            </div>

            {/* KPI 4: Investments */}
            <div className="rounded-2xl border border-blue-500/25 bg-[#0F1623] p-5 transition hover:border-cyan-400/50 hover:shadow-[0_0_24px_rgba(34,211,238,0.2)]">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold tracking-wider text-slate-400 uppercase">
                  Investments
                </span>
                <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-cyan-300/35 bg-gradient-to-br from-blue-500/20 to-cyan-400/15 text-cyan-200">
                  <Gem className="h-4 w-4" />
                </span>
              </div>
              <p className="mt-3 text-2xl font-extrabold tracking-tight text-white">
                {formatINR(investmentTotal)}
              </p>
              <p className="mt-1.5 bg-gradient-to-r from-blue-400 via-cyan-300 to-blue-400 bg-clip-text text-xs font-bold text-transparent drop-shadow-[0_0_8px_rgba(34,211,238,0.45)]">
                +14.2% ROI
              </p>
            </div>
          </section>

          {/* Focused Tab Banner when viewing a specific sidebar section */}
          {activeTab !== 'overview' && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-cyan-400/30 bg-[#0F1623] px-5 py-3 text-xs">
              <span className="text-slate-300">
                Filtered view:{' '}
                <strong className="text-cyan-300 capitalize">
                  {activeTab.replace('-', ' ')}
                </strong>
              </span>
              <button
                type="button"
                onClick={() => setActiveTab('overview')}
                className="font-semibold text-blue-300 hover:text-cyan-300 hover:underline"
              >
                Show full Overview
              </button>
            </div>
          )}

          {/* MIDDLE ROW — Modular Analytics Grid (65% Left / 35% Right) */}
          <section className="grid grid-cols-1 gap-6 lg:grid-cols-[1.85fr_1fr]">
            {/* Left Card: Monthly Income vs. Spendings Bar Chart */}
            <CashflowBarChart
              data={monthlyCashflow}
              activeMonthLabel={selectedMonth}
            />

            {/* Right Card: Bank Accounts & Investments Quick Panel */}
            <div className="flex flex-col justify-between rounded-2xl border border-blue-500/25 bg-[#0F1623] p-5 shadow-[0_0_30px_-15px_rgba(59,130,246,0.3)] sm:p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold tracking-wider text-cyan-300 uppercase">
                    Linked Vaults
                  </p>
                  <h3 className="mt-1 text-lg font-bold text-white">
                    Accounts &amp; Portfolio
                  </h3>
                </div>
                <span className="rounded-full border border-blue-500/25 bg-slate-950/70 px-2.5 py-1 text-[11px] font-semibold text-blue-200">
                  Live Sync
                </span>
              </div>

              <div className="mt-5 space-y-3">
                {accounts.map((acc) => {
                  const Icon =
                    acc.id === 'investments'
                      ? Gem
                      : acc.id === 'upi'
                      ? Wallet
                      : Landmark;
                  return (
                    <div
                      key={acc.id}
                      className="flex items-center justify-between gap-3 rounded-xl border border-blue-500/20 bg-[#080D17] p-4 transition hover:border-cyan-400/45"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-blue-400/30 bg-blue-500/10 text-cyan-300">
                          <Icon className="h-4 w-4" />
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-white">
                            {acc.name}
                          </p>
                          <p className="truncate text-xs text-slate-400">
                            {acc.subtitle}
                          </p>
                        </div>
                      </div>

                      <div className="text-right">
                        <p className="text-sm font-extrabold text-white">
                          {formatINR(acc.balance)}
                        </p>
                        <span
                          className={`mt-1 inline-block rounded-full border px-2 py-0.5 text-[10px] font-semibold ${
                            acc.kind === 'investment'
                              ? 'border-cyan-400/35 bg-cyan-400/10 text-cyan-300'
                              : 'border-blue-500/25 bg-blue-500/10 text-blue-200'
                          }`}
                        >
                          {acc.tag}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-slate-800/80 pt-3 text-xs text-slate-400">
                <span>Combined Net Assets</span>
                <span className="font-bold text-cyan-300">
                  {formatINR(bankTotal + investmentTotal)}
                </span>
              </div>
            </div>
          </section>

          {/* BOTTOM ROW — 3-Column Modular Bento Grid */}
          <section className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            {/* Left Card: Upcoming Bills & Savings Milestones Calendar */}
            <BillsCalendarCard />

            {/* Center Card: Spendings Breakdown Donut Chart */}
            <SpendingsDonutChart transactions={transactions} />

            {/* Right Card: Recent Transactions Feed */}
            <div className="flex h-full flex-col rounded-2xl border border-blue-500/25 bg-[#0F1623] p-5 shadow-[0_0_30px_-15px_rgba(59,130,246,0.3)]">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold tracking-wider text-cyan-300 uppercase">
                    Ledger Feed
                  </p>
                  <h3 className="mt-1 text-base font-bold text-white">
                    Recent Transactions
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(true)}
                  className="rounded-lg border border-blue-500/30 bg-slate-950/70 px-2.5 py-1 text-[11px] font-semibold text-cyan-300 transition hover:border-cyan-400/60"
                >
                  + New
                </button>
              </div>

              <div className="mt-4 max-h-[340px] flex-1 space-y-2.5 overflow-y-auto pr-1">
                {visibleTransactions.map((tx) => {
                  const Icon = getTransactionIcon(tx.category, tx.type);
                  const isIncome = tx.type === 'income';
                  const isInvestment = tx.type === 'investment';

                  return (
                    <div
                      key={tx.id}
                      className="flex items-center justify-between gap-3 rounded-xl border border-slate-800/90 bg-[#080D17]/85 px-3.5 py-2.5 transition hover:border-blue-500/35"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <span
                          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border ${
                            isIncome
                              ? 'border-emerald-400/30 bg-emerald-400/10 text-emerald-300'
                              : isInvestment
                              ? 'border-cyan-400/30 bg-cyan-400/10 text-cyan-300'
                              : 'border-blue-500/25 bg-blue-500/10 text-blue-300'
                          }`}
                        >
                          <Icon className="h-4 w-4" />
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-xs font-semibold text-white sm:text-sm">
                            {tx.title}
                          </p>
                          <p className="truncate text-[11px] text-slate-400">
                            {tx.category} • {tx.date}
                          </p>
                        </div>
                      </div>

                      <span
                        className={`shrink-0 text-xs font-bold sm:text-sm ${
                          isIncome
                            ? 'text-emerald-300'
                            : isInvestment
                            ? 'text-cyan-300'
                            : 'text-rose-300'
                        }`}
                      >
                        {isIncome ? '+' : isInvestment ? '↗ ' : '-'}
                        {formatINR(tx.amount)}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>
        </main>
      </div>

      {/* Interactive + Add Entry Modal */}
      <AddEntryModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onAddEntry={handleAddEntry}
        accounts={accounts}
        defaultType={defaultModalType}
      />
    </div>
  );
}
