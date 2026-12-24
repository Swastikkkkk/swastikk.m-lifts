/* The opening shot: a studio bar that becomes the bar in his photo.

   window.__introShot(intro)                 the photograph: where it sits, how it opens, how it settles
                                             into the hero tile. Works without WebGL.
   window.__introStage(canvas,{LOADING,fit}) the 3D bar: load(0..N) racks pairs, draw(0..1) is the pull.

   At draw(1) the 3D camera IS the camera that took public/assets/img/heroImg.jpg. PHOTO below was
   solved from about sixty points on the plates, shaft and knurl marks in the picture; the mean miss is
   1.2 px in 1600, so the two bars sit on top of each other at every screen size.
   three.js r128, no build step. */
(function(){
'use strict';
/* the photo: 1600 x 900. World: metres, x along the bar, y up, z towards the camera, origin at the
   middle of the bar at lockout. rv: world to camera, as an axis-angle vector. */
const PHOTO={w:1600,h:900,f:1235.664,cx:841.965,cy:441.578,
  pos:[-1.12238,-.10532,1.80038],rv:[-.173557,.565955,-.067233],
  bend:.0188,                          /* how far the ends hang below the middle, in metres */
  R:[.0246,.0073,-.0028],L:[-.0046,-.0085,-.0002], /* each loaded sleeve: tilt, turn, drop */
  bar:[[463,601],[1106,631]]};         /* the shaft in photo pixels: the seam the picture opens from */
const PI=Math.PI,clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v,mix=(a,b,k)=>a+(b-a)*k,sms=t=>{t=clamp(t);return t*t*(3-2*t)};

/* ---------- the photograph ---------- */
window.__introShot=function(intro){
  const $=s=>intro.querySelector(s),shot=$('#ishot'),img=$('#ipic'),scrim=$('#iscrim');
  const hero=document.querySelector('#top .hero-photo'),pic=document.querySelector('#top .hero-pic'),him=document.querySelector('#top img');
  let W=0,H=0,F=null,u=0,v=0;
  function measure(){
    W=intro.clientWidth;H=intro.clientHeight;
    const edge=hero?Math.max(6,Math.min(24,parseFloat(getComputedStyle(hero.parentNode).paddingLeft)||10)):10,rad=hero?parseFloat(getComputedStyle(hero).borderTopLeftRadius)||26:26;
    let s,x,y,w,h,r;
    if(W/H>=1.25){ /* wide: the picture fills the screen, hung from its top edge so his face is never cut */
      s=Math.max(W/PHOTO.w,H/PHOTO.h);x=(W-PHOTO.w*s)*.45;y=0;
      F={s,x,y,l:0,t:0,w:W,h:H,r:0,full:true};
    }else{ /* tall: a module under the number, wide enough to show the plates on both sides of him */
      const tx=$('.itext'),top=tx.offsetTop+tx.offsetHeight+Math.min(28,H*.03),foot=H-$('#skip').offsetTop+16;
      w=W-edge*2;s=Math.min(w/800,(H-top-foot)/PHOTO.h,.8);h=PHOTO.h*s;w=Math.min(w,PHOTO.w*s);
      const l=(W-w)/2,t=top+Math.max(0,(H-top-foot-h)*.42);
      F={s,x:l+w/2-782*s,y:t,l,t,w,h,r:rad,full:false};
      F.x=Math.min(l,Math.max(l+w-PHOTO.w*s,F.x));
    }
    intro.classList.toggle('full',F.full);
    img.style.width=PHOTO.w*F.s+'px';img.style.height=PHOTO.h*F.s+'px';
    paint();
  }
  /* where the hero tile and its picture are right now, so any width, zoom or scrollbar is right */
  function target(){
    const t=hero.getBoundingClientRect(),p=pic.getBoundingClientRect(),op=getComputedStyle(him).objectPosition.split(' ').map(parseFloat);
    const s=Math.max(p.width/PHOTO.w,p.height/PHOTO.h);
    return {s,x:p.left+(p.width-PHOTO.w*s)*op[0]/100,y:p.top+(p.height-PHOTO.h*s)*op[1]/100,l:t.left,t:t.top,w:t.width,h:t.height,r:parseFloat(getComputedStyle(hero).borderTopLeftRadius)||0,p};
  }
  function paint(){
    if(!F)return;
    let q=F;
    if(v>0&&hero&&pic&&him){const T=target(),k=v;q={};for(const n of ['s','x','y','l','t','w','h','r'])q[n]=mix(F[n],T[n],k);
      /* the hero's own fade into ink, growing in from the bottom of the frame */
      const p=T.p,m=(a,b)=>mix(a,b,k)+'px';scrim.style.cssText=`left:${m(F.l,p.left)};top:${m(F.y,p.top)};width:${m(F.w,p.width)};height:${m(PHOTO.h*F.s+3,p.height+2)};opacity:${sms(v/.45)}`}
    else scrim.style.opacity=0;
    img.style.transform=`translate3d(${q.x}px,${q.y}px,0) scale(${q.s/F.s})`;
    /* the seam runs along the bar; it opens up and down from there */
    if(u>=1||u<=0)shot.style.clipPath=`inset(${q.t}px ${W-q.l-q.w}px ${H-q.t-q.h}px ${q.l}px round ${q.r}px)`;
    else{
      const [a,b]=PHOTO.bar,m=(b[1]-a[1])/(b[0]-a[0]),line=x=>F.y+a[1]*F.s+(x-F.x-a[0]*F.s)*m,y0=line(0),y1=line(W);
      const up=u*(Math.max(y0,y1)-F.t+4),dn=u*(F.t+F.h-Math.min(y0,y1)+4);
      /* one clip, not two nested ones (those leave a hairline): the rounded frame as a polygon, cut by both edges */
      let P=[];for(let c=0;c<4;c++)for(let i=0;i<=(F.r?8:0);i++){const t=PI/2*(c+(F.r?i/8:0)),cx=c==0||c==3?F.l+F.w-F.r:F.l+F.r,cy=c<2?F.t+F.h-F.r:F.t+F.r;P.push([cx+Math.cos(t)*F.r,cy+Math.sin(t)*F.r])}
      const cut=(P,f)=>P.flatMap((p,i)=>{const n=P[(i+1)%P.length],d=f(p),e=f(n),o=d>=0?[p]:[];if(d*e<0){const k=d/(d-e);o.push([mix(p[0],n[0],k),mix(p[1],n[1],k)])}return o});
      P=cut(cut(P,p=>p[1]-line(p[0])+up),p=>line(p[0])+dn-p[1]);
      shot.style.clipPath=`polygon(${P.map(p=>p[0].toFixed(2)+'px '+p[1].toFixed(2)+'px').join()})`;
    }
    shot.style.visibility=u>0?'visible':'hidden';
  }
  measure();addEventListener('resize',measure);
  return {PHOTO,
    /** photo pixels to screen pixels: {s,x,y}, plus the frame the photo is cropped to */
    fit:()=>F,
    /** 0 closed, 1 the whole frame */
    open(k){u=k;paint()},
    /** 0 the opening shot, 1 exactly on the hero tile, which stays out of sight until stop() swaps it in */
    settle(k){v=k;if(hero)hero.style.visibility='hidden';paint()},
    canSettle:()=>!!(hero&&pic&&him&&hero.getBoundingClientRect().width>40),
    stop(){removeEventListener('resize',measure);if(hero)hero.style.visibility=''}};
};

/* ---------- the bar ---------- */
window.__introStage=function(cv,{LOADING,fit}){
  const T=window.THREE,V3=T.Vector3,L=.655,SHOULDER=.0249,RP=.225,HL=.862;
  const R=new T.WebGLRenderer({canvas:cv,alpha:true,antialias:true,powerPreference:'high-performance'});
  R.outputEncoding=T.sRGBEncoding;R.toneMapping=T.CustomToneMapping;
  /* a print-like curve: rolls the softbox off gently and keeps the rubber's colour deep (ACES bleaches yellow) */
  T.ShaderChunk.tonemapping_pars_fragment=T.ShaderChunk.tonemapping_pars_fragment.replace('vec3 CustomToneMapping( vec3 color ) { return color; }',
    'vec3 CustomToneMapping( vec3 color ) { color*=toneMappingExposure; color=mix(color,1.-.5*exp(-(color-.5)/.5),step(.5,color)); return pow(color,vec3(1.22)); }');
  const lin=c=>new T.Color(c).convertSRGBToLinear();
  const S=new T.Scene(),C=new T.PerspectiveCamera(30,1,.1,60);C.matrixAutoUpdate=false;

  /* a photo studio in five boxes: one big overhead softbox, two strips, black flags to give the steel an edge */
  {const E=new T.Scene(),bx=(w,h,d,x,y,z,c,i)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(i)}));m.position.set(x,y,z);m.lookAt(0,0,0);E.add(m)};
   const room=new T.Mesh(new T.SphereGeometry(12,24,16),new T.ShaderMaterial({side:T.BackSide,vertexShader:'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
     fragmentShader:'varying vec3 p;void main(){float y=p.y;vec3 c=mix(vec3(.30,.305,.315),vec3(.62,.63,.65),smoothstep(-.5,.9,y));c=mix(c,vec3(.16),smoothstep(-.12,-.02,y)*(1.-smoothstep(.02,.16,y))*.75);gl_FragColor=vec4(c,1.);\n#include <encodings_fragment>\n}'}));E.add(room);
   bx(7,4,.1,0,8,1.5,0xffffff,4.6);      /* overhead */
   bx(1.1,6,.1,-7,2.6,4.5,0xffffff,6);   /* strip, camera left */
   bx(.8,5,.1,7.5,2.4,1,0xffffff,5);     /* strip, right */
   bx(6,1,.1,0,2.2,-8,0xffffff,4);       /* rim from behind */
   bx(2.4,5,.1,-3.4,1.4,8,0x000000,1);bx(2.2,5,.1,5.2,1.2,7,0x050505,1);
   const pm=new T.PMREMGenerator(R),rt=pm.fromScene(E,.018,.1,40);S.environment=rt.texture;pm.dispose()}
  const key=new T.DirectionalLight(0xffffff,1.15);key.position.set(-1.6,3.4,2.2);S.add(key);
  const rim=new T.DirectionalLight(0xffffff,.7);rim.position.set(1.8,1.6,-2.6);S.add(rim);

  /* A solid turned round the x axis from a profile of [x, radius, shade]. Neighbouring faces
     blend into one smooth surface until the corner between them is sharper than about 40 degrees. */
  function lathe(prof,seg){
    const n=prof.length,fn=[];
    for(let i=0;i<n-1;i++){const dx=prof[i+1][0]-prof[i][0],dr=prof[i+1][1]-prof[i][1],l=Math.hypot(dx,dr)||1;fn.push([-dr/l,dx/l])}
    const pos=[],nor=[],col=[],idx=[];
    for(let i=0;i<n-1;i++){
      const nn=[[i-1,i],[i+1,i]].map(([o,me])=>{const a=fn[me],b=fn[o];if(!b||a[0]*b[0]+a[1]*b[1]<.76)return a;const x=a[0]+b[0],y=a[1]+b[1],l=Math.hypot(x,y);return [x/l,y/l]});
      const base=pos.length/3;
      for(let e=0;e<2;e++)for(let j=0;j<=seg;j++){const t=j/seg*PI*2,c=Math.cos(t),s=Math.sin(t),q=prof[i+e],k=q[2]==null?1:q[2];
        pos.push(q[0],q[1]*c,q[1]*s);nor.push(nn[e][0],nn[e][1]*c,nn[e][1]*s);col.push(k,k,k)}
      for(let j=0;j<seg;j++){const a=base+j,b=a+seg+1;idx.push(a,a+1,b,a+1,b+1,b)}
    }
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));
    g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setIndex(idx);return g;
  }
  const arc=(cx,cy,r,a0,a1,n,k)=>Array.from({length:n+1},(_,i)=>{const a=mix(a0,a1,i/n);return [cx+Math.cos(a)*r,cy+Math.sin(a)*r,k]});

  /* a bumper plate, its inner side on x=0: rounded tread, lip, dished face, one raised ring, hub boss */
  function plateGeo(t,r){
    const e=.008,half=[[t-.0062,.0435,.45],[t-.0052,.050,.72],[t-.0048,.058,.9],[t-.0044,.105,1],[t-.0040,.1105,.8],
      [t-.0022,.1125,1.1],[t-.0016,.1145,1.14],[t-.0022,.1165,1.1],[t-.0066,.1205,.74],[t-.0070,.127,1],[t-.0070,.203,1],[t-.0064,.2075,.76],[t-.0012,.2105,.98],[t,.2125,1.06]].map(q=>[q[0],q[1]*r/.225,q[2]]);
    const edge=arc(t-e,r-e,e,0,PI/2,6,1);
    const side=[...half,...edge];
    const a=side.map(q=>[t-q[0],q[1],q[2]]),b=side.slice().reverse();
    return lathe([...a,...b],112);
  }
  const mat=(c,o)=>new T.MeshStandardMaterial(Object.assign({color:lin(c),roughness:.5,metalness:0,vertexColors:true},o));
  const chrome=mat(0xc9ccd1,{roughness:.2,metalness:1,envMapIntensity:1.15}),satin=mat(0xb4b7bc,{roughness:.34,metalness:1,envMapIntensity:1.1}),black=mat(0x17181b,{roughness:.42});

  /* plates: one instanced mesh per kind, so a full bar is a handful of draw calls */
  const N=LOADING.length,kinds=new Map(),plates=[];let off=SHOULDER;
  LOADING.forEach(([kg,t,r,c,ink],i)=>{
    const id=kg+'/'+t;if(!kinds.has(id))kinds.set(id,{kg,t,r,c,ink:ink||'#fff',n:0});const k=kinds.get(id);
    for(const sgn of [-1,1])plates.push({k,at:k.n++,i,sgn,home:off,t});
    off+=t});
  const stackEnd=off;
  const font=getComputedStyle(document.body).fontFamily||'sans-serif';
  kinds.forEach(k=>{
    k.mesh=new T.InstancedMesh(plateGeo(k.t,k.r),mat(k.c,{roughness:.46,envMapIntensity:.92}),k.n);
    k.hub=new T.InstancedMesh(lathe([[-.0008+.0035,.0252,.5],[.0035,.029,.8],[.0035,.0425,1],[.0052,.0445,.6],[k.t-.0052,.0445,.6],[k.t-.0035,.0425,1],[k.t-.0035,.029,.8],[k.t-.0035,.0252,.5]],40),satin,k.n);
    k.seam=new T.InstancedMesh(new T.CylinderGeometry(k.r-.0048,k.r-.0048,.0095,96,1,true).rotateZ(PI/2),new T.MeshBasicMaterial({color:0x050506}),k.n);
    /* the weight, printed where the real plates carry it. Nothing else is: no maker's name. */
    const c=document.createElement('canvas');c.width=c.height=1024;const x=c.getContext('2d');x.translate(512,512);
    x.fillStyle=k.ink;x.textAlign='center';x.textBaseline='middle';x.font=`700 64px ${font}`;if('letterSpacing' in x)x.letterSpacing='-1px';
    for(const a of [0,PI]){x.save();x.rotate(a);x.translate(-368,0);x.fillText(k.kg+'KG',0,3);x.restore()}
    const tx=new T.CanvasTexture(c);tx.encoding=T.sRGBEncoding;tx.anisotropy=Math.min(8,R.capabilities.getMaxAnisotropy());
    const ring=new T.RingGeometry(.1215*k.r/.225,.202*k.r/.225,72,1),uv=ring.attributes.uv,p=ring.attributes.position;
    for(let i=0;i<p.count;i++)uv.setXY(i,.5+p.getX(i)/(2*k.r),.5+p.getY(i)/(2*k.r));
    k.print=new T.InstancedMesh(ring,new T.MeshStandardMaterial({map:tx,transparent:true,roughness:.6,envMapIntensity:.8,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,depthWrite:false}),k.n*2);
    for(const m of [k.mesh,k.hub,k.print,k.seam]){m.frustumCulled=false;S.add(m)}
  });

  /* sleeves with their shoulder rings, and the collars that close them */
  const sleeveG=lathe([[-.0005,.0142,.35],[-.0005,.036,.9],[.002,.0388,1.05],[.004,.0398,1],[SHOULDER-.004,.0398,1],[SHOULDER-.001,.0385,.7],[SHOULDER,.0255,.5],[SHOULDER+.001,.0249,.8],[.474,.0249,1],[.477,.0235,1.05],[.478,.021,1],[.478,.0125,1],[.4745,.0115,.5],[.4745,.0001,.7]],44);
  const collarG=lathe([[0,.0255,.6],[0,.040,.9],[.0025,.0432,1],[.0165,.0432,1],[.0185,.0405,.6],[.0215,.0405,.6],[.0235,.0432,1],[.0375,.0432,1],[.040,.040,1],[.040,.0255,.6]],44);
  const sleeves=[-1,1].map(()=>{const m=new T.Mesh(sleeveG,chrome);S.add(m);return m}),collars=[-1,1].map(()=>{const m=new T.Mesh(collarG,black);S.add(m);return m});
  [...sleeves,...collars].forEach(m=>{m.matrixAutoUpdate=false;m.frustumCulled=false});

  /* the shaft: one tube, 29 mm, bent as a whole. Knurled where a bar is knurled, with its ring marks. */
  const K=[[-L,1],[-.4575,0],[-.4525,1],[-.215,0],[-.06,1],[.06,0],[.215,1],[.4525,0],[.4575,1],[L,0]],xs=[];
  for(let z=0;z<K.length-1;z++){const [a,kn]=K[z],b=K[z+1][0],n=Math.max(2,Math.ceil((b-a)/.022));for(let i=0;i<=n;i++)xs.push([mix(a,b,i/n),kn,i===n])}
  const SEG=26,sg=new T.BufferGeometry(),sp=new Float32Array(xs.length*(SEG+1)*3),sn=new Float32Array(sp.length),su=[],sc=[],si=[[],[]];
  xs.forEach(([x,kn,last],i)=>{for(let j=0;j<=SEG;j++){su.push(x/.0135,j/SEG*6);const q=Math.abs(x)>L-.02?mix(1,.55,(Math.abs(x)-L+.02)/.02):1;sc.push(q,q,q)}
    if(!last)for(let j=0;j<SEG;j++){const a=i*(SEG+1)+j,b=a+SEG+1;si[kn].push(a,a+1,b,a+1,b+1,b)}});
  sg.setAttribute('position',new T.BufferAttribute(sp,3));sg.setAttribute('normal',new T.BufferAttribute(sn,3));sg.setAttribute('uv',new T.Float32BufferAttribute(su,2));sg.setAttribute('color',new T.Float32BufferAttribute(sc,3));
  sg.setIndex([...si[0],...si[1]]);sg.addGroup(0,si[0].length,0);sg.addGroup(si[0].length,si[1].length,1);
  const kc=document.createElement('canvas');kc.width=kc.height=64;{const x=kc.getContext('2d'),d=x.createImageData(64,64);
    for(let j=0;j<64;j++)for(let i=0;i<64;i++){const a=Math.abs(((i+j)/16)%1-.5)*2,b=Math.abs((((i-j)/16)%1+1)%1-.5)*2,h=Math.min(a,b),v=176+79*Math.min(1,h*1.7),o=(j*64+i)*4;d.data[o]=d.data[o+1]=d.data[o+2]=v;d.data[o+3]=255}x.putImageData(d,0,0)}
  const kt=new T.CanvasTexture(kc);kt.wrapS=kt.wrapT=T.RepeatWrapping;kt.anisotropy=8;
  const knurl=mat(0xb2b5ba,{roughness:.36,metalness:1,map:kt,bumpMap:kt,bumpScale:.0009});
  const shaft=new T.Mesh(sg,[chrome,knurl]);shaft.frustumCulled=false;S.add(shaft);
  const CS=Array.from({length:SEG+1},(_,j)=>[Math.cos(j/SEG*PI*2),Math.sin(j/SEG*PI*2)]);
  function bendShaft(y,b){let o=0;
    for(const [x] of xs){const q=x/L,yy=y-b*q*q,a=Math.atan(-2*b*q/L),ca=Math.cos(a),sa=Math.sin(a);
      for(let j=0;j<=SEG;j++){const c=CS[j][0],s=CS[j][1];sn[o]=-sa*c;sn[o+1]=ca*c;sn[o+2]=s;sp[o]=x-sa*c*.0145;sp[o+1]=yy+ca*c*.0145;sp[o+2]=s*.0145;o+=3}}
    sg.attributes.position.needsUpdate=sg.attributes.normal.needsUpdate=true}

  /* The floor is one quad: a white lifting platform and the bar's soft shadow, both worked out per
     pixel (a blurred rectangle has an exact formula), so there is no shadow map to pay for. */
  const fl=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,
    uniforms:{a:{value:1},h:{value:0},st:{value:new T.Vector4(0,0,0,0)}},
    vertexShader:'varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`varying vec2 p;uniform float a,h;uniform vec4 st;
      float e(float x){float s=sign(x),v=abs(x);v=1.+(.278393+(.230389+.078108*v*v)*v)*v;v*=v;return s-s/(v*v);}
      float box(vec2 q,vec2 lo,vec2 hi,float s){vec2 u=(hi-q)/(s*1.414),v=(lo-q)/(s*1.414);return .25*(e(u.x)-e(v.x))*(e(u.y)-e(v.y));}
      float rr(vec2 q,vec2 b,float r){vec2 d=abs(q)-b+r;return length(max(d,0.))+min(max(d.x,d.y),0.)-r;}
      void main(){
        float s=0.,on=step(.001,st.y-st.x);
        for(int i=0;i<2;i++){float g=i==0?-1.:1.;vec2 q=vec2(p.x*g,p.y);
          s+=on*(.62*box(q,vec2(st.x,-.035),vec2(st.y,.04),.022+h*.5)+.42*box(q,vec2(st.x-.02,-.17),vec2(st.y+.02,.12),.085+h*.55))/(1.+h*3.2);}
        s+=.10*box(p,vec2(-1.13,-.05),vec2(1.13,.03),.05+h*.4)/(1.+h*3.);
        s=clamp(s,0.,.8)*a;
        float d=rr(p,vec2(1.46,.6),.07),w=fwidth(d),t=(1.-smoothstep(-w,w,d))*a*.96;
        s=max(s,.12*a*(1.-t)*exp(-max(d,0.)*9.)*step(0.,d));
        gl_FragColor=vec4(vec3(1.)*t*(1.-s)+vec3(.045,.048,.06)*s,1.-(1.-t)*(1.-s));
      }`,extensions:{derivatives:true}});
  const floor=new T.Mesh(new T.PlaneGeometry(6,5),fl);floor.rotation.x=-PI/2;floor.renderOrder=-2;floor.frustumCulled=false;S.add(floor);
  const sh=new T.Shape(),PX=1.46,PZ=.6,PR=.07;sh.absarc(PX-PR,PZ-PR,PR,0,PI/2);sh.absarc(-PX+PR,PZ-PR,PR,PI/2,PI);sh.absarc(-PX+PR,-PZ+PR,PR,PI,PI*1.5);sh.absarc(PX-PR,-PZ+PR,PR,PI*1.5,PI*2);
  const slab=new T.Mesh(new T.ExtrudeGeometry(sh,{depth:.045,bevelEnabled:false,curveSegments:10}),[new T.MeshBasicMaterial({visible:false}),new T.MeshBasicMaterial({color:lin(0xd6d9de),transparent:true,toneMapped:false})]);
  slab.rotation.x=-PI/2;slab.position.y=-.0455;slab.renderOrder=-1;slab.frustumCulled=false;S.add(slab);

  /* ---- pose ---- */
  const rack=t=>t<=0?0:t>=1?1:1-Math.pow(1-t,3)*Math.cos(t*4.4);
  const M=new T.Matrix4(),B=[new T.Matrix4(),new T.Matrix4()],Q=new T.Matrix4(),zero=new T.Matrix4().makeScale(0,0,0),flip=new T.Matrix4().makeRotationY(PI);
  const face=[new T.Matrix4().makeRotationY(-PI/2),new T.Matrix4().makeRotationY(PI/2)];
  let kNow=0,pNow=0;
  /* the pull: slack comes out, the ends stay down while the middle rises, then the floor lets go */
  function lift(p){
    const u=clamp((p-.17)/.77),g=u<=0?0:u>=1?1:Math.pow(u,1.75)/(Math.pow(u,1.75)+Math.pow(1-u,1.3)*1.05);
    /* bend: a little to take the slack, most just after it breaks the floor, then what the photo shows */
    const hold=PHOTO.bend,b=.024*sms(p/.2)+.013*sms((p-.2)/.2)-(.037-hold)*sms((p-.45)/.4)-Math.sin(clamp((p-.84)/.16)*PI)*.010+Math.sin(clamp((p-.92)/.08)*PI)*.004;
    /* on the floor the loaded sleeves tip, so the ends ride up on the outer plates and nothing sinks in */
    const end=mix(RP+stackEnd*Math.sin(Math.atan(2*b/L)),HL-hold,g);
    return {b,y:end+b,up:g*(HL-RP-hold)};
  }
  function pose(){
    const {b,y,up}=lift(pNow),m=sms((pNow-.5)/.5),ang=Math.atan(2*b/L);
    bendShaft(y,b);
    [-1,1].forEach((sgn,s)=>{const x=PHOTO[sgn<0?'L':'R'];
      B[s].makeTranslation(sgn*L,y-b+x[2]*m,0).multiply(Q.makeRotationY(x[1]*m)).multiply(Q.makeRotationZ(x[0]*m-sgn*ang));if(sgn<0)B[s].multiply(flip);
      sleeves[s].matrix.copy(B[s])});
    let far=SHOULDER;
    for(const q of plates){const t=clamp((kNow-q.i)*1.12),s=q.sgn<0?0:1,slide=Math.abs(1-rack(t))*.62;
      if(t>0){M.copy(B[s]).multiply(Q.makeTranslation(q.home+slide,0,0));if(t>.55)far=Math.max(far,q.home+q.t)}
      q.k.mesh.setMatrixAt(q.at,t>0?M:zero);q.k.hub.setMatrixAt(q.at,t>0?M:zero);
      q.k.seam.setMatrixAt(q.at,q.i&&t>.92?M:zero);
      for(const f of [0,1]){if(t>0)Q.makeTranslation(f?q.t-.0066:.0066,0,0),Q.premultiply(M).multiply(face[f]),Q.multiply(new T.Matrix4().makeRotationZ(f?-.3:.3));q.k.print.setMatrixAt(q.at*2+f,t>0?Q:zero)}}
    kinds.forEach(k=>{k.mesh.instanceMatrix.needsUpdate=k.hub.instanceMatrix.needsUpdate=k.print.instanceMatrix.needsUpdate=k.seam.instanceMatrix.needsUpdate=true});
    {const t=clamp((kNow-N+.45)/.45);collars.forEach((c,s)=>{c.visible=t>0;c.matrix.copy(B[s]).multiply(Q.makeTranslation(stackEnd+.001+Math.abs(1-rack(t))*.3,0,0))})}
    fl.uniforms.st.value.set(L+SHOULDER,kNow>.55?L+far:0,0,0);fl.uniforms.h.value=up;fl.uniforms.a.value=slab.material[1].opacity=1-sms((pNow-.42)/.24);
    return {y,b};
  }

  /* ---- camera ---- */
  const rv=new V3(...PHOTO.rv),PQ=new T.Quaternion().setFromAxisAngle(rv.clone().normalize(),rv.length()).invert(),PP=new V3(...PHOTO.pos).add(new V3(0,HL,0));
  const LQ=new T.Quaternion(),cq=new T.Quaternion(),cp=new V3(),up3=new V3(0,1,0),v=new V3();
  let W=1,H=1;
  function camera(y){
    const F=fit(),wide=W/H>=1.25,c=clamp((pNow-.12)/.8),e=c<=0?0:c>=1?1:Math.pow(c,2.1)/(Math.pow(c,2.1)+Math.pow(1-c,1.7));
    /* loading: from further away and a little above, long lens */
    const az=wide?-.50:-.86,el=wide?.2:.27,D=wide?5.4:5.6,fL=(wide?Math.min(W*.68,H*1.6):W*.86)/(wide?1.98:1.62)*D;
    const LP=new V3(Math.sin(az)*Math.cos(el)*D,RP+Math.sin(el)*D,Math.cos(az)*Math.cos(el)*D);
    LQ.setFromRotationMatrix(M.lookAt(LP,v.set(0,RP,0),up3));
    const r0=Math.hypot(LP.x,LP.z),r1=Math.hypot(PP.x,PP.z),a1=Math.atan2(PP.x,PP.z),rr=Math.exp(mix(Math.log(r0),Math.log(r1),e)),aa=mix(az,a1,e);
    cp.set(Math.sin(aa)*rr,mix(LP.y,PP.y,e),Math.cos(aa)*rr);cq.copy(LQ).slerp(PQ,e);
    const f=Math.exp(mix(Math.log(fL),Math.log(PHOTO.f*F.s),e));
    /* pin the middle of the bar to a planned point on the screen; at e=1 that point is the photo's own */
    const see=(P,q,o)=>o.copy(v.set(0,y,0)).sub(P).applyQuaternion(cq2.copy(q).invert());
    see(PP,PQ,s1);s1.set(F.x+(PHOTO.cx+PHOTO.f*(v2.set(0,HL,0).sub(PP).applyQuaternion(cq2)).x/-v2.z)*F.s,F.y+(PHOTO.cy-PHOTO.f*v2.y/-v2.z)*F.s,0);
    const sx=wide?W*.535:W*.515,sy=wide?H*.665:F.y+640*F.s;
    const rise=(1-e)*(y-RP)/(HL-RP)*H*.30;
    const tx=mix(sx,s1.x,e),ty=mix(sy,s1.y,e)-rise;
    see(cp,cq,s2);const px=tx-f*s2.x/-s2.z,py=ty+f*s2.y/-s2.z;
    C.matrixWorld.compose(cp,cq,v.set(1,1,1));C.matrixWorldInverse.copy(C.matrixWorld).invert();C.matrix.copy(C.matrixWorld);
    const n=.1,a=60;C.projectionMatrix.set(2*f/W,0,1-2*px/W,0, 0,2*f/H,2*py/H-1,0, 0,0,-(a+n)/(a-n),-2*a*n/(a-n), 0,0,-1,0);
    C.projectionMatrixInverse.copy(C.projectionMatrix).invert();
    R.toneMappingExposure=mix(1,.82,sms((pNow-.72)/.28));
  }
  const s1=new V3(),s2=new V3(),v2=new V3(),cq2=new T.Quaternion();

  let raf=0,on=true,dirty=true;
  const render=()=>{dirty=false;const {y}=pose();camera(y);R.render(S,C)};
  /* the pixel budget is capped by area; plain 1x screens get some supersampling out of it */
  let q=1,last=0,slow=0,seen=0;
  const size=()=>{W=cv.clientWidth||innerWidth;H=cv.clientHeight||innerHeight;R.setPixelRatio(Math.min(Math.max(devicePixelRatio||1,1.5),Math.max(.8,Math.sqrt(2.6e6/(W*H))),2)*q);R.setSize(W,H,false);dirty=true};
  size();
  try{R.compile(S,C)}catch(e){}
  render();
  /* a device that can't keep up gets fewer pixels, once, instead of a stuttering lift */
  (function loop(now){if(!on)return;raf=requestAnimationFrame(loop);if(!dirty){last=0;return}
    if(last&&q===1){seen++;if(now-last>30)slow++;if(seen>=14){if(slow>8){q=.6;size()}seen=slow=0}}
    last=now;render()})(0);
  addEventListener('resize',size);
  return {
    load(k){if(k!==kNow){kNow=k;dirty=true}},
    draw(p){if(p!==pNow){pNow=p;dirty=true}},
    /** for tests: a point on the bar (metres from its middle, height, depth) in screen pixels */
    project(x,yy,z){const {b,y}=lift(pNow);v.set(x,y+yy-b*Math.pow(Math.min(1,Math.abs(x)/L),2),z).applyMatrix4(C.matrixWorldInverse).applyMatrix4(C.projectionMatrix);return [(v.x+1)/2*W,(1-v.y)/2*H]},
    render,
    stop(){if(!on)return;on=false;cancelAnimationFrame(raf);removeEventListener('resize',size);
      setTimeout(()=>{try{R.dispose();const e=R.getContext().getExtension('WEBGL_lose_context');e&&e.loseContext()}catch(e){}},300)}};
};
})();
