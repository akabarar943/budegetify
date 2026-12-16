import React, { useEffect, useRef, useState } from 'react';
import {
  Activity,
  ChevronDown,
  Gem,
  Landmark,
  Lock,
  Radar,
  Receipt,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Wallet,
} from 'lucide-react';

/**
 * Lightweight IntersectionObserver scroll-reveal wrapper.
 */
function RevealSection({ id, className = '', children }) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.unobserve(node);
        }
      },
      { threshold: 0.12 }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      id={id}
      ref={ref}
      className={`scroll-mt-24 reveal-section ${visible ? 'is-visible' : ''} ${className}`}
    >
      {children}
    </section>
  );
}

const FEATURE_CARDS = [
  {
    icon: Radar,
    title: 'Smart Expense Radar',
    badge: 'Auto-Tagging',
    copy: 'Auto-categorize every chai, cab, and subscription in seconds—zero spreadsheet headaches.',
  },
  {
    icon: Activity,
    title: 'AI-Powered Spend Pulse',
    badge: 'Real-Time Alerts',
    copy: 'Spot sneaky spending leaks before month-end with real-time visual trends.',
  },
  {
    icon: Lock,
    title: 'Goal-Lock Savings Vaults',
    badge: 'Milestone Engine',
    copy: "Turn 'I wish I could save' into automated milestones you can actually see grow.",
  },
];

const WALLET_PILLARS = [
  {
    id: 'income',
    name: 'Income',
    icon: TrendingUp,
    badge: '+₹65,000 / mo',
    badgeClass:
      'border-emerald-400/40 bg-emerald-400/10 text-emerald-300 shadow-[0_0_12px_rgba(52,211,153,0.22)]',
    iconClass: 'text-emerald-300',
    description:
      'Track every rupee coming in—salary, freelance payouts, and side inflows unified in one place.',
    summary: '+₹65,000 monthly inflow across salary & freelance streams',
  },
  {
    id: 'spendings',
    name: 'Spendings',
    icon: Receipt,
    badge: '-₹24,800 / mo',
    badgeClass: 'border-blue-400/35 bg-blue-500/15 text-blue-200',
    iconClass: 'text-blue-300',
    progressPercent: 62,
    progressLabel: '62% of ₹40,000 monthly limit',
    description:
      'Monitor daily expenses, UPI spends, and category limits before month-end surprises hit.',
    summary: '₹15,200 budget headroom remaining this month',
  },
  {
    id: 'bank-accounts',
    name: 'Bank Accounts',
    icon: Landmark,
    badge: '₹1,42,500 Total • 3 Linked',
    badgeClass: 'border-cyan-400/35 bg-cyan-400/10 text-cyan-200',
    iconClass: 'text-cyan-300',
    description:
      'View your savings, current, and digital wallet balances side-by-side in real time.',
    summary: '3 linked accounts synced: Savings, Current & UPI Reserve',
  },
  {
    id: 'investments',
    name: 'Investments',
    icon: Gem,
    badge: '₹85,400 • +14.2%',
    badgeClass:
      'border-cyan-300/40 bg-gradient-to-r from-blue-500/20 to-cyan-400/20 text-cyan-200',
    iconClass: 'text-cyan-200',
    description:
      'Keep tabs on your SIPs, mutual funds, and long-term portfolio growth right next to your cash flow.',
    summary: 'SIPs, mutual funds & equity growth tracked alongside cash flow',
  },
];

const FAQ_ITEMS = [
  {
    question: 'How does Budgetify keep my financial data secure?',
    answer:
      'All requests travel over 256-bit TLS encryption, passwords are salted and hashed with bcrypt, and sessions use signed JWT tokens. We never sell or share your personal transaction history with third-party advertisers.',
  },
  {
    question: 'Can I track expenses in multiple currencies besides INR?',
    answer:
      'Yes. You can pick INR (₹), USD ($), or EUR (€) as your primary ledger currency during Sign Up and track multi-currency cash flows in one unified analytics view.',
  },
  {
    question: 'Can I export my monthly budgets and reports?',
    answer:
      'Yes—generate clean CSV or PDF monthly cash-flow summaries, category breakdowns, and tax-ready expense statements in one click from your dashboard.',
  },
  {
    question: 'How do Shared Group Wallets stay separate from my personal balance?',
    answer:
      'Shared wallets live in an isolated ledger bucket so split bills, trips, and roommate costs never distort your personal savings rate or monthly budget health.',
  },
];

/**
 * Scroll-down SaaS sections (#features, #wallet, #finance-hub, #help + footer).
 */
export default function LandingSections({ onFocusAuth }) {
  const [selectedPillarId, setSelectedPillarId] = useState('income');
  const [monthlyExpense, setMonthlyExpense] = useState(35000);
  const [openFaqIndex, setOpenFaqIndex] = useState(0);

  const selectedPillar =
    WALLET_PILLARS.find((p) => p.id === selectedPillarId) || WALLET_PILLARS[0];
  const emergencyTarget = monthlyExpense * 6;

  return (
    <div className="relative z-10 mx-auto max-w-7xl space-y-24 px-4 pt-12 pb-16 sm:px-6 lg:space-y-32 lg:px-8">
      {/* SECTION 1 — #features */}
      <RevealSection id="features">
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-500/30 bg-blue-500/10 px-3 py-1 text-xs font-semibold tracking-wider text-cyan-300 uppercase">
            <Sparkles className="h-3.5 w-3.5" />
            Features
          </span>
          <h2 className="mt-4 bg-gradient-to-r from-blue-400 via-cyan-300 to-blue-600 bg-clip-text text-3xl font-extrabold tracking-tight text-transparent drop-shadow-[0_0_16px_rgba(34,211,238,0.35)] sm:text-4xl">
            Stop Guessing Where Your Money Goes.
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-400 sm:text-base">
            Designed to replace messy spreadsheets with clarity you can feel every
            single day.
          </p>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {FEATURE_CARDS.map((card) => {
            const Icon = card.icon;
            return (
              <article
                key={card.title}
                className="group relative rounded-2xl border border-blue-500/25 bg-slate-900/75 p-6 backdrop-blur-md transition duration-300 hover:-translate-y-1 hover:border-cyan-400/60 hover:shadow-[0_0_32px_rgba(34,211,238,0.22)]"
              >
                <div className="flex items-center justify-between">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-blue-400/35 bg-blue-500/15 text-cyan-300 transition group-hover:scale-105 group-hover:shadow-[0_0_16px_rgba(34,211,238,0.5)]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className="rounded-full border border-blue-500/25 bg-slate-950/80 px-2.5 py-0.5 text-[11px] font-semibold text-blue-300">
                    {card.badge}
                  </span>
                </div>
                <h3 className="mt-5 text-lg font-bold text-white transition group-hover:text-cyan-200">
                  {card.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-300">
                  {card.copy}
                </p>
              </article>
            );
          })}
        </div>
      </RevealSection>

      {/* SECTION 2 — #wallet */}
      <RevealSection id="wallet">
        <div className="rounded-3xl border border-blue-500/25 bg-slate-900/60 p-6 backdrop-blur-md sm:p-10">
          <div className="grid items-start gap-8 lg:grid-cols-12">
            {/* Left Intro & Live Selected Pillar Callout */}
            <div className="lg:col-span-4">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-500/30 bg-blue-500/10 px-3 py-1 text-xs font-semibold tracking-wider text-cyan-300 uppercase">
                <Wallet className="h-3.5 w-3.5" />
                Wallet Command Center
              </span>
              <h2 className="mt-4 bg-gradient-to-r from-blue-400 via-cyan-300 to-blue-600 bg-clip-text text-3xl font-extrabold tracking-tight text-transparent drop-shadow-[0_0_16px_rgba(34,211,238,0.35)] sm:text-4xl">
                Every Account. One Command Center.
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-slate-300 sm:text-base">
                Unify your monthly inflows, daily spendings, linked bank
                balances, and long-term investments inside one live financial
                command view.
              </p>

              <div className="mt-6 rounded-xl border border-cyan-400/30 bg-slate-950/85 p-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold tracking-wider text-cyan-300 uppercase">
                    {selectedPillar.name}
                  </span>
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${selectedPillar.badgeClass}`}
                  >
                    {selectedPillar.badge}
                  </span>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-slate-300">
                  {selectedPillar.summary}
                </p>
              </div>
            </div>

            {/* Right: Unified Net Command Balance Bar + 4 Pillar Cards */}
            <div className="space-y-4 lg:col-span-8">
              {/* Unified Net Command Balance Summary Header Bar */}
              <div className="flex flex-col justify-between gap-3 rounded-2xl border border-cyan-400/30 bg-slate-950/85 p-4 shadow-[0_0_24px_rgba(34,211,238,0.12)] sm:flex-row sm:items-center sm:px-5">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="relative flex h-2 w-2">
                      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-cyan-400 opacity-75" />
                      <span className="relative inline-flex h-2 w-2 rounded-full bg-cyan-300" />
                    </span>
                    <span className="text-[11px] font-semibold tracking-wider text-cyan-300 uppercase">
                      Net Command Balance
                    </span>
                  </div>
                  <p className="mt-1 bg-gradient-to-r from-blue-400 via-cyan-300 to-blue-500 bg-clip-text text-2xl font-extrabold tracking-tight text-transparent sm:text-3xl">
                    ₹2,68,100
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-slate-300 sm:justify-end">
                  <span className="rounded-lg border border-blue-500/25 bg-slate-900/90 px-2 py-1">
                    Bank <strong className="text-white">₹1,42,500</strong>
                  </span>
                  <span className="text-cyan-400">+</span>
                  <span className="rounded-lg border border-blue-500/25 bg-slate-900/90 px-2 py-1">
                    Investments <strong className="text-white">₹85,400</strong>
                  </span>
                  <span className="text-cyan-400">+</span>
                  <span className="rounded-lg border border-emerald-400/30 bg-emerald-400/10 px-2 py-1 text-emerald-200">
                    Income <strong>₹65,000</strong>
                  </span>
                  <span className="text-cyan-400">−</span>
                  <span className="rounded-lg border border-blue-400/30 bg-blue-500/10 px-2 py-1 text-blue-200">
                    Spendings <strong>₹24,800</strong>
                  </span>
                </div>
              </div>

              {/* 4 Core Pillar Cards */}
              <div className="grid gap-4 sm:grid-cols-2">
                {WALLET_PILLARS.map((pillar) => {
                  const Icon = pillar.icon;
                  const isSelected = pillar.id === selectedPillarId;
                  return (
                    <button
                      key={pillar.id}
                      type="button"
                      onClick={() => setSelectedPillarId(pillar.id)}
                      className={`group flex flex-col justify-between rounded-2xl border bg-slate-900/80 p-5 text-left backdrop-blur-md transition duration-200 hover:-translate-y-0.5 ${
                        isSelected
                          ? 'border-cyan-400/70 shadow-[0_0_28px_rgba(34,211,238,0.22)]'
                          : 'border-blue-500/30 hover:border-blue-400/60 hover:shadow-[0_0_24px_rgba(59,130,246,0.2)]'
                      }`}
                    >
                      <div>
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-blue-400/30 bg-slate-950/80 transition group-hover:border-cyan-400/50">
                            <Icon className={`h-5 w-5 ${pillar.iconClass}`} />
                          </span>
                          <span
                            className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${pillar.badgeClass}`}
                          >
                            {pillar.badge}
                          </span>
                        </div>

                        <h3 className="mt-4 text-base font-bold text-white transition group-hover:text-cyan-200">
                          {pillar.name}
                        </h3>
                        <p className="mt-1.5 text-xs leading-relaxed text-slate-300 sm:text-sm">
                          {pillar.description}
                        </p>
                      </div>

                      {typeof pillar.progressPercent === 'number' && (
                        <div className="mt-4 space-y-1.5">
                          <div className="flex items-center justify-between text-[11px] text-slate-400">
                            <span>Monthly Budget Used</span>
                            <span className="font-semibold text-cyan-300">
                              {pillar.progressPercent}%
                            </span>
                          </div>
                          <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                            <div
                              className="h-full rounded-full bg-gradient-to-r from-blue-400 via-cyan-300 to-blue-600 shadow-[0_0_10px_rgba(56,189,248,0.6)]"
                              style={{ width: `${pillar.progressPercent}%` }}
                            />
                          </div>
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </RevealSection>

      {/* SECTION 3 — #finance-hub */}
      <RevealSection id="finance-hub">
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-500/30 bg-blue-500/10 px-3 py-1 text-xs font-semibold tracking-wider text-cyan-300 uppercase">
            Finance Hub
          </span>
          <h2 className="mt-4 bg-gradient-to-r from-blue-400 via-cyan-300 to-blue-600 bg-clip-text text-3xl font-extrabold tracking-tight text-transparent drop-shadow-[0_0_16px_rgba(34,211,238,0.35)] sm:text-4xl">
            Smarter Habits, Bigger Balances.
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-400 sm:text-base">
            Bite-sized visual frameworks built right into your workflow so good
            money decisions become automatic.
          </p>
        </div>

        <div className="mt-12 grid gap-6 lg:grid-cols-3">
          {/* Card 1: 50/30/20 Rule Made Visual */}
          <div className="rounded-2xl border border-blue-500/25 bg-slate-900/75 p-6 backdrop-blur-md">
            <span className="text-xs font-semibold tracking-wider text-cyan-300 uppercase">
              Framework
            </span>
            <h3 className="mt-2 text-lg font-bold text-white">
              The 50/30/20 Rule Made Visual
            </h3>
            <p className="mt-2 text-sm text-slate-400">
              Balance essentials, lifestyle guilt-free treats, and compounding
              savings at a glance.
            </p>
            <div className="mt-5 space-y-3">
              <div className="flex h-3 w-full overflow-hidden rounded-full bg-slate-800">
                <div className="bg-blue-500" style={{ width: '50%' }} />
                <div className="bg-cyan-300" style={{ width: '30%' }} />
                <div className="bg-blue-700" style={{ width: '20%' }} />
              </div>
              <div className="grid grid-cols-3 gap-2 text-xs">
                <div className="rounded-lg bg-slate-950/70 p-2">
                  <p className="font-bold text-blue-300">50%</p>
                  <p className="text-slate-400">Needs</p>
                </div>
                <div className="rounded-lg bg-slate-950/70 p-2">
                  <p className="font-bold text-cyan-300">30%</p>
                  <p className="text-slate-400">Wants</p>
                </div>
                <div className="rounded-lg bg-slate-950/70 p-2">
                  <p className="font-bold text-blue-400">20%</p>
                  <p className="text-slate-400">Future You</p>
                </div>
              </div>
            </div>
          </div>

          {/* Card 2: Interactive Emergency Fund Calculator Preview */}
          <div className="rounded-2xl border border-blue-500/25 bg-slate-900/75 p-6 backdrop-blur-md">
            <span className="text-xs font-semibold tracking-wider text-cyan-300 uppercase">
              Interactive Preview
            </span>
            <h3 className="mt-2 text-lg font-bold text-white">
              Emergency Fund Calculator
            </h3>
            <p className="mt-2 text-sm text-slate-400">
              Slide your monthly essentials to preview your 6-month peace-of-mind
              safety net.
            </p>
            <div className="mt-5 space-y-3 rounded-xl border border-blue-500/20 bg-slate-950/80 p-4">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-400">Monthly essentials</span>
                <span className="font-bold text-white">
                  ₹{monthlyExpense.toLocaleString('en-IN')}
                </span>
              </div>
              <input
                type="range"
                min={15000}
                max={120000}
                step={5000}
                value={monthlyExpense}
                onChange={(e) => setMonthlyExpense(Number(e.target.value))}
                aria-label="Monthly essentials slider"
                className="h-2 w-full cursor-pointer appearance-none rounded-lg bg-slate-800 accent-cyan-300"
              />
              <div className="flex items-center justify-between border-t border-slate-800 pt-3">
                <span className="text-xs text-slate-400">6-Month Target Vault</span>
                <span className="bg-gradient-to-r from-blue-400 via-cyan-300 to-blue-500 bg-clip-text text-lg font-extrabold text-transparent">
                  ₹{emergencyTarget.toLocaleString('en-IN')}
                </span>
              </div>
            </div>
          </div>

          {/* Card 3: Weekly Money Score */}
          <div className="flex flex-col justify-between rounded-2xl border border-blue-500/25 bg-slate-900/75 p-6 backdrop-blur-md">
            <div>
              <span className="text-xs font-semibold tracking-wider text-cyan-300 uppercase">
                Weekly Habit Check
              </span>
              <h3 className="mt-2 text-lg font-bold text-white">
                Weekly Money Score
              </h3>
              <p className="mt-2 text-sm text-slate-400">
                One clear number every Sunday showing how your spending stacked up
                against your goals.
              </p>
            </div>

            <div className="mt-5 flex items-center justify-between rounded-xl border border-blue-500/20 bg-slate-950/80 p-4">
              <div>
                <p className="text-3xl font-extrabold text-white">
                  88<span className="text-base font-semibold text-slate-500">/100</span>
                </p>
                <p className="mt-1 text-xs font-medium text-cyan-300">
                  +6 pts from last Sunday
                </p>
              </div>
              <button
                type="button"
                onClick={() => onFocusAuth && onFocusAuth('signup')}
                className="rounded-xl bg-gradient-to-r from-blue-400 via-cyan-300 to-blue-600 px-3.5 py-2 text-xs font-bold text-slate-950 drop-shadow-[0_0_12px_rgba(56,189,248,0.4)] transition hover:brightness-110"
              >
                Check Yours
              </button>
            </div>
          </div>
        </div>
      </RevealSection>

      {/* SECTION 4 — #help (FAQ Accordion + Footer) */}
      <RevealSection id="help">
        <div className="mx-auto max-w-3xl">
          <div className="text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-500/30 bg-blue-500/10 px-3 py-1 text-xs font-semibold tracking-wider text-cyan-300 uppercase">
              Help &amp; FAQ
            </span>
            <h2 className="mt-4 bg-gradient-to-r from-blue-400 via-cyan-300 to-blue-600 bg-clip-text text-3xl font-extrabold tracking-tight text-transparent drop-shadow-[0_0_16px_rgba(34,211,238,0.35)] sm:text-4xl">
              Got Questions? We&apos;ve Got Instant Answers.
            </h2>
          </div>

          <div className="mt-10 space-y-3">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openFaqIndex === idx;
              return (
                <div
                  key={item.question}
                  className={`rounded-2xl border transition ${
                    isOpen
                      ? 'border-cyan-400/50 bg-slate-900/90 shadow-[0_0_24px_rgba(34,211,238,0.12)]'
                      : 'border-blue-500/20 bg-slate-900/60 hover:border-blue-400/40'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaqIndex(isOpen ? -1 : idx)}
                    aria-expanded={isOpen}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
                  >
                    <span className="text-sm font-semibold text-white sm:text-base">
                      {item.question}
                    </span>
                    <ChevronDown
                      className={`h-5 w-5 shrink-0 text-cyan-300 transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="border-t border-slate-800/80 px-5 pt-3 pb-4 text-sm leading-relaxed text-slate-300">
                      {item.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Sleek Budgetify Footer */}
        <footer className="mt-20 border-t border-blue-500/20 pt-8">
          <div className="flex flex-col items-center justify-between gap-4 text-xs text-slate-400 sm:flex-row">
            <div className="flex items-center gap-2.5">
              <span className="bg-gradient-to-r from-blue-400 via-cyan-300 to-blue-600 bg-clip-text text-base font-extrabold text-transparent">
                Budgetify
              </span>
              <span className="text-slate-600">•</span>
              <span className="inline-flex items-center gap-1.5 text-slate-400">
                <ShieldCheck className="h-3.5 w-3.5 text-cyan-400" />
                Bank-grade encryption &amp; zero ad tracking
              </span>
            </div>

            <div className="flex items-center gap-5">
              <a href="#features" className="transition hover:text-cyan-300">
                Features
              </a>
              <a href="#wallet" className="transition hover:text-cyan-300">
                Wallet
              </a>
              <a href="#finance-hub" className="transition hover:text-cyan-300">
                Finance hub
              </a>
              <a href="#help" className="transition hover:text-cyan-300">
                Help
              </a>
              <span className="text-slate-600">© {new Date().getFullYear()} Budgetify</span>
            </div>
          </div>
        </footer>
      </RevealSection>
    </div>
  );
}
