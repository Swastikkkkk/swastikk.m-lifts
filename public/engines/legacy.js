/* The two small engines of swastikk.m: the opening deadlift (its picture is drawn by
   intro-stage.js) and the lego guide.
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
function endIntro(){if(intro.classList.contains('gone')&&window.__slHero){__introRes();return}intro.classList.add('gone');setTimeout(()=>__introRes(),2400);lockScroll(false);heroIn();G&&ScrollTrigger.refresh()}
(function(){
  const seen=!!(window.__slSeen||window.__slHero||!window.__introShot);
  if(!seen&&G)lockScroll(true);
  if(!G||seen){setTimeout(endIntro,0);return}
  intro.classList.add('run');
  /* What is on the bar in the photo: three red 25s and two yellow 15s a side. 20 + 2 x 105 = 230.
     kg, thickness, radius, rubber. Thicknesses are measured off the picture. */
  const LOADING=[[25,.0874,.225,0xc8141f],[25,.0874,.225,0xc8141f],[25,.0874,.225,0xc8141f],[15,.0629,.225,0xe8c200,'#0f1013'],[15,.0629,.225,0xe8c200,'#0f1013']];
  const KGAT=LOADING.reduce((a,q)=>{a.push(a[a.length-1]+q[0]*2);return a},[20]),N=LOADING.length;
  const shot=window.__introShot(intro),cv=$('#iavatar'),n=[...intro.querySelectorAll('.introNum')],l=[...intro.querySelectorAll('.introL')],big=[...intro.querySelectorAll('.intro-n')];
  let three=null;try{if(window.THREE&&window.__introStage)three=window.__introStage(cv,{LOADING,fit:shot.fit})}catch(e){three=null}
  if(!three)cv.remove();
  const o={k:0,p:0,u:0,v:0},say=t=>l.forEach(e=>{if(e.textContent!==t)e.textContent=t});
  let itl=null,left=false,shown=-1;
  const open=()=>shot.open(o.u);
  const count=()=>{const k=Math.min(N,Math.floor(o.k+.36));if(k===shown)return;shown=k;n.forEach(e=>e.textContent=KGAT[k]);
    if(!three)gsap.to(o,{u:.02+.2*k/N,duration:.24,ease:'back.out(1.6)',onUpdate:open});
    if(k)gsap.fromTo(big,{y:7},{y:0,duration:.22,ease:'power3.out',overwrite:'auto'})};
  /* Without WebGL the photo does the loading itself: a slot along the bar opens a little with every pair. */
  const load=()=>{count();three&&three.load(o.k)};
  const pull=()=>{three&&three.draw(o.p);say(o.p<.24?'Slack out':o.p<.6?'Off the floor':o.p<.94?'Drive the hips':'Locked out')};
  const finish=()=>{three&&three.stop();shot.stop();endIntro()};
  /* The photo moves into the hero tile and the page is simply there around it. */
  const leave=d=>{if(left)return;left=true;itl&&itl.pause();gsap.killTweensOf(o);
    if(!shot.canSettle()||scrollY>innerHeight*.5){heroIn();gsap.to(intro,{autoAlpha:0,duration:.35,onComplete:finish});return}
    const t=gsap.timeline({onComplete:finish}),quick=o.u<1;
    if(quick){o.u=Math.max(o.u,.001);t.to(o,{u:1,duration:.34,ease:'power3.out',onUpdate:open},0).to(cv,{autoAlpha:0,duration:.22},.05)}
    t.call(()=>{window.dispatchEvent(new CustomEvent('sl:intro-shot'));lockScroll(false);intro.classList.add('settling')},null,quick?.2:0)
     .to('#ishake',{scale:1,duration:.15},0).to('#intro .itext,#skip',{autoAlpha:0,duration:.22,ease:'power2.out'},quick?.05:0)
     .to(o,{v:1,duration:d,ease:'expo.inOut',onUpdate(){shot.settle(o.v)}},quick?.2:0)
     .call(()=>{if(!window.__slHero)heroIn()},null,(quick?.2:0)+d*.42)};
  $('#skip').onclick=()=>leave(.62);
  /* never open the shot before both the photo and the page's own copy of it are decoded */
  const ready=e=>!e?0:new Promise(r=>{if(e.complete&&e.naturalWidth)return r();e.addEventListener('load',r,{once:true});e.addEventListener('error',r,{once:true});setTimeout(r,2500)}).then(()=>e.decode?e.decode().catch(()=>{}):0);
  let there=false;const heroReady=Promise.all([ready($('#ipic')),ready(document.querySelector('#top img'))]).then(()=>{there=true});
  const gate=()=>{if(!there){itl.pause();heroReady.then(()=>left||itl.resume())}};
  load();pull();say('Loading the bar');
  itl=gsap.timeline({paused:true});
  if(three)itl.from(cv,{opacity:0,duration:.45,ease:'power2.out'},0)
    .to(o,{k:N,duration:1.4,ease:'power1.in',onUpdate:load},.2)
    .to(o,{p:1,duration:1.2,ease:'none',onUpdate:pull},1.6)
    .call(gate,null,2.7)
    /* the match cut: the picture opens from the bar, and the studio bar hands over to the real one */
    .to(o,{u:1,duration:.5,ease:'expo.inOut',onUpdate:open},2.7)
    .to('#ishake',{scale:1.022,duration:.1,ease:'power2.out'},2.84).to('#ishake',{scale:1,duration:.6,ease:'expo.out'},2.94)
    .to(cv,{autoAlpha:0,duration:.24,ease:'power1.inOut'},2.9)
    .call(()=>leave(.95),null,3.62);
  else itl.call(gate,null,.05).to(o,{k:N,duration:1.5,ease:'power1.in',onUpdate:load},.3)
    .call(()=>say('Slack out'),null,1.9).to(o,{u:1,duration:.7,ease:'expo.inOut',onUpdate:open},2.3).call(()=>say('Locked out'),null,2.6)
    .call(()=>leave(.95),null,3.5);
  window.__introDbg={load:k=>{o.k=k;load()},draw:p=>{o.p=p;pull()},open:u=>{o.u=u;open()},settle:v=>shot.settle(v),leave,stage:three,shot,tl:itl};
  requestAnimationFrame(()=>requestAnimationFrame(()=>setTimeout(()=>{if(left||window.__introHold)return;itl.play();/* a crawling device is let out after 9 s */setTimeout(()=>leave(.62),9000)},60)));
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
