import routeData from "./route.json";
import gearData from "./toolkit.json";
const patrol = (() => {
 const {stations,route,limit}=routeData;
 const p=state.patrol??={lamp:true,events:[],serial:0,best:null,track:null,run:null,sites:{}};
 const distance=([u,v])=>hypot(u-x,v-z);
 function event(action,data={}){
   const row={seq:++p.serial,action,day:state.day,x:+x.toFixed(2),z:+z.toFixed(2),ride:driving,...data};
   p.events.push(row);
   if(p.events.length>500)p.events.shift();
   return row.seq;
 }
 const sites=stations.map(s=>{
   const d=p.sites[s.id]??={mode:0,done:false,idea:null,readings:[],pair:null};
   const [u,v]=s.pos,g=new T.Group();S.add(g);g.position.set(u,height(v),v);
   g.rotation.y=-Math.sign(u)*.28;
   block(u,v,.69,.31);
   flat(g,steel,0,.7,0,.085,1.4,.085);
   flat(g,paint,0,.53,0,.094,.18,.096);
   flat(g,dark,0,1.39,0,1.28,.86,.15);
   flat(g,snow,0,1.86,.06,1.38,.09,.35);
   const beacon=flat(g,new T.MeshBasicMaterial({color:0x35404a}),0,1.98,0,.19,.16,.14);
   const cv=document.createElement('canvas');cv.width=512;cv.height=320;
   const c=cv.getContext('2d'),tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;
   flat(g,new T.MeshBasicMaterial({map:tex}),0,1.39,.081,1.21,.76,1,plane);
   return {...s,d,c,tex,beacon};
 });
 function sample(s){
   const [u,v]=s.pos, range=distance(s.pos),angle=Math.atan2(u-x,z-v)-yaw;
   const lamp=driving?p.lamp&&state.tank>0:!!state.kit.torch;
   const aligned=range<12&&cos(angle)>.91&&z>v-.2;
   const input=aligned&&lamp?Math.round((driving?110:76)/(1+.018*range**2)):0;
   const m=s.d.mode,pipe=s.id==='split',cover=s.id==='cover';
   const power=input*(pipe&&m===1?2:1);
   const end=Math.round(power*(pipe?[.94,.94,0][m]:cover?[.62,0,.91][m]:.78));
   const side=pipe&&m===2?Math.round(power*.83):0;
   const edges=!end?'dark':cover&&m===0?'blurred':'sharp';
   return {lamp,aligned,input:power,end,side,edges,mode:m,heading:+yaw.toFixed(3),range:+range.toFixed(2)};
 }
 function draw(s,r){
   const {c,d}=s,key=[r.end,r.side,d.mode,d.done].join('/');
   if(key===s.last)return;s.last=key;
   s.beacon.material.color.set(d.done?0x72ffe0:0x374452);
   c.fillStyle='#0c1821';c.fillRect(0,0,512,320);
   c.textAlign='center';c.fillStyle=d.done?'#79ffe0':'#fac17b';c.font='bold 28px Arial';c.fillText(s.name.toUpperCase(),256,43);
   const light=n=>n?'rgb(255,220,135)':'#1c2932';
   c.save();
   if(s.id==='split'){
     c.lineWidth=9;c.strokeStyle='#82929d';c.strokeRect(48,111,416,66);c.clearRect(222,166,68,16);
     c.fillStyle=light(r.input);c.fillRect(48,136,212,15);
     c.fillStyle=light(r.end);c.fillRect(260,136,204,15);
     c.fillStyle=light(r.side);c.fillRect(248,144,16,92);
     if(d.mode===2){c.translate(256,144);c.rotate(.785);c.fillStyle='#baf5ff';c.fillRect(-44,-5,88,10)}
   }else{
     if(r.edges==='blurred')c.filter='blur(29px)';
     c.globalAlpha=min(1,r.end/78);
     c.fillStyle=light(r.end);c.beginPath();c.moveTo(130,114);for(const [a,b] of [[275,114],[275,65],[390,150],[275,232],[275,183],[130,183]])c.lineTo(a,b);c.fill();
   }
   c.restore();c.fillStyle='#e3edf3';c.font='27px Arial';c.fillText(d.done?'✓  IN SERVICE':s.modes[d.mode],256,290);s.tex.needsUpdate=true;
 }
 const nearest=()=>sites.filter(s=>distance(s.pos)<10&&z>s.pos[1]-.4).sort((a,b)=>distance(a.pos)-distance(b.pos))[0];
 const missing=s=>s.need.filter(id=>!state.kit.bag.includes(id)).map(id=>gearData.tools.find(t=>t.id===id));
 const desc=(s,r)=>s.id==='split'?'End '+r.end+' · side '+r.side:'Return '+r.end+' · '+r.edges;
 function button(label,fn){const b=document.createElement('button');b.textContent=label;b.onclick=fn;panel.append(b)}
 function page(name,story){
   if(modal)close();speed=0;keys={};drag=false;modal='patrol';panel.hidden=false;panel.className='conversation';panel.innerHTML='<small>INGRID　 /　 ROAD RADIO</small><h2></h2><p></p>';
   panel.querySelector('h2').textContent=name;panel.querySelector('p').textContent=story;
 }
 function point(s){
   const item=missing(s)[0];
   p.track=s.id;state.fuelRoute=false;state.kit.guide=null;
   close();save();notify(item&&s.d.pair?item.name+' · '+item.spot:'Face '+s.name+' from the south · X to call');
 }
 function call(s){
   const d=s.d,last=d.readings.at(-1),local=locals[s.npc][2],here=nearest()===s;
   page(s.name,local+' — '+(d.done?s.result:s.story));
   if(!d.done){
     if(last){const line=document.createElement('div');line.textContent='Last test · '+s.modes[last.mode]+' · '+desc(s,last);panel.append(line)}
     if(d.idea===null||d.revise){
       const q=document.createElement('p');q.textContent=s.question;panel.append(q);
       s.ideas.forEach((idea,i)=>button(idea,()=>{
         event(d.idea===null?'predict':'revise',{site:s.id,choice:i,after:last?.seq??null});d.idea=i;d.revise=false;save();call(s)
       }));
     }else button('My prediction · '+s.ideas[d.idea]+'  /  Change',()=>{d.revise=true;call(s)});
     if(here){
       button('Aim at sign and return to the road',()=>{yaw=Math.atan2(s.pos[0]-x,z-s.pos[1]);pitch=-.09;if(driving)state.park=[x,z,yaw];p.track=s.id;close();save()});
       if(d.pair&&d.mode===s.goal&&!missing(s).length)button('Install '+(s.id==='return'?'battery beacon':s.modes[s.goal])+'  ·  +'+s.pay+' kr',()=>{
         d.done=true;state.rep++;state.cash+=s.pay;p.track=null;
         event('install',{site:s.id,evidence:d.pair,tools:s.need,idea:d.idea});save();chime(760);call(s)
       });
     }
     if(!here||missing(s).length&&d.pair)button(d.pair&&missing(s).length?'Locate '+missing(s)[0].name:'Mark the sign',()=>point(s));
     button('Ask '+local+' for a hint',()=>{event('hint',{site:s.id});panel.querySelector('p').textContent=s.tip+(d.pair?' '+missing(s).map(t=>t.name+' · '+t.spot).join(' / '):'');save()});
   }else{
     const next=sites.find(t=>!t.d.done);
     button(next?'Follow up with '+locals[next.npc][2]+' · '+next.name:'Try the summit run',()=>next?call(next):radio());
   }
   button('Back to road  ·  Esc',close)
 }
 function record(s){
   const d=s.d,r=sample(s);
   if(d.done)return call(s);
   if(!r.aligned)return notify('Face the sign · X to aim');
   if(!driving&&!state.kit.bag.includes('torch'))return notify('Grab the torch at the bench or use the sled.');
   const row={...r,site:s.id,idea:d.idea,ride:driving,x:+x.toFixed(2),z:+z.toFixed(2)};
   row.seq=event('measure',row);
   const match=d.readings.findLast(t=>t.x===row.x&&t.z===row.z&&t.ride===driving&&t.heading===row.heading&&
     (s.id==='return'?t.lamp!==r.lamp&&max(t.input,r.input)>0:t.input===r.input&&r.input>0&&min(t.mode,r.mode)===0&&max(t.mode,r.mode)===s.goal));
   d.readings.push(row);if(d.readings.length>40)d.readings.shift();
   if(match){d.pair=[match.seq,row.seq];event('compare',{site:s.id,readings:d.pair});chime(580)}
   p.track=s.id;save();
   notify(match?desc(s,match)+' → '+desc(s,row):'Logged · '+desc(s,r)+' · '+(s.id==='return'?'H switch beam':'Z change setup'));
 }
 const gates=route.map(([u,v],i)=>{
   const g=new T.Group();S.add(g);g.position.set(u,height(v),v);
   for(const a of [-1,1]){
     flat(g,paint,a*1.38,1,0,.055,2,.055);
     flat(g,new T.MeshBasicMaterial({color:0xffb253}),a*1.21,1.75,0,.36,.44,.04);
   }return g
 });
 function cancel(reason){if(p.run){event('runEnd',{reason,...p.run});p.run=null;save()}}
 function radio(){
   page('The morning post','Astrid — The mirror crew is waiting for breakfast. Ride through five amber gates from the square to the summit in '+limit+' seconds. Or help us fix the trail signs in any order.'+(p.best?'  Best · '+p.best.toFixed(1)+' s':''));
   if(p.run)button('Stop the run',()=>{cancel('stopped');close()});
   else button('Start breakfast run  ·  80 kr',()=>{
     close();
     if(!driving&&distance(state.park)<3.6)toggleRide();
     if(!driving||z<4||z>12||abs(x)>4)return notify('Start on the sled in the square · R to recall');
     if(!state.tank)return notify('Fill the tank first · V');
     p.run={gate:0,time:0};yaw=0;pitch=-.15;state.park=[x,z,yaw];speed=0;event('runStart');save();chime(480);
   });
   sites.forEach(s=>button((s.d.done?'✓  ':'')+locals[s.npc][2]+'  ·  '+s.name+'   /   '+s.d.readings.length+' tests',()=>call(s)));
   if(p.track)button('Clear route marker',()=>{p.track=null;close();save()});
   button('Review field notes  ·  '+p.events.length+' events',notes);
   button('Close  ·  Esc',close)
 }
 function notes(){
   page('Field notes','Local to this save. A matched test keeps the source and position fixed while one condition changes.');
   for(const s of sites){
     const d=s.d,b=document.createElement('p');b.style.font='15px/1.5 Segoe UI';b.style.whiteSpace='pre-line';
     b.textContent=[s.name+' · '+(d.done?'installed':d.pair?'paired':'exploring'),s.question,'Prediction · '+(s.ideas[d.idea]??'open'),...d.readings.slice(-4).map(t=>'#'+t.seq+' '+s.modes[t.mode]+' · '+(t.lamp?'on':'off')+' · '+desc(s,t))].join('\n');panel.append(b);
   }
   button('Export local evidence  ·  JSON',()=>{
     const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({version:1,units:'simulated relative light',stations,patrol:p,bench:state.study.notes,thaw:state.winter.trials},null,2)],{type:'application/json'}));a.download='Rjukan-field-notes.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
   });button('Back to radio',radio);
 }
 function key(e){
   if(modal==='patrol'){if(['Escape','KeyX','KeyN'].includes(e.code))close();return true}
   if(modal)return false;
   const s=nearest();
   if(e.code==='KeyN')radio();
   else if(e.code==='KeyH'&&driving){p.lamp=!p.lamp;event('headlamp',{on:p.lamp});save()}
   else if(e.code==='KeyX'){if(s)call(s);else radio()}
   else if(s&&e.code==='KeyZ'&&!s.d.done){
     if(s.modes.length===1)return notify('Use H to switch the light source');
     s.d.mode=(s.d.mode+1)%s.modes.length;event('setup',{site:s.id,mode:s.d.mode});save()
   }else if(s&&e.code==='KeyP'){if(abs(speed)>1)return notify('Brake to take a reading');record(s)}
   else return false;
   return true
 }
 const action=document.createElement('button');action.id='road';$('hud').append(action);
 function guide(dt){
   const run=p.run;
   gates.forEach((g,i)=>g.visible=!!run&&i>=run.gate);
   for(const s of sites)draw(s,sample(s));
   const s=nearest(),mount=!driving&&distance(state.park)<3.6;
   action.hidden=!!modal||(!mount&&!driving&&!s);
   let msg=mount?'F   Ride snowmobile   ·   25 s tank':driving?'H   Lights '+(p.lamp?'on':'off')+'    /    N   Morning post':'X   Road radio';
   action.onclick=mount?toggleRide:radio;
   if(s&&!mount&&!run){
     const d=s.d,r=sample(s);
     const next=d.pair?(missing(s)[0]?'Find '+missing(s)[0].name:d.mode===s.goal?'X install':'Z choose '+s.modes[s.goal]):'P log';
     msg='X   '+s.name+'    /    '+(d.done?'✓ In service':!r.aligned?'Aim beam':(s.modes.length>1?'Z '+s.modes[d.mode]+'  ·  ':'')+'H '+(r.lamp?'on':'off')+'  ·  '+desc(s,r)+'  ·  '+next);
     action.onclick=()=>call(s);
   }
   action.textContent=msg;
   const track=sites.find(t=>t.id===p.track);
   if(run&&!modal){
     run.time+=dt;
     if(!driving||run.time>limit||!state.tank){
       cancel('interrupted');notify('Breakfast run stopped · N to retry in the square');return
     }
     if(distance(route[run.gate])<1.5&&abs(x)<=1.38){
       event('gate',{gate:++run.gate,seconds:run.time});chime(390+run.gate*75);
       if(run.gate===route.length){
         p.best=min(p.best??Infinity,run.time);state.cash+=80;cancel('delivered');logEvent('Breakfast delivered · '+run.time.toFixed(1)+' s · +80 kr');return
       }
     }
   }
   if((run||track&&!job()&&!state.kit.guide)&&state.tank&&!state.fuelRoute){
     const part=!run&&track.d.pair&&missing(track)[0],pos=run?route[run.gate]:part?part.pos:track.pos;
     target={x:pos[0],z:pos[1],h:2.3,d:distance(pos)};
     $('quest').querySelector('small').textContent=run?'Morning post · '+(limit-run.time).toFixed(1)+' s':'Trail repair';
     $('goal').textContent=run?'Gate '+(run.gate+1)+' / '+route.length:part?'G  '+part.name:'X  '+track.name;
   }
 }
 return {key,guide,radio,event,cancel,call:i=>call(sites.find(s=>s.npc===i)),lamp:()=>p.lamp}
})();
