const fs=require('fs'),lib=process.argv[2],path=require('path'),manifest={},all=JSON.parse(fs.readFileSync(path.join(lib,'index.json'))).assets;
for(const [key,id] of Object.entries({torch:'vintage_flashlight_01',mirror:'ornate_mirror_01',clamp:'bench_vice_01',frame:'standing_picture_frame_01',generator:'portable_generator_01',bench:'painted_wooden_bench_01',table:'wooden_table_03',lantern:'lantern_01',crate:'wooden_crate_01',bucket:'wooden_bucket_01'})){
const a=all.find(a=>a.id.endsWith('/'+id)&&a.kind==='3d');if(a.licence!=='CC0')throw Error(id);
const b=fs.readFileSync(path.join(lib,a.file)), j=JSON.parse(b.toString('utf8',20,20+b.readUInt32LE(12)));
fs.writeFileSync('models/'+key+'.glb',b);manifest[key]={id:a.id,source:a.source,url:a.sourceUrl,licence:a.licence,sha1:a.sha1};console.log(key,j.materials.map(m=>m.name),j.meshes.map(m=>m.primitives.length))
}
fs.writeFileSync('models/sources.json',JSON.stringify(manifest,null,2))
