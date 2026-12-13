// Writes content/assets.json: which photos, sketches, sprites and film stills exist in public/.
// Runs before dev and build, so the game never requests an image that isn't there.
import { readdirSync, writeFileSync, existsSync } from 'node:fs';

const list = (dir) =>
  existsSync(`public/${dir}`) ? readdirSync(`public/${dir}`).filter((f) => /\.(png|jpe?g|webp)$/i.test(f)).sort() : [];

const assets = { photos: list('photos'), sketches: list('sketches'), sprites: list('sprites'), stills: list('stills') };
writeFileSync('content/assets.json', JSON.stringify(assets, null, 2) + '\n');
console.log(`assets: ${assets.photos.length} photos, ${assets.sketches.length} sketches, ${assets.sprites.length} sprites, ${assets.stills.length} stills`);
