/* Turns the glTF "Car Concept" (see docs/CARS.md) into the two small files the game loads.
     cd <a folder with @gltf-transform/core @gltf-transform/extensions meshoptimizer sharp three@0.128 three-mesh-bvh@0.5>
     node build.mjs CarConcept.glb <out folder>
   Writes car.bin (about 70k triangles on the road), car-lo.bin (about 15k) and tread.webp.
   The container is the one carBin() in public/engines/drive.js reads. */
import fs from 'fs';import {createRequire} from 'module';import {pathToFileURL} from 'url';
const rq=createRequire(process.cwd()+'/x.js'),use=n=>import(pathToFileURL(rq.resolve(n)));
const {NodeIO}=await use('@gltf-transform/core'),{ALL_EXTENSIONS}=await use('@gltf-transform/extensions'),{MeshoptSimplifier:MS,MeshoptEncoder:ME}=await use('meshoptimizer'),sharp=(await use('sharp')).default;
const THREE=await import(pathToFileURL(process.cwd()+'/node_modules/three/build/three.module.js')),{MeshBVH}=await import(pathToFileURL(process.cwd()+'/node_modules/three-mesh-bvh/build/index.module.js'));
await MS.ready;await ME.ready;
const [,,SRC,OUT]=process.argv,doc=await new NodeIO().registerExtensions(ALL_EXTENSIONS).read(SRC),root=doc.getRoot();

/* the concept is wider than any road car and sits forward of its own origin: narrow it a little and centre the axles */
const SX=.925,ZC=.0875,Y0=0;
/* where each part goes. gloss ids index CARLUT in drive.js */
const ID={paint2:30,black:31,mech:32,inner:33,hard:34,mirror:14,sig:35,rimK:36,rimC:22,disc:24};
const MAT=m=>/^Paint 1/.test(m)?['paint']:/^Paint 2/.test(m)?['gloss',ID.paint2]:/^Glass/.test(m)?['glass']:/^Brakelight/.test(m)?['tail']:/^Headlight/.test(m)?['drl']:/^Signal/.test(m)?['rev']:
  /^Interior 3/.test(m)?['seat']:/^(Interior|Floormat|Panel|Dashboard)/.test(m)?['gloss',ID.inner]:/^Mechanical/.test(m)?['gloss',ID.mech]:/^Hardware/.test(m)?['gloss',ID.hard]:/^Mirror/.test(m)?['gloss',ID.mirror]:
  /^Rim1/.test(m)?['gloss',ID.rimK]:/^Rim2/.test(m)?['gloss',ID.rimC]:/^Disc/.test(m)?['gloss',ID.disc]:/^Brake$/.test(m)?['paint']:m===''?['gloss',ID.black]:null;
/* never seen from outside, or carrying a maker's mark */
const DROP=/Pedal|Floormats|Emblem|^License|DoorR0[56]|DoorL0[56]|^Engine|^Axles|SteeringHandle|SteeringDash$|HoodInterior02/;
/* how much of each part's detail to keep: [near, far], as a share of its triangles, with the largest error allowed in metres */
const KEEP=n=>/Wipers$/.test(n)?[.035,.004]:/^Interior(Seats|Cage|Pillar)/.test(n)?[.17,.04]:/^Interior/.test(n)?[.14,.035]:/^BodyPanelsColor2/.test(n)?[.36,.05]:/HoodInterior|Gasket|TaillightsPanels|WipersBase/.test(n)?[.35,.08]:/Window|Windshield|Rearwindow/.test(n)?[.45,.10]:
  /RoofPanel/.test(n)?[.35,.08]:/Topgrill/.test(n)?[.6,.12]:/Rim$/.test(n)?[.30,.075]:/BrakePad/.test(n)?[.22,.03]:/Disc/.test(n)?[.5,.12]:/^Body/.test(n)?[.74,.11]:[.5,.1];

const parts=[];   // {body,g,id,name,P,N,I}
const mat4=n=>new THREE.Matrix4().fromArray(n.getWorldMatrix());
function grab(node,m,body){const nm=new THREE.Matrix3().getNormalMatrix(m),v=new THREE.Vector3();
  node.getMesh().listPrimitives().forEach(p=>{const q=MAT(p.getMaterial().getName());if(!q)return;
    const a=p.getAttribute('POSITION').getArray(),b=p.getAttribute('NORMAL').getArray(),P=new Float32Array(a.length),N=new Float32Array(a.length);
    for(let i=0;i<a.length;i+=3){v.set(a[i],a[i+1],a[i+2]).applyMatrix4(m).toArray(P,i);v.set(b[i],b[i+1],b[i+2]).applyMatrix3(nm).normalize().toArray(N,i)}
    parts.push({body,g:q[0],id:q[1]||0,name:node.getName(),P,N,I:Uint32Array.from(p.getIndices().getArray())})})}
const fit=new THREE.Matrix4().makeScale(SX,1,1).multiply(new THREE.Matrix4().makeTranslation(0,Y0,-ZC));
root.listNodes().forEach(n=>{if(!n.getMesh()||DROP.test(n.getName())||!n.getName()&&!/^Wheel/.test(n.getParentNode()?.getName()||''))return;let w=n,wh=null;while(w){if(/^Wheel(Front|Rear)[LR]$/.test(w.getName()))wh=w;w=w.getParentNode&&w.getParentNode()}
  if(!wh){grab(n,fit.clone().multiply(mat4(n)),'car');return}
  if(wh.getName()!=='WheelRearL')return;                        // all four wheels are the same: keep one, at its own hub
  const loc=mat4(wh).invert().multiply(mat4(n));
  if(/BrakePad/.test(n.getName()))grab(n,loc,'cal');else if(n.getName())grab(n,loc,'wheel')});

const tri=a=>a.reduce((s,p)=>s+p.I.length/3,0);
console.log('kept parts',parts.length,'triangles',tri(parts));

/* weld what is really one vertex, then thin it out without letting the reflections bend */
function weld(p){const map=new Map(),P=[],N=[],R=new Uint32Array(p.P.length/3);
  for(let i=0;i<R.length;i++){const k=[p.P[i*3],p.P[i*3+1],p.P[i*3+2]].map(x=>Math.round(x*2e4)).join()+'|'+[p.N[i*3],p.N[i*3+1],p.N[i*3+2]].map(x=>Math.round(x*50)).join();let j=map.get(k);if(j===undefined){j=P.length/3;map.set(k,j);P.push(p.P[i*3],p.P[i*3+1],p.P[i*3+2]);N.push(p.N[i*3],p.N[i*3+1],p.N[i*3+2])}R[i]=j}
  const I=[];for(let i=0;i<p.I.length;i+=3){const a=R[p.I[i]],b=R[p.I[i+1]],c=R[p.I[i+2]];if(a!==b&&b!==c&&a!==c)I.push(a,b,c)}
  return {...p,P:new Float32Array(P),N:new Float32Array(N),I:new Uint32Array(I)}}
function compact(p){const map=new Int32Array(p.P.length/3).fill(-1),P=[],N=[],I=new Uint32Array(p.I.length);p.I.forEach((v,k)=>{if(map[v]<0){map[v]=P.length/3;P.push(p.P[v*3],p.P[v*3+1],p.P[v*3+2]);N.push(p.N[v*3],p.N[v*3+1],p.N[v*3+2])}I[k]=map[v]});return {...p,P:new Float32Array(P),N:new Float32Array(N),I}}
function thin(p,lod){const wp=/Wipers$/.test(p.name),shell=p.g==='paint'&&p.body==='car',k=KEEP(p.name)[lod],want=Math.max(36,Math.floor(p.I.length/3*k)*3),err=lod?.03:wp?.02:.006,w=lod?.12:wp?.02:.35;
  let [I]=MS.simplifyWithAttributes(p.I,p.P,3,p.N,3,[w,w,w],null,want,err,shell&&!lod?['ErrorAbsolute','LockBorder']:['ErrorAbsolute']);
  if(wp&&!lod&&I.length>want*1.5)[I]=MS.simplifySloppy(I,p.P,3,null,want,.05,[]);
  if(lod&&I.length>want*1.5){try{[I]=MS.simplifySloppy(I,p.P,3,null,want,.05,[])}catch(e){[I]=MS.simplify(p.I,p.P,3,want,.08,['ErrorAbsolute'])}}
  return compact({...p,I})}

/* our own number plates, back and front, slightly thick */
function plate(y,z,tilt,s){const P=[],N=[],I=[],m=new THREE.Matrix4().makeRotationX(tilt).setPosition(0,y,z),v=new THREE.Vector3(),W=.255,H=.056,X=9;
  for(let i=0;i<=X;i++)for(let j=0;j<2;j++){v.set(-W+2*W*i/X,j?H:-H,0).applyMatrix4(m);P.push(v.x,v.y,v.z);v.set(0,0,s).transformDirection(m);N.push(v.x,v.y,v.z);if(i<X&&!j){const a=i*2;s>0?I.push(a,a+2,a+1,a+1,a+2,a+3):I.push(a,a+1,a+2,a+1,a+3,a+2)}}
  return {body:'car',g:'plate',id:0,name:'plate',P:new Float32Array(P),N:new Float32Array(N),I:new Uint32Array(I)}}
const PLATES=[plate(+process.env.RY||.335,+process.env.RZ||-1.945-ZC,+process.env.RT||-.10,-1),plate(+process.env.FY||.30,+process.env.FZ||2.425-ZC,+process.env.FT||-.05,1)];

/* the concept has no lamps you can see from straight behind, so it gets a light bar: a black glass strip laid on the
   tail exactly where its own surface runs, with one red line inside it that thickens towards the corners */
function lightBar(src){const L=src.filter(p=>p.g==='paint'&&p.body==='car'),n=L.reduce((s,p)=>s+p.I.length,0),pos=new Float32Array(n*3),nor=new Float32Array(n*3);let o=0;
  L.forEach(p=>p.I.forEach(v=>{for(let c=0;c<3;c++){pos[o]=p.P[v*3+c];nor[o++]=p.N[v*3+c]}}));
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));const bvh=new MeshBVH(g),ray=new THREE.Ray(),T=new THREE.Triangle(),B=new THREE.Vector3(),A=[0,1,2].map(()=>new THREE.Vector3());
  const hit=(x,y)=>{ray.origin.set(x,y,-4);ray.direction.set(0,0,1);const h=bvh.raycastFirst(ray,THREE.DoubleSide);if(!h)return null;const I=g.index.array,k=h.faceIndex*3,v=new THREE.Vector3();A.forEach((q,i)=>q.fromArray(pos,I[k+i]*3));T.set(...A).getBarycoord(h.point,B);
    [B.x,B.y,B.z].forEach((w,i)=>v.addScaledVector(new THREE.Vector3().fromArray(nor,I[k+i]*3),w));v.normalize();if(v.z>0)v.negate();return [h.point.clone(),v]};
  const strip=(half,rows,off,grp,id,name,W)=>{const X=64,P=[],N=[],I=[];let k=0,ok=[];for(let i=0;i<=X;i++){const x=-W+2*W*i/X,q=[];for(let j=0;j<=rows;j++){const y=BARY(x)+half(x)*(j/rows*2-1);q.push(hit(x,y))}
      const good=q.every(Boolean);ok.push(good);q.forEach(h=>{const p=good?h[0].clone().addScaledVector(h[1],off):new THREE.Vector3(),m=good?h[1]:new THREE.Vector3(0,0,-1);P.push(p.x,p.y,p.z);N.push(m.x,m.y,m.z)});
      if(i&&ok[i]&&ok[i-1])for(let j=0;j<rows;j++){const a=(i-1)*(rows+1)+j,b=a+rows+1;I.push(a,a+1,b,a+1,b+1,b)}}
    return {body:'car',g:grp,id,name,P:new Float32Array(P),N:new Float32Array(N),I:new Uint32Array(I)}};
  const BARY=x=>.775+.018*(x/.9)**2,e=x=>Math.min(1,Math.sqrt(Math.max(0,1-Math.abs(x)/.901))*3.2);
  return [strip(x=>(.030+.010*Math.abs(x/.9)**3)*Math.max(.12,e(x)),3,.0025,'gloss',ID.paint2,'BarGlass',.90),strip(x=>.0085+.0095*Math.abs(x/.86)**4,1,.0045,'tail',0,'BarLamp',.862)]}

/* occlusion: how much open sky a point sees past the rest of the car and the road under it */
function occlude(list,ground){const src=list.filter(p=>p.g!=='glass'),n=src.reduce((s,p)=>s+p.I.length,0),pos=new Float32Array(n*3+(ground?18:0));let o=0;
  src.forEach(p=>p.I.forEach(v=>{pos[o++]=p.P[v*3];pos[o++]=p.P[v*3+1];pos[o++]=p.P[v*3+2]}));
  if(ground)pos.set([-9,0,-9, -9,0,9, 9,0,-9, 9,0,-9, -9,0,9, 9,0,9],o);
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));const bvh=new MeshBVH(g),RN=+process.env.RAYS||144,D=[];
  for(let i=0;i<RN;i++){const u=(i+.5)/RN,a=i*2.399963,r=Math.sqrt(u);D.push([r*Math.cos(a),Math.sqrt(1-u),r*Math.sin(a)])}
  const ray=new THREE.Ray(),T=new THREE.Vector3(),B=new THREE.Vector3(),Nn=new THREE.Vector3(),gt=ground?n/3:1e9;
  list.forEach(p=>{const cnt=p.P.length/3;p.A=new Uint8Array(cnt);for(let i=0;i<cnt;i++){Nn.fromArray(p.N,i*3);T.set(Math.abs(Nn.y)<.9?0:1,Math.abs(Nn.y)<.9?1:0,0).cross(Nn).normalize();B.crossVectors(Nn,T);let s=0;
      for(const d of D){ray.origin.fromArray(p.P,i*3).addScaledVector(Nn,.004);ray.direction.set(0,0,0).addScaledVector(T,d[0]).addScaledVector(Nn,d[1]).addScaledVector(B,d[2]);
        const h=bvh.raycastFirst(ray,THREE.DoubleSide);if(!h)s+=1;else if(ground&&Math.floor(h.faceIndex)>=gt)s+=.42*Math.min(1,h.distance/1.2);else s+=Math.min(1,h.distance/2.2)*.5}
      p.A[i]=p.id===ID.mirror&&p.g==='gloss'?235:Math.round(255*Math.min(1,s/RN))}})}

const oct=(x,y,z)=>{const l=Math.abs(x)+Math.abs(y)+Math.abs(z)||1;x/=l;y/=l;if(z<0){const t=x;x=(1-Math.abs(y))*(t>=0?1:-1);y=(1-Math.abs(t))*(y>=0?1:-1)}return [x,y].map(q=>Math.max(-32767,Math.min(32767,Math.round(q*2047)*16)))};
function pack(bodies,file){const head=[],bufs=[];let off=0;const put=b=>{bufs.push(b);off+=b.length};
  for(const [n,list] of Object.entries(bodies)){let lo=[1e9,1e9,1e9],hi=-1e9;list.forEach(p=>{for(let i=0;i<p.P.length;i++)lo[i%3]=Math.min(lo[i%3],p.P[i])});list.forEach(p=>{for(let i=0;i<p.P.length;i++)hi=Math.max(hi,p.P[i]-lo[i%3])});
    const s=hi/65535,h={n,w:1,s,o:lo,p:[]};
    for(const g of ['paint','gloss','seat','glass','drl','tail','rev','plate']){const L=list.filter(p=>p.g===g);if(!L.length)continue;
      let nv=0;const P=[],N=[],A=[],M=[];let I=[];L.forEach(p=>{p.I.forEach(v=>I.push(v+nv));for(let i=0;i<p.P.length;i++){P.push(p.P[i]);N.push(p.N[i])}p.A.forEach(a=>{A.push(a);M.push(p.id)});nv+=p.P.length/3});
      if(nv>65535)throw new Error(g+' has '+nv+' vertices');
      /* vertex and index order the GPU and the compressor both like */
      const R=new Uint32Array(I),[map,uq]=ME.reorderMesh(R,true,true),J=Uint16Array.from(R)  /* reorderMesh rewrites R */;const q=new Uint16Array(uq*3),oc=new Int16Array(uq*2),ao=new Uint8Array(uq),mt=new Uint8Array(uq);
      for(let i=0;i<nv;i++){const k=map[i];if(k===0xffffffff)continue;for(let c=0;c<3;c++)q[k*3+c]=Math.round((P[i*3+c]-lo[c])/s);const e=oct(N[i*3],N[i*3+1],N[i*3+2]);oc[k*2]=e[0];oc[k*2+1]=e[1];ao[k]=A[i];mt[k]=M[i]}
      h.p.push([g,uq,J.length,off]);[q,oc,J,ao].forEach(b=>put(Buffer.from(b.buffer,b.byteOffset,b.byteLength)));if(g==='gloss')put(Buffer.from(mt));while(off%4)put(Buffer.alloc(1))}
    head.push(h)}
  let js=JSON.stringify(head);while((4+js.length)%4)js+=' ';const l=Buffer.alloc(4);l.writeUInt32LE(js.length);fs.writeFileSync(file,Buffer.concat([l,Buffer.from(js),...bufs]))}

const W=parts.map(weld);
[[0,'car.bin'],[1,'car-lo.bin']].forEach(([lod,f])=>{const L=W.map(p=>thin(p,lod)),car=L.filter(p=>p.body==='car').concat(PLATES.map(p=>({...p})),lightBar(W).map(p=>compact(weld(p)))),wheel=L.filter(p=>p.body==='wheel'),cal=L.filter(p=>p.body==='cal');
  /* the wheels stand in the arches while the body is measured */
  const tyre=new THREE.CylinderGeometry(.385,.385,.26,40,1).rotateZ(Math.PI/2),holes=[];[[1,1.4],[-1,1.4],[1,-1.4],[-1,-1.4]].forEach(([s,z])=>{const g=tyre.clone().translate(s*.98*SX,.385,z);holes.push({g:'tyre',P:g.attributes.position.array,N:g.attributes.normal.array,I:g.index.array})});
  occlude(car.concat(holes),true);
  const by=(a,k)=>a.reduce((o,p)=>(o[p[k]]=(o[p[k]]||0)+p.I.length/3,o),{});
  occlude(wheel,false);occlude(cal,false);console.log(f,'body',tri(car),JSON.stringify(by(car,'g')),'wheel',tri(wheel),'caliper',tri(cal),'on the road',tri(car)+4*(tri(wheel)+tri(cal)));
  if(process.env.V)console.log(Object.entries(by(car,'name')).sort((a,b)=>b[1]-a[1]).slice(0,40).map(x=>x.join(' ')).join('\n'));
  pack({concept:car,conceptW:wheel,conceptC:cal},OUT+'/'+f);console.log(fs.statSync(OUT+'/'+f).size)});
const tread=root.listMaterials().find(m=>m.getName()==='Tiretread').getNormalTexture();
await sharp(Buffer.from(tread.getImage())).resize(512,128).webp({quality:94}).toFile(OUT+'/tread.webp');console.log('tread',fs.statSync(OUT+'/tread.webp').size);
