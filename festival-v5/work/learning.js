import plan from './challenge.json';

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
  'challenge.miss':'Thor offered another try. Look at the experiment result or review the lesson first.',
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
    #demoLaunch #guideOpen{width:auto;height:auto;padding:4px 10px;border-radius:999px;background:#ffdfa3;color:#16283b;border:none;font:700 12px Segoe UI,sans-serif}
    #learningGuide{position:fixed;inset:0;margin:auto;height:fit-content;width:min(640px,calc(100dvw - 28px));max-height:90dvh;overflow:auto;scrollbar-width:thin;scrollbar-color:#6a8193 #13283a;border:1px solid #a5bfd05c;border-radius:18px;background:#13283a;color:#eff6fc;padding:20px 24px;box-shadow:0 12px 50px #0007;font:15px/1.5 Segoe UI,sans-serif;user-select:text}
    #learningGuide::backdrop{background:#071625b8} #learningGuide header{position:static;justify-content:space-between;align-items:start}
    #learningGuide h2{margin:0;font:28px Georgia} #learningGuide h3{margin:8px 0 4px;font-size:16px}
    #learningGuide p{margin:6px 0 12px} #learningGuide small{font:700 11px Segoe UI;letter-spacing:1.1px}
    #learningGuide nav{display:flex;gap:6px;flex-wrap:wrap;margin:14px 0}
    #learningGuide button,#learningGuide a{display:inline-block;width:auto;height:auto;padding:6px 11px;border-radius:999px;background:#243e53;border:1px solid #a5bfd05c;color:#f6f8f9;font:600 13px/1.4 Segoe UI,sans-serif;text-decoration:none;white-space:normal;text-align:left}
    #learningGuide [aria-current=page],#learningGuide .guidePrimary{background:#ffdfa3;color:#16283b}
    #learningGuide video{display:block;background:#0b1925;width:100%;max-height:38dvh;border-radius:10px}
    #learningGuide .guideMediaNote{color:#c9dce8;font-size:12px} #learningGuide .guideStatus{color:#ffdfa3;font-size:13px}
    #learningGuide .guideActions{display:flex;gap:7px;flex-wrap:wrap} #learningGuide :focus-visible{outline:2px solid #ffdfa3;outline-offset:3px}
  `;
  document.head.append(style);
  document.body.append(dialog);
  const make=(tag,text,parent)=>{const el=document.createElement(tag);el.textContent=text;parent.append(el);return el};
  const button=(text,parent,action)=>{const b=make('button',text,parent);b.type='button';b.onclick=action;return b};
  const open=button('Start here · Guide',dock,()=>{
    game.pause();render('intro');dialog.showModal();
  });open.id='guideOpen';dock.prepend(open);
  dialog.addEventListener('close',()=>{dialog.querySelector('video')?.pause();open.focus()});
  function render(tab) {
    dialog.querySelector('video')?.pause();dialog.replaceChildren();
    const header=make('header','',dialog),label=make('div','',header);
    make('small','RJUKAN · THE WINTER SUN',label);
    make('h2',tab==='intro'?'Bring sunlight back':tab==='play'?'Explore and experiment':'Traditional lessons',label).id='guideTitle';
    button('Close',header,()=>dialog.close());
    const nav=make('nav','',dialog);nav.setAttribute('aria-label','Guide sections');
    for(const [key,text] of [['intro','Introduction'],['play','What can I do?'],['lesson','Traditional lessons']]){
      const b=button(text,nav,()=>{render(key);dialog.querySelector('[aria-current=page]').focus()});
      if(tab===key)b.setAttribute('aria-current','page');
    }
    const progress=game.progress();
    make('p',`${progress.count} of 3 ideas explained${progress.won?' · Square lit!':' · The game clock is paused here.'}`,dialog).className='guideStatus';
    const actions=()=>{const row=make('div','',dialog);row.className='guideActions';return row};
    const mark=(place,row)=>button('Mark this on my map',row,()=>{game.guide(place);dialog.close()}).className='guidePrimary';
    if(tab==='intro'){
      make('p','It’s winter in Rjukan. The mountain blocks direct sunlight from reaching the square. Learn three ideas about light, then aim the ridge mirrors and switch on their tracking motors to bring sunlight down.',dialog);
      film('prologue.mp4','The town in shadow');
      const row=actions();button('Learn by exploring',row,()=>{render('play');dialog.querySelector('[aria-current=page]').focus()}).className='guidePrimary';
      button('Start with a lesson',row,()=>{render('lesson');dialog.querySelector('[aria-current=page]').focus()});
      const demo=make('a','Watch a winning demo',row);demo.href=game.demoUrl;
    } else if(tab==='play'){
      const activity=progress.events.slice().reverse().map(result).find(Boolean);
      make('h3','What you just did',dialog);
      make('p',activity||'You’re exploring the valley. Look for a gold marker or use Hint when you want a suggestion.',dialog);
      const idea=plan.ideas.find(i=>!progress.ideas[i.id].passed);
      make('h3',progress.won?'You won!':'What you can do next',dialog);
      if(progress.won)make('p','Visit the square to see the sunlight, or review what you learned with Thor (I).',dialog);
      else if(idea){
        make('p',progress.ideas[idea.id].ready?`You’re ready to explain ${idea.title.toLowerCase()} to Thor. Press I and choose “I can explain idea”.`:lessons[idea.id].try,dialog);
        mark(idea.place,actions());
      } else {
        make('p',progress.weak?`Try another example of ${lessons[progress.weak.id].title.toLowerCase()} before using the motors. ${plan.finale.showMore.replace('{idea}',progress.weak.title.toLowerCase())}`:'Go to the three mirrors on the north ridge. Press E by each mirror to aim it. When all three are gold, talk to Eirik and start the motors.',dialog);
        mark(progress.weak?'table':plan.finale.place,actions());
      }
      make('p','WASD: walk · drag: look · E: interact · I: talk to Thor · Steps: review the three ideas',dialog);
    } else {
      make('p','Watch a short explanation first, then use it in the valley. Watching alone doesn’t unlock the mirrors: your predictions and explanations show what you learned.',dialog);
      const topics=actions();
      const details=make('section','',dialog);
      function topic(id){
        details.querySelector('video')?.pause();details.replaceChildren();
        [...topics.children].forEach(b=>b.removeAttribute('aria-current'));topics.querySelector(`[data-topic="${id}"]`).setAttribute('aria-current','page');
        const lesson=lessons[id],idea=plan.ideas.find(i=>i.id===id);
        make('h3',lesson.title,details);make('p',lesson.explain,details);film(lesson.film,lesson.title,details);
        make('p','Try it in the game: '+lesson.try,details);
        mark(idea.place,details);
      }
      for(const [id,lesson] of Object.entries(lessons))button(lesson.title,topics,()=>topic(id)).dataset.topic=id;
      topic(plan.ideas.find(i=>!progress.ideas[i.id].passed)?.id||'source');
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
