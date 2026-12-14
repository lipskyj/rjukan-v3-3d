import * as T from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";

const files = {
  torch: require("./models/torch.glb"), mirror: require("./models/mirror.glb"),
  frame: require("./models/frame.glb"), clamp: require("./models/clamp.glb"),
  lantern: require("./models/lantern.glb"), generator: require("./models/generator.glb"),
  table: require("./models/table.glb"), bench: require("./models/bench.glb"),
  crate: require("./models/crate.glb"), bucket: require("./models/bucket.glb")
};

export function collection(manager) {
 const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
 const pending={};
 for (const [id,bytes] of Object.entries(files)){
    manager.itemStart(id);
    pending[id]=loader.parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'')
      .then(data=>{
       const root=data.scene;
       root.updateMatrixWorld(true);
       const joints=[];
       root.traverse(m=>{if(m.isSkinnedMesh)joints.push(m)});
       for(const m of joints){
         const geometry=m.geometry.clone(),count=geometry.attributes.position.count;
         const points=new Float32Array(count*3),point=new T.Vector3();
         for(let i=0;i<count;i++)m.getVertexPosition(i,point).toArray(points,i*3);
         geometry.setAttribute('position',new T.BufferAttribute(points,3));
         geometry.deleteAttribute('skinIndex');geometry.deleteAttribute('skinWeight');
         geometry.deleteAttribute('normal');geometry.deleteAttribute('tangent');geometry.computeVertexNormals();geometry.computeBoundingBox();geometry.computeBoundingSphere();
         const rigid=new T.Mesh(geometry,m.material);rigid.applyMatrix4(m.matrix);
         m.parent.add(rigid);m.removeFromParent()
       }
       return root
     }).catch(e=>{console.error('Model '+id,e);return null});
 }
 // Keep one loading barrier around all embedded models and their texture decodes.
 Promise.all(Object.values(pending)).then(()=>queueMicrotask(()=>Object.keys(files).forEach(id=>manager.itemEnd(id))));
 return function prop(id,parent,x,y,z,size,yaw=0) {
   const g=new T.Group();g.name=id;g.position.set(x,y,z);g.rotation.y=yaw;parent?.add(g);
   const src=['lens','frost'].includes(id)?'frame':id;
   pending[src].then(asset=>{
     if(!asset)return;
     const o=asset.clone();
     o.traverse(m=>{
       if(!m.isMesh)return;
       const n=m.material.name;
       if(id==='mirror'||id==='clamp'||id==='lantern'){
         m.material=m.material.clone();
         if(id==='clamp'){m.material.normalMap=null;m.material.emissive.set(0x373330);m.material.aoMap=null;}
         m.material.metalness=.24;m.material.roughness=.48;
       }
       if(src==='frame'&&n.includes('artwork'))m.visible=false;
       if(src==='frame'&&n.includes('glass'))m.material=new T.MeshPhongMaterial({
         color:id==='lens'?0x0d5383:0xc2d2dd,emissive:id==='lens'?0x004474:0x474d53,
         transparent:true,opacity:id==='lens'?.81:.89,specular:0x4c7288,
         shininess:id==='lens'?90:4,side:T.DoubleSide,depthWrite:false
       });
       if((id==='lantern'||id==='torch')&&n.includes('glass')){
         m.material=m.material.clone();m.material.emissive.set(id==='torch'?0xffdda4:0xff9130);
         m.material.emissiveIntensity=id==='torch'?.55:2;m.material.opacity=.88
       }
     });
     const bounds=new T.Box3().setFromObject(o),v=bounds.getSize(new T.Vector3()),mid=bounds.getCenter(new T.Vector3());
     const scale=typeof size==='number'?new T.Vector3().setScalar(size/Math.max(v.x,v.y,v.z)):new T.Vector3(...size).divide(v);
     mid.y=bounds.min.y;
     const inner=new T.Group();inner.add(o);inner.scale.copy(scale);inner.position.copy(mid).multiply(scale).negate();g.add(inner);
   });
   return g
 }
}
