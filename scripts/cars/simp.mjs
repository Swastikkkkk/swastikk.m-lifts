// node simp.mjs in.bin out.bin ratioTarget error : simplify with seams kept, then order for the vertex cache
import fs from 'fs';import {createRequire} from 'module';const {MeshoptSimplifier:S,MeshoptEncoder:E}=createRequire('/home/user/swarm/g-work/node/')('meshoptimizer');await S.ready;await E.ready;
const b=fs.readFileSync(process.argv[2]),u=new Uint32Array(b.buffer.slice(b.byteOffset,b.byteOffset+8)),nv=u[0],ni=u[1];let p=8;const take=(T,n)=>{const a=new T(b.buffer.slice(b.byteOffset+p,b.byteOffset+p+n*4));p+=n*4;return a};
const pos=take(Float32Array,nv*3),att=take(Float32Array,nv*4),idx=take(Uint32Array,ni);const tgt=+process.argv[4]*3,err=+process.argv[5],nw=+(process.argv[6]||.25);
const [o,e]=S.simplifyWithAttributes(idx,pos,3,att,4,[nw,nw,nw,nw*.35],null,Math.min(tgt,ni),err,['ErrorAbsolute']);
const h=Buffer.alloc(4);h.writeUInt32LE(o.length);fs.writeFileSync(process.argv[3],Buffer.concat([h,Buffer.from(o.buffer,o.byteOffset,o.byteLength)]));console.log('simplified',ni/3,'->',o.length/3,'err',e.toFixed(5));
