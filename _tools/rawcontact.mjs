import sharp from 'sharp';
import fs from 'node:fs';
const files = Array.from({ length: 12 }, (_, i) => `${i + 1}.jpg`);
const TW = 360, TH = 250, PAD = 6;
const tiles = [];
for (const f of files) {
  const img = await sharp('_preview/raw/' + f).resize(TW, TH - 34, { fit: 'contain', background: '#222' }).png().toBuffer();
  const svg = `<svg width="${TW}" height="${TH}" xmlns="http://www.w3.org/2000/svg"><rect x="0" y="${TH - 34}" width="${TW}" height="34" fill="#000"/><text x="8" y="${TH - 10}" font-family="Arial" font-size="22" fill="#fff">video ${f.replace('.jpg', '')}</text></svg>`;
  tiles.push(await sharp({ create: { width: TW, height: TH, channels: 3, background: '#222' } })
    .composite([{ input: img, left: 0, top: 0 }, { input: Buffer.from(svg), left: 0, top: 0 }]).png().toBuffer());
}
const cols = 3, rows = 4;
const comps = tiles.map((b, i) => ({ input: b, left: PAD + (i % cols) * (TW + PAD), top: PAD + Math.floor(i / cols) * (TH + PAD) }));
await sharp({ create: { width: cols * (TW + PAD) + PAD, height: rows * (TH + PAD) + PAD, channels: 3, background: '#fff' } })
  .composite(comps).jpeg({ quality: 88 }).toFile('_preview/raws.jpg');
console.log('ok');
