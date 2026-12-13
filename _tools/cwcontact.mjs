import sharp from 'sharp';
const TW=300,TH=500,PAD=6;const tiles=[];
for(let i=1;i<=12;i++){const img=await sharp(`_preview/cw/${i}.jpg`).resize(TW,TH-34,{fit:'contain',background:'#222'}).png().toBuffer();const svg=`<svg width="${TW}" height="${TH}" xmlns="http://www.w3.org/2000/svg"><rect x="0" y="${TH-34}" width="${TW}" height="34" fill="#000"/><text x="8" y="${TH-10}" font-family="Arial" font-size="22" fill="#fff">v${i}</text></svg>`;tiles.push(await sharp({create:{width:TW,height:TH,channels:3,background:'#222'}}).composite([{input:img,left:0,top:0},{input:Buffer.from(svg),left:0,top:0}]).png().toBuffer());}
const cols=4,rows=3;const comps=tiles.map((b,i)=>({input:b,left:PAD+(i%cols)*(TW+PAD),top:PAD+Math.floor(i/cols)*(TH+PAD)}));
await sharp({create:{width:cols*(TW+PAD)+PAD,height:rows*(TH+PAD)+PAD,channels:3,background:'#fff'}}).composite(comps).jpeg({quality:90}).toFile('_preview/cw-all.jpg');
