import { CheckCircle2, XCircle, AlertCircle } from 'lucide-react';
import type { AvailabilityResult } from '@/lib/types';

interface ResultPanelProps {
  result: AvailabilityResult | null;
}

export function ResultPanel({ result }: ResultPanelProps) {
  if (!result) {
    return (
      <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/50 p-5 text-center">
        <AlertCircle className="w-6 h-6 text-slate-300 mx-auto mb-1.5" />
        <p className="text-sm text-slate-400">
          Select a room and enter a time interval to check availability.
        </p>
      </div>
    );
  }

  if (result.available) {
    return (
      <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-5">
        <div className="flex items-center gap-2.5">
          <CheckCircle2 className="w-6 h-6 text-emerald-600 flex-shrink-0" />
          <div>
            <p className="font-semibold text-emerald-800">Available</p>
            <p className="text-sm text-emerald-700">
              This room is free for your requested interval. No bookings were modified.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-red-200 bg-red-50 p-5">
      <div className="flex items-start gap-2.5">
        <XCircle className="w-6 h-6 text-red-600 flex-shrink-0 mt-0.5" />
        <div className="w-full">
          <p className="font-semibold text-red-800">Unavailable</p>
          <ul className="mt-1.5 space-y-1">
            {result.reasons.map((r, i) => (
              <li key={i} className="text-sm text-red-700 flex items-start gap-1.5">
                <span className="text-red-400 mt-0.5">•</span>
                <span>{r}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
