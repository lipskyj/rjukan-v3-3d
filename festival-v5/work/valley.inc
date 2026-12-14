import stationData from './stations.json';
const valley=(()=>{
 const journal=state.valley??={visits:[],pin:null,experiments:{},trips:0};journal.found??={};
 const found=(key,value=true)=>{const first=journal.found[key]==null;journal.found[key]=value;festival.found(key,value,first);save()};
 const sites=stationData.map(([id,name,u,v,info,group,dx,dy])=>({id,name,u,v,info,group,dx,dy}));
 const entry=id=>sites.find(s=>s.id===id);
 const dist=s=>hypot(x-s.u,z-s.v);
 const tools=gearData.tools;
 tools.forEach((t,i)=>sites.push({id:'kit'+i,name:t.name,group:'Supplies',u:t.pos[0],v:t.pos[1],info:t.use+' Find it '+t.spot+'. Press G to pack it.',dx:[-73,-58,-90,-84,54][i],dy:[30,0,-23,-20,-16][i]}));
 [[4.5,11.2,'Hotel'],[-3.7,-19.25,'North bank'],[2.8,-45,'Lookout'],[-4,-62.7,'Summit']].forEach(([u,v,name],i)=>sites.push({id:'fuel'+i,name:name+' fuel',u,v,info:'V packs a spare can on foot. Stop the sled here to refill directly.',group:'Supplies',dx:i%2?-55:55,dy:i===1?15:0}));
 const peopleSites=locals.map(([u,v,name],i)=>({id:'friend'+i,u,v,name,info:'Find '+name+' and press E to talk. This marker follows their daily walk.',group:'People',dx:i===1?70:-95,dy:0}));
 sites.push(...peopleSites);
 function sync(){peopleSites.forEach((p,i)=>{p.u=locals[i][0];p.v=locals[i][1]})}
 let selected=entry(journal.pin)||entry('mirrors'),category='Valley',plan=[],auto=false,walkTime=0,ride=null,trial=null,lastRoute=0,prevD=0;
 const X=u=>320+u*9,Y=v=>31+(v+74)*4.6;
 const color=s=>s.id===selected?.id?'#ffcc74':journal.visits.includes(s.id)?'#a1e0cf':'#edf7ff';
 const here=s=>dist(s)<(s.id==='square'?1.5:2.05);
 const range=d=>d<2.05?'Here':d<7?'Very close':d<17?'Nearby':d<36?'A short walk':'Far away';
 const compass=s=>['north','north-east','east','south-east','south','south-west','west','north-west'][(Math.round(Math.atan2(s.u-x,z-s.v)*4/pi)+8)%8];
 const vector=(a,b)=>[X(a),Y(b)].join(',');
 // Walkable half-metre grid, shared with the world collision tests.
 function routeTo(s){
   const w=77,N=w*245,cell=(a,b)=>Math.round((a+19)*2)+w*Math.round((b+74)*2);
   const xy=n=>[(n%w)*.5-19,Math.floor(n/w)*.5-74];
   let queue=[cell(x,z)],parent=new Int32Array(N).fill(-2),closest=queue[0],best=Infinity;
   parent[closest]=-1;
   for(let k=0;k<queue.length;k++){
     const n=queue[k],[a,b]=xy(n),d=hypot(a-s.u,b-s.v);
     if(d<best){best=d;closest=n;if(d<.65)break}
     for(const step of [1,-1,w,-w,w+1,w-1,-w+1,-w-1]){
       const q=n+step;if(parent[q]!==-2)continue;
       const [u,v]=xy(q);
       if(abs(a-u)>.51||!valid(u,v)||!valid((u+a)/2,(v+b)/2))continue;
       if(a!==u&&b!==v&&(!valid(a,v)||!valid(u,b)))continue;
       parent[q]=n;queue.push(q);
     }
   }
   if(best>1.85)return [];
   let arr=[];for(let n=closest;n!==-1;n=parent[n])arr.push(xy(n));
   arr.reverse();
   let line=[],start=[x,z];
   for(let i=1;i<arr.length;){
     let j=i;
     for(let q=i+1;q<Math.min(i+19,arr.length);q++){
       const [a,b]=arr[q],n=Math.ceil(hypot(a-start[0],b-start[1])/.13);
       let pass=true;for(let l=1;l<=n;l++)if(!valid(start[0]+(a-start[0])*l/n,start[1]+(b-start[1])*l/n)){pass=false;break}
       if(!pass)break;j=q
     }
     start=arr[j];line.push(start);i=j+1
   }
   return line
 }
 const mapButton=document.createElement('button');mapButton.id='expandMap';mapButton.textContent='O　Valley map';$('hud').append(mapButton);
 const radarNode=$('radar');radarNode.title='Open valley map (O)';radarNode.style.pointerEvents='auto';radarNode.style.cursor='pointer';
 mapButton.onclick=radarNode.onclick=()=>open();
 const art=()=>{
   let svg='<defs><pattern id="pines" width="27" height="25" patternUnits="userSpaceOnUse"><path d="M3 12l4-8 4 8h-3l4 6H2l4-6Z M16 23l4-9 4 9Z" fill="#9ccaba" opacity=".18"/></pattern><linearGradient id="hill" x2="0" y2="1"><stop stop-color="#547586"/><stop offset=".5" stop-color="#294956"/><stop offset=".7" stop-color="#1e3644"/><stop offset="1" stop-color="#436577"/></linearGradient></defs><rect width="640" height="624" fill="#102534"/><path d="M142 6H476L530 164 490 343 534 420 482 615H138L114 493 134 372 106 233Z" fill="url(#hill)"/><rect x="112" y="12" width="401" height="597" fill="url(#pines)"/>';
   for(let i=0;i<19;i++)svg+='<path d="M90 '+(18+i*31)+'q110 -35 220 0t240 -8" fill="none" stroke="#b7d0e5" opacity=".09"/>';
   svg+='<path d="M0 292 Q130 278 205 290 T430 289 T640 284 L640 334 Q520 326 410 335 T200 336 T0 338Z" fill="#2479a0"/><text x="40" y="315" class="riverWord">MÅNA</text>';
   for(let a of [-10,0,10])svg+='<rect x="'+(X(a)-9)+'" y="282" width="18" height="59" rx="3" fill="#bed1d1" stroke="#253e49" stroke-width="4"/>';
   svg+='<path d="M320 69V285 M230 280V300 M320 332V448H275V578 M230 332V390H410V332 M165 448H488" fill="none" stroke="#9ab5bb" stroke-width="10" opacity=".6"/><path d="M230 80V277" stroke="#ffc775" stroke-width="3" stroke-dasharray="6 5"/><path stroke="#ebce9a" stroke-width="5" d="M250 58h32m22 0h32m22 0h32"/>';
   for(const [u,v,w,h] of blocks)if(w>3&&abs(u)<20)svg+='<rect x="'+X(u-w)+'" y="'+Y(v-h)+'" width="'+(18*w)+'" height="'+(9.2*h)+'" rx="5" fill="#8098a2" stroke="#3b5262" stroke-width="3"/>';
   svg+='<g fill="#bad4df" text-anchor="middle" font-size="11" letter-spacing="3"><text x="318" y="21">NORTH LEDGE</text><text x="320" y="606">SOUTH RIDGE</text></g><path d="M45 55l8-23 8 23-8-6Z" fill="#e8f3ff"/><text x="49" y="26" fill="white">N</text>';
   return svg
 };
 function open(which){
   if(modal&&modal!=='map'||ride)return;
   sync();if(which){selected=entry(which);category=selected.group}
   modal='map';keys={};drag=false;auto=false;panel.hidden=false;panel.className='atlas';document.body.classList.add('mapOpen');
   panel.innerHTML='<div class="atlasTop"><div><small>Telemark　 /　 Norway</small><h2>Rjukan valley</h2></div><div id="atlasTabs"></div><button id="atlasClose">Esc　×</button></div><div class="atlasBody"><svg id="valleyMap" viewBox="0 0 640 624" aria-label="Select a destination on the map"></svg><aside><div id="mapCard"></div><div id="stationList"></div></aside></div>';
   $('atlasClose').onclick=close;
   for(const title of ['Valley','Town','People','Supplies']){
     const b=document.createElement('button');b.textContent=title;b.dataset.group=title;b.onclick=()=>{category=title;selected=sites.find(s=>s.group===title);refresh()};$('atlasTabs').append(b)
   }
   refresh()
 }
 function refresh(){
   const svg=$('valleyMap'),s=selected,group=sites.filter(t=>t.group===category);
   const path=routeTo(s);
   for(const b of $('atlasTabs').children)b.classList.toggle('chosen',b.dataset.group===category);
   let out=art();
   if(path.length)out+='<polyline fill="none" stroke="#ffca70" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" points="'+[vector(x,z),...path.map(p=>vector(...p))].join(' ')+'"/>';
   const used=[];
   for(const t of group){
     let a=X(t.u),b=Y(t.v),dx=t.dx,dy=t.dy,tx=a+dx,ty=b+dy,tw=t.name.length*7.4+18,left=dx<0?tx-tw:tx;
     left=Math.min(635-tw,Math.max(5,left));ty=Math.min(594,Math.max(36,ty));
     for(let n=0;n<15&&used.some(([u,v,w])=>abs(v-ty)<25&&u<left+tw&&left<u+w);n++)ty+=26;
     used.push([left,ty,tw]);
     out+='<g class="mapPoint" data-id="'+t.id+'" tabindex="0" role="button" aria-label="'+t.name+'"><path d="M'+a+' '+b+'L'+(left+(dx<0?tw:0))+' '+ty+'" stroke="'+color(t)+'" stroke-width="1.25"/><circle cx="'+a+'" cy="'+b+'" r="'+(t===s?8:6)+'" fill="'+color(t)+'" stroke="#162734" stroke-width="2"/><rect x="'+left+'" y="'+(ty-11.5)+'" width="'+tw+'" height="23" rx="6" fill="'+(t===s?'#ffd184':'#0d2131')+'"/><text x="'+(left+tw/2)+'" y="'+(ty+4.5)+'" fill="'+(t===s?'#122635':color(t))+'" text-anchor="middle">'+t.name+'</text></g>';
   }
   svg.innerHTML=out+'<g pointer-events="none" transform="translate('+X(x)+' '+Y(z)+') rotate('+yaw*180/pi+')"><circle r="11" fill="#077f94" stroke="white" stroke-width="2"/><path d="M0 -9 L6 6 0 3 -6 6Z" fill="white"/></g>';
   $('stationList').replaceChildren();
   for(const t of group){
     const el=document.createElement('button');el.className=t===s?'chosen':'';el.dataset.id=t.id;
     const got=t.id.startsWith('kit')&&state.kit.bag.includes(tools[+t.id.slice(3)].id);
     el.innerHTML='<span>'+(got?'✓ ':journal.visits.includes(t.id)?'● ':'○ ')+t.name+'</span><span>'+(got?'Packed':range(dist(t)))+'</span>';
     el.onclick=()=>{selected=t;refresh()};$('stationList').append(el)
   }
   svg.onclick=e=>{
     const id=e.target.closest('[data-id]')?.dataset.id;
     if(id)selected=entry(id);
     else{
       const pt=new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse());
       const a=(pt.x-320)/9,b=(pt.y-31)/4.6-74;
       if(!valid(a,b))return;
       selected={id:'custom',u:a,v:b,name:'Snow marker',info:'A place you marked in the valley.',group:category}
     }
     refresh()
   };
   svg.onkeydown=e=>{if(e.key==='Enter'&&e.target.dataset.id){selected=entry(e.target.dataset.id);refresh()}};
   const length=path.reduce((n,p,i)=>n+hypot(p[0]-(i?path[i-1][0]:x),p[1]-(i?path[i-1][1]:z)),0);
   $('mapCard').innerHTML='<small>'+range(dist(s))+'　·　'+(here(s)?'Arrived':compass(s))+'</small><h3>'+s.name+'</h3><p>'+s.info+'</p><div><button id="pin">Mark route</button><button id="walkTo">Walk · '+Math.ceil(length)+' m</button></div><button id="clearPin">Clear route</button>';
   $('clearPin').hidden=!journal.pin;$('clearPin').onclick=()=>{reset();save();close()};
   $('pin').onclick=()=>start(s,path,false);
   $('walkTo').disabled=driving||!path.length||!mobility.standing;
   if(driving)$('walkTo').textContent='Dismount to walk';
   $('walkTo').onclick=()=>start(s,path,true)
 }
 let custom=journal.custom;
 const destination=()=>journal.pin==='custom'?custom:entry(journal.pin);
 function reset(){plan=[];auto=false;journal.pin=null}
 function start(s,path,walk){
   if(s.id==='custom')journal.custom=custom=s;
   journal.pin=s.id;plan=path;auto=walk;prevD=dist(s);lastRoute=elapsed;close();keys={};save();
   notify(walk?'Walking to '+s.name+' · WASD to take over':s.name+' · '+range(prevD)+' · '+compass(s))
 }
 function step(dt){
   if(!auto||modal)return false;
   if(driving||!plan.length){auto=false;return false}
   const [a,b]=plan[0],d=hypot(a-x,b-z);
   if(d<.07){plan.shift();return true}
   const k=min(1,4.35*dt/d),u=x+(a-x)*k,v=z+(b-z)*k;
   if(!valid(u,v)){auto=false;notify('Path blocked · O to reroute');return false}
   let delta=Math.atan2(a-x,z-b)-yaw;yaw+=Math.atan2(sin(delta),cos(delta))*min(1,dt*9);pitch+=(-.1-pitch)*min(1,dt*4);
   x=u;z=v;time+=dt*9;mobility.step(dt,1,0,false);
   return true
 }
 function radarLayer(c){
   c.save();c.strokeStyle='#fcd288';c.lineWidth=.44;c.beginPath();c.moveTo(x,z);plan.forEach(([a,b])=>c.lineTo(a,b));c.stroke();
   for(const t of sites.filter(s=>s.group==='Valley'||s.id==='lars'||s.id==='solveig')){
     c.fillStyle=journal.visits.includes(t.id)?'#80cfbe':'#ffe6a5';c.beginPath();c.arc(t.u,t.v,.63,0,7);c.fill()
   }
   c.restore()
 }
 const base=entry('lower'),top=entry('upper');
 const stationWood=lit(0xd6a482,{map:scans[2]});
 function hut(s,turn){
   const group=new T.Group();S.add(group);group.position.set(s.u,height(s.v),s.v);group.rotation.y=turn;
   for(const a of [-1,1])for(const b of [-1,1])flat(group,stationWood,1.52*a,1.7,b*1.25,.23,3.8,.23);
   flat(group,dark,0,3.53,0,3.85,.28,3.66);
   flat(group,snow,0,3.74,0,3.95,.19,3.76);
   flat(group,label(s===base?'KROSSOBANEN':'GVE­PSEBORG'),0,2.95,1.39,3.25,.55,.06);
   flat(group,stationWood,0,-.25,0,3.55,.52,2.9);
   for(const a of [-1,1])flat(group,amber,1.54*a,2.32,1.36,.28,.42,.28);
 }
 hut(base,0);hut(top,pi);
 const cabin=new T.Group();S.add(cabin);
 const red=lit(0xb13322);
 for(const a of [-1,1]){
   flat(cabin,red,a*1.05,.5,0,.1,1,2.1);flat(cabin,red,0,.5,a*1.05,2.1,1,.1);
   flat(cabin,steel,0,1.04,a*1.05,2.14,.1,.12);
   flat(cabin,label('KROSSOBANEN'),0,.6,a*1.11,1.86,.32,.02).rotation.y=a===1?0:pi;
   for(const b of [-1,1])flat(cabin,red,a*1.05,1.53,b*1.05,.11,1.15,.11);
 }
 flat(cabin,dark,0,.01,0,2.18,.12,2.18);flat(cabin,red,0,2.12,0,2.29,.2,2.29);
 flat(cabin,steel,0,2.62,0,.21,1.01,.21);
 const windowLight=flat(cabin,basic(0xffde85),0,1.04,-1.05,1.87,.034,.14);
 const line=(u,v)=>{const a=new T.Vector3(u,height(base.v)+3.35,base.v),b=new T.Vector3(u,height(top.v)+3.35,top.v);
 const beam=flat(S,dark,u,(a.y+b.y)/2,(a.z+b.z)/2,.039,.039,a.distanceTo(b));beam.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),a.sub(b).normalize())};
 line(-10);line(-10.45);line(-9.55);
 const carAt=t=>cabin.position.set(-10,height(base.v)+.09+(height(top.v)-height(base.v))*t,base.v+(top.v-base.v)*t);
 carAt(0);
 function board(s){
   if(driving)return notify('Brake and press F to board on foot.');
   auto=false;keys={};drag=false;speed=0;mobility.reset();
   ride={from:s,up:s===base,time:0,tap:null};modal='lift';reset();yaw=ride.up?0:pi;pitch=-.13;panel.hidden=true;
   patrol.event('liftBoard',{station:s.id})
 }
 function travel(dt){
   if(!ride){carAt(dist(base)<dist(top)?0:1);return}
   ride.time=min(9,ride.time+dt);
   const t=ride.time/9,e=t*t*(3-2*t),fraction=ride.up?e:1-e;
   carAt(fraction);C.position.copy(cabin.position);C.position.y+=1.58;
   const sunlit=fraction>=.6;ride.sunlit=sunlit;
   windowLight.material.color.set(sunlit?0xffdb79:0x405978);red.emissive.set(sunlit?0x772c08:0);
   const b=$('rideNote');b.hidden=false;b.textContent=(ride.up?'Krossobanen ↑':'Krossobanen ↓')+'   ·   '+Math.round(fraction*100)+'%   ·   '+(ride.tap!==null?ride.tap?'Sunlight recorded':'Shadow recorded':'Space   Mark sunlight on the rail')+'   ·   Esc   Arrive';
   if(t>=1){
     const dest=ride.up?top:base;
     x=-8.02;z=dest.v;state.clock+=20;
     yaw=ride.up?.88:pi;pitch=-.08;
     patrol.event('liftArrive',{destination:dest.id,observedSun:ride.tap});journal.trips++;
     if(ride.tap!==null)found('ride',ride.tap);
     notify(ride.tap?'The rail caught light above the valley shadow.':ride.tap===false?'That was shade. Compare the rail on your return.':dest.name);
     b.hidden=true;ride=null;close();keys={};red.emissive.set(0);save()
   }
 }
 const kidsTexture=photo("FESTIVAL_KIDS_ATLAS");
 const kids=['lars','solveig'].map((id,i)=>{
   const site=entry(id),h=height(site.v),tex=kidsTexture.clone();tex.repeat.set(.5,1);tex.offset.x=i/2;
   const actor=make(plane,basic(0xeff6ff,{map:tex,alphaTest:.56}),site.u,h+.698,site.v);actor.scale.set(.75,1.5,1);
   const sh=flat(S,shade,site.u,h+.03,site.v,1.2,.7,1,plane);sh.rotation.x=-pi/2;
   const g=new T.Group();S.add(g);g.position.set(site.u-1.3,h,site.v);prop('crate',g,0,0,0,[.84,.46,.52]);
   const lamp=prop('lantern',g,0,.46,0,.7);
   const spread=flat(g,pool.clone(),0,.035,.92,1,1,1,plane);spread.rotation.x=-pi/2;
   const screen=flat(g,lit(0x64747f,{map:scans[0]}),.52,.72,0,.14,.5,.46);
   screen.visible=!!i;
   const guard=flat(g,new T.MeshPhongMaterial({color:0xc8ecf8,transparent:true,opacity:.62}),0,.75,0,.45,.56,.45,pole);guard.visible=!i;
   const shadow=flat(g,shade.clone(),.93,.044,0,1,.55,1,plane);shadow.rotation.x=-pi/2;shadow.visible=!!i;
   const data=journal.experiments[id]??={v:15,tests:[],idea:null,won:false};
   const signals=[.83,1.38].map(a=>flat(g,dark,a,.125,.57,.045,.25,.045));
   const goal=flat(g,red,1.36,.18,.57,.16,.12,.035);
   function update(){
     const f=data.v/100;
     guard.material.opacity=.12+.78*f;
     spread.scale.set(i?3:.9+f*2.65,i?2.15:.9+f*2.65,1);
     spread.material.opacity=i?.8:1-.62*f;
     screen.position.x=.21+f*.65;
     shadow.position.x=screen.position.x+(.45+.4*f)/2;
     shadow.scale.x=.45+.4*f;
     const edge=i?shadow.position.x+shadow.scale.x/2:spread.scale.x/2;
     const light=i?0:Math.round(97-76*f);
     const ok=i?abs(edge-1.36)<.099:edge>=1.36&&light>=34;
     goal.material=ok?amber:dark;
     return {edge:+edge.toFixed(2),light,ok}
   }
   update();
   return {site,actor,g,data,update,i}
 });
 function meet(k){
   const {site,data,i}=k;
   if(driving)return notify('Stop and dismount with F.');
   trial=k;modal='experiment';keys={};drag=false;auto=false;
   panel.className='conversation';panel.hidden=false;
   const label=i?'Solveig':'Lars';
   const question=i?'The sunshine keeps sliding off my stone. I’m making a shadow clock. Can you get the tip of the shadow to touch the brass peg?':'My ice is full of bubbles. I need to spread light to the last peg, and still have enough to read the names on our festival invitations.';
   panel.innerHTML='<small>Winter festival　 /　 '+(i?'South ridge':'East crossing')+'</small><h2>'+label+'</h2><p>'+question+'</p>';
   const choices=i?['Move the stone farther from the lamp.','Bring the stone closer.','I think the shadow stays put.','Let me try it.']:['Try thicker ice.','Try thinner ice.','I think only the brightness changes.','Let me try it.'];
   choices.forEach((t,n)=>{const b=document.createElement('button');b.textContent=t;b.onclick=()=>{data.idea=t;patrol.event('predict',{site:site.id,choice:n,after:data.tests.length});experiment(k)};panel.append(b)});
 }
 function experiment(k){
   const {site,data,i}=k;modal='field';panel.className='board fieldTrial';
   panel.innerHTML='<div class="head"><small>'+site.name+'　 /　 '+(i?'Shadow clock':'Ice lantern')+'</small><button id="fieldClose">Esc　×</button></div><p>'+(i?'Move the stone until the shadow ends at the peg, 1.36 m away.':'Reach the 1.36 m peg and keep at least 34 light units for reading.')+'</p><label>'+(i?'Stone position':'Ice thickness')+'<input id="fieldSlider" min="0" max="100" type="range" value="'+data.v+'"></label><div id="measure"></div><button id="checkField">Test with '+site.name.split(' ·')[0]+'</button><div id="fieldReply"></div>';
   function change(){
     data.v=+$('fieldSlider').value;const r=k.update();
     $('measure').textContent=(i?'Shadow tip  ':'Light radius  ')+r.edge.toFixed(2)+' m'+(i?'':'   ·   '+r.light+' units')
   }
   change();$('fieldSlider').oninput=change;$('fieldClose').onclick=close;
   $('checkField').onclick=()=>{
     const r=k.update(),row={...r,value:data.v,idea:data.idea};
     const before=data.tests.at(-1);data.tests.push(row);if(data.tests.length>36)data.tests.shift();
     if(r.ok&&!data.won){state.rep++;chime(720);data.won=true;found(i?'solveig':'lars')}
     patrol.event('test',{site:site.id,...row});save();
     $('fieldReply').textContent=(before?'Last time '+before.edge+' m. ':'')+(r.ok?i?'Solveig — Right on the peg! The mountain casts a shadow across town like my stone. Go see what Lars did with ice.':'Lars — I can read every name! Try that soft glow for Liv’s portrait by the café.':i?r.edge<1.36?'It stops short. Which way did the tip move?':'We passed the peg. Try a smaller change.':r.light<34?'Now the light reaches me, but I can’t read the names.':'The page is bright up close. How can we spread light farther?');
   }
 }
 function camera(dt){
   travel(dt);
   kids.forEach(k=>k.actor.rotation.y=Math.atan2(C.position.x-k.actor.position.x,C.position.z-k.actor.position.z));
   if(modal==='field'&&trial){
     const g=trial.g.position;C.position.set(g.x+.52,g.y+2.35,g.z+2.84);C.lookAt(g.x+.52,g.y+.28,g.z+.89)
   }
 }
 function action(){
   if(near?.type!=='valley')return false;
   const s=near.place,k=kids.find(k=>k.site===s);
   if(k)meet(k);
   else if(s===base||s===top)board(s);
   else if(s.id==='home')say('A note on Ingrid’s window','Ingrid, I left the candle burning. Lars has taken his cloudy ice across the east bridge. Solveig took her stone up the southern ridge. Which one will leave a shadow?  — Gran');
   else if(s.id==='power'){found('power');say('Vemork power hall','Water falls hundreds of metres from the plateau to the turbines here. In 1911 this was the biggest power station in the world, and the town grew around it. The steep valley that makes the waterfall also keeps the winter sun off the square.')}
   else if(s.id==='lookout'){found('lookout');say('Lookout','Turn around. The square sits deep in the valley. The sun is low in winter, and the ridge to the south stands in its way. Up here, behind you, the mirror ledge is in sunlight.')}
   else if(s.id==='ridge'){found('ridge');say('South ridge','Look across the rooftops. From up here the mirror ledge catches daylight while the square stays in shade. Solveig has a way to make a mountain small enough to move.')}
   return true
 }
 function guide(){
   sync();mapButton.hidden=!!modal;
   if(modal)return;
   for(const s of sites)if(here(s)&&!journal.visits.includes(s.id))journal.visits.push(s.id);
   const s=destination();
   if(s&&!state.patrol.run){
     if(!plan.length||!auto&&elapsed-lastRoute>1.4){plan=routeTo(s);lastRoute=elapsed}
     while(!auto&&plan.length&&hypot(x-plan[0][0],z-plan[0][1])<1.35)plan.shift();
     const [a,b]=plan[0]||[s.u,s.v],d=dist(s);
     if(here(s)){
       if(s.id==='ridge')yaw=pi;
       if(s.id==='mirrors'){yaw=0;pitch=.28}
       notify('Arrived · '+s.name);reset();save()
     }else{
       target={x:a,z:b,d:hypot(x-a,z-b),h:1.5};
       $('quest').querySelector('small').textContent=(auto?'Walking':'Route')+' · '+range(d)+' · '+Math.round(d)+' m';
       $('goal').textContent=s.name
     }
   }
   const p=[entry('lars'),entry('solveig'),base,top,entry('home'),entry('ridge'),entry('power'),entry('lookout')].filter(t=>dist(t)<2.65).sort((a,b)=>dist(a)-dist(b))[0];
   if(p&&near?.type!=='contract'&&(!near||dist(p)<near.d||p===base||p===top)){
     near={type:'valley',place:p,action:p===base||p===top?'Ride Krossobanen '+(p===top?'down':'up'):p.id==='home'?'Read Gran’s note':p.id==='ridge'?'Look across the valley':p.id==='power'?'Look over Vemork':p.id==='lookout'?'Look back at the town':'Talk to '+p.name.split(' ·')[0]}
   }
   if(z>29)$('place').textContent='South Ridge';
   else if(dist(base)<3||dist(top)<3)$('place').textContent='Krossobanen';
 }
 function key(e){
   if(ride){e.preventDefault();if(e.code==='Space'&&ride.tap===null)ride.tap=!!ride.sunlit;if(e.code==='Escape')ride.time=9;return true}
   if(modal==='map'){if(['Escape','KeyO'].includes(e.code))close();return true}
   if(modal==='field'){if(e.code==='Escape')close();return true}
   if(!modal&&e.code==='KeyO'){open();return true}
   if(!modal&&auto){auto=false;if(e.code==='Escape')return true}
   return false
 }
 return {guide,key,action,step,camera,radarLayer,reset,open,routeTo,sites,board:()=>board(base),meet:id=>meet(kids[id==='solveig'?1:0]),get journal(){return journal},get riding(){return !!ride}}
})();
