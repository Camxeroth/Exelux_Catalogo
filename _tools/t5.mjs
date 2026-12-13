import sharp from 'sharp';
const m=await sharp('_preview/c20.jpg').metadata();
const s=await sharp('_preview/c20.jpg').stats();
console.log(m.width,m.height,s.channels.map(c=>c.mean.toFixed(1)));
// test single tile
const img=await sharp('camisetas a 20/1-1.png').resize(400,438,{fit:'inside'}).toBuffer();
const svg='<svg width="400" height="480" xmlns="http://www.w3.org/2000/svg"><rect width="400" height="480" fill="#111"/><text x="10" y="468" font-family="Arial" font-size="24" fill="#fff">1</text></svg>';
const tile=await sharp({create:{width:400,height:480,channels:3,background:'#111'}}).composite([{input:img,top:0,left:0},{input:Buffer.from(svg),top:0,left:0}]).png().toFile('_preview/tile.png');
const s2=await sharp('_preview/tile.png').stats();
console.log('tile mean',s2.channels.map(c=>c.mean.toFixed(1)));
