// Game state: the two hidden meters, flags (= what the characters remember), progress and the journal.
// Everything is saved to localStorage after every change.
import type { Choice, Content, Effects, Line, Option } from './types';

export interface JournalEntry {
  stop: string;
  lines: string[];
}

export interface GameState {
  yeoreum: number;
  gaeul: number;
  flags: string[];
  completed: string[];
  journal: JournalEntry[];
  /** The stop being played and the next beat, so a refresh resumes mid-scene. */
  current: { stop: string; beat: number } | null;
  /** Picked once when the route is finished, so a refresh shows the same ending. */
  ending: EndingId | null;
}

const KEY = 'hearme-save-v1';

export function newState(): GameState {
  return { yeoreum: 0, gaeul: 0, flags: [], completed: [], journal: [], current: null, ending: null };
}

export const state: GameState = load() ?? newState();

function load(): GameState | null {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? { ...newState(), ...JSON.parse(raw) } : null;
  } catch {
    return null;
  }
}

export function save(): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    // Private mode or storage full: the game still plays, it just won't remember.
  }
}

export function hasSave(): boolean {
  return state.completed.length > 0 || state.current !== null;
}

export function clearSave(): void {
  Object.assign(state, newState());
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* ignore */
  }
}

export function hasFlag(flag: string): boolean {
  return state.flags.includes(flag);
}

/** `if` conditions: "flag" or "!flag". No condition means always. */
export function passes(cond?: string): boolean {
  if (!cond) return true;
  return cond.startsWith('!') ? !hasFlag(cond.slice(1)) : hasFlag(cond);
}

export function effectsOf(o: Option): Effects {
  if (o.effectsIf && hasFlag(o.effectsIf.flag)) return o.effectsIf.effects;
  return o.effects ?? {};
}

export function applyEffects(e: Effects): void {
  state.yeoreum += e.yeoreum ?? 0;
  state.gaeul += e.gaeul ?? 0;
  for (const f of e.flags ?? []) if (!hasFlag(f)) state.flags.push(f);
}

export function addJournal(stop: string, line: string): void {
  let entry = state.journal.find((j) => j.stop === stop);
  if (!entry) state.journal.push((entry = { stop, lines: [] }));
  entry.lines.push(line);
}

export function isChoice(b: Line | Choice): b is Choice {
  return 'choice' in b;
}

/**
 * Highest score each meter can reach, summed over every choice in every playable stop.
 * Endings use shares of this, so adding stops never breaks the thresholds.
 */
export function maxScores(c: Content): { yeoreum: number; gaeul: number } {
  const max = { yeoreum: 0, gaeul: 0 };
  for (const d of Object.values(c.dialogue)) {
    for (const b of d.beats) {
      if (!isChoice(b)) continue;
      for (const m of ['yeoreum', 'gaeul'] as const) {
        const best = Math.max(
          0,
          ...b.options.flatMap((o) => [o.effects?.[m] ?? 0, o.effectsIf?.effects[m] ?? -Infinity]),
        );
        max[m] += best;
      }
    }
  }
  return max;
}

export type EndingId = 'canon' | 'lid' | 'season';

/** Spec section 6, checked in order. */
export function selectEnding(c: Content): EndingId {
  const max = maxScores(c);
  const share = (v: number, m: number) => (m > 0 ? v / m : 0);
  const y = share(state.yeoreum, max.yeoreum);
  const g = share(state.gaeul, max.gaeul);
  if (y >= 0.6 && g >= 0.4 && !hasFlag('shouted_once')) return 'canon';
  if (y >= 0.3) return 'lid';
  return 'season';
}
