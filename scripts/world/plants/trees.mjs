/* Four scanned trees (Poly Haven, Pine Forest) boiled down to what the game draws up close: the real trunk line and
   branches, simplified, and where each tuft of needles sits and which way it grows. Writes trees.bin.
   Needs the decoded scene from extract step (m/, inst.json) and the bake page; see README of this folder. */
import {start} from '/tmp/land/bk.mjs';import fs from 'fs';
const {MeshoptSimplifier:MS}=await import('/tmp/land/npm/node_modules/meshoptimizer/meshopt_simplifier.module.js');await MS.ready;
const {p,end}=await start();await p.addScriptTag({path:'/tmp/land/firs.js'});
const WANT=[['fir',0,120],['fir',2,130],['pine',138,11.6,130],['pine',136,8,120]],OUT=[];
for(const w of WANT){const r=await p.evaluate(async w=>{
  const enc=a=>{const u=new Uint8Array(a.buffer,a.byteOffset,a.byteLength);let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode.apply(0,u.subarray(i,i+32768));return btoa(s)};
  let G;if(w[0]==='fir')G=await fir(w[1]);else{G=new T.Group();for(let k=0;k<3;k++)G.add(await loadPrim(w[1],k,w[2]));const b=new T.Box3().setFromObject(G);G.children.forEach(c=>c.geometry.translate(0,-b.min.y,0))}
  const by=q=>G.children.find(c=>q.test(c.geometry.name)).geometry,tw=G.children.find(c=>/twig/.test(c.geometry.name)).geometry,bark=by(/bark/),trunk=by(/trunk/);
  /* one entry per twig: centre, reach from its foot */
  const P=tw.attributes.position.array,I=tw.index.array,n=P.length/3,u=new Int32Array(n).map((_,i)=>i),f=a=>{while(u[a]!==a){u[a]=u[u[a]];a=u[a]}return a};for(let i=0;i<I.length;i+=3){const a=f(I[i]);u[f(I[i+1])]=a;u[f(I[i+2])]=a}
  const C=new Map();for(let i=0;i<n;i++){const r=f(i);let c=C.get(r);if(!c)C.set(r,c=[0,0,0,0]);c[0]+=P[i*3];c[1]+=P[i*3+1];c[2]+=P[i*3+2];c[3]++}
  const L=[...C.values()].filter(c=>c[3]>3).map(c=>[c[0]/c[3],c[1]/c[3],c[2]/c[3],c[3]]);
  return {bp:enc(bark.attributes.position.array),bu:enc(bark.attributes.uv.array),bi:enc(bark.index.array),tp:enc(trunk.attributes.position.array),tw:L}},w);
 const F=(s,C)=>{const b=Buffer.from(s,'base64');return new C(b.buffer.slice(b.byteOffset,b.byteOffset+b.length))},bp=F(r.bp,Float32Array),bu=F(r.bu,Float32Array),bi=F(r.bi,Uint32Array),tp=F(r.tp,Float32Array);
 /* trunk: centre and girth every so often up the scan */
 let top=0;for(let i=1;i<tp.length;i+=3)top=Math.max(top,tp[i]);const TR=[];for(const t of [0,.012,.03,.07,.15,.3,.5,.75,1]){const y=top*t,e=Math.max(.12,top*.03),S=[];for(let i=0;i<tp.length;i+=3)if(Math.abs(tp[i+1]-y)<e)S.push([tp[i],tp[i+2]]);if(S.length<4)continue;const cx=S.reduce((a,b)=>a+b[0],0)/S.length,cz=S.reduce((a,b)=>a+b[1],0)/S.length,rr=S.map(q=>Math.hypot(q[0]-cx,q[1]-cz)).sort((a,b)=>a-b)[S.length>>1];TR.push([cx,y,cz,rr])}
 /* branches: weld by position, simplify, keep the photo's own mapping */
 const [si]=MS.simplify(bi,bp,3,1500*3,.06,[]),[s2]=[si],rm=new Map(),V=[],U=[],X=[];for(const i of s2){let k=rm.get(i);if(k===undefined){k=V.length/3;rm.set(i,k);V.push(bp[i*3],bp[i*3+1],bp[i*3+2]);U.push(bu[i*2],bu[i*2+1])}X.push(k)}
 /* tufts: k-means over the twigs */
 const K=w[w.length-1]===w[1]?120:w[w.length-1],A=r.tw;let sd=5;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647;let Q=Array.from({length:K},()=>A[rnd()*A.length|0].slice(0,3)),as=[];
 for(let it=0;it<14;it++){as=A.map(a=>{let b=0,d=1e9;for(let k=0;k<K;k++){const e=(a[0]-Q[k][0])**2+((a[1]-Q[k][1])*1.6)**2+(a[2]-Q[k][2])**2;if(e<d){d=e;b=k}}return b});Q=Q.map((q,k)=>{const M=A.filter((_,i)=>as[i]===k);return M.length?[0,1,2].map(j=>M.reduce((s,a)=>s+a[j],0)/M.length):q})}
 const cards=Q.map((q,k)=>{const M=A.filter((_,i)=>as[i]===k);if(!M.length)return null;const d=M.map(a=>Math.hypot(a[0]-q[0],a[1]-q[1],a[2]-q[2])).sort((a,b)=>a-b);return [...q,d[d.length*.8|0]||.3,M.length]}).filter(Boolean);
 console.log(w.join(),'branches',X.length/3,'verts',V.length/3,'twigs',A.length,'tufts',cards.length,'trunk',TR.map(t=>t.map(v=>v.toFixed(2)).join('/')).join(' '),'tuft size',cards.map(c=>c[3]).sort((a,b)=>a-b)[cards.length>>1].toFixed(2));OUT.push({V,U,X,TR,cards})}
await end();
/* file: count, then per tree [nv ni nt nc] and int16 positions (mm*4), uv (/64), indices, trunk, tufts */
const q=[];const i16=a=>q.push(Buffer.from(Int16Array.from(a,v=>Math.max(-32767,Math.min(32767,Math.round(v)))).buffer));i16([OUT.length]);
for(const o of OUT){let ul=Infinity,vl=Infinity;for(let i=0;i<o.U.length;i+=2){ul=Math.min(ul,o.U[i]);vl=Math.min(vl,o.U[i+1])}ul=Math.floor(ul);vl=Math.floor(vl);i16([o.V.length/3,o.X.length,o.TR.length,o.cards.length]);i16(o.V.map(v=>v*1000));i16(o.U.map((v,i)=>(v-(i%2?vl:ul))*1000));i16(o.X);i16(o.TR.flat().map(v=>v*1000));i16(o.cards.flatMap(c=>c.slice(0,4)).map(v=>v*1000))}
fs.writeFileSync('/home/user/sw3/land/public/assets/world/trees.bin',Buffer.concat(q));console.log(Buffer.concat(q).length);
