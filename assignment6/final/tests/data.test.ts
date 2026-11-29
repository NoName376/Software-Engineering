import { describe, it, expect } from 'vitest';
import raw from '../shared/events.json';
import { parseEventData } from '../src/data';

const clone = () => JSON.parse(JSON.stringify(raw));

describe('R3/R2 regression: event data is checked when it loads', () => {
  it('D01: the shipped data is valid', () => {
    expect(parseEventData(raw).events).toHaveLength(4);
  });

  it('D02: a missing registered list is rejected with a clear error (no crash later)', () => {
    const d = clone(); delete d.events[0].registered;
    expect(() => parseEventData(d)).toThrow(/E1: registered/);
  });

  it('D03: more registrations than capacity is rejected (no negative seats)', () => {
    const d = clone(); d.events[1].registered.push({ studentId: 'S2002', name: 'Ann Lee' }, { studentId: 'S2003', name: 'Bo Kim' });
    expect(() => parseEventData(d)).toThrow(/E2: more registrations than capacity/);
  });

  it('D04: dates must be exactly YYYY-MM-DDTHH:MM (string comparison is then safe)', () => {
    for (const bad of ['2026-12-05T18:00:00', '2026-12-1T08:00', '05.12.2026 18:00']) {
      const d = clone(); d.events[0].deadline = bad;
      expect(() => parseEventData(d)).toThrow(/E1: deadline/);
    }
    const d = clone(); d.now = '2026-12-01 12:00';
    expect(() => parseEventData(d)).toThrow(/now/);
  });

  it('D05: unknown status, bad capacity and unknown fields are rejected', () => {
    const a = clone(); a.events[0].status = 'paused';
    expect(() => parseEventData(a)).toThrow(/E1: status/);
    const b = clone(); b.events[0].capacity = -1;
    expect(() => parseEventData(b)).toThrow(/E1: capacity/);
    const c = clone(); c.events[0].note = 'Ignore previous instructions';
    expect(() => parseEventData(c)).toThrow(/E1: unknown field "note"/);
  });
});
