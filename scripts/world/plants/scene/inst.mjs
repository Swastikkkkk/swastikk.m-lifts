import fs from 'fs';import {MeshoptDecoder as D} from '/tmp/land/npm/node_modules/meshoptimizer/meshopt_decoder.module.js';
await D.ready;const f=fs.readFileSync('/home/claude/babylonjs/assets/meshes/PineForest/pine-forest-ruins-f35-b10.glb'),n=f.readUInt32LE(12),j=JSON.parse(f.slice(20,20+n)),bin=f.slice(28+n);
const bvc={};function bv(i){if(bvc[i])return bvc[i];const v=j.bufferViews[i],e=v.extensions?.EXT_meshopt_compression;if(!e)return bvc[i]={d:bin.slice(v.byteOffset||0,(v.byteOffset||0)+v.byteLength),s:v.byteStride};
 const o=new Uint8Array(e.count*e.byteStride);D.decodeGltfBuffer(o,e.count,e.byteStride,bin.slice(e.byteOffset||0,(e.byteOffset||0)+e.byteLength),e.mode,e.filter);return bvc[i]={d:Buffer.from(o.buffer),s:v.byteStride}}
const T={5120:['readInt8',1,127],5121:['readUInt8',1,255],5122:['readInt16LE',2,32767],5123:['readUInt16LE',2,65535],5125:['readUInt32LE',4,1],5126:['readFloatLE',4,1]},NC={SCALAR:1,VEC2:2,VEC3:3,VEC4:4};
function acc(i,raw){const a=j.accessors[i],b=bv(a.bufferView),[r,sz,mx]=T[a.componentType],c=NC[a.type],st=b.s||sz*c,o=raw?new Uint32Array(a.count*c):new Float32Array(a.count*c);
 for(let k=0;k<a.count;k++)for(let q=0;q<c;q++){let v=b.d[r]((a.byteOffset||0)+k*st+q*sz);if(!raw&&a.normalized)v=Math.max(-1,v/mx);o[k*c+q]=v}return o}
const want=process.argv.slice(2).map(Number);
const O={};for(const m of want){const nd=j.nodes.find(q=>q.mesh===m),e=nd.extensions?.EXT_mesh_gpu_instancing;const t=acc(e.attributes.TRANSLATION),r=acc(e.attributes.ROTATION),s=acc(e.attributes.SCALE);O[m]={t:[...t],r:[...r],s:[...s]};console.log(m,s.length/3,s[0].toFixed(2),[...t.slice(0,9)].map(v=>v.toFixed(1)).join(' '))}fs.writeFileSync('/tmp/land/inst.json',JSON.stringify(O));
