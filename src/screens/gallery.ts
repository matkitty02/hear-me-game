// Every place on the route: Matina's photo, the sketch, the address and the film scene.
import { h } from '../dom';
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
