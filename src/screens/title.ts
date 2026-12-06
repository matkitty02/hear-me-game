import { h } from '../dom';
import { go } from '../router';
import type { Content } from '../types';

export function titleScreen(c: Content): HTMLElement {
  return h(
    'main',
    { class: 'screen screen-title' },
    h(
      'div',
      { class: 'title-card' },
      h('p', { class: 'eyebrow' }, `${c.credits.film.titleKo} · a delivery route through Seoul`),
      h('h1', { class: 'title' }, h('em', {}, 'Hear Me'), h('br'), 'Delivery Route'),
      h('p', { class: 'premise' }, 'Summer in Seoul, a scooter full of lunchboxes, and a love story told in sign language.'),
      h(
        'div',
        { class: 'about' },
        h(
          'p',
          {},
          "You are Yong-jun. You have a philosophy degree, no plan, and a delivery route for your parents' lunchbox shop. ",
          'On one delivery you meet Yeo-reum, who spends her days making her younger sister Ga-eul\'s swimming dream possible. ',
          'You learned sign language as a kid, so you sign to her.',
        ),
        h(
          'p',
          {},
          'Ride through real filming locations of ',
          h('em', {}, 'Hear Me: Our Summer'),
          ' (청설, 2024). At each stop, play the scene, make choices the sisters will remember, and see the place as it looks today in photos taken on site.',
        ),
        h('p', { class: 'meta' }, 'about 15–20 minutes · three endings · captions always on'),
      ),
      h(
        'nav',
        { class: 'menu' },
        h('button', { class: 'btn btn-primary', type: 'button', onclick: () => go('map') }, 'Start'),
        h('button', { class: 'btn', type: 'button', onclick: () => go('gallery') }, 'Gallery'),
        h('button', { class: 'btn', type: 'button', onclick: () => go('who') }, "Who's who"),
      ),
      h('button', { class: 'link-btn', type: 'button', onclick: () => go('credits') }, 'Credits and sources'),
    ),
  );
}

