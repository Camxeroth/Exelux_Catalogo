import sharp from 'sharp';
import fs from 'node:fs';
import path from 'node:path';

const folders = [
  { dir: 'camisetas a 20', out: '_preview/c20.jpg', cols: 4 },
  { dir: 'camisetas de 25', out: '_preview/c25.jpg', cols: 4 },
  { dir: 'chompas de 30', out: '_preview/c30.jpg', cols: 4 },
];

const TW = 400, TH = 480, PAD = 8, LABEL = 42;

for (const f of folders) {
  const files = fs.readdirSync(f.dir).filter(n => /\.(png|jpe?g)$/i.test(n)).sort();
  const tiles = [];
  for (let i = 0; i < files.length; i++) {
    const file = path.join(f.dir, files[i]);
    const img = await sharp(file).resize(TW, TH - LABEL, { fit: 'inside', background: '#111' }).toBuffer();
    const meta = await sharp(img).metadata();
    const svg = `<svg width="${TW}" height="${TH}" xmlns="http://www.w3.org/2000/svg">
      <rect x="0" y="${TH - LABEL}" width="${TW}" height="${LABEL}" fill="#000" opacity="0.75"/>
      <text x="10" y="${TH - 12}" font-family="Arial" font-size="24" fill="#fff">${i + 1}. ${files[i].replace(/&/g, '&amp;').replace(/</g, '&lt;').slice(0, 42)}</text>
    </svg>`;
    tiles.push(await sharp({ create: { width: TW, height: TH, channels: 3, background: '#111' } })
      .composite([{ input: img, top: Math.max(0, Math.floor((TH - LABEL - meta.height) / 2)), left: Math.floor((TW - meta.width) / 2) }, { input: Buffer.from(svg), top: 0, left: 0 }])
      .png().toBuffer());
  }
  const cols = Math.min(f.cols, files.length);
  const rows = Math.ceil(tiles.length / cols);
  const sheet = sharp({ create: { width: cols * (TW + PAD) + PAD, height: rows * (TH + PAD) + PAD, channels: 3, background: '#ffffff' } });
  const comps = tiles.map((buf, i) => ({ input: buf, left: PAD + (i % cols) * (TW + PAD), top: PAD + Math.floor(i / cols) * (TH + PAD) }));
  await sheet.composite(comps).jpeg({ quality: 82 }).toFile(f.out);
  console.log(f.out, files.length);
}
