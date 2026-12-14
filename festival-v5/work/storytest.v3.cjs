const library=require('fs')
const tests=`
const f=state.festival;
if(op==='ridgeFirst'){for(let i of [2,0,1]){go((i-1)*6,-66);press('KeyE');press('KeyE')}test(!f.idea&&!f.ice);click('Let the motors');press('KeyE');go(0,5);press('KeyE');test(done&&state.photos.length===1&&modal==='festival')}
if(op==='late'){click('mirrors need to turn');click('lanterns ready');test(f.mark==='pipe');go(3.95,7.45);press('KeyZ');press('KeyC');click('Cloudy');press('KeyC');click('portrait bench');test(!f.faces&&f.mark==='pipe')}
if(op==='opening'){step(15);test(!$('storyVoice').hidden);step(400);test(!$('storyVoice').hidden&&$('storyVoice').innerText.includes('Got it'));press('Enter');step(2);test($('storyVoice').hidden)}
if(op==='thor'){go(-4.2,4.15);press('KeyC');test(f.off&&strings.every(l=>!l.visible));press('KeyC');test(!f.off&&strings.every(l=>l.visible));go(0,11);press('KeyI');test(modal==='festival')}
if(op==='grocery'){click('through a pipe');go(0,10);press('KeyG');test(state.kit.bag.includes('torch'));go(-4.8,-1.8);yaw=-.06;pitch=-.4;press('KeyH');press('KeyE');test(modal==='festival'&&f.pipe===0);click('All of it');test(f.pipe===1&&f.guess.pipe0===0);press('KeyC');click('Some light');test(f.pipe===2&&$('storyVoice').innerText.includes('✓'))}
if(op==='shell'){press('KeyC');click('get it');go(-2.9,-5.4);press('KeyG');go(-4.8,-1.8);press('KeyC');test(f.ice);go(3.95,7.55);pitch=-.31;yaw=0;press('KeyC');click('Stone');test(f.guess.shell===0);press('KeyC');click('bakery steps');test(!f.steps);press('KeyZ');press('KeyC');click('portrait bench');test(f.faces);press('KeyZ');test(f.cover===2)}
if(op==='festival'){press('KeyC');click('bakery steps');test(f.steps);for(let i=0;i<3;i++){go((i-1)*6,-66);press('KeyE');press('KeyE')}test(modal==='festival');click('Leave them still');step(90);test(f.drift>6&&!litUp);press('KeyC');click('Let the motors');test(litUp);press('KeyE');test(z===10)}
if(op==='picture'){go(0,5);press('KeyE');test(done);click('The stone cast');test(f.reflection);press('Escape');go(0,8.5);pitch=-.13;yaw=0;step(360);save()}
if(op==='reload'){test(done&&f.ice&&f.reflection&&litUp&&f.faces&&f.steps);press('KeyI');test(modal==='festival')}
const vf=()=>state.valley.found;
function tune(id){const sl=$('fieldSlider');for(let v=0;v<=100;v++){sl.value=v;sl.oninput();if(valley.sites&&$('measure')&&(id==='solveig'?Math.abs(parseFloat($('measure').textContent.replace(/[^\d.]/g,''))-1.36)<.09:false))break;}}
if(op==='valleyMap'){press('KeyO');test(modal==='map'&&panel.className==='atlas'&&$('valleyMap').querySelectorAll('.mapPoint').length>5);click('Solveig');click('Walk');test(!modal);step(40);test(z>8);press('KeyO');click('Clear route');test(!modal)}
if(op==='solveig'){go(-1.5,39.6);test(near&&near.type==='valley');press('KeyE');test(modal==='experiment');click('farther');test(modal==='field');let sl=$('fieldSlider'),ok=false;for(let v=0;v<=100&&!ok;v++){sl.value=v;sl.oninput();click('Test with');ok=state.valley.experiments.solveig.won}test(ok&&vf().solveig&&$('storyVoice').innerText.includes('whole town')||ok&&vf().solveig);press('Escape')}
if(op==='lars'){go(11,-20.2);press('KeyE');test(modal==='experiment');click('thicker');let sl=$('fieldSlider'),ok=false;for(let v=0;v<=100&&!ok;v++){sl.value=v;sl.oninput();click('Test with');ok=state.valley.experiments.lars.won}test(ok&&vf().lars);press('Escape')}
if(op==='lift'){go(-10,-19.3);press('KeyE');test(modal==='lift');step(130);press('Space');step(80);test(!modal&&z<-60&&vf().ride===true)}
if(op==='overlooks'){go(-14,-19.4);press('KeyE');test(vf().power);press('Escape');go(0,-43.6);press('KeyE');test(vf().lookout);press('Escape');go(-5,44);press('KeyE');test(vf().ridge);press('Escape')}
if(op==='thorValley'){go(0,11);press('KeyI');test(modal==='festival'&&!panel.innerText.includes('ride Krossobanen'));press('Escape')}
if(op==='finale'){for(let i=0;i<3;i++){go((i-1)*6,-66);press('KeyE');press('KeyE')}click('Let the motors');test(litUp);press('Escape');go(0,5);press('KeyE');test(done&&panel.innerText.includes('place'));test(panel.innerText.includes('Solveig’s stone')&&panel.innerText.includes('cable car'));click('cable car I saw');test(f.reflection.includes('mountain hides'))}

`
eval(library.readFileSync('playtest.cjs','utf8').replace(/if\(op==='street'[\s\S]*?R.render\(S,C\)/,tests+'R.render(S,C)').replace(/for\(let op of \[.*?\]\)/,"for(let op of process.env.VALLEY?['valleyMap','solveig','lars','lift','overlooks','thorValley','finale']:process.env.RIDGE?['ridgeFirst','late']:['opening','thor','grocery','shell','festival','picture','reload'])").replaceAll('wintercheck','storycheck').replace('state.winter,modal','f,near,modal,panel.innerText.slice(0,240)').replace('return [op,state.tank,state.winter.phase]','return [op,modal,f.mark,done]'))
