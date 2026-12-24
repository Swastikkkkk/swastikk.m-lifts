/* The two small engines of swastikk.m: the opening deadlift and the lego guide.
   three.js r128, no build step. The driving world is its own file (drive.js) and is only
   fetched when somebody starts the engine. src/lib/engines.ts loads this. */
(function(){
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const REDUCE=matchMedia('(prefers-reduced-motion: reduce)').matches;
const G=!!(window.gsap&&window.ScrollTrigger)&&!REDUCE;
function lockScroll(on){document.documentElement.classList.toggle('locked',!!on);document.body.classList.toggle('locked',!!on)}
function heroIn(){if(window.__slHero)return;window.__slHero=true;window.dispatchEvent(new CustomEvent('sl:intro-done'))}
/* ===== INTRO ===== */
const intro=$('#intro');
/* heavy scenes (the drive world, the guide) are built only after the intro has played,
   so building them can never freeze the deadlift or the hero reveal */
let __introRes;window.__introDone=new Promise(r=>__introRes=r);
const __idle=(fn,t)=>('requestIdleCallback' in window)?requestIdleCallback(()=>fn(),{timeout:t||2000}):setTimeout(fn,200);
const __script=window.__slScript;
/* The driving world: 250 KB of code and seconds of building, so nothing of it exists until
   somebody asks. Resolves with the world's controls, rejects if this device can't run it. */
let __world=null;
window.__bootDrive=onStage=>__world||(__world=(async()=>{
  onStage&&await onStage(0);
  await Promise.all([window.THREE||__script('/engines/vendor/three-r128.min.js'),window.CANNON||__script('/engines/vendor/cannon-0.6.2.min.js')]);
  if(!window.THREE||!window.CANNON)throw new Error('3D libraries did not load');
  if(!window.__buildWorld)await __script('/engines/drive.js');
  /* the sign canvases are painted once, so the font has to be in before they are */
  if(document.fonts&&document.fonts.load)await Promise.race([Promise.all(['500 40px Poppins','600 40px Poppins'].map(f=>document.fonts.load(f))).catch(()=>{}),new Promise(r=>setTimeout(r,2500))]);
  return window.__buildWorld(onStage||(async()=>{}))})().catch(e=>{__world=null;throw e}));
/* Pointing at the button only fetches; it never builds. */
window.__warmDrive=()=>{window.THREE||__script('/engines/vendor/three-r128.min.js').catch(()=>{});window.CANNON||__script('/engines/vendor/cannon-0.6.2.min.js').catch(()=>{});window.__buildWorld||__script('/engines/drive.js').catch(()=>{})};
function endIntro(){if(intro.classList.contains('gone')&&window.__slHero){__introRes();return}intro.classList.add('gone');setTimeout(()=>__introRes(),2800);lockScroll(false);heroIn();G&&ScrollTrigger.refresh()}
(function(){
  const seen=!!(window.__slSeen||window.__slHero||!window.THREE);
  if(!seen&&G)lockScroll(true);
  if(!G||seen){setTimeout(endIntro,0);return}
  intro.classList.add('run');
  let itl=null,left=false;
  const leave=d=>{if(left)return;left=true;itl&&itl.pause();heroSoon();gsap.to(intro,{yPercent:-100,duration:d,ease:'expo.inOut',onComplete(){three&&three.stop();endIntro()}})};
  /* the hero starts its own entrance while the curtain is still lifting, so there is no dead beat */
  const heroSoon=()=>gsap.delayedCall(.32,()=>{if(!window.__slHero)heroIn()});
  $('#skip').onclick=()=>leave(.7);
  const n=$('#introNum'),l=$('#introL'),o={k:0,p:0};
  const L=(a,b,k)=>a+(b-a)*k;
  /* ---------------------------------------------------------------------------
     A real deadlift, not a set of hand-tuned angles.
     Everything is in metres for a 1.75 m lifter, and the pose is solved rather
     than posed: the bar path and the hip height are the only things authored.
       bar on the floor sits at plate radius (0.225 m)
       hands are ON the bar, arms stay straight (that is what a deadlift is)
         -> shoulder = hand + armLength, at a small lean
       torso length then fixes the lean from the hip height
       the legs are 2-bone IK from the hip to a planted ankle
     This is why the old version looked wrong: the arms were given a local
     rotation that compounded with the torso's, swinging them up past the head
     instead of hanging to the bar.
     --------------------------------------------------------------------------- */
  /* shX went from .215 to .250 because at the old width the biceps were geometrically
     inside the rib cage at lockout — the arms read as fused to the torso instead of hanging
     beside it. Wider shoulders also give the V-taper that makes a back look like a back. */
  const SEG={ankle:.075,shin:.43,thigh:.45,torso:.52,arm:.701,hipX:.115,shX:.187,grip:.30};
  /* He is 6'5". The rig above is proportioned at about 5'7", so the whole body sits inside a
     group scaled by BH while the barbell stays at true size outside it — a taller lifter on a
     standard bar, not a scaled-up photograph. The solver keeps working in rig-local units and
     the keyframes below are in world metres, so poseDeadlift divides by BH on the way in. */
  const BH=1.101;
  const BARR={r:.0145,half:.655,plateR:.225};
  /* kg, thickness, radius, rubber, ring. Competition sizes: everything from 10 up is a full 45 cm. */
  const LOADING=[[25,.056,.225,0xd01f2d,0xe98a90],[25,.056,.225,0xd01f2d,0xe98a90],[20,.048,.225,0x1d4fc4,0x86a3e6],[15,.038,.225,0xf4b400,0xffe08a],[10,.030,.225,0x1c8748,0x86cfa0],[5,.026,.114,0xe9eaec,0x9a9da4],[2.5,.020,.095,0x1f2125,0x7a7d84],[2.5,.020,.095,0x1f2125,0x7a7d84]];
  const KGAT=LOADING.reduce((a,q)=>{a.push(a[a.length-1]+q[0]*2);return a},[20]);
  const SMS=t=>t<=0?0:t>=1?1:t*t*(3-2*t);
  function buildDeadlifter(){
    const M=(c,o={})=>new THREE.MeshStandardMaterial(Object.assign({roughness:.62,metalness:0},o,{color:new THREE.Color(c).convertSRGBToLinear()}));
    const skin=M(0xd8a078,{roughness:.66}),skinD=M(0xb87f5c,{roughness:.7}),
          suit=M(0x15161b,{roughness:.62}),
          belt=M(0x1b1c20,{roughness:.55}),buckle=M(0xb9b6b0,{roughness:.3,metalness:.8}),
          sock=M(0xf2eee6,{roughness:.86}),shoe=M(0x17171b,{roughness:.6}),sole=M(0xdedad0,{roughness:.8}),
          sleeveM=M(0x1a1b21,{roughness:.84}),hair=M(0x16120e,{roughness:.92}),
          eyeW=M(0xeee8dc,{roughness:.3}),eyeD=M(0x241a12,{roughness:.25}),
          steel=M(0xb4b1ab,{roughness:.31,metalness:.85}),knurl=M(0x8e8b86,{roughness:.66,metalness:.6}),
          hub=M(0x9c9a95,{roughness:.35,metalness:.7});
    const TAU=Math.PI*2,PI=Math.PI;
    const g=(p)=>{const o=new THREE.Group();p&&p.add(o);return o};
    const cyl=(r1,r2,h,m,p,x=0,y=0,z=0)=>{const o=new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,h,16),m);
      o.position.set(x,y,z);o.castShadow=true;p.add(o);return o};
    const box=(w,h,d,m,p,x=0,y=0,z=0)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);
      o.position.set(x,y,z);o.castShadow=true;p.add(o);return o};
    const sph=(r,m,p,x=0,y=0,z=0,sx=1,sy=1,sz=1)=>{const o=new THREE.Mesh(new THREE.SphereGeometry(r,14,10),m);
      o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.castShadow=true;p.add(o);return o};

    /* ------------------------------------------------------------------
       The body is not assembled out of parts any more. Each limb and the
       torso are ONE generated surface: a grid swept along the limb axis
       whose radius is a profile curve plus a sum of smooth anatomical
       swells. A pec is a place where the skin is 2 cm further from the
       spine, not a ball resting on a barrel — so there is no seam to see,
       nothing that could be deleted without changing the body, and the
       silhouette reads as muscle before any shading happens.
       ------------------------------------------------------------------ */
    const fall=q=>{if(q>=1)return 0;const f=1-q;return f*f*(3-2*f)};   // smooth, compact support
    const dA=(a,b)=>{let d=(a-b)%TAU;if(d>PI)d-=TAU;if(d<-PI)d+=TAU;return d};
    // Catmull-Rom through (y,value) knots: profiles stay C1, so no terracing
    const crv=t0=>{const t=t0.slice().sort((a,b)=>a[0]-b[0]),n=t.length;return y=>{
      if(y<=t[0][0])return t[0][1];if(y>=t[n-1][0])return t[n-1][1];
      let i=0;while(i<n-2&&y>t[i+1][0])i++;
      const u=(y-t[i][0])/(t[i+1][0]-t[i][0]),u2=u*u,u3=u2*u,
            p0=t[Math.max(0,i-1)][1],p1=t[i][1],p2=t[i+1][1],p3=t[Math.min(n-1,i+2)][1];
      return .5*(2*p1+(p2-p0)*u+(2*p0-5*p1+4*p2-p3)*u2+(3*p1-3*p2+p3-p0)*u3)}};
    /* One closed surface. The ring loop wraps with modulo instead of a duplicated
       seam column, so shared vertices average their normals and the mesh lights as
       a single skin all the way round. */
    const shell=(nu,nv,fn,m,p,openBase)=>{
      const pos=[],idx=[],R=[];
      const put=q=>{pos.push(q[0],q[1],q[2]);return pos.length/3-1};
      let base=-1;if(!openBase)base=put(fn(0,0));
      for(let j=openBase?0:1;j<nv;j++){const r=[];for(let i=0;i<nu;i++)r.push(put(fn(i/nu,j/nv)));R.push(r)}
      const top=put(fn(0,1));
      if(!openBase)for(let i=0;i<nu;i++)idx.push(base,R[0][(i+1)%nu],R[0][i]);
      for(let j=0;j<R.length-1;j++){const A=R[j],B=R[j+1];
        for(let i=0;i<nu;i++){const k=(i+1)%nu;idx.push(A[i],A[k],B[i],A[k],B[k],B[i])}}
      const L=R[R.length-1];for(let i=0;i<nu;i++)idx.push(L[i],L[(i+1)%nu],top);
      const geo=new THREE.BufferGeometry();
      geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
      geo.setIndex(idx);geo.computeVertexNormals();
      const o=new THREE.Mesh(geo,m);o.castShadow=true;o.receiveShadow=true;p&&p.add(o);return o};
    /* a=0 faces front (+z). bump = [angle, height, angular width, height width,
       depth, diagonal skew] and is pushed along the surface normal, so it swells
       the skin rather than sitting on it. Negative depth cuts a groove — which is
       all a six-pack actually is. */
    const body=(y0,y1,W,D,Z,bumps,m,p,nu,nv,pw,noise)=>shell(nu||44,nv||60,(u,v)=>{
      const a=u*TAU,y=y0+(y1-y0)*v;
      let w=Math.max(.0006,W(y)),d=Math.max(.0006,D(y));
      const z0=Z?Z(y):0;let sa=Math.sin(a),ca=Math.cos(a);
      if(pw){sa=Math.sign(sa)*Math.pow(Math.abs(sa),pw);ca=Math.sign(ca)*Math.pow(Math.abs(ca),pw)}
      let disp=noise?noise(a,v):0;
      for(let i=0;i<bumps.length;i++){const b=bumps[i],dy=y-b[1],da=dA(a,b[0])+(b[5]||0)*dy;
        disp+=b[4]*fall((da/b[2])*(da/b[2])+(dy/b[3])*(dy/b[3]))}
      const nx=d*Math.sin(a),nz=w*Math.cos(a),nl=Math.hypot(nx,nz)||1;
      return [w*sa+disp*nx/nl,y,z0+d*ca+disp*nz/nl]},m,p);
    // swept along z instead of y: the foot runs forward, not up
    const swept=(z0,z1,Wx,Ty,By,m,p,nu=28,nv=24)=>shell(nu,nv,(u,v)=>{
      const a=u*TAU,z=z0+(z1-z0)*v,w=Math.max(.0008,Wx(z)),t=Ty(z),b=By(z);
      const sa=Math.sign(Math.sin(a))*Math.pow(Math.abs(Math.sin(a)),.62),
            ca=Math.sign(Math.cos(a))*Math.pow(Math.abs(Math.cos(a)),.62);
      return [w*sa,(t+b)/2+(t-b)/2*ca,z]},m,p);
    // a tube swept round the x axis — used for the fingers closing on the bar
    const arcTube=(cx,cy,cz,x,R,a0,a1,rf,m,p)=>shell(10,16,(u,v)=>{
      const th=u*TAU,f=a0+(a1-a0)*v,r=rf(v),sf=Math.sin(f),cf=Math.cos(f);
      const px=cx+x+r*Math.cos(th);
      return [px,cy-R*sf+r*Math.sin(th)*-sf,cz+R*cf+r*Math.sin(th)*cf]},m,p);

    const root=g(null);
    const bodyG=g(root);bodyG.scale.setScalar(BH);
    const hips=g(bodyG);

    /* ---------------- torso: one volume, hip to neck ---------------- */
    const TW=crv([[-.125,.004],[-.09,.096],[-.05,.130],[.00,.138],[.06,.134],[.12,.130],[.17,.132],
      [.23,.141],[.29,.152],[.35,.169],[.40,.178],[.45,.174],[.50,.166],[.52,.150],[.545,.112],[.565,.060],[.585,.004]]);
    const TD=crv([[-.125,.004],[-.09,.076],[-.05,.100],[.00,.105],[.06,.102],[.12,.100],[.17,.101],
      [.23,.107],[.29,.116],[.35,.125],[.40,.127],[.45,.122],[.50,.112],[.52,.100],[.545,.076],[.565,.042],[.585,.004]]);
    const TZ=crv([[-.125,0],[-.05,-.004],[.06,0],[.17,.003],[.29,.006],[.40,.005],[.50,-.004],[.585,-.010]]);
    const TB=[];
    TB.push([0,.405,.14,.075,-.013]);                 // sternum trench between the pecs
    TB.push([0,.245,.085,.145,-.009]);                // linea alba
    [.295,.235,.175].forEach(y=>TB.push([0,y,.60,.017,-.0075]));   // tendinous intersections
    TB.push([PI,.335,.11,.20,-.013]);TB.push([PI,.482,2.30,.055,.019]);                 // spinal furrow
    [-1,1].forEach(s=>{
      TB.push([s*.60,.385,.60,.062,.027]);            // pectoral, thick and square-edged
      TB.push([s*.50,.440,.50,.036,.013]);            // clavicular head
      TB.push([s*.58,.322,.56,.020,-.010]);           // the shelf under it
      [.325,.265,.205,.150].forEach((y,i)=>TB.push([s*.255,y,.235,.031,.0115-i*.001]));  // rectus, four tiers
      TB.push([s*1.02,.195,.44,.090,.015,.55]);       // external oblique, running diagonally
      TB.push([s*.62,.105,.40,.055,.010,.9]);         // inguinal ridge into the pelvis
      for(let i=0;i<3;i++)TB.push([s*.94,.345-i*.031,.155,.021,.0085]);   // serratus fingers
      TB.push([s*2.05,.355,.66,.115,.026]);           // lat, wide at the top: this is the V
      TB.push([s*2.00,.235,.42,.100,.015]);
      TB.push([s*1.92,.450,.46,.050,.016]);           // teres / rear shoulder
      TB.push([s*2.60,.470,.62,.055,.020]);TB.push([s*1.55,.505,.78,.045,.018]);           // upper trap sweeping to the acromion
      TB.push([PI-s*.55,.395,.40,.090,.013]);         // rhomboid / infraspinatus
      TB.push([PI-s*.17,.200,.17,.130,.014]);         // erector column
      TB.push([s*1.25,.030,.40,.070,.010]);           // iliac crest
    });
    const torso=g(hips);
    const trunk=body(-.125,.585,TW,TD,TZ,TB,skin,torso,56,78);
    // lifting belt, sitting on the waist the surface actually has
    const belted=body(.020,.132,crv([[.020,.128],[.045,.144],[.10,.146],[.132,.130]]),
      crv([[.020,.098],[.045,.112],[.10,.114],[.132,.100]]),TZ,[],belt,torso,36,10,.75);
    box(.056,.070,.026,buckle,torso,0,.078,.126);
    body(-.170,.086,crv([[-.170,.018],[-.13,.084],[-.09,.114],[-.05,.134],[-.01,.144],[.02,.143],[.05,.110],[.086,.004]]),
      crv([[-.170,.016],[-.13,.068],[-.09,.092],[-.05,.108],[-.01,.113],[.02,.112],[.05,.088],[.086,.004]]),TZ,[],suit,hips,34,18);

    /* ---------------- neck + head ---------------- */
    const neck=g(torso);neck.position.set(0,.515,0);
    body(-.060,.155,crv([[-.060,.004],[-.03,.062],[.01,.070],[.07,.066],[.12,.064],[.155,.004]]),
      crv([[-.060,.004],[-.03,.066],[.01,.072],[.07,.067],[.12,.064],[.155,.004]]),
      crv([[-.06,0],[.06,.002],[.155,.004]]),
      [[0,.050,.30,.045,.004],[-.55,.045,.34,.050,.006],[.55,.045,.34,.050,.006],
       [PI,.010,1.30,.060,.013]],skin,neck,32,26);
    const head=g(neck);head.position.set(0,.100,0);head.scale.setScalar(1.12);
    const HW=crv([[-.030,.004],[-.010,.026],[.012,.048],[.032,.062],[.056,.069],[.080,.073],
      [.105,.0720],[.130,.0705],[.155,.0665],[.178,.054],[.208,.004]]);
    const HD=crv([[-.030,.006],[-.010,.034],[.012,.062],[.032,.082],[.056,.090],[.080,.094],
      [.105,.0955],[.130,.0935],[.155,.0875],[.178,.070],[.208,.006]]);
    const HZ=crv([[-.030,.036],[.012,.020],[.056,.006],[.105,-.002],[.155,-.006],[.208,-.008]]);
    const HB=[
      [0,.008,.36,.024,.0095],                       // chin
      [0,.098,.125,.044,.015],[0,.0765,.135,.016,.010], // nose bridge, then the tip
      [0,.0525,.34,.010,.0050],[0,.0375,.30,.010,.0048],[0,.0450,.30,.006,-.0038], // lips + the line between
      [0,.064,.09,.013,-.0030],                      // philtrum
      [PI,.148,.95,.055,.009]                        // occiput
    ];
    [-1,1].forEach(s=>{
      HB.push([s*.95,.034,.40,.030,.0095]);          // mandible: the jaw he was missing
      HB.push([s*.30,.046,.10,.012,-.0025]);         // mouth corner
      HB.push([s*.80,.099,.34,.030,.0085]);          // cheekbone
      HB.push([s*.70,.058,.30,.032,-.0055]);         // cheek hollow under it
      HB.push([s*.42,.128,.40,.014,.0085]);          // brow ridge
      HB.push([s*.42,.108,.30,.015,-.0085]);         // eye socket
      HB.push([s*.42,.1165,.34,.007,.0045]);         // upper lid
      HB.push([s*.42,.0985,.32,.006,.0030]);         // lower lid
      HB.push([s*.97,.142,.30,.030,-.0045]);         // temple
      HB.push([s*.185,.0755,.075,.010,.0045]);       // nostril wing
    });
    body(-.030,.208,HW,HD,HZ,HB,skin,head,52,56);
    const onFace=(x,y,d)=>{const w=HW(y),k=Math.min(.999,Math.abs(x)/w);
      return HZ(y)+HD(y)*Math.sqrt(1-k*k)-(d||0)};
    [-1,1].forEach(s=>{
      sph(.0098,eyeW,head,s*.0305,.1048,.0792,1,1,.86);
      sph(.0062,eyeD,head,s*.0313,.1045,.0848,1,1,.62);
      sph(.0027,M(0x0d0906),head,s*.0315,.1045,.0872,1,1,.5);
      sph(.0128,skin,head,s*.0305,.1140,.0768,1,.62,.72);        // upper lid
      sph(.0112,skinD,head,s*.0305,.1098,.0812,1,.16,.34);       // lash line
      for(let i=0;i<4;i++){const bx=s*(.016+i*.0096),by=.1236+i*.0016;
        sph(.0054,hair,head,bx,by,onFace(bx,by,.0035),1,.60,.9)}   // brow, laid on the ridge
      const ear=sph(.020,skin,head,s*.0690,.0965,-.008,.38,1.35,.80);ear.rotation.y=s*.30;
      sph(.010,skinD,head,s*.0735,.0955,-.006,.30,1.05,.62).rotation.y=s*.30;
    });
    /* Hair: a real short crop that hugs the skull, not a pile of spheres. One open
       cap starting at a hairline that moves with the angle — high at the temples,
       low at the nape — with a little carved texture in the surface. */
    const hy=a=>.0985+.0505*Math.cos(a)+.0010*Math.cos(2*a);
    shell(48,26,(u,v)=>{
      const a=u*TAU,y0=hy(a),y=y0+(.204-y0)*Math.pow(v,.82);
      const t=.0038+.0058*Math.pow(v,.7)
              +.0030*(Math.sin(a*9+v*6.5)*.5+Math.sin(a*15-v*11)*.32+Math.sin(a*6+v*17)*.3);
      const w=HW(y)+t,d=HD(y)+t;
      return [w*Math.sin(a),y,HZ(y)+d*Math.cos(a)]},hair,head,true);

    /* ---------------- arms: deltoid to fingertips, one surface ---------------- */
    const AW=crv([[.104,.004],[.082,.042],[.055,.064],[.015,.0715],[-.030,.069],[-.080,.067],
      [-.135,.069],[-.195,.065],[-.250,.057],[-.298,.0475],[-.345,.0545],[-.400,.0565],
      [-.465,.0512],[-.535,.0415],[-.605,.0345],[-.658,.0300],[-.688,.0400],[-.708,.0360],[-.730,.004]]);
    const AD=crv([[.104,.004],[.082,.040],[.055,.060],[.015,.0660],[-.030,.064],[-.080,.063],
      [-.135,.066],[-.195,.063],[-.250,.055],[-.298,.0470],[-.345,.0528],[-.400,.0525],
      [-.465,.0470],[-.535,.0380],[-.605,.0310],[-.658,.0265],[-.688,.0280],[-.708,.0240],[-.730,.004]]);
    const AZ=crv([[.104,0],[-.135,.002],[-.298,0],[-.400,-.004],[-.535,-.009],[-.658,-.017],[-.700,-.031],[-.730,-.034]]);

    const shoulders={},arms={};
    [-1,1].forEach(s=>{const k=s<0?'L':'R';
      const sh=g(torso);sh.position.set(s*SEG.shX,SEG.torso-.02,0);shoulders[k]=sh;
      sh.rotation.z=s*.150;   // arms hang a little wide, clear of the quads
      const arm=g(sh);arms[k]=arm;
      const o=s*PI/2;   // outward
      const AB=[
        [0,.020,.95,.058,.012],[o,.030,.95,.062,.014],[PI,.012,.90,.056,.011],   // three delt heads
        [o*.62,.028,.11,.055,-.0035],[PI-o*.55,.020,.11,.052,-.0030],            // striations between them
        [0,-.055,1.30,.022,-.006],                                               // delt / biceps tie-in
        [0,-.150,.88,.088,.019],[0,-.145,.34,.052,.006],[0,-.150,.085,.075,-.0035],
        [o*.85,-.228,.36,.060,.007],                                             // brachialis
        [PI,-.190,.78,.110,.018],[PI-o*.58,-.168,.36,.080,.009],[PI,-.185,.08,.090,-.0040],
        [PI,-.300,.55,.032,.008],                                                // olecranon
        [o*.55,-.372,.46,.075,.012],[o*1.28,-.402,.50,.090,.008],[-o*.80,-.400,.60,.100,.009],
        [0,-.688,.80,.016,.004]                                                  // thenar pad
      ];
      body(-.730,.104,AW,AD,AZ,AB,skin,arm,36,74);
      // fingers closing over the bar, thumb pinned across them: a hook grip
      for(let f=0;f<4;f++)arcTube(0,-.701,0,(f-1.5)*.0232,.0262,-.62,2.30,
        v=>.0122-.0034*v-.0018*Math.abs(f-1.5),skinD,arm);
      arcTube(0,-.699,0,-s*.0395,.0285,-1.15,1.25,v=>.0125-.0030*v,skinD,arm);
    });

    /* ---------------- legs ---------------- */
    const THW=crv([[.075,.010],[.030,.084],[-.020,.101],[-.080,.105],[-.150,.101],[-.220,.094],
      [-.290,.086],[-.355,.077],[-.415,.069],[-.455,.063],[-.490,.006]]);
    const THD=crv([[.075,.010],[.030,.082],[-.020,.099],[-.080,.103],[-.150,.098],[-.220,.090],
      [-.290,.082],[-.355,.073],[-.415,.066],[-.455,.060],[-.490,.006]]);
    const SHW=crv([[.055,.008],[.015,.058],[-.030,.074],[-.085,.078],[-.140,.075],[-.200,.065],
      [-.265,.053],[-.330,.041],[-.395,.035],[-.430,.032],[-.462,.005]]);
    const SHD=crv([[.055,.008],[.015,.056],[-.030,.072],[-.085,.077],[-.140,.074],[-.200,.064],
      [-.265,.051],[-.330,.039],[-.395,.033],[-.430,.030],[-.462,.005]]);
    const legs={};
    [-1,1].forEach(s=>{const k=s<0?'L':'R',o=s*PI/2;
      const th=g(hips);th.position.set(s*SEG.hipX,0,0);
      body(-.490,.075,THW,THD,crv([[-.49,0],[-.20,.004],[.075,.002]]),[
        [0,-.205,.58,.135,.011],                       // rectus femoris
        [o*.95,-.160,.52,.150,.013],                   // vastus lateralis, high on the outside
        [-o*.82,-.352,.46,.055,.015],                  // the medialis teardrop over the knee
        [PI,-.225,.92,.160,.015],[PI,-.220,.09,.150,-.0045],   // hamstrings, split down the middle
        [-o*1.90,-.140,.56,.150,.012],                 // adductors
        [o*1.30,-.290,.16,.140,-.0050],                // IT band
        [PI,-.010,.85,.075,.013]                       // glute
      ],skin,th,40,58);
      // shorts, cut to the leg they sit on
      body(-.215,.028,crv([[-.215,.094],[-.16,.105],[-.06,.117],[.028,.112]]),
        crv([[-.215,.092],[-.16,.103],[-.06,.115],[.028,.110]]),null,[],suit,th,30,12,.8);
      const shin=g(th);shin.position.set(0,-SEG.thigh,0);
      body(-.462,.055,SHW,SHD,crv([[-.462,-.004],[-.20,-.006],[.055,-.002]]),[
        [PI-o*.45,-.120,.46,.105,.016],[PI+o*.45,-.150,.44,.100,.015],   // gastroc heads
        [PI,-.270,.80,.085,.007],                                        // soleus
        [o*.32,-.180,.36,.160,.007],                                     // tibialis
        [0,-.150,.10,.180,-.0035]                                        // the shin bone
      ],skin,shin,34,50);
      {const kn=body(-.075,.090,crv([[-.075,.062],[-.02,.075],[.04,.076],[.090,.064]]),
        crv([[-.075,.060],[-.02,.073],[.04,.074],[.090,.062]]),null,[],sleeveM,shin,26,10);kn.position.y=.004}
      cyl(.046,.050,.15,sock,shin,0,-.365,0);
      const foot=g(shin);foot.position.set(0,-SEG.shin,0);
      swept(-.092,.202,crv([[-.092,.004],[-.072,.034],[-.040,.048],[0,.055],[.060,.056],[.120,.053],[.170,.042],[.202,.004]]),
        crv([[-.092,-.062],[-.070,-.050],[.170,-.050],[.202,-.062]]),
        crv([[-.092,-.068],[-.070,-.075],[.170,-.075],[.202,-.068]]),sole,foot);
      swept(-.088,.198,crv([[-.088,.004],[-.070,.030],[-.040,.044],[0,.050],[.060,.051],[.120,.048],[.165,.038],[.198,.004]]),
        crv([[-.088,-.030],[-.070,.010],[-.040,.048],[0,.062],[.030,.042],[.075,.026],[.120,.018],[.165,.010],[.198,-.020]]),
        crv([[-.088,-.046],[-.070,-.056],[-.040,-.058],[0,-.058],[.120,-.058],[.165,-.056],[.198,-.030]]),shoe,foot);
      foot.rotation.y=s*.17;
      legs[k]={thigh:th,shin,foot};
    });
    /* ------- the bar: 20 kg power bar, 230 kg loaded, and it bends ------- */
    const bar=g(root);
    const SEGN=17,segs=[];
    for(let i=0;i<SEGN;i++){
      const x=-BARR.half+(i/(SEGN-1))*BARR.half*2;
      const m=(Math.abs(x)>.16&&Math.abs(x)<.42)?knurl:steel;   // knurl bands where the hands go
      const s=cyl(BARR.r,BARR.r,BARR.half*2/(SEGN-1)+.004,m,bar,x,0,0);
      s.rotation.z=Math.PI/2;segs.push({m:s,x});
    }
    const sleeves={},plates=[];
    [-1,1].forEach(sgn=>{const k=sgn<0?'L':'R';
      /* The sleeve starts where the knurled shaft ends. It used to sit at the bar's centre,
         so the plates loaded inward from x=.04 and swallowed the hands gripping at x=.19 —
         the barbell was effectively a barrel around his wrists. Plates belong outboard. */
      const sl=g(bar);sleeves[k]=sl;sl.position.x=sgn*BARR.half;
      const shaft=cyl(.025,.025,.42,steel,sl,sgn*.21,0,0);shaft.rotation.z=Math.PI/2;
      /* the page's own loading: 25 25 20 15 10 5 2.5 2.5 a side on a 20 kg bar is 230. Each
         plate waits out at the end of the sleeve and slides home when load() reaches it. */
      let off=.006;
      LOADING.forEach(([kg,t,r,c,hubC],i)=>{
        const pg=g(sl),pl=new THREE.Mesh(new THREE.CylinderGeometry(r,r,t,40),M(c,{roughness:.5}));
        pl.rotation.z=Math.PI/2;pl.castShadow=true;pl.receiveShadow=true;pg.add(pl);
        const h2=new THREE.Mesh(new THREE.CylinderGeometry(Math.min(.052,r*.42),Math.min(.052,r*.42),t+.006,20),hub);
        h2.rotation.z=Math.PI/2;pg.add(h2);
        [-1,1].forEach(f=>{const rg=new THREE.Mesh(new THREE.TorusGeometry(r*.86,.0035,6,40),M(hubC,{roughness:.5}));rg.rotation.y=Math.PI/2;rg.position.x=f*(t/2);pg.add(rg)});
        plates.push({g:pg,i,home:sgn*(off+t/2),sgn});pg.position.x=sgn*(off+t/2);
        off+=t+.003;
      });
      const col=cyl(.036,.036,.045,steel,sl,sgn*(off+.024),0,0);col.rotation.z=Math.PI/2;plates.push({g:col,i:LOADING.length-.4,home:sgn*(off+.024),sgn});
    });
    return {root,hips,torso,chest:trunk,neck,head,shoulders,arms,legs,bar,segs,sleeves,plates};
  }

  /* keyframes: only the bar path and the hip height are authored, everything
     else is solved from them. barZ stays over the mid-foot, as it must. */
  const DL=[
    /* world metres. barY starts at .225 because that is the radius of a 45 cm plate — the bar
       rests where the plates put it, whoever is lifting — and finishes at .852, which is where
       a 6'5" lifter's arms hang at lockout. */
    //  p     barY    barZ    hipY    tau
    [0.00, .225,  .0617, .7707, .135],
    [0.08, .225,  .0617, .7399, .135],
    [0.16, .225,  .0606, .7267, .132],  // slack pulled out, bar hasn't moved
    [0.23, .2399, .0606, .7355, .130],  // bar bends, plates still on the floor
    [0.30, .2937, .0584, .7773, .128],  // breaks the floor
    [0.42, .3984, .0551, .8390, .120],
    [0.55, .4914, .0496, .8940, .108],  // past the knee
    [0.66, .5965, .0418, .9425, .092],
    [0.77, .6838, .0330, .9887, .062],
    [0.87, .7797, .0253,1.0217, .020],
    [0.94, .8148, .0209,1.0344,-.030],
    [1.00, .8148, .0198,1.0349,-.042],
  ];
  function dlKeys(p){
    p=Math.max(0,Math.min(1,p));
    let i=0;while(i<DL.length-2&&p>DL[i+1][0])i++;
    const a=DL[i],b=DL[i+1],t=SMS((p-a[0])/(b[0]-a[0]||1));
    return {barY:a[1]+(b[1]-a[1])*t,barZ:a[2]+(b[2]-a[2])*t,hipY:a[3]+(b[3]-a[3])*t,tau:a[4]+(b[4]-a[4])*t};
  }
  function poseDeadlift(F,p,now){
    const k=dlKeys(p);
    // grind: the bar shudders while it is heaviest, right off the floor
    const grind=SMS((p-.20)/.09)*(1-SMS((p-.36)/.16));
    const shake=Math.sin(now*31)*.0022*grind+Math.sin(now*19)*.0014*grind;
    /* keyframes are world metres; the rig solves in its own units, so divide by BH going in
       and drive the bar (which lives outside the scaled body) with the world values. */
    const barYw=k.barY+shake,barZw=k.barZ;
    const barY=barYw/BH,barZ=barZw/BH,hipY=k.hipY/BH;
    // shoulder from the hand, because the arms are straight and on the bar
    const shY=barY+SEG.arm*Math.cos(k.tau),shZ=barZ+SEG.arm*Math.sin(k.tau);
    /* The shoulder does not sit at the top of the torso segment — it sits 2 cm below it, and
       at lockout it shrugs up and draws back. Solve the lean against where the joint actually
       is rather than against the segment length, or the hands hang a centimetre off the bar
       at the top of the lift: shY-hipY = R·cos(lean+φ) for the real shoulder offset (sly,slz). */
    const lock=SMS((p-.84)/.16);
    const sly=SEG.torso-.02+lock*.014,slz=-lock*.018;
    const slR=Math.hypot(sly,slz),slPh=Math.atan2(slz,sly);
    const lean=Math.acos(Math.max(-1,Math.min(1,(shY-hipY)/slR)))-slPh;
    const hipZ=shZ-(sly*Math.sin(lean)+slz*Math.cos(lean));
    F.hips.position.set(0,hipY,hipZ);
    F.torso.rotation.x=lean;
    // arms: local rotation has to cancel the torso's, or they swing up past the head
    const armW=Math.atan2(-(barZ-shZ),-(barY-shY));
    F.arms.L.rotation.x=F.arms.R.rotation.x=armW-lean;
    // legs: 2-bone IK, hip to a planted ankle, knee forward
    const L1=SEG.thigh,L2=SEG.shin;
    const dy=SEG.ankle-hipY,dz=-hipZ;
    let d=Math.hypot(dy,dz);d=Math.max(Math.abs(L1-L2)+.004,Math.min(L1+L2-.004,d));
    const aa=(d*d+L1*L1-L2*L2)/(2*d),hh=Math.sqrt(Math.max(0,L1*L1-aa*aa));
    const uy=dy/d,uz=dz/d;                       // hip -> ankle
    const ky=aa*uy+hh*uz,kz=aa*uz+hh*(-uy);      // knee, offset to the front
    const thA=Math.atan2(-kz,-ky);
    const shA=Math.atan2(-(dz-kz),-(dy-ky));
    /* Knees track out over the toes while the bar is heavy and come back under him as he
       finishes, which is the difference between a pull and a flat side-on drawing of one.
       The foot counter-rotates by the same amount so it stays planted instead of rolling. */
    const kOut=.085*(1-SMS((p-.74)/.26));
    ['L','R'].forEach(s=>{const lg=F.legs[s],sg=s==='L'?-1:1;
      lg.thigh.rotation.x=thA;lg.shin.rotation.x=shA-thA;lg.foot.rotation.x=-shA;
      lg.thigh.rotation.z=sg*kOut;lg.foot.rotation.z=-sg*kOut});
    // lockout: the traps shrug up and the shoulders draw back (solved for above)
    ['L','R'].forEach(s=>{const sh=F.shoulders[s];sh.position.y=sly;sh.position.z=slz});
    /* head: counter almost all of the torso lean so the neck stays neutral and he looks a
       few feet out in front, the way a lifter actually does. At .62 the head still pointed
       most of the way at the floor and read as a craned, broken neck. */
    F.head.rotation.x=-lean*.88+.13;
    F.neck.rotation.x=-lean*.12;
    // lockout settle: a real lift doesn't just stop dead — the hips finish snapping forward
    // and decay into a small sway rather than freezing on the last frame
    const settle=SMS((p-.9)/.1)*Math.sin(now*7.5)*Math.exp(-Math.max(0,now-2)*2.6);
    F.hips.rotation.x=settle*.03;F.torso.rotation.z=settle*.012+Math.sin(now*24)*.004*grind;
    // breathing: big brace at the bottom, exhale at the top
    const brace=1+.017*(1-SMS((p-.72)/.2))+.005*Math.sin(now*2.1);
    F.chest.scale.set(brace,1,brace);   // the whole rib cage expands; it is one surface now
    /* bar whip. While the middle rises and the plates are still down the bar
       bends by exactly the lift height, so the plates stay planted. Once it is
       airborne the whip settles and wobbles. */
    const lift=barYw-.225;   // world: the bar is outside the scaled body
    let bend=lift<.062?lift:.062-(.062-.03)*SMS((lift-.062)/.15);
    if(lift>.07)bend+=Math.sin(now*13)*.0045*(1-SMS((p-.9)/.1));
    /* He is holding the bar, so the lockout sway has to take it with him: rotating the hips
       swings his hands through an arc about the hip, and if the bar stays put they slide off
       it at the one moment the camera is closest. */
    const sw=settle*.03,swC=Math.cos(sw),swS=Math.sin(sw);
    const hy=hipY*BH,hz=hipZ*BH,ry=barYw-hy,rz=barZw-hz;
    F.bar.position.set(0,hy+ry*swC-rz*swS,hz+ry*swS+rz*swC);
    F.segs.forEach(s=>{const r=s.x/.78;s.m.position.y=-bend*r*r;s.m.rotation.x=Math.atan(-2*bend*r/.78)});
    ['L','R'].forEach(s=>{const sl=F.sleeves[s],sgn=s==='L'?-1:1;
      sl.position.y=-bend;sl.rotation.x=sgn*Math.atan(2*bend*(.84/.78)/.78)});
    return {lean,grind};
  }
  /* mini three.js stage: one real deadlift, filmed like one */
  let three=null;
  if(window.THREE){
    const cv=$('#iavatar');let W=innerWidth,H=innerHeight;
    const R=new THREE.WebGLRenderer({canvas:cv,alpha:true,antialias:true});
    /* full-bleed stage, so the pixel budget is capped by area rather than by screen density */
    const size=()=>{W=cv.clientWidth||innerWidth;H=cv.clientHeight||innerHeight;R.setPixelRatio(Math.min(devicePixelRatio||1,Math.sqrt(2.4e6/(W*H)),2));R.setSize(W,H,false)};size();
    R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFShadowMap;
    if('outputEncoding' in R)R.outputEncoding=THREE.sRGBEncoding;
    R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=1.25;
    const S=new THREE.Scene();
    const C=new THREE.PerspectiveCamera(26,W/H,.05,40);
    S.add(new THREE.HemisphereLight(0xf2f5fb,0x8a8d94,.5));
    const kl=new THREE.DirectionalLight(0xffffff,1.0);kl.position.set(1.9,3.1,2.4);kl.castShadow=true;
    kl.shadow.mapSize.set(1024,1024);Object.assign(kl.shadow.camera,{left:-1.8,right:1.8,top:2.2,bottom:-.5,near:.4,far:9});
    kl.shadow.bias=-.0007;kl.shadow.radius=2.5;S.add(kl);
    /* A back rim is what separates one muscle group from the next on fair skin; without it
       the whole body flattens into a single cream-coloured shape under the key. */
    const rim=new THREE.DirectionalLight(0xdfe7f7,.6);rim.position.set(-2.6,1.6,-2.2);S.add(rim);
    const rim2=new THREE.DirectionalLight(0xffffff,.25);rim2.position.set(2.4,1.2,-2.0);S.add(rim2);
    const fl=new THREE.DirectionalLight(0xffffff,.2);fl.position.set(-1.2,.9,2.6);S.add(fl);
    const F=buildDeadlifter();S.add(F.root);
    // platform: its top face is exactly y=0, which is where the feet are planted
    const plat=new THREE.Mesh(new THREE.BoxGeometry(2.9,.09,1.7),new THREE.MeshStandardMaterial({color:0x050607,roughness:.95}));
    plat.position.set(0,-.046,.06);plat.receiveShadow=true;S.add(plat);
    const inlay=new THREE.Mesh(new THREE.BoxGeometry(2.3,.005,1.16),new THREE.MeshStandardMaterial({color:0x0e0f12,roughness:.9}));
    inlay.position.set(0,.002,.06);inlay.receiveShadow=true;S.add(inlay);
    // a soft contact shadow, so he is planted even past the edge of the shadow map
    {const c2=document.createElement('canvas');c2.width=c2.height=128;const x2=c2.getContext('2d');
     const gr=x2.createRadialGradient(64,64,3,64,64,64);gr.addColorStop(0,'rgba(0,0,0,.45)');gr.addColorStop(1,'rgba(0,0,0,0)');
     x2.fillStyle=gr;x2.fillRect(0,0,128,128);
     const ao=new THREE.Mesh(new THREE.PlaneGeometry(1.45,.9),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c2),transparent:true,depthWrite:false}));
     ao.rotation.x=-Math.PI/2;ao.position.set(0,.005,.01);S.add(ao)}
    let raf=0,running=true,curP=0;const t0=performance.now();
    /* plate i flies in while k runs from i to i+1: fast, one small rebound off the collar */
    const rack=t=>t<=0?0:t>=1?1:1-Math.pow(1-t,3)*Math.cos(t*4.2);
    function load(k){F.plates.forEach(q=>{const t=Math.min(1,Math.max(0,(k-q.i)*1.05));q.g.visible=t>0;q.g.position.x=q.home+q.sgn*(1-rack(t))*1.5})}
    function draw(p){curP=p}
    function frame(){
      if(!running)return;raf=requestAnimationFrame(frame);
      const now=(performance.now()-t0)/1000;
      poseDeadlift(F,curP,now);
      /* camera: start almost down at bar height so the weight reads as heavy, then rise with
         him. It used to sit at 1.5 looking down, which foreshortened the plates into a barrel
         and hid the hinge. Pulled back a little as well, with a longer lens, to flatten that. */
      const e=SMS(curP),asp=W/H,wide=asp>1,fit=2.75/(2*Math.tan(.2269)*asp*(wide?.56:1));
      const yaw=-.52+e*.26,rad=Math.max(wide?6.1:7.4,fit)-e*.45,cy=.98+e*.84;
      C.aspect=asp;C.position.set(Math.sin(yaw)*rad,cy,Math.cos(yaw)*rad);
      C.lookAt(0,.70+e*.48,.02);
      /* he stands right of centre on a wide screen, and in the upper part of a tall one: the number owns the rest */
      C.setViewOffset(W,H,wide?-W*.2:0,wide?-H*.02:H*.13,W,H);
      R.render(S,C);
    }
    /* compile every shader before the timeline runs: the first-frame compile was the hitch you saw mid-lift */
    try{R.compile(S,C)}catch(e){}
    frame();
    addEventListener('resize',size);
    three={draw,load,stop(){if(!running)return;running=false;cancelAnimationFrame(raf);removeEventListener('resize',size);
      // give the GPU its context back; nothing here is drawn again
      setTimeout(()=>{try{R.dispose();const g=R.getContext&&R.getContext();const e=g&&g.getExtension('WEBGL_lose_context');e&&e.loseContext()}catch(e){}},900)}};window.__introDbg={draw,load};
  }
  /* hold the exit curtain until the hero photo is decoded, so it never pops in after the lift */
  const hi=document.querySelector('#top img');
  const heroReady=(hi&&!(hi.complete&&hi.naturalWidth))?new Promise(r=>{hi.addEventListener('load',r,{once:true});hi.addEventListener('error',r,{once:true});setTimeout(r,2500)}).then(()=>hi.decode?hi.decode().catch(()=>{}):0):null;
  three&&three.load(0);
  let shown=-1;const N=LOADING.length,big=$('.intro-n');
  const count=()=>{const k=Math.min(N,Math.floor(o.k+.32));if(k===shown)return;shown=k;n.textContent=KGAT[k];
    if(k)gsap.fromTo(big,{y:7},{y:0,duration:.22,ease:'power3.out',overwrite:'auto'})};
  count();
  itl=gsap.timeline({paused:true})
    .from('#iavatar',{yPercent:7,opacity:0,duration:.6,ease:'power3.out'},0)
    .to(o,{k:N,duration:1.75,ease:'power1.in',onUpdate(){three&&three.load(o.k);count()}},.3)
    .call(()=>{l.textContent='Slack out'},null,2.12)
    .to(o,{p:1,duration:1.75,ease:'none',onUpdate(){three&&three.draw(o.p);
      const t=o.p<.24?'Slack out':o.p<.6?'Off the floor':o.p<.9?'Drive the hips':'Locked out';if(l.textContent!==t)l.textContent=t}},2.12)
    .fromTo(big,{scale:1},{scale:1.035,duration:.14,ease:'power2.out',yoyo:true,repeat:1,transformOrigin:'0 100%'},'-=.1')
    .call(()=>{if(heroReady){itl.pause();heroReady.then(()=>left||itl.resume())}})
    .call(()=>leave(.85),null,'+=.35');
  requestAnimationFrame(()=>requestAnimationFrame(()=>setTimeout(()=>left||itl.play(),60)));
})();
/* ===== GUIDE: cartoon lifter (three.js) ===== */
const __guideBoot=function(){
  if(!window.THREE||REDUCE||matchMedia('(max-height:560px)').matches)return;
  const wrap=$('#guide'),cv=$('#gc'),btn=$('#gbtn'),bub=$('#bubble');if(!wrap||!cv||!btn||!bub)return;
  let W=cv.clientWidth||180,H=cv.clientHeight||220;
  const R=new THREE.WebGLRenderer({canvas:cv,alpha:true,antialias:true,powerPreference:'low-power'});
  /* He looked chewed up on a phone because this was capped at 1 on any touch screen:
     a 180x220 canvas drawn at 180x220 real pixels, then stretched across a 3x display.
     Draw at up to 2x instead. The canvas is tiny, so the cost of this is close to nothing. */
  const DPR=()=>Math.max(1,Math.min(devicePixelRatio||1,2));
  R.setPixelRatio(DPR());R.setSize(W,H,false);
  const S=new THREE.Scene();const C=new THREE.PerspectiveCamera(26,W/H,.1,50);C.position.set(0,1.6,13.5);C.lookAt(0,1.5,0);
  /* The CSS size changes at the 900px breakpoint and again in driving mode, but the
     backing store never followed, so he got stretched on top of being soft. Re-fit
     whenever the element's real size actually changes. */
  function fit(){const w=cv.clientWidth||W,h=cv.clientHeight||H;if(w===W&&h===H)return;
    W=w;H=h;C.aspect=W/H;C.updateProjectionMatrix();R.setPixelRatio(DPR());R.setSize(W,H,false)}
  addEventListener('resize',fit,{passive:true});addEventListener('orientationchange',fit,{passive:true});
  S.add(new THREE.HemisphereLight(0xffffff,0x6a6d75,1.2));const dl=new THREE.DirectionalLight(0xffffff,.75);dl.position.set(3,7,6);S.add(dl);
  const grad=(()=>{const c=document.createElement('canvas');c.width=4;c.height=1;const x=c.getContext('2d');[['#7d7d7d',0],['#b4b4b4',1],['#d9d9d9',2],['#ececec',3]].forEach(([col,i])=>{x.fillStyle=col;x.fillRect(i,0,1,1)});const tx=new THREE.CanvasTexture(c);tx.minFilter=tx.magFilter=THREE.NearestFilter;return tx})();
  const M=c=>new THREE.MeshToonMaterial({color:c,gradientMap:grad});
  const OUT=new THREE.MeshBasicMaterial({color:0x0f1013,side:THREE.BackSide});
  const skin=M(0xf7cd1e),ink=M(0x17181c),hairM=M(0x241f1b),tank=M(0x1d4fc4),white=M(0xf6f4ee),red=M(0xd01f2d),blue=M(0x1d4fc4),steel=M(0xb9b6b0),eyeW=M(0xffffff),gold=M(0xe3e5e9),shade=M(0x0d0d0f);
  const root=new THREE.Group();S.add(root);
  function mesh(g,m,x,y,z,p,sx=1,sy=1,sz=1,ol=.05){const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);p.add(o);if(ol){const k=new THREE.Mesh(g,OUT);k.position.copy(o.position);k.scale.set(sx+ol,sy+ol,sz+ol);p.add(k);o.userData.ol=k}return o}
  const box=(w,h,d)=>new THREE.BoxGeometry(w,h,d);
  /* ---- lego-minifig proportions, verified box skeleton (reliable widths, no floating parts) + lego head/hands ---- */
  /* Legs. These used to be two rigid blocks pinned at a fixed height in the root while the
     torso's hip height animated separately — so every time he sat down to pull, the hips
     slid clean off the top of the legs. And with no knee, the whole leg swung from the hip
     like a plank. Now it's a proper hip -> knee -> ankle chain hanging off a hip group that
     moves with the torso, and the knee angle gets solved so the feet stay planted. */
  const LT=.62,LS=.58,ANK=.05;                       // thigh, shin, ankle height off the floor
  const hips=new THREE.Group();hips.position.y=1.25;root.add(hips);
  const legL=new THREE.Group(),legR=new THREE.Group();legL.position.set(-.28,0,0);legR.position.set(.28,0,0);hips.add(legL,legR);
  const knees=[],feet=[];
  [legL,legR].forEach(l=>{
    mesh(box(.34,.62,.34),ink,0,-.31,0,l);                              // thigh
    const kn=new THREE.Group();kn.position.y=-LT;l.add(kn);knees.push(kn);
    mesh(box(.29,.56,.29),ink,0,-.29,0,kn);                             // shin
    const ft=new THREE.Group();ft.position.y=-LS;kn.add(ft);feet.push(ft);
    mesh(box(.36,.16,.6),white,0,.06,.06,ft);                           // shoe
    mesh(box(.39,.05,.3),red,0,.115,.2,ft,1,1,1,.01);                   // stripe
    mesh(box(.38,.07,.62),ink,0,-.01,.06,ft);                           // sole
  });
  /* Two-link solve in the sagittal plane: given how low the hips are and how far back
     they've travelled, find the thigh and shin angles that leave the ankle planted on the
     floor, knee tracking forward like a real one. tz is how far forward the foot sits
     relative to the hip, which is what keeps him from dragging his feet backwards. */
  function solveLeg(hy,tz){
    const ty=ANK-hy;let d=Math.hypot(tz,ty);const MX=LT+LS-.004;
    if(d>MX)d=MX;if(d<.24)d=.24;
    const al=Math.atan2(tz,-ty);
    const be=Math.acos(Math.max(-1,Math.min(1,(LT*LT+d*d-LS*LS)/(2*LT*d))));
    const pt=al+be,kz=LT*Math.sin(pt),ky=-LT*Math.cos(pt);
    const ps=Math.atan2(tz-kz,-(ty-ky));                                // shin, raked to the foot
    return[-pt,-(ps-pt),ps];                                            // thigh, knee, ankle (sole stays flat)
  }
  /* torso: stepped taper (hip narrow -> chest wide), matches classic minifig silhouette */
  const torso=new THREE.Group();torso.position.y=1.25;root.add(torso);
  mesh(box(.8,.4,.5),ink,0,.05,0,torso); // hips
  mesh(box(.85,.5,.5),tank,0,.48,0,torso); // waist
  mesh(box(1.05,.62,.56),tank,0,1.02,0,torso); // chest / shoulders
  mesh(box(.42,.16,.58),white,0,1.3,.01,torso,1,1,1,.02); // collar stripe
  mesh(box(1.1,.13,.62),ink,0,.26,0,torso); // belt
  mesh(new THREE.TorusGeometry(.32,.032,8,26,3.14),gold,0,1.56,.26,torso,1,1,1,0).rotation.x=1.3; // cuban link chain
  mesh(new THREE.OctahedronGeometry(.09,0),gold,0,1.16,.36,torso,1,1,1,.01); // pendant
  mesh(new THREE.OctahedronGeometry(.045,0),red,0,1.16,.42,torso,1,1,1,0); // gem
  /* arms: chunky muscular, shoulder overlaps well into the chest so there's no gap */
  const armL=new THREE.Group(),armR=new THREE.Group();armL.position.set(-.62,1.42,0);armR.position.set(.62,1.42,0);torso.add(armL,armR);
  [armL,armR].forEach((a,i)=>{const s=i?1:-1;
    mesh(box(.4,.4,.4),tank,0,0,0,a); // shoulder / sleeve cap (overlaps chest edge)
    mesh(box(.32,.26,.32),tank,0,-.25,0,a); // sleeve edge
    mesh(box(.3,.5,.3),skin,0,-.6,0,a); // bicep (bulked up)
    const fo=new THREE.Group();fo.position.set(0,-.86,0);a.add(fo);a.userData.fo=fo;
    mesh(box(.25,.52,.25),skin,0,-.26,0,fo); // forearm (overlaps elbow)
    mesh(box(.17,.06,.27),ink,0,-.46,0,fo); // wristband
    const hand=new THREE.Group();hand.position.set(0,-.56,.02);fo.add(hand);
    mesh(new THREE.SphereGeometry(.17,12,12),skin,0,0,0,hand); // claw base (overlaps wrist)
    mesh(new THREE.TorusGeometry(.11,.05,8,10,3.6),skin,s*.02,-.05,.06,hand,1,1,1,0).rotation.y=1.57; // claw hook
  });
  /* head: classic lego cylinder + stud + printed face, joined to the chest by a proper neck */
  const head=new THREE.Group();head.position.y=1.65;torso.add(head);
  mesh(new THREE.CylinderGeometry(.23,.19,.55,14),skin,0,-.25,0,head); // neck (reaches down into the chest)
  mesh(new THREE.CylinderGeometry(.4,.4,.62,22),skin,0,.31,0,head); // head cylinder
  mesh(new THREE.CylinderGeometry(.09,.09,.09,10),skin,0,.665,0,head,1,1,1,.015); // top stud
  // face plate (used for blink scale) — printed dot-eyes + smile, flat on the cylinder front
  const face=new THREE.Group();face.position.set(0,.31,0);head.add(face);
  [-1,1].forEach(s=>mesh(box(.09,.09,.05),ink,s*.15,.05,.375,face,1,1,1,0));
  mesh(new THREE.TorusGeometry(.13,.022,6,14,2.6),ink,0,-.14,.36,face,1,1,1,0).rotation.z=-Math.PI/2-.3;
  [-1,1].forEach(s=>mesh(box(.11,.03,.04),ink,s*.16,.16,.375,face,1,1,1,0)); // brows
  // drip shades — flat bar lens across the eyes, worn cool
  const shades=new THREE.Group();shades.position.set(0,.36,0);head.add(shades);
  mesh(box(.42,.13,.05),shade,0,0,.39,shades,1,1,1,.015); // lens bar
  [-1,1].forEach(s=>{const c=mesh(new THREE.CylinderGeometry(.08,.08,.06,14),shade,s*.185,0,.39,shades,1,1,1,0);c.rotation.x=1.5708}); // rounded lens ends
  // blocky curly-hair piece sitting on the cylinder head
  const curls=new THREE.Group();head.add(curls);
  for(let i=0;i<24;i++){const a=i*2.5,r=.28+((i*7)%4)*.05,y=.57+((i*5)%4)*.06,sz=.15+((i*3)%3)*.03;
    mesh(box(sz,sz,sz),hairM,Math.cos(a)*r,y,Math.sin(a)*r*.9,curls,1,1,1,.03)}
  for(let i=0;i<8;i++){mesh(box(.16,.16,.16),hairM,-.28+i*.08,.73-Math.abs(i-3.5)*.03,.14+((i*3)%3)*.03,curls,1,1,1,.03)}
  [-1,1].forEach(s=>{for(let i=0;i<3;i++)mesh(box(.13,.13,.13),hairM,s*.4,.45-i*.13,.18+i*.03,curls,1,1,1,.03)}); // sideburns
  // big over-ear headphones, arching clear of the curls
  mesh(new THREE.TorusGeometry(.47,.06,8,20,Math.PI),ink,0,.37,-.03,head,1,1,1,0);
  [-1,1].forEach(s=>{
    mesh(new THREE.CylinderGeometry(.21,.21,.17,16),ink,s*.47,.37,0,head,1,1,1,0).rotation.z=1.57; // cup shell
    mesh(new THREE.CylinderGeometry(.14,.14,.06,16),steel,s*.555,.37,0,head,1,1,1,0).rotation.z=1.57; // inner pad
    mesh(new THREE.CylinderGeometry(.045,.045,.09,10),red,s*.6,.37,0,head,1,1,1,0).rotation.z=1.57; // logo nub
  });
  /* barbell */
  const bar=new THREE.Group();root.add(bar);
  mesh(new THREE.CylinderGeometry(.045,.045,3.2,10),steel,0,0,0,bar,1,1,1,.02).rotation.z=1.57;
  [[-1.3,red,.48],[-1.17,red,.48],[-1.04,blue,.4],[1.3,red,.48],[1.17,red,.48],[1.04,blue,.4]].forEach(([x,m,r])=>{mesh(new THREE.CylinderGeometry(r,r,.11,22),m,x,0,0,bar,1,1,1,.03).rotation.z=1.57});
  bar.position.set(0,.5,.7);
  root.position.y=-2.05;root.rotation.y=.12;
  /* state machine */
  let mode='idle',modeT0=performance.now(),t0=performance.now(),mx=0,my=0,vel=0,lastY=scrollY,hop=0,click=0,blink=0;
  function setMode(m){if(m!==mode){mode=m;modeT0=performance.now()}}
  const ease=k=>k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;
  const seg=(tt,a,b,va,vb)=>tt<=a?va:tt>=b?vb:va+(vb-va)*ease((tt-a)/(b-a));
  const PHONE=matchMedia('(max-width:900px),(pointer:coarse)').matches;
  const GUIDE={
    top:{mode:'idle',hello:"Hey, I'm Swastik. Tap me any time.",tips:["This is swastikk.m: powerbuilding coaching. Strength and size, one plan.","Scroll down, or tap a stop below and I'll take you there."]},
    load:{mode:'lift',hello:"That bar's loading to 230 kg. My deadlift.",tips:["Keep scrolling, the bar loads plate by plate up to 230 kg.","230 kg. My heaviest conventional deadlift."]},
    drive:PHONE?{mode:'point',hello:"Want the full story? Lift through it.",tips:["13 chapters from 68 kg to 102 kg. Lift through them, or just read.","Thirteen chapters, in order. About two minutes."]}
      :{mode:'point',hello:"Want the full story? Drive through it.",tips:["Hit Start engine. 13 chapters from 68 kg to 102 kg.","Thirteen chapters, in order, on boards you read from the driver's seat.","There's a hill that loads the deadlift as you climb, and a pond you can drive into."]},
    trans:{mode:'flex',hello:"68 kg on a plastic chair. Then 102.",tips:["Scroll and the photo wipes from before to after.","Same person. Only thing that changed: the plan, and actually sticking to it."]},
    work:{mode:'flex',hello:"Real training photos, no filter.",tips:["Deadlift, double biceps, triceps, curls. Swipe the strip on phone."]},
    offer:{mode:'idle',hello:"This is what you get. All of it.",tips:["A program built for you, form checks on video, food that fits, weekly check-ins, and WhatsApp access to me."]},
    price:{mode:'point',hello:"From ₹699 a month. Less than your whey.",tips:["Three plans: ₹699, ₹1,499 or ₹2,499 a month.","Apex adds 24/7 guidance and in-person coaching when available."]},
    results:{mode:'flex',hello:"My numbers, not a pitch.",tips:["68 to 102 kg, 520 kg total across squat, bench and deadlift.","More on Instagram @swastikk.m."]},
    nope:{mode:'idle',hello:"Honest filter. Read it twice.",tips:["If you want abs in 21 days, this isn't it. If you'll show up three days a week, it is."]},
    apply:{mode:'point',hello:"Two minutes, mostly taps.",tips:["9 quick questions. Mostly taps.","Your answers save if you close the tab. I reply on WhatsApp."]},
  };
  const STOPS=[['drive',PHONE?'Story':'Drive'],['trans','Proof'],['price','Price'],['apply','Apply']];
  let cur='',tmr,tipI=0;
  const root2=document.documentElement;
  const busy=()=>root2.classList.contains('driving')||root2.classList.contains('rd-lock')||wrap.classList.contains('hush');
  const hide=()=>{clearTimeout(tmr);bub.classList.remove('show')};
  function bshow(html,ms){if(busy())return;clearTimeout(tmr);bub.classList.remove('show');setTimeout(()=>{if(busy())return;bub.innerHTML=html;bub.classList.add('show')},160);tmr=setTimeout(hide,ms||4200)}
  /* he speaks up on his own only where there is empty floor under the bubble; tap him anywhere */
  const ALOUD=new Set(PHONE?['load','drive']:['load','work','nope']);
  function say(k){if(k===cur||busy())return;cur=k;tipI=0;const G=GUIDE[k];if(!G)return;setMode(G.mode);if(ALOUD.has(k))bshow('<p>'+G.hello+'</p>',PHONE?2600:3800)}
  const secs=Object.keys(GUIDE).map(id=>document.getElementById(id)).filter(Boolean);
  const io=new IntersectionObserver(es=>{es.forEach(e=>{if(e.isIntersecting&&wrap.classList.contains('on'))say(e.target.id)})},{rootMargin:'-40% 0px -40% 0px'});secs.forEach(s=>io.observe(s));
  addEventListener('pointermove',e=>{mx=(e.clientX/innerWidth-0.12)*2;my=(e.clientY/innerHeight-0.82)*2},{passive:true});
  btn.addEventListener('click',()=>{click=1;const G=GUIDE[cur]||GUIDE.top;setMode(G.mode);const tip=G.tips[tipI%G.tips.length];tipI++;
    /* he only speaks up to a screen reader when he was asked */
    bub.setAttribute('aria-live','polite');
    bshow('<p>'+tip+'</p><div class="bchips">'+STOPS.map(([id,l])=>'<button type="button" data-go="'+id+'">'+l+'</button>').join('')+'</div>',8000)});
  bub.addEventListener('click',e=>{const b=e.target.closest('[data-go]');if(!b)return;const el=document.getElementById(b.dataset.go);if(el)el.scrollIntoView({behavior:'smooth'});hide()});
  new MutationObserver(()=>{fit();if(busy())hide()}).observe(root2,{attributes:true,attributeFilter:['class']});
  const L=(a,b,k)=>a+(b-a)*k;
  setInterval(()=>{blink=1},3200+Math.random()*1500);
  let gLast=0;
  /* This is a second WebGL scene. It used to redraw every frame forever, even while
     hidden and even while the game had the screen. Now it only draws when visible,
     at 30fps, and drops to 10fps whenever the game is running. */
  function gRate(){
    if(!wrap.classList.contains('on')||document.hidden||busy()||root2.classList.contains('at-foot'))return 0;
    const r=wrap.getBoundingClientRect();
    if(r.bottom<=0||r.top>=innerHeight+40)return 0;
    return matchMedia('(hover:hover)').matches?33:55;
  }
  function frame(now){
    requestAnimationFrame(frame);
    const rate=gRate();
    if(!rate||now-gLast<rate)return;
    gLast=now;const t=(now-t0)/1000;
    const dy=scrollY-lastY;lastY=scrollY;vel=L(vel,Math.max(-1,Math.min(1,dy/40)),.15);
    if(click){hop=1;click=0}hop=L(hop,0,.06);blink=L(blink,0,.25);
    let aL=0,aR=0,aLz=0,aRz=0,fL=0,fR=0,barY=.5,barZ=.7,torsoX=0,barVis=true,bob=0,hipY=1.25,legX=0,twistY=0,nod=0,tilt=0;
    if(mode==='lift'){const p=window.__load||0;torsoX=L(.7,.03,p);hipY=L(.95,1.25,p);barY=L(.5,1.45,p);barZ=L(.75,.55,p);aL=aR=L(1.0,.05,p)}
    else if(mode==='flex'){aLz=2.45;aRz=-2.45;aL=aR=-.35;fL=-2.1;fR=-2.1;barVis=false;bob=Math.sin(t*3)*.03}
    else if(mode==='point'){aR=-1.55;aL=.25;fR=-.2;barVis=false;bob=Math.sin(t*3)*.03}
    else if(mode==='workout'){
      /* warm-up (arm raises x2, bodyweight squats x2, torso twists) then a full 2-rep deadlift */
      const wt=(now-modeT0)/1000;barVis=wt>=7.9&&wt<13.4;
      if(wt<.5){aL=aR=.15}
      else if(wt<1.3){torsoX=seg(wt,.5,1.3,0,-.08);aL=aR=seg(wt,.5,1.3,.15,1.5)}
      else if(wt<1.9){torsoX=seg(wt,1.3,1.9,-.08,0);aL=aR=seg(wt,1.3,1.9,1.5,.15)}
      else if(wt<2.7){torsoX=seg(wt,1.9,2.7,0,-.08);aL=aR=seg(wt,1.9,2.7,.15,1.5)}
      else if(wt<3.3){torsoX=seg(wt,2.7,3.3,-.08,0);aL=aR=seg(wt,2.7,3.3,1.5,.15)}
      else if(wt<4.1){torsoX=seg(wt,3.3,4.1,0,.4);hipY=seg(wt,3.3,4.1,1.25,.92);legX=seg(wt,3.3,4.1,0,-.22);aL=aR=seg(wt,3.3,4.1,.15,.55)}
      else if(wt<4.8){torsoX=seg(wt,4.1,4.8,.4,0);hipY=seg(wt,4.1,4.8,.92,1.25);legX=seg(wt,4.1,4.8,-.22,0);aL=aR=seg(wt,4.1,4.8,.55,.15)}
      else if(wt<5.6){torsoX=seg(wt,4.8,5.6,0,.4);hipY=seg(wt,4.8,5.6,1.25,.92);legX=seg(wt,4.8,5.6,0,-.22);aL=aR=seg(wt,4.8,5.6,.15,.55)}
      else if(wt<6.3){torsoX=seg(wt,5.6,6.3,.4,0);hipY=seg(wt,5.6,6.3,.92,1.25);legX=seg(wt,5.6,6.3,-.22,0);aL=aR=seg(wt,5.6,6.3,.55,.15)}
      else if(wt<6.9){twistY=seg(wt,6.3,6.9,0,.5);torsoX=seg(wt,6.3,6.9,0,.08);hipY=1.25;aL=aR=.15}
      else if(wt<7.5){twistY=seg(wt,6.9,7.5,.5,-.5);torsoX=.08;hipY=1.25;aL=aR=.15}
      else if(wt<7.9){twistY=seg(wt,7.5,7.9,-.5,0);torsoX=seg(wt,7.5,7.9,.08,0);hipY=1.25;aL=aR=.15}
      else if(wt<8.7){torsoX=seg(wt,7.9,8.7,0,.7);hipY=seg(wt,7.9,8.7,1.25,.95);legX=seg(wt,7.9,8.7,0,-.12);aL=aR=seg(wt,7.9,8.7,.15,1.0);barY=.5;barZ=.75}
      else if(wt<9.6){torsoX=seg(wt,8.7,9.6,.7,.03);hipY=seg(wt,8.7,9.6,.95,1.25);legX=seg(wt,8.7,9.6,-.12,0);aL=aR=seg(wt,8.7,9.6,1.0,.05);barY=seg(wt,8.7,9.6,.5,1.45);barZ=seg(wt,8.7,9.6,.75,.55)}
      else if(wt<10.1){torsoX=.03;hipY=1.25;aL=aR=.05;barY=1.45;barZ=.55}
      else if(wt<11.0){torsoX=seg(wt,10.1,11.0,.03,.7);hipY=seg(wt,10.1,11.0,1.25,.95);legX=seg(wt,10.1,11.0,0,-.12);aL=aR=seg(wt,10.1,11.0,.05,1.0);barY=seg(wt,10.1,11.0,1.45,.5);barZ=seg(wt,10.1,11.0,.55,.75)}
      else if(wt<11.9){torsoX=seg(wt,11.0,11.9,.7,.03);hipY=seg(wt,11.0,11.9,.95,1.25);legX=seg(wt,11.0,11.9,-.12,0);aL=aR=seg(wt,11.0,11.9,1.0,.05);barY=seg(wt,11.0,11.9,.5,1.45);barZ=seg(wt,11.0,11.9,.75,.55)}
      else if(wt<12.5){torsoX=.03;hipY=1.25;aL=aR=.05;barY=1.45;barZ=.55}
      else if(wt<13.4){torsoX=seg(wt,12.5,13.4,.03,0);hipY=1.25;aL=aR=seg(wt,12.5,13.4,.05,.15);barY=seg(wt,12.5,13.4,1.45,.5);barZ=seg(wt,12.5,13.4,.55,.75)}
      else{aL=aR=.15}
    }
    else{
      /* Idle is the pose he's in most of the time, so idle IS the deadlift. He used to be
         frozen mid-hinge here, which read as a prop; then he stood around, which read as
         not lifting at all. Now he works through a real rep on a loop: set, pull, lock it
         out, control it back down, breathe, go again. Same p=0 bottom / p=1 lockout
         mapping the scroll-driven lift uses, so both modes agree on what a rep looks like. */
      const P=4.6,u=(t%P)/P;
      let p;
      if(u<.10)p=0;                          // set up on the bar, take the breath
      else if(u<.34)p=ease((u-.10)/.24);     // pull
      else if(u<.52)p=1;                     // lockout, hold it honest
      else if(u<.76)p=1-ease((u-.52)/.24);   // control it down, no dropping
      else p=0;                              // reset on the floor before the next one
      const br=Math.sin(t*2.4)*.012,grind=p>.05&&p<.95?Math.sin(t*22)*.004:0;
      torsoX=L(.70,.03,p);hipY=L(.95,1.25,p)+br;
      barY=L(.50,1.45,p);barZ=L(.75,.55,p);barVis=true;
      bob=br+grind;                          // bar speed slows and the body shakes mid-pull
      nod=Math.sin(t*3.6)*.05*(1-p);         // headphones on between reps, head still under load
      twistY=Math.sin(t*.5)*.03*(1-p);
    }
    /* The pull looked wrong because the arms and the bar were animated on two separate
       timelines: the arms swung through their own arc while the bar moved through its
       own, so the hands drifted off the bar mid-rep and it stopped reading as a deadlift.
       Solve it instead. The arm is a straight line from the shoulder, so work out where
       the shoulder actually is (the torso hinge moves it), point the arm at the bar, and
       put the bar exactly where the hand lands. Arms stay straight, hands stay attached,
       and the bar travels the short vertical line it does in real life. */
    /* A hinge sends the hips BACKWARD as the chest comes down — that was missing, so his
       shoulders swung way out over the bar and the arms had to reach forward to find it,
       which is why lockout looked like a front raise. Counterweight the hips and the
       shoulders stay stacked over the bar. */
    const hipZ=-.85*Math.sin(torsoX);
    /* any time a bar is in shot he is holding it — idle reps included */
    const grip=barVis;
    if(grip){
      const SH=1.42,ARM=1.42,BZ=.12;                            // shoulder height, arm length, bar over midfoot
      barZ=BZ;                                                  // the bar does not wander forward mid-rep
      let shY=hipY+SH*Math.cos(torsoX),shZ=hipZ+SH*Math.sin(torsoX);
      let d=Math.hypot(barY-shY,barZ-shZ);
      // at the bottom of the rep the floor is further than his arms are long, so sit the
      // hips down the difference rather than stretching him or leaving the bar hanging
      if(d>ARM){hipY-=(d-ARM);shY=hipY+SH*Math.cos(torsoX)}
      const dy=barY-shY,dz=barZ-shZ;d=Math.hypot(dy,dz)||1;
      const th=Math.atan2(-dz/d,-dy/d);                         // arm angle in world, straight down = 0
      aL=aR=th-torsoX;fL=fR=0;                                  // elbows locked, nobody curls a deadlift
      barY=shY-ARM*Math.cos(th);barZ=shZ-ARM*Math.sin(th);      // bar rides the hands, not its own path
    }

    torso.rotation.x=L(torso.rotation.x,torsoX,.1);
    torso.position.y=L(torso.position.y,hipY,.1);torso.position.z=L(torso.position.z,hipZ,.1);
    torso.rotation.y=L(torso.rotation.y,twistY,.1);
    /* hips carry the legs now, so the pelvis can never separate from them again */
    hips.position.y=L(hips.position.y,hipY,.1);hips.position.z=L(hips.position.z,hipZ,.1);
    const[tq,kq,fq]=solveLeg(hips.position.y,-hips.position.z);
    legL.rotation.x=L(legL.rotation.x,tq+legX,.15);legR.rotation.x=L(legR.rotation.x,tq+legX,.15);
    knees[0].rotation.x=L(knees[0].rotation.x,kq,.15);knees[1].rotation.x=L(knees[1].rotation.x,kq,.15);
    feet[0].rotation.x=L(feet[0].rotation.x,fq,.15);feet[1].rotation.x=L(feet[1].rotation.x,fq,.15);
    armL.rotation.x=L(armL.rotation.x,aL,.1);armR.rotation.x=L(armR.rotation.x,aR,.1);
    armL.rotation.z=L(armL.rotation.z,aLz,.1);armR.rotation.z=L(armR.rotation.z,aRz,.1);
    armL.userData.fo.rotation.x=L(armL.userData.fo.rotation.x,fL,.1);armR.userData.fo.rotation.x=L(armR.userData.fo.rotation.x,fR,.1);
    bar.visible=barVis;bar.position.y=L(bar.position.y,barY,.1);bar.position.z=L(bar.position.z,barZ,.1);
    /* That left-to-right slant was scroll velocity tilting the bar on its Z axis while
       both hands stayed level — so the bar sheared through the grip. A loaded bar does
       not tilt. Hold it dead level any time he is actually holding it. */
    bar.rotation.z=L(bar.rotation.z,grip?0:-vel*.12,.12);
    head.rotation.y=L(head.rotation.y,mx*.45+tilt,.08);head.rotation.x=L(head.rotation.x,-my*.3-torso.rotation.x*.8+nod,.08);
    head.rotation.z=L(head.rotation.z,tilt*.5,.08);
    root.position.y=-2.05+bob+Math.sin(t*9)*hop*.25+hop*.5;
    /* squash-stretch and the idle yaw both read as more slant once there is a bar in
       shot, so flatten them out and square him to camera for the duration of the pull */
    const sq=1+Math.abs(vel)*(grip?0:.1);root.scale.set(1/Math.sqrt(sq),sq,1/Math.sqrt(sq));
    root.rotation.y=L(root.rotation.y,grip?.02:.12+Math.sin(t*.7)*.06+vel*.1,.1);
    face.scale.y=1.05-blink*.35;if(face.userData.ol)face.userData.ol.scale.y=1.1-blink*.35;
    torso.scale.setScalar(1+Math.sin(t*2)*.012);
    R.render(S,C);
  }
  requestAnimationFrame(frame);
  let warmedUp=false;
  function playWorkout(){
    if(busy()||mode==='workout')return;
    setMode('workout');
    /* he announces the first warm-up; after that he just trains */
    if(!warmedUp&&!PHONE){warmedUp=true;bshow('<p>Let me warm up first.</p>',2600);setTimeout(()=>{if(mode==='workout')bshow('<p>Now the deadlift.</p>',2600)},7900)}
    setTimeout(()=>{if(mode==='workout')setMode((GUIDE[cur]||GUIDE.top).mode)},13700);
  }
  function scheduleWorkout(){setTimeout(()=>{if(!busy()&&mode!=='workout')playWorkout();scheduleWorkout()},14000+Math.random()*9000)}
  const show=()=>{wrap.classList.add('on');say('top');setTimeout(playWorkout,5200);scheduleWorkout()};
  /* hold him back until the hero has been read, so he never sits on top of the headline CTA */
  const showWhenPastHero=()=>{
    let done=false;
    const check=()=>{if(done)return;const h=document.querySelector('#hero,.hero')||document.querySelector('#top>*');
      const past=!h||h.getBoundingClientRect().bottom<innerHeight*.5;
      if(past){done=true;removeEventListener('scroll',check);show()}};
    addEventListener('scroll',check,{passive:true});check()};
  /* the form needs the room more than he does; #card can mount late, so look for it until it is there */
  const watchCard=()=>{const card=$('#card');if(!card){setTimeout(watchCard,1200);return}
    const under=new Set(),mark=es=>{es.forEach(e=>{if(e.isIntersecting)under.add(e.target);else under.delete(e.target)});wrap.classList.toggle('hush',under.size>0);if(under.size)hide()};
    new IntersectionObserver(mark,{threshold:[0,.1]}).observe(card);
    /* anything marked data-guide-clear (a row of main buttons) gets his corner to itself */
    const low=new IntersectionObserver(mark,{rootMargin:'-'+Math.max(0,innerHeight-wrap.offsetHeight-8)+'px 0px 0px 0px'});$$('[data-guide-clear]').forEach(e=>low.observe(e))};
  watchCard();
  showWhenPastHero();
};
/* three.js may not be in yet when the intro was skipped this session: fetch it once the page is idle */
window.__introDone.then(()=>__idle(async()=>{if(REDUCE||matchMedia('(max-height:560px)').matches)return;if(!window.THREE)await __script('/engines/vendor/three-r128.min.js');__guideBoot()},2500));
(function(){try{const f=document.querySelector('footer');if(!f||!('IntersectionObserver' in window))return;
  new IntersectionObserver(es=>es.forEach(e=>document.documentElement.classList.toggle('at-foot',e.isIntersecting)),{rootMargin:'0px 0px -40px 0px'}).observe(f)}catch(e){}})();
window.__slEngines=true;
})();
