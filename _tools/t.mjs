import sharp from 'sharp';
const a = await sharp('camisetas a 20/1-1.png').resize(300).toBuffer();
console.log('a', a.length);
const b = await sharp({create:{width:400,height:480,channels:3,background:'#111'}}).composite([{input:a,top:10,left:10}]).png().toBuffer();
console.log('b', b.length);
await sharp({create:{width:400,height:480,channels:3,background:'#fff'}}).composite([{input:b,top:0,left:0}]).jpeg().toFile('_preview/test.jpg');
console.log('ok');
