import sharp from 'sharp';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, '_preview', 'new-products');
fs.mkdirSync(OUT, { recursive: true });
const folders = [
  'buso galleta a 8',
  'busos de navidad a 10',
  'busos galleta a 10',
  'chaqueta 25',
  'chompa tipo hoodie 15',
  'corte sirena 15',
  'jeans baggy15',
  'jeans cargo 15',
  'sueteres con boton 12',
  'wailer 15',
];
const esc = (s) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' }[c]));
const TILE_W = 280;
const IMG_H = 320;
const LABEL_H = 42;
const GAP = 10;
const PAD = 14;
const COLS = 4;

for (const folder of folders) {
  const dir = path.join(ROOT, folder);
  const files = fs.readdirSync(dir).filter((f) => /\.(png|jpe?g)$/i.test(f)).sort();
  const rows = Math.ceil(files.length / COLS);
  const width = PAD * 2 + COLS * TILE_W + (COLS - 1) * GAP;
  const height = PAD * 2 + rows * (IMG_H + LABEL_H) + (rows - 1) * GAP;
  const composites = [];
  for (let i = 0; i < files.length; i++) {
    const col = i % COLS;
    const row = Math.floor(i / COLS);
    const x = PAD + col * (TILE_W + GAP);
    const y = PAD + row * (IMG_H + LABEL_H + GAP);
    const file = files[i];
    const img = await sharp(path.join(dir, file))
      .resize(TILE_W, IMG_H, { fit: 'contain', background: '#15120e' })
      .jpeg({ quality: 82 })
      .toBuffer();
    const label = Buffer.from(`<svg width="${TILE_W}" height="${LABEL_H}" xmlns="http://www.w3.org/2000/svg">
      <rect width="100%" height="100%" fill="#0b0a08"/>
      <text x="8" y="17" font-family="Arial, sans-serif" font-size="11" fill="#c9a45c">${esc(file.length > 38 ? file.slice(0, 35) + '...' : file)}</text>
      <text x="8" y="33" font-family="Arial, sans-serif" font-size="10" fill="#777">${i + 1} · ${esc(folder)}</text>
    </svg>`);
    composites.push({ input: img, left: x, top: y });
    composites.push({ input: label, left: x, top: y + IMG_H });
  }
  const base = sharp({ create: { width, height, channels: 3, background: '#080706' } });
  const out = path.join(OUT, folder.replace(/[^a-z0-9]+/gi, '-').toLowerCase() + '.jpg');
  await base.composite(composites).jpeg({ quality: 85 }).toFile(out);
  console.log(out, `${width}x${height}`, files.length);
}
