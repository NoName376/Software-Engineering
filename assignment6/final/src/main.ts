import './style.css';
import data from '../shared/events.json';
import type { EventData } from './types';
import { parseEventData } from './data';
import { createState, register } from './registry';
import { renderEvents, renderReset, renderResult } from './view';

const $ = <T extends HTMLElement>(id: string): T => {
  const el = document.getElementById(id);
  if (!el) throw new Error(`Missing #${id} in index.html`);
  return el as T;
};
const form = $<HTMLFormElement>('reg-form');
const table = $<HTMLTableSectionElement>('events-body');
const select = $<HTMLSelectElement>('eventId');
const result = $<HTMLElement>('result');

let START: EventData | null = null;
try {
  START = parseEventData(data);
} catch (e) {
  // Failure handling (AC5): broken data never reaches the rules; registration is disabled.
  const box = $<HTMLElement>('load-error');
  box.hidden = false;
  box.textContent = `Event data could not be loaded (${(e as Error).message}). Registration is disabled.`;
  for (const el of Array.from(form.elements)) (el as HTMLInputElement).disabled = true;
}

if (START) {
  const start = START;
  let state = createState(start);
  renderEvents(table, select, state);
  $('now').textContent = start.now.replace('T', ' ');

  form.addEventListener('submit', (ev) => {
    ev.preventDefault();
    const fd = new FormData(form);
    const out = register(state, {
      studentId: String(fd.get('studentId') ?? ''),
      name: String(fd.get('studentName') ?? ''),
      eventId: String(fd.get('eventId') ?? ''),
    });
    state = out.state;
    renderResult(result, out.result);
    renderEvents(table, select, state);
  });

  $('reset-data').addEventListener('click', () => {
    state = createState(start);
    form.reset();
    renderReset(result);
    renderEvents(table, select, state);
  });
}
