import React from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertTriangle, ArrowRight, ShieldAlert, X } from 'lucide-react';
import { useBudget } from '../../context/BudgetContext';

/**
 * Top-Right In-App Pop-Up Toast Container for Budget & Savings-Floor Alerts.
 */
export default function AlertToastContainer() {
  const {
    activeToasts,
    dismissToast,
    markNotificationRead,
    formatMoney,
  } = useBudget();
  const navigate = useNavigate();

  if (!activeToasts || activeToasts.length === 0) return null;

  return (
    <div
      className="fixed top-20 right-4 z-50 flex w-[calc(100vw-2rem)] max-w-sm flex-col gap-3"
      aria-live="assertive"
      aria-label="Budget threshold notifications"
    >
      {activeToasts.map((toast) => {
        const isCombined = toast.alertType === 'Combined Budget & Floor Alert';
        const isFloor = toast.alertType === 'Savings-Floor Alert';

        return (
          <div
            key={toast.id}
            role="alert"
            className="animate-in rounded-2xl border border-amber-400/50 bg-[#0F1623]/95 p-4 shadow-[0_0_32px_-4px_rgba(34,211,238,0.45)] backdrop-blur-md transition-all"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2">
                <span
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border ${
                    isCombined
                      ? 'border-rose-400/45 bg-rose-500/15 text-rose-300'
                      : isFloor
                      ? 'border-amber-400/45 bg-amber-400/15 text-amber-300'
                      : 'border-cyan-400/45 bg-cyan-400/15 text-cyan-300'
                  }`}
                >
                  {isFloor || isCombined ? (
                    <ShieldAlert className="h-4 w-4" />
                  ) : (
                    <AlertTriangle className="h-4 w-4" />
                  )}
                </span>
                <span
                  className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold ${
                    isCombined
                      ? 'border-rose-400/45 bg-rose-500/15 text-rose-200'
                      : isFloor
                      ? 'border-amber-400/45 bg-amber-400/15 text-amber-200'
                      : 'border-cyan-400/45 bg-cyan-400/15 text-cyan-200'
                  }`}
                >
                  {toast.alertType}
                </span>
              </div>

              <button
                type="button"
                onClick={() => dismissToast(toast.id)}
                className="rounded-lg p-1 text-slate-400 transition hover:bg-slate-800 hover:text-white"
                aria-label="Dismiss alert toast"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="mt-2.5 text-sm font-bold text-white">{toast.title}</p>
            <p className="mt-1 text-xs leading-relaxed text-slate-300">
              {toast.message}
            </p>

            <div className="mt-3 grid grid-cols-2 gap-2 rounded-xl border border-blue-500/20 bg-[#080D17] p-2.5 text-[11px]">
              <div>
                <p className="text-slate-400">Total Expenses</p>
                <p className="font-bold text-white">
                  {formatMoney(toast.totalExpensesSnapshot)}
                </p>
              </div>
              <div>
                <p className="text-slate-400">Remaining Balance</p>
                <p className="font-bold text-cyan-300">
                  {formatMoney(toast.remainingBalanceSnapshot)}
                </p>
              </div>
              <div className="col-span-2 border-t border-slate-800 pt-1.5 text-[10px] text-slate-400">
                Threshold: <strong className="text-slate-200">{toast.thresholdText}</strong>
              </div>
            </div>

            <div className="mt-3 flex items-center justify-between gap-2 text-[11px]">
              <span className="text-slate-400">{toast.timestamp}</span>
              <button
                type="button"
                onClick={() => {
                  markNotificationRead(toast.id);
                  dismissToast(toast.id);
                  navigate(toast.reportPath || '/dashboard/expenses');
                }}
                className="inline-flex items-center gap-1 font-bold text-cyan-300 transition hover:text-cyan-200 hover:underline"
              >
                <span>View Breakdown Report</span>
                <ArrowRight className="h-3 w-3" />
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}
