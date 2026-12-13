import charactersFile from '../content/characters.json';
import locationsFile from '../content/locations.json';
import endingsFile from '../content/dialogue/endings.json';
import creditsFile from '../content/credits.json';
import assetsFile from '../content/assets.json';
import { isChoice } from './game';
import type { Content, Dialogue, Endings, Location, Character, District, Credits } from './types';

// Every dialogue file except endings.json, keyed by file name.
const dialogueFiles = import.meta.glob<Dialogue>(['../content/dialogue/*.json', '!../content/dialogue/endings.json'], {
  eager: true,
  import: 'default',
});

const STOP_TYPES = ['delivery', 'conversation', 'passing', 'map-only'];
const SOUNDS = ['street', 'quiet', 'muffled', 'silence'];
const MODES = ['spoken', 'signed', 'written', 'narration', 'silent'];

/** Loads every content file and checks the parts later milestones rely on. Problems become warnings, not crashes. */
export function loadContent(): Content {
  const warnings: string[] = [];
  const characters = charactersFile.characters as Character[];
  const districts = locationsFile.districts as District[];
  const locations = locationsFile.locations as unknown as Location[];

  const dialogue: Record<string, Dialogue> = {};
  for (const [path, d] of Object.entries(dialogueFiles)) {
    const id = path.split('/').pop()!.replace(/\.json$/, '');
    if (d.location !== id) warnings.push(`dialogue/${id}.json says location "${d.location}"`);
    d.beats.forEach((b, i) => {
      const lines = isChoice(b) ? b.options.flatMap((o) => o.reply ?? []) : [b];
      for (const l of lines) if (!MODES.includes(l.mode)) warnings.push(`dialogue/${id}.json beat ${i}: unknown mode "${l.mode}"`);
    });
    dialogue[id] = d;
  }

  const ids = new Set<string>();
  const districtIds = new Set(districts.map((d) => d.id));
  for (const l of locations) {
    if (ids.has(l.id)) warnings.push(`duplicate location id "${l.id}"`);
    ids.add(l.id);
    if (!districtIds.has(l.district)) warnings.push(`${l.id}: unknown district "${l.district}"`);
    if (!STOP_TYPES.includes(l.type)) warnings.push(`${l.id}: unknown type "${l.type}"`);
    if (!SOUNDS.includes(l.sound)) warnings.push(`${l.id}: unknown sound "${l.sound}"`);
    if (l.type !== 'map-only' && !dialogue[l.id]) warnings.push(`${l.id}: playable stop has no dialogue file`);
  }
  for (const id of Object.keys(dialogue)) {
    if (!ids.has(id)) warnings.push(`dialogue/${id}.json has no matching location`);
  }

  if (warnings.length) console.warn('[content]', warnings);
  return {
    characters,
    districts,
    locations,
    dialogue,
    endings: endingsFile as unknown as Endings,
    credits: creditsFile as Credits,
    warnings,
  };
}

/** Short status line, shown on the title screen in dev builds. */
export function contentSummary(c: Content): string {
  const playable = c.locations.filter((l) => l.type !== 'map-only');
  const withNotes = playable.filter((l) => l.sceneNotes).length;
  const photos = c.locations.reduce((n, l) => n + l.fieldwork.photos.length, 0);
  return `${c.locations.length} places · ${playable.length} playable · ${withNotes} with scene notes · ${photos} photos`;
}

/** "Yong-jun" from "Lee Yong-jun": drops the family name. */
export function givenName(name: string): string {
  return name.split(' ').slice(1).join(' ') || name;
}

/** Short name for a speaker id. Falls back to the id for unknown speakers. */
export function speakerName(c: Content, id: string): string {
  const ch = c.characters.find((x) => x.id === id);
  return ch ? givenName(ch.name) : id;
}

/** Playable stops in story order: by filmOrder once the rewatch fills it in, otherwise file order. */
export function storyStops(c: Content): Location[] {
  const playable = c.locations.filter((l) => l.type !== 'map-only');
  return playable
    .map((l, i) => ({ l, i }))
    .sort((a, b) => {
      const fa = a.l.filmOrder, fb = b.l.filmOrder;
      if (fa && fb) return fa.localeCompare(fb);
      if (fa) return -1;
      if (fb) return 1;
      return a.i - b.i;
    })
    .map((x) => x.l);
}

/** The one stop the player can play now, or undefined when the route is finished. */
export function nextStop(c: Content, completed: string[]): Location | undefined {
  return storyStops(c).find((s) => !completed.includes(s.id));
}

// Images that exist in public/ (content/assets.json, written by scripts/list-assets.mjs).
const BASE = import.meta.env.BASE_URL;
const has = (list: string[], file: string) => list.includes(file);

/** Matina's first photo of a place, or null. */
export function photoUrl(l: Location): string | null {
  const f = l.fieldwork.photos.find((p) => has(assetsFile.photos, p));
  return f ? `${BASE}photos/${f}` : null;
}

export function sketchUrl(id: string): string | null {
  return has(assetsFile.sketches, `${id}.png`) ? `${BASE}sketches/${id}.png` : null;
}

export function spriteUrl(name: string): string | null {
  return has(assetsFile.sprites, `${name}.png`) ? `${BASE}sprites/${name}.png` : null;
}

/** Film stills of a place (public/stills/<id>-1.jpg, <id>-2.jpg, ...), first one first. */
export function stillUrls(id: string): string[] {
  const re = new RegExp(`^${id}-\\d+\\.jpg$`);
  return assetsFile.stills.filter((f) => re.test(f)).map((f) => `${BASE}stills/${f}`);
}

/** A picture chosen for the scene backdrop (public/stills/<id>-scene.jpg), or null. */
export function sceneImageUrl(id: string): string | null {
  return has(assetsFile.stills, `${id}-scene.jpg`) ? `${BASE}stills/${id}-scene.jpg` : null;
}

/** Official character poster or film still for a character card (public/stills/char-<id>.jpg). */
export function characterStillUrl(id: string): string | null {
  return has(assetsFile.stills, `char-${id}.jpg`) ? `${BASE}stills/char-${id}.jpg` : null;
}
