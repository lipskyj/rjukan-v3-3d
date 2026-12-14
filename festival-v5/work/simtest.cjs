const fs=require('fs')
let src=fs.readFileSync('game.js','utf8').replace(/R\.render\(S, C\);\s*requestAnimationFrame\(tick\);/,'if(!window.pause){R.render(S,C);requestAnimationFrame(tick)}').replace('manager.onLoad = () => requestAnimationFrame(tick);',`manager.onLoad=()=>{window.pause=true;tick(last+10);window.ready=true;R.render(S,C)}
window.test=(op)=>{function step(n=1){for(let i=0;i<n;i++)tick(last+50)}
let assert=(cond)=>{if(!cond)throw Error(JSON.stringify([op,state,x,z,near]))}
function choose(title){dispatch();let el=[...panel.querySelectorAll('button')].find(a=>a.innerText.includes(title));assert(el&&!el.disabled);el.click();step()}
function go(){let t=stepTarget();x=t.x;z=t.z;assert(valid(x,z));step();if(!driving)interact();step()}
if(op==='board')dispatch()
if(op==='jobs'){close();choose('Morning bread');go();go();go();assert(state.cash===225);choose('Valley in focus');go();go();go();assert(state.rep===2);choose('Studded track');assert(state.upgrade);choose('Hot coffee');go();state.active.left=.01;step();assert(!job());choose('Hot coffee');go();go();go();assert(state.rep===3);home();choose('Ridge rally');toggleRide();step();assert(driving)}
if(op==='drive'){x=0;yaw=0;keys={KeyW:true};step(105);keys={};assert(z<-28);go();if(job())go();if(job())go();assert(state.rep===4);home();state.heat=99;driving=true;speed=8;step();assert(state.heat===0);home();save()}
if(op==='reload'){assert(state.rep===4&&state.upgrade&&state.photos.length===3);choose('Sleep until morning');assert(state.day===2&&state.completed.length===0);done=true;choose('The first postcard');go();go();assert(state.photos.length===4&&state.rep===5)}
R.render(S,C);return [op,state.cash,state.rep,state.history]}`)
fs.writeFileSync('check.js',src)
eval(fs.readFileSync('build.cjs','utf8').replace('game.js','check.js').replace('../outputs/Rjukan.html','check.html'))
const {chromium}=require('playwright-core')
;(async()=>{let browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
try{let p=await browser.newPage({viewport:{width:1200,height:720}});p.on('pageerror',console.log);await p.goto(require('url').pathToFileURL(require('path').resolve('check.html')).href)
for(let op of ['board','jobs','drive','reload']){if(op==='reload')await p.reload();await p.waitForFunction(()=>window.ready);console.log(await p.evaluate(op=>window.test(op),op));await p.screenshot({path:op+'.jpg'})}}finally{await browser.close()}})()
