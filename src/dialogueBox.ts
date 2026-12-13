// The stage (sketch, sprite, sound indicator) and the dialogue box. Used by scenes and endings.
import { h } from './dom';
import { sceneImageUrl, speakerName, sketchUrl, spriteUrl, stillUrls } from './content';
import { ambient, levels, isMuted } from './audio';
import type { Content, Line, Mode, Sound } from './types';

const MODE_LABEL: Record<Mode, string> = {
  spoken: 'spoken',
  signed: 'signed (KSL)',
  written: 'written',
  narration: 'narration',
  silent: 'no sound',
};

export function createStage(c: Content) {
  const bg = h('img', { class: 'stage-bg', alt: '' });
  const name = h('span', { class: 'stage-name' });
  const sprite = h('img', { class: 'stage-sprite', alt: '' });
  const bars = h('span', { class: 'sound-bars', 'aria-hidden': 'true' }, h('i'), h('i'), h('i'), h('i'), h('i'));
  const soundLabel = h('span', { class: 'sound-label' });
  const sound = h('div', { class: 'sound' }, bars, soundLabel);
  const stage = h('div', { class: 'stage' }, bg, name, sprite, sound);

  const speaker = h('span', { class: 'speaker' });
  const mode = h('span', { class: 'mode' });
  const text = h('p', { class: 'line', 'aria-live': 'polite' });
  const actions = h('div', { class: 'actions' });
  const box = h('section', { class: 'dialogue' }, h('div', { class: 'who' }, speaker, mode), text, actions);

  let placeSound: Sound = 'quiet';
  let placeId = '';

  function setPlace(id: string, label: string, s: Sound) {
    const url = sceneImageUrl(id) ?? sketchUrl(id) ?? stillUrls(id)[0] ?? null;
    bg.hidden = !url;
    if (url) bg.src = url;
    name.textContent = label;
    name.hidden = !!url;
    placeSound = s;
    placeId = id;
  }

  // The ambient sound sinks away whenever Ga-eul is the focus; the label says which level is playing.
  let level: Sound = 'quiet';
  function setSound(focusGaeul: boolean) {
    level = focusGaeul ? 'silence' : placeSound;
    sound.dataset.level = level;
    ambient(placeId, level);
  }

  // The bars are a live meter of what is coming out of the speakers, so they always match what you hear.
  const barEls = [...bars.children] as HTMLElement[];
  let shown = false;
  function meter() {
    if (sound.isConnected) shown = true;
    else if (shown) return; // the screen was left: stop
    const off = isMuted();
    const label = off ? 'sound off' : level;
    if (soundLabel.textContent !== label) {
      soundLabel.textContent = label;
      sound.setAttribute('aria-label', `Sound: ${label}`);
    }
    levels(barEls.length).forEach((v, i) => (barEls[i].style.height = `${Math.round(3 + v * 25)}px`));
    requestAnimationFrame(meter);
  }
  requestAnimationFrame(meter);

  function setBox(who: string | null, m: Mode | 'choice', label: string, t: string) {
    speaker.textContent = who ? speakerName(c, who) : '';
    speaker.hidden = !who;
    mode.textContent = label;
    mode.hidden = !label;
    mode.dataset.mode = m;
    box.dataset.mode = m;
    text.textContent = t;
  }

  function showLine(line: Line, onNext: () => void) {
    const who = line.speaker ?? null;
    setBox(who, line.mode, MODE_LABEL[line.mode], line.text);
    setSound(who === 'gaeul');
    const url = who ? spriteUrl(`${who}-${line.mode === 'signed' ? 'signing' : 'standing'}`) : null;
    sprite.hidden = !url;
    if (url) sprite.src = url;
    actions.replaceChildren(h('button', { class: 'btn btn-primary next', type: 'button', onclick: onNext }, 'Next'));
  }

  function showChoice(prompt: string, options: string[], onPick: (n: number) => void) {
    setBox(null, 'choice', '', prompt);
    setSound(false);
    actions.replaceChildren(
      h(
        'div',
        { class: 'choices' },
        ...options.map((o, n) =>
          h('button', { class: 'btn choice', type: 'button', onclick: () => onPick(n) }, h('span', { class: 'choice-key' }, String(n + 1)), o),
        ),
      ),
    );
  }

  function showButtons(buttons: HTMLElement[]) {
    actions.replaceChildren(h('div', { class: 'end-actions' }, ...buttons));
  }

  /** Enter / Space for Next, 1-9 for choices. Returns the listener so the screen can remove it. */
  function onKey(e: KeyboardEvent) {
    if (document.querySelector('dialog[open]')) return;
    const next = actions.querySelector<HTMLButtonElement>('.next');
    if ((e.key === 'Enter' || e.key === ' ') && next) {
      e.preventDefault();
      next.click();
    } else if (/^[1-9]$/.test(e.key)) {
      actions.querySelectorAll<HTMLButtonElement>('.choice')[Number(e.key) - 1]?.click();
    }
  }

  return { stage, box, setPlace, showLine, showChoice, showButtons, onKey };
}
