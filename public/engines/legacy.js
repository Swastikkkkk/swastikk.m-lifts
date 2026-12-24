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
/* The guide used to be a second three.js scene here. It is a plate in the nav now: src/sections/Guide.tsx. */
(function(){try{const f=document.querySelector('footer');if(!f||!('IntersectionObserver' in window))return;
  new IntersectionObserver(es=>es.forEach(e=>document.documentElement.classList.toggle('at-foot',e.isIntersecting)),{rootMargin:'0px 0px -40px 0px'}).observe(f)}catch(e){}})();
window.__slEngines=true;
})();
