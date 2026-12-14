const fs=require('fs'),assert=require('assert')
let src=fs.readFileSync('game.js','utf8').replace(/manager.onLoad\s*=[\s\S]*$/,`manager.onLoad=()=>{tick(last+30);window.ready=true}
window.check=(op)=>{function step(){tick(last+40)}function go(a,b){x=a;z=b;step()}
function press(code){onkeydown({code,preventDefault(){}});onkeyup({code});step()}
function click(str){let el=[...panel.querySelectorAll("button")].find(el=>el.innerText.includes(str));if(!el)throw Error(str+' '+panel.innerText);el.click();step()}
if(op==='work'){study.open();step();$('capture').click();$('take').click();step()}
if(op==='talk'){press('Escape');go(-1.6,4);press('KeyE');click('bakery steps');click('Show me where');go(-4.7,2.4);press('KeyG');go(-2.9,-5.45);press('KeyG');go(-1.6,4);press('KeyE');click('I have the tools')}
if(op==='fix'){click('take my tools');go(-5,-1.3);press('KeyQ');step()}
if(op==='finish'){function lock(n){$('lock').click();if(modal!=='repair')throw Error('bad lock');$('tuning').value=n;$('tuning').oninput();step();$('lock').click();step()}
lock(62);go(-2.5,-19.42);press('KeyG');go(3.25,-17.75);press('KeyQ');lock(73);go(4.7,2.45);press('KeyG');go(5,-1.3);press('KeyQ');lock(55);go(-1.6,4);press('KeyE');click('Who else');save()}
R.render(S,C);return [state.kit,modal,state.rep]}`).replace(/R\.render\(S, C\);\s*requestAnimationFrame\(tick\);/,'R.render(S,C);')
fs.writeFileSync('check.js',src)
eval(fs.readFileSync('build.cjs','utf8').replace('game.js','check.js').replace('../outputs/Rjukan.html','check.html'))
const {chromium}=require('playwright-core')
;(async()=>{let browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
try{let p=await browser.newPage({viewport:{width:1200,height:720}});p.on('pageerror',e=>console.log(e.message));await p.goto(require('url').pathToFileURL(require('path').resolve('check.html')).href)
for(let op of ['work','talk','fix','finish','reload']){if(op==='reload')await p.reload();await p.waitForFunction(()=>window.ready);let v=await p.evaluate(op=>window.check(op),op);console.log(op,v);if(op==='reload')assert(v[0].fixed.length===3&&v[0].bag.length===5&&v[2]===3);await p.screenshot({path:op+'.jpg'})}}finally{await browser.close()}})()
