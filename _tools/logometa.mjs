import sharp from 'sharp';
const m=await sharp('logo/logo.jpeg').metadata();
console.log(m);
