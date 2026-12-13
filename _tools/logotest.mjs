import sharp from 'sharp';
const w=await sharp('site/assets/img/logo-wordmark.png').metadata();
console.log(w.width,w.height,w.channels,w.hasAlpha);
await sharp({create:{width:900,height:300,channels:3,background:'#c9a45c'}}).composite([{input:'site/assets/img/logo-wordmark.png',left:0,top:0}]).png().toFile('_preview/logo-alpha-test.png');
