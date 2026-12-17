import { revealAnswer } from './assessment.mjs';

export const pipeLayouts = {
  straight: { label:'Straight pipe', path:'M16 42 H140', stop:140, end:[140,42] },
  offset: { label:'Offset pipe', path:'M16 42 H66 V62 H140', stop:66, end:[140,62] },
  bend: { label:'Right-angle pipe', path:'M16 42 H92 V88', stop:92, end:[92,88] },
};

export function pipeResult(id, wide, card = false) {
  const layout=pipeLayouts[id];
  const blocked=id==='straight'&&card;
  return { endLit:id==='straight'&&!blocked, reach:blocked?80:layout.stop, width:wide?8:3 };
}

export function pipeLab({page,reply,panel,answers,charge,log,close}) {
  const title='Compare three pipes';
  const back=()=>reply('Back to the pipes',menu);
  const menu=()=>{
    page(title,'Use the same torch. Change one thing at a time and watch the far cap.');
    for(const [id,layout] of Object.entries(pipeLayouts))reply(layout.label,()=>open(id));
    reply('Step away',close);
  };
  const options=['Light reaches the far cap.','The far cap stays dark.'];
  function open(id){
    const {label}=pipeLayouts[id];
    if(answers[id]!=null)return showTest(id);
    page(label,'Before you switch on the torch, what will happen at the far cap?');
    options.forEach((option,n)=>reply(option,()=>{
      const right=n===(id==='straight'?0:1);
      answers[id]={choice:n,loss:charge([right])};log('pipePrediction',{id,choice:n,right});showTest(id);
    }));
    back();
  }
  function showTest(id, tested=null){
    const {label,path,end}=pipeLayouts[id],guess=answers[id];
    const answer=id==='straight'?0:1;
    page(label,tested?(tested.endLit?'The far cap lights up.':'The far cap stays dark.'): 'Prediction saved. Switch on a beam and watch where it reaches.');
    const diagram=document.createElement('div');
    diagram.innerHTML=`<svg aria-hidden="true" viewBox="0 0 160 96" style="display:block;width:min(320px,100%);margin:auto;direction:ltr"><path d="${path}" fill="none" stroke="#668199" stroke-width="17" stroke-linejoin="round" stroke-linecap="round"/><path d="${path}" fill="none" stroke="#102335" stroke-width="12" stroke-linejoin="round"/><circle cx="${end[0]}" cy="${end[1]}" r="7" fill="${tested?.endLit?'#ffd878':'#394e62'}"/>${tested?`<path d="M14 42 H${tested.reach}" stroke="#ffd878" stroke-width="${tested.width}"/>`:''}${tested?.card?'<path d="M80 31 V53" stroke="#a99c88" stroke-width="5"/>':''}</svg>`;
    panel.append(diagram);
    if(tested){
      const outcome=document.createElement('p');
      outcome.textContent=revealAnswer(options[guess.choice],options[answer],guess.choice===answer,guess.loss)+' '+(id==='straight'?'Light reaches the cap when the path is clear.':'A wider beam still travels straight. It does not turn with the pipe.');
      panel.append(outcome);
    }
    const run=(wide,card=false)=>{
      const result={...pipeResult(id,wide,card),card,wide};
      log('pipeLayout',{id,wide,card,endLit:result.endLit});
      showTest(id,result);
    };
    reply('Test a narrow beam',()=>run(false,tested?.card));
    reply('Test a wide beam',()=>run(true,tested?.card));
    if(id==='straight'&&tested)reply(tested.card?'Remove the card':'Slide a card into the pipe',()=>run(tested.wide,!tested.card));
    back();
  }
  return menu;
}
