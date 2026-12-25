/* The two small engines of swastikk.m: the opening lift (its picture is drawn by intro-stage.js)
   and the bridge to the driving world. three.js r128, no build step. The world is its own file
   (drive.js) and is only fetched when somebody starts the engine. src/lib/engines.ts loads this. */
(function(){
const $=s=>document.querySelector(s);
const REDUCE=matchMedia('(prefers-reduced-motion: reduce)').matches;
const G=!!(window.gsap&&window.ScrollTrigger)&&!REDUCE;
function lockScroll(on){document.documentElement.classList.toggle('locked',!!on);document.body.classList.toggle('locked',!!on)}
function heroIn(){if(window.__slHero)return;window.__slHero=true;window.dispatchEvent(new CustomEvent('sl:intro-done'))}
/* ===== INTRO ===== */
const intro=$('#intro');
function endIntro(){if(intro.classList.contains('gone')&&window.__slHero)return;intro.classList.add('gone');document.documentElement.classList.remove('opening');lockScroll(false);heroIn();G&&ScrollTrigger.refresh()}
(function(){
  const seen=!!(window.__slSeen||window.__slHero||!window.__introShot);
  if(!seen&&G)lockScroll(true);
  if(!G||seen){setTimeout(endIntro,0);return}
  intro.classList.add('run');
  /* The plates on the bar in the photo: three red and two yellow a side. Kind, thickness, radius,
     rubber; thicknesses are measured off the picture. No weight is written anywhere, on purpose. */
  const LOADING=[[25,.0874,.225,0xc8141f],[25,.0874,.225,0xc8141f],[25,.0874,.225,0xc8141f],[15,.0629,.225,0xe8c200],[15,.0629,.225,0xe8c200]];
  const N=LOADING.length;
  const shot=window.__introShot(intro),cv=$('#iavatar');
  let three=null;try{if(window.THREE&&window.__introStage)three=window.__introStage(cv,{LOADING,fit:shot.fit})}catch(e){three=null}
  if(!three)cv.remove();
  const o={k:0,p:0,u:0,v:0};
  let itl=null,left=false,shown=-1;
  const open=()=>shot.open(o.u);
  /* every pair that lands knocks the bar down a touch */
  const count=()=>{const k=Math.min(N,Math.floor(o.k+.36));if(k===shown)return;shown=k;
    if(!three)gsap.to(o,{u:.02+.2*k/N,duration:.24,ease:'back.out(1.6)',onUpdate:open});
    else if(k)gsap.fromTo(cv,{y:5},{y:0,duration:.24,ease:'power3.out',overwrite:'auto'})};
  /* Without WebGL the photo does the loading itself: a slot along the bar opens a little with every pair. */
  const load=()=>{count();three&&three.load(o.k)};
  const pull=()=>{three&&three.draw(o.p)};
  const finish=()=>{three&&three.stop();shot.stop();endIntro()};
  /* The photo grows into the hero tile. Then the lights go out on the lift, and come up on his arms
     with the menu bar: the hero starts from the same black (Hero.tsx). */
  const leave=d=>{if(left)return;left=true;itl&&itl.pause();gsap.killTweensOf(o);
    if(!shot.canSettle()||scrollY>innerHeight*.5){heroIn();gsap.to(intro,{autoAlpha:0,duration:.35,onComplete:finish});return}
    const t=gsap.timeline({onComplete:finish}),quick=o.u<1,at=quick?.2:0;
    if(quick){o.u=Math.max(o.u,.001);t.to(o,{u:1,duration:.34,ease:'power3.out',onUpdate:open},0).to(cv,{autoAlpha:0,duration:.22},.05)}
    t.call(()=>{lockScroll(false);intro.classList.add('settling')},null,at)
     .to('#ishake',{scale:1,duration:.15},0).to('#skip',{autoAlpha:0,duration:.22,ease:'power2.out'},quick?.05:0)
     .to(o,{v:1,duration:d,ease:'expo.inOut',onUpdate(){shot.settle(o.v)}},at)
     .to({k:0},{k:1,duration:.34,ease:'steps(4)',onUpdate(){const k=this.ratio;shot.lights(k<.2?0:k<.45?.7:k<.7?.3:1)}},at+d*.86)
     .to({},{duration:.14})};
  $('#skip').onclick=()=>leave(.62);
  /* never open the shot before both the photo and the page's own copy of it are decoded */
  const ready=e=>!e?0:new Promise(r=>{if(e.complete&&e.naturalWidth)return r();e.addEventListener('load',r,{once:true});e.addEventListener('error',r,{once:true});setTimeout(r,2500)}).then(()=>e.decode?e.decode().catch(()=>{}):0);
  let there=false;const heroReady=Promise.all([ready($('#ipic')),ready(document.querySelector('#top img'))]).then(()=>{there=true});
  const gate=()=>{if(!there){itl.pause();heroReady.then(()=>left||itl.resume())}};
  load();pull();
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
    .to(o,{u:1,duration:.7,ease:'expo.inOut',onUpdate:open},2.3)
    .call(()=>leave(.95),null,3.5);
  window.__introDbg={load:k=>{o.k=k;load()},draw:p=>{o.p=p;pull()},open:u=>{o.u=u;open()},settle:v=>shot.settle(v),leave,stage:three,shot,tl:itl};
  requestAnimationFrame(()=>requestAnimationFrame(()=>setTimeout(()=>{if(left||window.__introHold)return;itl.play();/* a crawling device is let out after 9 s */setTimeout(()=>leave(.62),9000)},60)));
})();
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
(function(){try{const f=document.querySelector('footer');if(!f||!('IntersectionObserver' in window))return;
  new IntersectionObserver(es=>es.forEach(e=>document.documentElement.classList.toggle('at-foot',e.isIntersecting)),{rootMargin:'0px 0px -40px 0px'}).observe(f)}catch(e){}})();
window.__slEngines=true;
})();
