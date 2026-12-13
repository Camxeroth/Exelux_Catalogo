import sharp from 'sharp';
const files=['1-1.png','1-2.png','2.1.png','2.png'];
const tiles=[];
for(const f of files){tiles.push(await sharp('camisetas a 20/'+f).resize(400,438,{fit:'inside'}).png().toBuffer());}
for (const n of [1,2,3,4]) {
 try{
  const comps=tiles.slice(0,n).map((buf,i)=>({input:buf,left:i*10,top:i*10}));
  const out=await sharp({create:{width:420,height:460,channels:3,background:'#fff'}}).composite(comps).jpeg().toFile(`_preview/t${n}.jpg`);
  console.log(n,'ok');
 }catch(e){console.log(n,'ERR',e.message);}
}
