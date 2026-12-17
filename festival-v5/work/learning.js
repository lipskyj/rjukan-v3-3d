import plan from './challenge.json';
import { renderDiary } from './diary.js';
import { briefingCopy, briefingLanguage } from './briefing.js';

export const lessons = {
  source: {film:'c3-mirror.mp4', title:'Sources and reflectors', explain:'A candle makes light. A mirror sends light back, but it cannot make light of its own.', try:'Switch off the generator by the bakery, or cover the lamp while testing a candle at the café. What stays lit? Then explain it to Thor.'},
  straight: {film:'c1-straight-line.mp4', title:'Light travels in straight lines', explain:'Light travels in a straight line. The mountains are in the way, even though the sun is still shining above them.', try:'Take the torch to the grocer’s pipe, or slide an object out of the beam at the café light stand. Then explain why daylight doesn’t reach the square.'},
  material: {film:'c2-transparent-opaque.mp4', title:'Clear, cloudy and solid materials', explain:'Clear materials let most light through, cloudy materials let some through, and opaque materials block it.', try:'Compare lantern shells or predict what a glass jar does at the light stand. Then use what you saw to explain the mountain’s shadow.'},
};
const result = event => ({
  'collect':'You collected an object. Take it to the café light stand to find out what it does.',
  'deliver':'Your object reached the square. It’s available at the café light stand.',
  'stand.predict':event?.right?'Your prediction matched the result. Explain why it worked.':'Your prediction didn’t match. Compare it with the reading and try another idea.',
  'stand.test':`The screen measured ${event?.screen} out of 100 in the last test. Compare it with what you predicted.`,
  'challenge.idea':event?.id&&lessons[event.id]?`You explained ${lessons[event.id].title.toLowerCase()} to Thor.`:'You explained an idea to Thor.',
  'challenge.miss':'Thor revealed the answer. Gather new evidence to show what you understand.',
  'festival.tilt':'You tilted a mirror. Look where the patch lands; a gold light means it’s aligned.',
  'challenge.won':'The tracking mirrors sent sunlight down to the square. You won!',
})[event?.action];

export function learningGuide(game) {
  const dock=document.getElementById('demoLaunch');
  const dialog=document.createElement('dialog');
  dialog.id='learningGuide';dialog.setAttribute('aria-labelledby','guideTitle');
  const style=document.createElement('style');
  style.textContent=`
    #demoLaunch{display:flex;gap:7px;flex-wrap:wrap;justify-content:flex-end;max-width:92vw}
    #demoLaunch #guideOpen,#demoLaunch .guideDock{width:auto;height:auto;padding:4px 10px;border-radius:999px;background:#ffdfa3;color:#16283b;border:none;font:700 12px Segoe UI,sans-serif}
    #learningGuide{position:fixed;inset:0;margin:auto;height:fit-content;width:min(640px,calc(100dvw - 28px));max-height:90dvh;overflow:auto;scrollbar-width:thin;scrollbar-color:#6a8193 #13283a;border:1px solid #a5bfd05c;border-radius:18px;background:#13283a;color:#eff6fc;padding:20px 24px;box-shadow:0 12px 50px #0007;font:15px/1.5 Segoe UI,sans-serif;user-select:text}
    #demoLaunch button[hidden]{display:none}
    #learningGuide form{display:grid;gap:7px;margin-top:14px} #learningGuide form button{justify-self:start}
    #learningGuide textarea,#learningGuide select{width:100%;padding:8px;background:#0b1925;color:#eff6fc;border:1px solid #a5bfd0;border-radius:6px;font:inherit;box-sizing:border-box}
    #learningGuide::backdrop{background:#071625b8} #learningGuide header{position:static;justify-content:space-between;align-items:start}
    #learningGuide h2{margin:0;font:28px Georgia} #learningGuide h3{margin:8px 0 4px;font-size:16px}
    #learningGuide p{margin:6px 0 12px} #learningGuide small{font:700 11px Segoe UI;letter-spacing:1.1px}
    #learningGuide nav{display:flex;gap:6px;flex-wrap:wrap;margin:14px 0}
    #learningGuide button,#learningGuide a{display:inline-block;width:auto;height:auto;padding:6px 11px;border-radius:999px;background:#243e53;border:1px solid #a5bfd05c;color:#f6f8f9;font:600 13px/1.4 Segoe UI,sans-serif;text-decoration:none;white-space:normal;text-align:left}
    #learningGuide [aria-current=page],#learningGuide .guidePrimary{background:#ffdfa3;color:#16283b}
    #learningGuide video{display:block;background:#0b1925;width:100%;max-height:38dvh;border-radius:10px}
    #learningGuide .guideMediaNote{color:#c9dce8;font-size:12px} #learningGuide .guideStatus{color:#ffdfa3;font-size:13px}
    #learningGuide .guideActions{display:flex;gap:7px;flex-wrap:wrap} #learningGuide :focus-visible{outline:2px solid #ffdfa3;outline-offset:3px}
    #learningGuide .guideRules{margin:0 0 12px;padding:0;list-style:none;display:grid;gap:7px}
    #learningGuide .guideRules li{position:relative;padding-inline-start:20px;color:#dbe9f4}
    #learningGuide .guideRules li::before{content:'✱';position:absolute;inset-inline-start:0;color:#ffdfa3}
  `;
  document.head.append(style);
  document.body.append(dialog);
  const make=(tag,text,parent)=>{const el=document.createElement(tag);el.textContent=text;parent.append(el);return el};
  const button=(text,parent,action)=>{const b=make('button',text,parent);b.type='button';b.onclick=action;return b};
  let opener;
  function show(tab,topic){game.pause();opener=document.activeElement;render(tab,topic);dialog.showModal()}
  const open=button('Start here · Guide',dock,()=>show('intro'));open.id='guideOpen';dock.prepend(open);
  const diary=button('Diary',dock,()=>show(game.progress().won?'review':'diary'));diary.className='guideDock';
  const lesson=button('Lesson nearby',dock,()=>show('lesson',nearby));lesson.className='guideDock';lesson.hidden=true;
  const review=button('What we learned',dock,()=>show('review'));review.className='guideDock';review.hidden=true;
  let nearby;
  dialog.update=(site,won)=>{
    nearby={generator:'source',pipe:'straight',table:'material'}[site];
    lesson.hidden=!nearby;review.hidden=!won;
  };
  dialog.addEventListener('close',()=>{dialog.querySelector('video')?.pause();opener?.focus()});
  function render(tab,selected) {
    dialog.querySelector('video')?.pause();dialog.replaceChildren();
    const header=make('header','',dialog),label=make('div','',header);
    make('small','RJUKAN · THE WINTER SUN',label);
    const titles={intro:'Bring sunlight back',play:'Explore and experiment',lesson:'Traditional lessons',diary:'My festival diary',review:'What we learned'};
    make('h2',titles[tab],label).id='guideTitle';
    button('Close',header,()=>dialog.close());
    const nav=make('nav','',dialog);nav.setAttribute('aria-label','Guide sections');
    const progress=game.progress();
    // A lesson film opens after the student has run a test that shows the
    // idea — the same qualifying evidence that marks it ready for Thor
    // (challenge st.ready) — never because they happen to stand next to the
    // equipment. The prologue film in the introduction stays open from the
    // start, and a lesson already opened stays open for the rest of the game.
    const tested=id=>!!(progress.ideas[id]&&(progress.ideas[id].ready||progress.ideas[id].insight));
    const unlocked=Object.keys(lessons).filter(id=>progress.won||progress.lessons[id]||tested(id));
    const tabs=[['intro','Introduction'],['play','What can I do?'],['diary','Diary']];
    if(unlocked.length)tabs.push(['lesson','Traditional lessons']);
    if(progress.won)tabs.push(['review','What we learned']);
    for(const [key,text] of tabs){
      const b=button(text,nav,()=>{render(key);dialog.querySelector('[aria-current=page]').focus()});
      if(tab===key)b.setAttribute('aria-current','page');
    }
    make('p',`${progress.count} of 3 ideas explained${progress.won?' · Square lit!':' · The game clock is paused here.'}`,dialog).className='guideStatus';
    const actions=()=>{const row=make('div','',dialog);row.className='guideActions';return row};
    const mark=(place,row)=>button('Mark this on my map',row,()=>{game.guide(place);dialog.close()}).className='guidePrimary';
    if(tab==='intro'){
      // The opening states the problem and the goal, not the solution: the
      // mirrors and their controls stay to be discovered on the ridge.
      make('p','It’s winter in Rjukan. The mountain blocks direct sunlight from reaching the square. Learn three ideas about light from what you test in the valley, then see if you can bring daylight down here.',dialog);
      // The same goal and rules the player met in the opening briefing, so the
      // guide and the briefing can never tell two different stories.
      const brief=briefingCopy[briefingLanguage()];
      make('h3',brief.steps[1].title,dialog);
      make('p',brief.steps[1].lead,dialog);
      const rules=make('ul','',dialog);rules.className='guideRules';
      for(const line of brief.steps[1].rules)make('li',line,rules);
      film('prologue.mp4','The town in shadow');
      const row=actions();button('Learn by exploring',row,()=>{render('play');dialog.querySelector('[aria-current=page]').focus()}).className='guidePrimary';
      // The opening can be replayed at any time: the story, the goal and the
      // rules stay one click away after the first visit.
      button('Play the opening briefing',row,()=>{dialog.close();game.story()});
      make('p','Test things by the bakery generator, the grocer’s pipe or the café bench. After a test, its lesson film opens here, so you can compare the film with what you saw.',dialog);
      const demo=make('a','Watch a winning demo',row);demo.href=game.demoUrl;
    } else if(tab==='play'){
      const activity=progress.events.slice().reverse().map(result).find(Boolean);
      make('h3','What you just did',dialog);
      make('p',activity||'You’re exploring the valley. Look for a gold marker or use Hint when you want a suggestion.',dialog);
      const idea=plan.ideas.find(i=>!progress.ideas[i.id].insight);
      make('h3',progress.won?'You won!':'What you can do next',dialog);
      if(progress.won)make('p','Visit the square to see the sunlight, or review what you learned with Thor (I).',dialog);
      else if(idea){
        make('p',progress.ideas[idea.id].ready?`You’re ready to explain ${idea.title.toLowerCase()} to Thor. Press I and choose “I can explain idea”.`:lessons[idea.id].try,dialog);
        mark(idea.place,actions());
      } else {
        // The mirror controls appear only after the ideas are explained and
        // the ridge is open; until then the next step is the keeper's check.
        make('p',progress.weak?`Try another example of ${lessons[progress.weak.id].title.toLowerCase()} before using the motors. ${plan.finale.showMore.replace('{idea}',progress.weak.title.toLowerCase())}`:progress.unlocked?'Go to the three mirrors on the north ridge. Press E by each mirror to aim it. When all three are gold, talk to Eirik and start the motors.':'All three ideas are explained. Take your diary to Eirik at the trail: he checks what you saw before the ridge opens.',dialog);
        mark(progress.weak?'table':progress.unlocked?plan.finale.place:'keeper',actions());
      }
      make('p','WASD: walk · drag: look · E: interact · I: talk to Thor · Steps: review the three ideas',dialog);
    } else if(tab==='diary'||tab==='review'){
      renderDiary(dialog,game,make,button,tab==='review');
    } else {
      make('p','Use the film to compare with what you see in the valley. Watching does not count as a scored answer.',dialog);
      const topics=actions();
      const details=make('section','',dialog);
      function topic(id){
        details.querySelector('video')?.pause();details.replaceChildren();
        [...topics.children].forEach(b=>b.removeAttribute('aria-current'));topics.querySelector(`[data-topic="${id}"]`).setAttribute('aria-current','page');
        const lesson=lessons[id],idea=plan.ideas.find(i=>i.id===id);
        make('h3',lesson.title,details);
        if(!unlocked.includes(id)){
          // Before the qualifying test the lesson stays shut: it asks for
          // the experiment instead of explaining its result, so the film
          // never answers the question the student has not tested yet.
          make('p','This lesson opens after you test it yourself. '+lesson.try,details);
          mark(idea.place,details);
          return
        }
        make('p',lesson.explain,details);film(lesson.film,lesson.title,details);
        make('p','Try it in the game: '+lesson.try,details);
        mark(idea.place,details);
        game.rememberLesson(id);
      }
      for(const id of unlocked)button(lessons[id].title,topics,()=>topic(id)).dataset.topic=id;
      // The lesson you are standing next to is offered as a closed card
      // until its test has been run, so it can be found without being told.
      if(nearby&&!unlocked.includes(nearby))button(lessons[nearby].title,topics,()=>topic(nearby)).dataset.topic=nearby;
      if(unlocked.length)topic(unlocked.includes(selected)?selected:unlocked[0]);
      else if(nearby)topic(nearby);
    }
  }
  function film(file,title,parent=dialog) {
    const video=make('video','',parent);video.controls=true;video.preload='metadata';video.playsInline=true;
    video.setAttribute('aria-label',title);video.src='films/'+file;
    const hint=make('p','Original film in Hebrew; the English explanation is above.',parent);hint.className='guideMediaNote';
    video.addEventListener('error',()=>{video.hidden=true;hint.textContent='This film isn’t available here. You can still use the English explanation above.'},{once:true});
  }
  return dialog;
}
