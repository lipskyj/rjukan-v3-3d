import plan from './challenge.json';
// ---- Spoken dialogue (browser text-to-speech). Every line also stays on screen as text. ----
const voices={Thor:[.55,.9],Astrid:[1.15,1],Eirik:[.8,.95],Liv:[1.3,1.05],Lars:[1.7,1.1],Solveig:[1.8,1.08],Ingrid:[1.2,1]};
function hushVoice(){try{speechSynthesis.cancel()}catch(e){}}
function talk(who,line){
  if(muted||state.voiceOff||!('speechSynthesis' in window)||!line)return;
  try{
    speechSynthesis.cancel();
    const u=new SpeechSynthesisUtterance(String(line).replace(/[·↺✓—]/g,', ').replace(/\s[A-Z]\s{2,}/g,' '));
    const name=Object.keys(voices).find(n=>String(who).includes(n)),[pitch,rate]=voices[name]||[1,1];
    const list=speechSynthesis.getVoices().filter(v=>/^en/i.test(v.lang));
    if(list.length)u.voice=list[(name?Object.keys(voices).indexOf(name):0)%list.length];
    u.lang='en-GB';u.pitch=pitch;u.rate=rate;u.volume=.95;speechSynthesis.speak(u)
  }catch(e){}
}
// ---- Background music: a slow generated winter theme, no audio files. ----
const music=(()=>{
  let on=false,timer=0,bar=0,bus=null;
  const chords=[[146.83,220,293.66,349.23],[116.54,174.61,233.08,293.66],[174.61,220,261.63,349.23],[130.81,196,261.63,329.63]];
  const bells=[587.33,698.46,880,1046.5,1174.66];
  function note(freq,start,length,level,type='triangle'){
    const o=audio.createOscillator(),g=audio.createGain();o.type=type;o.frequency.value=freq;
    g.gain.setValueAtTime(0.0001,start);g.gain.linearRampToValueAtTime(level,start+Math.min(1.2,length*.3));
    g.gain.exponentialRampToValueAtTime(0.0001,start+length);o.connect(g);g.connect(bus);o.start(start);o.stop(start+length+.1)
  }
  function play(){
    if(!on||!audio)return;
    const t=audio.currentTime+.05,hurry=challenge.hurry(),length=hurry?3.2:5.2,chord=chords[bar++%4];
    chord.forEach((f,i)=>{note(f,t,length*1.15,.05);note(f*1.003,t,length*1.15,.03,'sine')});
    for(let i=0;i<(hurry?4:2);i++)note(bells[(bar*3+i*2)%5],t+length*(i+.5)/(hurry?4:2.4),1.6,.035,'sine');
    if(hurry)for(let i=0;i<4;i++)note(73.42,t+i*length/4,.25,.09,'sine');
    timer=setTimeout(play,length*1000)
  }
  return {
    start(){if(on||!audio)return;on=true;bus=audio.createGain();bus.gain.value=state.musicOff?0:.9;const f=audio.createBiquadFilter();f.frequency.value=1800;bus.connect(f);f.connect(volume);play()},
    fanfare(){if(!on||muted)return;const t=audio.currentTime;[261.63,329.63,392,523.25,659.25].forEach((f,i)=>note(f,t+i*.16,2.4,.08))}
  }
})();
// The first key or click turns sound on, unless the player already chose with M.
function wake(){removeEventListener('keydown',wake,true);removeEventListener('pointerdown',wake,true);if(muted&&!state.soundChosen){sound()}}
addEventListener('keydown',wake,true);addEventListener('pointerdown',wake,true);

// ---- The challenge: one visible goal, a countdown to dusk, time for useful actions, help when stuck. ----
const challenge=(()=>{
  const c=state.challenge??={left:plan.minutes*60,started:false,ideas:{},paid:{},arrived:{},hints:0,extensions:0,bonus:0,misses:0,won:null,idle:0,level:0};
  plan.ideas.forEach(i=>c.ideas[i.id]??={ready:false,passed:false,tries:0});
  if(litUp&&c.won==null)c.won=c.left;
  const places=tale.places,start=[x,z];
  const passed=()=>plan.ideas.filter(i=>c.ideas[i.id].passed).length;
  const next=()=>plan.ideas.find(i=>!c.ideas[i.id].passed)||plan.finale;
  const clock=s=>Math.floor(max(0,s)/60)+':'+String(Math.floor(max(0,s)%60)).padStart(2,'0');
  // HUD: the lighthouse bar
  const bar=document.createElement('div');bar.id='lighthouse';
  bar.innerHTML='<button id="lhGoal" title="What should I do next?"><b></b><small></small></button><span id="lhIdeas"></span><span id="lhClock" title="Time until dusk"></span><span id="lhGain" hidden></span><button id="lhHint">Hint</button>';
  $('hud').append(bar);
  const voiceButton=document.createElement('button');voiceButton.id='lhVoice';voiceButton.title='Spoken dialogue on or off';$('hud').append(voiceButton);
  const dusk=document.createElement('div');dusk.id='dusk';$('hud').prepend(dusk);
  bar.querySelector('b').textContent='☀  '+plan.lighthouse;
  const badges=[...plan.ideas,plan.finale].map((idea,n)=>{
    const b=document.createElement('button');b.className='lhIdea';b.onclick=()=>card(idea);$('lhIdeas').append(b);return b
  });
  $('lhGoal').onclick=()=>card(next());$('lhHint').onclick=()=>hint(false);
  $('lhVoice').onclick=()=>{state.voiceOff=!state.voiceOff;if(state.voiceOff)hushVoice();save()};
  let gainUntil=0,since=0;
  function pay(key,seconds,label){
    if(c.paid[key])return;c.paid[key]=1;c.idle=0;
    if(c.won!=null)return;
    c.left+=seconds;c.bonus+=seconds;
    const g=$('lhGain');g.textContent='+'+clock(seconds)+'  ·  '+label;g.hidden=false;gainUntil=since+3.5;
    if(!muted)chime(990)
  }
  function on(row){
    if(row.action==='challenge.hint'||row.action==='challenge.dusk')return;
    if(!c.started)c.started=true;
    for(const r of plan.rewards)if(r.action===row.action)pay(r.action+':'+(r.per?r.per.split('+').map(k=>row[k]).join('/'):''),r.seconds,r.label);
    for(const idea of plan.ideas){
      const st=c.ideas[idea.id];
      if(!st.ready&&idea.evidence.some(m=>Object.entries(m).every(([k,v])=>row[k]===v))){
        st.ready=true;c.level=0;setTimeout(()=>{if(!st.passed&&!modal)festival.note('Thor',idea.ready,14)},1200)
      }
    }
  }
  challengeHook=on;
  function ask(idea){
    const st=c.ideas[idea.id];
    festival.page('Thor, the mountain troll',idea.ask);
    idea.options.forEach((o,n)=>festival.reply(o,()=>{
      if(n===idea.right){
        st.passed=true;chime(880);festival.guide(next().place);patrol.event('challenge.idea',{id:idea.id,tries:st.tries});save();
        festival.page('Thor, the mountain troll',idea.why);
        const p=document.createElement('p');p.className='rule';p.textContent='Idea '+(plan.ideas.indexOf(idea)+1)+' of 3  ·  '+idea.rule;panel.append(p);
        const n2=next();
        festival.reply(n2===plan.finale?'Now the mirrors!':'What’s the next idea?',()=>{festival.follow(n2.place);festival.note('Thor',n2.hints[0],14)})
      }else{
        st.tries++;c.misses++;patrol.event('challenge.miss',{id:idea.id,choice:n});save();
        festival.page('Thor, the mountain troll',idea.back);
        festival.reply('Let me try again.',()=>ask(idea));festival.reply('I’ll go and look again.',()=>festival.follow(idea.place))
      }
    }))
  }
  function card(idea){
    if(modal&&modal!=='festival')return;
    if(idea===plan.finale){
      festival.page(plan.lighthouse,c.won!=null?'The mirrors follow the sun and the square is lit.':passed()<3?plan.plan+' You know '+passed()+' of 3 ideas.':'You know all 3 ideas. '+plan.finale.hints[0]);
      if(c.won==null)festival.reply(passed()<3?'Show me the next idea.':'Show me the way to the mirrors.',()=>festival.follow(next().place))
    }else{
      const st=c.ideas[idea.id],n=plan.ideas.indexOf(idea)+1;
      if(st.passed){festival.page('Idea '+n+'  ·  '+idea.title,idea.rule)}
      else if(st.ready)return ask(idea);
      else{festival.page('Idea '+n+'  ·  '+idea.title,'You haven’t found this one yet. '+idea.hints[0]);festival.reply('Show me the way.',()=>festival.follow(idea.place))}
    }
    festival.reply('Back to the valley',festival.close)
  }
  function hint(auto){
    if(c.won!=null||modal)return;
    const n=next(),st=n.id&&c.ideas[n.id],level=min(c.level,2);
    const line=st&&st.ready?n.ready:n.hints[level];
    if(!(st&&st.ready))c.level=min(2,c.level+1);
    c.hints++;c.idle=0;festival.guide(n.place);
    patrol.event('challenge.hint',{for:n.id||'mirrors',level,auto});festival.note('Thor',line,16);save()
  }
  function frame(dt){
    since+=dt;
    if(!c.started&&hypot(x-start[0],z-start[1])>1.5)c.started=true;
    const running=c.started&&c.won==null&&!modal&&!valley.riding;
    if(running){
      c.left-=dt;c.idle+=dt;
      const n=next(),[u,v]=places[n.place];
      if(!c.arrived[n.place]&&hypot(x-u,z-(n.place==='ridge'?-64:v))<4){c.arrived[n.place]=1;patrol.event('challenge.arrive',{place:n.place})}
      if(c.left<=0){
        c.left=plan.extensionSeconds;c.extensions++;c.level=max(c.level,1);patrol.event('challenge.dusk',{extensions:c.extensions});
        hint(true);festival.note('Thor',plan.dusk+'   '+(next().hints[min(2,c.level-1)]),18)
      }else if(c.idle>plan.idleHelpSeconds)hint(true)
    }
    if(litUp&&c.won==null)win();
    bar.hidden=dusk.hidden=!!modal&&modal!=='festival'||document.body.classList.contains('clearview');
    $('lhClock').textContent=c.won!=null?'✓ Lit':'◔ '+clock(c.left);
    $('lhClock').className=c.won!=null?'won':c.left<plan.warnSeconds?'warn':'';
    bar.querySelector('small').textContent=c.won!=null?'The square is lit. Well done!':passed()<3?'Next: idea '+(passed()+1)+' of 3  ·  '+next().title:'Next: '+plan.finale.title;
    badges.forEach((b,n)=>{
      const idea=plan.ideas[n],st=idea&&c.ideas[idea.id];
      const state=idea?st.passed?'passed':st.ready?'ready':'todo':c.won!=null?'passed':passed()===3?'ready':'locked';
      const text=idea?(st.passed?'✓ ':'')+(n+1)+'  '+idea.short:(c.won!=null?'✓ ':'')+'◆  Mirrors';
      if(b.dataset.s!==state+text){b.dataset.s=state+text;b.className='lhIdea '+state;b.textContent=text;b.title=idea?idea.title:plan.finale.title}
    });
    if(since>gainUntil)$('lhGain').hidden=true;
    $('lhHint').hidden=c.won!=null;
    $('lhVoice').textContent=state.voiceOff?'Voice off':'Voice on';$('lhVoice').hidden=!!modal;
    dusk.style.opacity=c.won!=null?0:max(0,min(.42,(150-c.left)/150*.42))
  }
  function win(){
    if(c.won!=null)return;c.won=c.left;patrol.event('challenge.won',{left:Math.round(c.left),bonus:c.bonus,hints:c.hints,extensions:c.extensions,misses:c.misses});
    music.fanfare();festival.note('Thor',plan.finale.won.replace('{time}',clock(c.left)),14);save()
  }
  return {
    frame,win,ask,hint,card,
    open:()=>passed()===3,
    pending:()=>plan.ideas.some(i=>c.ideas[i.id].ready&&!c.ideas[i.id].passed),
    hurry:()=>c.started&&c.won==null&&c.left<plan.warnSeconds,
    locked(){
      festival.page('Eirik',plan.finale.locked+'   You know '+passed()+' of 3.');
      festival.reply('What am I missing?',()=>{const n=next();festival.follow(n.place);festival.note('Thor',c.ideas[n.id].ready?n.ready:n.hints[0],14)});
      festival.reply('Stay by the mirrors',festival.close)
    },
    offer(){
      for(const idea of plan.ideas){const st=c.ideas[idea.id];if(st.ready&&!st.passed)festival.reply('I can explain idea '+(plan.ideas.indexOf(idea)+1)+': '+idea.title.toLowerCase()+'.',()=>ask(idea))}
      if(c.won==null)festival.reply('What should I do next?',()=>{festival.close();hint(false)})
    },
    get data(){return c}
  }
})();
