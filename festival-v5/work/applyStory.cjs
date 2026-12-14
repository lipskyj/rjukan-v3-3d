const fs=require('fs'),read=f=>fs.readFileSync(f,'utf8').replace(/^\uFEFF/,'');
let s=read('preStory.js')
const rep=(a,b)=>{if(!s.includes(a))throw Error(a);s=s.replace(a,()=>b)}
rep('let last = performance.now();',read('festival.inc')+'\nlet last = performance.now();')
rep('if(patrol.key(e))return;', 'if(festival.key(e)||patrol.key(e))return;')
rep('  patrol.guide(fieldDt);','  patrol.guide(fieldDt);festival.frame(fieldDt);')
rep('    show(text, options, false);',`    const words=festival.local(i,show,options,greeting);
    if(words&&!state.completed.includes(j.id)&&!(i===2&&state.winter.phase==='photo')&&(first||litUp||m.choice==null))text=words;
    show(text, options, false);`)
rep('function btnJournal() {',`function btnJournal() {
  const voice=document.createElement("button");voice.textContent="Winter festival   ·   Talk to Thor   I";voice.onclick=festival.menu;panel.append(voice);`)
rep('    l[0] = a[1] + t * (b[1] - a[1]);','    if(!festival.join(i,dt,l)){l[0] = a[1] + t * (b[1] - a[1]);')
rep('    l[1] = a[2] + t * (b[2] - a[2]);','    l[1] = a[2] + t * (b[2] - a[2]);}')
rep('  levels[i] = (levels[i] + 1) % 3;',`  if(levels.every((v,j)=>v===correct[j]))return festival.motor();
  levels[i] = (levels[i] + 1) % 3;
  festival.mirror(i);`)
const cut=(a,b,t)=>{let i=s.indexOf(a),j=s.indexOf(b,i);if(i<0||j<0)throw Error(a);s=s.slice(0,i)+t+s.slice(j)}
cut('    say(\n      "The winter sun · Complete"','    return;','    festival.finish();\n')
cut('    litUp = true;\n    sunshine.visible','  }\n}\nfunction goalText','    festival.motor();\n')
rep('  ui(wall);','  ui(wall);')
rep('  if (litUp && !done)','  if (litUp && !done)')
rep('      action: litUp\n        ? "Return to town"','      action: litUp\n        ? "Return to town"\n        : levels.every((v,j)=>v===correct[j]) ? "Tracking motors"')
rep('      : z < -25 || met.has(1)\n        ? "Align','      : levels.every((v,i)=>v===correct[i]) ? "C   Follow the sun" : z < -25 || met.has(1)\n        ? "Align')
rep("stations,patrol:p,bench:","stations,festival:state.festival,patrol:p,bench:")
rep('  $("ride").textContent = modal','  $("ride").textContent = modal')
rep('? "N  Road radio"', '? "I  Thor   ·   N  Radio"')
rep('          : "Speak with Astrid";','          : "I   Thor  ·  Talk to Astrid";')
rep('    if (i === 2 && state.winter.phase === "photo")', '    if (i === 2 && state.winter.phase === "photo")')
rep('  function inventory() {','  function inventory() {')
fs.writeFileSync('game.js',s)
fs.writeFileSync('template',read('preStoryTemplate').replace('</style>',`
#storyVoice{position:absolute;top:13.5%;left:50%;transform:translateX(-50%);pointer-events:auto;cursor:pointer;white-space:normal;max-width:min(610px,54vw);height:auto;width:max-content;background:linear-gradient(100deg,#0e2033ed,#132739dd);border:1px solid #e3c49877;border-radius:10px;color:#ffedcb;padding:12px 21px;font:17px/1.4 Georgia;box-shadow:0 6px 24px #18223032}
#storyVoice:hover{background:#193249}
#hud:has(#toast:not([hidden])) #storyVoice{top:24%}
@media(max-height:650px){#storyVoice{font-size:14px;padding:6px 12px}}
</style>`))
let d=JSON.parse(read('preStory.json'));
Object.assign(d[0],{answer:'Waiting for a bit of daylight. The storm knocked our mirrors off course. Eirik’s on the far side of the Måna checking the motors. We’ve got till the festival to get everyone into Liv’s picture.',question:'Where’s everybody gone?'});
fs.writeFileSync('dialogue.json',JSON.stringify(d,null,2))
