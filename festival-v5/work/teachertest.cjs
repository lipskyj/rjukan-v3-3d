const {chromium}=require('playwright-core'),assert=require('assert');
(async()=>{const b=await chromium.launch({channel:'chrome',headless:true});
try{const p=await b.newPage({viewport:{width:1280,height:800}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(require('url').pathToFileURL(require('path').resolve('teacher-view.html')).href);
await p.click('#sample');assert.equal(await p.locator('#rows tr').count(),3);assert(await p.locator('#board .card').count()>=8);
await p.locator('#rows tr').nth(1).click();assert((await p.locator('#detail').innerText()).includes('Explained it to Thor'));
if(process.argv[2]){await p.click('#clear');await p.setInputFiles('#files',process.argv.slice(2));await p.waitForFunction(()=>document.querySelectorAll('#rows tr').length>0);console.log(await p.locator('#rows').innerText())}
await p.screenshot({path:'/tmp/teacher.jpg',type:'jpeg',quality:70,fullPage:true});assert.deepEqual(errs,[]);console.log('teacher view pass')}finally{await b.close()}})()
