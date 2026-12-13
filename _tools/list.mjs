import fs from 'node:fs';
for(const dir of ['camisetas a 20','camisetas de 25','chompas de 30']){
 console.log('---',dir);
 const files=fs.readdirSync(dir).filter(f=>/\.(png|jpe?g)$/i.test(f)).sort();
 files.forEach((f,i)=>console.log(i+1, JSON.stringify(f)));
}
