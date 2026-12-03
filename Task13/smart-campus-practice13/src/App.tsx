import { CalendarClock, Info, RotateCcw } from 'lucide-react';
import { formatTime } from '@/lib/availability';
import { RoomCard, TimeField } from '@/components/FormControls';
import { Timeline } from '@/components/Timeline';
import { ResultPanel } from '@/components/ResultPanel';
import { useAvailabilityForm } from '@/hooks/useAvailabilityForm';
import { ExplanationPanel } from '@/components/ExplanationPanel';
import { useExplanation } from '@/hooks/useExplanation';

function App() {
  const {
    rooms,
    selectedRoomId,
    setSelectedRoomId,
    startTime,
    setStartTime,
    endTime,
    setEndTime,
    currentTime,
    setCurrentTime,
    selectedRoom,
    roomBookings,
    candidate,
    result,
    hasChecked,
    resultIsCurrent,
    checkedRequest,
    handleCheck,
    handleReset,
  } = useAvailabilityForm();
  const explanation = useExplanation();

  // F2: explain exactly what was checked (snapshot), not the current form values.
  const handleExplain = () => {
    if (checkedRequest) explanation.explain(checkedRequest);
  };
  // F4: a new check or reset clears the previous explanation.
  const onCheck = () => {
    explanation.reset();
    handleCheck();
  };
  const onReset = () => {
    explanation.reset();
    handleReset();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-slate-50 to-blue-50/40">
      <div className="max-w-5xl mx-auto px-4 py-8 sm:py-10">
        {/* Header */}
        <header className="mb-7">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-sm">
              <CalendarClock className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-bold text-slate-800 tracking-tight">
                Smart Campus Room Availability
              </h1>
              <p className="text-sm text-slate-500 mt-0.5">
                Check whether a campus room is free for your desired time interval.
              </p>
            </div>
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">
          {/* Left: room picker */}
          <section className="lg:col-span-2">
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 sm:p-5">
              <h2 className="text-sm font-semibold text-slate-700 mb-3 flex items-center gap-2">
                <span className="w-1 h-4 bg-blue-600 rounded-full" />
                Select a Room
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2.5">
                {rooms.map((room) => (
                  <RoomCard
                    key={room.id}
                    room={room}
                    selected={room.id === selectedRoomId}
                    onSelect={() => setSelectedRoomId(room.id)}
                  />
                ))}
              </div>
            </div>
          </section>

          {/* Right: form + result */}
          <section className="lg:col-span-3 space-y-5">
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 sm:p-5">
              <h2 className="text-sm font-semibold text-slate-700 mb-4 flex items-center gap-2">
                <span className="w-1 h-4 bg-blue-600 rounded-full" />
                Booking Interval
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <TimeField
                  label="Current time"
                  value={currentTime}
                  onChange={setCurrentTime}
                  hint='The "now" for this check'
                />
                <TimeField
                  label="Start"
                  value={startTime}
                  onChange={setStartTime}
                  hint="Must be after current time"
                />
                <TimeField
                  label="End"
                  value={endTime}
                  onChange={setEndTime}
                  hint="Max 120 min after start"
                />
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={onCheck}
                  className="px-5 py-2.5 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 active:scale-[0.98] transition-all shadow-sm"
                >
                  Check Availability
                </button>
                <button
                  type="button"
                  onClick={onReset}
                  className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-lg border border-slate-200 text-slate-600 text-sm font-medium hover:bg-slate-50 transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Reset
                </button>
              </div>

              {/* Info note */}
              <div className="mt-3 flex items-start gap-2 text-xs text-slate-400">
                <Info className="w-3.5 h-3.5 mt-0.5 flex-shrink-0" />
                <span>
                  Intervals are in minutes from 00:00. Touching endpoints
                  (e.g. 10:00–11:00 and 11:00–12:00) do not count as overlaps.
                </span>
              </div>
            </div>

            {/* Timeline */}
            {selectedRoom && (
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 sm:p-5">
                <div className="flex items-center justify-between mb-3">
                  <h2 className="text-sm font-semibold text-slate-700 flex items-center gap-2">
                    <span className="w-1 h-4 bg-blue-600 rounded-full" />
                    Today's Schedule — {selectedRoom.name}
                  </h2>
                  {candidate && !selectedRoom.blocked && (
                    <span className="text-xs text-slate-400">
                      Candidate: {formatTime(candidate.start)}–{formatTime(candidate.end)}
                    </span>
                  )}
                </div>
                <Timeline
                  bookings={roomBookings}
                  candidate={hasChecked ? candidate : null}
                  blocked={selectedRoom.blocked}
                />
              </div>
            )}

            {/* Result */}
            <ResultPanel result={hasChecked && resultIsCurrent ? result : null} />

            {/* Optional AI explanation (never decides availability) */}
            {hasChecked && resultIsCurrent && result && (
              <ExplanationPanel
                loading={explanation.loading}
                outcome={explanation.outcome}
                mode={explanation.mode}
                onModeChange={explanation.setMode}
                onExplain={handleExplain}
              />
            )}
          </section>
        </div>

        <footer className="mt-8 text-center text-xs text-slate-400">
          Fictional sample data for demonstration. No real bookings are modified.
        </footer>
      </div>
    </div>
  );
}

export default App;
