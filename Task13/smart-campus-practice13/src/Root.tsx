import { useState } from 'react';
import App from '@/App';
import { ContractChecker } from '@/components/ContractChecker';

type View = 'single' | 'campus';

/** Two views without a router: the Practice #12 single-room checker and the earlier campus checker. */
export function Root() {
  const [view, setView] = useState<View>(() => (window.location.hash === '#campus' ? 'campus' : 'single'));
  const tab = (v: View, label: string) => (
    <button type="button" onClick={() => { setView(v); window.location.hash = v; }}
      className={`px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-colors ${
        view === v ? 'bg-blue-600 text-white' : 'text-slate-600 hover:bg-slate-100'}`}>
      {label}
    </button>
  );
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-slate-50 to-blue-50/40">
      <nav className="max-w-5xl mx-auto px-4 pt-4 flex gap-1.5">
        {tab('single', 'Single room (Practice #12)')}
        {tab('campus', 'Campus view (5 rooms)')}
      </nav>
      {view === 'single' ? <ContractChecker /> : <App />}
    </div>
  );
}
