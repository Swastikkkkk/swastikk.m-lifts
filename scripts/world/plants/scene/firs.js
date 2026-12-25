/* window.fir(i): group in tree space (metres, origin at trunk base), twigs merged per texture */
window.FT=[[13,[14,15,16,17,18,19,20]],[31,[32,33,34,35,36,37,38]],[48,[49,50,51,52,53,54,55]],[66,[67,68,69,70,71]],[83,[84,85,86,87,88]]];
window.TW={32:14,33:15,34:16,35:17,36:18,37:19,38:20,49:14,50:15,51:16,52:17,53:18,54:19,55:20};
window.fir=async(i,sel=0)=>{const INST=window.INST||(window.INST=await (await fetch('/inst.json')).json());const [tm,tw]=FT[i],A=INST[tm],M=k=>{const o=new T.Object3D();o.position.fromArray(A.t,k*3);o.quaternion.fromArray(A.r,k*4);o.scale.fromArray(A.s,k*3);o.updateMatrix();return o.matrix.clone()};
 const s=A.s[sel*3],inv=M(sel).invert(),G=new T.Group(),sc=new T.Matrix4().makeScale(s,s,s);
 for(let k=0;k<META[tm].prims.length;k++)G.add(await loadPrim(tm,k,s));
 const list=[];const n=A.t.length/3;
 for(const t of tw){const I=INST[t],me=await loadPrim(TW[t]||t,0,1);for(let q=0;q<I.s.length/3;q++){let b=0,bd=1e9;for(let k=0;k<n;k++){const d=(I.t[q*3]-A.t[k*3])**2+(I.t[q*3+2]-A.t[k*3+2])**2;if(d<bd){bd=d;b=k}}if(b!==sel)continue;
   const o=new T.Object3D();o.position.fromArray(I.t,q*3);o.quaternion.fromArray(I.r,q*4);o.scale.fromArray(I.s,q*3);o.updateMatrix();list.push([me.geometry,sc.clone().multiply(inv).multiply(o.matrix),me.material])}}
 const by=new Map();for(const [g,m,mt] of list){let L=by.get(mt);if(!L)by.set(mt,L=[]);L.push([g,m])}
 let mt0=[...by.keys()][0];let nv=0,ni=0;for(const [g] of list){nv+=g.attributes.position.count;ni+=g.index.count}
 const P=new Float32Array(nv*3),N=new Float32Array(nv*3),U=new Float32Array(nv*2),X=new Uint32Array(ni),ID=new Float32Array(nv),v=new T.Vector3(),nm=new T.Matrix3();let a=0,b=0,id=0;
 for(const [g,m] of list){nm.getNormalMatrix(m);const p=g.attributes.position,q=g.attributes.normal,u=g.attributes.uv;for(let k=0;k<p.count;k++){v.fromBufferAttribute(p,k).applyMatrix4(m).toArray(P,(a+k)*3);v.fromBufferAttribute(q,k).applyMatrix3(nm).normalize().toArray(N,(a+k)*3);U[(a+k)*2]=u.getX(k);U[(a+k)*2+1]=u.getY(k);ID[a+k]=id}
   for(let k=0;k<g.index.count;k++)X[b+k]=g.index.array[k]+a;a+=p.count;b+=g.index.count;id++}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(N,3));g.setAttribute('uv',new T.BufferAttribute(U,2));g.setAttribute('shade',new T.BufferAttribute(new Float32Array(nv).fill(1),1));g.setAttribute('id',new T.BufferAttribute(ID,1));g.setIndex(new T.BufferAttribute(X,1));g.name='twigs';
 const me=new T.Mesh(g,mt0);G.add(me);G.userData={twigs:list.length};
 const bb=new T.Box3().setFromObject(G);G.children.forEach(c=>c.geometry.translate(0,-bb.min.y,0));console.log('fir',i,list.length,'twigs',ni/3|0,'tris',(bb.max.y-bb.min.y).toFixed(1),'m');return G};
