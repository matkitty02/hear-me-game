import { h } from '../dom';
import { go, onLeave } from '../router';
import { state, save, passes, effectsOf, applyEffects, addJournal, isChoice } from '../game';
import { photoUrl } from '../content';
import { createStage } from '../dialogueBox';
import { notebookButton, toast } from '../ui';
import { backButton } from './common';
import type { Content, Effects, Line } from '../types';

export function sceneScreen(c: Content, id: string): HTMLElement {
  // main.ts only routes here for the next stop on the route, so both exist.
  const loc = c.locations.find((l) => l.id === id)!;
  const beats = c.dialogue[id].beats;
  if (state.current?.stop !== id) {
    state.current = { stop: id, beat: 0 };
    save();
  }
  let queue: Line[] = [];

  const ui = createStage(c);
  ui.setPlace(id, loc.name, loc.sound);
  window.addEventListener('keydown', ui.onKey);
  onLeave(() => window.removeEventListener('keydown', ui.onKey));

  function step() {
    const reply = queue.shift();
    if (reply) return ui.showLine(reply, step);

    let i = state.current!.beat;
    while (i < beats.length && !passes(beats[i].if)) i++;
    if (i >= beats.length) return finish();
    state.current!.beat = i;
    save();

    const b = beats[i];
    if (!isChoice(b)) {
      return ui.showLine(b, () => {
        state.current!.beat = i + 1;
        step();
      });
    }
    const options = b.options.filter((o) => passes(o.if));
    ui.showChoice(
      b.choice,
      options.map((o) => o.text),
      (n) => {
        const o = options[n];
        const fx = effectsOf(o);
        applyEffects(fx);
        const text = o.reaction ?? rememberLine(fx);
        if (text) toast(text);
        addJournal(id, o.journal ?? o.text);
        state.current!.beat = i + 1;
        save();
        queue = (o.reply ?? []).filter((l) => passes(l.if));
        step();
      },
    );
  }

  function finish() {
    state.completed.push(id);
    state.current = null;
    save();
    // The reveal needs Matina's photo; without one, go straight back to the map.
    go(photoUrl(loc) ? 'reveal' : 'map', photoUrl(loc) ? id : undefined);
  }

  step();
  return h(
    'main',
    { class: 'screen screen-scene' },
    h('div', { class: 'topbar' }, backButton('map', 'Map'), h('span', { class: 'place' }, loc.name), notebookButton(c)),
    ui.stage,
    ui.box,
  );
}

/** Fallback reaction: whoever the choice moved most will remember it. */
function rememberLine(fx: Effects): string | null {
  const y = Math.abs(fx.yeoreum ?? 0);
  const g = Math.abs(fx.gaeul ?? 0);
  if (!y && !g) return null;
  return `${g > y ? 'Ga-eul' : 'Yeo-reum'} will remember that.`;
}
