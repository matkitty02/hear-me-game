// After a stop: the sketch dissolves into Matina's photo, with a then/now slider and a fieldwork note.
import { h } from '../dom';
import { go } from '../router';
import { photoUrl, sketchUrl, stillUrls } from '../content';
import type { Content } from '../types';

export function revealScreen(c: Content, id: string): HTMLElement {
  const loc = c.locations.find((l) => l.id === id);
  const photo = loc && photoUrl(loc);
  if (!loc || !photo) {
    queueMicrotask(() => go('map'));
    return h('main');
  }
  const sketch = sketchUrl(id) ?? stillUrls(id)[0];
  const now = h('img', { class: 'reveal-now', src: photo, alt: `${loc.name} today, photo by Matina Asgari` });
  const frame = h('div', { class: 'reveal' }, now);

  if (sketch) {
    // The sketch sits on top and is clipped by the slider: left = summer in the film, right = now.
    const then = h('img', { class: 'reveal-then', src: sketch, alt: `${loc.name} in the film` });
    const slider = h('input', { type: 'range', min: '0', max: '100', value: '100', class: 'reveal-slider', 'aria-label': 'Then and now' });
    const setClip = (v: number) => (then.style.clipPath = `inset(0 ${100 - v}% 0 0)`);
    slider.addEventListener('input', () => setClip(Number(slider.value)));
    frame.append(then, h('span', { class: 'tag reveal-tag-then' }, 'then'), h('span', { class: 'tag reveal-tag-now' }, 'now'), slider);
    // The dissolve: start on the sketch, then slide halfway to show the photo.
    setClip(100);
    setTimeout(() => {
      slider.value = '50';
      then.classList.add('animate');
      setClip(50);
    }, 900);
  }

  const f = loc.fieldwork;
  return h(
    'main',
    { class: 'screen screen-reveal' },
    h('h2', {}, loc.name),
    h('p', { class: 'small' }, loc.address),
    frame,
    h(
      'section',
      { class: 'paper fieldwork' },
      h('h3', {}, 'Fieldwork note'),
      f.visited ? h('p', { class: 'small' }, `Visited ${f.visited}`) : null,
      f.note ? h('p', {}, f.note) : null,
      f.changedSinceFilming ? h('p', {}, h('strong', {}, 'Changed since filming: '), f.changedSinceFilming) : null,
      h('p', { class: 'small' }, `In the film: ${loc.filmScene}`),
    ),
    h('button', { class: 'btn btn-primary', type: 'button', onclick: () => go('map') }, 'Back on the scooter'),
  );
}
