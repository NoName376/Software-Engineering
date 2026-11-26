import { useCallback, useState } from 'react';
import { checkContract } from '@/lib/contract/decide';
import type { ContractOutput } from '@/lib/contract/contract';

/** UI state for the single-room contract view. Rules live in src/lib/contract. */
export function useContractChecker() {
  const [start, setStartRaw] = useState('');
  const [duration, setDurationRaw] = useState('');
  const [blocked, setBlockedRaw] = useState(false);
  const [result, setResult] = useState<ContractOutput | null>(null);

  // A result belongs to the inputs it was computed from: any edit clears it.
  const setStart = (v: string) => { setStartRaw(v); setResult(null); };
  const setDuration = (v: string) => { setDurationRaw(v); setResult(null); };
  const setBlocked = (v: boolean) => { setBlockedRaw(v); setResult(null); };

  const check = useCallback(() => {
    setResult(checkContract({ start, durationMinutes: duration, blocked }));
  }, [start, duration, blocked]);

  const reset = useCallback(() => {
    setStartRaw('');
    setDurationRaw('');
    setBlockedRaw(false);
    setResult(null);
  }, []);

  return { start, setStart, duration, setDuration, blocked, setBlocked, result, check, reset };
}
