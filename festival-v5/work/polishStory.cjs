const fs=require('fs');let s=fs.readFileSync('game.js','utf8')
function rep(a,b){if(!s.includes(a))throw Error(a);s=s.replace(a,()=>b)}
rep('const wood=lit(0x774935);',`const wood=lit(0xf9dbc3,{map:scans[1]});`)
rep('const frost=basic(0xffd596),rock=lit(0x5c6471);',`const frost=basic(0xffd596,{map:scans[0]}),rock=lit(0x687180,{map:scans[0]});
   const rim=flat(g,iceMat,0,.535,0,.47,.47,.055,new T.TorusGeometry(.47,.035,8,32));rim.rotation.x=-pi/2;
   const candle=flat(g,lit(0xffecbe),0,.15,0,.137,.18,.137,cylinder);
   const wick=flat(g,basic(0xff991c),0,.27,0,.05,.088,.05,sphere);
   const bubbles=new T.Group();g.add(bubbles);
   for(let n=0;n<36;n++){
     const a=n*2.4,r=.008+.015*(n%6)/5;
     flat(bubbles,snowMat,.226*cos(a),.11+(n*19%39)*.01,.226*sin(a),r,r,r,sphere)
   }`)
rep("shell.material=m===0?rock:m===1&&on?frost:iceMat;",`shell.material=m===0?rock:m===1&&on?frost:iceMat;
     rim.material=shell.material;bubbles.visible=m===1;wick.visible=candle.visible=on&&m===2;
     flame.scale.set(.062,.16+.024*sin(clock*6),.062);flame.position.y=.33;`)
rep('const lamps=covers.map',`covers.forEach((c,i)=>{
   const t=texture(384,96,ctx=>{ctx.fillStyle='#202829';ctx.fillRect(0,0,384,96);ctx.fillStyle='#ffe4ae';ctx.textAlign='center';ctx.font='bold 44px Georgia';ctx.fillText(c.maker,192,62)});
   flat(table,basic(0xffffff,{map:t}),(i-1)*.73,.795,.442,.5,.124,1,plane)
 });
 const lamps=covers.map`)
rep('const at=location();\n   if(at!==context)',`const at=location();
   if(at)$('road').hidden=true;
   if(at!==context)`)
rep("const [u,v]=[[-2.65,4.65],[2.8,4],[1.6,2.1]][i];",`let [u,v]=[[-2.45,4.25],[2.65,4],[1.55,2.18]][i];
   if(i===1&&l[1]<-7.75){u=0;v=l[1]<-18.5&&abs(l[0])>1?-19:-7.5}
   if(i===2&&l[0]<-5&&l[1]<0){u=-7;v=1}`)
rep(' function finish(){f.mark=null;log(\'sunlight\');recap()}',` function portrait(){
   const cam=new T.PerspectiveCamera(41,1.6,.05,600);
   cam.position.set(0,1.7,10.8);cam.lookAt(0,1.47,2.8);
   const keep=faces.map(a=>[a.position.clone(),a.rotation.y]),sledVisible=sled.visible;
   sled.visible=false;
   faces.forEach((a,i)=>{
     const [u,v]=[[-1.5,4.65],[1.55,4.55],[0,4.28]][i];
     a.position.set(u,i===1?.93:.88,v);a.rotation.y=0
   });
   const backdrop=bg.position.clone();bg.position.copy(cam.position);peaks.position.copy(cam.position);
   R.render(S,cam);
   const frame=document.createElement('canvas');frame.width=880;frame.height=600;
   const ctx=frame.getContext('2d');ctx.fillStyle='#f3eee0';ctx.fillRect(0,0,880,600);
   ctx.drawImage(R.domElement,15,15,850,531);ctx.fillStyle='#364050';ctx.font='italic 23px Georgia';ctx.fillText('Rjukan    /    Our winter sun                                       Winter festival',28,581);
   faces.forEach((a,i)=>{a.position.copy(keep[i][0]);a.rotation.y=keep[i][1]});
   bg.position.copy(backdrop);peaks.position.copy(backdrop);sled.visible=sledVisible;
   state.photos.unshift({src:frame.toDataURL('image/jpeg',.87),caption:'Winter festival · Ingrid’s friends'});state.photos.length=min(6,state.photos.length);
 }
 function finish(){f.mark=null;portrait();log('sunlight');recap()}`)
rep("   const finish=text=>{f.reflection=text;",`   const picture=state.photos.find(t=>t.caption==='Winter festival · Ingrid’s friends');
   if(picture){let photo=document.createElement('img');photo.src=picture.src;photo.style.cssText='width:70%;display:block;margin:12px auto;transform:rotate(-2deg)';photo.alt='The festival photograph in the square';panel.insertBefore(photo,panel.querySelector('p'))}
   const finish=text=>{f.reflection=text;`)
rep("Six boots, three shadows.","Three neighbours, all squinting at once.")
rep("Liv got her picture!", "Liv set the timer and ran into the picture!")
rep("let until=0,voice='',clock=0,context='',intro=0;", "let until=0,voice='',clock=0,context='',intro=0,watch=0;")
rep("close();f.drift=1;log('hold');speak('Thor','Watch the patch drift off the circle. C at the mirrors to try the motors.',9)", "close();f.drift=1;watch=6;keys={};speed=0;log('hold');speak('Liv','Look through my camera. The sun’s moving. Will the light stay in the circle?',6)")
rep(" function motor(){", " function motor(){watch=0;")
rep(" function key(e){\n   if(modal==='festival')",` function key(e){
   if(watch&& !modal){if(e.code==='KeyC'||e.code==='Escape')watch=0;else if(e.code!=='KeyI'){keys={};return true}}
   if(modal==='festival')`)
rep(' return {key,frame,join,mirror,motor,local,menu,finish}',` function camera(dt){
   if(!watch)return;
   if(modal){watch=0;return}
   watch=Math.max(0,watch-dt);
   C.position.set(2.5,8.5,13);C.lookAt(2.5,0,4);
 }
 return {key,frame,join,mirror,motor,local,menu,finish,camera}`)
rep('  equipment.repairCam();','  equipment.repairCam();festival.camera(wall);')
rep('    if (kit.guide || state.fuelRoute || state.winter.mark)',`    if(state.festival?.ice)list.unshift(["Ice from the grocer’s pipe",state.festival.faces&&state.festival.steps?"Both lanterns are in place.":"Saved for the festival lanterns by the café.",festival.menu]);
    if (kit.guide || state.fuelRoute || state.winter.mark)`)
rep('if(f.mark===\'return\'&&state.patrol.sites.return.done)f.mark=null;',`if(f.mark==='return'&&state.patrol.sites.return.done)f.mark=null;
   if(f.mark==='square'&&done)f.mark=null;`)
rep('if(!intro&&!modal&&!driving&&clock>.4)', 'if(!intro&&!modal&&!driving&&clock>.4&&!context&&!at)')
rep('if(!f.started&&!litUp)speak','if(!f.started&&!litUp&&!f.ice&&!f.pipe)speak')
rep('  near = items.filter((a) => a.d < 3.3).sort((a, b) => a.d - b.d)[0];',`  near = items.filter((a) => a.d < 3.3).sort((a, b) => a.d - b.d)[0];
  if(litUp&&!done&&hypot(x,z-5)<1.55)near=items[6];`)
rep("f.mark=id;state.kit.guide=null;", "f.mark=id;f.started=true;state.kit.guide=null;")
rep("f.mark=f.steps&&f.faces?(litUp?'square':'ridge'):'table';","f.mark=f.steps&&f.faces?(litUp?'square':'ridge'):'table';")
rep("if(!f.ice)reply('Where can we get ice for the other lanterns?',", "if(!f.ice)reply('Where can we get ice for the other lanterns?',")
rep("if(f.faces&&i===2)", "if(f.faces&&i===2)")
fs.writeFileSync('game.js',s)
