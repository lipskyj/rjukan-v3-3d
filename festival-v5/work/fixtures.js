import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const brass = new T.MeshPhongMaterial({color:0xb07b3e, specular:0xffe1a0, shininess:44});
const iron = new T.MeshPhongMaterial({color:0x283337, specular:0xb6b8ad, shininess:24});
const lathe = profile => new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),48);
const vessel = lathe([[.16,.074],[.18,.082],[.192,.1],[.203,.14],[.215,.23],[.214,.31],[.207,.375],[.19,.427],[.176,.45],[.176,.47],[.182,.475],[.182,.486],[.174,.492],[.151,.492],[.148,.482],[.15,.45],[.18,.37],[.19,.28],[.17,.13],[.15,.11],[0,.11]]);
const foot = lathe([[0,0],[.215,0],[.228,.009],[.228,.024],[.214,.032],[.2,.053],[.2,.077],[.185,.09],[0,.09]]);
const bands = mergeGeometries([.034,.078,.449,.47].map((y,i)=>new T.TorusGeometry([.211,.197,.18,.18][i],.007,8,48).rotateX(Math.PI/2).translate(0,y,0)));
const cage = mergeGeometries(Array.from({length:6},(_,i)=>{
  const wire = new T.CatmullRomCurve3([[.19,.075],[.22,.17],[.223,.31],[.209,.39],[.18,.452]].map(([x,y])=>new T.Vector3(x,y,0)));
  return new T.TubeGeometry(wire,16,.005,6).rotateY(i*Math.PI/3);
}));
const handle = new T.TorusGeometry(.195,.007,8,36,Math.PI).translate(0,.456,0);
let materials;
function iceMaterials(texture,rock){
  // Fine trapped air and elongated crystals, shared by every ice lantern.
  const surface=texture(512,256,ctx=>{
    const ramp=ctx.createLinearGradient(0,0,0,256);
    for(const [p,c] of [[0,'#efffff'],[.18,'#b4d9e6'],[.7,'#83b4c8'],[1,'#e1f7ff']])ramp.addColorStop(p,c);
    ctx.fillStyle=ramp;ctx.fillRect(0,0,512,256);
    for(let n=0;n<7000;n++){
      const x=n*137.508%512,y=(n*n*1.303)%256;
      ctx.fillStyle=n%3?'#ffffff42':'#45799826';
      ctx.fillRect(x,y,.4+n%2,n%13===0?2+n%19:1);
    }
    ctx.strokeStyle='#ffffff85';
    for(let n=1;n<=135;n++){
      ctx.beginPath();ctx.arc(n*77.1%512,n*n*2.77%256,.3+n%5*.32,0,Math.PI*2);ctx.stroke();
    }
  });
  const glass = (opacity,lit) => new T.MeshPhongMaterial({map:surface,bumpMap:surface,bumpScale:.015,transparent:true,opacity,depthWrite:false,side:T.DoubleSide,specular:0xffffff,shininess:90,emissive:lit?0xffa334:0x000000});
  return [new T.MeshPhongMaterial({map:rock,color:0x697179,bumpMap:rock,bumpScale:.12,shininess:3}),glass(.85,false),glass(.94,true),glass(.32,false)];
}
export function lanternBody(group,texture,rock){
  materials ??= iceMaterials(texture,rock);
  const shell=new T.Mesh(vessel,materials[0]);
  group.add(shell,new T.Mesh(foot,iron),new T.Mesh(bands,brass),new T.Mesh(cage,iron),new T.Mesh(handle,brass));
  return (mode,on)=>{shell.material=materials[mode===0?0:mode===1?(on?2:1):3]};
}

export function dressStand(stand,bin,texture){
  function part(parent,geometry,material,x,y,z){
    const mesh=new T.Mesh(geometry,material);mesh.position.set(x,y,z);parent.add(mesh);return mesh;
  }
  const box=(parent,m,x,y,z,w,h,d)=>part(parent,new RoundedBoxGeometry(w,h,d,2,.004),m,x,y,z);
  // An enamel optical rail, a brass candle socket and a bevelled screen frame.
  box(stand,iron,0,.698,0,1.46,.012,.56);
  for(const z of [-.25,.25])box(stand,brass,0,.708,z,1.44,.01,.012);
  for(const z of [-.284,.284])box(stand,brass,.64,.98,z,.056,.59,.028);
  for(const y of [.714,1.261])box(stand,brass,.64,y,0,.056,.026,.57);
  part(stand,lathe([[0,0],[.114,0],[.114,.013],[.102,.022],[.06,.03],[.052,.06],[.054,.068],[.042,.068]]),brass,-.6,.704,0);
  const scale=texture(1024,64,c=>{
    c.fillStyle='#c69c5b';c.fillRect(0,0,1024,64);c.fillStyle='#382916';c.font='bold 24px serif';
    for(let i=0;i<=100;i++){
      c.fillRect(i*10+12,0,2,i%10===0?31:i%5===0?23:12);
      if(i%10===0)c.fillText(String(i),i*10+4,55);
    }
  });
  part(stand,new T.PlaneGeometry(1.36,.06),new T.MeshPhongMaterial({map:scale}),0,.662,.318);
  // Recessed green felt keeps delivered items grounded instead of hovering.
  box(bin,iron,0,.581,0,.936,.024,.7);
  box(bin,new T.MeshPhongMaterial({color:0x30534a,shininess:2}),0,.593,0,.91,.006,.67);
  for(const z of [-.34,.34])box(bin,brass,0,.598,z,.93,.018,.014);
  for(const x of [-.46,.46])box(bin,brass,x,.598,0,.014,.018,.68);
  const plaque=texture(512,128,c=>{
    c.fillStyle='#163130';c.fillRect(0,0,512,128);c.strokeStyle=c.fillStyle='#f9d59a';c.lineWidth=4;c.strokeRect(8,8,496,112);
    c.font='bold 52px Georgia';c.textAlign='center';c.fillText('DELIVERIES',256,82);
    for(const x of [30,482]){c.beginPath();c.arc(x,64,6,0,Math.PI*2);c.fill()}
  });
  part(bin,new T.PlaneGeometry(.55,.138),new T.MeshBasicMaterial({map:plaque}),0,.34,.367);
}
