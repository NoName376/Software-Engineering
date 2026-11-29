import type { EventData, RegistrationResult } from './types';
import { seatsLeft } from './registry';

/** User-facing output only (AC6): every value is written with textContent. */

const el = <K extends keyof HTMLElementTagNameMap>(tag: K, text?: string, cls?: string) => {
  const n = document.createElement(tag);
  if (text !== undefined) n.textContent = text;
  if (cls) n.className = cls;
  return n;
};

export function renderEvents(table: HTMLTableSectionElement, select: HTMLSelectElement, state: EventData): void {
  table.replaceChildren(
    ...state.events.map((e) => {
      const tr = el('tr');
      const status = e.status === 'cancelled' ? 'cancelled' : state.now >= e.deadline ? 'closed' : 'open';
      tr.append(el('td', e.id), el('td', e.title), el('td', e.deadline.replace('T', ' ')), el('td', status, `badge ${status}`),
        el('td', `${seatsLeft(e)} / ${e.capacity}`));
      return tr;
    }),
  );
  const current = select.value;
  select.replaceChildren(el('option', 'Choose an event…'), ...state.events.map((e) => {
    const o = el('option', `${e.id} – ${e.title}`);
    o.value = e.id;
    return o;
  }));
  (select.options[0] as HTMLOptionElement).value = '';
  select.value = current;
}

export function renderResult(box: HTMLElement, r: RegistrationResult): void {
  box.className = `result ${r.status === 'REGISTERED' ? 'ok' : 'error'}`;
  box.replaceChildren(
    el('p', r.status === 'REGISTERED' ? 'Registered' : 'Rejected', 'result-status'),
    el('p', r.message, 'result-message'),
    el('p', `reasonCode = ${r.reasonCode} · seatsLeft = ${r.seatsLeft ?? '–'}`, 'result-meta'),
  );
  box.dataset.reason = r.reasonCode;
  box.dataset.seats = r.seatsLeft === null ? '' : String(r.seatsLeft);
}

/** Reset shows one neutral message and removes every trace of the previous result (R1). */
export function renderReset(box: HTMLElement): void {
  box.className = 'result';
  box.replaceChildren(document.createTextNode('Demo data was reset.'));
  delete box.dataset.reason;
  delete box.dataset.seats;
}
