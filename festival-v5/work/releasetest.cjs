const { chromium } = require('playwright-core');
const fs=require('fs'),assert=require('assert');
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']});
 try{
 const p=await browser.newPage({viewport:{width:1280,height:800}});
 const errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.goto(require('url').pathToFileURL(require('path').resolve('../outputs/Rjukan.html')).href);
 const click=label=>p.getByRole('button',{name:label}).first().click({timeout:12000});
 const key=k=>p.keyboard.press(k);
 await click(/Ride snowmobile/);
 await p.locator('#road').filter({hasText:'Bakery turn'}).waitFor({timeout:10000});
 await p.screenshot({path:'release.jpg'});
 await key('x');await click(/stays bright/);await click(/Aim at sign/);
 await key('p');await key('h');await key('p');await key('x');await click(/Install battery/);
 await key('Escape');await key('n');await click(/Review field notes/);
 const [download]=await Promise.all([p.waitForEvent('download',{timeout:10000}),click(/Export local evidence/)]);
 let data=JSON.parse(fs.readFileSync(await download.path(),'utf8'));
 assert(data.patrol.sites.return.done);
 assert.deepEqual(data.patrol.sites.return.evidence.map(t=>t.end>0),[true,false]);
 console.log('Packaged build events',data.patrol.events.map(e=>e.action));assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})()
