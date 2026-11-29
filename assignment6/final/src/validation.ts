import type { RegistrationRequest } from './types';

/** Input validation only (AC1). No event data is read here. */
export type ValidationResult =
  | { ok: true; studentId: string; name: string; eventId: string }
  | { ok: false; reasonCode: 'INVALID_STUDENT_ID' | 'INVALID_NAME' };

const STUDENT_ID = /^S\d{4}$/;
const NAME = /^\p{L}[\p{L} '-]{1,39}$/u;

export function validateRequest(req: RegistrationRequest): ValidationResult {
  const studentId = String(req.studentId ?? '').trim();
  const name = String(req.name ?? '').trim();
  const eventId = String(req.eventId ?? '').trim();
  if (!STUDENT_ID.test(studentId)) return { ok: false, reasonCode: 'INVALID_STUDENT_ID' };
  if (!NAME.test(name)) return { ok: false, reasonCode: 'INVALID_NAME' };
  return { ok: true, studentId, name, eventId };
}
