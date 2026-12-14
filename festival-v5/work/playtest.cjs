const fs=require('fs'),assert=require('assert')
let src=fs.readFileSync('game.js','utf8').replace(/manager.onLoad\s*=[\s\S]*$/,`manager.onLoad=()=>{tick(last+30);window.ready=true}
window.checkWinter=(op)=>{function step(n=1){for(let i=0;i<n;i++)tick(last+50)}function go(a,b){x=a;z=b;step()}
function press(code){onkeydown({code,key:code.slice(-1),target:document.body,preventDefault(){}});onkeyup({code});step()}
function click(str){let el=[...document.querySelectorAll("button")].find(el=>el.innerText.includes(str)&&el.offsetWidth);if(!el)throw Error(str);el.click();step()}
function test(flag){if(!flag)throw Error(op+' '+JSON.stringify([x,z,state.tank,state.winter,modal]))}
if(op==='street'){go(0,11)}
if(op==='high'){pitch=.52;go(0,-39)}
if(op==='summit'){pitch=.31;go(0,-57)}
if(op==='south'){pitch=-.16;yaw=Math.PI;go(0,-32)}
if(op==='jump'){pitch=0;yaw=0;go(0,2.3);press('Space');step(5);test(mobility.feet>.8);step(12);test(mobility.standing);keys.KeyW=keys.ShiftLeft=true;step(10);test(z<-1);keys={}}
if(op==='sled'){go(0,10);press('KeyF');test(driving);step(3);test(document.querySelector('footer .row').innerText.includes('Brake'))}
if(op==='fuel'){test(driving);for(let i=0;i<800&&state.tank>0;i++){if(z<-3)yaw=Math.PI;if(z>10)yaw=0;keys.KeyW=true;step()}keys={};test(!state.tank);press('KeyF');test(!driving);let u=state.park[0],v=state.park[1];go(4,10);press('KeyV');test(state.can);go(u,v);press('KeyV');test(state.tank===25&&!state.can)}
if(op==='trial'){go(0,11);press('KeyL');click('Make a prediction');click('More power');click('Test my idea');step(365);test(!state.winter.trials[0].won);click('Revise idea');click('mirror at the bend');let slider=$('#actions'.slice(1)).querySelector('input');slider.value=45;slider.oninput();click('Test my idea');step(120)}
if(op==='recover'){step(250);test(state.winter.phase==='photo');press('Escape');go(locals[2][0]+.8,locals[2][1]);press('KeyE');click('Give Liv');test(state.winter.phase==='shown'&&exhibit.visible);press('Escape');yaw=1;pitch=0;go(3,3.5);save()}
if(op==='exhibition'){go(5.5,2.5);press('KeyE');test(modal==='display');press('Escape')}
if(op==='reload')test(state.winter.phase==='shown'&&exhibit.visible)
R.render(S,C);return [op,state.tank,state.winter.phase]}`).replace(/R\.render\(S, C\);\s*requestAnimationFrame\(tick\);/,'')
fs.writeFileSync('wintercheck.js',src)
eval(fs.readFileSync('build.cjs','utf8').replace('game.js','wintercheck.js').replace('../outputs/Rjukan.html','wintercheck.html'))
const {chromium}=require('playwright-core')
;(async()=>{let browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
try{let p=await browser.newPage({viewport:{width:1200,height:720}});p.on('pageerror',e=>console.log(e.message));p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,350))});await p.goto(require('url').pathToFileURL(require('path').resolve('wintercheck.html')).href)
for(let op of ['street','high','summit','south','jump','sled','fuel','trial','recover','exhibition','reload']){if(op==='reload')await p.reload();await p.waitForFunction(()=>window.ready);console.log(await p.evaluate(op=>window.checkWinter(op),op));if(!['jump','fuel','reload'].includes(op))await p.screenshot({path:op+'.jpg'})}}finally{await browser.close()}})()

