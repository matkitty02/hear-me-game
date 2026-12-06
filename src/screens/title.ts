import { h } from '../dom';
import { go } from '../router';
import { contentSummary } from '../content';
import type { Content } from '../types';

export function titleScreen(c: Content): HTMLElement {
  return h(
    'main',
    { class: 'screen screen-title' },
    h(
      'div',
      { class: 'title-card' },
      h('p', { class: 'eyebrow' }, `${c.credits.film.titleKo} · a delivery route through Seoul`),
      h('h1', { class: 'title' }, 'Hear Me:', h('br'), 'Delivery Route'),
      h(
        'p',
        { class: 'premise' },
        'You are Yong-jun. You deliver lunchboxes by scooter, and every stop is a place where the film was shot.',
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
    import.meta.env.DEV ? devNote(c) : null,
  );
}

function devNote(c: Content): HTMLElement {
  return h(
    'aside',
    { class: 'dev-note' },
    h('strong', {}, 'Dev: '),
    contentSummary(c),
    c.warnings.length ? h('span', { class: 'dev-warn' }, ` · ${c.warnings.length} content warnings (see console)`) : null,
  );
}
