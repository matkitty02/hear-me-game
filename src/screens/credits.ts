import { h } from '../dom';
import { backButton } from './common';
import { confirmReset } from '../ui';
import type { Content, LinkRef } from '../types';

export function creditsScreen(c: Content): HTMLElement {
  const f = c.credits.film;
  return h(
    'main',
    { class: 'screen screen-credits' },
    backButton(),
    h('h2', {}, 'Credits and sources'),
    h(
      'section',
      { class: 'paper' },
      h('h3', {}, 'The film'),
      h('p', {}, h('em', {}, f.title), ` (${f.titleKo}, ${f.year}), directed by ${f.director}. ${f.remakeOf}`),
      h('ul', { class: 'plain' }, ...f.cast.map((x) => h('li', {}, x))),
    ),
    h(
      'section',
      { class: 'paper' },
      h('h3', {}, 'This game'),
      h('p', {}, c.credits.course),
      h('ul', { class: 'plain' }, ...c.credits.made.map((x) => h('li', {}, x))),
      h('p', {}, c.credits.map),
      h('p', { class: 'small' }, c.credits.note),
    ),
    h('section', { class: 'paper' }, h('h3', {}, 'Film stills and posters'), h('p', {}, c.credits.stills.text), links(c.credits.stills.sources)),
    h('section', { class: 'paper' }, h('h3', {}, 'Filming locations'), links(c.credits.locationSource)),
    h('section', { class: 'paper' }, h('h3', {}, 'Story research'), links(c.credits.storySources)),
    h('button', { class: 'btn btn-danger', type: 'button', onclick: confirmReset }, 'Reset the game'),
  );
}

function links(list: LinkRef[]): HTMLElement {
  return h(
    'ul',
    { class: 'sources' },
    ...list.map((s) => h('li', {}, h('a', { href: s.url, target: '_blank', rel: 'noopener' }, s.label))),
  );
}
