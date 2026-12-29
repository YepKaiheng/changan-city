// node build.cjs 生成可独立运行的离线版
const fs=require('node:fs');
process.chdir(__dirname);
const read=f=>fs.readFileSync('src/'+f,'utf8');
const code=['expansion.js','scenes.js','chapters.js','workshops.js','households.js','kin.js','court.js','terrain.js','minds.js','materials.js','construction.js','model.js','art.js','landscapeArt.js','people.js','routine.js','landmarks.js','districts.js','sprites.js','map.js','wilds.js','chunks.js','fort.js','ui.js','management.js','panels.js','council.js','picker.js','almanac.js','kinPanel.js','paving.js','wonders.js','daylife.js','thoughts.js','lights.js','mentor.js','worldPanel.js','depot.js','builders.js','play.js'].map(read).join('\n');
const music=fs.readFileSync('audio/market.mp3').toString('base64');
const font=fs.readFileSync('font/town.woff').toString('base64');
const html=read('shell.html').replace('/* STYLE */',()=>read('style.css')+'\n'+read('pixel.css').replace('FONT_DATA',font)+'\n'+read('expansion.css')+'\n'+read('picker.css')+'\n'+read('almanac.css')+'\n'+read('paths.css')+'\n'+read('daylife.css')+'\n'+read('mentor.css')+'\n'+read('world.css')+'\n'+read('kin.css')+'\n'+read('depot.css')+'\n'+read('builders.css')).replace('/* SCRIPT */',()=>code).replace('MUSIC_DATA',()=>music).replace('<!-- FONT LICENSE -->',()=>'<!--\n'+fs.readFileSync('font/OFL.txt','utf8').replaceAll('--','–')+'\n-->');
exports.filename='长安不是一天建成的.html';
fs.writeFileSync(exports.filename,html);
console.log('已打包 '+Math.ceil(Buffer.byteLength(html)/1024)+' KB');
