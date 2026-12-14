const fs=require('fs'),read=f=>fs.readFileSync(f,'utf8')
let s=read('before.js').replace('function say(',read('dialogue.js')+'\nfunction say(')
.replace('function close() {','function close() { document.body.classList.remove("speaking");')
.replace('photos: [],','photos: [],friends:[{},{},{}],trail:0,display:null,')
.replace(/if \(near.type === "person"\) \{[\s\S]*?\n  \}/,'if(near.type==="person")return talkTo(i);')
.replace('switch (e.code) {','if(dialoguesKey(e))return;switch (e.code) {')
.replace('  hudUpdate();',`  let next=trailTarget()
 if(next!=null)target=items[next]
 hudUpdate();
 if(next!=null&&!job()){$('quest').querySelector('small').textContent='The accordion player';$('goal').textContent=albumTrail[state.trail-1].task}
 let other=items.slice(0,3).filter(a=>a.d<3.3&&a!==near).sort((a,b)=>a.d-b.d)[0]
 nearbyFriend=other?.i;`)
.replace('function ui() {','let nearbyFriend;function ui() {')
.replace('case "KeyF":','case "KeyT":if(!modal&&nearbyFriend!=null)talkTo(nearbyFriend);break;case "KeyF":')
.replace('"<kbd>E</kbd> " + near.action;', '"<kbd>E</kbd> " + near.action+(other?"　<kbd>T</kbd> "+other.action:"");')
.replace(/\[\.\.\.met\]\s*\.map\([\s\S]*?\.join\(""\) \+/,`[...met].map(i=>locals[i][2]+' · '+(state.friends[i].clue?scripts[i].note:'Ask about the mirrors.')+(state.friends[i].choice!=null?'  ♡':'')+'<br>').join('')+
(state.trail?'<br><b>The accordion player</b><br>'+(state.display?'Signe’s portrait is on display at '+state.display+'.':albumTrail[state.trail-1].task)+ '<br>':'')+`)
.replace('if (modal) {\n    if (modal === "ride")', 'if(modal==="dialogue")return close();if (modal) {\n    if (modal === "ride")')
fs.writeFileSync('game.js',s)
fs.writeFileSync('template',read('before.html').replace('</head>',read('dialogstyle')+'</head>'))
