const fs=require('fs');
const read=p=>fs.readFileSync(p,'utf8');
const formats={ttf:'font/ttf',woff:'font/woff',webp:'image/webp'};
function data(file){
 const type=formats[file.split('.').pop()];
 if(!type)throw Error('Unexpected asset '+file);
 return 'data:'+type+';base64,'+fs.readFileSync('assets/'+file).toString('base64');
}
const licenses=fs.readdirSync('assets').filter(name=>/^OFL.*\.txt$/.test(name))
 .sort().map(name=>'<!-- '+read('assets/'+name).trim()+' -->').join('\n');
const html=read('src/index.html')
 .replace('/*styles*/',()=>read('src/look.css')+'\n'+read('src/interactions.css')+'\n'+read('src/signals.css')+'\n'+read('src/shelves.css')+'\n'+read('src/carousel.css')+'\n'+read('src/scenery.css')+'\n'+read('src/perks.css')+'\n'+read('src/redemption.css'))
 .replace('//engine',()=>require('./scripts/engine.cjs'))
 .replace('//view',()=>['brands','perks','ui','scenery','market-signals','shelves','quick-add','carousel','journeys','collection','rewards','ordering','checkout','redemption','coach','guide'].map(name=>read('src/'+name+'.js')).join('\n'))
 .replaceAll(/@@([\w.]+)/g,(_,file)=>data(file))
 .replace('<!--license-->',()=>licenses);
fs.mkdirSync('dist',{recursive:true});fs.writeFileSync('dist/index.html',html);
