import { CalendarClock, CheckCircle2, XCircle, AlertTriangle, Clock, Timer, Ban, RotateCcw, Lock } from 'lucide-react';
import { formatTime } from '@/lib/availability';
import { CONTRACT_BOOKINGS, CONTRACT_NOW, CONTRACT_ROOM } from '@/lib/contract/contract';
import { useContractChecker } from '@/hooks/useContractChecker';

const VALIDATION = new Set(['MISSING_START', 'INVALID_DURATION', 'DURATION_TOO_LONG', 'START_IN_PAST', 'ENDS_AFTER_MIDNIGHT']);

/** Practice #12: one room, start time + duration, blocked flag. */
export function ContractChecker() {
  const { start, setStart, duration, setDuration, blocked, setBlocked, result, check, reset } = useContractChecker();
  const isValidation = result ? VALIDATION.has(result.reasonCode) : false;

  return (
    <div className="max-w-3xl mx-auto px-4 py-8 sm:py-10">
      <header className="mb-6 flex items-center gap-3">
        <div className="w-11 h-11 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-sm">
          <CalendarClock className="w-6 h-6" />
        </div>
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-800 tracking-tight">Room Availability – {CONTRACT_ROOM.name}</h1>
          <p className="text-sm text-slate-500 mt-0.5">Choose a future start time and a duration (1–120 min).</p>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-5 gap-5">
        <section className="md:col-span-3 bg-white rounded-2xl border border-slate-200 shadow-sm p-4 sm:p-5">
          <h2 className="text-sm font-semibold text-slate-700 mb-3 flex items-center gap-2">
            <span className="w-1 h-4 bg-blue-600 rounded-full" /> Booking request
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="block">
              <span className="block text-xs font-medium text-slate-600 mb-1">Start time</span>
              <span className="relative block">
                <Clock className="absolute left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input data-testid="start" type="time" value={start} onChange={(e) => setStart(e.target.value)}
                  className="w-full pl-8 pr-3 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-200 focus:border-blue-400" />
              </span>
            </label>
            <label className="block">
              <span className="block text-xs font-medium text-slate-600 mb-1">Duration (minutes)</span>
              <span className="relative block">
                <Timer className="absolute left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input data-testid="duration" type="number" inputMode="numeric" value={duration} placeholder="e.g. 60"
                  onChange={(e) => setDuration(e.target.value)}
                  className="w-full pl-8 pr-3 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-200 focus:border-blue-400" />
              </span>
            </label>
          </div>
          <label className="mt-3 flex items-center justify-between gap-3 rounded-lg border border-slate-200 px-3 py-2.5">
            <span className="flex items-center gap-2 text-sm text-slate-700">
              <Ban className="w-4 h-4 text-red-500" /> Room status: <b>{blocked ? 'Blocked' : 'Open'}</b>
            </span>
            <input data-testid="blocked" type="checkbox" checked={blocked} onChange={(e) => setBlocked(e.target.checked)}
              className="h-5 w-5 accent-red-600" aria-label="Room is blocked" />
          </label>
          <p className="mt-2 text-[11px] text-slate-400">Current time is fixed at {formatTime(CONTRACT_NOW)} (fictional scenario).</p>
          <div className="mt-4 flex gap-2.5">
            <button type="button" onClick={check} data-testid="check"
              className="flex-1 sm:flex-none px-5 py-2.5 rounded-lg bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 transition-colors">
              Check availability
            </button>
            <button type="button" onClick={reset}
              className="px-4 py-2.5 rounded-lg border border-slate-200 text-slate-600 text-sm hover:bg-slate-50 inline-flex items-center gap-1.5">
              <RotateCcw className="w-4 h-4" /> Reset
            </button>
          </div>
        </section>

        <section className="md:col-span-2 bg-white rounded-2xl border border-slate-200 shadow-sm p-4 sm:p-5">
          <h2 className="text-sm font-semibold text-slate-700 mb-3 flex items-center gap-2">
            <Lock className="w-4 h-4 text-slate-400" /> Existing bookings (read-only)
          </h2>
          <ul data-testid="bookings" className="space-y-2">
            {CONTRACT_BOOKINGS.map((b) => (
              <li key={b.id} className="flex items-center justify-between rounded-lg bg-slate-50 border border-slate-100 px-3 py-2 text-sm">
                <span className="font-medium text-slate-700">{formatTime(b.start)}–{formatTime(b.end)}</span>
                <span className="text-xs text-slate-400">{b.bookedBy}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <div data-testid="result" aria-live="polite" className="mt-5">
        {!result && (
          <div className="rounded-xl border border-dashed border-slate-300 bg-white p-4 text-sm text-slate-400">
            Enter a start time and a duration, then press "Check availability".
          </div>
        )}
        {result && (
          <div className={`rounded-xl border p-4 flex items-start gap-3 ${
            result.available ? 'border-emerald-200 bg-emerald-50' : isValidation ? 'border-amber-200 bg-amber-50' : 'border-red-200 bg-red-50'}`}>
            {result.available ? <CheckCircle2 className="w-6 h-6 text-emerald-600 flex-shrink-0" />
              : isValidation ? <AlertTriangle className="w-6 h-6 text-amber-600 flex-shrink-0" />
              : <XCircle className="w-6 h-6 text-red-600 flex-shrink-0" />}
            <div>
              <p className={`font-semibold ${result.available ? 'text-emerald-800' : isValidation ? 'text-amber-800' : 'text-red-800'}`}>
                {result.available ? 'Available' : isValidation ? 'Invalid input' : 'Unavailable'}
              </p>
              <p data-testid="message" className="text-sm text-slate-700 mt-0.5">{result.message}</p>
              <p className="mt-1.5 text-[11px] text-slate-500">
                available = <code data-testid="available">{String(result.available)}</code> · reason ={' '}
                <code data-testid="reason">{result.reasonCode}</code>
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
