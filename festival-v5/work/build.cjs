const fs=require('fs'),read=f=>fs.readFileSync(f,'utf8')
fs.mkdirSync('../outputs',{recursive:true})
fs.cpSync('films','../outputs/films',{recursive:true})
const narration=Object.fromEntries(fs.readdirSync('hebrew-audio').filter(f=>f.endsWith('.mp3')).map(f=>[
  f.slice(0,-4), 'data:audio/mpeg;base64,'+fs.readFileSync('hebrew-audio/'+f).toString('base64')
]))
let js=require('esbuild').buildSync({entryPoints:['game.js'],bundle:true,loader:{".glb":"binary"},define:{__HEBREW_NARRATION__:JSON.stringify(narration)},minify:!process.env.NOMIN,write:false}).outputFiles[0].text
fs.writeFileSync('../outputs/Rjukan.html',read('template').replace('<html><head>','<html lang=en><head>').replace('GAME',()=>js.replace('LIV_EXHIBITION_IMAGE',()=>fs.readFileSync('print.png').toString('base64')).replace('RJUKAN_DOME_PANORAMA',()=>fs.readFileSync('horizon.png').toString('base64')).replace('SURFACES',()=>fs.readFileSync('surface.png').toString('base64')).replace('PEOPLE',()=>fs.readFileSync('people.png').toString('base64')).replace('TREEDATA',()=>fs.readFileSync('tree.png').toString('base64')).replace('SKYDATA',()=>fs.readFileSync('sky.png').toString('base64')).replace('FESTIVAL_KIDS_ATLAS',()=>fs.readFileSync('kids.png').toString('base64'))+'\n/*'+read('node_modules/three/LICENSE')+'*/'))



// Each entry file carries its own start point and save slot, so renaming a file keeps its progress.
const entry=(name,id)=>fs.writeFileSync('../outputs/'+name,read('../outputs/Rjukan.html').replace('<html lang=en><head>',()=>'<html lang=en><head><script>window.RJ_ENTRY="'+id+'"</script>'))
if(!process.argv[1].includes('test.cjs'))entry('Borrowed-Light.html','borrowed')

if(!process.argv[1].includes('test.cjs'))entry('Rjukan-Festival.html','festival')
