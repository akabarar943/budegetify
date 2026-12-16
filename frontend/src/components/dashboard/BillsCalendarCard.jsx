import React, { useState } from 'react';
import { CalendarDays } from 'lucide-react';
import { UPCOMING_CALENDAR_EVENTS } from '../../data/dashboardData';

const WEEKDAYS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
// December 2026 starts on Tuesday (index 2 in Sun-Sat) and has 31 days
const LEADING_EMPTY_CELLS = 2;
const DAYS_IN_DECEMBER = 31;

/**
 * Compact Dark Calendar & Upcoming Bills / SIP / Payday Milestones Card
 */
export default function BillsCalendarCard() {
  const [selectedDay, setSelectedDay] = useState(18);
  const eventMap = new Map(UPCOMING_CALENDAR_EVENTS.map((ev) => [ev.day, ev]));

  const cells = [
    ...Array.from({ length: LEADING_EMPTY_CELLS }, (_, i) => ({ empty: true, key: `e-${i}` })),
    ...Array.from({ length: DAYS_IN_DECEMBER }, (_, i) => ({
      empty: false,
      day: i + 1,
      key: `d-${i + 1}`,
    })),
  ];

  return (
    <div className="flex h-full flex-col justify-between rounded-2xl border border-blue-500/25 bg-[#0F1623] p-5 shadow-[0_0_30px_-15px_rgba(59,130,246,0.3)]">
      <div className="flex items-center justify-between gap-2">
        <div>
          <p className="text-xs font-semibold tracking-wider text-cyan-300 uppercase">
            Schedule
          </p>
          <h3 className="mt-1 text-base font-bold text-white">
            Bills &amp; Milestones
          </h3>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-lg border border-blue-500/25 bg-slate-950/70 px-2.5 py-1 text-[11px] font-semibold text-blue-200">
          <CalendarDays className="h-3.5 w-3.5 text-cyan-300" />
          Dec 2026
        </span>
      </div>

      {/* Compact 7-Column Mini Calendar */}
      <div className="mt-4 rounded-xl border border-blue-500/15 bg-[#080D17] p-3">
        <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-semibold text-slate-500">
          {WEEKDAYS.map((d, idx) => (
            <span key={`${d}-${idx}`}>{d}</span>
          ))}
        </div>

        <div className="mt-2 grid grid-cols-7 gap-1 text-center text-[11px]">
          {cells.map((cell) => {
            if (cell.empty) {
              return <span key={cell.key} className="h-7" />;
            }

            const event = eventMap.get(cell.day);
            const isSelected = selectedDay === cell.day;
            const isToday = cell.day === 15;

            return (
              <button
                key={cell.key}
                type="button"
                onClick={() => setSelectedDay(cell.day)}
                title={event ? `${event.title} (${event.amount})` : `Dec ${cell.day}`}
                className={`relative flex h-7 items-center justify-center rounded-lg font-medium transition ${
                  event
                    ? isSelected
                      ? 'bg-gradient-to-r from-blue-400 via-cyan-300 to-blue-600 font-bold text-slate-950 shadow-[0_0_12px_rgba(56,189,248,0.65)]'
                      : 'border border-blue-400/50 bg-blue-500/20 font-semibold text-cyan-200 hover:bg-blue-500/35'
                    : isToday
                    ? 'border border-slate-600 text-white'
                    : 'text-slate-400 hover:bg-slate-800/70 hover:text-slate-200'
                }`}
              >
                {cell.day}
                {event && !isSelected && (
                  <span className="absolute bottom-0.5 h-1 w-1 rounded-full bg-cyan-300" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Upcoming Markers List */}
      <div className="mt-4 space-y-2">
        {UPCOMING_CALENDAR_EVENTS.map((ev) => {
          const isSelected = selectedDay === ev.day;
          return (
            <button
              key={ev.day}
              type="button"
              onClick={() => setSelectedDay(ev.day)}
              className={`flex w-full items-center justify-between rounded-xl border px-3 py-2 text-left text-xs transition ${
                isSelected
                  ? 'border-cyan-400/60 bg-blue-500/15'
                  : 'border-slate-800/90 bg-[#080D17]/80 hover:border-blue-500/35'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <span className="flex h-6 w-10 items-center justify-center rounded-md bg-blue-500/15 text-[11px] font-bold text-cyan-300">
                  Dec {ev.day}
                </span>
                <span className="font-medium text-slate-200">{ev.title}</span>
              </div>
              <span
                className={`font-bold ${
                  ev.type === 'payday' ? 'text-emerald-300' : 'text-blue-200'
                }`}
              >
                {ev.amount}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
