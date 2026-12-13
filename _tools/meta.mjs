import sharp from 'sharp';
import fs from 'node:fs';
for (const dir of ['camisetas a 20','camisetas de 25','chompas de 30']) {
 for (const f of fs.readdirSync(dir).filter(n=>/\.png$/i.test(n)).slice(0,3)) {
  const m=await sharp(dir+'/'+f).metadata();
  const s=await sharp(dir+'/'+f).stats();
  console.log(dir, f, m.width+'x'+m.height, 'alpha',m.hasAlpha, 'channels',m.channels, 'mean',s.channels.map(c=>c.mean.toFixed(0)).join(','));
 }
}
