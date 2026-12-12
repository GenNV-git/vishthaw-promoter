/**
 * Makes smaller copies of every photo in public/img, public/brochures and
 * public/brand, in public/v, so each phone or computer downloads only the
 * size it actually shows. The list of copies goes to src/lib/image-variants.json,
 * which src/lib/image-loader.ts reads.
 *
 * Run it after adding or replacing photos:   npm run images
 * (`npm run build` runs it too.) Copies that are already up to date are skipped.
 */
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const ROOT = path.resolve('public');
const SOURCES = ['img', 'brochures', 'brand'];
const OUT = path.join(ROOT, 'v');
const WIDTHS = [256, 384, 512, 640, 750, 828, 1080, 1600];
/* Banners carry text, so their copies are saved a little sharper. */
const qualityFor = (rel) => (rel.startsWith('img/banners/') ? 90 : 80);
const MANIFEST = path.resolve('src/lib/image-variants.json');
const EXT = /\.(webp|jpe?g|png)$/i;

function walk(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((d) => {
    const p = path.join(dir, d.name);
    return d.isDirectory() ? walk(p) : EXT.test(d.name) ? [p] : [];
  });
}

const manifest = {};
let made = 0;

for (const file of SOURCES.flatMap((s) => walk(path.join(ROOT, s))).sort()) {
  const rel = path.relative(ROOT, file).split(path.sep).join('/');
  const { width = 0 } = await sharp(file).metadata();
  const widths = WIDTHS.filter((w) => w < width);
  const srcTime = fs.statSync(file).mtimeMs;
  for (const w of widths) {
    const out = path.join(OUT, rel.replace(EXT, '')) + `-${w}.webp`;
    if (fs.existsSync(out) && fs.statSync(out).mtimeMs >= srcTime) continue;
    fs.mkdirSync(path.dirname(out), { recursive: true });
    await sharp(file).resize({ width: w }).webp({ quality: qualityFor(rel) }).toFile(out);
    made++;
  }
  manifest[`/${rel}`] = widths;
}

fs.writeFileSync(MANIFEST, JSON.stringify(manifest, null, 1) + '\n');
console.log(`image-variants: ${Object.keys(manifest).length} photos, ${made} new copies`);
