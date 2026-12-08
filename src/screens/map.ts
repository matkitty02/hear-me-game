// The delivery map: real coordinates on OpenStreetMap.
// Two tabs: "Delivery route" (the 15 stops, played in story order) and "Film places" (the other filming
// places, with a list). Nearby pins merge into numbered bubbles (Leaflet.markercluster); the next stop never does.
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import 'leaflet.markercluster';
import 'leaflet.markercluster/dist/MarkerCluster.css';
import { h } from '../dom';
import { go, onLeave } from '../router';
import { state, save, selectEnding } from '../game';
import { storyStops, nextStop } from '../content';
import { notebookButton } from '../ui';
import { backButton } from './common';
import type { Content, Location } from '../types';

const RIDE_MS = 1600;
const TIP_KEY = 'hearme-tip-film-places';

type Status = 'done' | 'next' | 'locked' | 'film';

export function mapScreen(c: Content, tab: 'route' | 'film'): HTMLElement {
  const stops = storyStops(c);
  const films = c.locations
    .filter((l) => l.type === 'map-only' && l.coords)
    .sort((a, b) => (a.filmOrder ?? 'Z').localeCompare(b.filmOrder ?? 'Z'));
  const next = nextStop(c, state.completed);
  const done = stops.filter((s) => state.completed.includes(s.id));
  const here = done[done.length - 1] ?? stops[0];

  const mapEl = h('div', { class: 'map' });
  const below = h('section', { class: 'map-below' });
  const tabBtn = (id: 'route' | 'film', label: string) =>
    h(
      'button',
      { class: `tab${tab === id ? ' tab-on' : ''}`, type: 'button', 'aria-pressed': String(tab === id), onclick: () => go('map', id === 'film' ? 'film' : undefined) },
      label,
    );

  const root = h(
    'main',
    { class: 'screen screen-map' },
    h('div', { class: 'topbar' }, backButton(), h('span', { class: 'place' }, `${done.length} of ${stops.length} delivered`), notebookButton(c)),
    h('nav', { class: 'tabs' }, tabBtn('route', 'Delivery route'), tabBtn('film', `Film places (${films.length})`)),
    mapEl,
    legend(tab),
    below,
  );

  let map: L.Map | null = null;
  let cluster: L.MarkerClusterGroup | null = null;
  let scooter: L.Marker;
  const markers = new Map<string, L.Marker>();

  // Leaflet needs the element in the page to measure it.
  requestAnimationFrame(() => {
    const m = (map = L.map(mapEl, { zoomControl: true, scrollWheelZoom: true }));
    onLeave(() => m.remove());
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    }).addTo(m);

    const group = (cluster = L.markerClusterGroup({ maxClusterRadius: 40, showCoverageOnHover: false }));
    m.addLayer(group);

    const pin = (l: Location, status: Status, n: number) => {
      const isFilm = status === 'film';
      const marker = L.marker(l.coords!, {
        icon: L.divIcon({ className: `pin pin-${status}`, html: isFilm ? '' : `<span>${n + 1}</span>`, iconSize: isFilm ? [16, 16] : [30, 30] }),
        title: l.name,
        keyboard: true,
      }).bindPopup(() => popup(c, l, status, () => map && ride(map, here, l)));
      // Short label next to each filming place, so the blue pins explain themselves.
      if (isFilm && l.label) marker.bindTooltip(l.label, { permanent: true, direction: 'right', offset: [8, 0], className: 'pin-label' });
      markers.set(l.id, marker);
      // The next stop stays outside the clusters, so it is always visible and tappable.
      if (status === 'next') marker.addTo(m);
      else group.addLayer(marker);
    };

    if (tab === 'route') {
      stops.forEach((l, n) => {
        if (l.coords) pin(l, state.completed.includes(l.id) ? 'done' : l === next ? 'next' : 'locked', n);
      });
      films.forEach((l) => pin(l, 'film', 0));
      const path = done.filter((s) => s.coords).map((s) => s.coords!);
      if (path.length > 1) L.polyline(path, { color: '#d9707f', weight: 3, dashArray: '6 8' }).addTo(m);
      scooter = L.marker(here.coords!, {
        icon: L.divIcon({ className: 'scooter', html: '🛵', iconSize: [34, 34] }),
        interactive: false,
        zIndexOffset: 1000,
      }).addTo(m);
      // First visit: the whole route across Seoul. After that: where you are and where you're going.
      const focus = (done.length ? [here, next] : stops).filter((s): s is Location => !!s?.coords).map((s) => s.coords!);
      if (focus.length > 1) m.fitBounds(L.latLngBounds(focus), { padding: [50, 50], maxZoom: 16 });
      else m.setView(focus[0], 15);
    } else {
      films.forEach((l) => pin(l, 'film', 0));
      m.fitBounds(L.latLngBounds(films.map((l) => l.coords!)), { padding: [40, 40] });
    }
  });

  function ride(m: L.Map, from: Location, to: Location) {
    m.closePopup();
    const a = L.latLng(from.coords!), b = L.latLng(to.coords!);
    m.fitBounds(L.latLngBounds([a, b]), { padding: [60, 60], maxZoom: 16 });
    L.polyline([a, b], { color: '#3f8f74', weight: 3, dashArray: '6 8' }).addTo(m);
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

  // From the list: zoom until the pin is out of its bubble, then open its card.
  function show(l: Location) {
    const marker = markers.get(l.id);
    if (!cluster || !marker) return;
    mapEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
    cluster.zoomToShowLayer(marker, () => marker.openPopup());
  }

  if (tab === 'film') {
    below.append(
      h('p', { class: 'lede' }, 'Other places where the film was shot. They are not on the delivery route, but each one is part of the story.'),
      h(
        'ol',
        { class: 'film-list' },
        ...films.map((l) =>
          h(
            'li',
            {},
            h(
              'button',
              { type: 'button', onclick: () => show(l) },
              h('span', { class: 'film-label' }, l.label ?? l.name),
              h('span', { class: 'film-name' }, l.name),
              h('span', { class: 'film-scene' }, l.filmScene),
            ),
          ),
        ),
      ),
    );
  } else if (next) {
    below.classList.add('map-card');
    below.append(
      ...filmTip(),
      h('p', { class: 'map-card-label' }, `Stop ${stops.indexOf(next) + 1} · ${districtName(c, next)}`),
      h('h2', {}, next.name),
      h('p', { class: 'small' }, next.address),
      h('button', { class: 'btn btn-primary', type: 'button', onclick: () => (map ? ride(map, here, next) : go('scene', next.id)) }, 'Ride there'),
    );
  } else {
    below.classList.add('map-card');
    below.append(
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

// What each pin means. Always visible, so nothing needs explaining.
function legend(tab: 'route' | 'film'): HTMLElement {
  const item = (cls: string, label: string) => h('li', {}, h('i', { class: `key-dot pin-${cls}` }), label);
  return h(
    'ul',
    { class: 'map-key' },
    ...(tab === 'route'
      ? [item('next', 'Next stop'), item('done', 'Delivered'), item('locked', 'Later stops'), item('film', 'Other filming places')]
      : [item('film', 'Filming place: tap a pin or a name below')]),
    h('li', {}, h('i', { class: 'key-bubble' }, '3'), 'Pins close together: tap to zoom in'),
  );
}

// A one-time tip on the first visit, pointing at the blue pins and the Film places tab.
function filmTip(): HTMLElement[] {
  let seen = true;
  try {
    seen = localStorage.getItem(TIP_KEY) === '1';
    localStorage.setItem(TIP_KEY, '1');
  } catch {
    /* no storage: skip the tip */
  }
  return seen ? [] : [h('p', { class: 'film-tip' }, 'Tip: the small blue pins are other places from the film. Tap one, or open the Film places tab.')];
}

function districtName(c: Content, l: Location): string {
  return c.districts.find((d) => d.id === l.district)?.name ?? '';
}

function popup(c: Content, l: Location, status: Status, onRide: () => void): HTMLElement {
  const body = h(
    'div',
    { class: 'popup' },
    l.label ? h('span', { class: 'film-label' }, l.label) : null,
    h('strong', {}, l.name),
    h('p', { class: 'small' }, `${districtName(c, l)} · ${l.address}`),
    h('p', {}, l.filmScene),
  );
  if (status === 'next') body.append(h('button', { class: 'btn btn-primary', type: 'button', onclick: onRide }, 'Ride here'));
  else if (status === 'locked') body.append(h('p', { class: 'small' }, 'Later on the route: stops open in story order.'));
  else if (status === 'done') body.append(h('p', { class: 'small' }, 'Delivered.'));
  else body.append(h('p', { class: 'small' }, 'Filming place, not on the delivery route.'));
  return body;
}
