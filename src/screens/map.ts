// Temporary stop list until the Leaflet map arrives in milestone 3. Same rules: stops play in story order,
// and only the next one is open.
import { h } from '../dom';
import { go } from '../router';
import { state } from '../game';
import { storyStops } from '../content';
import { openJournal } from '../ui';
import { backButton } from './common';
import type { Content } from '../types';

export function mapScreen(c: Content): HTMLElement {
  const stops = storyStops(c);
  const next = stops.find((s) => !state.completed.includes(s.id));
  const district = (id: string) => c.districts.find((d) => d.id === id)?.name ?? '';
  return h(
    'main',
    { class: 'screen screen-map' },
    h(
      'div',
      { class: 'topbar' },
      backButton(),
      h('button', { class: 'btn btn-ghost', type: 'button', onclick: () => openJournal(c) }, 'Notebook'),
    ),
    h('h2', {}, 'Delivery route'),
    h('p', { class: 'lede' }, next ? 'Ride to the next stop.' : 'Route finished. The ending arrives in milestone 5.'),
    h(
      'ol',
      { class: 'stops' },
      ...stops.map((s) => {
        const done = state.completed.includes(s.id);
        const open = s === next;
        const status = done ? 'done' : open ? 'next' : 'locked';
        return h(
          'li',
          { class: `stop stop-${status}` },
          h(
            'button',
            { type: 'button', disabled: !open, onclick: () => go('scene', s.id) },
            h('span', { class: 'stop-name' }, s.name),
            h('span', { class: 'stop-meta' }, `${district(s.district)} · ${done ? 'delivered' : open ? 'next stop' : 'locked'}`),
          ),
        );
      }),
    ),
  );
}
