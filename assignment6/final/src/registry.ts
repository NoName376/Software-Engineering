import type { CampusEvent, EventData, RegistrationRequest, RegistrationResult, ReasonCode } from './types';
import { validateRequest } from './validation';

/** Core logic (AC2–AC5). Pure: returns a new state, never mutates the old one. */

export const seatsLeft = (e: CampusEvent): number => e.capacity - e.registered.length;

export function messageFor(code: ReasonCode, ctx: { title?: string; studentId?: string; name?: string; seats?: number }): string {
  switch (code) {
    case 'REGISTERED':
      return `Registered: ${ctx.name} (${ctx.studentId}) for ${ctx.title}. Seats left: ${ctx.seats}.`;
    case 'INVALID_STUDENT_ID':
      return 'Student ID must be S followed by 4 digits, e.g. S1234.';
    case 'INVALID_NAME':
      return "Name must be 2–40 letters (spaces, - and ' allowed).";
    case 'UNKNOWN_EVENT':
      return 'Please choose an event from the list.';
    case 'EVENT_CANCELLED':
      return `Registration failed: ${ctx.title} is cancelled.`;
    case 'REGISTRATION_CLOSED':
      return `Registration failed: the deadline for ${ctx.title} has passed.`;
    case 'DUPLICATE':
      return `${ctx.studentId} is already registered for ${ctx.title}.`;
    case 'EVENT_FULL':
      return `Registration failed: ${ctx.title} is full.`;
  }
}

/** Deep copy of the fictional starting data (used for Reset demo data). */
export function createState(data: EventData): EventData {
  return JSON.parse(JSON.stringify(data)) as EventData;
}

export function register(state: EventData, req: RegistrationRequest): { state: EventData; result: RegistrationResult } {
  const reject = (reasonCode: ReasonCode, ev?: CampusEvent, studentId?: string) => ({
    state,
    result: {
      status: 'REJECTED' as const,
      reasonCode,
      message: messageFor(reasonCode, { title: ev?.title, studentId }),
      seatsLeft: ev ? seatsLeft(ev) : null,
    },
  });

  const v = validateRequest(req);
  const ev = state.events.find((e) => e.id === String(req.eventId ?? '').trim());
  if (!v.ok) return reject(v.reasonCode, ev);
  if (!ev) return reject('UNKNOWN_EVENT');
  if (ev.status === 'cancelled') return reject('EVENT_CANCELLED', ev);
  if (state.now >= ev.deadline) return reject('REGISTRATION_CLOSED', ev);
  if (ev.registered.some((r) => r.studentId === v.studentId)) return reject('DUPLICATE', ev, v.studentId);
  if (seatsLeft(ev) <= 0) return reject('EVENT_FULL', ev);

  const updated: CampusEvent = { ...ev, registered: [...ev.registered, { studentId: v.studentId, name: v.name }] };
  const next: EventData = { ...state, events: state.events.map((e) => (e.id === ev.id ? updated : e)) };
  const seats = seatsLeft(updated);
  return {
    state: next,
    result: {
      status: 'REGISTERED',
      reasonCode: 'REGISTERED',
      message: messageFor('REGISTERED', { title: ev.title, studentId: v.studentId, name: v.name, seats }),
      seatsLeft: seats,
    },
  };
}
