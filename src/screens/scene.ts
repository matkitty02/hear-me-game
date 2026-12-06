import { h } from '../dom';
import { go } from '../router';
import { state, save, passes, effectsOf, applyEffects, addJournal, isChoice } from '../game';
import { speakerName, storyStops } from '../content';
import { openJournal, toast } from '../ui';
import type { Content, Line, Mode, Sound } from '../types';

const MODE_LABEL: Record<Mode, string> = {
  spoken: 'spoken',
  signed: 'signed (KSL)',
  written: 'written',
  narration: 'narration',
  silent: 'no sound',
};

const SOUND_LEVEL: Record<Sound, number> = { street: 4, quiet: 2, muffled: 1, silence: 0 };

export function sceneScreen(c: Content, id: string): HTMLElement {
  const loc = c.locations.find((l) => l.id === id);
  const dialogue = c.dialogue[id];
  const next = storyStops(c).find((s) => !state.completed.includes(s.id));
  // Only the next stop on the route can be played.
  if (!loc || !dialogue || loc !== next) {
    queueMicrotask(() => go('map'));
    return h('main');
  }
  if (state.current?.stop !== id) {
    state.current = { stop: id, beat: 0 };
    save();
  }
  const beats = dialogue.beats;
  const hasChoices = beats.some(isChoice);
  let queue: Line[] = [];

  // --- DOM ---
  const base = import.meta.env.BASE_URL;
  const sketch = h('img', { class: 'stage-bg', src: `${base}sketches/${id}.png`, alt: '' });
  sketch.addEventListener('error', () => sketch.remove());
  const sprite = h('img', { class: 'stage-sprite', alt: '' });
  sprite.addEventListener('error', () => (sprite.hidden = true));
  const bars = h('span', { class: 'sound-bars', 'aria-hidden': 'true' }, h('i'), h('i'), h('i'), h('i'));
  const soundLabel = h('span', { class: 'sound-label' });
  const sound = h('div', { class: 'sound' }, bars, soundLabel);

  const speaker = h('span', { class: 'speaker' });
  const mode = h('span', { class: 'mode' });
  const text = h('p', { class: 'line', 'aria-live': 'polite' });
  const actions = h('div', { class: 'actions' });
  const box = h('section', { class: 'dialogue' }, h('div', { class: 'who' }, speaker, mode), text, actions);

  const root = h(
    'main',
    { class: 'screen screen-scene' },
    h(
      'div',
      { class: 'topbar' },
      h('button', { class: 'btn btn-ghost', type: 'button', onclick: () => go('map') }, '← Route'),
      h('span', { class: 'place' }, loc.name),
      h('button', { class: 'btn btn-ghost', type: 'button', onclick: () => openJournal(c) }, 'Notebook'),
    ),
    h(
      'div',
      { class: 'stage' },
      sketch,
      h('span', { class: 'stage-name' }, loc.name),
      sprite,
      sound,
    ),
    dialogue.status === 'draft' ? h('p', { class: 'draft-note' }, 'Draft scene: to be matched to the film after the rewatch.') : null,
    box,
  );

  // --- Showing beats ---
  function setSound(focusGaeul: boolean) {
    const level = focusGaeul ? 0 : SOUND_LEVEL[loc!.sound];
    sound.dataset.level = String(level);
    soundLabel.textContent = focusGaeul ? 'silence' : loc!.sound;
    sound.setAttribute('aria-label', `Sound: ${soundLabel.textContent}`);
  }

  function showLine(line: Line, onNext: () => void) {
    const who = line.speaker ?? null;
    speaker.textContent = who ? speakerName(c, who) : '';
    speaker.hidden = !who;
    mode.textContent = MODE_LABEL[line.mode];
    mode.dataset.mode = line.mode;
    text.textContent = line.text;
    box.dataset.mode = line.mode;
    setSound(who === 'gaeul');
    if (who) {
      sprite.hidden = false;
      sprite.src = `${base}sprites/${who}-${line.mode === 'signed' ? 'signing' : 'standing'}.png`;
    } else sprite.hidden = true;
    const btn = h('button', { class: 'btn btn-primary next', type: 'button', onclick: onNext }, 'Next');
    actions.replaceChildren(btn);
  }

  function step() {
    const reply = queue.shift();
    if (reply) return showLine(reply, step);

    let i = state.current!.beat;
    while (i < beats.length && !passes(beats[i].if)) i++;
    if (i >= beats.length) return finish();
    state.current!.beat = i;
    save();

    const b = beats[i];
    if (!isChoice(b)) {
      return showLine(b, () => {
        state.current!.beat = i + 1;
        step();
      });
    }

    speaker.hidden = true;
    mode.textContent = 'your choice';
    mode.dataset.mode = 'choice';
    box.dataset.mode = 'choice';
    text.textContent = b.choice;
    const options = b.options.filter((o) => passes(o.if));
    actions.replaceChildren(
      h(
        'div',
        { class: 'choices' },
        ...options.map((o, n) =>
          h(
            'button',
            {
              class: 'btn choice',
              type: 'button',
              onclick: () => {
                applyEffects(effectsOf(o));
                addJournal(id, o.journal ?? o.text);
                state.current!.beat = i + 1;
                save();
                queue = (o.reply ?? []).filter((l) => passes(l.if));
                step();
              },
            },
            h('span', { class: 'choice-key' }, String(n + 1)),
            o.text,
          ),
        ),
      ),
    );
  }

  function finish() {
    state.completed.push(id);
    state.current = null;
    save();
    if (hasChoices) toast("She'll remember that.");
    go('map');
  }

  // Keyboard on desktop: Enter / Space for Next, 1-3 for choices.
  const onKey = (e: KeyboardEvent) => {
    if (!document.contains(root)) return window.removeEventListener('keydown', onKey);
    if (document.querySelector('dialog[open]')) return;
    const btns = actions.querySelectorAll<HTMLButtonElement>('button');
    if ((e.key === 'Enter' || e.key === ' ') && btns.length === 1 && btns[0].classList.contains('next')) {
      e.preventDefault();
      btns[0].click();
    } else if (/^[1-9]$/.test(e.key)) {
      const choice = actions.querySelectorAll<HTMLButtonElement>('.choice')[Number(e.key) - 1];
      choice?.click();
    }
  };
  window.addEventListener('keydown', onKey);

  step();
  return root;
}
