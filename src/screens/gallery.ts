// Every place on the route: the film still (then), Matina's photo (now), the address and the film scene.
import { h } from '../dom';
import { photoUrl, sketchUrl, stillUrls, storyStops } from '../content';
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
    h(
      'p',
      { class: 'lede' },
      `The filming places, then and now: a still from the film, and a photo taken on site by Matina Asgari (${withPhotos} of ${places.length}).`,
    ),
    h('section', { class: 'gallery' }, ...places.map((l) => item(l))),
  );
}

function item(l: Location): HTMLElement {
  const photo = photoUrl(l);
  const then = stillUrls(l.id)[0] ?? sketchUrl(l.id);
  const img = (src: string | null, alt: string, label: string) =>
    src ? h('img', { src, alt, loading: 'lazy' }) : h('div', { class: 'img-slot' }, label);
  return h(
    'article',
    { class: 'card gallery-item' },
    h(
      'div',
      { class: 'gallery-imgs' },
      img(then, `${l.name} in the film`, 'Film still coming'),
      img(photo, `${l.name} today`, 'Photo coming'),
    ),
    h('h3', {}, l.name),
    h('p', { class: 'small' }, l.address),
    h('p', {}, l.filmScene),
  );
}
