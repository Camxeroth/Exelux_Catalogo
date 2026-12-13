import sharp from 'sharp';
import fs from 'node:fs';

const files = fs.readdirSync('_preview/vid').filter(n => /\.jpg$/i.test(n)).sort((a, b) => parseInt(a) - parseInt(b));
const TW = 380, TH = 300, PAD = 6;
const tiles = [];
for (const f of files) {
  const img = await sharp('_preview/vid/' + f).resize(TW, TH - 40, { fit: 'contain', background: '#111' }).png().toBuffer();
  const meta = await sharp(img).metadata();
  const svg = `<svg width="${TW}" height="${TH}" xmlns="http://www.w3.org/2000/svg"><rect x="0" y="${TH - 40}" width="${TW}" height="40" fill="#000"/><text x="8" y="${TH - 12}" font-family="Arial" font-size="24" fill="#fff">${f.replace('.jpg', '')}</text></svg>`;
  tiles.push(await sharp({ create: { width: TW, height: TH, channels: 3, background: '#111' } })
    .composite([{ input: img, left: 0, top: 0 }, { input: Buffer.from(svg), left: 0, top: 0 }]).png().toBuffer());
}
const cols = 4, rows = Math.ceil(tiles.length / cols);
const comps = tiles.map((b, i) => ({ input: b, left: PAD + (i % cols) * (TW + PAD), top: PAD + Math.floor(i / cols) * (TH + PAD) }));
await sharp({ create: { width: cols * (TW + PAD) + PAD, height: rows * (TH + PAD) + PAD, channels: 3, background: '#fff' } })
  .composite(comps).jpeg({ quality: 85 }).toFile('_preview/vids.jpg');
console.log('ok');
