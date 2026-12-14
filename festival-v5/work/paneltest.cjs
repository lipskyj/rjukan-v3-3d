const { chromium }=require('playwright-core'),assert=require('assert');
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']});
 try{
 const p=await browser.newPage({viewport:{width:1260,height:760}});const errors=[];
 p.on('pageerror',e=>{console.log(e.message);errors.push(e.message)});
 p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,140))});
 await p.goto(require('url').pathToFileURL(require('path').resolve('../outputs/Rjukan-Festival.html')).href);
 p.setDefaultTimeout(45000);
 const key=k=>p.keyboard.press(k),snap=path=>p.screenshot({path:path+'.jpg'});
 const num=()=>p.locator('#panel button:visible').count();
 await p.locator('#how').waitFor();await snap('newstart');
 await key('Slash');await p.locator('#keyGrid').waitFor();await key('w');await snap('keyboard');
 await key('Escape');await key('g');await key('k');await p.locator('#toolGrid').waitFor();await snap('kit');
 const pixels=await p.locator('#toolGrid canvas').evaluateAll(rows=>rows.map(c=>c.getContext('2d').getImageData(0,0,c.width,c.height).data.filter((x,i)=>i%4===3&&x>0).length));
 console.log('Visible pixels',pixels);assert(pixels.every(n=>n>1200));
 const box=await p.locator('#toolGrid canvas').first().boundingBox();await p.mouse.move(box.x+30,box.y+30);await p.mouse.down();await p.mouse.move(box.x+91,box.y+30);await p.mouse.up();

 assert.equal(await p.locator('#toolGrid canvas').count(),5);assert.equal(await p.locator('#toolGrid .packed').count(),1);
 await key('Escape');await key('i');await snap('four');assert.equal(await num(),4);
 await key('2');await p.locator('#panel').waitFor({state:'hidden'});await key('f');await key('x');assert((await num())<=4);await key('1');await snap('sign');assert((await num())<=4);
 await key('Escape');await key('f');await key('k');await p.locator('#tasks').click();await p.locator('#toolClose').waitFor();await key('Escape');
 await p.setViewportSize({width:830,height:600});await p.locator('#how').click();await p.locator('#keyGrid').waitFor();await snap('smallkeys');
 assert.deepEqual(errors,[]);console.log('pass')
 }finally{await browser.close()}
})();
