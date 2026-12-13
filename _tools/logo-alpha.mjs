import sharp from 'sharp';
import path from 'node:path';

const ROOT = process.cwd();
const logo = path.join(ROOT, 'logo', 'logo.jpeg');

async function keyed(input, outBase, width, extract) {
  let img = sharp(input).rotate();
  if (extract) img = img.extract(extract);
  img = img.resize({ width });
  const { data, info } = await img.ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  for (let i = 0; i < data.length; i += 4) {
    const v = Math.max(data[i], data[i + 1], data[i + 2]);
    let a = Math.max(0, Math.min(255, (v - 6) * 5));
    // keep the darkest gold glows slightly visible
    if (a < 6) a = 0;
    data[i + 3] = a;
  }
  const out = sharp(data, { raw: { width: info.width, height: info.height, channels: 4 } });
  await out.clone().png({ compressionLevel: 9 }).toFile(`${outBase}.png`);
  await out.clone().webp({ quality: 92, alphaQuality: 100, effort: 6 }).toFile(`${outBase}.webp`);
  console.log(outBase, info.width, info.height);
}

await keyed(logo, path.join(ROOT, 'site', 'assets', 'img', 'logo-wordmark'), 900, { left: 120, top: 370, width: 1020, height: 340 });
await keyed(logo, path.join(ROOT, 'site', 'assets', 'img', 'logo-full'), 700);
