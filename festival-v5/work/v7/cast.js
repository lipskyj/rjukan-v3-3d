function winter(id,variant){
 const names=['Ingrid','Astrid','Eirik','Liv','Lars','Solveig'];
 const coat=[['#b82c35','#086a78','#ca6816'][variant],'#46767a','#c96718','#64415f','#2577ac','#bd4256'][id];
 const dark='#222d3e',sole='#151c29',wool=['#f2cd8a','#f7e5ca','#253443','#b44439','#ed8428','#14969a'][id],trim='#ffdf97';
 const skin=['#edb18c','#e6ab87','#d9926e','#a56548','#ebb08d','#f3b392'][id],hair=['#763e26','#b9a396','#603623','#301f24','#90562d','#bf7537'][id],leather='#673d2e';
 const model=[],kid=id>3,man=id===2,W=man?1.13:1;
 function section(j,c,rows,n){
   let vs=[],ix=[];n=n||16;
   for(let k=0;k<rows.length;k++){
    let r=rows[k];
    for(let i=0;i<n;i++){
     let t=i*2*Math.PI/n;
     vs.push((r[3]||0)+Math.sin(t)*r[1],r[0],(r[4]||0)+Math.cos(t)*r[2]);
     if(k){let a=(k-1)*n+i,b=(k-1)*n+(i+1)%n;ix.push(a,b,a+n,b,b+n,a+n)}
    }
   }
   model.push({j:j,c:c,vertices:vs,indices:ix})
 }
 function egg(j,c,x,y,z,w,h,d){
   let rows=[];
   for(let i=0;i<=8;i++){let t=Math.PI*i/8;rows.push([y-h*Math.cos(t),w*Math.sin(t),d*Math.sin(t),x,z])}
   section(j,c,rows,12)
 }
 function band(j,c,x,y,z,w,h,d){
   section(j,c,[[y-h,0,0,x,z],[y-h,w*.91,d*.91,x,z],[y-h*.7,w,d,x,z],[y+h*.7,w,d,x,z],[y+h,w*.91,d*.91,x,z],[y+h,0,0,x,z]])
 }
 section('body',coat,[[78,0,0],[78,19*W,13],[81,20*W,13],[96,16*W,10],[102,16*W,10],[118,19*W,13],[130,20*W,12],[135,17*W,10],[138,9,9],[138,0,0]]);
 band('body',dark,0,80,0,19.6*W,1.3,13.1);
 section('body',trim,[[80,.48,.5,0,13],[96,.48,.5,0,10],[102,.48,.5,0,10],[118,.48,.5,0,13],[130,.48,.5,0,12],[135,.48,.5,0,10]],8);
 band('body',skin,0,141,0,6,7,6);
 band('body',wool,0,138,0,12,4,11);
 egg('body',wool,0,135,-6,16,6,10);
 for(let s of [-1,1]){
  let a='arm'+s,b='hand'+s,l='leg'+s,f='foot'+s,u=s*9.2,v=s*21*W;
  section(l,dark,[[42,6.5,7,u],[48,7,7,u,1],[65,8.5,9,u],[76,8.7,9,u],[84,7.6,8,u],[89,0,0,u]]);
  section(f,dark,[[10,5,6,u],[24,6.3,7,u,-1],[38,6,7,u],[44,7,7.3,u],[47,5.8,6,u]]);
  band(f,leather,u,13,0,6.7,6,7.6);band(f,sole,u,2,3.5,7.1,2,12.4);egg(f,leather,u,6,3.7,7,5,12);
  for(let k=0;k<3;k++)band(f,trim,u,9+k*2,8.3-k*.55,3,.38,.7);
  section(a,coat,[[101,6.4,6.4,v+s*3,-1],[114,7.1,7.2,v+s*2],[127,7.6,8,v],[133,5,6,v-s*2],[134,0,0,v-s*3]]);
  section(b,coat,[[80,4.7,5,v+s*4,4],[91,5.9,6,v+s*4,2],[103,6.5,6.6,v+s*3,-1],[107,4.4,5,v+s*3,-1]]);
  band(b,dark,v+s*4,80,4,5,2.3,5.1);egg(b,sole,v+s*4,73,5,4.2,7,4.8);egg(b,sole,v+s*2,74,9,2,4,2.2);
  band('body',dark,s*11*W,94,8.57,4.22,.59,1.09);
  band('body',coat,s*11*W,90.5,8.6,4.3,3,1.21);
  if(man){band(a,trim,v+s*1.7,116,0,7.5,1.4,7.6);band(b,trim,v+s*4,87,3,5.9,1,6.1)}
 }
 const h='head';
 section(h,skin,[[142,0,0,0,4],[143,4,4,0,4],[148,7,7,0,2],[154,8.4,9,0,1],[161,8.6,9],[167,6,7],[170,0,0]],24);
 egg(h,hair,0,158,-4,9.2,11,7.1);
 for(let s of [-1,1]){
   egg(h,skin,s*8.2,153,0,1.55,3,2);
   egg(h,hair,s*7.75,158,3.4,1.15,4.8,2.3);
   egg(h,'#fff4df',s*3.42,154.5,9.12,1.76,.88,.63);
   egg(h,sole,s*3.37,154.55,9.67,.89,.87,.4);
   egg(h,hair,s*3.45,156.64,9.35,1.94,.43,.51);
 }
 egg(h,skin,0,152.5,9.72,1.22,2.18,1.47);egg('mouth','#883d39',0,148.4,10.02,2.31,.42,.45);
 for(const s of [-1,1]){egg(h,'#883d39',s*2.13,148.62,9.68,.51,.31,.31);egg(h,'#ffffff',s*3.37-.27,154.8,10.08,.21,.21,.1)}
 band(h,id===0?dark:wool,0,158.99,0,10.72,.36,11.61);
 band(h,trim,0,162.82,0,10.62,.23,11.54);
 band('body',wool,0,135.9,0,12.38,.72,11.5);
 band('body',wool,0,138.3,0,12.39,.65,11.59);
 if(man){section(h,hair,[[140,0,0,0,4],[142,5,5,0,4],[146,7.5,8,0,2],[149,7.8,8,0,1]]);egg(h,hair,0,149.9,9.7,4,.94,1)}
 if(id===0||id===5)for(let k=0;k<7;k++)egg('body',hair,5+k*.5+Math.sin(k*3)*1.4,151-k*3.9,-9-Math.min(k*1.7,7),3.6-k*.23,4.5,3.5-k*.23);
 const hat=id===0?dark:wool;
 section(h,hat,[[159,10,11],[164,10,11],[169,9,9,0,-1],[173,6,6,0,-2],[174,0,0,0,-2]]);
 band(h,hat,0,161,0,10.6,2.8,11.5);
 band(h,trim,0,161,11.5,2,1.55,.4);
 if(kid)egg(h,wool,0,175,-2,4.2,4.2,4.2);
 if(id===3){band('body',sole,0,111,14,10,6,4);egg('body',dark,0,111,19,5,5,5);egg('body','#508092',0,111,22,3,3,3)}
 if(id===0||man){
  band('body',dark,0,111,-15,15,18,7);band('body',leather,0,105,-20,12,8,4);band('body',trim,0,109,-24,3,1.7,.6);
  for(let s of [-1,1])section('body',dark,[[98,2,1,s*13,6],[118,2,1.6,s*11,11],[135,2,2,s*12,7],[137,2,3,s*12,-7]],8)
 }
 for(let p of model){
   if(p.j==='head'||p.j==='mouth'){
    for(let i=0;i<p.vertices.length;i+=3){
      p.vertices[i]*=kid?1.26:1.09;p.vertices[i+2]*=kid?1.24:1.08;
      p.vertices[i+1]=144+(p.vertices[i+1]-144)*(kid?1.18:1.05)
    }
   }
 }
 return model
}
import * as T from 'three';
const sizes=[1,.97,1.06,.99,.78,.80];
export function citizen(scene,id){
 const g=new T.Group(), joints={}, coatParts=[],parts={},sizescale=.01*sizes[id];
 g.name=['Ingrid','Astrid','Eirik','Liv','Lars','Solveig'][id];
 scene.add(g);g.scale.setScalar(sizescale);
 const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.82});
 function joint(name,parent,x,y,z){
   let n=new T.Group(),q=parent?joints[parent]:null;
   (q?q.n:g).add(n);n.name=name;n.position.set(x-(q?.x||0),y-(q?.y||0),z-(q?.z||0));joints[name]={n,x,y,z};return n
 }
 const body=joint('body',null,0,83,0),head=joint('head','body',0,142,0);
 const lips=joint('mouth','head',0,144+4.4*(id>3?1.18:1.05),10);const w=id===2?1.13:1;
 for(const s of [-1,1]){
   joint('arm'+s,'body',s*21*w,127,0);joint('hand'+s,'arm'+s,s*(21*w+3),103,-1);
   joint('leg'+s,null,s*9.2,82,0);joint('foot'+s,'leg'+s,s*9.2,44,0)
 }
 for(const p of winter(id,0)){
   const j=joints[p.j],m=parts[p.j]??={v:[],ix:[],c:[],ranges:[]},start=m.v.length/3,col=new T.Color(p.c);
   for(let k=0;k<p.vertices.length;k+=3){
     m.v.push(p.vertices[k]-j.x,p.vertices[k+1]-j.y,p.vertices[k+2]-j.z);
     m.c.push(col.r,col.g,col.b)
   }
   for(const index of p.indices)m.ix.push(index+start);
   if(p.c==='#b82c35')m.ranges.push([start,m.v.length/3])
 }
 for(const [name,m] of Object.entries(parts)){
   const geo=new T.BufferGeometry(),c=new T.Float32BufferAttribute(m.c,3);
   geo.setAttribute('position',new T.Float32BufferAttribute(m.v,3));geo.setAttribute('color',c);geo.setIndex(m.ix);geo.computeVertexNormals();
   const mesh=new T.Mesh(geo,mat);joints[name].n.add(mesh);if(m.ranges.length)coatParts.push([c,m.ranges])
 }
 let clock=id*1.52,phase=id,variant=0,prev=null;
 function paint(i){if(variant===i)return;variant=i;const col=new T.Color(['#b82c35','#086a78','#ca6816'][i]);for(const [c,ranges] of coatParts){for(const [a,b]of ranges)for(let k=a;k<b;k++)c.setXYZ(k,col.r,col.g,col.b);c.needsUpdate=true}}
 function step(dt,clip,look=0,talking=false,speed=-1,lean=0){
   const run=clip==='Running_A',walk=run||clip==='Walking_A',riding=clip==='Sit_Chair_Idle',air=clip==='Jump_Idle',blend=1-Math.exp(-Math.min(dt,.15)*15);
   const ease=(n,a,t)=>n.rotation[a]+=(t-n.rotation[a])*blend;
   // [MOVE] With a speed given, the step rate follows it so feet don't slide while speeding up or
   // gliding to a stop, and walk blends into run instead of switching (k: 0 walk, 1 run).
   const paced=speed>=0&&walk,k=paced?Math.min(1,Math.max(0,(speed-3.3)/4.1)):run?1:0,
     gait=paced?Math.max(.35,Math.min(1,speed/1.2)):1;
   clock+=dt;if(walk)phase+=dt*(paced?(speed<3.3?9.2*Math.max(.45,speed/3.3):9.2+4.6*k):run?13.8:9.2);
   const stride=walk?Math.sin(phase)*gait:0,swing=.52+.36*k,lift=.65+.63*k,breathe=Math.sin(clock*2.2);
   lips.scale.y=talking?1.23+Math.sin(clock*18)*.7:1;body.position.y=83+.32*breathe+(walk?1.3*Math.cos(phase*2):0);
   ease(body,'x',riding?.26:walk?.06+.11*k:.01*breathe);ease(body,'z',lean);
   ease(body,'y',stride*.105);ease(head,'y',look+.09*Math.sin(clock*1.45)-stride*.08);
   ease(head,'x',talking?.09*Math.sin(clock*5):-.035*breathe-(riding?.23:0));
   for(const s of [-1,1]){
     const arm=joints['arm'+s].n,hand=joints['hand'+s].n,leg=joints['leg'+s].n,foot=joints['foot'+s].n;
     const gesture=talking&&s===1,reach=air&&s===1;
     ease(arm,'x',riding?-.93:reach?-2.55:gesture?-.38+.19*breathe:-s*stride*swing+.06);
     ease(arm,'z',s*(air?.48:gesture?.32:riding?.20:.018+.022*breathe));ease(hand,'x',riding?-.48:reach?-.2:gesture?-1.11+.24*Math.sin(clock*3):-.27-.72*k);
     ease(leg,'x',riding?-1.34:air?-.49+s*.36:s*stride*(.53+.35*k));
     ease(leg,'z',s*(riding?.39:air?.2:.024));
     ease(foot,'x',riding?1.23:air?.84:walk?.06+Math.max(0,s*Math.cos(phase))*lift*gait:.02);
   }
 }
 function follow(dt,x,z,talking=false){
   const dx=x-g.position.x,dz=z-g.position.z,d=Math.hypot(dx,dz),dir=Math.atan2(dx,dz);
   const moved=prev?Math.hypot(prev.x-g.position.x,prev.z-g.position.z):0;
   const walking=moved>.0002&&moved<.6&&d>2.3;
   const aim=walking?Math.atan2(g.position.x-prev.x,g.position.z-prev.z):d<3.5?dir:id===5?Math.PI:id===4?-.65:Math.sin(clock*.28)*.3;
   const diff=a=>Math.atan2(Math.sin(a),Math.cos(a));
   g.rotation.y+=Math.min(1,dt*4.4)*diff(aim-g.rotation.y);
   step(dt,walking?'Walking_A':'Idle',d<5?T.MathUtils.clamp(diff(dir-g.rotation.y),-.61,.61):0,talking&&d<4);
   prev=g.position.clone()
 }
 function dispose(){scene.remove(g);g.traverse(o=>o.geometry?.dispose());mat.dispose()}
 return {g,step,paint,follow,dispose}
}

