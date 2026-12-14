let answerPage=0,lastQuestion=null;
function limitAnswers(page){
 if(!panel.classList.contains('conversation')||panel.classList.contains('directory'))return;
 const question=panel.querySelector('p'),choices=[...panel.querySelectorAll(':scope > button')];
 if(!question||!choices.length)return;
 if(question!==lastQuestion){answerPage=0;lastQuestion=question}
 const pages=Math.ceil(choices.length/4);
 answerPage=Math.max(0,Math.min(pages-1,page??answerPage));
 let nav=panel.querySelector('.answerNav');
 if(!nav){
   nav=document.createElement('nav');nav.className='answerNav';
   nav.innerHTML='<a href="#" aria-label="Previous replies">‹</a><span></span><a href="#" aria-label="Next replies">›</a><a href="#" aria-label="End conversation">Esc　×</a>';
   panel.prepend(nav);
   [...nav.querySelectorAll('a')].forEach((a,i)=>a.onclick=e=>{e.preventDefault();if(i===2)close();else limitAnswers(answerPage+(i?1:-1))})
 }
 nav.querySelector('span').textContent=pages>1?(answerPage+1)+' / '+pages:'';
 const links=nav.querySelectorAll('a');links[0].hidden=links[1].hidden=pages===1;
 links[0].style.opacity=answerPage?1:.3;links[1].style.opacity=answerPage<pages-1?1:.3;
 choices.forEach((b,i)=>{
   b.hidden=Math.floor(i/4)!==answerPage;
   let tag=b.querySelector('kbd');
   if(!tag){tag=document.createElement('kbd');b.prepend(tag)}
   tag.textContent=i%4+1;b.classList.add('reply');
 });
 if(page!==undefined){panel.scrollTop=0;choices[4*answerPage]?.focus({preventScroll:true})}
}
new MutationObserver(()=>limitAnswers()).observe(panel,{childList:true});
function replyKey(e){
 if(!modal||!panel.classList.contains('conversation')||panel.classList.contains('directory')||e.target?.tagName==='INPUT')return false;
 const opts=[...panel.querySelectorAll(':scope > button:not([hidden])')],idx=opts.indexOf(document.activeElement);
 if(!opts.length)return false;
 e.preventDefault();
 if(e.code==='Escape')close();
 else if(e.code==='ArrowLeft'||e.code==='ArrowRight')limitAnswers(answerPage+(e.code==='ArrowLeft'?-1:1));
 else if(e.code==='ArrowUp'||e.code==='ArrowDown')opts[(idx+(e.code==='ArrowUp'?-1:1)+opts.length)%opts.length]?.focus();
 else if(/^(Digit|Numpad)[1-4]$/.test(e.code))opts[+e.code.slice(-1)-1]?.click();
 else if(['Enter','Space','KeyE'].includes(e.code))opts[max(0,idx)].click();
 else if(e.code==='KeyI'&&modal==='festival'||['KeyN','KeyX'].includes(e.code)&&modal==='patrol')close();
 return true
}
function handbookKey(e){
 if(!modal&&(e.code==='Slash'||e.code==='F1'||e.key==='?')){e.preventDefault();equipment.inventory('keys');return true}
 if(modal!=='handbook')return false;
 if(e.code==='Escape'||e.code==='KeyK'&&$('toolGrid')||e.code==='Slash'&&$('keyGrid')){close();keys={};return true}
 if(e.code==='KeyK'||e.code==='Slash'){equipment.inventory(e.code==='Slash'?'keys':'bag');return true}
 if(e.code==='Tab'||e.code==='Enter')return false;
 e.preventDefault();
 const key=e.code.replace(/^Key|^Digit/,'').replace(/(Left|Right)$/,'').replace('Arrow','Arrows');
 panel.querySelectorAll('[data-bind]').forEach(b=>{
   if(b.dataset.bind.split(' ').includes(key)||e.code.startsWith('Arrow')&&b.dataset.bind==='Arrows'){
     b.classList.add('pressed');setTimeout(()=>b.classList.remove('pressed'),550)
   }
 });return true
}
