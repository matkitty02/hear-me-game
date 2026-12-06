// The delivery map: real coordinates on OpenStreetMap, pins grouped by district.
// Stops play in story order; only the next one is open. The scooter rides there before the scene starts.
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { h } from '../dom';
import { go, onLeave } from '../router';
import { state, save, selectEnding } from '../game';
import { storyStops, nextStop } from '../content';
import { notebookButton } from '../ui';
import { backButton } from './common';
import type { Content, Location } from '../types';

const RIDE_MS = 1600;

export function mapScreen(c: Content): HTMLElement {
  const stops = storyStops(c);
  const next = nextStop(c, state.completed);
  const done = stops.filter((s) => state.completed.includes(s.id));
  const here = done[done.length - 1] ?? stops[0];

  const mapEl = h('div', { class: 'map' });
  const card = h('section', { class: 'map-card' });
  const root = h(
    'main',
    { class: 'screen screen-map' },
    h('div', { class: 'topbar' }, backButton(), h('span', { class: 'place' }, `${done.length} of ${stops.length} delivered`), notebookButton(c)),
    mapEl,
    card,
  );

  let map: L.Map | null = null;
  let scooter: L.Marker;

  // Leaflet needs the element in the page to measure it.
  requestAnimationFrame(() => {
    const m = (map = L.map(mapEl, { zoomControl: true, scrollWheelZoom: true }));
    onLeave(() => m.remove());
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    }).addTo(m);

    // One layer per district, so the legend can show and hide them.
    const layers: Record<string, L.LayerGroup> = {};
    for (const d of c.districts) layers[d.id] = L.layerGroup().addTo(m);

    for (const l of c.locations) {
      if (!l.coords) continue;
      const n = stops.indexOf(l);
      const status = n < 0 ? 'film' : state.completed.includes(l.id) ? 'done' : l === next ? 'next' : 'locked';
      const icon = L.divIcon({
        className: `pin pin-${status}`,
        html: n < 0 ? '' : `<span>${n + 1}</span>`,
        iconSize: n < 0 ? [14, 14] : [30, 30],
      });
      L.marker(l.coords, { icon, title: l.name, keyboard: true })
        .bindPopup(() => popup(c, l, status, () => ride(m, here, l)))
        .addTo(layers[l.district]);
    }
    const names = Object.fromEntries(c.districts.map((d) => [d.name, layers[d.id]]));
    L.control.layers(undefined, names, { collapsed: true }).addTo(m);

    // The route so far, and the scooter where Yong-jun is now.
    const path = done.filter((s) => s.coords).map((s) => s.coords!);
    if (path.length > 1) L.polyline(path, { color: '#d9707f', weight: 3, dashArray: '6 8' }).addTo(m);
    scooter = L.marker(here.coords!, {
      icon: L.divIcon({ className: 'scooter', html: '🛵', iconSize: [34, 34] }),
      interactive: false,
      zIndexOffset: 1000,
    }).addTo(m);

    // First visit: show the whole route across Seoul. After that: where you are and where you're going.
    const focus = (done.length ? [here, next] : stops).filter((s): s is Location => !!s?.coords).map((s) => s.coords!);
    if (focus.length > 1) m.fitBounds(L.latLngBounds(focus), { padding: [60, 60], maxZoom: 16 });
    else m.setView(focus[0], 15);
  });

  function ride(map: L.Map, from: Location, to: Location) {
    map.closePopup();
    const a = L.latLng(from.coords!), b = L.latLng(to.coords!);
    map.fitBounds(L.latLngBounds([a, b]), { padding: [60, 60], maxZoom: 16 });
    L.polyline([a, b], { color: '#3f8f74', weight: 3, dashArray: '6 8' }).addTo(map);
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const start = performance.now();
    const frame = (t: number) => {
      const k = reduce ? 1 : Math.min(1, (t - start) / RIDE_MS);
      const e = k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2;
      scooter.setLatLng([a.lat + (b.lat - a.lat) * e, a.lng + (b.lng - a.lng) * e]);
      if (k < 1) requestAnimationFrame(frame);
      else go('scene', to.id);
    };
    requestAnimationFrame(frame);
  }

  // The card under the map: what to do next.
  if (next) {
    card.append(
      h('p', { class: 'map-card-label' }, `Stop ${stops.indexOf(next) + 1} · ${districtName(c, next)}`),
      h('h2', {}, next.name),
      h('p', { class: 'small' }, next.address),
      h(
        'button',
        {
          class: 'btn btn-primary',
          type: 'button',
          onclick: () => (map ? ride(map, here, next) : go('scene', next.id)),
        },
        'Ride there',
      ),
    );
  } else {
    card.append(
      h('h2', {}, 'Every lunchbox delivered.'),
      h('p', {}, 'One stop left: back to the shop where it all started.'),
      h(
        'button',
        {
          class: 'btn btn-primary',
          type: 'button',
          onclick: () => {
            state.ending ??= selectEnding(c);
            save();
            go('ending');
          },
        },
        'Ride back to Mijeong Dosirak',
      ),
    );
  }
  return root;
}

function districtName(c: Content, l: Location): string {
  return c.districts.find((d) => d.id === l.district)?.name ?? '';
}

function popup(c: Content, l: Location, status: string, onRide: () => void): HTMLElement {
  const body = h(
    'div',
    { class: 'popup' },
    h('strong', {}, l.name),
    h('p', { class: 'small' }, `${districtName(c, l)} · ${l.address}`),
    h('p', {}, l.filmScene),
  );
  if (status === 'next') body.append(h('button', { class: 'btn btn-primary', type: 'button', onclick: onRide }, 'Ride here'));
  else if (status === 'locked') body.append(h('p', { class: 'small' }, 'Locked: the route goes in story order.'));
  else if (status === 'done') body.append(h('p', { class: 'small' }, 'Delivered.'));
  else body.append(h('p', { class: 'small' }, 'Filming place, not on the delivery route.'));
  return body;
}
