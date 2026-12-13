import sharp from 'sharp';
await sharp('camisetas a 20/tre.png').extract({left:200,top:120,width:540,height:675}).toFile('_preview/crop-white.jpg');
await sharp('camisetas a 20/tre.png').extract({left:600,top:200,width:522,height:652}).toFile('_preview/crop-cream.jpg');
await sharp('camisetas de 25/Camisetas bordadas en blanco y negro.png').extract({left:0,top:20,width:850,height:1062}).toFile('_preview/crop-llana.jpg');
