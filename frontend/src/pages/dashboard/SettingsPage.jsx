import React, { useState } from 'react';
import {
  BellRing,
  CheckCircle2,
  Gem,
  Landmark,
  Plus,
  Trash2,
} from 'lucide-react';
import PlannedBudgetPanel from '../../components/dashboard/PlannedBudgetPanel';
import { useBudget } from '../../context/BudgetContext';
import { CURRENCY_META } from '../../data/dashboardData';

/**
 * Page 6 — Settings (/dashboard/settings)
 * Profile details, global currency selector, notification toggles, and connected bank accounts.
 */
export default function SettingsPage() {
  const {
    user,
    currency,
    currencyMeta,
    formatMoney,
    updateProfile,
    updateCurrency,
    notificationPrefs,
    setNotificationPrefs,
    accounts,
    addAccount,
    removeAccount,
  } = useBudget();

  const [fullName, setFullName] = useState(user?.fullName || '');
  const [email, setEmail] = useState(user?.email || '');
  const [profileSaved, setProfileSaved] = useState(false);
  const [browserPerm, setBrowserPerm] = useState(() =>
    typeof window !== 'undefined' && 'Notification' in window
      ? window.Notification.permission
      : 'unsupported'
  );

  const handleRequestBrowserNotif = async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) return;
    try {
      const perm = await window.Notification.requestPermission();
      setBrowserPerm(perm);
    } catch {
      // Ignore permission rejection
    }
  };

  // Add Bank Account Form
  const [accName, setAccName] = useState('');
  const [accSubtitle, setAccSubtitle] = useState('');
  const [accKind, setAccKind] = useState('bank');
  const [accBalance, setAccBalance] = useState('');

  const handleProfileSave = (e) => {
    e.preventDefault();
    updateProfile({ fullName, email });
    setProfileSaved(true);
    setTimeout(() => setProfileSaved(false), 2500);
  };

  const handleAddAccount = (e) => {
    e.preventDefault();
    if (accName.trim().length < 2) return;
    addAccount({
      name: accName,
      subtitle: accSubtitle,
      kind: accKind,
      balance: Number(accBalance) || 0,
    });
    setAccName('');
    setAccSubtitle('');
    setAccBalance('');
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-extrabold tracking-tight text-white">
          Preferences &amp; Connected Accounts
        </h2>
        <p className="mt-1 text-sm text-slate-400">
          Update your profile, switch currency across the entire app, or manage
          linked bank accounts.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Profile Details */}
        <section className="rounded-2xl border border-blue-500/25 bg-[#0F1623] p-6">
          <h3 className="text-base font-bold text-white">Profile Details</h3>
          <p className="mt-1 text-xs text-slate-400">
            Updates the greeting and account header across Budgetify.
          </p>

          {profileSaved && (
            <div className="mt-4 flex items-center gap-2 rounded-xl border border-emerald-400/30 bg-emerald-500/10 px-3.5 py-2 text-xs text-emerald-300">
              <CheckCircle2 className="h-4 w-4" />
              Profile updated successfully.
            </div>
          )}

          <form onSubmit={handleProfileSave} className="mt-4 space-y-4">
            <div>
              <label
                htmlFor="settings-name"
                className="mb-1.5 block text-xs font-medium text-slate-300"
              >
                Full Name
              </label>
              <input
                id="settings-name"
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full rounded-xl border border-slate-700/80 bg-[#080D17] px-3.5 py-2.5 text-sm text-white focus:border-cyan-400 focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="settings-email"
                className="mb-1.5 block text-xs font-medium text-slate-300"
              >
                Email Address
              </label>
              <input
                id="settings-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-xl border border-slate-700/80 bg-[#080D17] px-3.5 py-2.5 text-sm text-white focus:border-cyan-400 focus:outline-none"
              />
            </div>

            <button
              type="submit"
              className="rounded-xl bg-gradient-to-r from-blue-400 via-cyan-300 to-blue-600 px-4 py-2 text-xs font-bold text-slate-950 shadow-[0_0_16px_rgba(56,189,248,0.4)] transition hover:brightness-110 sm:text-sm"
            >
              Save Profile
            </button>
          </form>
        </section>

        {/* Currency Preference & Notification Threshold Toggles */}
        <div className="space-y-6">
          <section className="rounded-2xl border border-blue-500/25 bg-[#0F1623] p-6">
            <h3 className="text-base font-bold text-white">Currency Preference</h3>
            <p className="mt-1 text-xs text-slate-400">
              Immediately updates currency symbols across Overview, Transactions,
              Budgets, and Insights.
            </p>

            <div className="mt-4 grid grid-cols-3 gap-3">
              {Object.values(CURRENCY_META).map((item) => {
                const isSelected = currency === item.code;
                return (
                  <button
                    key={item.code}
                    type="button"
                    onClick={() => updateCurrency(item.code)}
                    className={`rounded-xl border p-3 text-center transition ${
                      isSelected
                        ? 'border-cyan-400 bg-gradient-to-r from-blue-500/20 to-cyan-400/20 text-white shadow-[0_0_18px_rgba(34,211,238,0.28)]'
                        : 'border-slate-700/80 bg-[#080D17] text-slate-300 hover:border-blue-400/50'
                    }`}
                  >
                    <p className="text-lg font-extrabold text-cyan-300">
                      {item.symbol}
                    </p>
                    <p className="mt-0.5 text-xs font-bold">{item.code}</p>
                  </button>
                );
              })}
            </div>
          </section>

          <section className="rounded-2xl border border-blue-500/25 bg-[#0F1623] p-6">
            <h3 className="text-base font-bold text-white">
              Notification Thresholds
            </h3>
            <div className="mt-4 space-y-3">
              <label className="flex cursor-pointer items-center justify-between rounded-xl border border-slate-800 bg-[#080D17] px-4 py-3">
                <div>
                  <p className="text-sm font-semibold text-white">
                    Budget Warning &amp; Savings-Floor Alerts
                  </p>
                  <p className="text-xs text-slate-400">
                    Trigger deduplicated in-app alerts when thresholds are crossed
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={notificationPrefs.budgetWarnings}
                  onChange={(e) =>
                    setNotificationPrefs((prev) => ({
                      ...prev,
                      budgetWarnings: e.target.checked,
                    }))
                  }
                  className="h-4 w-4 accent-cyan-300"
                />
              </label>

              {browserPerm !== 'unsupported' && (
                <div className="flex items-center justify-between rounded-xl border border-slate-800 bg-[#080D17] px-4 py-3">
                  <div>
                    <p className="text-sm font-semibold text-white">
                      Browser Desktop Pop-Ups
                    </p>
                    <p className="text-xs text-slate-400">
                      Status: <strong className="text-cyan-300">{browserPerm}</strong>
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleRequestBrowserNotif}
                    disabled={browserPerm === 'granted'}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-blue-500/35 bg-[#0F1623] px-3 py-1.5 text-xs font-semibold text-cyan-300 transition hover:border-cyan-400/60 disabled:opacity-50"
                  >
                    <BellRing className="h-3.5 w-3.5" />
                    {browserPerm === 'granted' ? 'Enabled' : 'Enable'}
                  </button>
                </div>
              )}

              <label className="flex cursor-pointer items-center justify-between rounded-xl border border-slate-800 bg-[#080D17] px-4 py-3">
                <div>
                  <p className="text-sm font-semibold text-white">
                    SIP &amp; Bill Due Reminders
                  </p>
                  <p className="text-xs text-slate-400">
                    Remind 3 days before scheduled auto-debits and bills
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={notificationPrefs.billReminders}
                  onChange={(e) =>
                    setNotificationPrefs((prev) => ({
                      ...prev,
                      billReminders: e.target.checked,
                    }))
                  }
                  className="h-4 w-4 accent-cyan-300"
                />
              </label>
            </div>
          </section>
        </div>
      </div>

      {/* Planned Spendable Budget & Threshold Configuration */}
      <section className="rounded-2xl border border-blue-500/25 bg-[#0F1623] p-6">
        <PlannedBudgetPanel compact />
      </section>

      {/* Connected Bank Accounts Management */}
      <section className="rounded-2xl border border-blue-500/25 bg-[#0F1623] p-6">
        <h3 className="text-base font-bold text-white">
          Connected Bank Accounts &amp; Vaults
        </h3>
        <p className="mt-1 text-xs text-slate-400">
          Add or remove linked accounts—balances reflect directly on Overview and
          Add Transactions.
        </p>

        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3">
          {accounts.map((acc) => {
            const Icon = acc.kind === 'investment' ? Gem : Landmark;
            return (
              <div
                key={acc.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-blue-500/20 bg-[#080D17] p-4"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-blue-400/30 bg-blue-500/10 text-cyan-300">
                    <Icon className="h-4 w-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-white">
                      {acc.name}
                    </p>
                    <p className="truncate text-xs text-slate-400">
                      {acc.subtitle} · {formatMoney(acc.balance)}
                    </p>
                  </div>
                </div>

                {accounts.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeAccount(acc.id)}
                    className="rounded-lg border border-slate-700/80 p-1.5 text-slate-400 transition hover:border-rose-400/50 hover:text-rose-300"
                    aria-label={`Remove ${acc.name}`}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            );
          })}
        </div>

        {/* Add Account Form */}
        <form
          onSubmit={handleAddAccount}
          className="mt-5 grid grid-cols-1 gap-3 border-t border-slate-800 pt-5 sm:grid-cols-2 lg:grid-cols-5"
        >
          <input
            type="text"
            value={accName}
            onChange={(e) => setAccName(e.target.value)}
            placeholder="Account Name (e.g. ICICI Salary)"
            required
            className="rounded-xl border border-slate-700/80 bg-[#080D17] px-3 py-2 text-xs text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none sm:text-sm"
          />
          <input
            type="text"
            value={accSubtitle}
            onChange={(e) => setAccSubtitle(e.target.value)}
            placeholder="Tag / Last 4 Digits"
            className="rounded-xl border border-slate-700/80 bg-[#080D17] px-3 py-2 text-xs text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none sm:text-sm"
          />
          <select
            value={accKind}
            onChange={(e) => setAccKind(e.target.value)}
            aria-label="Account type"
            className="rounded-xl border border-slate-700/80 bg-[#080D17] px-3 py-2 text-xs text-white focus:border-cyan-400 focus:outline-none sm:text-sm"
          >
            <option value="bank" className="bg-slate-900">Bank / Wallet</option>
            <option value="investment" className="bg-slate-900">Investment</option>
          </select>
          <input
            type="number"
            min="0"
            step="500"
            value={accBalance}
            onChange={(e) => setAccBalance(e.target.value)}
            placeholder={`Balance (${currencyMeta.symbol})`}
            className="rounded-xl border border-slate-700/80 bg-[#080D17] px-3 py-2 text-xs text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none sm:text-sm"
          />
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-blue-400 via-cyan-300 to-blue-600 px-4 py-2 text-xs font-bold text-slate-950 shadow-[0_0_14px_rgba(56,189,248,0.4)] transition hover:brightness-110 sm:text-sm"
          >
            <Plus className="h-4 w-4" />
            Add Account
          </button>
        </form>
      </section>
    </div>
  );
}
