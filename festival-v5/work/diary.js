// Adapted from flow/content/end.json → end.compare (kept local for offline builds).
const topics = [
  ['Sources and reflectors', 'A candle makes light; the roadside reflector needs light shining on it.', 'מקורות אור ומחזירי אור'],
  ['Light travels in straight lines', 'In the pipe test, only rays aimed at the gap reached it.', 'האור מתקדם בקו ישר'],
  ['Transparent, translucent and opaque', 'Compare the clear ice, cloudy ice and stone using the same candle.', 'שקוף, שקוף למחצה ואטום'],
  ['Mirrors reflect light', 'Changing the mirror angle moves the patch of sunlight; tracking keeps it in the square.', 'מראה מחזירה את האור'],
];

export function renderDiary(parent, game, make, button, review) {
  const data=game.diary();
  make('p','This diary stays on this device with your game. Your notes are not scored.',parent);
  make('h3','My first idea',parent);
  const first=make('p',data.first||data.notes[0]||'No first idea recorded yet. You can write an assumption below.',parent);
  if(!data.first&&data.notes.length)first.translate=false;
  if(data.insights?.length){
    make('h3','My evidence-backed insights',parent);
    const list=make('ul','',parent);
    for(const {title,observation} of data.insights){
      const item=make('li','',list);make('strong',title,item);make('p',observation,item);
    }
  }
  if(review){
    make('h3','The solution we built',parent);
    make('p','Three mirrors on the north ridge reflect sunlight onto the square; their motors follow the sun.',parent);
    make('h3','Which discovery shaped your idea most?',parent);
    topics.forEach(([title,example,hebrew])=>{
      const section=make('section','',parent);
      make('h3',title,section);
      if(document.documentElement.lang!=='he'){
        const original=make('small',hebrew,section);original.lang='he';original.dir='rtl';
      }
      make('p',example,section);
    });
  }
  const form=make('form','',parent);
  const label=(id,text)=>{make('label',text,form).htmlFor=id};
  let change,discovery;
  if(review){
    label('diaryChange','My first idea…');change=make('select','',form);change.id='diaryChange';
    for(const value of ['Choose one','Changed','Stayed similar'])make('option',value,change);
    change.selectedIndex=data.reflection?.change||0;change.required=true;change.options[0].value='';
    label('diaryDiscovery','Discovery that helped me');discovery=make('select','',form);discovery.id='diaryDiscovery';
    for(const value of ['Choose one',...topics.map(t=>t[0])])make('option',value,discovery);
    discovery.selectedIndex=data.reflection?.discovery||0;discovery.required=true;discovery.options[0].value='';
  }
  label('diaryEntry',review?'My evidence: what did I see that supports my idea?':'What do I think will happen, and why?');
  const text=make('textarea','',form);text.id='diaryEntry';text.rows=3;text.maxLength=400;text.required=true;
  text.value=review?data.reflection?.text||'':'';
  const submit=button(review?'Save reflection':'Save diary note',form,()=>{});submit.type='submit';
  const status=make('p','',form);status.setAttribute('role','status');
  const list=make('ul','',parent);list.translate=false;
  function entries(){list.replaceChildren();for(const note of game.diary().notes.slice().reverse())make('li',note,list)}
  entries();
  form.onsubmit=e=>{
    e.preventDefault();if(!text.value.trim())return;
    if(review)game.reflect({change:change.selectedIndex,discovery:discovery.selectedIndex,text:text.value.trim()});
    else{game.addNote(text.value.trim());text.value='';entries()}
    status.textContent=review?'Reflection saved.':'Diary note saved.';
  };
}
