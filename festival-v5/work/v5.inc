// ======================= Version 5 =======================
// Evidence-centered design: evidence.json holds the competency model and the scoring rules.
// Every logged action passes through here and may move one mastery estimate.
import model from './evidence.json';
const mastery=(()=>{
  const m=state.mastery??={score:{},levels:{},log:[],count:{},wrong:{},seen:{}};
  for(const c of model.competencies){m.score[c.id]??=0;m.levels[c.id]??={}}
  const band=id=>[...model.bands].reverse().find(b=>m.score[id]>=b.min).label;
  const ideas=model.competencies.filter(c=>c.id!=='inquiry').map(c=>c.id);
  const average=()=>ideas.reduce((a,id)=>a+m.score[id],0)/ideas.length;
  function on(row){
    for(const r of model.rules){
      if(!Object.entries(r.when).every(([k,v])=>row[k]===v))continue;
      const id=r.idea[0]==='$'?row[r.idea.slice(1)]:r.idea;
      if(!(id in m.score))continue;
      const key=r.label+'|'+id+'|'+(r.per?r.per.split('+').map(k=>row[k]).join('/'):'');
      const n=m.count[key]=(m.count[key]||0)+1;
      if(n>(r.max||1))continue;
      m.score[id]=max(0,min(100,m.score[id]+r.points));
      if(r.level)m.levels[id][r.level]=true;
      m.log.push({idea:id,label:r.label,points:r.points,at:row.activeSeconds,seq:row.seq});
      if(m.log.length>150)m.log.shift()
    }
    // Derived evidence: a better guess after a worse one, and how the mirror tries went.
    if(/predict$/.test(row.action)&&row.idea&&row.right!=null){
      if(row.right&&m.wrong[row.idea]&&!m.seen['up'+row.idea]){m.seen['up'+row.idea]=1;patrol.event('evidence.improved',{idea:row.idea})}
      if(!row.right)m.wrong[row.idea]=1
    }
    if(row.action==='festival.tilt'&&!m.seen.mirrors&&levels.every((a,i)=>a===correct[i])){
      m.seen.mirrors=1;const misses=(state.festival.miss||[]).reduce((a,b)=>a+b,0);
      patrol.event('evidence.mirrors',{grade:misses<=3?'converged':'wandered',misses})
    }
  }
  evidenceHook=on;
  function report(name){
    return {version:2,product:'Rjukan Festival v5',session:state.team?'team':'student',student:name||'',pair:state.pack?.pair||null,saved:new Date().toISOString(),
      competencies:model.competencies.map(c=>({id:c.id,name:c.name,score:m.score[c.id],band:band(c.id),levels:Object.fromEntries(Object.keys(c.levels).map(k=>[k,!!m.levels[c.id][k]])),levelNames:c.levels,evidence:m.log.filter(e=>e.idea===c.id)})),
      challenge:state.challenge,findings:state.valley?.found||{},tested:state.pack?.tested||{},objectNames:Object.fromEntries(worldData.objects.map(o=>[o.id,o.name])),reflection:state.festival.reflection||'',firstIdea:state.festival.idea||'',
      activeSeconds:Math.round(state.patrol.seconds),events:state.patrol.events}
  }
  function download(name){
    const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(report(name),null,1)],{type:'application/json'}));
    a.download='Rjukan-evidence'+(name?'-'+name.replace(/[^\w֐-׿-]+/g,'_'):'')+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000);
    patrol.event('evidence.export',{})
  }
  const clock=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
  function view(){
    festival.page('What you have shown','Each idea grows when you guess, test and explain. This page is also for your teacher.');
    for(const c of model.competencies){
      const box=document.createElement('div');box.className='evidence';
      const head=document.createElement('h3');head.textContent=c.name;const chip=document.createElement('span');chip.className='band b'+model.bands.findIndex(b=>b.label===band(c.id));chip.textContent=band(c.id)+'  ·  '+Math.round(m.score[c.id]);head.append(chip);box.append(head);
      const lv=document.createElement('p');lv.textContent=Object.entries(c.levels).map(([k,t])=>(m.levels[c.id][k]?'✓ ':'○ ')+t).join('     ');box.append(lv);
      const rows=m.log.filter(e=>e.idea===c.id).slice(-6);
      if(rows.length){const ul=document.createElement('ul');for(const e of rows){const li=document.createElement('li');li.textContent=(e.points>0?'+':'')+e.points+'   '+e.label+'   ·   '+clock(e.at);ul.append(li)}box.append(ul)}
      panel.append(box)
    }
    const field=document.createElement('input');field.type='text';field.maxLength=40;field.placeholder='Name or initials for the file (optional)';field.className='evidenceName';
    field.onkeydown=e=>{if(e.code!=='Escape')e.stopPropagation()};panel.append(field);
    festival.reply('Save my evidence file for the teacher',()=>{download(field.value.trim());festival.note('Thor','Saved to your downloads. Give the file to your teacher.',8)});
    festival.reply('Back to the valley',festival.close)
  }
  return {
    view,report,band,average,score:id=>m.score[id]??0,
    shown:id=>m.score[id]>=model.unlock||!!m.levels[id].transferred,
    factor:()=>model.timeFactor.find(t=>average()<t.below).times,
    get data(){return m}
  }
})();

// The world of light: world.json gives every found object one light tag, and one rule table
// decides what light does when it meets that tag. Nothing here is scripted per object.
import worldData from './light.json';
const world=(()=>{
  const w=state.pack??={held:[],square:[],sent:[],where:{},tested:{},guess:{},stand:[],aside:false,covered:false,finds:{},seed:1+Math.floor(Math.random()*1e9),pair:null,told:false};
  const objs=worldData.objects,by=id=>objs.find(o=>o.id===id),rule=o=>({...worldData.rules[o.tag],...(o.rule||{})});
  const has=id=>w.square.includes(id),status=id=>w.held.includes(id)?'held':has(id)?'square':w.sent.some(s=>s.id===id)?'sent':'world';
  const spot=o=>w.where[o.id]||o.pos,square=tale.places.square,bench=tale.places.table;
  const short=o=>o.name.replace(/^.*’s /,'').toLowerCase(),the=o=>/’s /.test(o.name)?o.name:'the '+o.name.toLowerCase();
  for(const o of objs)tale.places['obj:'+o.id]=[...o.pos,'Find '+o.name];
  const ice=(c,op)=>new T.MeshPhongMaterial({color:c,transparent:true,opacity:op,shininess:90});
  function shape(o){
    const g=new T.Group(),c=o.color||0xcccccc;
    if(o.shape==='candle'){flat(g,lit(0xffecbe),0,.11,0,.09,.22,.09,pole);flat(g,basic(0xffb040),0,.26,0,.05,.09,.05,sphere)}
    else if(o.shape==='pot')flat(g,lit(0x687180,{map:scans[0]}),0,.15,0,.3,.3,.3,pole);
    else if(o.shape==='ice')flat(g,ice(c,.82),0,.15,0,.3,.3,.3,pole);
    else if(o.shape==='jar'){flat(g,ice(0xcfeeff,.3),0,.16,0,.22,.32,.22,pole);flat(g,lit(0xb08a4a),0,.34,0,.24,.04,.24,pole)}
    else if(o.shape==='disc'){flat(g,new T.MeshPhongMaterial({color:c,shininess:160}),0,.19,0,.28,.03,.28,pole).rotation.z=pi/2;flat(g,lit(0x333a44),0,.03,0,.05,.06,.05,pole)}
    else if(o.shape==='sheet')flat(g,ice(0xfff6e0,.86),0,.17,0,.015,.32,.3);
    else if(o.shape==='board')flat(g,lit(0x7a5a3a),0,.18,0,.04,.36,.3);
    else if(o.shape==='tile')flat(g,new T.MeshPhongMaterial({color:0xdfe9f2,shininess:220,specular:0xffffff}),0,.17,0,.02,.32,.3);
    else if(o.shape==='lamp'){flat(g,lit(0x39424d),0,.1,0,.2,.18,.2,pole);flat(g,basic(0xfff0b0),.1,.1,0,.06,.12,.12,sphere)}
    return g
  }
  // Things lying around the valley
  for(const o of objs){
    const g=new T.Group();S.add(g);o.g=g;
    const m=shape(o);m.scale.setScalar(1.5);m.position.y=.34;g.add(m);o.model=m;
    prop('crate',g,0,0,0,[.6,.34,.44]);
    o.spark=new T.Sprite(new T.SpriteMaterial({map:glow,depthWrite:false,blending:T.AdditiveBlending,opacity:o.rare?.9:.6}));o.spark.scale.setScalar(o.rare?1.5:1);o.spark.position.y=.62;g.add(o.spark);
    o.inHand=shape(o);C.add(o.inHand);o.inHand.position.set(-.3,-.36,-.6);o.inHand.scale.setScalar(.62);o.inHand.visible=false
  }
  // The light stand beside the lantern bench
  const [su,sv]=worldData.standAt,stand=new T.Group();S.add(stand);stand.position.set(su,0,sv);
  prop('crate',stand,0,0,0,[1.5,.7,.62]);block(su,sv,1.5,.62);
  const flame=flat(stand,basic(0xffc35a),-.6,.86,0,.07,.16,.07,sphere),flameGlow=new T.Sprite(new T.SpriteMaterial({map:glow,depthWrite:false,blending:T.AdditiveBlending}));flameGlow.position.set(-.6,.88,0);flameGlow.scale.setScalar(.7);stand.add(flameGlow);
  flat(stand,lit(0xffecbe),-.6,.75,0,.08,.1,.08,pole);
  const hood=flat(stand,lit(0x2a323c),-.6,.84,0,.2,.3,.2,pole);
  flat(stand,lit(0xf3f1ea),.64,.98,0,.04,.56,.56);
  const patchMat=basic(0xffb85a,{transparent:true,opacity:0}),lightPatch=flat(stand,patchMat,.615,.98,0,.44,.44,1,new T.CircleGeometry(.5,28));lightPatch.rotation.y=-pi/2;
  const bounce=new T.Sprite(new T.SpriteMaterial({map:glow,color:0xffd9a0,depthWrite:false,blending:T.AdditiveBlending}));stand.add(bounce);
  const own=new T.Sprite(new T.SpriteMaterial({map:glow,color:0xfff0c0,depthWrite:false,blending:T.AdditiveBlending}));stand.add(own);
  const onStand=Object.fromEntries(objs.map(o=>{const m=shape(o);m.visible=false;stand.add(m);return [o.id,m]}));
  const sign=texture(256,64,ctx=>{ctx.fillStyle='#202829';ctx.fillRect(0,0,256,64);ctx.fillStyle='#ffe4ae';ctx.textAlign='center';ctx.font='bold 30px Georgia';ctx.fillText('LIGHT TEST',128,42)});
  flat(stand,basic(0xffffff,{map:sign}),0,.5,.315,.62,.16,1,plane);
  const lampOn=()=>!w.covered&&(has('candle')||has('lamp')||state.kit.torch);
  function reading(){
    const line=w.aside?[]:w.stand.map(by);let beam=lampOn()?100:0,back=0,self=0;
    line.forEach((o,n)=>{const r=rule(o);if(n===0)back=Math.round(beam*r.back/100);self=max(self,r.own);beam=beam*r.through/100+r.own});
    return {screen:Math.round(min(100,beam)),back,own:self}
  }
  // Carrying
  let grip=null;
  const cue=document.createElement('div');cue.id='packCue';cue.hidden=true;$('hud').append(cue);
  const chip=document.createElement('button');chip.id='packHud';chip.hidden=true;$('hud').append(chip);chip.onclick=()=>pack();
  function take(o){
    w.held.push(o.id);delete w.where[o.id];chime(700);
    patrol.event('collect',{item:o.id,rare:!!o.rare,far:Math.round(hypot(o.pos[0]-square[0],o.pos[1]-square[1]))});
    challenge.pay('collect:'+o.id,o.seconds,(o.rare?'Rare find':'Useful find')+'  ·  '+o.name);
    if(state.festival.mark==='obj:'+o.id)festival.guide(need().length&&need()[0]?'obj:'+need()[0].id:'table');
    if(!w.told){w.told=true;festival.note('Thor',worldData.firstPickup,14)}else notify(o.name+'  ·  in your hands  '+w.held.length+' of '+worldData.slots);
    save()
  }
  function drop(id){w.held=w.held.filter(i=>i!==id);w.where[id]=[x+.5*sin(yaw+1),z-.5*cos(yaw+1)];patrol.event('putDown',{item:id})}
  function pick(o){
    if(w.held.length<worldData.slots)return take(o);
    festival.page('Your hands are full','You can carry '+worldData.slots+' things. What will you put down to take '+the(o)+'?');
    for(const id of w.held)festival.reply('Put down '+the(by(id)),()=>{drop(id);festival.close();take(o)});
    festival.reply('Leave '+the(o)+' here',festival.close)
  }
  function deliver(id,how){
    w.held=w.held.filter(i=>i!==id);w.sent=w.sent.filter(s=>s.id!==id);if(!has(id))w.square.push(id);
    patrol.event('deliver',{item:id,how});chime(760)
  }
  function pack(){
    if(modal&&modal!=='festival')return;
    festival.page('What you carry',w.held.length?w.held.map(id=>by(id).name).join('  ·  ')+'   ('+w.held.length+' of '+worldData.slots+')':'Your hands are free. Look for things that shine, glow or cast a shadow.');
    const far=hypot(x-square[0],z-square[1])>22;
    for(const id of w.held){
      if(far)festival.reply('Send '+the(by(id))+' to the square by sled  ·  about a minute',()=>{w.held=w.held.filter(i=>i!==id);w.sent.push({id,at:state.patrol.seconds+worldData.sledSeconds});patrol.event('send',{item:id});festival.close();notify(by(id).name+'  ·  on its way to the square');save()});
      festival.reply('Put down '+the(by(id))+' here',()=>{drop(id);festival.close();save()})
    }
    if(w.sent.length){const p=document.createElement('p');p.textContent='On the sled: '+w.sent.map(s=>by(s.id).name).join('  ·  ');panel.append(p)}
    if(w.square.length){const p=document.createElement('p');p.textContent='In the square: '+w.square.map(id=>by(id).name).join('  ·  ');panel.append(p)}
    festival.reply('Close',festival.close)
  }
  const need=()=>objs.filter(o=>o.bench&&!has(o.id));
  // The stand: guess first, then the rule table answers.
  function menu(msg){
    if(!(has('candle')||has('lamp')||state.kit.torch)){
      festival.page('Light test stand','The stand needs a light before it can test anything. '+by('candle').where+' A lit torch works too.');
      festival.reply('Show me the way to the candle',()=>festival.follow('obj:candle'));festival.reply('Step away',festival.close);return
    }
    const r=reading(),line=w.stand.map(by);
    festival.page('Light test stand',(msg?msg+'     ':'')+(line.length?'In the beam: '+line.map(o=>o.name).join(', then ')+(w.aside?' (slid aside)':'')+'.   Lamp '+(w.covered?'covered':'on')+'.   Screen '+r.screen+'   ·   Sent back '+r.back+(r.own?'   ·   Own light '+r.own:''):'Put something you found into the beam. Guess first, then see what the light does.'));
    const rest=w.square.filter(id=>!w.stand.includes(id)).map(by).sort((p,q)=>(w.tested[p.id]||0)-(w.tested[q.id]||0));
    if(line.length)festival.reply(w.aside?'Slide it back into the line':'Slide it out of the line',aside);
    if(line.length)festival.reply(w.covered?'Uncover the lamp':'Cover the lamp',cover);
    for(const o of rest.filter(o=>!w.tested[o.id]))festival.reply('Test '+the(o),()=>choose(o,false));
    if(line.length===1&&!w.aside&&rest.length)festival.reply('Add a second thing behind '+the(line[0]),()=>{festival.page('Light test stand','What goes behind '+the(line[0])+'?');for(const o of rest)festival.reply(o.name,()=>choose(o,true));festival.reply('Back',()=>menu())});
    for(const o of rest.filter(o=>w.tested[o.id]))festival.reply('Test '+the(o)+' again',()=>choose(o,false));
    if(line.length)festival.reply('Clear the stand',()=>{w.stand=[];w.aside=false;w.covered=false;save();menu()});
    const out=objs.filter(o=>status(o.id)==='world').sort((a,b)=>a.seconds-b.seconds)[0];
    if(out)festival.reply('Where can I find more things to test?',()=>{festival.follow('obj:'+out.id);festival.note('Thor',out.where+(out.seconds>=50?' It is a long walk. Mind the daylight.':''),12)});
    festival.reply('Go to the lantern bench',()=>{festival.close();festival.bench()});
    festival.reply('Step away',festival.close)
  }
  const mark=(guess,right)=>'   You guessed: “'+guess+'”'+(right?'  ✓':'  ↺');
  function choose(o,add){
    if(w.guess[o.id]!=null)return place(o,add,'');
    festival.page('Light test stand','Before it goes in the beam: what will '+the(o)+' do with the light?');
    for(const tag of worldData.outcomes)festival.reply(worldData.rules[tag].outcome,()=>{
      w.guess[o.id]=tag;const right=tag===o.tag;
      patrol.event('stand.predict',{object:o.id,kind:'tag',idea:rule(o).idea,choice:tag,right});
      place(o,add,mark(worldData.rules[tag].outcome,right))
    });
    festival.reply('I’ll guess later.',()=>menu())
  }
  function place(o,add,note){
    const first=add?w.stand[0]:null;w.stand=add?[first,o.id]:[o.id];w.aside=false;w.tested[o.id]=1;
    const r=reading();patrol.event('stand.test',{object:o.id,idea:rule(o).idea,tag:o.tag,screen:r.screen,back:r.back,own:r.own,behind:first});
    if(add)patrol.event('stand.combine',{pair:first+'+'+o.id,screen:r.screen});
    save();
    menu((add?'Two things in the line. What gets past the first must also pass the second.':rule(o).says)+note)
  }
  function aside(){
    const o=by(w.stand[0]),q=worldData.asidePrediction,flip=n=>{
      w.aside=!w.aside;patrol.event('stand.aside',{on:w.aside,object:o.id});save();
      menu(q.result[w.aside?0:1]+(n==null?'':mark(q.options[n],n===q.right)))
    };
    if(w.aside||w.guess.aside!=null)return flip();
    festival.page('Light test stand',q.ask.replace('{name}',short(o)));
    q.options.forEach((t,n)=>festival.reply(t,()=>{w.guess.aside=n;patrol.event('stand.predict',{object:'aside',kind:'aside',idea:'straight',choice:n,right:n===q.right});flip(n)}));
    festival.reply('I’ll guess later.',()=>menu())
  }
  function cover(){
    const q=worldData.coverPrediction,o=w.stand.map(by).find(o=>['source','reflective'].includes(o.tag)),flip=(n,right)=>{
      w.covered=!w.covered;patrol.event('stand.cover',{on:w.covered,object:o?.id||null});save();
      menu(w.covered?q.result[o?o.tag:'other']+(n==null?'':mark(q.options[n],right)):'The lamp is shining again.')
    };
    if(w.covered||!o||w.guess['cover:'+o.id]!=null)return flip();
    festival.page('Light test stand',q.ask.replace('{name}',short(o)));
    q.options.forEach((t,n)=>festival.reply(t,()=>{const right=(n===0)===(o.tag==='source');w.guess['cover:'+o.id]=n;patrol.event('stand.predict',{object:o.id,kind:'cover',idea:'source',choice:n,right});flip(n,right)}));
    festival.reply('I’ll guess later.',()=>menu())
  }
  // Surprise finds: which ones exist, and what each is worth, is drawn once per save.
  let seed=w.seed;const rnd=()=>{seed=(seed*1664525+1013904223)%4294967296;return seed/4294967296};
  const pool5=[...worldData.finds];for(let i=pool5.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[pool5[i],pool5[j]]=[pool5[j],pool5[i]]}
  const finds=pool5.slice(0,worldData.findsActive).map(f=>{
    const seconds=worldData.findSeconds[Math.floor(rnd()*worldData.findSeconds.length)];
    const s=new T.Sprite(new T.SpriteMaterial({map:glow,color:0xfff2c0,depthWrite:false,blending:T.AdditiveBlending,opacity:.75}));
    s.position.set(f.pos[0],height(f.pos[1])+.25,f.pos[1]);s.scale.setScalar(.55);S.add(s);return {...f,seconds,s}
  });
  // The town answers the player's progress: stalls open, neighbours come out, the square warms up.
  const level=()=>min(3,challenge.passed())+(litUp?1:0);
  const hearth=new T.PointLight(0xffc27a,0,18);hearth.position.set(0,3.2,6);S.add(hearth);
  const stalls=worldData.stalls.map(s=>{
    const g=new T.Group();S.add(g);g.position.set(s.pos[0],0,s.pos[1]);block(s.pos[0],s.pos[1],1.5,.8);
    flat(g,lit(0x6b4a2e),0,.45,0,1.5,.9,.8);for(const a of [-.7,.7])flat(g,lit(0x4a3423),a,1.2,-.35,.07,2.4,.07);
    const awning=flat(g,lit(s.color),0,2.05,.1,1.7,.06,1.2);awning.rotation.x=.25;
    const shutter=flat(g,lit(0x3a2c22),0,1.35,.38,1.5,.95,.05);
    const lantern=new T.Sprite(new T.SpriteMaterial({map:glow,color:0xffc070,depthWrite:false,blending:T.AdditiveBlending}));lantern.position.set(0,1.75,.45);lantern.scale.setScalar(1.3);g.add(lantern);
    const goods=[-.45,0,.45].map((a,i)=>flat(g,lit([0xd9a441,0xc9553a,0xf1e3c0][i]),a,.98,.1,.22,.16,.22,sphere));
    return {s,shutter,lantern,goods,open:0}
  });
  const folk=worldData.neighbours.map((n,i)=>{
    const g=new T.Group();S.add(g);g.position.set(n.pos[0],0,n.pos[1]);
    flat(g,lit(n.coat),0,.62,0,.42,.95,.34,pole);flat(g,lit(0xf0c9a8),0,1.27,0,.27,.29,.27,sphere);flat(g,lit(i%2?0x2f3b52:0xa33a2a),0,1.43,0,.29,.14,.29,sphere);
    flat(g,lit(0x2b2f3a),-.1,.08,0,.14,.16,.2);flat(g,lit(0x2b2f3a),.1,.08,0,.14,.16,.2);g.visible=false;return {n,g}
  });
  const slope=flat(S,basic(0xffc98a,{transparent:true,opacity:.2,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide}),0,0,0,60,1,1,plane);
  let shown=-1,minute=99,sinceTown=0;
  function town(dt){
    const g=level(),c=challenge.data;sinceTown+=dt;
    if(g!==shown){if(shown>=0&&g>shown&&!muted){chime(523);setTimeout(()=>chime(784),180)}shown=g}
    for(const t of stalls){const want=g>=t.s.opensAt?1:0;t.open+=(want-t.open)*min(1,dt*1.5);t.shutter.position.y=1.35+t.open*.62;t.shutter.scale.y=.95*(1-t.open*.85);t.lantern.material.opacity=.05+.8*t.open;t.goods.forEach(m=>m.visible=t.open>.5)}
    folk.forEach(({n,g:fg},i)=>{fg.visible=g>=n.opensAt;if(fg.visible){fg.position.y=.03*abs(sin(sinceTown*2.2+i));fg.rotation.y=Math.atan2(x-fg.position.x,z-fg.position.z)}});
    hearth.intensity=litUp?0:g*7;
    // The clock is in the world: the band of sunlight on the north slope climbs away, the sky cools, the bell counts the last minutes.
    const left=c.won!=null?999:c.left,late=max(0,min(1,(200-left)/200)),top=-61,edge=-24-36*min(1,max(0,1-left/(plan.minutes*60)));
    slope.visible=c.won==null&&edge>top+1;
    if(slope.visible){const len=(edge-top)*1.077;slope.scale.set(60,len,1);slope.position.set(0,height((edge+top)/2)+.12,(edge+top)/2);slope.rotation.set(-pi/2+Math.atan(.4),0,0)}
    const q=c.won!=null||!c.started?0:min(1,max(0,1-left/(plan.minutes*60)))**1.5;
    if(q>0){S.children[0].intensity*=1-.4*q;sun.intensity*=1-.55*q;const k=bg.material.color;k.r*=1-.55*q;k.g*=1-.45*q;k.b*=1-.22*q}
    const mins=Math.ceil(left/60);
    if(c.started&&c.won==null&&mins<minute&&mins<=3&&!muted)for(let i=0;i<mins;i++)setTimeout(()=>chime(196),i*900);
    minute=mins
  }
  function frame(dt){
    grip=null;
    if(!modal&&!driving){
      let best=1.9;for(const o of objs)if(status(o.id)==='world'){const [u,v]=spot(o),d=hypot(x-u,z-v);if(d<best){best=d;grip=o}}
      for(const f of finds)if(!w.finds[f.id]&&hypot(x-f.pos[0],z-f.pos[1])<1.5){
        w.finds[f.id]=f.seconds;patrol.event('find',{item:f.id,seconds:f.seconds});challenge.pay('find:'+f.id,f.seconds,f.name);notify(f.name+'  ·  '+f.line);chime(1175);save()
      }
      if(w.held.length&&(hypot(x-bench[0],z-bench[1])<3.6||hypot(x-su,z-sv)<2.3)){
        const ids=[...w.held];ids.forEach(id=>deliver(id,'carried'));
        festival.note('Lars','You brought '+ids.map(id=>the(by(id))).join(' and ')+'! '+(need().length?'Still missing: '+need().map(o=>short(o)).join(' and ')+'.':'Now we have everything. Try each shell with the candle.'),10);save()
      }
    }
    for(const s of [...w.sent])if(state.patrol.seconds>=s.at){deliver(s.id,'sled');notify(by(s.id).name+'  ·  arrived in the square');save()}
    for(const o of objs){
      const st=status(o.id);o.g.visible=st==='world';
      if(o.g.visible){const [u,v]=spot(o);o.g.position.set(u,height(v),v);o.model.rotation.y+=dt*.8;o.g.children[1].visible=!w.where[o.id]}
      o.inHand.visible=!modal&&!driving&&!state.kit.hand&&w.held.at(-1)===o.id
    }
    // stand visuals come straight from the reading
    const r=reading(),on=lampOn(),lit2=has('candle')||has('lamp')||state.kit.torch;
    flame.visible=flameGlow.visible=on;hood.visible=w.covered&&lit2;
    patchMat.opacity=r.screen/100*.95;
    w.stand.forEach((id,n)=>{const m=onStand[id];m.position.set(-.22+n*.34,.7,w.aside?.34:0)});
    for(const id in onStand)onStand[id].visible=w.stand.includes(id);
    bounce.visible=r.back>5;bounce.position.set(-.42,.9,w.aside?.34:0);bounce.scale.setScalar(.25+r.back/100*.9);
    own.visible=r.own>0&&!w.aside;own.position.set(-.22,.92,0);own.scale.setScalar(.9+.06*sin(sinceTown*7));
    town(dt);
    cue.hidden=!grip;if(grip)cue.textContent='E   Pick up '+grip.name;
    chip.hidden=!!modal||(!w.held.length&&!w.sent.length&&!w.square.length);
    const text='Hands  '+w.held.length+' of '+worldData.slots+(w.held.length?'  ·  '+w.held.map(id=>short(by(id))).join(', '):'')+(w.sent.length?'  ·  sled '+w.sent.length:'');
    if(chip.textContent!==text)chip.textContent=text
  }
  return {
    frame,pack,menu,need,has,by,level,
    act(){if(!grip||modal)return false;pick(grip);return true},
    atStand:()=>hypot(x-su,z-sv)<hypot(x-bench[0],z-bench[1]),
    close:()=>hypot(x-su,z-sv)<2.3,
    mood:i=>worldData.moods[min(3,level())]?.[i],
    give(id){if(!has(id))w.square.push(id)},
    pairUp(){
      const q=worldData.pair;festival.page('Two players',q.ask);
      const one=name=>{festival.page('Two players',q.ask2);field(n2=>{w.pair={a:name,b:n2,swaps:0};patrol.event('pair',{});save();festival.close();festival.note('Thor','Welcome, '+name+' and '+n2+'. '+name+' walks. '+n2+' guesses first. I’ll tell you when to swap.',12)})};
      const field=fn=>{const f=document.createElement('input');f.type='text';f.maxLength=20;f.placeholder='First name  ·  Enter';f.className='evidenceName';f.onkeydown=e=>{if(e.code==='Enter'&&f.value.trim())fn(f.value.trim());if(e.code!=='Escape')e.stopPropagation()};panel.append(f);f.focus()};
      field(one);festival.reply('Not now',festival.close)
    },
    swapLine(){if(!w.pair)return '';[w.pair.a,w.pair.b]=[w.pair.b,w.pair.a];w.pair.swaps++;return worldData.pair.swap.replace('{a}',w.pair.b).replace('{b}',w.pair.a)},
    get data(){return w},get reading(){return reading()}
  }
})();
