// @vitest-environment happy-dom
import { describe, it, expect, beforeEach, vi } from 'vitest';
import indexHtml from '../index.html?raw';

/** Loads the real index.html body and the real main.ts into a DOM (happy-dom). */
async function loadPage() {
  // test setup only: the page's own markup, not user input
  document.body.innerHTML = indexHtml.split('<body>')[1].split('<script')[0];
  vi.resetModules();
  await import('../src/main');
}
const $ = (id: string) => document.getElementById(id) as HTMLInputElement;
function submit(studentId: string, name: string, eventId: string) {
  $('studentId').value = studentId;
  $('studentName').value = name;
  ($('eventId') as unknown as HTMLSelectElement).value = eventId;
  ($('reg-form') as unknown as HTMLFormElement).requestSubmit();
}
const resetButton = () => document.getElementById('reset-data') as HTMLButtonElement;
const e1Row = () => (document.querySelector('#events-body tr') as HTMLTableRowElement).textContent;

describe('UI regression tests (review findings)', () => {
  beforeEach(loadPage);

  it('M1/R1: Reset demo data updates the table and clears the old result', () => {
    submit('S1001', 'Aida Nur', 'E1');
    expect(e1Row()).toContain('2 / 3');
    expect(() => resetButton().click()).not.toThrow();
    const errors: unknown[] = [];
    window.addEventListener('error', (e) => errors.push(e));
    resetButton().click();
    expect(errors).toEqual([]);
    expect(e1Row()).toContain('3 / 3');
    const box = $('result');
    expect(box.textContent).toBe('Demo data was reset.');
    expect(box.dataset.reason).toBeUndefined();
    expect(($('studentId')).value).toBe('');
  });

  it('M1: no form control shadows a form method (DOM clobbering of form.reset / form.submit)', () => {
    const form = $('reg-form') as unknown as HTMLFormElement;
    const reserved = ['reset', 'submit', 'action', 'method', 'target', 'elements', 'length', 'name', 'id', 'enctype', 'requestSubmit'];
    const clashes = [...form.querySelectorAll('[id], [name]')]
      .flatMap((el) => [el.id, el.getAttribute('name') ?? ''])
      .filter((v) => reserved.includes(v));
    expect(clashes).toEqual([]);
  });

  it('D06/AC5: broken event data shows an error and disables registration', async () => {
    vi.resetModules();
    vi.doMock('../shared/events.json', () => ({ default: { now: '2026-12-01T12:00', events: [{ id: 'E1', title: 'X', capacity: 1, deadline: 'tomorrow', status: 'open', registered: [] }] } }));
    await import('../src/main');
    const err = document.getElementById('load-error') as HTMLElement;
    expect(err.hidden).toBe(false);
    expect(err.textContent).toContain('E1: deadline must be YYYY-MM-DDTHH:MM');
    expect(($('studentId')).disabled).toBe(true);
    vi.doUnmock('../shared/events.json');
  });

  it('AC6: user text is rendered as text, never as HTML', () => {
    submit('S1001', "D'Artagnan", 'E1');
    expect($('result').querySelector('.result-message')?.textContent).toContain("D'Artagnan");
    expect($('result').querySelectorAll('script, img').length).toBe(0);
  });
});
