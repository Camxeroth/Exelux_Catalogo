import sharp from 'sharp';
await sharp('logo/logo.jpeg').extract({left:120,top:370,width:1020,height:340}).png().toFile('_preview/logo-wordmark.png');
await sharp('logo/logo.jpeg').extract({left:100,top:350,width:1060,height:400}).png().toFile('_preview/logo-wordmark2.png');
