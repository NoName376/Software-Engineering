import { useCallback, useMemo, useRef, useState } from 'react';
import { createMockAdapter, type MockMode } from '@/lib/explain/mockAdapter';
import {
  explainAvailability,
  createLatestGate,
  type ExplainOutcome,
} from '@/lib/explain/explainService';

export function useExplanation() {
  const [mode, setMode] = useState<MockMode>('normal');
  const modeRef = useRef<MockMode>(mode);
  modeRef.current = mode;
  const adapter = useMemo(() => createMockAdapter(() => modeRef.current), []);

  const [loading, setLoading] = useState(false);
  const [outcome, setOutcome] = useState<ExplainOutcome | null>(null);

  const gate = useMemo(() => createLatestGate(), []);

  const explain = useCallback(
    async (request: unknown) => {
      const id = gate.next();
      setLoading(true);
      setOutcome(null);
      const res = await explainAvailability(request, adapter);
      if (!gate.isLatest(id)) return; // F4: an older request finished late
      setOutcome(res);
      setLoading(false);
    },
    [adapter, gate]
  );

  /** F4: clear the old explanation when a new check or reset happens. */
  const reset = useCallback(() => {
    gate.next();
    setOutcome(null);
    setLoading(false);
  }, [gate]);

  return { mode, setMode, loading, outcome, explain, reset };
}
