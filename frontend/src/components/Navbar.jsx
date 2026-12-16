import React, { useState } from 'react';
import { Menu, Wallet, X } from 'lucide-react';

const NAV_ITEMS = [
  { label: 'Features', href: '#features' },
  { label: 'Wallet', href: '#wallet' },
  { label: 'Finance hub', href: '#finance-hub' },
  { label: 'Help', href: '#help' },
];

/**
 * Sticky full-width dark glass SaaS navigation bar for Budgetify.
 */
export default function Navbar({ onFocusAuth }) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNavClick = (e, href) => {
    e.preventDefault();
    setMobileOpen(false);
    const target = document.querySelector(href);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleAuthAction = (mode) => {
    setMobileOpen(false);
    if (typeof onFocusAuth === 'function') {
      onFocusAuth(mode);
    }
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-blue-500/20 bg-black/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Left: Budgetify Logo & Wordmark */}
        <a
          href="#hero-top"
          onClick={(e) => handleNavClick(e, '#hero-top')}
          className="group flex items-center gap-2.5 focus:outline-none"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-blue-400/40 bg-slate-900/90 shadow-[0_0_18px_rgba(56,189,248,0.35)] transition group-hover:border-cyan-300/70 group-hover:shadow-[0_0_24px_rgba(34,211,238,0.55)]">
            <Wallet className="h-4 w-4 text-cyan-300 drop-shadow-[0_0_8px_rgba(34,211,238,0.85)]" />
          </span>
          <span className="bg-gradient-to-r from-blue-400 via-cyan-300 to-blue-600 bg-clip-text text-xl font-extrabold tracking-tight text-transparent drop-shadow-[0_0_14px_rgba(34,211,238,0.45)]">
            Budgetify
          </span>
        </a>

        {/* Center: Smooth Scroll Navigation Links */}
        <nav
          className="hidden items-center gap-7 md:flex"
          aria-label="Primary navigation"
        >
          {NAV_ITEMS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={(e) => handleNavClick(e, item.href)}
              className="text-sm font-medium text-slate-300 transition duration-200 hover:text-cyan-300 hover:drop-shadow-[0_0_10px_rgba(34,211,238,0.8)]"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Right: Compact Log in / Get Started + Mobile Toggle */}
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => handleAuthAction('login')}
            className="hidden rounded-lg px-3 py-1.5 text-sm font-semibold text-slate-200 transition hover:text-cyan-300 hover:drop-shadow-[0_0_8px_rgba(34,211,238,0.7)] sm:inline-flex"
          >
            Log in
          </button>
          <button
            type="button"
            onClick={() => handleAuthAction('signup')}
            className="hidden rounded-xl bg-gradient-to-r from-blue-400 via-cyan-300 to-blue-600 px-3.5 py-1.5 text-xs font-bold text-slate-950 drop-shadow-[0_0_14px_rgba(56,189,248,0.45)] transition hover:brightness-110 sm:inline-flex sm:text-sm"
          >
            Get Started
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex items-center justify-center rounded-lg border border-blue-500/30 bg-slate-900/80 p-2 text-slate-200 transition hover:border-cyan-400/60 hover:text-cyan-300 md:hidden"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Menu */}
      {mobileOpen && (
        <div className="border-t border-blue-500/20 bg-black/95 px-4 py-4 backdrop-blur-md md:hidden">
          <nav className="flex flex-col space-y-2" aria-label="Mobile navigation">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={(e) => handleNavClick(e, item.href)}
                className="rounded-lg px-3 py-2 text-sm font-medium text-slate-300 transition hover:bg-blue-500/10 hover:text-cyan-300"
              >
                {item.label}
              </a>
            ))}
          </nav>
          <div className="mt-4 grid grid-cols-2 gap-2.5 border-t border-slate-800 pt-3">
            <button
              type="button"
              onClick={() => handleAuthAction('login')}
              className="rounded-xl border border-blue-500/30 bg-slate-900 px-3 py-2 text-sm font-semibold text-slate-100 transition hover:border-cyan-400/60"
            >
              Log in
            </button>
            <button
              type="button"
              onClick={() => handleAuthAction('signup')}
              className="rounded-xl bg-gradient-to-r from-blue-400 via-cyan-300 to-blue-600 px-3 py-2 text-sm font-bold text-slate-950"
            >
              Get Started
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
