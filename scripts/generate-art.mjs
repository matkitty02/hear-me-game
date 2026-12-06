// Build-time art generation with the OpenAI Images API. Never runs in the game.
//
//   npm run art:dry   list what would be generated and the estimated cost (default, no API calls)
//   npm run art:run   actually call the API (needs OPENAI_API_KEY in .env)
//
// Backgrounds: Matina's own photo of each stop goes to the edit endpoint, so the sketch matches the real spot.
// Sprites: each main character, 3 poses, transparent background. No film stills, no actors' names.
// Files that already exist are skipped, so re-running only fills the gaps.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';

// Checked against the OpenAI docs on 6 Dec 2026: gpt-image-1 was shut down (23 Oct 2026). The docs recommend
// Sunburst where editing precision matters. Sizes must be divisible by 16; 1792x1008 is 16:9.
const MODEL = 'gpt-image-2.6-sunburst';
const QUALITY = 'medium';
const BG_SIZE = '1792x1008';
const SPRITE_SIZE = '1024x1536';
// Rough cost per image at medium quality, plus a little for the input photo on edits.
// Check https://openai.com/api/pricing before a real run: prices change.
const EST_PER_IMAGE = 0.05;

const RUN = process.argv.includes('--run');

// Palette switched from the spec's brick red / yellow to the film poster colours (Matina, 6 Dec 2026).
const BG_PROMPT =
  'Turn this photo into a detailed pencil-and-ink urban sketch on white paper. Loose graphite lines, ' +
  'cross-hatching in the shadows, light watercolour washes in the colours of the film posters: hazy pale sky blue, ' +
  'mint green, soft pink, aqua and sunlit leaf green. Airy, slightly overexposed summer light. Bright summer afternoon light, full green leaves, even if the photo is in winter. ' +
  'No people, no readable text, no brand logos. 16:9.';

const POSES = {
  standing: 'standing, relaxed, facing three-quarters toward the viewer',
  sitting: 'sitting on a low bench, relaxed',
  signing: 'standing and using sign language with both hands at chest height, friendly expression',
};

const spritePrompt = (art, pose) =>
  `Full-body illustration of ${art}, ${pose}. Same style as a pencil-and-ink urban sketch with light watercolour ` +
  'washes. Transparent background, no ground shadow, no text. An original illustrated character, not a likeness of any real person.';

const locations = JSON.parse(readFileSync('content/locations.json', 'utf8')).locations;
const characters = JSON.parse(readFileSync('content/characters.json', 'utf8')).characters;

// --- What to make ---
const jobs = [];
const waiting = [];
for (const l of locations) {
  if (l.type === 'map-only') continue;
  const out = `public/sketches/${l.id}.png`;
  if (existsSync(out)) continue;
  const photo = l.fieldwork.photos.map((p) => `public/photos/${p}`).find((p) => existsSync(p));
  if (!photo) waiting.push(l.id);
  else jobs.push({ kind: 'edit', out, photo, prompt: BG_PROMPT, size: BG_SIZE });
}
for (const ch of characters) {
  if (!ch.art || !ch.sprite) continue;
  for (const [pose, desc] of Object.entries(POSES)) {
    const out = `public/sprites/${ch.sprite}-${pose}.png`;
    if (!existsSync(out)) jobs.push({ kind: 'sprite', out, prompt: spritePrompt(ch.art, desc), size: SPRITE_SIZE });
  }
}

console.log(`Model ${MODEL}, quality ${QUALITY}`);
for (const j of jobs) console.log(`  ${j.kind.padEnd(6)} ${j.out}${j.photo ? `  <- ${j.photo}` : ''}`);
if (waiting.length) console.log(`  waiting for a photo (no sketch possible yet): ${waiting.join(', ')}`);
console.log(`${jobs.length} images, estimated cost about $${(jobs.length * EST_PER_IMAGE).toFixed(2)}`);

if (!RUN) {
  console.log('Dry run: nothing was sent. Run `npm run art:run` to generate.');
  process.exit(0);
}

// --- Real run ---
const key = readEnvKey();
if (!key) {
  console.error('OPENAI_API_KEY is missing. Put it in .env (see .env.example). Never commit .env.');
  process.exit(1);
}

for (const j of jobs) {
  process.stdout.write(`${j.out} ... `);
  try {
    const b64 = j.kind === 'edit' ? await edit(j) : await generate(j);
    writeFileSync(j.out, Buffer.from(b64, 'base64'));
    console.log('ok');
  } catch (e) {
    console.log(`failed: ${e.message}`);
  }
}

async function edit(j) {
  const form = new FormData();
  form.append('model', MODEL);
  form.append('prompt', j.prompt);
  form.append('size', j.size);
  form.append('quality', QUALITY);
  form.append('image[]', new Blob([readFileSync(j.photo)], { type: mime(j.photo) }), j.photo.split('/').pop());
  return call('edits', form);
}

async function generate(j) {
  const body = JSON.stringify({ model: MODEL, prompt: j.prompt, size: j.size, quality: QUALITY, background: 'transparent', output_format: 'png' });
  return call('generations', body, { 'Content-Type': 'application/json' });
}

async function call(endpoint, body, headers = {}) {
  const res = await fetch(`https://api.openai.com/v1/images/${endpoint}`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, ...headers },
    body,
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.error?.message ?? res.statusText);
  return json.data[0].b64_json;
}

function mime(path) {
  return /\.png$/i.test(path) ? 'image/png' : /\.webp$/i.test(path) ? 'image/webp' : 'image/jpeg';
}

// Reads OPENAI_API_KEY from .env without printing it.
function readEnvKey() {
  if (process.env.OPENAI_API_KEY) return process.env.OPENAI_API_KEY;
  if (!existsSync('.env')) return null;
  const line = readFileSync('.env', 'utf8').split('\n').find((l) => l.startsWith('OPENAI_API_KEY='));
  return line ? line.slice('OPENAI_API_KEY='.length).trim().replace(/^["']|["']$/g, '') : null;
}
