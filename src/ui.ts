import { h } from './dom';
import { state, clearSave } from './game';
import { go } from './router';
import type { Content } from './types';

/** Small note in the corner that fades out by itself. */
export function toast(text: string): void {
  const el = h('div', { class: 'toast', role: 'status' }, text);
  document.body.append(el);
  setTimeout(() => el.classList.add('toast-out'), 2600);
  setTimeout(() => el.remove(), 3200);
}

/** Yong-jun's notebook: what happened at each stop, in his words. */
export function openJournal(c: Content): void {
  const name = (id: string) => c.locations.find((l) => l.id === id)?.name ?? id;
  const body = state.journal.length
    ? state.journal.map((j) => h('section', {}, h('h3', {}, name(j.stop)), h('ul', {}, ...j.lines.map((l) => h('li', {}, l)))))
    : [h('p', { class: 'empty' }, 'Nothing written yet. Under the first line, still blank.')];
  const dialog = h(
    'dialog',
    { class: 'journal', 'aria-label': "Yong-jun's notebook" },
    h('h2', {}, "Yong-jun's notebook"),
    h('p', { class: 'journal-first' }, 'Find something you actually want.'),
    ...body,
    h('button', { class: 'btn', type: 'button', onclick: () => dialog.close() }, 'Close'),
  );
  dialog.addEventListener('close', () => dialog.remove());
  document.body.append(dialog);
  dialog.showModal();
}

export function notebookButton(c: Content): HTMLButtonElement {
  return h('button', { class: 'btn btn-ghost', type: 'button', onclick: () => openJournal(c) }, 'Notebook');
}

// In-page confirmation, never the browser's confirm().
export function confirmReset() {
  const dialog = h(
    'dialog',
    { class: 'confirm', 'aria-label': 'Reset the game' },
    h('h2', {}, 'Start over?'),
    h('p', {}, 'This clears your choices, the notebook and your progress. It cannot be undone.'),
    h(
      'div',
      { class: 'confirm-actions' },
      h('button', { class: 'btn', type: 'button', onclick: () => dialog.close() }, 'Keep playing'),
      h(
        'button',
        {
          class: 'btn btn-danger',
          type: 'button',
          onclick: () => {
            clearSave();
            dialog.close();
            go('title');
          },
        },
        'Reset',
      ),
    ),
  );
  dialog.addEventListener('close', () => dialog.remove());
  document.body.append(dialog);
  dialog.showModal();
}
