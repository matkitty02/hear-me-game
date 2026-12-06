// The ending picked from the meters (game.ts selectEnding), then the "Who heard what" epilogue card.
import { h } from '../dom';
import { go, onLeave } from '../router';
import { state, save } from '../game';
import { createStage } from '../dialogueBox';
import { backButton } from './common';
import type { Content } from '../types';

export function endingScreen(c: Content): HTMLElement {
  if (!state.ending) {
    queueMicrotask(() => go('map'));
    return h('main');
  }
  const ending = c.endings[state.ending];
  const ui = createStage(c);
  window.addEventListener('keydown', ui.onKey);
  onLeave(() => window.removeEventListener('keydown', ui.onKey));

  const place = (id?: string | null) => c.locations.find((l) => l.id === (id ?? ending.place));
  const title = h('p', { class: 'ending-title' }, `Ending: “${ending.title}”`);
  const epilogue = h('section', { class: 'paper epilogue', hidden: true });
  let i = 0;

  function step() {
    const line = ending.beats[i];
    if (!line) return showEpilogue();
    const l = place(line.place);
    if (l) ui.setPlace(l.id, l.name, l.sound);
    i++;
    ui.showLine(line, step);
  }

  function showEpilogue() {
    save();
    epilogue.hidden = false;
    epilogue.replaceChildren(h('h2', {}, c.endings.epilogue.title), ...c.endings.epilogue.text.map((t) => h('p', {}, t)));
    ui.showButtons([
      h('button', { class: 'btn btn-primary', type: 'button', onclick: () => go('gallery') }, 'See the gallery'),
      h('button', { class: 'btn', type: 'button', onclick: () => go('credits') }, 'Credits and sources'),
    ]);
    epilogue.scrollIntoView({ behavior: 'smooth' });
  }

  step();
  return h('main', { class: 'screen screen-ending' }, h('div', { class: 'topbar' }, backButton(), title), ui.stage, ui.box, epilogue);
}
