import sharp from 'sharp';
import fs from 'node:fs';
import path from 'node:path';
const dir='camisetas a 20';
const files=fs.readdirSync(dir).filter(n=>/\.png$/i.test(n)).sort();
console.log(files.length);
const TW=400,TH=480,LABEL=42;
const tiles=[];
for(let i=0;i<files.length;i++){
 try{
  const file=path.join(dir,files[i]);
  console.log(i,files[i]);
  const img=await sharp(file).resize(TW,TH-LABEL,{fit:'inside',background:'#111'}).toBuffer();
  const meta=await sharp(img).metadata();
  console.log(' meta',meta.width,meta.height);
  const svg=`<svg width="${TW}" height="${TH}" xmlns="http://www.w3.org/2000/svg"><rect width="${TW}" height="${TH}" fill="#111"/><text x="10" y="${TH-12}" font-family="Arial" font-size="24" fill="#fff">${i+1}. ${files[i].replace(/&/g,'&amp;').replace(/</g,'&lt;').slice(0,42)}</text></svg>`;
  const tile=await sharp({create:{width:TW,height:TH,channels:3,background:'#111'}}).composite([{input:img,top:Math.max(0,Math.floor((TH-LABEL-meta.height)/2)),left:Math.floor((TW-meta.width)/2)},{input:Buffer.from(svg),top:0,left:0}]).toBuffer();
  console.log(' tile',tile.length);
  tiles.push(tile);
 }catch(e){console.log('ERR',e.message);}
}
console.log('tiles',tiles.length);
const cols=4,rows=Math.ceil(tiles.length/cols);
const comps=tiles.map((buf,i)=>({input:buf,left:8+(i%cols)*408,top:8+Math.floor(i/cols)*488}));
await sharp({create:{width:cols*408+8,height:rows*488+8,channels:3,background:'#fff'}}).composite(comps).jpeg({quality:82}).toFile('_preview/c20.jpg');
console.log('done');
