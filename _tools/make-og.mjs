import sharp from 'sharp';
import path from 'node:path';
const ROOT = process.cwd();
const wordmark = await sharp(path.join(ROOT, 'site/assets/img/logo-wordmark.png')).resize({ width: 300 }).png().toBuffer();
const ogProduct = await sharp(path.join(ROOT, 'site/assets/img/s25-1-960.webp')).resize(520, 630, { fit: 'cover', position: 'centre' }).modulate({ brightness: 0.82 }).png().toBuffer();
const ogSvg = `<svg width="1200" height="630" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#080706" stop-opacity="0.99"/>
      <stop offset="0.50" stop-color="#080706" stop-opacity="0.96"/>
      <stop offset="1" stop-color="#080706" stop-opacity="0.50"/>
    </linearGradient>
  </defs>
  <rect x="0" y="0" width="840" height="630" fill="url(#g)"/>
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
    { input: wordmark, left: 84, top: 505 },
  ])
  .jpeg({ quality: 88, progressive: true })
  .toFile(path.join(ROOT, 'site', 'og-cover.jpg'));
console.log('og done');
