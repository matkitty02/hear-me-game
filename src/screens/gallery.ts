// Every place on the route: the film still (then), Matina's photo (now), the address and the film scene.
import { h } from '../dom';
import { photoUrls, sketchUrl, stillUrls, storyStops } from '../content';
import { backButton } from './common';
import type { Content, Location } from '../types';

export function galleryScreen(c: Content): HTMLElement {
  const places = storyStops(c);
  return h(
    'main',
    { class: 'screen screen-gallery' },
    backButton(),
    h('h2', {}, 'Gallery'),
    h('section', { class: 'gallery' }, ...places.map((l) => item(l))),
  );
}

function item(l: Location): HTMLElement {
  const [photo = null, ...more] = photoUrls(l);
  const then = stillUrls(l.id)[0] ?? sketchUrl(l.id);
  const img = (src: string | null, alt: string) => (src ? h('img', { src, alt, loading: 'lazy' }) : null);
  return h(
    'article',
    { class: 'card gallery-item' },
    h(
      'div',
      { class: `gallery-imgs${photo ? '' : ' gallery-imgs-one'}` },
      img(then, `${l.name} in the film`),
      img(photo, `${l.name} today`),
    ),
    ...more.map((src) => h('img', { class: 'gallery-extra', src, alt: `${l.name} today`, loading: 'lazy' })),
    l.fieldwork.streetView ? h('p', { class: 'small' }, 'Street view image') : null,
    h('h3', {}, l.name),
    h('p', { class: 'small' }, l.address),
    h('p', {}, l.filmScene),
  );
}
