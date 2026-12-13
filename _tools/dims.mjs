import sharp from 'sharp'; import fs from 'node:fs';
for (const dir of ['camisetas a 20','camisetas de 25','chompas de 30']) {
 const files=fs.readdirSync(dir).filter(f=>/\.(png|jpe?g)$/i.test(f)).sort();
 for(let i=0;i<files.length;i++){const m=await sharp(dir+'/'+files[i]).metadata();console.log(dir+' ['+(i+1)+'] '+m.width+'x'+m.height)}
}
