import {build} from 'esbuild';
import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
process.chdir(fileURLToPath(new URL('.',import.meta.url)));
const read=p=>fs.readFileSync(p,'utf8');
const base=p=>fs.readFileSync('node_modules/'+p).toString('base64');
const bundle=(await build({absWorkingDir:process.cwd(),entryPoints:['game.js'],bundle:true,minify:true,write:false,format:'iife',target:'es2020',legalComments:'inline'})).outputFiles[0].text;
const licenses=['three','@fontsource-variable/nunito','@fontsource/fredoka'].map(p=>read('node_modules/'+p+'/LICENSE')).join('\n');
const page=read('index.html')
 .replace('/*CLAY_SKIN*/',()=>read('clay.css'))
 .replace('FREDOKA_DATA',base('@fontsource/fredoka/files/fredoka-latin-600-normal.woff2'))
 .replace('NUNITO_DATA',base('@fontsource-variable/nunito/files/nunito-latin-wght-normal.woff2'))
 .replace('GAME_BUNDLE',()=>bundle.replace(/<\/script/gi,'<\\/script'))
 .replace('LICENSES',()=>licenses);
fs.mkdirSync('../outputs/clay',{recursive:true});
for(const name of ['Porto Miao.html','index.html'])fs.writeFileSync('../outputs/clay/'+name,page);
console.log('Game built',Math.round(page.length/1024),'KiB');
