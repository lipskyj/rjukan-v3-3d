const fs1=require('fs');
let tests=`
if(op==='prediction'){press('KeyF');press('KeyX');click('stays bright');click('Aim at sign');press('KeyP');press('KeyH');press('KeyP');test(state.patrol.sites.return.pair);press('KeyX');click('Change');click('No returned');click('Install');test(state.patrol.sites.return.done);press('Escape');press('KeyH');press('KeyF')}
if(op==='pipe'){go(-4.6,1.7);press('KeyG');go(-2.9,-5.4);press('KeyG');test(state.kit.bag.includes("mirror")&&state.kit.bag.includes('clamp'));go(0,8);press('KeyF');go(0,-4.9);press('KeyX');click('Both,');click('Aim at sign');press('KeyP');press('KeyZ');press('KeyP');test(!state.patrol.sites.split.pair);press('KeyZ');press('KeyP');test(state.patrol.sites.split.pair)}
if(op==='lens'){press('KeyX');click('Install');press('Escape');press('KeyF');go(-2.5,-19);press('KeyG');test(state.kit.bag.includes('lens'));go(0,-4.9);press('KeyF');go(0,-20);press('KeyX');click('blurred');click('Aim at sign');press('KeyP');press('KeyZ');press('KeyP');press('KeyZ');press('KeyP');press('KeyX');click('Install');press('Escape');test(state.patrol.sites.cover.done);home();step()}
if(op==='radio'){press('KeyN')}
if(op==='race'){click('Start breakfast');test(driving&&state.patrol.run);keys.KeyW=true;step(65)}
if(op==='finish'){for(let i=0;i<420&&state.patrol.run;i++){
let gate=state.patrol.run.gate,[a,b]=routeData.route[gate],angle=Math.atan2(a-x,Math.max(2,z-b))-yaw;
keys.KeyA=angle<-.05;keys.KeyD=angle>.05;step()
}keys={};test(state.patrol.best>0);save()}
if(op==='reload')test(state.patrol.best&&state.patrol.sites.split.done)
`
eval(fs1.readFileSync('playtest.cjs','utf8').replace(/if\(op==='street'[\s\S]*?R.render\(S,C\)/,tests+'R.render(S,C)').replace(/for\(let op of \[.*?\]\)/,"for(let op of ['prediction','pipe','lens','radio','race','finish','reload'])").replaceAll('wintercheck','routecheck').replace('state.winter,modal','state.kit.bag,modal,state.patrol.events.slice(-4)').replace('return [op,state.tank,state.winter.phase]','return [op,x,z,state.patrol.best]'))
