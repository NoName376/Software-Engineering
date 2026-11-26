import { useMemo } from 'react';
import type { Booking, Interval } from '@/lib/types';
import { formatTime } from '@/lib/availability';

interface TimelineProps {
  bookings: Booking[];
  candidate?: Interval | null;
  blocked?: boolean;
}

const START_HOUR = 7;
const END_HOUR = 21;
const TOTAL_MINUTES = (END_HOUR - START_HOUR) * 60;

function minutesToPercent(min: number): number {
  return ((min - START_HOUR * 60) / TOTAL_MINUTES) * 100;
}

export function Timeline({ bookings, candidate, blocked }: TimelineProps) {
  const blocks = useMemo(() => {
    return bookings
      .map((b) => ({
        id: b.id,
        startPct: minutesToPercent(b.start),
        widthPct: minutesToPercent(b.end) - minutesToPercent(b.start),
        label: `${formatTime(b.start)}–${formatTime(b.end)}`,
        bookedBy: b.bookedBy,
      }))
      .filter((b) => b.startPct >= -5 && b.startPct <= 105);
  }, [bookings]);

  const candidateBlock = candidate
    ? {
        startPct: minutesToPercent(candidate.start),
        widthPct: minutesToPercent(candidate.end) - minutesToPercent(candidate.start),
      }
    : null;

  const hourMarks = useMemo(() => {
    const marks: { label: string; pct: number }[] = [];
    for (let h = START_HOUR; h <= END_HOUR; h++) {
      marks.push({ label: `${h}:00`, pct: minutesToPercent(h * 60) });
    }
    return marks;
  }, []);

  return (
    <div className="w-full">
      <div className="relative h-14 rounded-lg bg-slate-100 border border-slate-200 overflow-hidden">
        {/* Hour gridlines */}
        {hourMarks.map((m) => (
          <div
            key={m.label}
            className="absolute top-0 bottom-0 border-l border-slate-200"
            style={{ left: `${m.pct}%` }}
          />
        ))}

        {/* Existing bookings */}
        {blocks.map((b) => (
          <div
            key={b.id}
            className="absolute top-1.5 bottom-1.5 rounded-md bg-slate-400/80 text-white text-[10px] flex items-center justify-center px-1 overflow-hidden whitespace-nowrap"
            style={{ left: `${b.startPct}%`, width: `${b.widthPct}%` }}
            title={`${b.label} — ${b.bookedBy}`}
          >
            <span className="truncate">{b.label}</span>
          </div>
        ))}

        {/* Candidate interval */}
        {candidateBlock && candidateBlock.widthPct > 0 && (
          <div
            className={`absolute top-1.5 bottom-1.5 rounded-md border-2 ${
              blocked
                ? 'border-red-400 bg-red-300/60'
                : 'border-emerald-500 bg-emerald-300/60'
            }`}
            style={{
              left: `${candidateBlock.startPct}%`,
              width: `${Math.max(candidateBlock.widthPct, 1)}%`,
            }}
          />
        )}
      </div>

      {/* Hour labels */}
      <div className="relative h-5 mt-0.5 text-[10px] text-slate-400">
        {hourMarks
          .filter((_, i) => i % 2 === 0)
          .map((m) => (
            <span
              key={m.label}
              className="absolute -translate-x-1/2"
              style={{ left: `${m.pct}%` }}
            >
              {m.label}
            </span>
          ))}
      </div>

      <div className="flex items-center gap-4 mt-1 text-xs text-slate-500">
        <span className="flex items-center gap-1.5">
          <span className="inline-block w-3 h-3 rounded bg-slate-400/80" />
          Existing booking
        </span>
        <span className="flex items-center gap-1.5">
          <span className="inline-block w-3 h-3 rounded border-2 border-emerald-500 bg-emerald-300/60" />
          Candidate
        </span>
      </div>
    </div>
  );
}
