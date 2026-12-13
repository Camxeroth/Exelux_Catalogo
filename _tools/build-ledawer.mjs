import sharp from 'sharp';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const TOOLS = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(TOOLS, '..');
const SRC = path.join(ROOT, 'pantalon ledawer 25');
const OUT = path.join(ROOT, 'site', 'assets');
const IMG = path.join(OUT, 'img');
const VID = path.join(OUT, 'video');
fs.mkdirSync(IMG, { recursive: true });
fs.mkdirSync(VID, { recursive: true });

const files = fs.readdirSync(SRC);
const videoFile = files.find((f) => /\.mp4$/i.test(f));
const find = (needle) => {
  const file = files.find((f) => f.toLocaleLowerCase('es').includes(needle));
  if (!file) throw new Error(`No se encontró la imagen: ${needle}`);
  return file;
};

const images = [
  { base: 'p25-1', file: find('corte relajado'), label: 'pantalón completo' },
  { base: 'p25-2', file: find('primer plano'), label: 'bolsillo bordado' },
  { base: 'p25-3', file: find('bordado chino'), label: 'bordado chino' },
  { base: 'p25-4', file: find('logotipo'), label: 'logo Lost Angels' },
];
const videoBase = 'v25-2';

async function encodeImage(input, base, widths, label) {
  for (const width of widths) {
    const pipeline = sharp(input)
      .rotate()
      .resize({ width, withoutEnlargement: false, fit: 'inside' });
    const [webp, avif] = await Promise.all([
      pipeline.clone().webp({ quality: width <= 500 ? 80 : 82, effort: 5, smartSubsample: true }).toFile(path.join(IMG, `${base}-${width}.webp`)),
      pipeline.clone().avif({ quality: width <= 500 ? 50 : 52, effort: 4, chromaSubsampling: '4:2:0' }).toFile(path.join(IMG, `${base}-${width}.avif`)),
    ]);
    console.log(`  ${label} ${width}px  webp ${(webp.size / 1024).toFixed(0)}kb  avif ${(avif.size / 1024).toFixed(0)}kb`);
  }
}

for (const image of images) {
  await encodeImage(path.join(SRC, image.file), image.base, [480, 960], image.label);
}

const posterTmp = path.join(IMG, `_poster-${videoBase}.jpg`);
const poster = spawnSync('ffmpeg', [
  '-hide_banner', '-loglevel', 'error', '-ss', '0.8',
  '-i', path.join(SRC, videoFile),
  '-frames:v', '1', '-vf', 'scale=576:-2',
  '-q:v', '2', posterTmp, '-y',
], { stdio: 'pipe' });
if (poster.status !== 0) throw new Error(poster.stderr?.toString() || 'ffmpeg poster failed');
await encodeImage(posterTmp, videoBase, [480, 576], `poster ${videoBase}`);
fs.unlinkSync(posterTmp);

const videoOut = path.join(VID, `${videoBase}.mp4`);
const encoded = spawnSync('ffmpeg', [
  '-hide_banner', '-loglevel', 'error', '-i', path.join(SRC, videoFile),
  '-vf', 'scale=576:-2',
  '-c:v', 'libx264', '-preset', 'slow', '-crf', '28',
  '-pix_fmt', 'yuv420p', '-profile:v', 'main', '-level', '3.1',
  '-r', '30', '-g', '60', '-an', '-movflags', '+faststart',
  videoOut, '-y',
], { stdio: 'pipe' });
if (encoded.status !== 0) throw new Error(encoded.stderr?.toString() || 'ffmpeg encode failed');

console.log(`  ${videoBase}.mp4  ${(fs.statSync(videoOut).size / 1024).toFixed(0)}kb`);
console.log('Listo: Ledawer p25-1..p25-4 + v25-2.');
