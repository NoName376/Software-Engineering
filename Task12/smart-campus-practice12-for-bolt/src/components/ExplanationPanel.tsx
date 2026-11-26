import { Sparkles, Loader2, ShieldAlert, Info } from 'lucide-react';
import type { MockMode } from '@/lib/explain/mockAdapter';
import type { ExplainOutcome } from '@/lib/explain/explainService';

interface ExplanationPanelProps {
  loading: boolean;
  outcome: ExplainOutcome | null;
  mode: MockMode;
  onModeChange: (m: MockMode) => void;
  onExplain: () => void;
}

const MODES: { value: MockMode; label: string }[] = [
  { value: 'normal', label: 'Normal' },
  { value: 'slow', label: 'Slow (2.4 s)' },
  { value: 'timeout', label: 'Timeout' },
  { value: 'error', label: 'API error' },
  { value: 'no-key', label: 'No API key' },
  { value: 'bad-output', label: 'Invalid output' },
];

export function ExplanationPanel({ loading, outcome, mode, onModeChange, onExplain }: ExplanationPanelProps) {
  return (
    <div className="rounded-xl border border-dashed border-violet-300 bg-white p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <button
          type="button"
          onClick={onExplain}
          disabled={loading}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-violet-200 bg-violet-50 text-violet-700 text-sm font-medium hover:bg-violet-100 disabled:opacity-60 transition-colors"
        >
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
          {loading ? 'Explaining…' : 'Explain availability'}
        </button>
        <label className="flex items-center gap-1.5 text-[11px] text-slate-400">
          Demo: mock mode
          <select
            value={mode}
            onChange={(e) => onModeChange(e.target.value as MockMode)}
            className="rounded-md border border-slate-200 bg-white px-1.5 py-1 text-[11px] text-slate-600"
          >
            {MODES.map((m) => (
              <option key={m.value} value={m.value}>
                {m.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      {outcome && !loading && (
        <div className="mt-3">
          {outcome.kind === 'generated' && (
            <>
              <p className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wide text-violet-600 bg-violet-50 px-1.5 py-0.5 rounded">
                <Sparkles className="w-3 h-3" /> AI-generated explanation{outcome.isMock ? ' · mock adapter' : ''}
              </p>
              <p className="mt-1.5 text-sm text-slate-700 italic">{outcome.text}</p>
            </>
          )}
          {outcome.kind === 'fallback' && (
            <>
              <p className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wide text-amber-700 bg-amber-50 px-1.5 py-0.5 rounded">
                <ShieldAlert className="w-3 h-3" /> AI unavailable · rule-based summary
              </p>
              <p className="mt-1.5 text-sm text-slate-700">{outcome.text}</p>
              <p className="mt-1 text-[11px] text-slate-400">Reason: {outcome.error}</p>
            </>
          )}
          {outcome.kind === 'rejected' && (
            <p className="text-sm text-amber-700">Cannot explain this request: {outcome.error}</p>
          )}
        </div>
      )}

      <p className="mt-3 flex items-start gap-1.5 text-[11px] text-slate-400">
        <Info className="w-3.5 h-3.5 mt-px flex-shrink-0" />
        The explanation only describes the result above. It is not a booking and cannot change the
        confirmed status.
      </p>
    </div>
  );
}
