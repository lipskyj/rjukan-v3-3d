const {chromium}=require('playwright-core');
(async()=>{const b=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']});
try{const p=await b.newPage({viewport:{width:1280,height:760}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(require('url').pathToFileURL(require('path').resolve('../outputs/Rjukan-Festival-team.html')).href);
await p.waitForFunction(()=>window.RJ_API&&document.querySelector('#lighthouse')&&document.querySelector('#amit-dev-entry'),null,{timeout:120000});await p.waitForTimeout(4000);
await p.click('#amit-dev-entry');await p.waitForTimeout(1500);
const out={start:await p.evaluate(()=>RV.audit()),team:await p.evaluate(()=>[DEV.on(),RJ_API.state.team])};
for(const code of ['14','15','4','5','13']){await p.evaluate(c=>DEV.jump(c),code);await p.waitForTimeout(4000);out['audit'+code]=await p.evaluate(()=>RV.audit());
 if(code==='14'){await p.evaluate(()=>DEV.fillHere());await p.waitForTimeout(3000);out.fill14=await p.evaluate(()=>[RJ_API.state.pack.tested,RJ_API.state.pack.stand,RJ_API.modal]);out.audit14b=await p.evaluate(()=>RV.audit());await p.screenshot({path:'/tmp/kit14.jpg',type:'jpeg',quality:70})}
 if(code==='15')await p.screenshot({path:'/tmp/kit15.jpg',type:'jpeg',quality:70})}
out.errs=errs;console.log(JSON.stringify(out))}finally{await b.close()}})()
