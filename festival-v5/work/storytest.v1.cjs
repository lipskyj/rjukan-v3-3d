const library=require('fs')
const tests=`
const f=state.festival;
if(op==='ridgeFirst'){for(let i of [2,0,1]){go((i-1)*6,-66);press('KeyE');press('KeyE')}test(!f.idea&&!f.ice);click('Let the motors');press('KeyE');go(0,5);press('KeyE');test(done&&state.photos.length===1&&modal==='festival')}
if(op==='late'){click('mirrors need to turn');click('lanterns ready');test(f.mark==='pipe');go(3.95,7.45);press('KeyZ');press('KeyC');click('portrait bench');test(!f.faces&&f.mark==='pipe')}
if(op==='opening'){step(15);test(!$('storyVoice').hidden)}
if(op==='thor'){go(-4.2,4.15);press('KeyC');test(f.off&&strings.every(l=>!l.visible));press('KeyC');test(!f.off&&strings.every(l=>l.visible));go(0,11);press('KeyI');test(modal==='festival')}
if(op==='grocery'){click('through a pipe');go(0,10);press('KeyG');test(state.kit.bag.includes('torch'));go(-4.8,-1.8);yaw=-.06;pitch=-.4;press('KeyH');press('KeyC');press('KeyC');test(f.pipe===2)}
if(op==='shell'){press('KeyC');click('get it');go(-2.9,-5.4);press('KeyG');go(-4.8,-1.8);press('KeyC');test(f.ice);go(3.95,7.55);pitch=-.31;yaw=0;press('KeyC');click('bakery steps');test(!f.steps);press('KeyZ');press('KeyC');click('portrait bench');test(f.faces);press('KeyZ');test(f.cover===2)}
if(op==='festival'){press('KeyC');click('bakery steps');test(f.steps);for(let i=0;i<3;i++){go((i-1)*6,-66);press('KeyE');press('KeyE')}test(modal==='festival');click('Leave them still');step(90);test(f.drift>6&&!litUp);press('KeyC');click('Let the motors');test(litUp);press('KeyE');test(z===10)}
if(op==='picture'){go(0,5);press('KeyE');test(done);click('The stone cast');test(f.reflection);press('Escape');go(0,8.5);pitch=-.13;yaw=0;step(360);save()}
if(op==='reload'){test(done&&f.ice&&f.reflection&&litUp&&f.faces&&f.steps);press('KeyI');test(modal==='festival')}
`
eval(library.readFileSync('playtest.cjs','utf8').replace(/if\(op==='street'[\s\S]*?R.render\(S,C\)/,tests+'R.render(S,C)').replace(/for\(let op of \[.*?\]\)/,"for(let op of process.env.RIDGE?['ridgeFirst','late']:['opening','thor','grocery','shell','festival','picture','reload'])").replaceAll('wintercheck','storycheck').replace('state.winter,modal','f,near,modal,panel.innerText.slice(0,240)').replace('return [op,state.tank,state.winter.phase]','return [op,modal,f.mark,done]'))
