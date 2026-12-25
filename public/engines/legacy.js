/* The bridge to the driving world. three.js r128, no build step. The world is its own file
   (drive.js) and is only fetched when somebody starts the engine. src/lib/engines.ts loads this. */
(function(){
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
