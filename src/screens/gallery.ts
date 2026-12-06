// Every place on the route: Matina's photo, the sketch, the address and the film scene. Reset sits at the bottom.
import { h } from '../dom';
import { go } from '../router';
import { clearSave } from '../game';
import { photoUrl, sketchUrl, storyStops } from '../content';
import { backButton } from './common';
import type { Content, Location } from '../types';

export function galleryScreen(c: Content): HTMLElement {
  const places = storyStops(c);
  const withPhotos = places.filter((l) => photoUrl(l)).length;
  return h(
    'main',
    { class: 'screen screen-gallery' },
    backButton(),
    h('h2', {}, 'Gallery'),
    h('p', { class: 'lede' }, `The filming places, then and now. Photos taken on site by Matina Asgari (${withPhotos} of ${places.length}).`),
    h('section', { class: 'gallery' }, ...places.map((l) => item(l))),
    h('button', { class: 'btn btn-danger', type: 'button', onclick: confirmReset }, 'Reset the game'),
  );
}

function item(l: Location): HTMLElement {
  const photo = photoUrl(l);
  const sketch = sketchUrl(l.id);
  const img = (src: string | null, alt: string, label: string) =>
    src ? h('img', { src, alt, loading: 'lazy' }) : h('div', { class: 'img-slot' }, label);
  return h(
    'article',
    { class: 'card gallery-item' },
    h(
      'div',
      { class: 'gallery-imgs' },
      img(photo, `${l.name} today`, 'Photo coming'),
      img(sketch, `${l.name}, sketch`, 'Sketch coming'),
    ),
    h('h3', {}, l.name),
    h('p', { class: 'small' }, l.address),
    h('p', {}, l.filmScene),
  );
}

// In-page confirmation, never the browser's confirm().
function confirmReset() {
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
