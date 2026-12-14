const fs=require('fs'),read=f=>fs.readFileSync(f,'utf8')
fs.mkdirSync('../outputs',{recursive:true})
let js=require('esbuild').buildSync({entryPoints:['game.js'],bundle:true,loader:{".glb":"binary"},minify:true,write:false}).outputFiles[0].text
fs.writeFileSync('../outputs/Rjukan.html',read('template').replace('GAME',()=>js.replace('LIV_EXHIBITION_IMAGE',()=>fs.readFileSync('print.png').toString('base64')).replace('RJUKAN_DOME_PANORAMA',()=>fs.readFileSync('horizon.png').toString('base64')).replace('SURFACES',()=>fs.readFileSync('surface.png').toString('base64')).replace('PEOPLE',()=>fs.readFileSync('people.png').toString('base64')).replace('TREEDATA',()=>fs.readFileSync('tree.png').toString('base64')).replace('SKYDATA',()=>fs.readFileSync('sky.png').toString('base64'))+'\n/*'+read('node_modules/three/LICENSE')+'*/'))



if(!process.argv[1].includes('test.cjs'))fs.copyFileSync('../outputs/Rjukan.html','../outputs/Borrowed-Light.html')

if(!process.argv[1].includes('test.cjs'))fs.copyFileSync('../outputs/Rjukan.html','../outputs/Rjukan-Festival.html')
