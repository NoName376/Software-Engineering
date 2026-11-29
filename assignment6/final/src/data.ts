import type { CampusEvent, EventData, Registration } from './types';

/**
 * R3/R2 fix: check the event data once, when it loads, instead of trusting a type cast.
 * Dates must be exactly "YYYY-MM-DDTHH:MM", so comparing them as text is safe.
 */
export class DataError extends Error {}

const DATE = /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])T([01]\d|2[0-3]):[0-5]\d$/;
const EVENT_KEYS = ['id', 'title', 'capacity', 'deadline', 'status', 'registered'];
const STUDENT_ID = /^S\d{4}$/;

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);

function parseEvent(v: unknown, i: number): CampusEvent {
  if (!isObject(v)) throw new DataError(`event #${i + 1}: not an object`);
  const id = typeof v.id === 'string' && /^E\d+$/.test(v.id) ? v.id : '';
  if (!id) throw new DataError(`event #${i + 1}: id must look like E1`);
  for (const k of Object.keys(v)) if (!EVENT_KEYS.includes(k)) throw new DataError(`${id}: unknown field "${k}"`);
  if (typeof v.title !== 'string' || v.title.trim() === '' || v.title.length > 80) throw new DataError(`${id}: title`);
  if (!Number.isInteger(v.capacity) || (v.capacity as number) < 0) throw new DataError(`${id}: capacity must be a whole number >= 0`);
  if (typeof v.deadline !== 'string' || !DATE.test(v.deadline)) throw new DataError(`${id}: deadline must be YYYY-MM-DDTHH:MM`);
  if (v.status !== 'open' && v.status !== 'cancelled') throw new DataError(`${id}: status must be open or cancelled`);
  if (!Array.isArray(v.registered)) throw new DataError(`${id}: registered must be a list`);
  const registered: Registration[] = v.registered.map((r, j) => {
    if (!isObject(r) || typeof r.studentId !== 'string' || !STUDENT_ID.test(r.studentId) || typeof r.name !== 'string') {
      throw new DataError(`${id}: registration #${j + 1} is invalid`);
    }
    return { studentId: r.studentId, name: r.name };
  });
  if (new Set(registered.map((r) => r.studentId)).size !== registered.length) throw new DataError(`${id}: duplicate registrations`);
  if (registered.length > (v.capacity as number)) throw new DataError(`${id}: more registrations than capacity`);
  return { id, title: v.title, capacity: v.capacity as number, deadline: v.deadline, status: v.status, registered };
}

export function parseEventData(raw: unknown): EventData {
  if (!isObject(raw)) throw new DataError('data is not an object');
  if (typeof raw.now !== 'string' || !DATE.test(raw.now)) throw new DataError('now must be YYYY-MM-DDTHH:MM');
  if (!Array.isArray(raw.events) || raw.events.length === 0) throw new DataError('events must be a non-empty list');
  const events = raw.events.map(parseEvent);
  if (new Set(events.map((e) => e.id)).size !== events.length) throw new DataError('duplicate event ids');
  return { now: raw.now, events };
}
