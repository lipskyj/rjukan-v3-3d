import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const paint = (color, shininess = 35) => new T.MeshPhongMaterial({color, shininess, specular:0x687887});
const rubber = paint(0x20262b, 5), trim = paint(0x303b45), alloy = paint(0xaab6bc, 90);
const glass = paint(0x354b60, 120), snow = paint(0xe4eef5, 10);
const front = new T.MeshBasicMaterial({color:0xffe5b7}), rear = new T.MeshBasicMaterial({color:0xcb3226});
function part(parent, geometry, material, x = 0, y = 0, z = 0) {
  const mesh = new T.Mesh(geometry, material); mesh.position.set(x,y,z); parent.add(mesh); return mesh;
}
function edge(parent, m, x,y,z, w,h,d, r = .035) {
  return part(parent,new RoundedBoxGeometry(w,h,d,3,Math.min(r,w/2,h/2,d/2)),m,x,y,z);
}
// Cross sections [lengthwise position, half-width, lower edge, crown]. A smooth
// loft gives the hood, shoulders and windshield a continuous, curved silhouette.
function body(sections, axis = 'x', shape = .64) {
  const paths = [0,1].map(i => new T.CatmullRomCurve3(sections.map(s => new T.Vector3(s[0],s[i ? 2 : 1],s[i ? 3 : 0]))));
  const positions = [], indices = [], length = 32, ring = 32;
  const power = v => Math.sign(v)*Math.pow(Math.abs(v),shape);
  for (let i=0;i<=length;i++) {
    const a=paths[0].getPoint(i/length), b=paths[1].getPoint(i/length);
    for(let j=0;j<ring;j++) {
      const t=j/ring*2*Math.PI, w=Math.max(.002,a.y)*power(Math.cos(t));
      const y=(b.z+b.y)/2+Math.max(.001,(b.z-b.y)/2)*power(Math.sin(t));
      positions.push(...(axis==='x'?[a.x,y,w]:[w,y,-a.x]));
      if(i<length){const p=i*ring+j,q=i*ring+(j+1)%ring;indices.push(p,p+ring,q,q,p+ring,q+ring)}
    }
  }
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));geo.setIndex(indices);geo.computeVertexNormals();return geo;
}
const wagon = body([[-1.83,.01,.55,.62],[-1.72,.61,.38,.88],[-1.26,.74,.30,.99],[0,.76,.30,.98],[1.07,.74,.32,.91],[1.63,.64,.38,.81],[1.81,.01,.52,.67]]);
const cabin = body([[-1.62,.01,.86,.87],[-1.25,.66,.86,1.42],[-.82,.65,.91,1.57],[.24,.62,.91,1.55],[.55,.63,.91,1.45],[1.13,.01,.87,.89]]);
const hood = body([[.11,.03,.56,.65],[.32,.36,.49,.94],[.61,.48,.46,1.03],[.94,.45,.43,.92],[1.18,.32,.43,.76],[1.28,.01,.53,.62]],'z',.83);
const saddle=body([[-1.05,.02,.57,.60],[-.94,.26,.53,.79],[-.61,.29,.54,.82],[-.12,.27,.52,.72],[.12,.03,.53,.61]],'z',.7);
export function roadCar(color) {
  const car=new T.Group(), enamel=paint(color,85);
  part(car,wagon,enamel);part(car,cabin,glass);
  edge(car,enamel,-.31,1.49,0,1.45,.11,1.09,.055);
  edge(car,snow,-.35,1.55,0,1.25,.046,.95,.022);
  edge(car,trim,1.71,.48,0,.15,.15,1.19,.065);
  edge(car,trim,-1.72,.48,0,.15,.15,1.18,.065);
  edge(car,trim,1.74,.66,0,.065,.13,.61,.025);
  for(let j=0;j<4;j++)edge(car,alloy,1.775,.61+j*.035,0,.014,.01,.49,.004);
  for(const side of [-1,1]) {
    const post=edge(car,enamel,-.29,1.218,side*.638,.095,.48,.038,.018);post.rotation.z=.12;
    edge(car,front,1.665,.755,side*.49,.19,.115,.31,.05).rotation.y=side*.27;
    edge(car,rear,-1.73,.755,side*.51,.13,.135,.24,.045).rotation.y=-side*.23;
    edge(car,trim,.61,1.06,side*.77,.23,.108,.20,.045);
    for(const x of [-.77,.22])edge(car,alloy,x,.90,side*.752,.117,.024,.029,.01);
    for(const x of [-1.13,1.13]) {
      part(car,new T.TorusGeometry(.255,.077,12,32),rubber,x,.33,side*.715);
      part(car,new T.CylinderGeometry(.207,.207,.17,24),trim,x,.33,side*.715).rotation.x=Math.PI/2;
      part(car,new T.CylinderGeometry(.145,.145,.03,20),alloy,x,.33,side*.804).rotation.x=Math.PI/2;
      for(let i=0;i<5;i++){
        const t=i*2*Math.PI/5;
        edge(car,trim,x+.094*Math.cos(t),.33+.094*Math.sin(t),side*.822,.061,.024,.01,.004).rotation.z=t;
      }
    }
  }
  return car;
}
export function dressSled(sled, enamel) {
  part(sled,hood,enamel);part(sled,saddle,rubber);
  edge(sled,trim,0,.46,.10,.76,.16,1.99,.072);
  edge(sled,front,0,.69,-1.181,.49,.105,.09,.043).rotation.x=-.35;
  const windscreen=part(sled,body([[.40,.06,.98,1.09],[.51,.29,.94,1.21],[.6,.34,.91,1.14],[.68,.06,.90,.98]],'z',.78),glass);
  windscreen.rotation.x=-.08;
  const rack=new T.CatmullRomCurve3([[-.25,.80,.40],[-.25,.87,.53],[-.25,.87,.95],[-.21,.87,1.08],[0,.87,1.11],[.21,.87,1.08],[.25,.87,.95],[.25,.87,.53],[.25,.80,.40]].map(p=>new T.Vector3(...p)));
  part(sled,new T.TubeGeometry(rack,36,.022,10),alloy);
  for(const side of [-1,1]){
    const x=side*.5;
    const ski=body([[-.03,.008,.067,.094],[.09,.062,.035,.095],[.63,.075,.025,.092],[1.25,.085,.029,.105],[1.54,.077,.10,.165],[1.71,.004,.228,.244]],'z',.62);
    part(sled,ski,rubber,x);
    part(sled,new T.TubeGeometry(new T.CatmullRomCurve3([[0,.085,-.28],[0,.088,-.87],[0,.097,-1.23],[0,.147,-1.49],[0,.219,-1.64]].map(p=>new T.Vector3(...p))),22,.016,8),alloy,x);
  }
}

let lumber;
function wood(texture) {
  if(lumber)return lumber;
  const grain=texture(512,128,(ctx,w,h)=>{
    ctx.fillStyle='#b18760';ctx.fillRect(0,0,w,h);
    for(let i=0;i<550;i++){
      const x=i*71.9%w,y=i*29.72%h,len=9+i*11.7%197;
      ctx.strokeStyle=i%3?'#50322230':'#f7d8a34a';ctx.beginPath();ctx.moveTo(x,y);
      ctx.bezierCurveTo(x+len*.3,y+Math.sin(i)*2,x+len*.68,y+Math.cos(i)*1.6,x+len,y);ctx.stroke();
    }
  });
  lumber=new T.MeshPhongMaterial({map:grain,bumpMap:grain,bumpScale:.015,color:0xcfbba5,shininess:14});
  return lumber;
}
export function worktable(parent, texture, w, h, d) {
  const timber=wood(texture);
  for(let i=0;i<5;i++)edge(parent,timber,0,h-.033,(i-2)*d/5,w,.066,d/5-.007,.016);
  for(const x of [-w*.40,w*.40]){
    for(const side of [-1,1]){
      const leg=part(parent,new T.CylinderGeometry(.039,.060,h-.063,16),timber,x,(h-.063)/2,side*(d*.31));leg.rotation.x=side*.15;
      edge(parent,trim,x,.055,side*d*.39,.132,.10,.132,.022);
    }
    edge(parent,timber,x,h*.65,0,.092,.082,d*.82,.014);
  }
  edge(parent,timber,0,h*.40,0,w*.83,.085,.10,.014);
}
export function marketStall(parent, texture, color) {
  const timber=wood(texture), cloth=paint(color,5), stripe=paint(0xece1c6,5);
  worktable(parent,texture,1.5,.9,.8);
  for(let i=0;i<9;i++)edge(parent,timber,(i-4)*.153,.46,-.32,.148,.81,.048,.01);
  for(const x of [-.68,.68])part(parent,new T.CylinderGeometry(.033,.045,2.06,12),timber,x,1.03,-.35);
  for(let i=0;i<9;i++){
    const x=(i-4)*.185;
    const geometry=new T.PlaneGeometry(.186,1.15,2,14), p=geometry.attributes.position;
    for(let j=0;j<p.count;j++){
      const t=.5-p.getY(j)/1.15;
      p.setXYZ(j,p.getX(j),.13*Math.sin(Math.PI*t)-.24*t,.95*t);
    }
    geometry.computeVertexNormals();const m=i%2?stripe:cloth;m.side=T.DoubleSide;
    part(parent,geometry,m,x,2.12,-.43);
    edge(parent,m,x,1.845,.52,.181,.12,.027,.013);
  }
}
