import sharp from 'sharp';
const names=[];
for (const n of [1,2,6,12]) for (const r of ['cw','ccw']) names.push(`${n}-${r}`);
const TW=300,TH=500,PAD=6; const tiles=[];
for(const n of names){const img=await sharp(`_preview/rot/${n}.jpg`).resize(TW,TH-32,{fit:'contain',background:'#222'}).png().toBuffer(); const svg=`<svg width="${TW}" height="${TH}" xmlns="http://www.w3.org/2000/svg"><rect x="0" y="${TH-32}" width="${TW}" height="32" fill="#000"/><text x="8" y="${TH-9}" font-family="Arial" font-size="22" fill="#fff">${n}</text></svg>`; tiles.push(await sharp({create:{width:TW,height:TH,channels:3,background:'#222'}}).composite([{input:img,left:0,top:0},{input:Buffer.from(svg),left:0,top:0}]).png().toBuffer());}
const cols=4,rows=2;const comps=tiles.map((b,i)=>({input:b,left:PAD+(i%cols)*(TW+PAD),top:PAD+Math.floor(i/cols)*(TH+PAD)}));
await sharp({create:{width:cols*(TW+PAD)+PAD,height:rows*(TH+PAD)+PAD,channels:3,background:'#fff'}}).composite(comps).jpeg({quality:88}).toFile('_preview/rots.jpg');
