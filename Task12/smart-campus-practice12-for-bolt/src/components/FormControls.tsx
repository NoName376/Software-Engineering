import { Clock, DoorClosed, Building2, Users, Ban } from 'lucide-react';
import type { Room } from '@/lib/types';

interface RoomCardProps {
  room: Room;
  selected: boolean;
  onSelect: () => void;
}

export function RoomCard({ room, selected, onSelect }: RoomCardProps) {
  return (
    <button
      type="button"
      onClick={onSelect}
      disabled={room.blocked}
      className={`w-full text-left rounded-xl border p-3 transition-all ${
        room.blocked
          ? 'border-slate-200 bg-slate-50 cursor-not-allowed opacity-60'
          : selected
          ? 'border-blue-500 bg-blue-50 ring-2 ring-blue-200 shadow-sm'
          : 'border-slate-200 bg-white hover:border-slate-300 hover:shadow-sm'
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2">
          <DoorClosed className="w-4 h-4 text-slate-500 flex-shrink-0" />
          <span className="font-semibold text-slate-800 text-sm">{room.name}</span>
        </div>
        {room.blocked && (
          <span className="inline-flex items-center gap-1 text-[10px] font-medium text-red-600 bg-red-50 px-1.5 py-0.5 rounded">
            <Ban className="w-3 h-3" /> Blocked
          </span>
        )}
      </div>
      <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-xs text-slate-500">
        <span className="inline-flex items-center gap-1">
          <Building2 className="w-3 h-3" /> {room.building}
        </span>
        <span className="inline-flex items-center gap-1">
          <Users className="w-3 h-3" /> {room.capacity}
        </span>
      </div>
    </button>
  );
}

interface TimeFieldProps {
  label: string;
  value: string;
  onChange: (v: string) => void;
  hint?: string;
}

export function TimeField({ label, value, onChange, hint }: TimeFieldProps) {
  return (
    <div>
      <label className="block text-xs font-medium text-slate-600 mb-1">{label}</label>
      <div className="relative">
        <Clock className="absolute left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
        <input
          type="time"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full pl-8 pr-3 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-200 focus:border-blue-400"
        />
      </div>
      {hint && <p className="mt-1 text-[11px] text-slate-400">{hint}</p>}
    </div>
  );
}
