import { describe, it, expect } from 'vitest';
import data from '../shared/events.json';
import cases from '../shared/test-cases.json';
import { createState, register } from '../src/registry';
import { validateRequest } from '../src/validation';
import type { EventData } from '../src/types';

const START = data as EventData;

describe('Shared test suite T01–T14 (run in order, code-based core)', () => {
  let state = createState(START);
  for (const c of cases) {
    it(`${c.id}: ${c.purpose} -> ${c.expectedCode}`, () => {
      if (c.resetBefore) state = createState(START);
      const out = register(state, { studentId: c.studentId, name: c.name, eventId: c.eventId });
      state = out.state;
      expect(out.result.reasonCode).toBe(c.expectedCode);
      expect(out.result.message).toBe(c.expectedMessage);
      expect(out.result.seatsLeft).toBe(c.expectedSeatsLeft);
      expect(out.result.status).toBe(c.expectedCode === 'REGISTERED' ? 'REGISTERED' : 'REJECTED');
    });
  }
});

describe('Core rules (unit)', () => {
  it('U01: a rejected request returns the same state object (AC5)', () => {
    const s = createState(START);
    expect(register(s, { studentId: 'bad', name: 'Aida Nur', eventId: 'E1' }).state).toBe(s);
    expect(register(s, { studentId: 'S1001', name: 'Aida Nur', eventId: 'E3' }).state).toBe(s);
  });

  it('U02: the starting data is never mutated', () => {
    const before = JSON.stringify(START);
    let s = createState(START);
    for (const id of ['S1001', 'S1002', 'S1003', 'S1004']) s = register(s, { studentId: id, name: 'Aida Nur', eventId: 'E1' }).state;
    expect(JSON.stringify(START)).toBe(before);
  });

  it('U03: deadline is exclusive (now == deadline is closed)', () => {
    const s = createState({ ...START, now: '2026-12-05T18:00' });
    expect(register(s, { studentId: 'S1001', name: 'Aida Nur', eventId: 'E1' }).result.reasonCode).toBe('REGISTRATION_CLOSED');
  });

  it('U04: validation trims and accepts letters of other alphabets', () => {
    expect(validateRequest({ studentId: ' S1234 ', name: ' Әсем Қайрат ', eventId: 'E1' })).toMatchObject({ ok: true, studentId: 'S1234', name: 'Әсем Қайрат' });
    for (const n of ['A', '1abc', 'Ana_Maria', 'Robert; DROP TABLE']) expect(validateRequest({ studentId: 'S1234', name: n, eventId: 'E1' }).ok).toBe(false);
    for (const id of ['s1234', 'S123', 'S12345', 'S12a4']) expect(validateRequest({ studentId: id, name: 'Aida', eventId: 'E1' }).ok).toBe(false);
  });
});
