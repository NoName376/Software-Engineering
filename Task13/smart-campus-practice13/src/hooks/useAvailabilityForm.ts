import { useState, useMemo, useCallback } from 'react';
import { SAMPLE_ROOMS, SAMPLE_BOOKINGS } from '@/lib/data';
import { timeStringToMinutes } from '@/lib/availability';
import { checkAndSnapshot, isSameRequest, type FormRequest } from '@/lib/booking';
import type { ExplainRequest } from '@/lib/explain/contract';
import type { DetailedAvailabilityResult, Interval, Room, Booking } from '@/lib/types';

export function useAvailabilityForm() {
  const [rooms] = useState<Room[]>(SAMPLE_ROOMS);
  const [bookings] = useState<Booking[]>(SAMPLE_BOOKINGS);
  const [selectedRoomId, setSelectedRoomId] = useState<string>('');
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [currentTime, setCurrentTime] = useState('08:00');
  const [result, setResult] = useState<DetailedAvailabilityResult | null>(null);
  const [hasChecked, setHasChecked] = useState(false);
  const [checkedRequest, setCheckedRequest] = useState<ExplainRequest | null>(null);
  const [checkedInputs, setCheckedInputs] = useState<FormRequest | null>(null);

  const selectedRoom = useMemo(
    () => rooms.find((r) => r.id === selectedRoomId),
    [rooms, selectedRoomId]
  );

  const roomBookings = useMemo(
    () => bookings.filter((b) => b.roomId === selectedRoomId),
    [bookings, selectedRoomId]
  );

  const currentMinutes = timeStringToMinutes(currentTime);

  const candidate: Interval | null = useMemo(() => {
    const s = timeStringToMinutes(startTime);
    const e = timeStringToMinutes(endTime);
    if (Number.isNaN(s) || Number.isNaN(e)) return null;
    return { start: s, end: e };
  }, [startTime, endTime]);

  const handleCheck = useCallback(() => {
    const checked = checkAndSnapshot(selectedRoom, startTime, endTime, currentMinutes, bookings);
    setResult(checked.result);
    setCheckedRequest(checked.explainRequest);
    setCheckedInputs({ roomId: selectedRoomId, start: startTime, end: endTime, current: currentTime });
    setHasChecked(true);
  }, [selectedRoom, selectedRoomId, bookings, startTime, endTime, currentTime, currentMinutes]);

  // H-1: the result is shown only while the inputs equal the checked ones.
  const resultIsCurrent = isSameRequest(checkedInputs, {
    roomId: selectedRoomId,
    start: startTime,
    end: endTime,
    current: currentTime,
  });

  const handleReset = useCallback(() => {
    setSelectedRoomId('');
    setStartTime('');
    setEndTime('');
    setCurrentTime('08:00');
    setResult(null);
    setCheckedRequest(null);
    setCheckedInputs(null);
    setHasChecked(false);
  }, []);

  return {
    rooms,
    bookings,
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
  };
}
