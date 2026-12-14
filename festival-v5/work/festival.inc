import tale from './festival.json';
const festival=(()=>{
 const f=state.festival??={idea:'',started:false,mark:null,pipe:0,ice:false,cover:0,seen:[],steps:false,faces:false,reflection:'',motor:litUp,invited:false};
 const {places,covers}=tale;
 const nearPlace=id=>hypot(x-places[id][0],z-places[id][1])<3.05;
 const has=id=>state.kit.bag.includes(id);
 const log=(kind,data={})=>{patrol.event('festival.'+kind,data);save()};
 const banner=document.createElement('button');banner.id='storyVoice';$('hud').append(banner);
 let until=0,voice='',clock=0,context='',intro=0;
 function speak(who,line,seconds=8){voice=who+'   ·   '+line;until=clock+seconds}
 function page(who,line){
   if(modal)close();keys={};speed=0;drag=false;modal='festival';
   panel.hidden=false;panel.className='conversation';
   panel.innerHTML='<small>RJUKAN　 /　 WINTER FESTIVAL</small><h2></h2><p></p>';
   panel.querySelector('h2').textContent=who;panel.querySelector('p').textContent=line;panel.scrollTop=0;
 }
 function reply(label,fn){
   const b=document.createElement('button');b.className='reply';b.textContent=label;b.onclick=fn;panel.append(b)
 }
 function write(placeholder,saveText){
   const field=document.createElement('input');field.type='text';field.maxLength=200;field.placeholder=placeholder;
   field.style.cssText='box-sizing:border-box;width:100%;padding:12px;background:#091b2c;color:white;border:1px solid #b39b70;border-radius:6px;font:16px Segoe UI';
   panel.append(field);field.onkeydown=e=>{if(e.code==='Enter'&&field.value.trim())saveText(field.value.trim());if(e.code!=='Escape')e.stopPropagation()};
   reply('Keep my words in Ingrid’s journal',()=>field.value.trim()?saveText(field.value.trim()):field.focus())
 }
 function follow(id){
   f.mark=id;state.kit.guide=null;state.winter.mark=false;state.patrol.track=null;
   if(id==='return')state.patrol.track='return';
   close();log('follow',{id})
 }
 function remember(){
   page('Thor, the mountain troll',tale.introduction);
   const keep=(value,where,line)=>{
     f.idea=value;f.started=true;log('idea',{value,afterSun:litUp});follow(where);speak('Thor',line,12)
   };
   for(const [a,b,c] of tale.ideas)reply(a,()=>keep(a,c,b));
   write('I have another idea…',t=>keep(t,null,'I’ll remember that. Let’s see what happens.'));
   reply('Let me look around first.',close)
 }
 function recap(){
   page('Ingrid’s festival journal',(f.idea?'My idea was “'+f.idea+'” ':'')+'Three mirrors on the north ridge brought sunlight to the square. Their motors follow the sun. What changed your mind, or made you more sure?');
   const finish=text=>{f.reflection=text;log('reflection',{text});gather()};
   write('What I noticed…',finish);
   if(f.pipe>=2)reply('The light came through the split. It needed a straight path.',()=>finish('The split showed me the path of the light.'));
   if(f.seen.includes(0))reply('The stone cast a shadow, just like the mountain.',()=>finish('The stone helped me see why the valley was shaded.'));
   if(state.patrol.sites.return.pair)reply('The sign went dark without the beam. Mirrors need a source too.',()=>finish('I tried the reflector with the beam off.'));
   reply('The patch moved. The mirrors have to follow the sun.',()=>finish('The mirrors have to follow the sun.'));
   reply('I want to sit in the sun a little longer.',close)
 }
 function gather(){
   const together=f.steps&&f.faces;
   page('Astrid',together?'Look down, Ingrid. Six boots, three shadows. And look at those little lanterns. When the sun slips behind the ridge tonight, I’ll still be able to find my way home.':'There’s our patch of sunlight. Liv got her picture! But the ridge will take the sun again. Will you help Lars and Solveig light the steps and the portrait bench for tonight?');
   if(!together)reply('Let’s get the lanterns ready.',()=>follow(f.ice?'table':'pipe'));
   reply('How did Rjukan get its sun back?',()=>history());
   reply('Stay in the square',close)
 }
 function history(){
   page('Liv’s photograph','1913. Someone here proposed putting a mirror on the mountain. In 1928 the Krossobanen cable car took people up to the light. In 2013 three tracking mirrors finally sent sunlight down to the square. Imagine waiting a hundred winters for this picture.');
   if(f.reflection){let p=document.createElement('p');p.textContent='Ingrid — '+f.reflection;panel.append(p)}
   reply('Back to the festival',menu);reply('Put the photograph away',close)
 }
 function menu(){
   if(!f.idea&&!litUp&&!f.started)return remember();
   page('Thor, the mountain troll',f.reflection?'I remember what you told me. “'+f.reflection+'”':f.idea?'You said “'+f.idea+'” What shall we try next?':'Look at the snow on my ridge, then at the square. How can we bring daylight down here without electric lamps?');
   if(!f.idea&&!litUp)reply('I have an idea.',remember);
   if(done)reply(f.reflection?'See everyone in the square':'What happened to my first idea?',f.reflection?gather:recap);
   if(!f.ice)reply('I heard something crack by the grocer’s.',()=>follow('pipe'));
   if(!f.steps||!f.faces)reply('Where are Lars and Solveig making lanterns?',()=>follow('table'));
   if(!state.patrol.sites.return.done)reply('That sign by the bakery shines without a wire.',()=>follow('return'));
   if(!done)reply(litUp?'Come down to the square.':'I want to try something on the ridge.',()=>follow(litUp?'square':'ridge'));
   if(litUp||state.winter.phase==='shown')reply('Show me the old photograph.',history);
   reply('I’ll find my own way.',()=>follow(null))
 }
 function local(i,show,options,greeting){
   const [hello,ask,answer]=tale.locals[i];
   const q=state.patrol.sites;
   let line=hello;
   if(i===0&&q.return.pair)line='I watched you blink those headlights. The arrow vanished! So what will people see when they walk here tonight?';
   if(i===1&&q.split.pair)line='You sent a narrow beam round a corner with that little mirror. Could we do the same thing with the sunlight up there?';
   if(i===2&&q.cover.pair)line='That frosted cover made the letters run together. I’d love that soft light on faces. Could you try it with Lars’s ice?';
   if(f.ice&&!f.steps&&!i)line='You’ve got ice on your sleeves! The children left their lantern shells by the café. I need to see each step when I carry out the coffee.';
   if(f.faces&&i===2)line='I can see every freckle and nobody’s squinting. Lars wants a copy for his mum.';
   if(litUp)line=['Quick, Ingrid. Come stand in the light before the coffee gets cold.','My grandfather took the cable car up for a little winter sun. I just walked into the square.','Hold still. Your shadow’s in the frame this time.'][i];
   if(done&&f.steps&&f.faces)line=['I counted the cups twice. Everybody came.','First the sun on the snow, then the lanterns when it goes. You thought of both.','One picture in daylight, one by candlelight. Which shall I send to Lars?'][i];
   const dest=i===0?(f.ice?'table':'pipe'):i===1?(litUp?'square':'ridge'):'table';
   options.unshift([ask,()=>show(answer,[[i===1?'Show me the way.':'I’ll go and look.',()=>follow(dest)]])]);
   if(!f.idea&&!litUp)options.unshift(['Thor asked how we could bring daylight down here.',remember]);
   if(done)options.unshift(['What do you remember about today?',()=>f.reflection?gather():recap()]);
   return greeting?line:null
 }
 function maker(id){
   let g=new T.Group();S.add(g);let [u,v]=places[id];g.position.set(u,0,v);return g
 }
 const pipe=maker('pipe'),table=maker('table');
 const iceMat=new T.MeshPhongMaterial({color:0x99d5f7,transparent:true,opacity:.64,shininess:110});
 const amberMat=basic(0xffd080),snowMat=lit(0xe1ecf8);
 const cylinder=new T.CylinderGeometry(.5,.5,1,24);
 for(const a of [-1,1]){
   flat(pipe,steel,a*.49,.77,0,.34,.92,.34,cylinder).rotation.z=pi/2;
   flat(pipe,dark,a*.86,.77,0,.42,.08,.42,cylinder).rotation.z=pi/2;
   flat(pipe,steel,a*.84,.38,0,.14,.76,.14);
   flat(pipe,snowMat,a*.5,.94,0,.91,.07,.24);
 }
 const leak=new T.Group();pipe.add(leak);
 for(let i=0;i<9;i++)flat(leak,iceMat,(i%3-1)*.23,.12+.08*Math.sin(i),.23+.18*Math.floor(i/3),.29,.32,.28).rotation.z=i;
 const split=flat(pipe,amberMat,0,.77,0,.06,.29,.29,cylinder);split.rotation.z=pi/2;
 const end=flat(pipe,amberMat,.962,.77,0,.29,.03,.29,cylinder);end.rotation.z=pi/2;
 const collar=flat(pipe,paint,0,.77,0,.44,.32,.44,cylinder);collar.rotation.z=pi/2;
 block(...places.pipe.slice(0,2),1.85,.42,.99);
 const wood=lit(0x774935);
 flat(table,wood,0,.79,0,2.35,.13,.87);
 for(let a of [-1,1])flat(table,wood,a*.9,.39,0,.18,.77,.69);
 block(...places.table.slice(0,2),2.35,.87,.86);
 function lantern(parent,u,v,w){
   let g=new T.Group();parent.add(g);g.position.set(u,v,w);
   flat(g,dark,0,.045,0,.51,.09,.51,cylinder);
   const shell=flat(g,iceMat,0,.29,0,.46,.47,.46,cylinder);
   const flame=flat(g,amberMat,0,.26,0,.095,.26,.095,sphere);
   const aura=new T.Sprite(new T.SpriteMaterial({map:glow,color:0xffb85e,depthWrite:false,blending:T.AdditiveBlending}));
   aura.position.y=.28;g.add(aura);
   const poolMat=pool.clone(),spot=flat(g,poolMat,0,.02,0,2,2,1,plane);spot.rotation.x=-pi/2;
   const frost=basic(0xffd596),rock=lit(0x5c6471);
   return (m,on)=>{
     shell.material=m===0?rock:m===1&&on?frost:iceMat;
     flame.visible=on&&m===2;
     aura.visible=spot.visible=on&&m!==0;
     aura.scale.setScalar((m===1?1.05:1.5)+.06*sin(clock*7));
     poolMat.opacity=m===1?.45:.86
   }
 }
 const lamps=covers.map((_,i)=>lantern(table,(i-1)*.73,.86,0));
 const footlights=[[-5.6,2],[-5.6,3.6],[5.55,1.9],[5.55,3.4]].map(([a,b])=>lantern(S,a,.02,b));
 const stain=flat(pipe,pool.clone(),0,.03,.76,1.4,2,1,plane);stain.rotation.x=-pi/2;
 const patches=mirrors.map(()=>{let m=flat(S,pool.clone(),0,.046,5,6,6,1,plane);m.rotation.x=-pi/2;return m});
 function pipeAction(){
   if(f.ice){page('The grocer','The water’s running again. The ice you saved should be enough for two lanterns. Take it over to the café.');reply('Find the lantern bench',()=>follow('table'));reply('Leave',close);return}
   if(!has('torch')){page('Thor','That crack came from the grocer’s water pipe. The water froze and expanded. Which joint split? The brass torch is on your workbench.');reply('Find the torch',()=>follow('torch'));reply('I’ll come back.',close);return}
   if(!state.kit.torch){speak('Thor','H to light your torch. Point it into the pipe with C.');return}
   if(f.pipe<2){
     f.pipe++;log('pipe',{setting:f.pipe,end:f.pipe===1?81:63,side:f.pipe===1?0:18});
     speak('Thor',f.pipe===1?'A thin beam. Far end 81, side 0. The crack’s still there. What if you spread the beam?   C':'Far end 63, split 18! Some rays reached the gap. Can you hold that joint for the plumber?   C',10);
     return
   }
   if(!has('clamp')){page('The plumber','That stripe of light showed me where to fit the sleeve. My clamp’s on the chest by the bridge. Bring it over and you can keep the ice.');reply('I’ll get it.',()=>follow('clamp'));reply('Leave',close);return}
   f.ice=true;f.mark='table';chime(620);log('ice');speak('The plumber','Water’s running. Here, take the ice. Lars and Solveig are waiting by the café.',10)
 }
 function tableAction(){
   const c=covers[f.cover];
   page(c.maker,c.line+'   ·   '+c.reading+' light units on the path.');
   if(!f.ice)reply('Where can we get ice for the other lanterns?',()=>follow('pipe'));
   for(const [key,label,m] of [['steps','bakery steps',2],['faces','portrait bench',1]]){
     if(f[key])continue;
     reply('Try '+c.name.toLowerCase()+' at the '+label,()=>{
       log('tryShell',{place:key,cover:f.cover,reading:c.reading});
       if(f.cover!==m){close();speak(key==='steps'?'Astrid':'Liv',!f.cover?'Look behind the stone. The path’s in shadow, just like this valley.':key==='steps'?'I still can’t see the last step. Try a shell that lets more light through.':'The flame’s making Lars squint. Can you soften it?',10);return}
       if(!f.ice){follow('pipe');speak('Lars','That one works! We need more ice. Try the burst pipe by the grocer’s.');return}
       f[key]=true;state.rep++;chime(750);close();f.mark=f.steps&&f.faces?(litUp?'square':'ridge'):'table';log('place',{key});
       speak(key==='steps'?'Astrid':'Liv',key==='steps'?'Now I can see every step. I’ll bring the coffee.':'That’s it. Soft light right across his cheeks. Thank you.');
       if(done&&f.steps&&f.faces){f.mark=null;gather()}
     })
   }
   reply('Move the candle to the next shell   ·   Z',()=>{close();cycle()});
   if(f.steps&&f.faces)reply('Why is it still dark at noon?',()=>{follow(litUp?'square':'ridge');speak('Thor','Remember the shadow behind Solveig’s stone? Look up. We live behind a much bigger stone.',12)});
   reply('Step away',close)
 }
 function cycle(){
   f.cover=(f.cover+1)%3;const c=covers[f.cover];
   if(!f.seen.includes(f.cover))f.seen.push(f.cover);
   log('candle',{cover:f.cover,reading:c.reading});speak(c.maker,c.line,6)
 }
 function mirror(i){
   const ok=levels[i]===correct[i],where=ok?'the square':tale.landing[i][levels[i]<correct[i]?0:1];
   log('tilt',{mirror:names[i],level:levels[i],where});speak('Thor',names[i]+' beam on '+where+'. '+(ok?'I can see my shadow!':levels[i]<correct[i]?'Try lifting it.':'Aim a little lower.'),5)
 }
 function motor(){
   page('Eirik','There! All three patches met. Now watch the snow. The sun keeps moving. If we leave these panels still, where will the light be when Liv gets here?');
   reply('Leave them still and watch.',()=>{close();f.drift=1;log('hold');speak('Thor','Watch the patch drift off the circle. C at the mirrors to try the motors.',9)});
   reply('Let the motors follow the sun.',track)
 }
 function track(){
   f.drift=0;f.motor=true;litUp=true;f.mark='square';rays.visible=sunshine.visible=true;warm.intensity=78;sun.color.set(0xffd8a1);ring.material.color.set(0xffd389);log('track');close();chime(880);
   say('Liv   ·   From the square','Ingrid, I can see the stitching on Lars’s hat! The patch is staying on the circle. Come down. I want you in this picture too.','ride')
 }
 function location(){
   if(driving)return '';
   if(nearPlace('pipe'))return 'pipe';
   if(nearPlace('table'))return 'table';
   if(!litUp&&levels.every((a,i)=>a===correct[i])&&z< -60)return 'motor';
   return ''
 }
 function act(){const at=location();if(at==='pipe')pipeAction();else if(at==='table')tableAction();else if(at==='motor')motor();else menu()}
 function key(e){
   if(modal==='festival'){
     if(['Escape','KeyI'].includes(e.code))close();
     else if(['KeyE','ArrowUp','ArrowDown'].includes(e.code)){
       e.preventDefault();const bs=[...panel.querySelectorAll('button')],idx=bs.indexOf(document.activeElement);
       if(e.code==='KeyE')bs[max(idx,0)]?.click();else bs[(idx+(e.code==='ArrowUp'?-1:1)+bs.length)%bs.length]?.focus()
     }return true
   }
   if(modal)return false;
   if(e.code==='KeyI')menu();
   else if(e.code==='KeyC')act();
   else if(e.code==='KeyZ'&&location()==='table')cycle();
   else return false;
   return true
 }
 function frame(dt){
   if(!modal)clock+=dt;
   if(!intro&&!modal&&!driving&&clock>.4){intro=1;if(!f.started&&!litUp)speak('Thor',tale.opening,17)}
   const at=location();
   if(at!==context){
     context=at;
     if(at==='pipe'&&!f.ice){chime(121);speak('Grocer','My water’s stopped. It froze last night. Can you find the split?',6)}
     if(at==='table'){if(!f.seen.includes(f.cover))f.seen.push(f.cover);speak('Lars','One candle, three shells. Can you light the steps and give Liv a soft glow for her portraits?',7)}
   }
   if(f.mark==='torch'&&has('torch')||f.mark==='clamp'&&has('clamp'))f.mark='pipe';
   if(f.mark==='return'&&state.patrol.sites.return.done)f.mark=null;
   if(!modal&&f.mark&&!job()&&!state.kit.guide&&!state.winter.mark&&!state.patrol.track&&!state.patrol.run&&state.tank&&!state.fuelRoute){
     let [u,v,name]=places[f.mark];
     if(f.mark==='ridge'){
       let missing=levels.findIndex((n,i)=>n!==correct[i]);if(missing>=0)u=(missing-1)*6;
       else {u=x;v=-67;name='C   Follow the sun'}
     }
     target={x:u,z:v,h:1.65,d:hypot(x-u,z-v)};
     $('quest').querySelector('small').textContent='Winter festival';
     $('goal').textContent=name;
   }
   const cue=at==='pipe'?(f.ice?'C   Grocer':!has('torch')?'C   Examine the pipe':!state.kit.torch?'H   Light torch':f.pipe===0?'C   Shine into pipe':f.pipe===1?'C   Spread the beam':'C   Help the plumber'):at==='table'?'Z   Move candle    /    C   '+covers[f.cover].name+'   ·   '+covers[f.cover].reading:at==='motor'?'C   Tracking motors':'I   Talk to Thor';
   const speaking=clock<until;
   banner.hidden=!!modal||driving||(!speaking&&!at&&clock>18);
   banner.textContent=(speaking?voice+'     ':'')+cue;banner.onclick=at?act:menu;
   split.visible=stain.visible=!f.ice&&f.pipe===2&&state.kit.torch&&at==='pipe';
   end.visible=!f.ice&&f.pipe>0&&state.kit.torch&&at==='pipe';collar.visible=f.ice;leak.visible=!f.ice;
   lamps.forEach((l,i)=>l(i,i===f.cover));footlights.forEach((l,i)=>l(i<2?2:1,i<2?f.steps:f.faces));
   const all=levels.every((n,i)=>n===correct[i]);
   if(f.drift&&!modal)f.drift=min(9,f.drift+dt*1.6);
   rays.visible=litUp||levels.some((n,i)=>n===correct[i]);
   patches.forEach((m,i)=>{
     const hit=levels[i]===correct[i];m.visible=!litUp&&hit;
     const dx=f.drift||0;
     m.position.x=dx+(i-1)*.81;
     const b=rays.children[i];b.visible=hit;
     if(!litUp||b.userData.shift){
       let a=new T.Vector3((i-1)*6,20.65,-67),v=new T.Vector3(litUp?0:m.position.x,.1,5);
       b.position.lerpVectors(a,v,.5);b.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),a.sub(v).normalize());b.userData.shift=!litUp
     }
   });
   if(!litUp&&all&&f.drift>6&&!f.warned){f.warned=true;speak('Liv','The light’s slipping away from my boots. Can you make the mirrors follow the sun?',12)}
 }
 function join(i,dt,l){
   if(!litUp||i===1&&!done)return false;
   const [u,v]=[[-2.65,4.65],[2.8,4],[1.6,2.1]][i];
   const d=hypot(u-l[0],v-l[1]);
   if(d>.02){const s=min(1,dt*1.28/d);l[0]+=(u-l[0])*s;l[1]+=(v-l[1])*s}
   return true
 }
 function finish(){f.mark=null;log('sunlight');recap()}
 return {key,frame,join,mirror,motor,local,menu,finish}
})();
