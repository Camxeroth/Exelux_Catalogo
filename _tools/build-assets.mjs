import sharp from 'sharp';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const ROOT = process.cwd();
const OUT = path.join(ROOT, 'site', 'assets');
const IMG = path.join(OUT, 'img');
const VID = path.join(OUT, 'video');
fs.mkdirSync(IMG, { recursive: true });
fs.mkdirSync(VID, { recursive: true });

const read = (dir, re) => fs.readdirSync(dir).filter((f) => re.test(f)).sort();
const imgs20 = read('camisetas a 20', /\.(png|jpe?g)$/i);
const imgs25 = read('camisetas de 25', /\.(png|jpe?g)$/i);
const imgs30 = read('chompas de 30', /\.(png|jpe?g)$/i);
const vids20 = read('camisetas a 20', /\.mp4$/i);
const vids25 = read('camisetas de 25', /\.mp4$/i);

console.log('sources', { imgs20: imgs20.length, imgs25: imgs25.length, imgs30: imgs30.length, vids20: vids20.length, vids25: vids25.length });

const std = [480, 960];
const assets = {
  's20-1': { file: imgs20[0], folder: 'camisetas a 20' },
  's20-2': { file: imgs20[1], folder: 'camisetas a 20' },
  's20-3': { file: imgs20[2], folder: 'camisetas a 20' },
  's20-4': { file: imgs20[3], folder: 'camisetas a 20' },
  's20-5': { file: imgs20[4], folder: 'camisetas a 20' },
  's20-6': { file: imgs20[5], folder: 'camisetas a 20' },
  's20-7': { file: imgs20[6], folder: 'camisetas a 20' },
  's20-8': { file: imgs20[7], folder: 'camisetas a 20' },
  's20-9': { file: imgs20[8], folder: 'camisetas a 20' },
  's20-10': { file: imgs20[9], folder: 'camisetas a 20', widths: [480, 768] },
  's20-11': { file: imgs20[10], folder: 'camisetas a 20' },
  's20-12': { file: imgs20[11], folder: 'camisetas a 20' },
  's20-13': { file: imgs20[12], folder: 'camisetas a 20' },
  'crop-llana': { file: imgs25[6], folder: 'camisetas de 25', extract: { left: 0, top: 20, width: 850, height: 1062 }, widths: [480, 850] },
  'crop-crema': { file: imgs20[12], folder: 'camisetas a 20', extract: { left: 600, top: 200, width: 522, height: 652 }, widths: [400, 522] },
  's25-1': { file: imgs25[0], folder: 'camisetas de 25' },
  's25-2': { file: imgs25[1], folder: 'camisetas de 25' },
  's25-3': { file: imgs25[2], folder: 'camisetas de 25' },
  's25-4': { file: imgs25[3], folder: 'camisetas de 25' },
  's25-5': { file: imgs25[4], folder: 'camisetas de 25' },
  's25-6': { file: imgs25[5], folder: 'camisetas de 25' },
  's25-7': { file: imgs25[6], folder: 'camisetas de 25' },
  's25-8': { file: imgs25[7], folder: 'camisetas de 25' },
  's25-9': { file: imgs25[8], folder: 'camisetas de 25' },
  's25-10': { file: imgs25[9], folder: 'camisetas de 25', widths: [480, 960] },
  's25-11': { file: imgs25[10], folder: 'camisetas de 25', widths: [480, 960] },
  's25-12': { file: imgs25[11], folder: 'camisetas de 25' },
  's30-1': { file: imgs30[0], folder: 'chompas de 30' },
  's30-2': { file: imgs30[1], folder: 'chompas de 30' },
  's30-3': { file: imgs30[2], folder: 'chompas de 30' },
  's30-4': { file: imgs30[3], folder: 'chompas de 30' },
  's30-5': { file: imgs30[4], folder: 'chompas de 30' },
  's30-6': { file: imgs30[5], folder: 'chompas de 30' },
  's30-7': { file: imgs30[6], folder: 'chompas de 30' },
};

let done = 0;
let failed = 0;
const total = Object.keys(assets).length + vids20.length + vids25.length;

async function encodeImage(input, base, widths, label) {
  for (const w of widths) {
    const pipeline = sharp(input).rotate().resize({ width: w, withoutEnlargement: false, fit: 'inside' });
    const [webp, avif] = await Promise.all([
      pipeline.clone().webp({ quality: w <= 500 ? 80 : 82, effort: 5, smartSubsample: true }).toFile(path.join(IMG, `${base}-${w}.webp`)),
      pipeline.clone().avif({ quality: w <= 500 ? 50 : 52, effort: 4, chromaSubsampling: '4:2:0' }).toFile(path.join(IMG, `${base}-${w}.avif`)),
    ]);
    console.log(`  ${label} ${w}px  webp ${(webp.size / 1024).toFixed(0)}kb  avif ${(avif.size / 1024).toFixed(0)}kb`);
  }
}

for (const [base, meta] of Object.entries(assets)) {
  try {
    const src = path.join(ROOT, meta.folder, meta.file);
    let input = src;
    let tmp = null;
    if (meta.extract) {
      const m = await sharp(src).metadata();
      const e = meta.extract;
      if (e.left + e.width > m.width || e.top + e.height > m.height) {
        throw new Error(`crop out of bounds ${JSON.stringify({ mw: m.width, mh: m.height, e })}`);
      }
      tmp = path.join(IMG, `_tmp-${base}.png`);
      await sharp(src).rotate().extract(e).png().toFile(tmp);
      input = tmp;
    }
    await encodeImage(input, base, meta.widths || std, base);
    if (tmp) fs.unlinkSync(tmp);
    done++;
  } catch (err) {
    failed++;
    console.error(`FAILED ${base}:`, err.message);
  }
}

async function makePoster(videoPath, base) {
  const tmp = path.join(IMG, `_poster-${base}.jpg`);
  const r = spawnSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-noautorotate', '-ss', '0.8', '-i', videoPath, '-frames:v', '1', '-vf', 'transpose=1', '-q:v', '2', tmp, '-y'], { stdio: 'pipe' });
  if (r.status !== 0) throw new Error(r.stderr?.toString() || 'ffmpeg poster failed');
  await encodeImage(tmp, base, [480, 576], `poster ${base}`);
  fs.unlinkSync(tmp);
}

async function compressVideo(videoPath, base) {
  const out = path.join(VID, `${base}.mp4`);
  const r = spawnSync('ffmpeg', [
    '-hide_banner', '-loglevel', 'error', '-noautorotate', '-i', videoPath,
    '-vf', 'transpose=1,scale=576:-2',
    '-c:v', 'libx264', '-preset', 'slow', '-crf', '28',
    '-pix_fmt', 'yuv420p', '-profile:v', 'main', '-level', '3.1',
    '-r', '30', '-g', '60', '-an', '-movflags', '+faststart', out, '-y',
  ], { stdio: 'pipe' });
  if (r.status !== 0) throw new Error(r.stderr?.toString() || 'ffmpeg encode failed');
  const size = fs.statSync(out).size;
  console.log(`  ${base}.mp4  ${(size / 1024).toFixed(0)}kb`);
}

for (let i = 0; i < vids20.length; i++) {
  const base = `v20-${i + 1}`;
  try {
    await makePoster(path.join(ROOT, 'camisetas a 20', vids20[i]), base);
    await compressVideo(path.join(ROOT, 'camisetas a 20', vids20[i]), base);
    done++;
  } catch (err) {
    failed++;
    console.error(`FAILED ${base}:`, err.message);
  }
}
for (let i = 0; i < vids25.length; i++) {
  const base = `v25-${i + 1}`;
  try {
    await makePoster(path.join(ROOT, 'camisetas de 25', vids25[i]), base);
    await compressVideo(path.join(ROOT, 'camisetas de 25', vids25[i]), base);
    done++;
  } catch (err) {
    failed++;
    console.error(`FAILED ${base}:`, err.message);
  }
}

// ── Brand assets ─────────────────────────────────────────────
const logo = path.join(ROOT, 'logo', 'logo.jpeg');
await sharp(logo).resize({ width: 700 }).webp({ quality: 90, effort: 5 }).toFile(path.join(IMG, 'logo-full.webp'));
await sharp(logo).extract({ left: 120, top: 370, width: 1020, height: 340 }).resize({ width: 900 }).webp({ quality: 92, effort: 5 }).toFile(path.join(IMG, 'logo-wordmark.webp'));
await sharp(logo).resize(64, 64, { fit: 'cover' }).png().toFile(path.join(ROOT, 'site', 'favicon-64.png'));
await sharp(logo).resize(180, 180, { fit: 'cover' }).png().toFile(path.join(ROOT, 'site', 'apple-touch-icon.png'));

// Open Graph 1200x630
const ogProduct = await sharp(path.join(ROOT, 'camisetas de 25', imgs25[0])).resize(520, 630, { fit: 'cover', position: 'centre' }).modulate({ brightness: 0.82 }).png().toBuffer();
const wordmark = await sharp(path.join(ROOT, 'logo', 'logo.jpeg')).extract({ left: 120, top: 370, width: 1020, height: 340 }).resize({ width: 300 }).png().toBuffer();
const ogSvg = `<svg width="1200" height="630" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#080706" stop-opacity="0.99"/>
      <stop offset="0.50" stop-color="#080706" stop-opacity="0.96"/>
      <stop offset="1" stop-color="#080706" stop-opacity="0.55"/>
    </linearGradient>
  </defs>
  <rect x="0" y="0" width="820" height="630" fill="url(#g)"/>
  <rect x="34" y="34" width="1132" height="562" fill="none" stroke="#c9a45c" stroke-opacity="0.45" stroke-width="1"/>
  <text x="82" y="178" font-family="Jost, Arial, sans-serif" font-size="17" letter-spacing="7" fill="#c9a45c">CATÁLOGO 2026 · DROP 01</text>
  <text x="80" y="292" font-family="Georgia, 'Times New Roman', serif" font-size="72" fill="#f4ede1">El lujo</text>
  <text x="80" y="370" font-family="Georgia, 'Times New Roman', serif" font-size="72" font-style="italic" fill="#c9a45c">está en ti.</text>
  <text x="84" y="428" font-family="Jost, Arial, sans-serif" font-size="21" letter-spacing="1" fill="#cfc7b8">Streetwear premium · Piezas limitadas</text>
  <rect x="84" y="466" width="186" height="1" fill="#c9a45c" opacity="0.65"/>
</svg>`;
await sharp({ create: { width: 1200, height: 630, channels: 3, background: '#080706' } })
  .composite([
    { input: ogProduct, left: 700, top: 0 },
    { input: Buffer.from(ogSvg), left: 0, top: 0 },
    { input: wordmark, left: 84, top: 512 },
  ])
  .jpeg({ quality: 88, progressive: true })
  .toFile(path.join(ROOT, 'site', 'og-cover.jpg'));

console.log(`\nDONE assets: ${done}/${total}, failed: ${failed}`);
