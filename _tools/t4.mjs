import sharp from 'sharp';
const a=await sharp('camisetas a 20/1-1.png').resize(300).toBuffer();
const tile=await sharp({create:{width:400,height:480,channels:3,background:'#111'}}).composite([{input:a,top:10,left:10}]).toBuffer();
for(const n of [1,2,3]) {
 try{
  const comps=Array.from({length:n},()=>({input:tile,left:10,top:10}));
  await sharp({create:{width:420,height:500,channels:3,background:'#fff'}}).composite(comps).jpeg().toFile(`_preview/x${n}.jpg`);
  console.log(n,'ok');
 }catch(e){console.log(n,'ERR',e.message)}
}
