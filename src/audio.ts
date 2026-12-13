// Ambient sound: Matina's field recordings, looped quietly under the dialogue scenes.
// Web Audio, so the filter, volume and pitch can follow the place's sound level (street / quiet / muffled)
// and drop away when Ga-eul is the focus. Starts on the first tap (browsers block sound before that).
import { h } from './dom';
import type { Sound } from './types';

const BASE = import.meta.env.BASE_URL;
const MUTE_KEY = 'hear-me-muted';

// Which recording plays at which stop. Anything not listed plays the default.
const CLIPS: Record<string, string> = {
  // Mapo, the later part of the route
  yeonnam: 'hapjeong-2', greenworld: 'hapjeong-2', club: 'hapjeong-2', yejian: 'hapjeong-2', sulgeurida: 'hapjeong-2', 'huiu-439': 'hapjeong-2',
  // Seongbuk
  store: 'myeongnyun', 'samseon-2': 'myeongnyun', 'samseon-20': 'myeongnyun', 'samseon-44': 'myeongnyun',
  // Dobong: the lunchbox shop
  shop: 'recording-3',
};
const DEFAULT_CLIP = 'hapjeong-1';
// Each recording has two cuts; one is picked at random each time a place's sound starts, for variety.
const pick = (clip: string) => (Math.random() < 0.5 ? clip : `${clip}-b`);

// About half the time the clip also plays backwards, for more variety.
function maybeReverse(buf: AudioBuffer): AudioBuffer {
  if (Math.random() < 0.5) return buf;
  const out = new AudioBuffer({ length: buf.length, numberOfChannels: buf.numberOfChannels, sampleRate: buf.sampleRate });
  for (let ch = 0; ch < buf.numberOfChannels; ch++) out.copyToChannel(buf.getChannelData(ch).slice().reverse(), ch);
  return out;
}

// How each sound level is heard: volume, low-pass cutoff (Hz) and pitch shift (cents).
type Tone = { gain: number; cutoff: number; detune: number };
const TONES: Record<Sound, Tone> = {
  street: { gain: 0.5, cutoff: 12000, detune: 0 },
  quiet: { gain: 0.3, cutoff: 2500, detune: -100 },
  muffled: { gain: 0.3, cutoff: 600, detune: -400 },
  silence: { gain: 0.03, cutoff: 220, detune: -900 }, // Ga-eul's moments: the world sinks away
};

const FADE = 1.5; // seconds, crossfade between recordings
const GLIDE = 0.8; // seconds, tone changes within a place

let ctx: AudioContext | null = null;
let master: GainNode;
let filter: BiquadFilterNode;
let analyser: AnalyserNode;
let current: { clip: string; src: AudioBufferSourceNode; gain: GainNode } | null = null;
let want: { clip: string; tone: Tone } | null = null;
let muted = localStorage.getItem(MUTE_KEY) === '1';
const buffers = new Map<string, Promise<AudioBuffer>>();

function load(clip: string): Promise<AudioBuffer> {
  if (!buffers.has(clip)) {
    buffers.set(
      clip,
      fetch(`${BASE}audio/${clip}.mp3`)
        .then((r) => r.arrayBuffer())
        .then((b) => ctx!.decodeAudioData(b))
        .catch((e) => {
          buffers.delete(clip); // allow a retry on the next visit
          throw e;
        }),
    );
  }
  return buffers.get(clip)!;
}

function start(): void {
  if (ctx) return void (ctx.state !== 'running' && ctx.resume());
  ctx = new AudioContext();
  filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  master = ctx.createGain();
  master.gain.value = muted ? 0 : 1;
  analyser = ctx.createAnalyser();
  analyser.fftSize = 256;
  analyser.minDecibels = -75;
  analyser.maxDecibels = -30;
  analyser.smoothingTimeConstant = 0.85;
  filter.connect(master).connect(analyser).connect(ctx.destination);
  apply();
}

// Crossfade to the wanted recording if it changed, then glide the filter and pitch to the wanted tone.
async function apply(): Promise<void> {
  if (!ctx) return;
  const t = ctx.currentTime;
  const target = want;
  if (current && current.clip !== target?.clip) {
    const old = current;
    old.gain.gain.setTargetAtTime(0, t, FADE / 3);
    old.src.stop(t + FADE * 2);
    current = null;
  }
  if (!target) return;
  filter.frequency.setTargetAtTime(target.tone.cutoff, t, GLIDE / 3);
  if (!current) {
    const buf = await load(pick(target.clip)).catch(() => null);
    if (!buf || want !== target || current) return; // failed, or the player moved on while it loaded
    const src = ctx.createBufferSource();
    src.buffer = maybeReverse(buf);
    src.loop = true;
    const gain = ctx.createGain();
    gain.gain.value = 0;
    src.connect(gain).connect(filter);
    src.start(0, Math.random() * buf.duration); // a different point each visit, so it doesn't sound like a loop
    current = { clip: target.clip, src, gain };
  }
  const now = ctx.currentTime;
  current.gain.gain.setTargetAtTime(target.tone.gain, now, FADE / 3);
  current.src.detune.setTargetAtTime(target.tone.detune, now, GLIDE / 3);
}

/** Play a stop's recording at its sound level. */
export function ambient(stopId: string, level: Sound): void {
  const clip = CLIPS[stopId] ?? DEFAULT_CLIP;
  if (want?.clip === clip && want.tone === TONES[level]) return;
  want = { clip, tone: TONES[level] };
  apply();
}

/** Fade out (title, gallery and other screens with no place). */
export function ambientOff(): void {
  want = null;
  apply();
}

/** What is actually coming out of the speakers, as `n` bands from low to high, each 0..1 (all 0 when silent or muted). */
export function levels(n: number): number[] {
  if (!ctx || ctx.state !== 'running') return Array(n).fill(0);
  const data = new Uint8Array(analyser.frequencyBinCount);
  analyser.getByteFrequencyData(data);
  // Bands spread on a log scale (most of what we hear is in the low bins).
  const edges = Array.from({ length: n + 1 }, (_, i) => Math.round(Math.pow(data.length / 2, i / n)));
  return Array.from({ length: n }, (_, i) => {
    const band = data.subarray(edges[i], Math.max(edges[i + 1], edges[i] + 1));
    return band.reduce((a, b) => a + b, 0) / band.length / 255;
  });
}

export const isMuted = () => muted;

// Short interface sounds (the scooter on rides). They go straight to the master volume, so the mute button silences them too.
const SFX_GAIN = { scooter: 0.5 }; // the file is normalised to the same loudness as the recordings, so this equals their street level
export function sfx(name: keyof typeof SFX_GAIN): void {
  if (!ctx || muted) return;
  load(name)
    .then((buf) => {
      const src = ctx!.createBufferSource();
      src.buffer = buf;
      const gain = ctx!.createGain();
      gain.gain.value = SFX_GAIN[name];
      src.connect(gain).connect(master);
      src.start();
    })
    .catch(() => {});
}

/** Small speaker button, fixed in the corner on every screen. */
export function muteButton(): HTMLButtonElement {
  const btn = h('button', { class: 'mute', type: 'button' });
  const show = () => {
    btn.textContent = muted ? '🔇' : '🔊';
    btn.setAttribute('aria-label', muted ? 'Turn sound on' : 'Turn sound off');
    btn.setAttribute('aria-pressed', String(muted));
  };
  btn.addEventListener('click', () => {
    muted = !muted;
    localStorage.setItem(MUTE_KEY, muted ? '1' : '0');
    start();
    master.gain.setTargetAtTime(muted ? 0 : 1, ctx!.currentTime, 0.1);
    show();
  });
  show();
  return btn;
}

// Taps and keys unlock sound. iPhones only allow it on touchend/click (not pointerdown), so listen to all of them
// and keep trying until the audio context is really running.
const UNLOCK = ['pointerdown', 'touchend', 'click', 'keydown'];
function unlock(): void {
  start();
  if (ctx?.state === 'running') for (const ev of UNLOCK) window.removeEventListener(ev, unlock, true);
}
for (const ev of UNLOCK) window.addEventListener(ev, unlock, true);
