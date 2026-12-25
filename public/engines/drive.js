/* The driving world of swastikk.m: thirteen chapters on roadside boards, one closed loop.
   three.js r128 + cannon.js, no build step. Fetched and built only when somebody starts the
   engine: legacy.js calls window.__buildWorld(onStage) and awaits it. onStage(n) lets the
   loading bar paint between the blocking stages, so its progress is the real progress. */
(function(){
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
/* A click makes the audio context while the gesture is still fresh; the build takes longer
   than a gesture lives. */
window.__armAudio=()=>{try{window.__slAC=window.__slAC||new (window.AudioContext||window.webkitAudioContext)()}catch(e){}};
window.__buildWorld=async function(onStage){
  /* the car models: asked for first, needed last */
  const CARGET=(f,n)=>fetch('/assets/drive/'+f).then(r=>{if(!r.ok)throw new Error('cars '+r.status);return r.arrayBuffer()}).catch(e=>{if(n)return CARGET(f,n-1);throw e}),CARBUF=CARGET('cars.bin?v=2',1),CCNEAR='car.bin?v=1',CCFAR='car-lo.bin?v=1',CCBUF=CARGET(matchMedia('(hover:hover)').matches?CCNEAR:CCFAR,1);CARBUF.catch(()=>{});CCBUF.catch(()=>{});
  const TREEBUF=fetch('/assets/world/trees.bin').then(r=>r.ok?r.arrayBuffer():null).catch(()=>null);
  const IMG=n=>new URL('/assets/img/'+n+'.jpg',location.href).href;
  const PH={before:IMG('bImg'),flex:IMG('aImg'),dead:IMG('heroImg'),mirror:IMG('fImg'),lock:IMG('gLock'),dbb:IMG('gDbb'),tri:IMG('gTri'),curl:IMG('gCurl'),crowd:IMG('gCrowd')};
  const GP=i=>IMG('gp'+i);
  /* Every photograph in the story bible belongs to a checkpoint, so none of them are
     scattered round the map as decoration any more — they are installed at the chapter
     they were taken for, in the order the bible puts them in. */
  const WA_TXT=encodeURIComponent("Hi Swastik! I just drove through your story on the swastikk.m site. I want to join the powerbuilding coaching. How do I start?");
  /* ----------------------------------------------------------------------------
     THE STORY. Sourced verbatim from "TRACK STORY BIBLE, 68 to 102": thirteen
     checkpoints, in the bible's order, with the bible's hook lines, numbers and
     reference photographs. u runs 0..1 round the loop, so the order on the road is
     the order in the document. Nothing here is invented: where the bible gives no
     number, none is shown.
     photos[] is that checkpoint's reference set, first one on the main board and the
     rest installed beside it — never shuffled, never reused somewhere else.
     ---------------------------------------------------------------------------- */
  const JOURNEY=[
    {id:'cp01',chapter:'01',name:'The joke',u:.008,side:1,kind:'photo',bw:68,
     hook:'Nobody asked how I was. They just told me how I looked.',
     stat:'11th standard, post mid-terms',
     title:'The joke',sub:'11th standard, post mid-terms',
     line:'\u201cNobody asked how I was. They just told me how I looked.\u201d',
     line2:'Badminton till 6:30. Then a relative, in front of everyone: look at your face and arms.',
     photos:[{src:GP(1),ar:.549,cap:'11th standard'}]},

    {id:'cp02',chapter:'02',name:'The first rep',u:.075,side:-1,kind:'photo',bw:68,
     hook:'Bad form. Borrowed courage. One rep that started everything.',
     load:120,stat:'First deadlift PR, 120 kg',
     title:'120 kg',sub:'First deadlift PR',pr:'120 kg',prName:'First deadlift PR',
     line:'\u201cBad form. Borrowed courage. One rep that started everything.\u201d',
     line2:'Absolute rubbish at first. Then another beginner taught him the compound lifts.',
     photos:[{src:GP('11w'),ar:1.779,cap:'First sessions'},{src:GP(17),ar:.565,cap:'The gym buddy'}]},

    {id:'cp03',chapter:'03',name:'The squat',u:.145,side:1,kind:'rack',bw:81,
     hook:"Less taunts. More 'you look in shape, man.'",
     load:140,stat:'140 kg PR. 180 kg for three, witnessed.',
     title:'140 kg',sub:'Second deadlift PR',pr:'140 kg',prName:'Second deadlift PR',
     line:'\u201cLess taunts. More \u2018you look in shape, man.\u2019\u201d',
     line2:'First competition, 140 kg. Then a senior repped 180 for three like it was nothing.',
     photos:[{src:GP(16),ar:.549,cap:'Club gym'},{src:GP(18),ar:.566,cap:'Mask on'},{src:GP(7),ar:.562,cap:'First flight'}]},

    {id:'cp04',chapter:'04',name:'The ego',u:.215,side:-1,kind:'photo',bw:81,big:true,
     hook:'High ego. Higher expectations. About to meet both.',
     stat:'Abhivrata, powerlifting',
     title:'The ego',sub:'Abhivrata, the college meet',
     line:'\u201cHigh ego. Higher expectations. About to meet both.\u201d',
     line2:'A senior asked him to fill a slot. He said yes, certain he was the best in the room.',
     photos:[{src:GP(5),ar:1.772,cap:'Competition day'}]},

    {id:'cp05',chapter:'05',name:'The reality check',u:.295,side:1,kind:'bench',bw:81,
     hook:'My third attempt was their warm-up.',
     load:100,stat:'Squat 100 vs 225 kg. Bench failed 80 vs 120.',
     title:'100 kg',sub:'Third attempt, their warm-up',
     line:'\u201cMy third attempt was their warm-up.\u201d',
     line2:'100 kg was their warm-up weight. He failed 80 on the bench and watched 120 fly.',
     photos:[{src:GP(14),ar:.565,cap:'Squats first'},{src:GP(12),ar:.562,cap:'Then bench'}]},

    {id:'cp06',chapter:'06',name:'The pull hill',u:.395,side:-1,kind:'photo',bw:81,big:true,anim:'deadlift',
     hook:"242.5kg came off that floor. My ego didn't survive the pull.",
     load:242.5,stat:'155 kg failed. 242.5 kg witnessed.',
     title:'242.5 kg',sub:"All-time record, witnessed",pr:'242.5 kg',prName:'All-time record, witnessed',
     line:'\u201c242.5kg came off that floor. My ego didn\u2019t survive the pull.\u201d',
     line2:'It broke something and rebuilt it better. Strength was the game. Muscle was the byproduct.',
     photos:[{src:GP(13),ar:.564,cap:'His attempt'},{src:GP(19),ar:.566,cap:'242.5 off the floor'}]},

    {id:'cp07',chapter:'07',name:'The arms they laughed at',u:.500,side:1,kind:'photo',bw:94,
     hook:'Same arms. Different sentence.',
     stat:'First real bulk, fourth year',
     title:'First real bulk',sub:'Fourth year',
     line:'\u201cSame arms. Different sentence.\u201d',
     line2:'The direct answer to chapter 01. Full circle, without a word said back.',
     photos:[{src:GP(4),ar:.562,cap:'Same doorway'},{src:GP(20),ar:.561,cap:'Front double biceps'},{src:GP(2),ar:.461,cap:'Before'}]},

    {id:'cp08',chapter:'08',name:'The turning point',u:.575,side:-1,kind:'photo',bw:102,
     hook:'The scale went up. So did my mistakes. Then I actually learned something.',
     load:225,stat:'Squat 150, deadlift 225, bench 100 kg',
     title:'The turning point',sub:'Squat 150, deadlift 225, bench 100',pr:'225 kg',prName:'Deadlift PR',
     line:'\u201cThe scale went up. So did my mistakes. Then I actually learned something.\u201d',
     line2:'The number on the scale means nothing without the work behind it.',
     photos:[{src:GP(10),ar:.562,cap:'94 to 100, unfocused'},{src:GP(9),ar:.562,cap:'100 to 102, informed'}]},

    {id:'cp09',chapter:'09',name:'The reps nobody saw',u:.650,side:1,kind:'photo',bw:102,
     hook:'I trained for a record while my own body was working against me.',
     stat:'Infection 10 months. Surgery, 6th sem. Recovery 5 months.',
     title:'10 months',sub:'Trained through all of it',
     line:'\u201cI trained for a record while my own body was working against me.\u201d',
     line2:'Close to the record. All of it gone in one decision made for his health, not his goals.',
     photos:[{src:GP(15),ar:.665,cap:'Through the prep'},{src:GP(8),ar:.555,cap:'Carrying it quietly'}]},

    {id:'cp10',chapter:'10',name:'The platform',u:.762,side:-1,kind:'trophy',bw:102,
     hook:'Four months back from surgery. New record. My name on it.',
     load:230,stat:'230 kg, 4 months after surgery',
     title:'230 kg',sub:"All-time conventional deadlift record",pr:'230 kg',prName:'All-time conventional deadlift record',
     line:'\u201cFour months back from surgery. New record. My name on it.\u201d',
     line2:'Rebuilt from close to nothing, and the heaviest conventional pull the place has seen.',
     photos:[{src:PH.dead,ar:1.780,cap:'The record'}]},

    {id:'cp11',chapter:'11',name:'Same gym floor',u:.845,side:1,kind:'photo',bw:102,
     hook:"I've cried on this floor twice. Once from pain. Once from joy.",
     stat:'145 kg for three, lower back. 6 months rehab.',
     title:'6 months',sub:'Physiotherapy and rehab',
     line:'\u201cI\u2019ve cried on this floor twice. Once from pain. Once from joy.\u201d',
     line2:'Four weeks after the record he crawled out of the gym. Same gym. Same floor. Different person.',
     photos:[{src:GP(21),ar:.748,cap:'Doing the rehab properly'}]},

    {id:'cp12',chapter:'12',name:'Now',u:.905,side:-1,kind:'photo',bw:102,
     hook:'Twelve and a half kilos away. This time, for good.',
     load:230,stat:'230 kg held. 242.5 kg target.',
     title:'230 to 242.5 kg',sub:'Present day',
     line:'\u201cTwelve and a half kilos away. This time, for good.\u201d',
     line2:'More caution, more recovery, more respect. Make it exist first, make it better later.',
     photos:[{src:GP(6),ar:.561,cap:'Now'},{src:GP(3),ar:.555,cap:'Still under the bar'}]},

    {id:'cp13',chapter:'13',name:'Your chapter',u:.962,side:1,kind:'sign',bw:102,final:true,
     hook:"This was mine. What's yours?",
     stat:'The finish line is the start line',
     title:'Your chapter',sub:'The loop starts again',
     line:'\u201cThis was mine. What\u2019s yours?\u201d',
     line2:'The finish line is the start line. Chapter 01 is waiting.',
     photos:[]},
  ];
  /* ---------- how each chapter is told on the road ----------
     An arrival title, then one thought at a time: l is narration (third person, tightened from the full
     telling in src/sections/drive/story.ts), q is his own line exactly as he said it, num is the number
     that matters, last hands over to the next chapter. full is the page behind "Look closer".
     hi: a sharper copy of the same photograph, for that page only. */
  const TELL={
    cp01:{full:"Eleventh standard, just after mid-terms, around 68 kg. He'd been playing badminton till 6:30 every evening. Then a relative, in front of everyone, told him to look at his face and his arms. Nobody asked how he was. That line stayed.",
      num:{body:68,sub:'Bodyweight, 11th standard'},
      b:[['l','Eleventh standard, just after mid-terms. Badminton till 6:30.'],['num'],['l','Then a relative, in front of everyone: look at your face and arms.'],['q'],['last','That line stayed.']]},
    cp02:{full:"He walked into a gym and was absolutely rubbish at first. Bad form, borrowed courage. Then another beginner showed him the compound lifts, and one rep turned into a habit. His first deadlift PR: 120 kg.",
      num:{kg:120,sub:'First deadlift PR'},
      b:[['l','He walked into a gym and was absolutely rubbish at first.'],['l','Then another beginner showed him the compound lifts.'],['num'],['q'],['last','One rep turned into a habit.']]},
    cp03:{full:"The taunts got quieter. People started saying he looked in shape. At his first competition he pulled 140 kg, then watched a senior rep 180 for three like it was nothing. He was 81 kg by college.",
      num:{kg:140,sub:'First competition, second deadlift PR'},
      b:[['l','The taunts got quieter.'],['q'],['num'],['l','Then he watched a senior rep 180 for three like it was nothing.'],['last','He was 81 kg by college.']]},
    cp04:{full:"At 81 kg, a senior asked him to fill a slot at Abhivrata, the college powerlifting meet. He said yes without thinking, sure he was the best in the room. High ego, higher expectations. He was about to meet both.",
      num:{body:81,from:68,sub:'Bodyweight, going into the meet'},
      b:[['l','A senior asked him to fill a slot at Abhivrata, the college meet.'],['num'],['l','He said yes without thinking, sure he was the best in the room.'],['last','High ego. Higher expectations. About to meet both.',1]]},
    cp05:{full:"The meet humbled him. His 100 kg squat was their warm-up; the top lifters squatted 225. On the bench he failed 80 and watched 120 fly. His third attempt was their warm-up.",
      num:{kg:100,sub:'His squat. The top lifters did 225 kg'},
      b:[['l','The meet humbled him. Squats first.'],['num'],['q'],['l','On the bench he failed 80 and watched 120 fly.'],['last','Then the deadlift.']]},
    cp06:{full:"He failed 155 on the deadlift. Then he watched someone pull 242.5 kg off the floor. It broke something in him and rebuilt it better. Strength became the game, and muscle was just the byproduct.",
      num:{kg:242.5,sub:'All-time record, witnessed'},
      b:[['l','He failed 155 on the deadlift.'],['l','Then he watched someone pull 242.5 kg off the floor.'],['num'],['q'],['last','It broke something in him and rebuilt it better.']]},
    cp07:{full:"His first real bulk, in fourth year: 81 kg to 94. The same arms people once laughed at, in the same doorway, now said something else. The answer to chapter 01, without a word said back.",
      num:{body:94,from:81,sub:'First real bulk, fourth year'},
      b:[['l','His first real bulk, in fourth year: 81 kg to 94.'],['num'],['l','The same arms people once laughed at, in the same doorway.'],['q'],['last','The answer to chapter 1, without a word said back.']]},
    cp08:{full:"94 to 100 kg came fast and unfocused, with plenty of mistakes. 100 to 102 was informed, and the lifts showed it: squat 150, deadlift 225, bench 100. The number on the scale means nothing without the work behind it.",
      num:{kg:225,sub:'Deadlift PR. Squat 150, bench 100'},
      b:[['l','94 to 100 kg came fast and unfocused, with plenty of mistakes.'],['l','100 to 102 was informed, and the lifts showed it.'],['num'],['q'],['last','The number on the scale means nothing without the work behind it.']]},
    cp09:{ink:1,full:"For ten months he trained through an infection nobody saw. Surgery came in sixth semester, then five months of recovery. He was close to the record, and all of it went in one decision made for his health, not his goals.",
      num:{big:'10',unit:'months',seg:[[10,'Infection'],[5,'Recovery']],sub:'Trained through all of it'},
      b:[['l','For ten months he trained through an infection nobody saw.'],['num'],['q'],['l','Surgery came in sixth semester, then five months of recovery.'],['last','One decision, made for his health, not his goals.']]},
    cp10:{ink:1,full:"Four months after surgery, rebuilt from close to nothing, he pulled 230 kg on the platform. A new record, with his name on it, and the heaviest conventional deadlift the place had seen.",
      num:{kg:230,sub:'All-time conventional deadlift record'},
      b:[['l','Four months after surgery, rebuilt from close to nothing.'],['num'],['q'],['last','The heaviest conventional deadlift the place had seen.']]},
    cp11:{ink:1,full:"Four weeks after the record, 145 kg for three hurt his lower back, and he crawled out of the gym. Six months of physio and rehab, done properly. Same gym, same floor, a different person. He has cried on it twice: once from pain, once from joy.",
      num:{big:'6',unit:'months',sub:'Physio and rehab, done properly'},
      b:[['l','Four weeks after the record, 145 kg for three hurt his lower back.'],['l','He crawled out of the gym.'],['num'],['q'],['last','Same gym. Same floor. Different person.']]},
    cp12:{full:"Today he holds 230 and is chasing 242.5, twelve and a half kilos away. This time it's with more caution, more recovery and more respect. Make it exist first, make it better later.",
      num:{kg:230,goal:242.5,sub:'Held. The dashed plates are the 242.5 kg target'},
      b:[['l','Today he holds 230 and is chasing 242.5.'],['num'],['q'],['l','This time with more caution, more recovery, more respect.'],['last','Make it exist first, make it better later.']]},
    cp13:{full:'',b:[['l','That was his story.'],['l','The finish line is the start line.'],['q']]},
  };
  /* the photographs the page shows of him today belong to the chapter that is today */
  JOURNEY[11].photos.push({src:PH.lock,ar:.562,cap:'Deadlift, 230 kg class'},{src:PH.flex,ar:.4615,cap:'102 kg'});
  {const HI={gp1:'bImg-900',gp3:'gCurl-888',gp6:'gDbb-898',heroImg:'heroImg-1600',gLock:'gLock-898',aImg:'aImg-900'};
   JOURNEY.forEach(J=>{Object.assign(J,TELL[J.id]);J.photos.forEach(p=>{const k=p.src.split('/').pop().replace('.jpg','');p.hi=HI[k]?p.src.replace(k+'.jpg',HI[k]+'.webp'):p.src})})}
  /* one row per chapter: the title panel at the road's edge, his photographs beside it, all turned to the
     driver. w is measured along the row; gear is the rack, bench or platform and where it stands. */
  const ROW={h:5.6,tw:5,gap:.3,edge:5.8,deg:30},ROWA=ROW.deg*Math.PI/180;
  JOURNEY.forEach(J=>{const h=J.id==='cp02'?4.7:J.id==='cp04'||J.id==='cp10'?5.2:J.photos.length>2?5.3:ROW.h,it=[{t:1,w:ROW.tw}];
    J.photos.forEach(p=>it.push({p,w:h*p.ar}));if(J.final)it.push({void:1,w:h*.56});if(J.kind==='rack')it.push({rack:1,w:5});
    let x=0;it.forEach(q=>{q.x=x+q.w/2;x+=q.w+ROW.gap});const w=x-ROW.gap;it.forEach(q=>q.x-=w/2);
    const low=J.kind==='bench'||J.kind==='trophy'||J.anim;J.row={h,it,w,y0:low?1.55:.62,low}});
  const VEHS={
    car:{label:'Car',engine:650,max:30.8,slip:2.4,xw:1.05,zf:1.40,zb:-1.40,r:.46,rest:.42,steer:.55,roll:.02},
  };
  /* el: how high the one sun stands (past 90 it is the moon, on the other side). cl: how much sky is clear.
     ph: how much of the sky is photographed, gr: how much of that is the overcast one, st: its tint. */
  const WEATHERS=[
    {id:'day',label:'Day',bg:0xcfd6d2,fog:[130,1500],hemi:.95,sun:0xffdfb4,sunI:3.3,ground:0,leaf:0xffffff,part:null,slip:1,skyTop:0x5f9fd6,skyBottom:0xcfd6d2,star:0,sunA:.9,terr:[1,1,1],snow:0,water:0x1d3a3c,ridge:[.60,.72,.80],el:21,cl:.50,ph:1,gr:0,st:0xffffff},
    {id:'dusk',label:'Dusk',bg:0xe2cdb0,fog:[100,1150],hemi:.82,sun:0xffbe82,sunI:3.0,ground:0,leaf:0xf6e6d0,part:null,slip:1,skyTop:0x5a86b4,skyBottom:0xe2cdb0,star:0,sunA:1.25,terr:[1.02,.95,.86],snow:0,water:0x26383c,ridge:[.66,.56,.60],el:12,cl:.54,ph:1,gr:0,st:0xf6e0c8},
    {id:'rain',label:'Rain',bg:0xa3a8ad,fog:[70,560],hemi:1.25,sun:0xdfe8f2,sunI:.65,ground:0,leaf:0xdde6e2,part:'rain',slip:.75,skyTop:0x74848f,skyBottom:0xa3a8ad,star:0,sunA:.05,terr:[.90,.95,.94],snow:0,water:0x26383a,ridge:[.52,.58,.64],el:44,cl:.30,ph:1,gr:1,st:0xd8dce0},
    {id:'grey',label:'Overcast',bg:0xb4b7ba,fog:[90,900],hemi:1.35,sun:0xf0ece4,sunI:1.05,ground:0,leaf:0xe4e8e4,part:null,slip:.95,skyTop:0x74848f,skyBottom:0xb4b7ba,star:0,sunA:.05,terr:[.94,.96,.96],snow:0,water:0x26383a,ridge:[.52,.58,.64],el:36,cl:.30,ph:1,gr:1,st:0xf0f0f0},
    {id:'snow',label:'Snow',bg:0xdfe5ea,fog:[60,460],hemi:1.05,sun:0xffffff,sunI:1.2,ground:0,leaf:0xe8f0f4,part:'snow',slip:.55,skyTop:0xb4c2ce,skyBottom:0xdfe5ea,star:0,sunA:.3,terr:[1.02,1.04,1.08],snow:.88,water:0x3a5058,ridge:[.76,.80,.85],el:36,cl:.34,ph:1,gr:1,st:0xffffff},
    {id:'autumn',label:'Autumn',bg:0xe0cfae,fog:[110,1300],hemi:.85,sun:0xffcf94,sunI:3.2,ground:0,leaf:0xffc98a,part:null,slip:.95,skyTop:0x4d80b4,skyBottom:0xe0cfae,star:0,sunA:1.1,terr:[1.16,.98,.74],snow:0,water:0x2b3c38,ridge:[.72,.64,.56],el:16,cl:.50,ph:1,gr:0,st:0xfff0dc},
    /* Night. The only light is the moon, so the key light goes cold and dim, the ground
       loses most of its colour, and the stars come all the way up. */
    {id:'night',label:'Night',bg:0x1c2942,fog:[64,900],hemi:.31,sun:0xa9c3f0,sunI:.95,ground:0,leaf:0xc0d4e4,part:null,slip:.95,skyTop:0x070c1a,skyBottom:0x22314f,star:1,sunA:.10,terr:[.72,.84,1],snow:0,water:0x0c1a26,ridge:[.13,.17,.27],el:133,cl:.56,ph:0,gr:0,st:0x8fa0c0},
  ];
  /* ---------- dom ---------- */
  const sec=$('#dstage'),wrapSec=$('#drive'),cv=$('#dc'),hud=$('#dhud'),kgEl=$('#dkg'),seenEl=$('#dseen'),hint=$('#dhint'),toast=$('#dtoast'),mm=$('#dmap'),mx2=mm.getContext('2d'),spd=$('#dspeed'),chap=$('#dchap'),prompt=$('#dprompt'),viewer=$('#dview'),bigmap=$('#dbig'),bmc=$('#dbigc'),cine=$('#dcine'),mob=$('#dmob'),mute=$('#dmute'),liftEl=$('#dlift');
  /* a menu row is <span>label</span><kbd>key</kbd>: only the label ever changes */
  const lab=(b,t)=>{if(b)b.firstElementChild.textContent=t};
  const ICO={next:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>'};
  let W=sec.clientWidth||innerWidth,H=sec.clientHeight||innerHeight,active=false,driving=false,muted=false;
  const SAVE=(()=>{try{return JSON.parse(localStorage.getItem('sl_drive2')||'{}')}catch(e){return{}}})();
  const LOW=!matchMedia('(hover:hover)').matches;let TOUCH=matchMedia('(pointer:coarse)').matches;
  /* ---------- renderer / scene ---------- */
  const R=new THREE.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'});
  R.debug.checkShaderErrors=!!window.__glcheck; // asking for logs stalls on every single shader
  R.shadowMap.enabled=!LOW;R.shadowMap.type=THREE.PCFSoftShadowMap;
  /* One quality: Ultra, and it is not a menu. Everything the old tiers used to switch off
     is simply on — shadows, grass, dust, stars, the full particle budget. The only thing
     that still varies is the pixel-ratio cap, because resolution is the one cost that
     scales with the panel instead of with the scene: a 3x phone screen would otherwise
     render nine times the pixels for a picture the same size. Everything else is kept
     cheap by construction (Lambert materials, instanced scatter, a shadow map redrawn
     every third frame, boards culled by distance) rather than by asking the player. */
  const ULTRA={dpr:1.3,dprLow:1.15,shEvery:2};
  /* Quality used to be decided once, from a coarse touch/mouse guess, and never
     revisited — so a weak laptop with a mouse got full shadows and 1.3 DPR for
     the entire drive regardless of actual frame rate. This instead watches the
     real FPS while driving and steps quality down (then back up) to match. */
  /* laptops with built-in graphics start one step down and stay there: the step itself recompiles
     every shader, and that hitch is worse than the grass it would add */
  const IGPU=(()=>{try{const g=R.getContext(),e=g.getExtension('WEBGL_debug_renderer_info'),n=String(e?g.getParameter(e.UNMASKED_RENDERER_WEBGL):g.getParameter(g.RENDERER));return !/nvidia|geforce|rtx|gtx|radeon rx|radeon pro|arc|apple/i.test(n)||/swiftshader/i.test(n)}catch(e){return true}})();
  let qTier=LOW||IGPU?1:0,qFps=60;             // 0 full, 1 reduced, 2 minimum
  /* The downgrade used to need a full 1.2s of bad frames per step, so a weak phone
     stuttered for ~2.5s before reaching the cheapest tier. The first drop is now quick
     and the second only slightly slower; the upgrade stays deliberately slow so quality
     can't oscillate. */
  const Q_UP_MS=3000;let qGoodT=0,qBadT=0;
  /* a step up that couldn't hold is not tried again, so the picture never flips back and forth */
  let qSoft=0,qUpAt=-1e9,qBest=IGPU?1:0,qHold=0;
  const qDownMs=()=>qTier===0?450:900;
  function tierCfg(t){
    return t===3?{dpr:.62,shadow:!LOW,shEvery:8,map:1024,grass:0,lite:1,refl:0}
         : t===2?{dpr:.8,shadow:!LOW,shEvery:4,map:1024,grass:LOW?0:.20,lite:1,refl:0}
         : t===1?{dpr:LOW?1.2:1.05,shadow:!LOW,shEvery:2,map:1024,grass:LOW?0:.55,lite:1,refl:0}
         :        {dpr:LOW?1.6:ULTRA.dpr,shadow:!LOW,shEvery:1,map:2048,grass:LOW?0:1,lite:LOW?1:0,refl:LOW?0:1};
  }
  function setTier(t){
    if(t===qTier)return;qTier=t;qHold=performance.now()+1500;qFps=60;const c=tierCfg(t);
    R.setPixelRatio(Math.min(devicePixelRatio||1,c.dpr));R.setSize(W,H,false);
    R.shadowMap.enabled=c.shadow;if(sun){sun.castShadow=c.shadow;sun.shadow.needsUpdate=true}
    ULTRA.shEvery=c.shEvery;lookTier(c);
  }
  function watchFps(dt){
    /* a stall (a tab switch, a photo decoding) says nothing about how fast the scene draws */
    if(!active||!driving||dt<=0||dt>.12||performance.now()<qHold)return;
    /* smoothed, so one slow frame can't knock the quality down */
    qFps+=(1/dt-qFps)*(1-Math.exp(-dt*3.5));
    /* contact shading is the first thing to go: it switches off between two frames, with nothing to rebuild */
    if(POST&&qTier===1){if(qFps<54)qSoft+=dt;else if(qFps>58)qSoft=Math.max(0,qSoft-dt);if(POST.ao&&qSoft>1.2){POST.ao=0;qFps=60;qHold=performance.now()+800;return}}
    if(qFps<42){qGoodT=0;qBadT+=dt*1000;if(qBadT>qDownMs()&&qTier<3){if(performance.now()-qUpAt<15000)qBest=qTier+1;setTier(qTier+1);qBadT=0}}
    else if(qFps>56){qBadT=0;qGoodT+=dt*1000;if(qGoodT>Q_UP_MS&&qTier>qBest){qUpAt=performance.now();setTier(qTier-1);qGoodT=0}}
    else{qGoodT=0;qBadT=0}
  }
  const SCN={grass:null,dust:null,stars:null};
  const DPR=()=>Math.min(devicePixelRatio||1,LOW?ULTRA.dprLow:ULTRA.dpr);
  function applyQ(){
    const c=tierCfg(qTier);
    R.setPixelRatio(Math.min(devicePixelRatio||1,c.dpr));R.setSize(W,H,false);
    R.shadowMap.enabled=c.shadow;
    if(typeof sun!=='undefined'&&sun){sun.castShadow=c.shadow;sun.shadow.needsUpdate=true}
    lookTier(c);
    if(SCN.dust)SCN.dust.visible=true;
    if(SCN.stars)SCN.stars.visible=true;
    if(typeof pGeo!=='undefined'&&pGeo)pGeo.setDrawRange(0,PCOUNT);
  }

  if('outputEncoding' in R)R.outputEncoding=THREE.sRGBEncoding;R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=.56;
  const S=new THREE.Scene();S.background=new THREE.Color(0x0e0e0d);S.fog=new THREE.Fog(0x0e0e0d,55,170);
  const C=new THREE.PerspectiveCamera(50,W/H,.2,2600);
  let ZN={drag:0,fog:1,tint:[1,1,1]},fogFar0=170,fogNear0=55,hemi0=.55,sunI0=1.05;
  let progU=0;
  /* ---------- how the world looks ----------
     Everything the light touches shares this block: the sky and its clouds, the haze, the reflection
     map baked from that same sky, and the baked surface textures (scripts/bake-world.py). Each
     surface file is packed once on the GPU into slope + brightness + hue, so a material costs one read. */
  const SHR=LOW?26:44,WU={tN:{value:null},tG:{value:null},tF:{value:null},tS:{value:null},tM:{value:null},tD:{value:null},tR:{value:null},tA:{value:null},tB:{value:null},tL:{value:null},tP:{value:null},tW:{value:null},tT:{value:null},tC:{value:null},tH:{value:null},uT:{value:0},uWet:{value:0},uAut:{value:0},uDay:{value:1},uSun:{value:new THREE.Vector3(1,1,1)}};
  {const one=c=>{const t=new THREE.DataTexture(new Uint8Array(c),1,1,THREE.RGBAFormat);t.needsUpdate=true;return t},g=one([128,128,150,128]),w=one([255,255,255,255]);for(const k in WU)if(k[0]==='t')WU[k].value=k==='tC'?w:g}
  const SKYU={topColor:{value:new THREE.Color()},bottomColor:{value:new THREE.Color()},sunCol:{value:new THREE.Color()},sunDir:{value:new THREE.Vector3(18,34,12).normalize()},uSunA:{value:1},uClear:{value:.5},uCloudL:{value:1},tN:WU.tN,uT:WU.uT,tS0:{value:null},tS1:{value:null},uHas:{value:0},uPh:{value:0},uGrey:{value:0},uSkyT:{value:new THREE.Color(1,1,1)}};
  const texReady=(function(){
    const quad=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({uniforms:{t:{value:null},k:{value:1},p:{value:0}},depthTest:false,depthWrite:false,toneMapped:false,fog:false,
        vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
        fragmentShader:'uniform sampler2D t;uniform float k,p;varying vec2 v;void main(){vec3 c=texture2D(t,v).rgb;vec2 d=vec2(texture2D(t,v-vec2(p,0.)).g-texture2D(t,v+vec2(p,0.)).g,texture2D(t,v-vec2(0.,p)).g-texture2D(t,v+vec2(0.,p)).g)*k;gl_FragColor=vec4(d*.5+.5,c.r,c.b);}'})),qs=new THREE.Scene(),qc=new THREE.Camera();
    quad.frustumCulled=false;qs.add(quad);const an=Math.min(LOW?2:8,R.capabilities.getMaxAnisotropy());
    const img=n=>new Promise(ok=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>ok(null);i.src=new URL('/assets/world/'+n+'.webp?v=3',location.href).href});
    const tex=(i,wrap)=>{const t=new THREE.Texture(i);t.wrapS=t.wrapT=wrap?THREE.RepeatWrapping:THREE.ClampToEdgeWrapping;t.anisotropy=an;t.needsUpdate=true;return t};
    const pack=(k,n,str)=>img(n).then(i=>{if(!i)return;const s=LOW?i.width/2:i.width,t=tex(i,1),rt=new THREE.WebGLRenderTarget(s,s,{generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter,wrapS:THREE.RepeatWrapping,wrapT:THREE.RepeatWrapping,anisotropy:an,depthBuffer:false});
      quad.material.uniforms.t.value=t;quad.material.uniforms.k.value=str;quad.material.uniforms.p.value=1/s;const a=R.getRenderTarget();R.setRenderTarget(rt);R.render(qs,qc);R.setRenderTarget(a);t.dispose();WU[k].value=rt.texture});
    const plain=(k,n,wrap)=>img(n).then(i=>{if(i)WU[k].value=tex(i,wrap)});
    /* the photographed skies: no mips, they are always magnified */
    const skyTex=(n,u)=>img(n).then(i=>{if(!i)return;const t=tex(i,1);t.wrapT=THREE.ClampToEdgeWrapping;t.minFilter=t.magFilter=THREE.LinearFilter;t.generateMipmaps=false;t.anisotropy=1;u.value=t;SKYU.uHas.value=1});
    return Promise.race([Promise.all([pack('tG','grass',1.7),pack('tF','field',1.4),pack('tS','straw',2),pack('tM','hill',2.2),pack('tD','gravel',2.2),pack('tR','rock',2.6),pack('tA','asphalt',1.4),pack('tB','bark',2),plain('tL','leaves'),plain('tT','blades'),plain('tN','noise',1),plain('tP','road',1),plain('tW','water',1),skyTex('sky-late',SKYU.tS0),skyTex('sky-grey',SKYU.tS1)]).catch(()=>{}),new Promise(r=>setTimeout(r,9000))])})();
  /* sky: thin blue air overhead thickening to haze at the horizon, forward glare round the sun, and two
     decks of lit cloud. It is written in screen colours, so the haze below can meet it without a seam. */
  const SKY_V='varying vec3 vWP;void main(){vWP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
  const SKY_PARS=`uniform vec3 topColor,bottomColor,sunCol,sunDir;uniform float uSunA,uClear,uCloudL,uT;uniform sampler2D tN,tS0,tS1;uniform float uPh,uGrey;uniform vec3 uSkyT;
    /* two real skies (Poly Haven, CC0), turned so their sun sits over the game's sun */
    vec3 skyPhoto(vec3 d){float e=asin(clamp(d.y,-1.,1.))/3.14159265,a=atan(d.z,d.x)/6.2831853;float v=1.-(.5-e)*180./97.;v=clamp(v,.004,.996);
      vec3 c=mix(texture2D(tS0,vec2(a+.506,v)).rgb,texture2D(tS1,vec2(a+.515,v)).rgb,uGrey);return c*uSkyT;}
    vec3 skyAir(vec3 d){float h=max(d.y,0.),s=max(dot(d,sunDir),0.);vec3 c=mix(bottomColor,topColor,1.-exp(-h*3.4));c*=1.-.22*h;c=mix(c,bottomColor*1.04,exp(-h*17.)*.55);
      float g=pow(s,5.)*.10+pow(s,40.)*.20+pow(s,420.)*.5;c+=sunCol*g*uSunA*(1.-.5*c);return c;}
    ${LOW?'float cloudN(vec2 p){return texture2D(tN,p*.052).g*.70+texture2D(tN,p*.147+.31).g*.33;}':`float cloudN(vec2 p){return texture2D(tN,p*.052).g*.62+texture2D(tN,p*.147+.31).g*.27+texture2D(tN,p*.43+.7).b*.14;}`}
    vec3 skyAll(vec3 d){if(uPh>.995)return skyPhoto(d);vec3 c=skyAir(d);if(d.y>.012){vec2 p=d.xz/(d.y+.10)*1.7+vec2(uT*.0045,uT*.002);float n=cloudN(p),a=smoothstep(uClear,uClear+.20,n)*smoothstep(.012,.11,d.y);
        if(a>.002){float m=cloudN(p+sunDir.xz*.34),lit=clamp(.62+(n-m)*2.6,0.,1.),th=smoothstep(uClear+.08,uClear+.42,n);vec3 hi=mix(vec3(1.),sunCol,.35)*uCloudL,lo=mix(bottomColor,topColor,.35)*(.80+.1*uCloudL);
          vec3 k=mix(lo,hi,lit*(1.-.45*th));k+=sunCol*pow(max(dot(d,sunDir),0.),10.)*.25*uSunA*(1.-th);c=mix(c,k,a*(.94-.25*exp(-d.y*7.)));}
        float ci=texture2D(tN,p*vec2(.021,.075)+.2).r;c=mix(c,vec3(1.)*uCloudL,smoothstep(.52,.95,ci)*.20*smoothstep(.05,.35,d.y)*uCloudL);}
      return uPh>.004?mix(c,skyPhoto(d),uPh):c;}`;
  /* haze instead of a wall of fog: it thickens with distance, goes blue before it goes white, and
     glows towards the sun. fogFar is the distance at which about three quarters of a thing is air. */
  THREE.ShaderChunk.fog_pars_vertex='#ifdef USE_FOG\nvarying vec3 vFogV;\n#endif';
  THREE.ShaderChunk.fog_vertex='#ifdef USE_FOG\nvFogV=mvPosition.xyz;\n#endif';
  THREE.ShaderChunk.fog_pars_fragment='#ifdef USE_FOG\nuniform vec3 fogColor;uniform float fogNear,fogFar;varying vec3 vFogV;\n#endif';
  THREE.ShaderChunk.fog_fragment=`#ifdef USE_FOG
    {float fd=length(vFogV),ff=1.-exp(-pow(fd/fogFar*1.25,1.35));vec3 fw=(vec4(vFogV/max(fd,.001),0.)*viewMatrix).xyz;
     vec3 fc=mix(fogColor*vec3(.70,.83,1.),fogColor,smoothstep(.1,.9,ff))+vec3(.13,.09,.03)*pow(max(dot(fw,vec3(.70,.55,.466)),0.),6.)*fogColor;
     gl_FragColor.rgb=mix(gl_FragColor.rgb,fc,ff);}
    #endif`;
  /* reflections: the same sky over a strip of land, blurred per roughness by PMREM */
  const envBake=(function(){const pm=new THREE.PMREMGenerator(R),es=new THREE.Scene();let rt=null;
    es.add(new THREE.Mesh(new THREE.SphereGeometry(20,32,16),new THREE.ShaderMaterial({uniforms:SKYU,side:THREE.BackSide,depthWrite:false,vertexShader:SKY_V,
      fragmentShader:SKY_PARS+`varying vec3 vWP;void main(){vec3 d=normalize(vWP),c=skyAll(normalize(vec3(d.x,max(d.y,.02),d.z)));c=pow(max(c,0.),vec3(2.2))*1.15;
        float l=dot(bottomColor,vec3(.33));vec3 g=mix(vec3(.10,.115,.055),vec3(.14,.13,.11),smoothstep(-.2,-.9,d.y))*l*l*1.5;c=mix(g,c,smoothstep(-.03,.05,d.y));gl_FragColor=vec4(c,1.);
        #include <encodings_fragment>
      }`})));
    return ()=>{try{const o=rt;rt=pm.fromScene(es,.02,.1,60);S.environment=rt.texture;if(o)o.dispose()}catch(e){}}})();
  let envT=-1;
  function wxLook(w,t){SKYU.topColor.value.setHex(w.skyTop);SKYU.bottomColor.value.setHex(w.skyBottom);SKYU.sunCol.value.setHex(w.sun);SKYU.uSunA.value=w.sunA;SKYU.uClear.value=w.cl;SKYU.uPh.value=SKYU.uHas.value*w.ph;SKYU.uGrey.value=w.gr;SKYU.uSkyT.value.setHex(w.st);
    const l=SKYU.bottomColor.value,lum=(l.r+l.g+l.b)/3;SKYU.uCloudL.value=Math.min(1,lum*1.28);hemi.color.setHex(w.skyTop).lerp(l,.45).multiplyScalar(1/Math.max(.05,(hemi.color.r+hemi.color.g+hemi.color.b)/3)).lerp(_white,.35);
    WU.uDay.value=Math.max(0,Math.min(1,(w.sunI-1)/1.3));WU.uWet.value=w.part==='rain'?partA:0;WU.uAut.value=Math.max(0,Math.min(1,(w.terr[0]-1.04)/.12));WU.uSun.value.set(sun.color.r,sun.color.g,sun.color.b).multiplyScalar(w.sunI);
    if(LAMPL)LAMPL(Math.max(0,Math.min(1,(.5-w.hemi)*5.2)));
    const k=t>=1?3:Math.floor(t*3);if(k!==envT){envT=k;SKYU.sunDir.value.copy(SUN_DIR);envBake()}}
  const _white=new THREE.Color(1,1,1);let LAMPL=null;
  const lookHooks=[];let lookCfg=tierCfg(qTier);
  function lookTier(c){lookCfg=c;if(sun.shadow.mapSize.x!==c.map&&!LOW){sun.shadow.mapSize.set(c.map,c.map);if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null}}lookHooks.forEach(h=>h.tier&&h.tier(c))}
  const _sf=new THREE.Vector3(),_sd=new THREE.Vector3();
  /* the shadow map covers the car and the stretch of road the camera is looking at */
  function shadowFocus(){C.getWorldDirection(_sd);_sd.y=0;_sd.normalize();return _sf.copy(car.position).addScaledVector(_sd,SHR*.55)}
  function worldLook(all,dt){WU.uT.value+=dt||0;C.getWorldDirection(_sd);_sd.y=0;_sd.normalize();
    if(all){const f=shadowFocus();sun.target.position.copy(f);sun.position.copy(f).add(SUN_OFF_DEFAULT);SKYU.sunDir.value.copy(SUN_DIR);sky.position.copy(C.position);sunSprite.position.copy(C.position).addScaledVector(SUN_DIR,1800);stars.position.copy(C.position);moon.position.copy(C.position).addScaledVector(MOON_DIR,1700);sun.target.updateMatrixWorld();sun.updateMatrixWorld();C.getWorldDirection(_sd);_sd.y=0;_sd.normalize()}
    lookHooks.forEach(h=>h.frame&&h.frame(all,dt||0,_sd))}
  /* ---------- the finishing pass ----------
     The scene is drawn into a 4x smoothed target with its depth, then finished once on the way to the
     screen: contact shading where things meet, highlights that spill a little, a touch of clarity, a film
     curve, and at speed the edges of the picture stream. The lowest step and phones skip all of it. */
  const POST=(function(){
    if(LOW||!R.capabilities.isWebGL2)return null;
    const VS='varying vec2 v;void main(){v=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}';
    const U={t:{value:null},d:{value:null},a:{value:null},px:{value:new THREE.Vector2()},pr:{value:new THREE.Vector4()},nf:{value:new THREE.Vector2()},ao:{value:1},sp:{value:0},gr:{value:0},nt:{value:0}};
    const Z='uniform sampler2D d;uniform vec4 pr;uniform vec2 nf;float vz(vec2 u){float z=textureLod(d,u,0.).r*2.-1.;return 2.*nf.x*nf.y/(nf.y+nf.x-z*(nf.y-nf.x));}vec3 vp(vec2 u){float z=vz(u);return vec3((u*2.-1.)*pr.xy*z,-z);}';
    const mk=fs=>new THREE.ShaderMaterial({uniforms:U,vertexShader:VS,fragmentShader:fs,depthTest:false,depthWrite:false,toneMapped:false,fog:false,extensions:{derivatives:true}});
    const aoM=mk(Z+`uniform vec2 px;varying vec2 v;
      void main(){vec3 p=vp(v),n=normalize(cross(dFdx(p),dFdy(p)));float z=-p.z;float R=mix(.55,1.5,smoothstep(4.,40.,z)),r=clamp(R/(z*pr.y*2.),.0015,.11);
        float g=6.2831853*fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715)))),o=0.;
        for(int i=0;i<9;i++){float f=(float(i)+.6)/9.,a=g+float(i)*2.39996;vec2 q=v+vec2(cos(a)*pr.y/pr.x,sin(a))*r*sqrt(f);vec3 h=vp(q)-p;float l=length(h);o+=max(dot(h/max(l,1e-4),n)-.16-.10*smoothstep(3.,30.,z),0.)*smoothstep(R*1.6,R*.25,l);}
        float k=clamp(1.-o/9.*2.6,0.,1.);gl_FragColor=vec4(mix(k,1.,smoothstep(55.,90.,z)),1.,min(z/90.,1.),1.);}`);
    const outM=mk(Z+`uniform sampler2D t,a;uniform vec2 px;uniform float ao,sp,gr,nt;varying vec2 v;
      vec3 soft(float l){vec2 o=px*exp2(l)*.5;return(textureLod(t,v+o,l).rgb+textureLod(t,v-o,l).rgb+textureLod(t,v+vec2(o.x,-o.y),l).rgb+textureLod(t,v+vec2(-o.x,o.y),l).rgb)*.25;}
      vec3 hot(vec3 c){return c*smoothstep(.74,1.02,dot(c,vec3(.3,.55,.15)));}
      void main(){vec3 c=textureLod(t,v,0.).rgb;vec2 e=v-vec2(.5,.52);float rr=length(e*vec2(1.,.8));
        float m=sp*smoothstep(.30,.62,rr);if(m>.02){vec2 s=e*m*-.030;c=(c+textureLod(t,v+s,0.).rgb+textureLod(t,v+s*2.,0.).rgb+textureLod(t,v+s*3.,0.).rgb+textureLod(t,v+s*4.,0.).rgb)*.2;}
        else c+=(c-textureLod(t,v,1.6).rgb)*.15;
        if(ao>0.){float z=min(vz(v)/90.,1.),w=0.,o=0.;for(int i=0;i<4;i++){vec2 q=v+(vec2(float(i==1||i==3),float(i>1))*2.-1.)*px;vec3 s=textureLod(a,q,0.).rgb;float k=1./(.0008+abs(s.z-z)*14./(z+.02));o+=s.x*k;w+=k;}c*=mix(1.,o/w,ao);}
        vec3 b=hot(soft(3.))*.34+hot(soft(4.6))*.33+hot(soft(6.2))*.33;c+=b*(.20+.25*nt)*(1.-c*.7);
        float l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,1.05);
        vec3 q=clamp(c,0.,1.);c=mix(c,q*q*(3.-2.*q),.16);
        c*=mix(vec3(.965,.995,1.035),vec3(1.022,1.,.965),smoothstep(.12,.75,l));
        c*=1.-.26*smoothstep(.36,.86,rr);c+=(fract(sin(dot(gl_FragCoord.xy+gr,vec2(12.9898,78.233)))*43758.5453)-.5)*.014;
        gl_FragColor=vec4(c,1.);}`);
    const quad=new THREE.Mesh(new THREE.PlaneGeometry(2,2),outM),qs=new THREE.Scene(),qc=new THREE.Camera(),sz=new THREE.Vector2();quad.frustumCulled=false;qs.add(quad);
    let rt=null,ra=null,w=0,h=0;
    function size(){R.getDrawingBufferSize(sz);if(rt&&w===sz.x&&h===sz.y)return;w=sz.x;h=sz.y;if(rt){rt.depthTexture.dispose();rt.dispose();ra.dispose()}
      rt=new THREE.WebGLMultisampleRenderTarget(w,h,{minFilter:THREE.LinearMipmapLinearFilter,magFilter:THREE.LinearFilter,generateMipmaps:false,stencilBuffer:false});rt.samples=4;rt.texture.encoding=THREE.sRGBEncoding;
      rt.depthTexture=new THREE.DepthTexture(w,h,THREE.UnsignedIntType);rt.depthTexture.minFilter=rt.depthTexture.magFilter=THREE.NearestFilter;
      ra=new THREE.WebGLRenderTarget(Math.ceil(w/2),Math.ceil(h/2),{minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,depthBuffer:false});
      U.t.value=rt.texture;U.d.value=rt.depthTexture;U.a.value=ra.texture;U.px.value.set(1/w,1/h)}
    return {on:true,ao:1,ok(){const gl=R.getContext();for(const m of [aoM,outM]){const q=R.properties.get(m).program||R.properties.get(m).currentProgram;if(q&&!gl.getProgramParameter(q.program,gl.LINK_STATUS))return false}
        if(gl.getError())return false;const px=new Uint8Array(4*16);R.setRenderTarget(null);draw();let t=0;for(let i=0;i<4;i++){gl.readPixels((w*(.2+.2*i))|0,(h*.8)|0,2,2,gl.RGBA,gl.UNSIGNED_BYTE,px);t+=px[0]+px[1]+px[2]}return t>12},free(){if(rt){rt.depthTexture.dispose();rt.dispose();ra.dispose();rt=null}},draw(sp){size();const th=Math.tan(C.fov*Math.PI/360);U.pr.value.set(th*C.aspect,th,0,0);U.nf.value.set(C.near,C.far);U.sp.value=CALM?0:sp;U.gr.value=(U.gr.value+7.13)%97;U.nt.value=1-WU.uDay.value;
      R.setRenderTarget(rt);R.render(S,C);
      /* this three.js makes the small copies before it resolves the frame, so they would lag one behind: make them here */
      const gl=R.getContext(),tx=R.properties.get(rt.texture).__webglTexture;R.state.bindTexture(gl.TEXTURE_2D,tx);gl.generateMipmap(gl.TEXTURE_2D);R.state.bindTexture(gl.TEXTURE_2D,null);const sh=R.shadowMap.autoUpdate;
      U.ao.value=this.ao;if(this.ao){quad.material=aoM;R.setRenderTarget(ra);R.render(qs,qc)}quad.material=outM;R.setRenderTarget(null);R.render(qs,qc);R.shadowMap.autoUpdate=sh}}})();
  const draw=()=>{if(POST&&POST.on&&qTier<2)POST.draw(typeof spNow==='number'?Math.pow(Math.max(0,Math.min(1,(spNow-9)/22)),1.5):0);else R.render(S,C)};
  let spNow=0;
  /* the first tier is measured, not guessed: two finished frames, timed */
  function firstTier(){if(LOW)return;const gl=R.getContext(),px=new Uint8Array(4),go=()=>{const a=performance.now();sun.shadow.needsUpdate=true;draw();gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);return performance.now()-a};
    go();let t=go();if(t<400)t=Math.min(t,go(),go());if(t>34)setTier(2);else if(t>16&&!qTier)setTier(1)}
  /* hand every shader to the driver at once and wait for them together, instead of one by one */
  async function warmShaders(){R.compile(S,C);const gl=R.getContext(),x=gl.getExtension('KHR_parallel_shader_compile');if(!x)return;
    for(const end=performance.now()+15000;performance.now()<end;){if(R.info.programs.every(p=>gl.getProgramParameter(p.program,x.COMPLETION_STATUS_KHR)))return;await new Promise(r=>setTimeout(r,60))}}
  await onStage(1);
  const hemi=new THREE.HemisphereLight(0xffffff,0x6f6a50,.55);S.add(hemi);
  const sun=new THREE.DirectionalLight(0xfff2dd,1.05);sun.position.set(18,34,12);sun.castShadow=!LOW;sun.shadow.mapSize.set(LOW?512:2048,LOW?512:2048);sun.shadow.autoUpdate=false;sun.shadow.bias=-.0004;sun.shadow.normalBias=.035;sun.shadow.radius=1.6;Object.assign(sun.shadow.camera,{left:-SHR,right:SHR,top:SHR,bottom:-SHR,near:1,far:230});S.add(sun);S.add(sun.target);
  /* one direction for the light, the sky, the shadows and the reflections; the weather sets its height */
  const SUN_DIR=new THREE.Vector3(18,34,12).normalize();
  const MOON_DIR=new THREE.Vector3(-20,26,-14).normalize(); // rides opposite the sun
  const SUN_OFF_DEFAULT=new THREE.Vector3(18,34,12).setLength(110);
  function setSun(el){const a=el*Math.PI/180;SUN_DIR.set(.832*Math.cos(a),Math.sin(a),.555*Math.cos(a));SUN_OFF_DEFAULT.copy(SUN_DIR).multiplyScalar(110)}
  const SUN_OFF_LOW=new THREE.Vector3(34,8,22).setLength(110); // a low, golden-hour sun angle, used only while parked at the summit
  const SUN_DIR_LOW=SUN_OFF_LOW.clone().normalize();
  let recapCam=false;
  const fillL=new THREE.DirectionalLight(0x8fa8ff,.12);fillL.position.set(-16,9,-11);S.add(fillL);
  /* ---------- sky dome, sun glow, stars, dust: atmosphere so the world isn't just flat fog ---------- */
  const skyMat=new THREE.ShaderMaterial({uniforms:SKYU,vertexShader:SKY_V,fragmentShader:SKY_PARS+'varying vec3 vWP;void main(){vec3 d=normalize(vWP);vec3 c=skyAll(d);c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/255.;gl_FragColor=vec4(c,1.);}',
    side:THREE.BackSide,fog:false,depthWrite:false});
  /* drawn after everything solid, so only the sky you can see is paid for */
  const sky=new THREE.Mesh(new THREE.SphereGeometry(2200,32,20),skyMat);sky.renderOrder=900;sky.frustumCulled=false;S.add(sky);
  const sunTexC=document.createElement('canvas');sunTexC.width=sunTexC.height=128;
  {const gx=sunTexC.getContext('2d'),gr=gx.createRadialGradient(64,64,0,64,64,64);gr.addColorStop(0,'rgba(255,246,222,1)');gr.addColorStop(.35,'rgba(255,224,168,.5)');gr.addColorStop(1,'rgba(255,224,168,0)');gx.fillStyle=gr;gx.fillRect(0,0,128,128)}
  const sunSprite=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(sunTexC),color:0xfff2dd,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,fog:false}));
  sunSprite.scale.set(330,330,1);sunSprite.position.copy(sun.position).normalize().multiplyScalar(1800);S.add(sunSprite);
  /* ---------- the night sky ----------
     Two hundred identical white dots read as static, so this is a real star field:
     sizes and colours vary, roughly a third of them are pulled into a tilted band so
     there is a milky way to look up at, and each one twinkles on its own phase. It is
     still a single draw call — the variation lives in attributes, the twinkle in the
     vertex shader, so none of it costs anything per frame on the CPU. */
  const STARN=LOW?240:560;
  const starPos=new Float32Array(STARN*3),starSize=new Float32Array(STARN),
        starPhase=new Float32Array(STARN),starTint=new Float32Array(STARN*3);
  {const BAND=new THREE.Vector3(.42,.62,.66).normalize();  // the milky way's tilt
   const t1=new THREE.Vector3(),t2=new THREE.Vector3(),p=new THREE.Vector3();
   t1.set(-BAND.y,BAND.x,0).normalize();t2.crossVectors(BAND,t1).normalize();
   for(let i=0;i<STARN;i++){
     const inBand=i%3===0;   // a third of the sky's stars belong to the band
     if(inBand){const a=Math.random()*Math.PI*2,spread=(Math.random()+Math.random()-1)*.20;
       p.copy(t1).multiplyScalar(Math.cos(a)).addScaledVector(t2,Math.sin(a)).addScaledVector(BAND,spread).normalize()}
     else{const th=Math.random()*Math.PI*2,ph=Math.acos(Math.random()*.9);
       p.set(Math.sin(ph)*Math.cos(th),Math.cos(ph),Math.sin(ph)*Math.sin(th))}
     if(p.y<0)p.y=-p.y;                       // keep them all above the horizon
     const r=272;
     starPos[i*3]=p.x*r;starPos[i*3+1]=p.y*r*.9+20;starPos[i*3+2]=p.z*r;
     // a few bright ones, most of them faint; band stars sit smaller and denser
     const big=Math.random();
     starSize[i]=(inBand?.7:1)*(big>.965?3.4:big>.85?2.1:1.25)*(LOW?1.15:1);
     starPhase[i]=Math.random()*6.283;
     // real stars are not white: lean a little warm or a little blue
     const warm=Math.random();
     const c=warm>.72?[1,.86,.7]:warm>.4?[1,.98,.94]:[.78,.86,1];
     starTint[i*3]=c[0];starTint[i*3+1]=c[1];starTint[i*3+2]=c[2]}}
  const starGeo=new THREE.BufferGeometry();
  starGeo.setAttribute('position',new THREE.BufferAttribute(starPos,3));
  starGeo.setAttribute('aSize',new THREE.BufferAttribute(starSize,1));
  starGeo.setAttribute('aPhase',new THREE.BufferAttribute(starPhase,1));
  starGeo.setAttribute('aTint',new THREE.BufferAttribute(starTint,3));
  const starMat=new THREE.ShaderMaterial({
    uniforms:{uTime:{value:0},uOpacity:{value:.6},uPix:{value:Math.min(devicePixelRatio||1,2)}},
    transparent:true,depthWrite:false,fog:false,blending:THREE.AdditiveBlending,
    vertexShader:`attribute float aSize;attribute float aPhase;attribute vec3 aTint;
      uniform float uTime,uOpacity,uPix;varying float vA;varying vec3 vT;
      void main(){vec4 mv=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mv;
        float tw=.58+.42*sin(uTime*1.6+aPhase);vA=uOpacity*tw;vT=aTint;
        gl_PointSize=aSize*uPix;}`,
    fragmentShader:`varying float vA;varying vec3 vT;
      void main(){vec2 d=gl_PointCoord-vec2(.5);float r=length(d);if(r>.5)discard;
        float a=1.-smoothstep(0.,.5,r);a*=a;gl_FragColor=vec4(vT,vA*a);}`});
  const stars=new THREE.Points(starGeo,starMat);stars.frustumCulled=false;stars.scale.setScalar(6);S.add(stars);SCN.stars=stars;
  /* The moon. Rides opposite the sun, fades in with the stars, and carries its own soft
     halo so it reads as light rather than a pasted-on disc. */
  const moonC=document.createElement('canvas');moonC.width=moonC.height=128;
  {const g=moonC.getContext('2d');
   const hal=g.createRadialGradient(64,64,10,64,64,64);
   hal.addColorStop(0,'rgba(226,232,246,.95)');hal.addColorStop(.34,'rgba(206,216,238,.30)');
   hal.addColorStop(1,'rgba(180,196,230,0)');g.fillStyle=hal;g.fillRect(0,0,128,128);
   g.beginPath();g.arc(64,64,25,0,6.283);g.fillStyle='#eef1fa';g.fill();
   g.globalAlpha=.16;g.fillStyle='#8f9ab4';
   [[56,55,7],[72,70,5],[62,76,4],[75,56,3],[52,68,3]].forEach(([x,y,r])=>{g.beginPath();g.arc(x,y,r,0,6.283);g.fill()})}
  const moon=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(moonC),
    transparent:true,depthWrite:false,fog:false,blending:THREE.AdditiveBlending,opacity:0}));
  moon.scale.set(230,230,1);moon.frustumCulled=false;S.add(moon);
  /* A shooting star every so often, but only when there are stars out to shoot across.
     One reused line, so it costs nothing when it is not running. */
  const shootGeo=new THREE.BufferGeometry();
  shootGeo.setAttribute('position',new THREE.BufferAttribute(new Float32Array(6),3));
  const shootMat=new THREE.LineBasicMaterial({color:0xfdf6e6,transparent:true,opacity:0,depthWrite:false,fog:false,blending:THREE.AdditiveBlending});
  const shootL=new THREE.Line(shootGeo,shootMat);shootL.frustumCulled=false;shootL.visible=false;S.add(shootL);
  const shoot={t:0,dur:0,next:4+Math.random()*9,from:new THREE.Vector3(),dir:new THREE.Vector3()};
  const DUSTN=LOW?40:100;const dustPos=new Float32Array(DUSTN*3);
  for(let i=0;i<DUSTN;i++){dustPos[i*3]=(Math.random()-.5)*76;dustPos[i*3+1]=Math.random()*9+.5;dustPos[i*3+2]=(Math.random()-.5)*76}
  const dustGeo=new THREE.BufferGeometry();dustGeo.setAttribute('position',new THREE.BufferAttribute(dustPos,3));
  const dustMat=new THREE.PointsMaterial({color:0xffe6bd,size:.11,transparent:true,opacity:.4,depthWrite:false});
  const dust=new THREE.Points(dustGeo,dustMat);S.add(dust);SCN.dust=dust;
  /* Lambert, not Standard. Every lit surface out here is matte low-poly, and the PBR shader
     was costing a full physically-based BRDF per pixel for a look that Lambert reproduces
     almost exactly. On an integrated GPU this is the difference between a smooth drive and a
     slideshow, because the scene is fill-rate bound rather than geometry bound. The PBR-only
     options are dropped on the way in so the rest of the code can keep passing them. */
  const PBRONLY=['roughness','metalness','normalMap','normalScale','roughnessMap','metalnessMap','envMap','envMapIntensity','clearcoat','flatShading'];
  const LC=c=>new THREE.Color(c).convertSRGBToLinear();
  const M=(c,o={})=>{const q=Object.assign({},o,{color:LC(c)});if(o.emissive!=null)q.emissive=LC(o.emissive);PBRONLY.forEach(k=>delete q[k]);return new THREE.MeshLambertMaterial(q)};
  const paper=M(0xf4f5f7),ink=M(0x17181c),bone=M(0xd5d8de),red=M(0xd01f2d),blue=M(0x1d4fc4),green=M(0x1c8748),yellow=M(0xf4b400),steel=M(0xb7bbc3,{metalness:.45,roughness:.4}),gold=M(0xf4b400,{metalness:.75,roughness:.28}),glow=new THREE.MeshBasicMaterial({color:0xffffff}),rubber=M(0x2a2c31,{roughness:.95});
  const skirtM=M(0xc9cdd4,{side:THREE.DoubleSide}),leafM=M(0x33402c);
  /* ---------- physics ---------- */
  const world=new CANNON.World();world.gravity.set(0,-24,0);world.broadphase=new CANNON.SAPBroadphase(world);world.allowSleep=true;world.defaultContactMaterial.friction=.3;
  const gM=new CANNON.Material('g'),oM=new CANNON.Material('o');world.addContactMaterial(new CANNON.ContactMaterial(gM,oM,{friction:.5,restitution:.1}));
  // no infinite ground plane: the world heightfield below is the only ground, which is what lets the pond have a real bed
  const MK=1.45,LAND=1.5;const BOUND=Math.round(192*MK*LAND);[[BOUND,0,0,.5,8,BOUND],[-BOUND,0,0,.5,8,BOUND],[0,0,BOUND,BOUND,8,.5],[0,0,-BOUND,BOUND,8,.5]].forEach(([x,y,z,a,b,c])=>{const w=new CANNON.Body({mass:0});w.addShape(new CANNON.Box(new CANNON.Vec3(a,b,c)));w.position.set(x,y,z);world.addBody(w)});
  /* Heightfield half-extent and grid spacing, declared early because the branch and
     summit road below need them. The terrain is one mesh that is never frustum culled,
     so its vertex count is paid on every single frame: at ES=2 a world this size is
     42k vertices, which is what made the bigger map stutter. Coarsening the grid is
     far cheaper than shrinking the world, and the roads survive it because their
     corridor is flattened ten metres wide either side and the tarmac is drawn from
     this same field, so the road can never disagree with the ground it sits on. */
  const WS=Math.round(205*MK*LAND),ES=LOW?4:3;
  const dyn=[];
  function staticBox(x,y,z,a,b,c,ry=0){const w=new CANNON.Body({mass:0,material:oM});w.addShape(new CANNON.Box(new CANNON.Vec3(a,b,c)));w.position.set(x,y,z);w.quaternion.setFromAxisAngle(new CANNON.Vec3(0,1,0),ry);world.addBody(w);return w}
  function dynBox(mesh,x,y,z,a,b,c,mass,ry=0){const bd=new CANNON.Body({mass,material:oM});bd.addShape(new CANNON.Box(new CANNON.Vec3(a,b,c)));bd.position.set(x,y,z);bd.quaternion.setFromAxisAngle(new CANNON.Vec3(0,1,0),ry);bd.angularDamping=.5;bd.linearDamping=.2;bd.sleepSpeedLimit=.3;world.addBody(bd);mesh.position.set(x,y,z);mesh.rotation.y=ry;S.add(mesh);dyn.push({mesh,body:bd,home:new CANNON.Vec3(x,y,z),q:bd.quaternion.clone()});return bd}
  /* ---------- road spline ---------- */
  const PTS=[[0,-38],[38,-70],[83,-54],[99,-10],[80,35],[35,58],[-22,51],[-64,26],[-77,-22],[-48,-51]].map(([x,z])=>new THREE.Vector3(x*MK,0,z*MK));
  const curve=new THREE.CatmullRomCurve3(PTS,true,'catmullrom',.55);
  const N=600,SAMP=[];for(let i=0;i<=N;i++)SAMP.push(curve.getPointAt(i/N));
  /* Two rises, because the story needs two. HILLS[0] is checkpoint 06's Pull Hill — the
     climb the car has to fight up. HILLS[1] is checkpoint 10's Platform: it comes later on
     the loop and it is deliberately the higher of the two, so the literal high point of the
     map is the record, not the failure that preceded it. */
  const HILLS=[{a:.265,b:.385,c:.475,d:.595,H:11},{a:.645,b:.755,c:.805,d:.915,H:13}];
  const HILL=HILLS[0];
  function hAt(u){u=((u%1)+1)%1;let out=0;
    for(let i=0;i<HILLS.length;i++){const {a,b,c,d,H}=HILLS[i];if(u<=a||u>=d)continue;let h;
      if(u<b){const t=(u-a)/(b-a);h=H*t*t*(3-2*t)}else if(u<=c)h=H;else{const t=(d-u)/(d-c);h=H*t*t*(3-2*t)}
      if(h>out)out=h}
    return out}
  const at=u=>{const p=curve.getPointAt(((u%1)+1)%1),tg=curve.getTangentAt(((u%1)+1)%1);p.y=hAt(u);return {p,tg,n:new THREE.Vector3(-tg.z,0,tg.x),ry:Math.atan2(tg.x,tg.z)}};
  /* ---------- side road: a spur off the main loop that climbs to a west-side summit.
     It leaves the circuit at the top of the Platform hill (checkpoint 10), passes the
     ramp yard, then keeps climbing out to a lookout at the map's edge for the sunset.
     peakR is hard-clamped to stay inside the heightfield/physics walls no matter where
     BR_U actually lands on the spline, so a bad guess here can't put anything out of bounds. */
  const BR_U=.775,BR_LEN=34*MK,PEAK_DIST=62*MK,PEAK_RISE=10;
  const PTS_CTR=PTS.reduce((a,p)=>a.add(p),new THREE.Vector3()).divideScalar(PTS.length);
  const BR_START=curve.getPointAt(BR_U).clone();BR_START.y=0;
  const BR_OUT=BR_START.clone().sub(PTS_CTR);BR_OUT.y=0;BR_OUT.normalize();
  const BR_H=hAt(BR_U);
  const RAMPYARD={x:BR_START.x+BR_OUT.x*BR_LEN,z:BR_START.z+BR_OUT.z*BR_LEN};
  const SAFE_R=WS-20;
  let peakX=RAMPYARD.x+BR_OUT.x*PEAK_DIST,peakZ=RAMPYARD.z+BR_OUT.z*PEAK_DIST;
  const peakR=Math.hypot(peakX,peakZ);
  if(peakR>SAFE_R){const s=SAFE_R/peakR;peakX*=s;peakZ*=s}
  const PEAK={x:peakX,z:peakZ};
  const PEAK_H=BR_H+PEAK_RISE;
  const BR_MID=new THREE.Vector3(BR_START.x+BR_OUT.x*BR_LEN*.55+BR_OUT.z*6,0,BR_START.z+BR_OUT.z*BR_LEN*.55-BR_OUT.x*6);
  const BR_END=new THREE.Vector3(RAMPYARD.x,0,RAMPYARD.z);
  const BR_MID2=new THREE.Vector3((RAMPYARD.x+PEAK.x)/2+BR_OUT.z*7,0,(RAMPYARD.z+PEAK.z)/2-BR_OUT.x*7);
  const BR_PEAKV=new THREE.Vector3(PEAK.x,0,PEAK.z);
  const brCurveToYard=new THREE.CatmullRomCurve3([BR_START,BR_MID,BR_END],false,'catmullrom',.5);
  const BR_YARD_LEN=brCurveToYard.getLength();
  const brCurve=new THREE.CatmullRomCurve3([BR_START,BR_MID,BR_END,BR_MID2,BR_PEAKV],false,'catmullrom',.5);
  const U_YARD=Math.min(.92,BR_YARD_LEN/brCurve.getLength());
  const BN=90,BSAMP=[];for(let i=0;i<=BN;i++)BSAMP.push(brCurve.getPointAt(i/BN));
  // match the branch's road texture density to the main loop's (34 repeats over its full length)
  const BR_REP=brCurve.getLength()/12;
  const brSmooth=t=>t<=0?0:t>=1?1:t*t*(3-2*t);
  /* The climb finishes at U_TOP rather than at the very end of the curve, so the last
     stretch of road is already level at PEAK_H by the time it reaches the lookout's flat
     pad. Running the rise all the way to u=1 left the road still climbing into ground
     that had already been flattened, and the two met in a step. */
  /* The ring road: a circle laid round the ramp yard, flat at the yard's own height.
     The branch arrives, and instead of a dead end there is something to lap — the three
     ramps sit inside it, so you can cut across the middle or stay on the tarmac. */
  const RING={x:RAMPYARD.x,z:RAMPYARD.z,r:19};
  const U_TOP=.93;
  function brHAt(u){if(u<=U_YARD)return BR_H;
    return BR_H+(PEAK_H-BR_H)*brSmooth(Math.min(1,(u-U_YARD)/Math.max(.001,U_TOP-U_YARD)))}
  const bAt=u=>{const uc=Math.max(0,Math.min(1,u));const p=brCurve.getPointAt(uc),tg=brCurve.getTangentAt(Math.max(.001,Math.min(.999,uc)));p.y=brHAt(uc);return {p,tg,n:new THREE.Vector3(-tg.z,0,tg.x)}};
  let ROADD=99;
  const SM=t=>t<=0?0:t>=1?1:t*t*(3-2*t);
  const LRP=(a,b,t)=>a+(b-a)*t;
  /* ---------- value noise + procedural textures (no external assets: single-file site) ---------- */
  function hash2(x,z){const s=Math.sin(x*127.1+z*311.7)*43758.5453;return s-Math.floor(s)}
  function noise2(x,z){const xi=Math.floor(x),zi=Math.floor(z),xf=x-xi,zf=z-zi,u=xf*xf*(3-2*xf),v=zf*zf*(3-2*zf);const a=hash2(xi,zi),b=hash2(xi+1,zi),c=hash2(xi,zi+1),d=hash2(xi+1,zi+1);return (a*(1-u)+b*u)*(1-v)+(c*(1-u)+d*u)*v}
  function fbm2(x,z){return noise2(x,z)*1+noise2(x*2.3,z*2.3)*.5+noise2(x*5.1,z*5.1)*.22}
  // soft organic grain, tiled over the ground so it reads as soil and not as flat polygons
  function grainTex(px,scl,rep,lo){const c=document.createElement('canvas');c.width=c.height=px;const cx=c.getContext('2d');const im=cx.createImageData(px,px);
    for(let j=0;j<px;j++)for(let i=0;i<px;i++){const n=(noise2(i*scl,j*scl)*.6+noise2(i*scl*3.1,j*scl*3.1)*.28+noise2(i*scl*8.3,j*scl*8.3)*.12)/1;
      const v=Math.max(0,Math.min(1,lo+(1-lo)*n))*255;const k=(j*px+i)*4;im.data[k]=im.data[k+1]=im.data[k+2]=v|0;im.data[k+3]=255}
    cx.putImageData(im,0,0);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rep,rep);t.anisotropy=4;return t}
  /* ---------- zones (terrain is carved around them, so they come first) ---------- */
  const POND={x:30*MK,z:16*MK,r:14,depth:2.3},PG={x:2*MK,z:-14*MK};
  const WATER_Y=.02;
  function edgeR(a){return POND.r*(1+(noise2(Math.cos(a)*2+9,Math.sin(a)*2+9)-.5)*.34)}
  const pondR=(x,z)=>edgeR(Math.atan2(z-POND.z,x-POND.x));
  /* ---------- level pads, so nothing is built on a slope ---------- */
  function stDist(J){return ROW.edge+J.row.w/2*Math.cos(ROWA)}
  function placeAt(u,side,dist){const {p,n}=at(u);return {x:p.x+n.x*side*dist,y:p.y,z:p.z+n.z*side*dist,ry:Math.atan2(-n.x*side,-n.z*side)}}
  /* placeAt turns a board square-on to the road, which is exactly how you end up reading a
     story out of the side window at 70 km/h. faceAt keeps the same spot and turns the board
     up the road instead, to the angle you actually approach it from: deg is measured off the
     driving line, so a small number is a board aimed straight at the windscreen and 90 is the
     old square-on placement. Because the road curves, the angle is taken from the tangent at
     that point, so every board stays readable from the direction you arrive. */
  function faceAt(u,side,dist,deg){const {p,n,tg}=at(u);const a=(deg===undefined?26:deg)*Math.PI/180,ca=Math.cos(a),sa=Math.sin(a);
    const dx=-tg.x*ca-n.x*side*sa,dz=-tg.z*ca-n.z*side*sa;
    return {x:p.x+n.x*side*dist,y:p.y,z:p.z+n.z*side*dist,ry:Math.atan2(dx,dz)}}
  const LEN=curve.getLength(),U0=.9785;let runUp=true; // the car starts a few lengths before the line; until it crosses, it counts as chapter 1
  /* where a chapter's gear stands: in its own slot for the rack, otherwise on the grass in front of the row */
  function rowPt(J,lx,lz){const q=faceAt(J.u,J.side,stDist(J),ROW.deg),c=Math.cos(q.ry),s=Math.sin(q.ry);return {x:q.x+lx*c+lz*s,y:q.y,z:q.z-lx*s+lz*c,ry:q.ry}}
  function gearAt(J){const R=J.row,rk=R.it.find(q=>q.rack);if(rk)return rowPt(J,J.side*rk.x,.4);if(!R.low)return null;return rowPt(J,J.side*(-R.w/2+4.9),3.7)}
  const PADS=JOURNEY.map(J=>{const q=placeAt(J.u,J.side,stDist(J));return {x:q.x,z:q.z,y:q.y,r:J.row.w/2+2,f:J.row.w/2+10,g:0}});
  JOURNEY.forEach(J=>{const q=gearAt(J);if(q)PADS.push({x:q.x,z:q.z,y:q.y,r:0,f:.01,g:6})});
  PADS.push({x:PG.x,z:PG.z,y:0,r:17,f:28});
  // the pad has to hold the whole ring, not just the ramps, or the circle rides a slope
  PADS.push({x:RAMPYARD.x,z:RAMPYARD.z,y:BR_H,r:RING.r+5,f:RING.r+15});
  PADS.push({x:PEAK.x,z:PEAK.z,y:PEAK_H,r:8,f:16});
  /* ---------- the outer valley: a stunt park, a UFO field, the 230 monument and a volcano ----------
     All of it sits outside the loop, on land the valley gained when it was widened, and each
     one gets a dirt track off the main road so you can find it without the map. */
  const VZ={stunt:{x:12,z:176,r:60},ufo:{x:-208,z:-58,r:17},monu:{x:40,z:-194,r:46},volc:{x:-196,z:190,R:88,H:54,cr:13}};
  PADS.push({x:VZ.stunt.x,z:VZ.stunt.z,y:.6,r:VZ.stunt.r,f:VZ.stunt.r+26},{x:VZ.ufo.x,z:VZ.ufo.z,y:.6,r:VZ.ufo.r,f:VZ.ufo.r+22},{x:VZ.monu.x,z:VZ.monu.z,y:.6,r:VZ.monu.r,f:VZ.monu.r+22});
  function volcH(x,z){const v=VZ.volc,d=Math.hypot(x-v.x,z-v.z);if(d>v.R)return -99;const hc=q=>v.H*Math.pow(1-q/v.R,1.35);
    if(d<v.cr){const hr=hc(v.cr),fl=hr-9;return fl+(hr-fl)*(d/v.cr)**2}
    return hc(d)*(1+(fbm2(x*.07,z*.07)-.5)*.18*Math.min(1,(d-v.cr)/10))}
  const SPURS=[];
  function spurTo(q,stop){let bi=0,bd=1e9;for(let i=0;i<N;i+=2){const d=(SAMP[i].x-q.x)**2+(SAMP[i].z-q.z)**2;if(d<bd){bd=d;bi=i}}
    const p=SAMP[bi],dx=q.x-p.x,dz=q.z-p.z,l=Math.hypot(dx,dz),L=l-stop,pts=[];for(let s=7;s<=L;s+=2)pts.push([p.x+dx/l*s,p.z+dz/l*s]);SPURS.push(pts)}
  spurTo(VZ.stunt,VZ.stunt.r-6);spurTo(VZ.ufo,VZ.ufo.r-2);spurTo(VZ.monu,VZ.monu.r-8);spurTo(VZ.volc,VZ.volc.R*.92);
  function zoneHit(x,z,m=0){for(const k of ['stunt','ufo','monu']){const q=VZ[k];if((x-q.x)**2+(z-q.z)**2<(q.r+m)**2)return true}
    const v=VZ.volc;if((x-v.x)**2+(z-v.z)**2<(v.R*.8+m)**2)return true;
    for(const S2 of SPURS)for(let i=0;i<S2.length;i+=2){const dx=S2[i][0]-x,dz=S2[i][1]-z;if(dx*dx+dz*dz<(5+m)*(5+m))return true}return false}
  /* ---------- one world heightfield: rolling land, a real mountain, a pond basin, a valley rim ---------- */
  /* One sample run and one bounding box per hill: a single box round both would drag every
     grid point between them through the inner loop for nothing. */
  const MASS=HILLS.map(HL=>{const pts=[];
    for(let i=Math.floor(HL.a*N)-3;i<=Math.ceil(HL.d*N)+3;i+=2){const k=(i+N)%N,h=hAt(i/N);if(h>0)pts.push({x:SAMP[k].x,z:SAMP[k].z,h})}
    let a=1e9,b=-1e9,c=1e9,d=-1e9;pts.forEach(s=>{a=Math.min(a,s.x);b=Math.max(b,s.x);c=Math.min(c,s.z);d=Math.max(d,s.z)});
    return {pts,bb:{a:a-36,b:b+36,c:c-36,d:d+36}}});
  function roadNear(x,z){let bi=0,bd=1e9;
    for(let i=0;i<N;i+=6){const dx=SAMP[i].x-x,dz=SAMP[i].z-z,d=dx*dx+dz*dz;if(d<bd){bd=d;bi=i}}
    for(let i=bi-6;i<=bi+6;i++){const k=(i+N)%N,dx=SAMP[k].x-x,dz=SAMP[k].z-z,d=dx*dx+dz*dz;if(d<bd){bd=d;bi=k}}
    let bestD=bd,bestU=bi/N,branch=false,ring=false;
    // the branch spur is short, so a full linear scan of it is cheap
    for(let i=0;i<=BN;i++){const dx=BSAMP[i].x-x,dz=BSAMP[i].z-z,d=dx*dx+dz*dz;if(d<bestD){bestD=d;bestU=i/BN;branch=true}}
    /* The ring road is a circle, so it needs no samples at all: how far you are from the
       tarmac is just how far your radius is from the circle's. One subtraction beats
       walking a polyline, which matters because this runs for every cell of the heightfield. */
    {const dx=x-RING.x,dz=z-RING.z,dr=Math.abs(Math.hypot(dx,dz)-RING.r),d=dr*dr;
     if(d<bestD){bestD=d;bestU=0;branch=true;ring=true}}
    return {d:Math.sqrt(bestD),u:bestU,branch,ring}}
  function rollingH(x,z){return (fbm2(x*.0115+3,z*.0115-5)-.52)*15+(fbm2(x*.046-8,z*.046+2)-.5)*4.4+(fbm2(x*.15+21,z*.15-13)-.5)*1.1}
  function mountH(x,z){let h=0,md=1e9,any=false;
    for(let m=0;m<MASS.length;m++){const BB=MASS[m].bb;if(x<BB.a||x>BB.b||z<BB.c||z>BB.d)continue;any=true;
    const HSAMP=MASS[m].pts;
    for(let i=0;i<HSAMP.length;i++){const s=HSAMP[i],dd=Math.hypot(s.x-x,s.z-z);if(dd<md)md=dd;
      let f;if(dd<5.5)f=1;else if(dd<34){const q=1-(dd-5.5)/28.5;f=q*q*(3-2*q)}else continue;
      const hh=s.h*f;if(hh>h)h=hh}}
    if(!any)return 0;
    if(h>.2){const rr=(fbm2(x*.055+4,z*.055-6)-.5)*(5.4+h*.5)+(fbm2(x*.17-11,z*.17+8)-.5)*2.1;
      h=Math.max(.2,h+rr*SM((md-9)/13)*Math.min(1,h/3))}
    return h}
  function terrainH(x,z){
    let h=rollingH(x,z);
    const m=mountH(x,z);if(m>h)h=m;
    {const vh=volcH(x,z);if(vh>-50)h=Math.max(h,vh+Math.min(h,0))}
    // the pond sits in its own shallow hollow, then the bed is carved below the waterline
    const pd=Math.hypot(x-POND.x,z-POND.z),pr=pondR(x,z);
    if(pd<pr*2.7){const lw=(1-SM((pd-pr*1.1)/(pr*1.55)))*.92;h=h*(1-lw)+.3*lw}
    if(pd<pr*1.32){const bw=1-SM((pd-pr*.94)/(pr*.36));h=h*(1-bw)+(-POND.depth*SM((pr*.99-pd)/(pr*.52)))*bw}
    // valley rim, so the world has a horizon instead of an edge
    const de=Math.max(Math.abs(x),Math.abs(z));
    if(de>116*MK*LAND){const t=SM((de-116*MK*LAND)/(32*MK));h+=t*(18+(fbm2(x*.04+7,z*.04-3)-.5)*20)}
    // the road corridor stays true to the spline, and wins over everything
    const rn=roadNear(x,z),fw=1-SM((rn.d-9.8)/30);ROADD=rn.d;
    if(fw>0)h=h*(1-fw)+(rn.ring?BR_H:rn.branch?brHAt(rn.u):hAt(rn.u))*fw;
    for(let i=0;i<PADS.length;i++){const p=PADS[i],dd=Math.hypot(p.x-x,p.z-z);
      if(dd<p.f){const w=1-SM((dd-p.r)/(p.f-p.r));h=h*(1-w)+p.y*w}}
    /* pads flatten the ground round a board, and on a slope that used to lift the field over the tarmac;
       the road gets the last word within its own width */
    {const fw2=1-SM((rn.d-6)/6);if(fw2>0)h=h*(1-fw2)+(rn.ring?BR_H:rn.branch?brHAt(rn.u):hAt(rn.u))*fw2}
    return h}
  const rockPts=[];
  function tiles(g,key,mat){const by=new Map(),I=g.index.array,P=g.attributes.position.array,grp=new THREE.Group();for(let i=0;i<I.length;i+=3){const k=key(I[i],I[i+1],I[i+2]);let L=by.get(k);if(!L)by.set(k,L=[]);L.push(I[i],I[i+1],I[i+2])}
    by.forEach(L=>{const q=new THREE.BufferGeometry();for(const k in g.attributes)q.setAttribute(k,g.attributes[k]);q.setIndex(L);const b=new THREE.Box3(),v=new THREE.Vector3();for(const i of L)b.expandByPoint(v.fromArray(P,i*3));q.boundingBox=b;q.boundingSphere=b.getBoundingSphere(new THREE.Sphere());const m=new THREE.Mesh(q,mat);m.receiveShadow=true;grp.add(m)});S.add(grp);return grp}
  await onStage(2);
  const terrainM=groundMat();
  const HF=(function(){
    const nx=Math.round(WS*2/ES)+1,nz=nx,minX=-WS,maxZ=WS;
    const data=[],slope=new Float32Array(nx*nz),rdep=new Float32Array(nx*nz).fill(99);
    let lo=1e9;
    for(let i=0;i<nx;i++){const row=new Array(nz),x=minX+i*ES;
      for(let j=0;j<nz;j++){const h=terrainH(x,maxZ-j*ES);row[j]=h;rdep[i*nz+j]=ROADD;if(h<lo)lo=h}
      data.push(row)}
    /* cannon builds each heightfield cell as a convex pillar whose base is pinned at local -1, so any
       sample at or below that collapses the pillar and the solver spits out NaN the moment a wheel
       touches it. That is what launched the car in the pond. Lift the whole field into positive space,
       pin minValue at 0 so every pillar has real volume, and drop the body back down by the same amount. */
    const OFF=2-Math.min(0,lo);
    for(let i=0;i<nx;i++)for(let j=0;j<nz;j++)data[i][j]+=OFF;
    const shape=new CANNON.Heightfield(data,{elementSize:ES,minValue:0});
    const body=new CANNON.Body({mass:0,material:gM});body.addShape(shape);
    body.quaternion.setFromAxisAngle(new CANNON.Vec3(1,0,0),-Math.PI/2);body.position.set(minX,-OFF,maxZ);world.addBody(body);
    const pos=new Float32Array(nx*nz*3),col=new Float32Array(nx*nz*4),ext=new Float32Array(nx*nz*3),uv=new Float32Array(nx*nz*2),idx=[];
    for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){const k=i*nz+j;
      pos[k*3]=minX+i*ES;pos[k*3+1]=data[i][j]-OFF-.02-.34*(1-SM((rdep[k]-5.5)/4.5));pos[k*3+2]=maxZ-j*ES;
      uv[k*2]=i/(nx-1);uv[k*2+1]=1-j/(nz-1);
      const hx=(data[Math.min(nx-1,i+1)][j]-data[Math.max(0,i-1)][j])/(2*ES),hz=(data[i][Math.min(nz-1,j+1)]-data[i][Math.max(0,j-1)])/(2*ES);
      slope[k]=Math.hypot(hx,hz)}
    // wind CCW when seen from above, otherwise every normal points down and the ground renders unlit
    for(let i=0;i<nx-1;i++)for(let j=0;j<nz-1;j++){const a=i*nz+j,b=(i+1)*nz+j;idx.push(a,b,a+1,b,b+1,a+1)}
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
    g.setAttribute('aW',new THREE.BufferAttribute(col,4));g.setAttribute('aX',new THREE.BufferAttribute(ext,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    g.setIndex(idx);g.computeVertexNormals();
    /* one set of corners, drawn in tiles, so the land behind you costs nothing */
    const mesh=tiles(g,(a,b,c)=>(Math.floor(pos[a*3]/112)+9)*32+Math.floor(pos[a*3+2]/112)+9,terrainM);
    /* what the ground is made of, corner by corner: bare earth, rock, snow, then basalt, glow and sand.
       The shader turns these into the actual surfaces. */
    function paint(snowAmt){
      for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){const k=i*nz+j,x=minX+i*ES,z=maxZ-j*ES,h=data[i][j]-OFF,sl=slope[k];
        const pd=Math.hypot(x-POND.x,z-POND.z),pr=pondR(x,z),V=VZ.volc,vd=Math.hypot(x-V.x,z-V.z);
        const vb=vd<V.R*1.08?SM((V.R*1.08-vd)/(V.R*.3)):0;
        col[k*4]=SM((sl-.42)/.5)*.72;col[k*4+1]=Math.max(SM((sl-.8)/.55),vb);
        col[k*4+2]=Math.max(0,snowAmt);col[k*4+3]=h;
        ext[k*3]=vb;ext[k*3+1]=vd<V.cr*1.3?SM((V.cr*1.3-vd)/(V.cr*.45)):0;
        ext[k*3+2]=pd<pr*1.55&&h<1.2?SM((1.2-h)/1.05)*SM((pr*1.55-pd)/(pr*.5)):0}
      g.attributes.aW.needsUpdate=g.attributes.aX.needsUpdate=true}
    const hAcc=(x,z)=>{const fi=(x-minX)/ES,fj=(maxZ-z)/ES;if(fi<0||fj<0||fi>=nx-1||fj>=nz-1)return 0;const i=fi|0,j=fj|0,tx=fi-i,tz=fj-j;
      return ((data[i][j]*(1-tx)+data[i+1][j]*tx)*(1-tz)+(data[i][j+1]*(1-tx)+data[i+1][j+1]*tx)*tz)-OFF};
    const slAcc=(x,z)=>{const fi=Math.round((x-minX)/ES),fj=Math.round((maxZ-z)/ES);if(fi<0||fj<0||fi>nx-1||fj>nz-1)return 0;return slope[fi*nz+fj]};
    // boulders, on the steep flanks only, clear of the road
    {let seed=53;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;let tries=0;
      while(rockPts.length<120&&tries<16000){tries++;const x=(rnd()-.5)*(374*MK*LAND),z=(rnd()-.5)*(374*MK*LAND);if(zoneHit(x,z,4))continue;const hh=hAcc(x,z);
        if(hh<.5)continue;if(slAcc(x,z)<.42)continue;if(roadNear(x,z).d<11)continue;
        rockPts.push([x,hh,z,.65+rnd()*1.7,rnd()*Math.PI*2])}}
    return {h:hAcc,slope:slAcc,paint,mesh,data,nx,nz,OFF,W:col}})();
  /* ---------- distant ridge line, so the horizon is land and not fog ---------- */
  /* ---------- the ground's own shader: grass, bare earth, gravel by the road, rock, sand, snow ---------- */
  /* Photographs (scripts/world/surfaces.py): brightness, relief and place on the photo's own colour axis. ph()
     puts the colour back between two ends, which is where a surface is graded to the light. dryAt() says how
     burnt off the grass is; ground and blades ask the same question, so they always agree. */
  const GR_TONE=`uniform sampler2D tN;
    vec3 ph(vec4 s,vec3 a,vec3 b){return mix(a,b,s.a)*(s.b*s.b*4.);}
    float dryAt(vec2 w){return smoothstep(.34,.68,texture2D(tN,w*.0034).r*.56+texture2D(tN,w*.017+.37).r*.44);}
    vec3 grassTone(vec2 w,float v){float t=clamp(dryAt(w)*.80+(v-.5)*.62+.08,0.,1.);
      return mix(mix(vec3(.098,.100,.036),vec3(.150,.132,.054),smoothstep(0.,.5,t)),vec3(.262,.205,.105),smoothstep(.42,1.,t));}`;
  function groundMat(){return groundMatOf(LOW?'MeshLambertMaterial':'MeshPhongMaterial')}
  function groundMatOf(cls,mount){const m=new THREE[cls]({color:0xffffff});if(cls!=='MeshLambertMaterial'){m.specular.setHex(0);m.shininess=4}
    m.defines=Object.assign(m.defines||{},LOW?{LITE:1,LOWP:1}:{},mount?{MOUNT:1}:{});m.customProgramCacheKey=()=>'ground'+(mount?1:0);
    m.onBeforeCompile=sh=>{['tN','tG','tF','tS','tM','tD','tR','tC','uWet','uDay'].forEach(k=>sh.uniforms[k]=WU[k]);
      sh.vertexShader=('attribute vec4 aW;attribute vec3 aX;varying vec4 vW;varying vec3 vX,vWP,vWN;\n'+sh.vertexShader).replace('#include <begin_vertex>','#include <begin_vertex>\nvW=aW;vX=aX;vWP=(modelMatrix*vec4(position,1.)).xyz;vWN=normal;');
      const FIELD=`
          vec4 c=texture2D(tC,w/WSZ+.5);float rk=vW.y,sn=vW.z;
          /* three photographs of the same dry hillside: turf from standing height, straw, and a stony field from
             the air. Close up the first two trade places by the dryness and by whichever stands taller, far off
             the aerial one takes over, and none of the three repeats at the same place as another. */
          float dry=dryAt(w),far=smoothstep(26.,120.,dist);
          vec4 g=texture2D(tG,w*.31),fd=texture2D(tF,mat2(.86,.51,-.51,.86)*w*.041),st=texture2D(tS,mat2(.55,.835,-.835,.55)*w*.37);
          #ifndef LITE
          {vec4 g2=texture2D(tG,mat2(-.62,.785,-.785,-.62)*w*.173+.3);g=mix(g,g2,smoothstep(.42,.60,nz.g));vec4 f2=texture2D(tF,mat2(.3,-.954,.954,.3)*w*.0137);fd=mix(fd,f2,.35+.25*far);}
          #endif
          vec3 kg=ph(g,vec3(.092,.098,.027),vec3(.215,.165,.092)),ks=ph(st,vec3(.255,.205,.118),vec3(.225,.135,.062)),kf=ph(fd,vec3(.215,.178,.118),vec3(.128,.118,.036));
          float sw0=smoothstep(.36,.64,dry*.95+(st.b-g.b)*.55+(fd.b-.5)*.5+(nz.r-.5)*.35-.04);
          vec3 k=mix(kg,ks,sw0);k*=mix(1.,fd.b*fd.b*4.,.5)*mix(vec3(1.),mix(vec3(1.18,1.05,.92),vec3(.90,.98,.86),fd.a),.8);
          gB=mix((g.rg-.5)*1.7,(st.rg-.5)*2.,sw0);
          kf=mix(kf,kf*vec3(1.42,1.24,1.18),dry*.8);k=mix(k,kf,far*.72);gB=mix(gB,(fd.rg-.5)*1.5,far*.8);k*=.84+.32*nz.b;
          vec4 d=vec4(.5);float bare=1.-c.b+vW.x+vX.z;
          if(bare>.02)d=texture2D(tD,w*.40);
          vec4 r=vec4(.5);
          if(rk>.03){r=texture2D(tR,w*.115);
          #ifndef LITE
            vec3 an=abs(N);vec2 sp=an.x>an.z?vWP.zy:vWP.xy;r=mix(r,texture2D(tR,sp*.115),smoothstep(.25,.6,max(an.x,an.z)));
          #endif
          }
          vec4 hl=vec4(.5);if(vW.x+rk>.02)hl=texture2D(tM,mat2(.94,.34,-.34,.94)*w*.027);vec3 side=ph(hl,vec3(.205,.180,.150),vec3(.150,.132,.055));float off_=smoothstep(8.,40.,dist);
          float road=1.-c.b,e=smoothstep(.36,.62,vW.x*.95+(nz.r-.5)*.55+(d.b-.5)*.45+smoothstep(.62,.80,1.-fd.a+(nz.g-.5)*.6)*.30),gv=smoothstep(.36,.64,road+(nz.b-.5)*.62+(d.b-.5)*.55+(nz.r-.5)*.2);
          vec3 earth=ph(d,vec3(.165,.128,.088),vec3(.190,.122,.070)),grav=ph(d,vec3(.215,.196,.166),vec3(.240,.180,.120));
          earth=mix(earth,side,off_*.92);k=mix(k,earth,e);k=mix(k,grav,gv);gB=mix(gB,(d.rg-.5)*2.2,max(e,gv));
          {float s=smoothstep(.25,.7,vX.z+(nz.r-.5)*.4);k=mix(k,ph(d,vec3(.25,.215,.160),vec3(.25,.200,.135))*(1.-.5*smoothstep(.35,-.05,vWP.y)),s);gB*=1.-.4*s;}
          vec3 rc=ph(r,vec3(.200,.182,.158),vec3(.215,.165,.118));rc=mix(rc,side*(.5+r.b),off_*.6);rc=mix(rc,mix(vec3(.078,.066,.058),side*.8,.35)*(.4+r.b*r.b*3.),vX.x*.9);
          float rw=smoothstep(.35,.62,rk+(r.b-.5)*.6+(nz.r-.5)*.3);
          k=mix(k,rc,rw);gB=mix(gB,(r.rg-.5)*2.6,rw);`;
      /* the range: the same hillside photo from the air on the lower flanks, bare scanned rock where it is steep, screes
         and dark damp in the gullies, forest up to the tree line and old snow only high up and out of the wind */
      const HILLS_=`
          vec4 c=vec4(1.);float slope=1.-N.y,big=texture2D(tN,w*.0016).r,gul=vX.x;
          vec4 h1=texture2D(tM,mat2(.8,.6,-.6,.8)*w*.0088),h2=texture2D(tM,w*.031);vec3 an=abs(N);vec2 sp=an.x>an.z?vWP.zy:vWP.xy;
          vec4 r=texture2D(tR,mix(w,sp,step(.42,max(an.x,an.z)))*.0165);
          #ifndef LITE
          {vec4 r3=texture2D(tR,sp*.052);r=mix(r,r3,.4);}
          #endif
          float hb=mix(h1.b,h2.b,.4),ha=mix(h1.a,h2.a,.35),alt=vWP.y+(nz.b-.5)*46.+(big-.5)*50.;
          float rk=smoothstep(.13,.30,slope+(hb-.5)*.30+(nz.b-.5)*.10+max(0.,alt-70.)*.0016-max(0.,gul)*.10);
          vec3 low=mix(vec3(.175,.150,.115),mix(vec3(.112,.104,.042),vec3(.165,.135,.070),smoothstep(30.,130.,alt)),smoothstep(.25,.6,ha))*(hb*hb*4.);
          vec3 k=low;gB=(h1.rg-.5)*1.6+(h2.rg-.5)*1.1;
          vec3 rc=ph(r,vec3(.168,.158,.146),vec3(.178,.146,.112))*mix(1.,hb*1.9,.55);rc=mix(rc,vec3(.205,.190,.168)*(.5+hb),smoothstep(.05,.45,gul)*.6);
          float wood=smoothstep(.40,.50,big*.55+nz.g*.35+(hb-.5)*.18)*(1.-smoothstep(.34,.52,slope))*(1.-smoothstep(72.,112.,alt));
          k=mix(k,vec3(.026,.036,.021)*(.30+1.5*h2.b*h2.b*2.),wood);float rw=rk*(1.-wood*.85);k=mix(k,rc,rw);gB=mix(gB,(r.rg-.5)*2.8+(h1.rg-.5)*1.2,rw);
          k*=1.-.42*clamp(-gul*0.+max(0.,gul),0.,1.)*(1.-.4*rw);
          float sn=smoothstep(0.,40.,alt-172.+gul*46.)*(1.-smoothstep(.34,.56,slope+(hb-.5)*.4+(r.b-.5)*.2));`;
      sh.fragmentShader=('varying vec4 vW;varying vec3 vX,vWP,vWN;uniform sampler2D tG,tF,tS,tM,tD,tR,tC;uniform float uWet,uDay;\n'+GR_TONE+'\nvec2 gB;float gAO,gSh;\n'+sh.fragmentShader)
      .replace('#include <map_fragment>',`
        {vec2 w=vWP.xz;float dist=distance(vWP,cameraPosition);vec3 N=normalize(vWN);vec3 nz=texture2D(tN,w*.031+.2).rgb;
        ${mount?HILLS_:FIELD}
        float sw=smoothstep(.35,.65,sn+(nz.b-.5)*.35-(1.-r.b)*.12*rw);k=mix(k,vec3(.62,.66,.72),sw);gB*=1.-.75*sw;
        k*=1.-.38*uWet*(1.-sw);
        #ifdef MOUNT
          gAO=1.;gSh=1.;
        #else
          gAO=c.g;gSh=mix(1.,c.r,smoothstep(38.,70.,dist)*uDay);
          totalEmissiveRadiance+=vX.y*vX.y*vec3(1.5,.32,.05)*(.4+r.b);
        #endif
        diffuseColor.rgb*=k;}`)
      .replace('#include <specularmap_fragment>','float specularStrength=0.;').replace('#include <normal_fragment_maps>',`
        #ifndef LOWP
        {vec3 n=normalize(vWN);n=normalize(n+vec3(gB.x,0.,gB.y)*(1.-smoothstep(60.,900.,distance(vWP,cameraPosition))*.6));normal=normalize((viewMatrix*vec4(n,0.)).xyz);}
        #endif`)
      .replace('#include <aomap_fragment>','reflectedLight.directDiffuse*=gSh;reflectedLight.indirectDiffuse*=gAO;')
      .replace(/WSZ/g,(WS*2).toFixed(1))};
    lookHooks.push({tier:c=>{const w=!!m.defines.LITE;if(!!c.lite!==w){if(c.lite)m.defines.LITE=1;else delete m.defines.LITE;m.needsUpdate=true}}});return m}
  /* ---------- the range around the valley ----------
     Real geometry, sharpened ridges and worn valleys, from the rim of the drivable land out to the far
     peaks. It shares the ground's surfaces, so the snow line and the woods below it are not painted on. */
  const WOODS=[];
  const mountM=groundMatOf(LOW?'MeshLambertMaterial':'MeshPhongMaterial',true);
  (function(){const A=LOW?180:400,Q=LOW?28:60,pos=[],idx=[],D=1150;
    const rid=(x,z)=>{let v=0,a=.55,p=1,f=1/360;for(let o=0;o<(LOW?5:7);o++){let n=1-Math.abs(noise2(x*f+17*o,z*f-9*o)*2-1);n*=n;v+=n*a*p;p=Math.min(1,n*1.6);a*=.5;f*=2.07}return v};
    for(let i=0;i<=A;i++){const a=(i%A)/A*Math.PI*2,ca=Math.cos(a),sa=Math.sin(a),P=(WS-3)/Math.max(Math.abs(ca),Math.abs(sa)),eh=HF.h(ca*P*.998,sa*P*.998);
      for(let q=0;q<=Q;q++){const d=D*Math.pow(q/Q,1.4),r=P+d,x=ca*r,z=sa*r,R0=r-WS;
        const wx0=x+(noise2(x*.004,z*.004)-.5)*130,wz0=z+(noise2(x*.004+40,z*.004+7)-.5)*130;
        const hill=22+fbm2(x*.006+4,z*.006-8)*34,grow=SM((R0-90)/520)*(1-SM((R0-760)/420)*.45),big=.45+.75*noise2(ca*2.1+11,sa*2.1-5);
        const pk=Math.pow(rid(wx0,wz0),1.25)*330*big*grow;let h=LRP(eh-.3,hill,SM(d/150))+pk;if(q===0)h=eh-.6;pos.push(x,h,z);
        if(d>4&&d<430&&h<105)WOODS.push([x,h,z,r]);
        if(i<A&&q<Q){const k=i*(Q+1)+q,n=k+Q+1;idx.push(k,n,k+1,n,n+1,k+1)}}}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));const n=pos.length/3;
    g.setAttribute('aW',new THREE.BufferAttribute(new Float32Array(n*4),4));g.setAttribute('aX',new THREE.BufferAttribute(new Float32Array(n*3),3));
    g.setIndex(idx);g.computeVertexNormals();
    {const N0=g.attributes.normal.array,L=A*(Q+1)*3;for(let k=0;k<(Q+1)*3;k++){const v=(N0[k]+N0[L+k])/2;N0[k]=N0[L+k]=v}if(N0[1]<0){for(let k=0;k<N0.length;k++)N0[k]*=-1;const I=g.index.array;for(let k=0;k<I.length;k+=3){const t=I[k+1];I[k+1]=I[k+2];I[k+2]=t}}}
    {const X=g.attributes.aX.array,st=Q+1,Hh=(i,q)=>pos[(((i%A)+A)%A*st+Math.max(0,Math.min(Q,q)))*3+1];for(let i=0;i<=A;i++)for(let q=0;q<=Q;q++){const w=q<Q*.4?3:2,v=(Hh(i-w,q)+Hh(i+w,q)+Hh(i,q-w)+Hh(i,q+w))/4-Hh(i,q);X[(i*st+q)*3]=Math.max(-1,Math.min(1,v/14))}}
    tiles(g,a=>Math.floor((a/(Q+1)|0)/A*13.99),mountM)})();
  lookHooks.push({frame:()=>mountM.color.copy(terrainM.color)});
  /* ---------- the ground map ----------
     One picture of the whole valley from above, painted at start: red is the shade trees and boards throw
     beyond the reach of the live shadows, green is the soft darkening where things meet the ground, blue is
     how close the road is, which is what turns grass into verge and verge into gravel. */
  function groundMap(){const Z=LOW?1024:2048,c=document.createElement('canvas');c.width=c.height=Z;const x=c.getContext('2d'),k=Z/(WS*2),P=(a,b)=>[(a+WS)*k,(b+WS)*k];
    x.fillStyle='#fff';x.fillRect(0,0,Z,Z);x.lineCap='round';x.lineJoin='round';x.globalCompositeOperation='darken';
    const path=(pts,close,W)=>W.forEach(([w,v])=>{x.strokeStyle='rgb(255,255,'+v+')';x.lineWidth=w*k;x.beginPath();pts.forEach((p,i)=>{const q=P(p[0],p[1]);i?x.lineTo(q[0],q[1]):x.moveTo(q[0],q[1])});if(close)x.closePath();x.stroke()});
    const ramp=(o,i)=>{const r=[];for(let s=0;s<=12;s++)r.push([o+(i-o)*s/12,Math.round(255-255*s/12)]);return r};
    path(SAMP.map(p=>[p.x,p.z]),true,ramp(10.2,6.2));path(BSAMP.map(p=>[p.x,p.z]),false,ramp(10.6,6));
    {const r=[];for(let i=0;i<=80;i++){const a=i/80*6.2832;r.push([RING.x+Math.cos(a)*RING.r,RING.z+Math.sin(a)*RING.r])}path(r,true,ramp(11.6,7))}
    SPURS.forEach(p=>path(p,false,ramp(9.5,4.4)));
    x.globalCompositeOperation='multiply';
    const blob=(a,b,r,col)=>{const q=P(a,b),g=x.createRadialGradient(q[0],q[1],0,q[0],q[1],r*k);g.addColorStop(0,col);g.addColorStop(.45,col);g.addColorStop(1,'#fff');x.fillStyle=g;x.fillRect(q[0]-r*k,q[1]-r*k,r*k*2,r*k*2)};
    treePts.forEach(([a,b,s0,t])=>{const kd=treeKind(a,b,t),s=treeS(kd,s0),H=s*TREE_H[kd],cx=1.19*.832,cz=1.19*.555;for(let q=0;q<3;q++){const h=H*(.35+q*.25);blob(a-cx*h*.95,b-cz*h*.95,s*(t?3.6:2.5)*(1-q*.18),'rgb(120,255,255)')}blob(a,b,s*(t?4.4:3.4),'rgb(255,'+(t?150:140)+',255)')});
    rockPts.forEach(([a,,b,s])=>blob(a,b,s*2.1,'rgb(255,150,255)'));
    stations.forEach(q=>blob(q.pos.x,q.pos.z,4.2,'rgb(200,190,255)'));
    const t=new THREE.CanvasTexture(c);t.flipY=false;t.anisotropy=LOW?2:4;WU.tC.value=t}
  /* ---------- road surface ----------
     Aggregate from the baked asphalt at real scale, and one 24 m stretch of paint, cracks, tar and tyre
     marks (road.webp) laid along it. The world-space noise underneath keeps the stretch from repeating. */
  await onStage(3);
  const ROAD_REP=2*Math.round(curve.getLength()/24);
  function surfMat(kind,opt){const m=new THREE[LOW?'MeshLambertMaterial':'MeshPhongMaterial'](Object.assign({color:0xffffff},opt||{}));if(!LOW){m.specular.setHex(0x1c1d1f);m.shininess=kind==='road'?22:8}
    if(LOW)m.defines={LITE:1};m.customProgramCacheKey=()=>'surf'+kind;
    const BODY={road:`vec4 a=texture2D(tA,w*.72),a2=texture2D(tA,mat2(.79,.61,-.61,.79)*w*.19);vec3 p=texture2D(tP,vec2(vSt.x,vSt.y*.5)).rgb;float xm=(vSt.x-.5)*RW,am=abs(xm),l=mix(a.b,a2.b,.35);
        /* scanned asphalt at life size, polished pale in the wheel tracks, darker where oil drips and where it was patched */
        float wear=(p.b-.5)*1.6+(n1.r-.5)*.45+(n2.b-.5)*.14;vec3 k=mix(vec3(.088,.087,.084),vec3(.100,.092,.080),a.a)*(.25+l*l*3.0)*(1.+wear);
        k*=1.-.30*p.g;k*=1.-.62*smoothstep(.12,.5,p.r);
        vec4 d=vec4(.5);float ed=am/RW*2.;if(ed>.80)d=texture2D(tD,w*.40);
        float dust=smoothstep(.90,1.03,ed+(n2.r-.5)*.26+(d.b-.5)*.10);k=mix(k,ph(d,vec3(.205,.185,.155),vec3(.225,.172,.118)),dust*.88);
        /* lane paint: straight, thick, rubbed thin where tyres cross it and chipped down to the stone */
        float aa=max(fwidth(xm),.004),line=1.-smoothstep(.055-aa*.5,.055+aa,abs(am-(RW*.5-.34)));
        float dv=fract(vSt.y*2.)*6.,da=max(fwidth(vSt.y*12.),.006),dash=(1.-smoothstep(.055-aa*.5,.055+aa,am))*smoothstep(1.5-da,1.5+da*.5,dv)*(1.-smoothstep(4.5-da*.5,4.5+da,dv));
        float chip=smoothstep(.30,.52,a.b*.62+n2.r*.30+(1.-abs(n1.g-.5))*.16-max(0.,p.b-.5)*.30);float pt=max(line,dash)*mix(.25,1.,chip)*(1.-.6*dust)*(1.-.75*p.g);k=mix(k,vec3(.47,.455,.415)*(.72+.36*l),pt*.93);
        gB=(a.rg-.5)*(1.5-.9*pt)*(1.-smoothstep(25.,90.,dist)*.8);gG=(.26+.30*max(0.,p.b-.5)*2.+.25*pt)*(1.-dust);`,
      edge:`vec4 d=texture2D(tD,w*.42);float e=min(vSt.x,1.-vSt.x);vec3 k=ph(d,vec3(.215,.196,.166),vec3(.240,.180,.120));gB=(d.rg-.5)*2.2;gG=0.;diffuseColor.a*=smoothstep(.02,.13,e+(n2.b-.5)*.12+(d.b-.5)*.10);`,
      earth:`vec4 d=texture2D(tD,w*.42);float e=min(vSt.x,1.-vSt.x),rut=exp(-pow((abs(vSt.x-.5)-.17)/.07,2.));vec3 k=ph(d,vec3(.215,.172,.122),vec3(.235,.160,.095))*(1.-.24*rut)*(.85+.35*n1.r);k=mix(k,grassTone(w,.5)*(.4+d.b),smoothstep(.10,.0,abs(vSt.x-.5)+(n2.b-.5)*.16-.02)*.75);gB=(d.rg-.5)*(2.2-rut);gG=0.;diffuseColor.a*=smoothstep(.03,.22,e+(n2.b-.5)*.22+(d.b-.5)*.12);`,
      kerb:`vec4 d=texture2D(tA,w*.9);float n3=texture2D(tN,w*.33).g;vec3 con=ph(d,vec3(.215,.208,.190),vec3(.235,.205,.165))*(.8+.4*n2.r);float f=fract(vSt.y),bl=step(.5,f),j=min(abs(f-.5),min(f,1.-f));
        vec3 pc=mix(vec3(.215,.034,.028),vec3(.42,.405,.365),bl)*(.6+.4*d.b*2.);float worn=smoothstep(.40,.62,n3*.75+(d.b-.5)*.45+n2.b*.24+.16*smoothstep(.55,1.,vSt.x));vec3 k=mix(pc,con,worn*.92+smoothstep(.93,.97,vSt.x)*(1.-worn*.92));
        k=mix(k,k*vec3(.40,.40,.41),(1.-smoothstep(.0,.55,vSt.x+(n2.b-.5)*.5))*.7);k*=1.-.65*(1.-smoothstep(.002,.008,j));gB=(d.rg-.5)*.9;gG=.12*(1.-worn);`}[kind];
    m.onBeforeCompile=sh=>{['tN','tA','tD','tP','tC','uWet','uDay'].forEach(k=>sh.uniforms[k]=WU[k]);sh.uniforms.uSkyC=SKYU.bottomColor;
      sh.vertexShader=('varying vec2 vSt;varying vec3 vWP,vWN;\n'+sh.vertexShader).replace('#include <begin_vertex>','#include <begin_vertex>\nvSt=uv;vWP=(modelMatrix*vec4(position,1.)).xyz;vWN=normal;');
      sh.fragmentShader=('#define RW 5.8\nvarying vec2 vSt;varying vec3 vWP,vWN;uniform sampler2D tA,tD,tP,tC;uniform float uWet,uDay;uniform vec3 uSkyC;vec2 gB;float gG,gSh,gAO;\n'+GR_TONE+'\n'+sh.fragmentShader)
        .replace('#include <map_fragment>',`{vec2 w=vWP.xz;float dist=distance(vWP,cameraPosition);vec3 n1=texture2D(tN,w*.0127).rgb,n2=texture2D(tN,w*.083+.4).rgb;${BODY}
          vec4 c=texture2D(tC,w/${(WS*2).toFixed(1)}+.5);gSh=mix(1.,c.r,smoothstep(38.,70.,dist)*uDay);gAO=c.g;k*=1.-.42*uWet;diffuseColor.rgb*=k;}`)
        .replace('#include <specularmap_fragment>','float specularStrength=gG*(1.+3.*uWet);')
        .replace('#include <normal_fragment_maps>',`{vec3 n=normalize(vWN);n*=n.y<-.01?-1.:1.;n=normalize(n+vec3(gB.x,0.,gB.y)*(1.-.6*uWet));normal=normalize((viewMatrix*vec4(n,0.)).xyz);}`)
        .replace('#include <aomap_fragment>',`reflectedLight.directDiffuse*=gSh;reflectedLight.indirectDiffuse*=gAO;
          #ifndef LITE
          {float fr=pow(1.-clamp(dot(normalize((viewMatrix*vec4(normalize(vWN),0.)).xyz),normalize(vViewPosition)),0.,1.),5.);reflectedLight.indirectSpecular+=uSkyC*uSkyC*gG*(fr*(.55+1.6*uWet)+.12*uWet);}
          #endif`)};
    return m}
  /* hot-dip galvanised steel gone dull: mottled spangle, rust breathing out of the joints, dirt thrown up from the road */
  const steelM=(function(){const m=new THREE.MeshStandardMaterial({color:LC(0x9b9c9a),metalness:.34,roughness:.58,side:THREE.DoubleSide});m.customProgramCacheKey=()=>'galv';
    m.onBeforeCompile=sh=>{sh.uniforms.tN=WU.tN;sh.vertexShader='varying vec3 vWP;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvec4 wq=vec4(position,1.);\n#ifdef USE_INSTANCING\nwq=instanceMatrix*wq;\n#endif\nvWP=(modelMatrix*wq).xyz;');
      sh.fragmentShader='varying vec3 vWP;uniform sampler2D tN;\n'+sh.fragmentShader.replace('#include <map_fragment>',`{vec2 q=vec2(vWP.x+vWP.z*.7,vWP.y*1.4);vec3 a=texture2D(tN,q*.9).rgb,b=texture2D(tN,q*vec2(.23,.05)+.4).rgb;diffuseColor.rgb*=.72+.52*a.b;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.115,.058,.030),smoothstep(.60,.78,b.r*.7+a.r*.35)*.55);}`)};return m})();
  /* anything built by hand and left outdoors: paint that has faded and chipped down to what is under it, dirt low down.
     The pattern sits on the object, so it stays put when the object is knocked about. under: the bare stuff, k: how far gone */
  const _hx=h=>{const c=LC(h);return 'vec3('+[c.r,c.g,c.b].map(v=>v.toFixed(4)).join(',')+')'};
  function wornM(paint,under,k,o,sc){const m=new THREE.MeshPhongMaterial(Object.assign({color:0xffffff,specular:0x15161a,shininess:20},o||{}));m.customProgramCacheKey=()=>'worn'+paint+'_'+under+'_'+k+'_'+(sc||1);
    m.onBeforeCompile=sh=>{sh.uniforms.tN=WU.tN;sh.uniforms.tA=WU.tA;sh.vertexShader='varying vec3 vPo,vNo;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvPo=position*length(modelMatrix[0].xyz);vNo=normal;');
      sh.fragmentShader='varying vec3 vPo,vNo;uniform sampler2D tN,tA;\n'+sh.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
        {vec3 an=abs(vNo);vec2 q=(an.y>.6?vPo.xz:an.x>an.z?vPo.zy:vPo.xy)*float(${sc||1});vec3 a=texture2D(tN,q*.21+.13).rgb,b=texture2D(tN,q*1.1+.4).rgb,s=texture2D(tN,vec2(q.x*.9,q.y*.05)).rgb;float g=texture2D(tA,q*.8).b;
          float ch=smoothstep(.0,.10,a.r*.42+b.b*.34+b.r*.24-(.80-float(${k})*.45));vec3 c=${_hx(paint)}*(.62+.55*a.g+.22*(g-.5)*2.);c=mix(c,${_hx(under)}*(.55+.95*g),ch);c*=mix(1.,.62+.5*s.r,an.y>.6?0.:.8);diffuseColor.rgb*=c;}`)};return m}
  const PO=(f,u)=>({polygonOffset:true,polygonOffsetFactor:f,polygonOffsetUnits:u});
  function strip(w,yo,mat){const pos=[],idx=[],uv=[];for(let i=0;i<=N;i++){const {p,n}=at(i/N);n.multiplyScalar(w/2);
      const hy=Math.max(p.y,HF.h(p.x-n.x,p.z-n.z),HF.h(p.x+n.x,p.z+n.z),HF.h(p.x,p.z))+yo+.05;
      pos.push(p.x-n.x,hy,p.z-n.z,p.x+n.x,hy,p.z+n.z);uv.push(0,i/N*ROAD_REP,1,i/N*ROAD_REP);
      if(i<N){const a=i*2;idx.push(a,a+1,a+2,a+1,a+3,a+2)}}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
    const m=new THREE.Mesh(g,mat);m.receiveShadow=true;S.add(m);return m}
  // same recipe as strip(), but walks the short branch spur instead of the main loop
  /* The branch road is laid on the heightfield itself rather than on the ideal curve
     height. The two are not the same thing: roadNear quantises u to one of BN steps and
     the field is sampled on a 2m grid, and up at the summit the lookout's pad flattens
     the ground to PEAK_H while the curve is still climbing towards it. Drawing the ideal
     height left the tarmac and the surface you actually drive on disagreeing by up to
     half a metre on the climb, which is what put the car underneath the road. Sampling
     HF.h per vertex means the road cannot disagree with the ground by construction. */
  function stripB(w,yo,mat){const pos=[],idx=[],uv=[];for(let i=0;i<=BN;i++){const {p,n}=bAt(i/BN);n.multiplyScalar(w/2);
      const lx=p.x-n.x,lz=p.z-n.z,rx=p.x+n.x,rz=p.z+n.z;
      const hy=Math.max(HF.h(lx,lz),HF.h(rx,rz),HF.h((lx+rx)/2,(lz+rz)/2))+yo+.05;pos.push(lx,hy,lz,rx,hy,rz);uv.push(0,i/BN*BR_REP,1,i/BN*BR_REP);
      if(i<BN){const a=i*2;idx.push(a,a+1,a+2,a+1,a+3,a+2)}}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
    const m=new THREE.Mesh(g,mat);m.receiveShadow=true;S.add(m);return m}
  /* tarmac always wins the depth test against the ground under it, on any GPU's depth precision */
  const roadM=surfMat('road',PO(-2,-4)),edgeM=surfMat('edge',Object.assign({transparent:true,depthWrite:false},PO(-1,-2)));
  strip(5.8,.09,roadM);
  /* the verge: the ground itself, carried up to the edge of the tarmac on both sides so the road lies in
     the land instead of on it. Same material as the terrain; the ground map turns it to gravel here. */
  (function(){const C0=[[2.8,1],[3.25,2],[3.9,3],[4.9,0],[6.4,0],[8.2,0],[10.4,4]],pos=[],idx=[],K=C0.length;
    [1,-1].forEach(sd=>{const b0=pos.length/3;for(let i=0;i<=N;i++){const {p,n}=at(i/N),hy=Math.max(p.y,HF.h(p.x-n.x*2.9,p.z-n.z*2.9),HF.h(p.x+n.x*2.9,p.z+n.z*2.9),HF.h(p.x,p.z))+.14;
        C0.forEach(([d,f],c)=>{const x=p.x+n.x*sd*d,z=p.z+n.z*sd*d,g=HF.h(x,z);pos.push(x,f===1?hy-.015:f===2?LRP(hy,g,.35):f===3?Math.max(g+.03,LRP(hy,g,.8)):f===4?g-.12:g+.012,z);
          if(i<N&&c<K-1){const k=b0+i*K+c,m=k+K;if(sd>0)idx.push(k,k+1,m,k+1,m+1,m);else idx.push(k,m,k+1,k+1,m,m+1)}})}});
    const g=new THREE.BufferGeometry(),n=pos.length/3;g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('aW',new THREE.BufferAttribute(new Float32Array(n*4),4));g.setAttribute('aX',new THREE.BufferAttribute(new Float32Array(n*3),3));g.setIndex(idx);g.computeVertexNormals();
    if(g.attributes.normal.array[1]<0)throw new Error('verge winding');const m=new THREE.Mesh(g,terrainM);m.receiveShadow=true;S.add(m)})();
  stripB(7,.04,edgeM);stripB(5.2,.09,roadM);
  /* kerbs on the bends, so the tight corners read before you are in them */
  (function(){const R=[],mat=surfMat('kerb');mat.side=THREE.DoubleSide;
    for(let i=0;i<N;i++){const a=at(i/N).tg,b=at((i+2)/N).tg;R.push(Math.acos(Math.max(-1,Math.min(1,a.x*b.x+a.z*b.z))))}
    const on=R.map((k,i)=>k>.070);const dil=on.map((_,i)=>{for(let q=-4;q<=4;q++)if(on[(i+q+N)%N])return true;return false});
    const runs=[];let st=-1;for(let i=0;i<=N;i++){const v=i<N&&dil[i];if(v&&st<0)st=i;if(!v&&st>=0){runs.push([st,i]);st=-1}}
    const seg=curve.getLength()/N;
    runs.forEach(([a,b])=>{if(b-a<4)return;[1,-1].forEach(sd=>{const pos=[],uv=[],idx=[];let k=0;
      /* a cast concrete kerb: rises off the tarmac, rounded top, drops into the gravel; tapers in at both ends */
      const PF=[[2.86,.13,0],[2.95,.165,.08],[3.3,.205,.4],[3.62,.235,.72],[3.72,.225,.84],[3.77,.17,.92],[3.8,-.25,1]],K=PF.length;
      for(let i=a;i<=b;i++){const {p,n}=at(i/N),hy=Math.max(p.y,HF.h(p.x-n.x*2.9,p.z-n.z*2.9),HF.h(p.x+n.x*2.9,p.z+n.z*2.9),HF.h(p.x,p.z)),tp=SM(Math.min(i-a,b-i)/1.6),v=(i-a)*seg/2;
        PF.forEach(([o,y,u],c)=>{pos.push(p.x+n.x*sd*o,hy+(y>0?LRP(.05,y,tp):y),p.z+n.z*sd*o);uv.push(u,v);if(i<b&&c<K-1){const q=k+c;idx.push(q,q+K,q+1,q+1,q+K,q+K+1)}});k+=K}
      if(sd>0){for(let q=0;q<idx.length;q+=3){const t=idx[q+1];idx[q+1]=idx[q+2];idx[q+2]=t}}
      const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
      const m=new THREE.Mesh(g,mat);m.receiveShadow=true;m.castShadow=!LOW;S.add(m)})})})();
  /* steel guardrail on the outside of the bends and along the drop of the first climb: folded W beam on driven
     posts, ends turned down into the ground. Solid, one mesh. */
  (function(){const L=curve.getLength(),OFF=5.15,seg=2,P=[],I=[],pr=[[.045,.80],[.045,.765],[-.035,.715],[-.035,.675],[.045,.63],[.045,.585],[-.035,.54],[-.035,.50],[.045,.455]],K=pr.length;
    const box=(c,t,n,a,b,y0,y1)=>{const o=P.length/3;[[-1,-1],[1,-1],[1,1],[-1,1]].forEach(([p,q])=>[y0,y1].forEach(y=>P.push(c.x+t.x*a*p+n.x*b*q,y,c.z+t.z*a*p+n.z*b*q)));for(let k=0;k<4;k++){const e=o+k*2,f=o+(k+1)%4*2;I.push(e,e+1,f,f,e+1,f+1)}I.push(o+1,o+7,o+3,o+3,o+7,o+5)};
    [[.088,.134,-1],[.300,.362,-1],[.800,.832,-1],[.852,.893,-1],[.974,.996,1]].forEach(([u0,u1,sd])=>{const n=Math.round((u1-u0)*L/seg),run=[];let cur=[];
      for(let i=0;i<=n;i++){const u=u0+(u1-u0)*i/n,{p,n:nn,tg}=at(u),x=p.x+nn.x*sd*OFF,z=p.z+nn.z*sd*OFF,free=!SPURS.some(S2=>S2.some(q=>(q[0]-x)**2+(q[1]-z)**2<42))&&!BSAMP.some(q=>(q.x-x)**2+(q.z-z)**2<90)&&!JOURNEY.some(J=>J.side===sd&&Math.abs(J.u-u)<.009);
        if(free)cur.push({x,z,y:HF.h(x,z),n:nn.clone().multiplyScalar(-sd),t:tg});if(!free||i===n){if(cur.length>5)run.push(cur);cur=[]}}
      run.forEach(R=>{const o=P.length/3,N1=R.length;R.forEach((q,i)=>{const e=Math.min(i,N1-1-i),dy=e===0?-.62:e===1?-.22:0;pr.forEach(([a,y])=>P.push(q.x+q.n.x*(a+.10),q.y+y+dy,q.z+q.n.z*(a+.10)))});R.forEach((q,i)=>{const e=Math.min(i,N1-1-i),dy=e===0?-.62:e===1?-.22:0;
          if(i<N1-1)for(let k=0;k<K-1;k++){const s=o+i*K+k;I.push(s,s+1,s+K,s+1,s+K+1,s+K)}
          if(e>0)box(q,q.t,q.n,.03,.055,q.y-.5,q.y+.74+dy);
          if(i%2===0&&i<N1-2){const b=R[i+2],m=R[i+1];staticBox(m.x+m.n.x*.1,m.y+.5,m.z+m.n.z*.1,.07,.42,Math.hypot(b.x-q.x,b.z-q.z)/2,Math.atan2(b.x-q.x,b.z-q.z))}})})});
    if(!P.length)return;const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);const h=crease(g,28),m=new THREE.Mesh(h,steelM);m.castShadow=!LOW;m.receiveShadow=true;m.name='rail';S.add(m)})();
  /* The ring, built the same way as the branch: a band swept round the circle with its
     height read off the heightfield, so the tarmac sits on the ground rather than near it. */
  function stripRing(w,yo,mat){const SEG=72,pos=[],idx=[],uv=[];
    for(let i=0;i<=SEG;i++){const a=i/SEG*Math.PI*2,ca=Math.cos(a),sa=Math.sin(a);
      const ix=RING.x+ca*(RING.r-w/2),iz=RING.z+sa*(RING.r-w/2);
      const ox=RING.x+ca*(RING.r+w/2),oz=RING.z+sa*(RING.r+w/2);
      const hy=Math.max(HF.h(ix,iz),HF.h(ox,oz),HF.h((ix+ox)/2,(iz+oz)/2))+yo+.05;pos.push(ix,hy,iz,ox,hy,oz);
      uv.push(0,i/SEG*10,1,i/SEG*10);
      if(i<SEG){const k=i*2;idx.push(k,k+2,k+1,k+1,k+2,k+3)}}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
    const m=new THREE.Mesh(g,mat);m.receiveShadow=true;S.add(m);return m}
  stripRing(7.8,.04,edgeM);stripRing(6.2,.09,roadM);
  const prog=strip(.28,.11,glow);prog.visible=false;prog.geometry.setDrawRange(0,0);
  /* ---------- weight plates to collect: drive through one and it goes on the bar ---------- */
  /* One type family for everything printed in the world, the same stack as the page. */
  const FF='-apple-system,BlinkMacSystemFont,"SF Pro Display",Poppins,"Segoe UI",Arial,sans-serif',FONT=(w,px)=>w+' '+px+'px '+FF;
  /* ---------- modelled gear ----------
     Everything loaded on a bar out here comes from this one kit, in real metres: a 29 mm
     shaft, 50 mm sleeves, bumpers that are all 450 mm across and only change in thickness,
     change plates that are small. The parts are written straight into two vertex-coloured
     meshes, coated and steel, so a whole loaded rack is two draw calls. Nobody stands in
     it: the people in this story are in the photographs. */
  const GEARENV=(function(){const cv=fn=>{const c=document.createElement('canvas');c.width=c.height=64;fn(c.getContext('2d'));return c};
    const side=cv(x=>{const g=x.createLinearGradient(0,0,0,64);[[0,'#dfe6ec'],[.3,'#ffffff'],[.46,'#aeb6be'],[.54,'#4a5058'],[.7,'#7d848c'],[1,'#33373d']].forEach(([a,b])=>g.addColorStop(a,b));x.fillStyle=g;x.fillRect(0,0,64,64)});
    const up=cv(x=>{x.fillStyle='#e6ebf0';x.fillRect(0,0,64,64)}),dn=cv(x=>{x.fillStyle='#3a3e44';x.fillRect(0,0,64,64)});
    const t=new THREE.CubeTexture([side,side,up,dn,side,side]);t.encoding=THREE.sRGBEncoding;t.needsUpdate=true;return t})();
  const coatM=new THREE.MeshPhongMaterial({vertexColors:true,specular:0x2b2d31,shininess:26}),
        barM=new THREE.MeshPhongMaterial({vertexColors:true,specular:0xc8ccd2,shininess:70,envMap:GEARENV,reflectivity:.55,combine:THREE.MixOperation});
  const STEEL=0xaeb3ba,INKC=0x1b1d22;
  function kit(){const ch=[{p:[],n:[],c:[]},{p:[],n:[],c:[]}],cc=new Map();   // 0 coated, 1 steel
    const col=h=>{let q=cc.get(h);if(!q){const k=LC(h);cc.set(h,q=[k.r,k.g,k.b])}return q};
    const K={tf:null,at:[0,0,0]};
    const v=(C,P,N,c)=>{let x=P[0],y=P[1],z=P[2];if(K.tf){const q=K.tf(x,y,z);x=q[0];y=q[1];z=q[2]}C.p.push(x+K.at[0],y+K.at[1],z+K.at[2]);C.n.push(N[0],N[1],N[2]);C.c.push(c[0],c[1],c[2])};
    /* winding always follows the normals it is given */
    K.tri=(m,h,a,b,c,na,nb,nc)=>{const C=ch[m],hs=Array.isArray(h)?h:[h,h,h],ka=col(hs[0]);let kb=col(hs[1]),kc=col(hs[2]);const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],wx=c[0]-a[0],wy=c[1]-a[1],wz=c[2]-a[2];
      const gx=uy*wz-uz*wy,gy=uz*wx-ux*wz,gz=ux*wy-uy*wx;if(gx*gx+gy*gy+gz*gz<1e-16)return;
      if(gx*(na[0]+nb[0]+nc[0])+gy*(na[1]+nb[1]+nc[1])+gz*(na[2]+nb[2]+nc[2])<0){let t=b;b=c;c=t;t=nb;nb=nc;nc=t;t=kb;kb=kc;kc=t}
      v(C,a,na,ka);v(C,b,nb,kb);v(C,c,nc,kc)};
    K.quad=(m,h,a,b,c,d,na,nb,nc,nd)=>{const q=Array.isArray(h);K.tri(m,q?[h[0],h[1],h[2]]:h,a,b,c,na,nb||na,nc||na);K.tri(m,q?[h[0],h[2],h[3]]:h,a,c,d,na,nc||na,nd||na)};
    /* a turned part. prof: [along, radius, colour of the band that starts here] */
    K.lathe=(m,prof,o,seg,axis)=>{const n=prof.length-1,sn=[];
      for(let i=0;i<n;i++){const dx=prof[i+1][0]-prof[i][0],dr=prof[i+1][1]-prof[i][1],l=Math.hypot(dx,dr)||1;sn.push([-dr/l,dx/l])}
      const mix=(a,b)=>{if(!a||!b)return a;if(a[0]*b[0]+a[1]*b[1]<.72)return a;const x=a[0]+b[0],y=a[1]+b[1],l=Math.hypot(x,y);return [x/l,y/l]};
      const cs=[];for(let k=0;k<=seg;k++){const a=k/seg*Math.PI*2;cs.push([Math.cos(a),Math.sin(a)])}
      const put=axis==='y'?(x,r,[c,s])=>[o[0]+r*c,o[1]+x,o[2]+r*s]:axis==='z'?(x,r,[c,s])=>[o[0]+r*c,o[1]+r*s,o[2]+x]:(x,r,[c,s])=>[o[0]+x,o[1]+r*c,o[2]+r*s];
      const nor=axis==='y'?(q,[c,s])=>[q[1]*c,q[0],q[1]*s]:axis==='z'?(q,[c,s])=>[q[1]*c,q[1]*s,q[0]]:(q,[c,s])=>[q[0],q[1]*c,q[1]*s];
      for(let i=0;i<n;i++){const n0=mix(sn[i],sn[i-1]),n1=mix(sn[i],sn[i+1]),A=prof[i],B=prof[i+1];
        for(let k=0;k<seg;k++)K.quad(m,A[2],put(A[0],A[1],cs[k]),put(B[0],B[1],cs[k]),put(B[0],B[1],cs[k+1]),put(A[0],A[1],cs[k+1]),nor(n0,cs[k]),nor(n1,cs[k]),nor(n1,cs[k+1]),nor(n0,cs[k+1]))}};
    K.rod=(m,h,a,b,r,seg,axis)=>{const L=b-a,e=Math.min(r*.25,L*.2);return o=>K.lathe(m,[[a,0,h],[a,r-e,h],[a+e,r,h],[b-e,r,h],[b,r-e,h],[b,0,h]],o,seg||14,axis)};
    /* a box with every edge broken, so it catches a line of light the way folded steel does */
    K.box=(m,h,x,y,z,w,hh,d,ch0)=>{const c=Math.min(ch0==null?.006:ch0,w/2,hh/2,d/2),H=[w/2,hh/2,d/2],O=[x,y,z];
      const pt=(s,ax)=>[0,1,2].map(i=>O[i]+s[i]*(H[i]-(i===ax?0:c)));
      for(let ax=0;ax<3;ax++){const u=(ax+1)%3,w2=(ax+2)%3;for(const s of [1,-1]){const N=[0,0,0];N[ax]=s;const q=(a,b)=>{const S=[0,0,0];S[ax]=s;S[u]=a;S[w2]=b;return pt(S,ax)};
        K.quad(m,h,q(1,1),q(-1,1),q(-1,-1),q(1,-1),N)}
        for(const a of [1,-1])for(const b of [1,-1]){const mk=(t,f)=>{const S=[0,0,0];S[ax]=t;S[u]=a;S[w2]=b;return pt(S,f)},N=[0,0,0],N2=[0,0,0];N[u]=a;N2[w2]=b;
          K.quad(m,h,mk(1,u),mk(1,w2),mk(-1,w2),mk(-1,u),N,N2,N2,N)}}
      for(const a of [1,-1])for(const b of [1,-1])for(const e of [1,-1]){const S=[a,b,e];K.tri(m,h,pt(S,0),pt(S,1),pt(S,2),[a,0,0],[0,b,0],[0,0,e])}};
    /* a smooth skin over rings of points; used for the kettlebell handle and the animals */
    K.skin=(m,rings,hue)=>{const R=rings.length,S=rings[0].length,nn=[];
      for(let i=0;i<R;i++){nn.push([]);for(let j=0;j<S;j++){const a=rings[Math.max(0,i-1)][j],b=rings[Math.min(R-1,i+1)][j],c=rings[i][(j+S-1)%S],d=rings[i][(j+1)%S];
        const u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],w=[d[0]-c[0],d[1]-c[1],d[2]-c[2]];let N=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]];
        const l=Math.hypot(...N)||1,ct=rings[i].reduce((q,p)=>[q[0]+p[0]/S,q[1]+p[1]/S,q[2]+p[2]/S],[0,0,0]),P=rings[i][j];N=N.map(t=>t/l);
        if(N[0]*(P[0]-ct[0])+N[1]*(P[1]-ct[1])+N[2]*(P[2]-ct[2])<0)N=N.map(t=>-t);nn[i].push(N)}}
      for(let i=0;i<R-1;i++)for(let j=0;j<S;j++){const k=(j+1)%S;K.quad(m,typeof hue==='function'?[hue(i,j),hue(i+1,j),hue(i+1,k),hue(i,k)]:hue,rings[i][j],rings[i+1][j],rings[i+1][k],rings[i][k],nn[i][j],nn[i+1][j],nn[i+1][k],nn[i][k])}};
    K.build=()=>{const g=new THREE.Group();ch.forEach((C,i)=>{if(!C.p.length)return;const q=new THREE.BufferGeometry();
      q.setAttribute('position',new THREE.Float32BufferAttribute(C.p,3));q.setAttribute('normal',new THREE.Float32BufferAttribute(C.n,3));q.setAttribute('color',new THREE.Float32BufferAttribute(C.c,3));
      const me=new THREE.Mesh(q,i?barM:coatM);me.castShadow=!LOW;me.receiveShadow=false;g.add(me)});return g};
    return K}
  /* kg: thickness, radius, rubber, the paler line moulded round the face */
  const PSPEC={25:[.056,.225,0xd01f2d,0xe98a90],20:[.048,.225,0x1d4fc4,0x86a3e6],15:[.038,.225,0xf4b400,0xffe08a],10:[.030,.225,0x1c8748,0x86cfa0],5:[.026,.114,0xe4e6ea,0x9a9da4],2.5:[.020,.095,0x26282d,0x7a7d84],1.25:[.015,.080,0xb7bbc3,0x8f949d]};
  function plateAt(K,kg,x,y,z,seg){const [t,r,c,ln]=PSPEC[kg],h=t/2,big=r>.2,hub=big?.058:.036,d=Math.min(.011,t*.2),e=Math.min(.009,t*.22),H=0xb4b8bf,half=[];
    if(big)half.push([h*.74,.0252,H],[h*.74,hub-.004,H],[h*.62,hub,c],[h-.001,hub+.006,c],[h-.001,.084,c],[h-d,.096,c],[h-d,.158,c],[h,.17,c],[h,.183,ln],[h,.189,c]);
    else half.push([h*.8,.0252,H],[h*.8,hub,c],[h-.002,hub+.004,c],[h-.002,r*.56,c],[h-d,r*.6,c],[h-d,r*.78,c],[h,r*.84,c]);
    for(let i=0;i<=3;i++){const a=i/3*Math.PI/2;half.push([h-e+e*Math.cos(a),r-e+e*Math.sin(a),c])}
    const L=half.map(q=>[-q[0],q[1],q[2]]),Rr=half.map((q,i)=>[q[0],q[1],i?half[i-1][2]:c]).reverse();
    K.lathe(0,[...L,...Rr],[x,y,z],seg||48);return t}
  /* the weight, printed on the face of a bumper: one small atlas for every plate in the world */
  const numM=(function(){const Q=256,c=document.createElement('canvas');c.width=Q*4;c.height=Q;const x=c.getContext('2d');x.textAlign='center';x.textBaseline='middle';
    [25,20,15,10].forEach((kg,i)=>{x.fillStyle=kg===15?'#0f1013':'#ffffff';for(let k=0;k<2;k++){x.save();x.translate(Q*(i+.5),Q/2);x.rotate(k*Math.PI);x.font=FONT(800,k?40:58);if(k)x.rotate(Math.PI);x.fillText(k?'KG':String(kg),0,k?Q*.385:-Q*.375);x.restore()}});
    const t=new THREE.CanvasTexture(c);t.anisotropy=8;t.encoding=THREE.sRGBEncoding;return new THREE.MeshLambertMaterial({map:t,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2})})();
  /* faces: [kg, x of the printed face, which way it looks] */
  function numbers(faces){const P=[],N=[],U=[],r=.166;faces.forEach(([kg,x,s])=>{const i=[25,20,15,10].indexOf(kg);
      const q=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>({p:[x,b*r,-s*a*r],u:[(i+.5+a*.5)/4,.5+b*.5]}));
      [0,1,2,0,2,3].forEach(k=>{P.push(...q[k].p);N.push(s,0,0);U.push(...q[k].u)})});
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));return new THREE.Mesh(g,numM)}
  const SHOULDER=.655,SLEEVE=1.07;
  /* one end of a loaded bar, measured from the middle of the shaft; returns where the load stops */
  function barEnd(K,s,side,y,z,seg,faces){const S=(p,m)=>K.lathe(m==null?1:m,s>0?p:p.map((q,i,a)=>[-a[a.length-1-i][0],a[a.length-1-i][1],a[Math.max(0,a.length-2-i)][2]]),[0,y,z],Math.max(16,seg/2|0));
    S([[SHOULDER-.022,.0145,STEEL],[SHOULDER-.022,.034,STEEL],[SHOULDER-.018,.037,STEEL],[SHOULDER+.004,.037,STEEL],[SHOULDER+.008,.034,STEEL],[SHOULDER+.008,.025,STEEL],[SLEEVE-.004,.025,STEEL],[SLEEVE,.021,0x8a9098],[SLEEVE,0,STEEL]]);
    let x=SHOULDER+.009;side.forEach((kg,i)=>{const t=PSPEC[kg][0],d=Math.min(.011,t*.2),big=kg>=10;
      if(big&&!i)faces.push([kg,s*(x+d),-s]);if(big&&!(side[i+1]>=5))faces.push([kg,s*(x+t-d),s]);
      plateAt(K,kg,s*(x+t/2),y,z,seg);x+=t+.001});
    if(side.length){const e=x+.002;S([[e,.0252,0x8d929a],[e,.041,0x8d929a],[e+.004,.044,0x8d929a],[e+.03,.044,0x8d929a],[e+.034,.041,0x8d929a],[e+.034,.0252,0x8d929a]]);K.box(1,0x6b7078,s*(e+.017),y+.05,z,.016,.03,.03,.004)}
    return x}
  const shaftProf=()=>{const kn=0x565c65,sm=STEEL,rg=0xd6dade;   // knurl, bare steel, ring marks
    const h=[[0,kn],[.06,sm],[.2,kn],[.403,rg],[.409,kn],[.6,sm],[SHOULDER,sm]],xs=[];
    for(let x=-SHOULDER;x<SHOULDER+.001;x+=SHOULDER/26)xs.push(x);h.forEach(([x])=>xs.push(x,-x));
    return [...new Set(xs.map(x=>+x.toFixed(4)))].sort((a,b)=>a-b).map((x,i,a)=>{const m=Math.abs((x+(a[i+1]==null?x:a[i+1]))/2);let c=kn;h.forEach(([q,k])=>{if(m>=q)c=k});return [x,.0145,c]})};
  /* how a bar hangs when it is held at +-g: flat between the hands, one smooth curve out to
     the shoulder, and the loaded sleeve carries straight on along the end of that curve */
  const whip=(b,g,y0,z0)=>{const c=SHOULDER,th=2*b/(c-g),cs=Math.cos(th),sn=Math.sin(th);
    return (x,y,z)=>{const a=Math.abs(x),s=x<0?-1:1;y-=y0;if(a<=g)return [x,y+y0,z];if(a<=c)return [x,y+y0-b*((a-g)/(c-g))**2,z];return [s*(c+(a-c)*cs+y*sn),y0-b-(a-c)*sn+y*cs,z]}};
  /* a bar that never moves goes into its stand's own mesh */
  function staticBar(K,side,y,z,b,g,seg,faces){const old=K.tf;K.tf=b?whip(b,g,y,z):null;K.lathe(1,shaftProf(),[0,y,z],14);[1,-1].forEach(s=>barEnd(K,s,side,y,z,seg||48,faces));K.tf=old}
  /* a lifting platform: a steel edge, rubber where the plates land, wood where you stand.
     dark: [x, z, rx, rz, strength], the soft shade under whatever stands on it */
  function platform(w,d,dark,wood){const PW=640,PH=Math.round(PW*d/w),c=document.createElement('canvas');c.width=PW;c.height=PH;const x=c.getContext('2d'),k=PW/w;let sd=7;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647;
    x.fillStyle='#34373d';x.fillRect(0,0,PW,PH);for(let i=0;i<2600;i++){x.fillStyle=rnd()<.5?'rgba(255,255,255,.05)':'rgba(0,0,0,.16)';x.fillRect(rnd()*PW,rnd()*PH,1.6,1.6)}
    x.fillStyle='rgba(0,0,0,.35)';[-1,1].forEach(s=>x.fillRect(PW/2+s*(wood/2*k+(PW-wood*k)/4)-.75,0,1.5,PH));x.fillRect(0,PH/2-.75,PW,1.5);
    {const x0=PW/2-wood*k/2,W=wood*k,n=7;for(let i=0;i<n;i++){const l=rnd()*9;x.fillStyle='rgb('+(213+l|0)+','+(197+l|0)+','+(170+l|0)+')';x.fillRect(x0+i*W/n,0,W/n+1,PH);
        for(let q=0;q<9;q++){x.fillStyle='rgba(120,92,58,'+(.04+rnd()*.07)+')';x.fillRect(x0+(i+rnd())*W/n,rnd()*PH*.4,1,PH*(.4+rnd()*.6))}
        x.fillStyle='rgba(70,52,32,.3)';x.fillRect(x0+i*W/n,0,1.2,PH)}
      x.fillStyle='#17181c';x.fillRect(x0-3,0,3,PH);x.fillRect(x0+W,0,3,PH)}
    dark.forEach(([X,Z,rx,rz,a])=>{x.save();x.translate(PW/2+X*k,PH/2+Z*k);x.scale(rx*k,rz*k);const g=x.createRadialGradient(0,0,.1,0,0,1);g.addColorStop(0,'rgba(8,9,11,'+a+')');g.addColorStop(.55,'rgba(8,9,11,'+a*.5+')');g.addColorStop(1,'rgba(8,9,11,0)');x.fillStyle=g;x.fillRect(-1,-1,2,2);x.restore()});
    const t=new THREE.CanvasTexture(c);t.anisotropy=8;t.encoding=THREE.sRGBEncoding;
    const g=new THREE.Group(),K=kit();K.box(0,INKC,0,-.17,0,w+.1,.5,d+.1,.012);{const b=K.build();b.children[0].material=new THREE.MeshLambertMaterial({vertexColors:true});g.add(b)}
    const top=new THREE.Mesh(new THREE.PlaneGeometry(w,d).rotateX(-Math.PI/2),new THREE.MeshLambertMaterial({map:t}));top.position.y=.0815;top.receiveShadow=true;g.add(top);return g}
  const FLOOR=.082;
  /* the squat: a power rack, the bar waiting on the hooks */
  function rackGear(side){const K=kit(),F=[],X=.56,Z=.48,P=.072,H=2.16,C=INKC,f=FLOOR;
    [-1,1].forEach(sx=>{[-1,1].forEach(sz=>{const x=sx*X,z=sz*Z;K.box(0,C,x,f+H/2,z,P,H,P,.008);
        for(let y=.3;y<H-.12;y+=.075)K.lathe(0,[[0,0,0x4a4e56],[0,.0115,0x4a4e56]].reverse(),[x,f+y,z+P/2+.0008],8,'z')});
      K.box(0,C,sx*X,f+P/2,0,P,P,Z*2+.34,.008);K.box(0,C,sx*X,f+H-P/2,0,P,P,Z*2-P,.008);
      // safety arm with a pale wear strip, J hook with a steel pin
      K.box(0,C,sx*X,f+.78,0,.05,.09,Z*2-P,.006);K.box(0,0xe4e6ea,sx*X,f+.831,0,.04,.012,Z*2-P-.02,.003);
      K.box(0,0xe4e6ea,sx*X,f+1.4,Z+P/2+.045,.05,.022,.1,.004);K.box(0,C,sx*X,f+1.355,Z+P/2+.045,.056,.07,.1,.006);K.box(0,C,sx*X,f+1.42,Z+P/2+.103,.056,.11,.016,.005);K.box(0,C,sx*X,f+1.42,Z+P/2+.006,.056,.17,.012,.004);
      // plates waiting on the back uprights
      [[.5,[20,20]],[1.02,[15,10]]].forEach(([y,L])=>{K.rod(1,STEEL,sx>0?X+P/2:-X-P/2-.26,sx>0?X+P/2+.26:-X-P/2,.024,14)([0,f+y,-Z]);
        let q=X+P/2+.012;L.forEach(kg=>{const t=PSPEC[kg][0];plateAt(K,kg,sx*(q+t/2),f+y-.001,-Z,40);q+=t+.002;if(kg===L[1])F.push([kg,sx*(q-.002-Math.min(.011,t*.2)),sx,f+y,-Z])})})});
    K.box(0,C,0,f+H-P/2,-Z,X*2-P,P,P,.008);K.box(0,C,0,f+P/2,-Z,X*2-P,P,P,.008);K.rod(1,STEEL,-X+P/2,X-P/2,.017,14)([0,f+H-P/2,Z]);
    const by=f+1.411+.0145,bz=Z+P/2+.05,bf=[];staticBar(K,side,by,bz,.0012,X,52,bf);
    const g=K.build(),n=numbers(bf);n.position.set(0,by-.02,bz);g.add(n);
    F.forEach(([kg,x,s,y,z])=>{const q=numbers([[kg,x,s]]);q.position.set(0,y,z);g.add(q)});return g}
  /* the bench: his 80 did not move here. The 120 that did is what is racked. */
  function benchGear(side){const K=kit(),F=[],W=0xe4e6ea,f=FLOOR,X=.52,Z=-.5;
    // pad: two pieces of upholstery on a spine
    K.box(0,0x202227,0,f+.4,.16,.3,.085,1.24,.026);K.box(0,W,0,f+.345,.16,.24,.022,1.16,.004);K.box(0,W,0,f+.3,.1,.07,.07,1.3,.008);
    K.box(0,W,0,f+.15,.62,.07,.3,.07,.008);K.box(0,W,0,f+.03,.62,.52,.06,.07,.008);
    [-1,1].forEach(s=>{K.box(0,W,s*X,f+.5,Z,.075,1.0,.075,.008);K.box(0,W,s*X,f+.03,Z+.06,.075,.06,.62,.008);
      for(let y=.55;y<.9;y+=.06)K.lathe(0,[[0,0,0x6b7078],[0,.0115,0x6b7078]].reverse(),[s*X,f+y,Z+.0385],8,'z');
      K.box(0,INKC,s*X,f+.965,Z+.075,.06,.07,.08,.006);K.box(0,INKC,s*X,f+1.03,Z+.121,.06,.12,.014,.005);
      K.box(0,INKC,s*X,f+.5,Z+.34,.05,.06,.62,.006);K.box(1,STEEL,s*X,f+.535,Z+.34,.04,.012,.6,.003)});
    K.box(0,W,0,f+.3,Z,X*2-.075,.07,.07,.008);K.box(0,W,0,f+.03,Z-.02,X*2-.075,.06,.07,.008);
    const by=f+1.0+.0145,bz=Z+.078;staticBar(K,side,by,bz,.0012,X,52,F);const g=K.build(),n=numbers(F);n.position.set(0,by-.02,bz);g.add(n);return g}
  /* the pull: the bar rides two posts where the hands would be. set(0) is on the floor,
     set(1) is lockout. The middle leaves first, the shaft bends, then the plates break. */
  function pullGear(side){const root=new THREE.Group(),f=FLOOR,GR=.33,B=.03,LOCK=.78;
    {const K=kit();[-1,1].forEach(s=>{K.box(0,INKC,s*GR,f+.012,-.1,.16,.024,.3,.006);K.box(0,INKC,s*GR,f+.49,-.13,.07,.96,.05,.008);K.box(1,STEEL,s*GR,f+.49,-.1,.028,.9,.014,.003);K.box(0,0xe4e6ea,s*GR,f+LOCK+B,-.103,.066,.008,.012,.002)});root.add(K.build())}
    const bar=new THREE.Group();root.add(bar);
    const ks=kit();ks.lathe(1,shaftProf(),[0,0,0],14);const sg=ks.build(),sm=sg.children[0].geometry,p0=sm.attributes.position.array.slice();sm.attributes.position.setUsage(THREE.DynamicDrawUsage);bar.add(sg);
    {const K=kit();[-1,1].forEach(s=>{K.box(0,INKC,s*GR,-.004,-.088,.075,.12,.03,.006);K.box(0,INKC,s*GR,-.026,-.035,.05,.018,.09,.004);K.box(0,INKC,s*GR,-.006,.018,.05,.05,.012,.004)});bar.add(K.build())}
    const ends=[1,-1].map(s=>{const K=kit(),F=[],g=new THREE.Group();K.at=[-s*SHOULDER,0,0];barEnd(K,s,side,0,0,52,F);g.add(K.build());const n=numbers(F);n.position.x=-s*SHOULDER;g.add(n);bar.add(g);return {g,s}});
    let was=-1;const set=p=>{if(Math.abs(p-was)<.0004)return;was=p;const lift=p*(LOCK-.225+B),b=Math.min(lift,B),T=whip(b,GR,0,0),a=sm.attributes.position.array,th=2*b/(SHOULDER-GR);
      bar.position.y=f+.225+lift;for(let i=0;i<a.length;i+=3){const q=T(p0[i],p0[i+1],p0[i+2]);a[i]=q[0];a[i+1]=q[1]}sm.attributes.position.needsUpdate=true;
      ends.forEach(({g,s})=>{g.position.set(s*SHOULDER,-b,0);g.rotation.z=-s*th})};
    set(0);return {root,set}}
  const plateList=[];let platesGot=0,plateKg=20;
  const roadPM=coatM.clone();roadPM.color.setScalar(.80);roadPM.specular.setHex(0x1a1b1d);
  (function(){const PD=[[25],[20],[15],[10]],NP=24,geo={};
    for(let i=0;i<NP;i++){let u=(i+.5)/NP;if(JOURNEY.some(J=>Math.abs(J.u-u)<.014))u+=.02;if(u>.97)u=.94;
      const {p,n,tg}=at(u),off=[-1.4,0,1.4][i%3],[kg]=PD[i%4];
      /* competition bumpers at a little over twice life size, stood on edge on the tarmac and turned to the driver */
      if(!geo[kg]){const K=kit(),t=PSPEC[kg][0],d=t/2-Math.min(.011,t*.2);plateAt(K,kg,0,0,0,LOW?32:44);geo[kg]=[K.build().children[0].geometry,numbers([[kg,-d,-1],[kg,d,1]]).geometry]}
      const g=new THREE.Group(),disc=new THREE.Mesh(geo[kg][0],roadPM);disc.castShadow=!LOW;disc.scale.setScalar(2.5);g.add(disc);const num=new THREE.Mesh(geo[kg][1],numM);num.scale.setScalar(2.5);g.add(num);
      const y0=p.y+.135+.225*2.5;g.position.set(p.x+n.x*off,y0,p.z+n.z*off);g.rotation.y=Math.atan2(-tg.z,tg.x)+[.32,-.24,.12][i%3];S.add(g);plateList.push({g,kg,y0,got:false,ph:i*.7})}})();
  /* ---------- boost pads on the straights ---------- */
  const padList=[];let padT=0,padCool=0;
  (function(){const c=document.createElement('canvas');c.width=128;c.height=160;const x=c.getContext('2d');
    /* chevrons in thermoplastic road paint, chipped and tyre-marked like everything else laid on this road */
    x.strokeStyle='#d2a63c';x.lineWidth=15;x.lineCap='butt';x.lineJoin='miter';
    for(let s=0;s<3;s++){const y=34+s*46;x.beginPath();x.moveTo(20,y+34);x.lineTo(64,y);x.lineTo(108,y+34);x.stroke()}
    {const im=x.getImageData(0,0,128,160),a=im.data;for(let j=0;j<160;j++)for(let i=0;i<128;i++){const k=(j*128+i)*4,n=noise2(i*.09,j*.09)*.6+noise2(i*.45+9,j*.45)*.4,m=.78+.3*noise2(i*.3+4,j*.3);a[k]*=m;a[k+1]*=m;a[k+2]*=m;a[k+3]*=n<.34?0:n<.42?(n-.34)*12.5:1}x.putImageData(im,0,0)}
    const tex=new THREE.CanvasTexture(c);tex.anisotropy=8;tex.encoding=THREE.sRGBEncoding;
    const mat=new THREE.MeshLambertMaterial({map:tex,transparent:true,opacity:.92,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3});
    const geoP=new THREE.PlaneGeometry(2.4,3.2).rotateX(-Math.PI/2);const us=[];const cand=[];
    for(let u=.04;u<.96;u+=.004){const t1=at(u-.01).tg,t2=at(u+.01).tg,k=Math.acos(Math.max(-1,Math.min(1,t1.x*t2.x+t1.z*t2.z)));
      if(Math.abs(hAt(u+.01)-hAt(u-.01))>.25)continue;
      if(JOURNEY.some(J=>Math.abs(J.u-u)<.012))continue;
      const q=at(u).p;if(plateList.some(P=>Math.hypot(P.g.position.x-q.x,P.g.position.z-q.z)<8))continue;
      cand.push([u,k])}
    cand.sort((A,B)=>A[1]-B[1]);for(const [u] of cand){if(us.length>=5)break;if(us.some(v=>Math.abs(v-u)<.12&&Math.abs(v-u)<.88))continue;us.push(u)}
    us.forEach((u,i)=>{const {p,tg}=at(u),m=new THREE.Mesh(geoP,mat);m.position.set(p.x,p.y+.12,p.z);m.rotation.y=Math.atan2(tg.x,tg.z)+Math.PI;S.add(m);
      padList.push({x:p.x,y:p.y,z:p.z,m,ph:i})});padList.mat=mat})();
  /* ---------- plants ----------
     Trunks are swept tubes, crowns are leaf and needle cards from one atlas with the normals of the whole
     crown, so a tree shades as a volume. Three stages by distance: full, light, and a picture of the full
     one taken at start. */
  function leafMat(kind,atlas,far){const m=new THREE[LOW?'MeshLambertMaterial':'MeshPhongMaterial']({color:0xffffff,side:THREE.DoubleSide});if(!LOW){m.specular.setHex(0x080a07);m.shininess=12;m.alphaToCoverage=true}
    const FAR=!!far;m.customProgramCacheKey=()=>'leaf'+(FAR?'far':'');const at0=atlas||WU.tL,v=a=>({value:new THREE.Vector3(...a)});
    /* light and deep leaf, then the same two in autumn */
    const RAMP={spruce:[[.080,.094,.045],[.026,.044,.026],[.086,.094,.042],[.030,.044,.024]],bush:[[.160,.138,.066],[.062,.068,.030],[.17,.13,.050],[.085,.066,.028]],grass:[[.12,.115,.045],[.27,.215,.110],[.13,.105,.040],[.28,.205,.095]]}[kind].map(v);
    m.onBeforeCompile=sh=>{sh.uniforms.tLeaf=at0;if(FAR)sh.uniforms.uNear=far;['uT','uDay','uAut','uWet'].forEach(k=>sh.uniforms[k]=WU[k]);RAMP.forEach((r,i)=>sh.uniforms['uK'+i]=r);
      sh.vertexShader=('attribute vec2 aT;uniform float uT;varying vec2 vLf,vT;varying float vR;\n'+sh.vertexShader).replace('#include <begin_vertex>',`#include <begin_vertex>
        vLf=uv;vT=aT;vR=.5;
        #ifdef USE_INSTANCING
        {vec3 o=instanceMatrix[3].xyz;vR=fract(sin(dot(o.xz,vec2(12.98,78.23)))*4375.5);float ph=o.x*.11+o.z*.13;transformed.x+=(sin(uT*1.5+ph)*.045+sin(uT*4.3+ph*7.+position.y*2.+position.z*3.)*.018)*aT.y;transformed.z+=(cos(uT*1.2+ph*1.3)*.035+sin(uT*3.7+ph*5.+position.x*3.)*.018)*aT.y;}
        #endif`);
      sh.fragmentShader=('uniform sampler2D tLeaf;uniform vec3 uK0,uK1,uK2,uK3;uniform float uAut,uWet;varying vec2 vLf,vT;varying float vR;float gTr;\n'+sh.fragmentShader)
        .replace('#include <map_fragment>',`{vec4 q=texture2D(tLeaf,vLf);float al=q.g;
          #ifdef LITE
            if(al<.4)discard;
          #else
            al=clamp((al-.40)/max(fwidth(al),.08)+.5,0.,1.);if(al<.05)discard;diffuseColor.a=al;
          #endif
          float h=clamp(q.b+(vR-.5)*.35,0.,1.);vec3 k=mix(mix(uK0,uK1,h),mix(uK2,uK3,h),uAut)*(.22+1.75*q.r)*(.78+.44*vR);float wd=smoothstep(.93,.97,q.b);k=mix(k,vec3(.105,.082,.060)*(.4+q.r),wd);gTr=1.-wd;diffuseColor.rgb*=k*vT.x*(1.-.25*uWet);}`)
        .replace('#include <specularmap_fragment>','float specularStrength=0.;')
        .replace('#include <normal_fragment_begin>','vec3 normal=normalize(vNormal);vec3 geometryNormal=normal;')
        .replace('#include <aomap_fragment>',`
          #if defined(PHONG)&&NUM_DIR_LIGHTS>0
          {float b=pow(max(dot(-normalize(vViewPosition),directionalLights[0].direction),0.),2.5);reflectedLight.directDiffuse+=diffuseColor.rgb*directionalLights[0].color*b*gTr*vT.x*.8;}
          #endif
          reflectedLight.indirectDiffuse*=.35+.65*vT.x;`)};
    if(FAR){const b0=m.onBeforeCompile;m.onBeforeCompile=sh=>{b0(sh);const v=sh.vertexShader;
        sh.vertexShader='attribute vec4 aP,aQ;uniform float uNear;\n'+v.replace('#include <beginnormal_vertex>',`vec3 tc=cameraPosition-aP.xyz;tc.y=0.;float fd=length(tc);tc/=max(fd,.01);vec3 rgt=vec3(tc.z,0.,-tc.x);vec3 objectNormal=normalize(rgt*position.x*.95+tc*.50+vec3(0.,.30+.25*position.y,0.));`)
          .replace('vLf=uv;vT=aT;vR=.5;',`float vw=mod(floor((atan(tc.z,tc.x)+aQ.y)/.7853982+.5),8.);vLf=vec2((vw+.5+position.x*.485)/8.,(aQ.x+.004+position.y*.992)/5.);vT=vec2(.80+.24*position.y,0.);vR=aQ.w;
            transformed=aP.xyz+rgt*position.x*aP.w*aQ.z*.5+vec3(0.,position.y*aP.w,0.);if(fd<uNear*(.94+.10*aQ.w))transformed=vec3(0.,-900.,0.);`)}}
    if(LOW)m.defines={LITE:1};return m}
  const leafDepth=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,alphaMap:WU.tL.value,alphaTest:.42,side:THREE.DoubleSide});
  /* solids with a baked surface wrapped round them: bark, and stone with moss on its shoulders */
  function solidMat(kind){const m=new THREE[LOW?'MeshLambertMaterial':'MeshPhongMaterial']({color:0xffffff});if(!LOW){m.specular.setHex(0x0c0c0c);m.shininess=10}else m.defines={LITE:1};m.customProgramCacheKey=()=>'solid'+kind;
    m.onBeforeCompile=sh=>{['tN','tB','tR','tG','uWet'].forEach(k=>sh.uniforms[k]=WU[k]);
      sh.vertexShader=('varying vec3 vP,vN0;varying vec2 vU0;varying float vR;\n'+sh.vertexShader).replace('#include <begin_vertex>',`#include <begin_vertex>
        vP=position;vN0=normal;vU0=uv;vR=.5;
        #ifdef USE_INSTANCING
          vR=fract(sin(dot(instanceMatrix[3].xz,vec2(12.98,78.23)))*4375.5);vP*=length(instanceMatrix[0].xyz);vN0=normalize(mat3(instanceMatrix)*normal);
        #endif`);
      sh.fragmentShader=('uniform sampler2D tB,tR,tG;uniform float uWet;varying vec3 vP,vN0;varying vec2 vU0;varying float vR;vec3 gN;\n'+GR_TONE+'\n'+sh.fragmentShader)
        .replace('#include <map_fragment>',kind==='bark'?`{vec4 b=texture2D(tB,vU0);diffuseColor.rgb*=ph(b,vec3(.120,.108,.088),vec3(.165,.115,.080))*(.75+.5*vR);gN=vec3(b.r-.5,b.g-.5,0.)*1.6;}`
          :`{vec3 an=pow(abs(vN0),vec3(3.));an/=an.x+an.y+an.z;vec3 q=vP*.42+vR*7.;vec4 r=texture2D(tR,q.zy)*an.x+texture2D(tR,q.xz)*an.y+texture2D(tR,q.xy)*an.z;
            vec3 k=ph(r,vec3(.205,.190,.168),vec3(.225,.180,.135))*(.8+.35*vR);float ms=smoothstep(.50,.72,vN0.y*.62+(r.a-.5)*.7+(r.b-.5)*.3);k=mix(k,vec3(.070,.085,.028)*(.4+1.3*r.b),ms*.85);
            k*=mix(.55,1.,smoothstep(-.7,.1,vP.y));diffuseColor.rgb*=k*(1.-.35*uWet);gN=vec3(r.r-.5,0.,r.g-.5)*2.4;}`)
        .replace('#include <specularmap_fragment>','float specularStrength=.25+uWet;')
        .replace('#include <normal_fragment_maps>',kind==='bark'?'normal=normalize(normal+gN);':'normal=normalize(normal+(viewMatrix*vec4(gN,0.)).xyz);')};
    return m}
  const barkM=solidMat('bark'),stoneM=solidMat('stone');
  const mergeG=L=>{const g=new THREE.BufferGeometry(),A={position:3,normal:3,uv:2},idx=[];let b=0;for(const k in A){const a=[];L.forEach(q=>a.push(...q.attributes[k].array));g.setAttribute(k,new THREE.Float32BufferAttribute(a,A[k]))}
    L.forEach(q=>{const n=q.attributes.position.count,I=q.index?q.index.array:[...Array(n).keys()];for(const i of I)idx.push(i+b);b+=n});g.setIndex(idx);return g};
  function tube(P,rad,seg,vs){const pos=[],nor=[],uv=[],idx=[],T=new THREE.Vector3(),A=new THREE.Vector3(),B=new THREE.Vector3(),U=new THREE.Vector3(.13,0,1).normalize();let L=0;
    P.forEach((p,i)=>{T.copy(P[Math.min(P.length-1,i+1)]).sub(P[Math.max(0,i-1)]).normalize();A.crossVectors(U,T).normalize();B.crossVectors(T,A);if(i)L+=p.distanceTo(P[i-1]);
      for(let k=0;k<=seg;k++){const a=k/seg*6.2832,c=Math.cos(a),s=Math.sin(a),n=[A.x*c+B.x*s,A.y*c+B.y*s,A.z*c+B.z*s];pos.push(p.x+n[0]*rad[i],p.y+n[1]*rad[i],p.z+n[2]*rad[i]);nor.push(...n);uv.push(k/seg*Math.max(1,Math.round(rad[0]*5)),L*(vs||.6));
        if(i&&k<seg){const q=i*(seg+1)+k;idx.push(q,q-seg-1,q-seg,q,q-seg,q+1)}}});
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);return g}
  const V3=(x,y,z)=>new THREE.Vector3(x,y,z);
  /* a card: corner grid a..b along its length, given normal and shade per row */
  function cards(){const p=[],n=[],u=[],t=[],idx=[];return {quad(rows,cell){const o=p.length/3;rows.forEach(([c,w,nn,v,sh,sw])=>{[-1,1].forEach(s=>{p.push(c.x+w.x*s,c.y+w.y*s,c.z+w.z*s);n.push(nn.x,nn.y,nn.z);u.push(cell[0]+cell[2]*(s*.5+.5),cell[1]+cell[3]*v);t.push(sh,sw)})});for(let i=0;i<rows.length-1;i++){const k=o+i*2;idx.push(k,k+1,k+2,k+1,k+3,k+2)}},
    done(){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.setAttribute('aT',new THREE.Float32BufferAttribute(t,2));g.setIndex(idx);return g}}}
  const PRND=s=>()=>(s=(s*16807)%2147483647)/2147483647;
  const cel=(x,y,w,h)=>[x+.004,y+.004,w-.008,h-.008],CELL={a:cel(0,.25,.25,.25),b:cel(.25,.25,.25,.25),bough:[cel(0,.5,.25,.5),cel(.25,.5,.25,.5)],tuft:[cel(.5,.75,.25,.25),cel(.75,.75,.25,.25),cel(.5,.5,.25,.25)],fan:cel(.75,.5,.25,.25),oak:cel(.25,0,.25,.25),tall:cel(.625,.25,.375,.25),bark:cel(.55,.01,.40,.20)};
  /* a bark tube drawn from the leaf picture itself, so a light tree is a single draw */
  const barkOn=g=>{const u=g.attributes.uv,n=u.count,t=new Float32Array(n*2);for(let i=0;i<n;i++){u.setXY(i,CELL.bark[0]+CELL.bark[2]*Math.abs((u.getX(i)*.5)%1),CELL.bark[1]+CELL.bark[3]*Math.abs((u.getY(i)*.15)%1));t[i*2]=1.1}g.setAttribute('aT',new THREE.BufferAttribute(t,2));return g};
  const joinG=(a,b)=>{const g=mergeG([a,b]),A=a.attributes.aT.array,B=b.attributes.aT.array,t=new Float32Array(A.length+B.length);t.set(A);t.set(B,A.length);g.setAttribute('aT',new THREE.BufferAttribute(t,2));return g};
  /* the spruce that grows in the open: whorls of hanging boughs down to the grass, no two the same length */
  function spruceGeo(lv,per,seg,rows,dbl,k,sd){const r=PRND(sd||31),K=cards(),H=12;for(let l=0;l<lv;l++){const t=l/(lv-1),n=Math.max(3,Math.round(per*(1-t*.35)));
      for(let i=0;i<n;i++){if(r()<.07&&t<.8)continue;const a=(i+r()*.8)/n*6.2832+l*2.4,y=.75+t*(H-1.75)+(r()-.5)*.45,L=(3.05*Math.pow(1-t,.86)+.42)*(.66+.46*r()),c=Math.cos(a),s=Math.sin(a),rise=.10+.55*t+(r()-.5)*.2,sag=.34*(1-t*.75)/Math.max(.6,L),wd=L*.27*k;
        for(let z=0;z<(dbl?2:1);z++){const ro=(z?1.0:-.35)+(r()-.5)*.7,W=V3(-s*wd*Math.cos(ro),wd*Math.sin(ro),c*wd*Math.cos(ro)),R=[];
          for(let q=0;q<=rows;q++){const v=q/rows,d=L*v;R.push([V3(c*d,y+d*rise-sag*d*d,s*d),W,V3(c*(.45+.5*v),.50,s*(.45+.5*v)).normalize(),v,(.34+.66*Math.pow(v,.8))*(.74+.26*t),(.2+v)*(.3+t)])}K.quad(R,CELL.bough[(i+l+z)%2])}}}
    for(let i=0;i<3;i++){const a=i*2.09,w=.30;K.quad([0,1].map(v=>[V3(0,H-1.3+v*1.5,0),V3(Math.cos(a)*w,0,Math.sin(a)*w),V3(0,1,0),v,.95,1]),CELL.bough[i%2])}
    return {leaf:K.done(),wood:tube([V3(0,-.4,0),V3(.02,.25,0),V3(.03,.9,0),V3(-.02,4,.03),V3(0,H-.7,0)],[.40,.27,.21,.14,.02],seg,.5)}}
  /* the trees of the scan: trunk line, branches and where every tuft sits come from the file */
  function scanTree(q,light){const K=cards(),TR=q.tr,ax=y=>{let i=0;while(i<TR.length-2&&TR[i+1][1]<y)i++;const A=TR[i],B=TR[i+1],t=Math.max(0,Math.min(1,(y-A[1])/(B[1]-A[1])));return [LRP(A[0],B[0],t),LRP(A[2],B[2],t)]},r=PRND(19),top=TR[TR.length-1][1]*1.05,lo=q.cd.reduce((m,c)=>Math.min(m,c[1]),99);
    q.cd.forEach(([x,y,z,e],i)=>{if(light&&i%2)return;const [tx,tz]=ax(y),ox=x-tx,oz=z-tz,od=Math.hypot(ox,oz)||.1,v=V3(ox/od,.55+.6*r()+Math.max(0,1.2-od)*.8,oz/od).normalize(),h=(e*.95+.34)*(light?1.42:1)*(.85+.3*r()),c=V3(x,y,z),u0=V3(-oz/od,0,ox/od),n0=u0.clone().cross(v),
        nn=V3(ox/od*.75,.55+(y-lo)/(top-lo)*.3,oz/od*.75).normalize(),sh=(.42+.58*Math.min(1,od/1.9))*(.72+.28*(y-lo)/(top-lo));
      for(let k=0;k<(light?1:3);k++){const a=k*1.047+r()*.6,w=u0.clone().multiplyScalar(Math.cos(a)).addScaledVector(n0,Math.sin(a)).multiplyScalar(h);K.quad([0,1].map(t=>[c.clone().addScaledVector(v,h*(t*2-.85)),w,nn,t,sh*(.62+.38*t),.5+t*.6]),CELL.tuft[(i+k)%3])}});
    const T0=tube(TR.map(p=>V3(p[0],p[1]-(p[1]<.01?.3:0),p[2])),TR.map(p=>p[3]),light?5:9,.5);if(light)return {leaf:K.done(),wood:T0};
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(q.p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(q.u,2));g.setIndex(q.i);g.computeVertexNormals();return {leaf:K.done(),wood:mergeG([T0,g])}}
  function readTrees(buf){if(!buf)return [];const a=new Int16Array(buf);let o=1;const out=[];for(let t=0;t<a[0];t++){const nv=a[o],ni=a[o+1],nt=a[o+2],nc=a[o+3];o+=4;const f=n=>{const r=Array.from(a.subarray(o,o+n),v=>v/1000);o+=n;return r},grp=(L,n)=>{const r=[];for(let i=0;i<L.length;i+=n)r.push(L.slice(i,i+n));return r};
      const p=f(nv*3),u=f(nv*2),i=Array.from(a.subarray(o,o+ni));o+=ni;out.push({p,u,i,tr:grp(f(nt*4),4),cd:grp(f(nc*4),4)})}return out}
  function bushGeo(){const r=PRND(5),K=cards();for(let i=0;i<20;i++){const a=i*2.4,q=.15+.55*Math.sqrt(r()),p=V3(Math.cos(a)*q,.12+r()*.62*(1-q*.6),Math.sin(a)*q),n=V3(p.x,.75,p.z).normalize(),u=V3(-Math.sin(a+r()),(r()-.5)*.5,Math.cos(a+r())).normalize(),v=V3(p.x*.7,1,p.z*.7).normalize(),h=.42+.2*r();K.quad([0,1].map(t=>[p.clone().addScaledVector(v,(t*2-1)*h),u.clone().multiplyScalar(h),n,t,.38+.6*t*(.5+p.y),.5*t]),i%2?CELL.a:CELL.b)}return K.done()}
  function tuftGeo(){const K=cards();for(let i=0;i<3;i++){const a=i*1.047,c=Math.cos(a)*.42,s=Math.sin(a)*.42;K.quad([0,.5,1].map(t=>[V3(-s*.2*t,t,c*.2*t),V3(c,0,s),V3(0,1,0),t,.35+.65*t,t*1.6]),CELL.tall)}return K.done()}
  /* smooth a shape but keep its real creases: normals are averaged only across faces within deg */
  function crease(g,deg){g=g.index?g.toNonIndexed():g;const p=g.attributes.position.array,cnt=p.length/9,fn=[],map=new Map(),
      K=i=>Math.round(p[i]*500)+'_'+Math.round(p[i+1]*500)+'_'+Math.round(p[i+2]*500),a=new THREE.Vector3(),b=new THREE.Vector3(),c=new THREE.Vector3();
    for(let f=0;f<cnt;f++){a.fromArray(p,f*9);b.fromArray(p,f*9+3);c.fromArray(p,f*9+6);const n=c.clone().sub(b).cross(a.clone().sub(b)).normalize();fn.push(n);
      for(let k=0;k<3;k++){const kk=K(f*9+k*3);let L=map.get(kk);if(!L)map.set(kk,L=[]);L.push(f)}}
    const N=new Float32Array(p.length),ct=Math.cos(deg*Math.PI/180),sv=new THREE.Vector3();
    for(let f=0;f<cnt;f++)for(let k=0;k<3;k++){sv.set(0,0,0);if(Math.abs(fn[f].x)>.975){N[f*9+k*3]=fn[f].x;N[f*9+k*3+1]=fn[f].y;N[f*9+k*3+2]=fn[f].z;continue}const L=map.get(K(f*9+k*3));for(let q=0;q<L.length;q++){const m=fn[L[q]];if(m.dot(fn[f])>=ct&&Math.abs(m.x)<=.975)sv.add(m)}
      if(sv.lengthSq()<1e-8)sv.copy(fn[f]);sv.normalize();N[f*9+k*3]=sv.x;N[f*9+k*3+1]=sv.y;N[f*9+k*3+2]=sv.z}
    g.setAttribute('normal',new THREE.BufferAttribute(N,3));return g}
  function stoneGeo(sd){const r=PRND(sd),g=new THREE.IcosahedronGeometry(1,LOW?2:4),a=g.attributes.position,v=new THREE.Vector3(),PL=[];for(let i=0;i<9;i++)PL.push([V3(r()*2-1,r()*1.6-.6,r()*2-1).normalize(),.66+r()*.2]);
    for(let i=0;i<a.count;i++){v.fromBufferAttribute(a,i).normalize();const n=(noise2(v.x*1.6+sd,v.y*1.6+v.z*1.3)-.5)*.34+(noise2(v.x*5+v.z*4,v.y*5+sd)-.5)*.10;v.multiplyScalar(1.02+n);PL.forEach(([p,d])=>{const q=v.dot(p)-d;if(q>0)v.addScaledVector(p,-q*.88)});a.setXYZ(i,v.x,v.y,v.z)}
    return crease(g,38)}
  /* give a scatter a reach and only what is ahead and within it is drawn */
  const ROAM=[];function scatter(geo,mat,L,put,opt){const im=new THREE.InstancedMesh(geo,mat,L.length),o=new THREE.Object3D();L.forEach((q,i)=>{put(o,q,i);o.updateMatrix();im.setMatrixAt(i,o.matrix)});im.frustumCulled=false;const rc=opt&&opt.reach;if(opt)delete opt.reach;Object.assign(im,opt||{});S.add(im);if(rc)ROAM.push({im,rc,mx:im.instanceMatrix.array.slice(),n:L.length});return im}
  {let rf=0;lookHooks.push({frame:(all,dt,f)=>{if(!all&&rf++%8!==4)return;const cx=C.position.x,cz=C.position.z;ROAM.forEach(q=>{const A=q.im.instanceMatrix.array,rc=q.rc*(lookCfg.grass>.2||LOW?1:.6);let c=0;for(let i=0;i<q.n;i++){const o=i*16,dx=q.mx[o+12]-cx,dz=q.mx[o+14]-cz,d=dx*dx+dz*dz;if(d>rc*rc||d>900&&dx*f.x+dz*f.z<-4)continue;for(let k=0;k<16;k++)A[c*16+k]=q.mx[o+k];c++}q.im.count=c;q.im.visible=c>0;q.im.instanceMatrix.needsUpdate=true})}})}
  {/* boulders on the flanks, half sunk */
   [0,1,2].forEach(v=>scatter(stoneGeo(11+v*17),stoneM,rockPts.filter((_,i)=>i%3===v),(o,[x,h,z,s,ry])=>{o.position.set(x,h+s*.12,z);o.scale.set(s*1.12,s*.82,s);o.rotation.set(ry*.05,ry,Math.sin(ry)*.16)},{castShadow:!LOW,receiveShadow:true,reach:190}))}
  /* street lamps: tapered pole on a bolted plate, a swept arm out over the lane, a flat LED head. They come
     on when the light goes, and put a pool on the road. Four draw calls for all of them. */
  let lampLit=()=>{};
  (function(){const near=(u,sd)=>JOURNEY.some(J=>J.side===sd&&u>J.u-.06&&u<J.u+.01),LS=u=>near(u,1)?-1:1;
    /* a lamp never stands between the driver and a chapter: it crosses the road, or it isn't there */
    const US=[];for(let i=0;i<N;i+=15)if(!near(i/N,LS(i/N)))US.push(i/N);const box=(w,h,d,x,y,z)=>new THREE.BoxGeometry(w,h,d).translate(x,y,z);
    const arm=[];for(let i=0;i<=8;i++){const t=i/8,a=t*1.35;arm.push(V3(-1.9*Math.sin(a)/Math.sin(1.35)*(.35+.65*t),5.55+.72*(1-Math.cos(a))/(1-Math.cos(1.35))*(1.6-.6*t),0))}
    const post=mergeG([tube([V3(0,-.4,0),V3(0,.05,0),V3(0,1.1,0),V3(0,1.14,0),V3(0,5.6,0)],[.11,.11,.105,.075,.05],10),tube(arm,arm.map((_,i)=>.045-.0015*i),8),box(.34,.05,.34,0,.03,0),box(.62,.075,.24,-2.05,6.27,0),box(.40,.05,.19,-2.0,6.325,0),box(.13,.26,.03,0,.72,.105)]);
    const lens=box(.5,.02,.18,-2.08,6.225,0),PM=steelM,LM=new THREE.MeshBasicMaterial({color:0xffffff});
    const put=(o,u)=>{const {p,n}=at(u),k=LS(u);o.position.set(p.x+n.x*4.6*k,p.y,p.z+n.z*4.6*k);o.rotation.set(0,Math.atan2(-n.z*k,n.x*k),0);o.scale.set(1,1,1)};
    const LP=scatter(post,PM,US,put,{castShadow:!LOW});if(LP)LP.name='lamp';const LI=scatter(lens,LM,US,put);let lit=-2,dark=0;const ON=new THREE.Color(2.2,2,1.6),OFF=LC(0x70757c);
    /* the ones you have passed stay lit, as they always did; after dark they all are */
    lampLit=u=>{const n=dark?US.length:US.filter(q=>q<=u).length;if(n===lit)return;lit=n;US.forEach((_,i)=>LI.setColorAt(i,i<n?ON:OFF));LI.instanceColor.needsUpdate=true};lampLit(0);
    const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),g=x.createRadialGradient(64,64,0,64,64,64);[[0,1],[.25,.62],[.55,.2],[1,0]].forEach(([a,b])=>g.addColorStop(a,'rgba(255,214,150,'+b+')'));x.fillStyle=g;x.fillRect(0,0,128,128);
    const PL=new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:false,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending,polygonOffset:true,polygonOffsetFactor:-10,polygonOffsetUnits:-4000});
    const pool=scatter(new THREE.PlaneGeometry(11,14).rotateX(-Math.PI/2),PL,US,(o,u)=>{const {p,n}=at(u);const k=LS(u);put(o,u);o.position.set(p.x+n.x*2.2*k,p.y+.146,p.z+n.z*2.2*k);const sl=(hAt(u+.002)-hAt(u-.002))/(.004*curve.getLength());o.rotateX(Math.atan(sl)*k)});pool.visible=false;pool.renderOrder=.5;
    LAMPL=k=>{dark=k>.35;lampLit(progU);PL.opacity=k*.85;pool.visible=k>.03}})();
  /* ---------- water ---------- */
  const pondPts=[];{const K=34;for(let k=0;k<K;k++){const a=k/K*Math.PI*2,rr=edgeR(a);pondPts.push({a,rr,x:POND.x+Math.cos(a)*rr,z:POND.z+Math.sin(a)*rr})}}
  /* Water: depth decides what you see through, the angle decides what you see on it. Near the pond on the
     top tier the reflection is a real mirrored render; otherwise it is the sky itself. */
  const waterM=(function(){const u=Object.assign({},SKYU,{uCol:{value:new THREE.Color(0x1d3a3c)},tW:WU.tW,tRef:{value:null},uRefOn:{value:0},uRefM:{value:new THREE.Matrix4()}},THREE.UniformsUtils.clone(THREE.UniformsLib.fog));
    const m=new THREE.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,fog:true,
      vertexShader:'attribute float aD;uniform mat4 uRefM;varying float vD;varying vec3 vP;varying vec4 vRf;\n#include <fog_pars_vertex>\nvoid main(){vD=aD;vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;vRf=uRefM*w;vec4 mvPosition=viewMatrix*w;gl_Position=projectionMatrix*mvPosition;\n#include <fog_vertex>\n}',
      fragmentShader:SKY_PARS+`uniform vec3 uCol;uniform sampler2D tW,tRef;uniform float uRefOn;varying float vD;varying vec3 vP;varying vec4 vRf;
        #include <fog_pars_fragment>
        void main(){vec2 w=vP.xz;vec3 a=texture2D(tW,w*.085+vec2(uT*.010,uT*.006)).rgb,b=texture2D(tW,vec2(-w.y,w.x)*.21+vec2(uT*.017,-uT*.012)).rgb,c=texture2D(tW,w*.021-uT*.004).rgb;
          float calm=.55+.75*c.b;vec2 s=((a.rg-.5)*.42+(b.rg-.5)*.16*exp(-distance(cameraPosition,vP)*.03))*calm;vec3 v=normalize(cameraPosition-vP),n=normalize(vec3(s.x*.30,1.,s.y*.30));
          float f=.02+.98*pow(1.-max(dot(n,v),0.),5.);vec3 r=reflect(-v,n);r.y=abs(r.y)+.01;r=normalize(r);vec3 sk=skyAll(r);
          if(uRefOn>.5){vec2 q=vRf.xy/vRf.w+s*vec2(.06,.11);sk=texture2D(tRef,clamp(q,.002,.998)).rgb;}
          float lum=dot(bottomColor,vec3(.333));vec3 bed=vec3(.40,.37,.25)*lum,deep=uCol*(.35+lum*.75);vec3 col=mix(bed*mix(vec3(1.),vec3(.62,.80,.70),smoothstep(0.,.18,vD)),deep,smoothstep(.02,.42,vD));
          col=mix(col,sk,clamp(f*1.05+.05,0.,1.));float g=max(dot(normalize(reflect(-v,normalize(vec3(s.x*.75,1.,s.y*.75)))),sunDir),0.);col+=sunCol*(pow(g,900.)*1.6+pow(g,90.)*.14)*uSunA;
          float ed=smoothstep(.0,.035,vD+(a.b-.5)*.02);col=mix(col,vec3(.86,.88,.86)*lum,(1.-smoothstep(.012,.04,vD+(b.b-.5)*.035))*.30);
          gl_FragColor=vec4(col,ed*mix(.45,.96,clamp(smoothstep(.0,.30,vD)+f,0.,1.)));
          #include <fog_fragment>
        }`});m.color=u.uCol.value;return m})();
  const water=(function(){const pos=[],aD=[],idx=[],K=pondPts.length,RN=6;for(let q=0;q<=RN;q++){const t=1-Math.pow(q/RN,1.4);pondPts.forEach(p=>{pos.push(Math.cos(p.a)*p.rr*1.04*t,0,Math.sin(p.a)*p.rr*1.04*t);aD.push(1-t)})}
    for(let q=0;q<RN;q++)for(let k=0;k<K;k++){const a=q*K+k,b=q*K+(k+1)%K;idx.push(a,a+K,b,b,a+K,b+K)}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('aD',new THREE.Float32BufferAttribute(aD,1));g.setIndex(idx);waterM.side=THREE.DoubleSide;
    const m=new THREE.Mesh(g,waterM);m.position.set(POND.x,WATER_Y,POND.z);S.add(m);
    if(!LOW){const rt=new THREE.WebGLRenderTarget(768,384,{minFilter:THREE.LinearFilter}),vc=new THREE.PerspectiveCamera(),fr=new THREE.Frustum(),pm=new THREE.Matrix4(),ball=new THREE.Sphere(m.position,POND.r*1.2),pl=new THREE.Plane(),q4=new THREE.Vector4(),cp=new THREE.Vector4(),dir=new THREE.Vector3(),up=new THREE.Vector3();rt.texture.encoding=THREE.sRGBEncoding;waterM.uniforms.tRef.value=rt.texture;
      lookHooks.push({frame:()=>{let on=0;if(lookCfg.refl&&C.position.y>WATER_Y+.2&&C.position.distanceTo(m.position)<85){C.updateMatrixWorld();pm.multiplyMatrices(C.projectionMatrix,C.matrixWorldInverse.copy(C.matrixWorld).invert());fr.setFromProjectionMatrix(pm);on=fr.intersectsSphere(ball)?1:0}
        waterM.uniforms.uRefOn.value=on;if(!on)return;
        C.getWorldDirection(dir);up.set(0,1,0).applyQuaternion(C.quaternion);vc.position.set(C.position.x,2*WATER_Y-C.position.y,C.position.z);vc.up.set(-up.x,up.y,-up.z);dir.y*=-1;vc.lookAt(vc.position.x+dir.x,vc.position.y+dir.y,vc.position.z+dir.z);vc.projectionMatrix.copy(C.projectionMatrix);vc.updateMatrixWorld();vc.matrixWorldInverse.copy(vc.matrixWorld).invert();
        waterM.uniforms.uRefM.value.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1).multiply(vc.projectionMatrix).multiply(vc.matrixWorldInverse);
        /* cut away what is under the water, so only what stands above it is mirrored */
        pl.set(dir.set(0,1,0),-WATER_Y+.03).applyMatrix4(vc.matrixWorldInverse);cp.set(pl.normal.x,pl.normal.y,pl.normal.z,pl.constant);const e=vc.projectionMatrix.elements;q4.set((Math.sign(cp.x)+e[8])/e[0],(Math.sign(cp.y)+e[9])/e[5],-1,(1+e[10])/e[14]);cp.multiplyScalar(2/cp.dot(q4));e[2]=cp.x;e[6]=cp.y;e[10]=cp.z+1;e[14]=cp.w;
        const g0=SCN.grass&&SCN.grass.visible;m.visible=false;if(SCN.grass)SCN.grass.visible=false;const o=R.getRenderTarget();R.setRenderTarget(rt);R.clear();R.render(S,vc);R.setRenderTarget(o);m.visible=true;if(SCN.grass)SCN.grass.visible=g0}})}
    return m})();
  const ripple=new THREE.Mesh(new THREE.RingGeometry(.9,1.1,28),new THREE.MeshBasicMaterial({color:0xdfe9ef,transparent:true,opacity:0,depthWrite:false}));ripple.rotation.x=-Math.PI/2;S.add(ripple);
  /* ---------- pond dressing: instanced boulders, reeds and lilies ---------- */
  (function(){
    const rocks=[],reeds=[],lilies=[];let seed=17;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
    pondPts.forEach((p,i)=>{if(i%2===0){const s=.4+rnd()*.8;rocks.push([p.x+Math.cos(p.a)*1.25,p.z+Math.sin(p.a)*1.25,s,rnd()*6.3])}
      for(let k=0;k<3;k++){const rx=p.x+(rnd()-.5)*2.2,rz=p.z+(rnd()-.5)*2.2;reeds.push([rx,rz,.8+rnd()*1.05,rnd()*6.3])}});
    for(let i=0;i<7;i++){const a=rnd()*6.3,rr=(.25+rnd()*.5)*POND.r;lilies.push([POND.x+Math.cos(a)*rr,POND.z+Math.sin(a)*rr,.26+rnd()*.22])}
    const o=new THREE.Object3D();
    scatter(stoneGeo(41),stoneM,rocks,(o,[x,z,s,ry])=>{o.position.set(x,HF.h(x,z)+s*.12,z);o.scale.set(s*1.1,s*.72,s);o.rotation.set(ry*.05,ry,ry*.03)},{castShadow:!LOW,receiveShadow:true});
    scatter(tuftGeo(),leafMat('grass'),reeds,(o,[x,z,h,ry])=>{o.position.set(x,HF.h(x,z)-.05,z);const k=.45+.55*Math.abs(Math.sin(ry*5.3));o.scale.set(h*.9*(.6+.4*k),h*1.25*k,h*.9*(.6+.4*k));o.rotation.set(0,ry,0)});
    const lilyIM=new THREE.InstancedMesh(new THREE.CircleGeometry(1,10),M(0x33472a,{side:THREE.DoubleSide}),lilies.length);
    lilies.forEach(([x,z,s],i)=>{o.position.set(x,WATER_Y+.03,z);o.scale.set(s,s,s);o.rotation.set(-Math.PI/2,0,i);o.updateMatrix();lilyIM.setMatrixAt(i,o.matrix)});S.add(lilyIM)})();
  /* ---------- grass ----------
     Real blades, bent by the wind, in a patch that travels with the camera: the clumps never move, the
     patch just wraps round, so what you drive past stays where it was. Heights come from the same grid as
     the ground. A fine patch by the car, a coarser one past it, and bare texture beyond. */
  (function(){if(LOW||!R.capabilities.isWebGL2)return;
    const {nx,nz,data,OFF,W}=HF,H=new Float32Array(nx*nz*4),V=VZ.volc;
    for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){const k=i*nz+j,x=-WS+i*ES,z=WS-j*ES,h=data[i][j]-OFF;let d=1-SM((HF.slope(x,z)-.45)/.4);
      const pd=Math.hypot(x-POND.x,z-POND.z),pr=pondR(x,z);if(pd<pr*1.22)d*=SM((pd-pr*1.02)/(pr*.2));if(Math.hypot(x-V.x,z-V.z)<V.R*1.05)d=0;
      for(const q of ['stunt','ufo','monu']){const Z=VZ[q];d*=SM((Math.hypot(x-Z.x,z-Z.z)-Z.r+4)/7)}
      {const q=Math.hypot(x-PG.x,z-PG.z);d*=SM((q-15)/7)}
      d*=1-SM((h-26)/12);H[k*4]=h-.02;H[k*4+1]=d;H[k*4+2]=W[k*4+2]}
    const tH=new THREE.DataTexture(H,nz,nx,THREE.RGBAFormat,THREE.FloatType);tH.magFilter=tH.minFilter=THREE.NearestFilter;tH.needsUpdate=true;WU.tH.value=tH;
    /* cut back round platforms, racks and board feet */
    const cut=PADS.filter(q=>q.g).map(q=>new THREE.Vector3(q.x,q.z,q.g*.82));while(cut.length<16)cut.push(new THREE.Vector3(9999,9999,1));
    const grp=new THREE.Group(),sets=[];
    /* a clump: photo-real cards crossed at the root (scripts/world/plants/grass.js), one of four pictures each */
    function patch(n,L,ahead,planes,wide,tall){const g=new THREE.InstancedBufferGeometry(),pos=[],aB=[],idx=[];let sd=11;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647;
      for(let b=0;b<planes;b++){const a=b/planes*3.1416+.3,o=pos.length/3;[0,1].forEach(t=>[-1,1].forEach(s=>{pos.push(s,t,b);aB.push(Math.cos(a),Math.sin(a),b*2.4,0)}));idx.push(o,o+1,o+2,o+1,o+3,o+2)}
      const off=new Float32Array(n*4);for(let i=0;i<n;i++){off[i*4]=rnd();off[i*4+1]=rnd();off[i*4+2]=rnd()*6.283;off[i*4+3]=rnd()}
      g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(new Array(pos.length).fill(0).map((_,i)=>i%3===1?1:0),3));g.setAttribute('aB',new THREE.Float32BufferAttribute(aB,4));g.setAttribute('aOff',new THREE.InstancedBufferAttribute(off,4));g.setIndex(idx);g.instanceCount=n;
      const u={uGC:{value:new THREE.Vector2()},uGL:{value:L},uTall:{value:tall},uWide:{value:wide},uCut:{value:cut}};
      const m=new THREE.MeshPhongMaterial({color:0xffffff,specular:0x0b0d08,shininess:14,side:THREE.DoubleSide});m.alphaToCoverage=true;m.customProgramCacheKey=()=>'blade';
      m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,u);['tN','tH','tC','tT','uT','uSun','uDay','uWet'].forEach(q=>sh.uniforms[q]=WU[q]);
        sh.vertexShader=(`attribute vec4 aB,aOff;uniform vec2 uGC;uniform float uGL,uTall,uWide,uT;uniform vec3 uCut[16];uniform highp sampler2D tH;uniform sampler2D tC;varying vec3 vCol,vDry,vWP;varying vec4 vTip;varying vec2 vU;\n`+GR_TONE+`
          float gH(vec2 w,out vec2 ds){vec2 f=vec2(w.x+WSF,WSF-w.y)/ESF;f=clamp(f,vec2(0.),vec2(NXF-2.001));ivec2 i=ivec2(f);vec2 t=f-vec2(i);
            vec4 a=texelFetch(tH,ivec2(i.y,i.x),0),b=texelFetch(tH,ivec2(i.y,i.x+1),0),c=texelFetch(tH,ivec2(i.y+1,i.x),0),d=texelFetch(tH,ivec2(i.y+1,i.x+1),0);
            ds=mix(mix(a.yz,b.yz,t.x),mix(c.yz,d.yz,t.x),t.y);return t.x+t.y<1.?a.x+(b.x-a.x)*t.x+(c.x-a.x)*t.y:d.x+(c.x-d.x)*(1.-t.x)+(b.x-d.x)*(1.-t.y);}
          vec3 gP;\n`+sh.vertexShader)
          .replace('#include <beginnormal_vertex>',`vec2 rt=mod(aOff.xy*uGL-uGC+.5*uGL,uGL)-.5*uGL;float dC=length(rt);rt+=uGC;
            float cr=cos(aOff.z),sr=sin(aOff.z);vec2 ds,sid=mat2(cr,sr,-sr,cr)*aB.xy;vec3 nn=texture2D(tN,rt*.071+.11).rgb,n2=texture2D(tN,rt*.0215+.63).rgb;
            float road=1.-texture2D(tC,rt/(2.*WSF)+.5).b,dry=dryAt(rt);gH(rt,ds);
            /* it grows in stands with thin ground between, tallest along the verge where nobody mows or walks */
            float verge=smoothstep(.0,.05,road)*(1.-smoothstep(.10,.42,road+(nn.b-.5)*.35)),stand=smoothstep(.30,.62,n2.r*.6+nn.r*.45);
            float ok=ds.x*(1.-smoothstep(.12,.46,road+(nn.b-.5)*.42))*(1.-smoothstep(.3,.6,ds.y));
            for(int q=0;q<16;q++)ok*=smoothstep(uCut[q].z*.8,uCut[q].z,distance(rt,uCut[q].xy));
            float edge=1.-smoothstep(.34*uGL,.5*uGL,dC),len=(.42+.75*stand+.55*verge)*(.7+.6*aOff.w)*step(.12,ok)*(.4+.6*ok)*edge;len*=step(aOff.w*.72,stand+verge*.8+.12);
            float t=position.y,wd=uWide*(.62+.38*len)*(.8+.45*fract(aOff.w*7.3));vec2 gp=rt+sid*position.x*wd;vec2 dm;float gy=gH(gp,dm);
            float gust=texture2D(tN,rt*.011-vec2(uT*.028,uT*.015)).r,wv=(gust-.40)*.9+.05*sin(uT*2.7+aOff.w*6.28+rt.x*.7);
            len*=smoothstep(.9,2.4,distance(vec3(gp.x,gy+.4,gp.y),cameraPosition));float h=uTall*len,vis=step(.10,len);gP=vec3(gp.x,gy-.03,gp.y)+vec3(.80*wv*t*h,t*h,.53*wv*t*h);gP=mix(vec3(rt.x,gy-3.,rt.y),gP,vis);
            float pick=floor(clamp(dry*2.2+(aOff.w-.5)*1.3+verge*.5,0.,1.999));pick=pick>.5?(fract(aOff.w*13.7)>.45?1.:3.):(fract(aOff.w*13.7)>.25?0.:2.);
            float fl=fract(aOff.w*31.+aB.z*.37)>.5?1.:-1.;vU=vec2((mod(pick,2.)+.5+position.x*fl*.49)*.5,(1.-floor(pick*.5)+t*.985+.004)*.5);
            vec3 objectNormal=normalize(vec3(sid.x*position.x*.45,1.,sid.y*position.x*.45));
            float tn=clamp(.5+(aOff.w-.5)*.7,0.,1.);vCol=grassTone(rt,tn-.22);vDry=grassTone(rt,tn+.40);vTip=vec4(t,aOff.w,edge,smoothstep(6.,40.,distance(gP,cameraPosition)));vWP=gP;`)
          .replace('#include <begin_vertex>','vec3 transformed=gP;').replace(/WSF/g,WS.toFixed(1)).replace(/ESF/g,ES.toFixed(1)).replace(/NXF/g,nx.toFixed(1));
        sh.fragmentShader=('varying vec3 vCol,vDry,vWP;varying vec4 vTip;varying vec2 vU;uniform sampler2D tT;uniform vec3 uSun;uniform float uDay,uWet;\n'+sh.fragmentShader)
          .replace('#include <map_fragment>',`vec4 q=texture2D(tT,vU);float al=clamp((q.g-(.38+.20*vTip.w))/max(fwidth(q.g),.12)+.5,0.,1.)*smoothstep(-.02,.16,vTip.x);if(al<.10)discard;diffuseColor.a=al;
            diffuseColor.rgb*=mix(vCol,vDry,q.b)*mix((.50+1.5*q.r)*(.74+.40*vTip.x),1.12,vTip.w*.55)*(1.-.3*uWet);`)
          .replace('#include <specularmap_fragment>','float specularStrength=0.;')
          .replace('#include <normal_fragment_begin>','vec3 normal=normalize(vNormal);vec3 geometryNormal=normal;')
          .replace('#include <aomap_fragment>',`#if NUM_DIR_LIGHTS>0
            {vec3 v=normalize(vViewPosition);float b=pow(max(dot(-v,directionalLights[0].direction),0.),3.);reflectedLight.directDiffuse+=diffuseColor.rgb*directionalLights[0].color*b*vTip.x*.7;}
            #endif
            reflectedLight.indirectDiffuse*=.55+.45*vTip.x;`)};
      const o=new THREE.Mesh(g,m);o.frustumCulled=false;o.receiveShadow=true;grp.add(o);sets.push({g,n,u,ahead,m})}
    patch(8200,40,13,3,.50,.80);
    patch(19000,124,48,2,.80,.95);
    S.add(grp);SCN.grass=grp;
    lookHooks.push({tier:c=>{grp.children.forEach(o=>o.visible=c.grass>0);sets.forEach(q=>q.g.instanceCount=Math.round(q.n*c.grass))},frame:(all,dt,f)=>sets.forEach(q=>{q.u.uGC.value.set(C.position.x+f.x*q.ahead,C.position.z+f.z*q.ahead);q.m.color.copy(terrainM.color)})})})();
  /* ---------- labels ---------- */
  const SIGN_SS=LOW?1:2;
  function signCtx(w,h){const c=document.createElement('canvas');c.width=w*SIGN_SS;c.height=h*SIGN_SS;const x=c.getContext('2d');x.scale(SIGN_SS,SIGN_SS);x.textBaseline='middle';return[c,x]}
  function signTex(c){const t=new THREE.CanvasTexture(c);t.anisotropy=16;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.encoding=THREE.sRGBEncoding;return t}
  /* print is lit by nothing and toned by nothing: white stays white, photos stay photos */
  const printM=(map,o)=>new THREE.MeshBasicMaterial(Object.assign({map,toneMapped:false},o||{}));
  const track=(x,em)=>{if('letterSpacing' in x)x.letterSpacing=em+'px'};
  function label(txt,sub,w=1024,h=256,dark=false){const [c,x]=signCtx(w,h);x.fillStyle=dark?'#ffffff':'#0f1013';x.fillRect(0,0,w,h);
    x.fillStyle=dark?'#0f1013':'#ffffff';x.textAlign='center';const fs=sub?h*.42:h*.54;track(x,-fs*.045);x.font=FONT(700,fs);x.fillText(txt,w/2,sub?h*.38:h*.53,w*.92);
    if(sub){track(x,-.5);x.font=FONT(500,h*.155);x.fillStyle=dark?'#5e6169':'#b9bdc6';x.fillText(sub,w/2,h*.76,w*.92)}track(x,0);return signTex(c)}
  function signPost(x,z,y,txt,sub,dark,ry){const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=ry;S.add(g);const post=new THREE.Mesh(new THREE.CylinderGeometry(.07,.07,3.2,8),steelM);post.position.y=1.6;g.add(post);const b=new THREE.Mesh(new THREE.BoxGeometry(6.4,1.8,.2),dark?paper:ink);b.position.y=3.8;g.add(b);const pl=new THREE.Mesh(new THREE.PlaneGeometry(6.2,1.6),printM(label(txt,sub,1024,264,dark)));pl.position.set(0,3.8,.12);g.add(pl);const p2=pl.clone();p2.rotation.y=Math.PI;p2.position.z=-.12;g.add(p2);staticBox(x,y+1.6,z,.15,1.6,.15);return g}
  signPost(POND.x+POND.r+2,POND.z,0,'The pond','Drive in, you can swim',false,-Math.PI/2);
  signPost(PG.x,PG.z+15,0,'Playground','Ramps, crates, cones',false,0);
  signPost(RAMPYARD.x,RAMPYARD.z+13,BR_H,'Ramp yard','Launch off all three',false,0);
  signPost(BR_START.x-BR_OUT.x*4,BR_START.z-BR_OUT.z*4,BR_H,'Ramp yard','This way, off the main road',false,Math.atan2(BR_OUT.x,BR_OUT.z));
  signPost(PEAK.x-BR_OUT.x*7,PEAK.z-BR_OUT.z*7,PEAK_H,'The summit','Stop for the view',false,Math.atan2(BR_OUT.x,BR_OUT.z));
  const TL=new THREE.TextureLoader();
  /* Billboard textures are the single biggest thing the GPU has to carry in this scene: the
     page's photos are up to 1600px wide, and a full-size copy of each one costs megabytes of
     VRAM and texture bandwidth per frame for a picture that is never more than a few hundred
     pixels on screen. So the game keeps its own small power-of-two copy of every photo,
     decoded once and shared by every board that uses it. The plane's own aspect ratio undoes
     the stretch, so squaring the image off costs nothing visually. */
  const TEXC=new Map();
  function gameTex(src,ar){
    if(TEXC.has(src))return TEXC.get(src);
    const W=LOW?(ar>1.2?512:256):(ar>1.2?1024:512),H=LOW?(ar>1.2?256:512):(ar>1.2?512:1024);
    const c=document.createElement('canvas');c.width=W;c.height=H;
    const cx=c.getContext('2d');cx.fillStyle='#e7e9ec';cx.fillRect(0,0,W,H);
    const t=new THREE.CanvasTexture(c);
    t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;
    t.wrapS=t.wrapT=THREE.ClampToEdgeWrapping;t.anisotropy=8;
    if('colorSpace' in t&&THREE.SRGBColorSpace)t.colorSpace=THREE.SRGBColorSpace;
    else if('encoding' in t&&THREE.sRGBEncoding)t.encoding=THREE.sRGBEncoding;
    TEXC.set(src,t);
    /* Decoding seventeen full-resolution photos at once is what actually stalls a laptop:
       each one is a 1000x1900-ish bitmap, and held together they are hundreds of megabytes
       before a single one has been scaled down. So they go through a one-at-a-time queue,
       and where the browser supports it createImageBitmap decodes straight to the small size
       instead of decoding full-size first and shrinking after. */
    TQ.push(()=>new Promise(done=>{
      const draw=img=>{try{cx.drawImage(img,0,0,W,H);t.needsUpdate=true}catch(_){}
        if(img&&img.close)img.close();done()};
      // Reuse the page image when it is already decoded. This avoids a second file:// or
      // cross-origin decode, which can leave a Three.js billboard black while the DOM image works.
      const pageImg=[...document.images].find(im=>im.src===src||im.currentSrc===src);
      if(pageImg&&pageImg.complete&&pageImg.naturalWidth){draw(pageImg)}
      else {const im=new Image();im.decoding='async';im.onload=()=>draw(im);im.onerror=()=>done();im.src=src}
    }));
    tqPump();
    return t;
  }
  const TQ=[];let tqBusy=false;
  function tqPump(){if(tqBusy||!TQ.length)return;tqBusy=true;
    const job=TQ.shift();
    Promise.resolve(job()).then(()=>{tqBusy=false;
      /* one photo per idle slot, so decoding never lands inside a frame that is trying to draw */
      setTimeout(tqPump,0)})}
  await onStage(4);
  let rideOn=false; // the car is driving itself (see "ride along")
  /* ---------- stations ---------- */
  const stations=[],pulls=[];
  /* Boards are the bulk of the draw calls out here and almost all of them are behind you or
     over a hill at any moment. A cheap distance check every eighth frame keeps only the ones
     you could actually be looking at in the render list. */
  const CULL=[];
  /* A loaded bar seen from the side, for the boards that carry a real weight: 20 kg of bar and
     the biggest plates that fit, the way it is loaded on a platform. The only colour a board has. */
  const PCOL={25:['#d01f2d',1,1],20:['#1d4fc4',1,.86],15:['#f4b400',1,.7],10:['#1c8748',1,.56],5:['#e4e6ea',.52,.46],2.5:['#2a2c31',.42,.4],1.25:['#b7bbc3',.34,.32]};
  function drawBar(x,x0,yc,h,kg){const P=[];let left=(kg-20)/2,cx=x0+h*.42;
    [25,20,15,10,5,2.5,1.25].forEach(p=>{while(left>=p-.01){left-=p;const [col,k,w]=PCOL[p];P.push([cx,h*.23*w,h*k,col]);cx+=h*.23*w+h*.02}});
    x.fillStyle='#b7bbc3';x.fillRect(x0,yc-h*.045,cx-x0+h*.26,h*.09);x.fillRect(x0+h*.32,yc-h*.12,h*.07,h*.24);
    P.forEach(([X,ww,hh,col])=>{const r=h*.035;x.fillStyle=col;x.beginPath();x.moveTo(X+r,yc-hh/2);x.arcTo(X+ww,yc-hh/2,X+ww,yc+hh/2,r);x.arcTo(X+ww,yc+hh/2,X,yc+hh/2,r);x.arcTo(X,yc+hh/2,X,yc-hh/2,r);x.arcTo(X,yc-hh/2,X+ww,yc-hh/2,r);x.fill()});
    return cx+h*.26}
  /* ---------- the boards ----------
     An outdoor exhibition, not a hoarding: charcoal steel sheet with white lettering for the chapter, and
     his photographs as full-height matte prints on boards you can see the thickness of. Slim steel frames,
     two legs each on a small foot, standing on whatever ground is under them. The sun lights them like
     everything else out here; a little of the print's own light keeps them readable in the shade. */
  try{await Promise.race([Promise.all([document.fonts.load('700 120px Poppins'),document.fonts.load('500 40px Poppins')]),new Promise(r=>setTimeout(r,2500))])}catch(e){}
  const BF=(w,px)=>w+' '+px+'px Poppins,"SF Pro Display",-apple-system,"Segoe UI",Arial,sans-serif',STEELC=0x1d1f23,STEELL=0x31343a;
  const frameM=new THREE.MeshLambertMaterial({vertexColors:true}); // powder coat: no shine for the low sun to blow out
  const matte=(map,k)=>new THREE.MeshLambertMaterial({map,emissive:0xffffff,emissiveMap:map,emissiveIntensity:k});
  function titleTex(J){const R=J.row,w=1024,h=Math.round(w*R.h/ROW.tw),P=74,[c,x]=(()=>{const c=document.createElement('canvas');c.width=w;c.height=h;return[c,c.getContext('2d')]})();
    x.textBaseline='alphabetic';x.fillStyle='#17191d';x.fillRect(0,0,w,h);
    /* brushed sheet: hardly there, enough to stop it looking like a flat fill */
    let sd=J.chapter*77+3;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647;for(let i=0;i<900;i++){x.fillStyle=rnd()<.5?'rgba(255,255,255,.014)':'rgba(0,0,0,.05)';x.fillRect(rnd()*w,rnd()*h,40+rnd()*320,1)}
    x.fillStyle='#b9bdc6';x.font=BF(500,62);track(x,-1.5);x.fillText(J.final?'Chapter 13':'Chapter '+(+J.chapter),P,132);
    let fs=310,ln;for(;;fs-=6){x.font=BF(700,fs);track(x,-fs*.045);ln=[];let cur='';J.name.split(' ').forEach(q=>{const n=cur?cur+' '+q:q;if(cur&&x.measureText(n).width>w-P*2){ln.push(cur);cur=q}else cur=n});ln.push(cur);
      if((ln.length<=3||fs<150)&&ln.length*fs*.98<h-(J.row.low?300:470)&&ln.every(l=>x.measureText(l).width<=w-P*2+8))break;if(fs<90)break}
    x.fillStyle='#ffffff';ln.forEach((l,i)=>x.fillText(l,P-fs*.05,170+fs*.82+i*fs*.98));
    const N=J.num;if(N&&!R.low){const yb=h-150;x.font=BF(700,132);track(x,-6);
      let tx=P-4;if(N.kg)tx=drawBar(x,P,yb-20,190,N.kg)+30;x.fillStyle='#ffffff';const v=N.kg||N.body||N.big,u=N.unit||'kg';x.fillText(v,tx,yb+26);tx+=x.measureText(v).width+22;x.font=BF(600,52);track(x,-1.5);x.fillStyle='#b9bdc6';x.fillText(u,tx,yb+26);
      x.font=BF(500,54);track(x,-1);const t=N.sub.split(',')[0].split('.')[0];x.fillText(t,P,h-56,w-P*2)}
    track(x,0);const t=signTex(c);t.anisotropy=16;return t}
  const footTex=(function(){const c=document.createElement('canvas');c.width=128;c.height=64;const x=c.getContext('2d');x.scale(64,32);x.translate(1,1);const g=x.createRadialGradient(0,0,.05,0,0,1);g.addColorStop(0,'rgba(8,9,7,.62)');g.addColorStop(.5,'rgba(8,9,7,.34)');g.addColorStop(1,'rgba(8,9,7,0)');x.fillStyle=g;x.fillRect(-1,-1,2,2);return new THREE.CanvasTexture(c)})();
  const shoeM=new THREE.MeshBasicMaterial({map:footTex,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-6});
  JOURNEY.forEach(J=>{
    if(J.photos.length){J.photo=J.photos[0].src;J.ar=J.photos[0].ar}
    const R=J.row,o=rowPt(J,0,0),{x,y,z,ry}=o,cr=Math.cos(ry),sr=Math.sin(ry),gh=(lx,lz)=>HF.h(x+lx*cr+lz*sr,z-lx*sr+lz*cr)-y;
    const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=ry;S.add(g);J.pos=new THREE.Vector3(x,y,z);J.group=g;
    const K=kit(),F={p:[],u:[],i:[]},T=.13;
    /* the feet's shade, laid on the ground itself */
    const shade=(cx,cz,w,d)=>{const nx=6,nz=2,b=F.p.length/3;for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){const lx=cx+(i/nx-.5)*w,lz=cz+(j/nz-.5)*d;F.p.push(lx,gh(lx,lz)+.05,lz);F.u.push(i/nx,j/nz);if(i<nx&&j<nz){const k=b+j*(nx+1)+i;F.i.push(k,k+nx+1,k+1,k+1,k+nx+1,k+nx+2)}}};
    R.it.forEach((q,i)=>{if(q.rack)return;
      /* the panels fold a few degrees against each other, so no two catch the sun alike */
      const cx=J.side*q.x,w=q.w-.02,h=R.h,yc=R.y0+h/2,fold=(i%2?-1:1)*.07,ca=Math.cos(fold),sa=Math.sin(fold),fr=.075;
      K.tf=(a,b,c)=>[cx+a*ca+c*sa,b,-a*sa+c*ca];
      K.box(0,STEELC,-w/2+fr/2,yc,0,fr,h,T+.05,.012);K.box(0,STEELC,w/2-fr/2,yc,0,fr,h,T+.05,.012);
      K.box(0,STEELC,0,R.y0+fr/2,0,w,fr,T+.05,.012);K.box(0,STEELC,0,R.y0+h-fr/2,0,w,fr,T+.05,.012);
      if(!q.void){K.box(0,STEELL,0,yc,-.02,w-fr*2,h-fr*2,T-.05,.004);[-.28,.28].forEach(t=>K.box(0,STEELC,0,yc+t*h,-.1,w-fr*2,.09,.07,.01))}
      [-1,1].forEach(s=>{const lx=s*(w/2-Math.min(.5,w*.17)),gy=gh(cx+lx,0),top=R.y0+(q.void?0:h*.8);
        K.box(0,STEELC,lx,(gy-.4+top)/2,-.115,.11,top-gy+.4,.09,.012);K.box(0,STEELL,lx,gy+.035,-.1,.42,.07,.5,.014);shade(cx+lx,-.05,1.5,1.3)});
      shade(cx,.15,w*1.25,1.9);K.tf=null;
      if(q.void)return;
      const m=new THREE.Mesh(new THREE.PlaneGeometry(w-fr*2,h-fr*2),matte(q.t?titleTex(J):gameTex(q.p.src,q.p.ar),q.t?.5:.6));m.position.set(cx+(T/2-.015)*sa,yc,(T/2-.015)*ca);m.rotation.y=fold;g.add(m)});
    const G=gearAt(J);let gx=0,gz=0;if(G){gx=J.side*(R.low?-R.w/2+4.9:R.it.find(q=>q.rack).x);gz=R.low?3.7:.4}
    if(J.kind==='trophy'){/* three white lights over the photograph: a good lift */
      const cx=J.side*R.it[1].x,ty=R.y0+R.h;K.box(0,STEELC,cx,ty+.42,0,3.1,.7,.16,.02);[-1,1].forEach(s=>K.box(0,STEELC,cx+s*1.2,ty+.04,0,.09,.14,.09,.01));
      [-1,0,1].forEach(s=>{const l=new THREE.Mesh(new THREE.CircleGeometry(.24,28),glow);l.position.set(cx+s*.95,ty+.42,.09);g.add(l)})}
    const st=K.build();st.children.forEach(m=>{m.material=frameM});g.add(st);
    {const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(F.p,3));q.setAttribute('uv',new THREE.Float32BufferAttribute(F.u,2));q.setIndex(F.i);const m=new THREE.Mesh(q,shoeM);m.renderOrder=1;g.add(m)}
    staticBox(x,y+1.6,z,(R.it.filter(q=>!q.rack).reduce((a,q)=>a+q.w+.3,0))/2,1.6,.25,ry);
    if(G){const s2=new THREE.Group(),gy=gh(gx,gz);s2.position.set(gx,gy-.02,gz);g.add(s2);
      if(J.kind==='rack'){s2.scale.setScalar(1.7);s2.add(platform(2.84,2.3,[[-.8,.58,.3,.3,.35],[.8,.58,.3,.3,.35],[-.75,-.48,.3,.3,.5],[.75,-.48,.3,.3,.5],[0,0,.8,.75,.3]],1.1),rackGear([25,25,10]));staticBox(G.x,y+1.8,G.z,1.5,1.8,1.3,ry)}
      if(J.kind==='bench'){s2.scale.setScalar(1.75);s2.add(platform(2.7,2.1,[[-.8,-.42,.32,.36,.4],[.8,-.42,.32,.36,.4],[0,.16,.36,.8,.6]],1.1),benchGear([25,25]));staticBox(G.x,y+.9,G.z,1.4,.9,1.3,ry)}
      if(J.anim==='deadlift'){s2.scale.setScalar(1.95);s2.add(platform(2.84,1.86,[[-.8,.02,.34,.42,.6],[.8,.02,.34,.42,.6],[0,-.08,.5,.25,.35]],1.02));const P=pullGear([25,25,25,25,10,1.25]);P.root.position.z=.02;s2.add(P.root);pulls.push({set:P.set,J,p:0});staticBox(G.x,y+.6,G.z,2.3,.6,.8,ry)}
      /* his 230, loaded the way the page loads it, in front of the photograph of him pulling it */
      if(J.kind==='trophy'){const Q=kit(),FN=[];s2.scale.setScalar(1.95);s2.add(platform(2.84,1.75,[[-.83,.1,.36,.42,.65],[.83,.1,.36,.42,.65]],1.1));staticBar(Q,[25,25,20,15,10,5,2.5,2.5],FLOOR+.225,.1,0,.3,52,FN);s2.add(Q.build());const n=numbers(FN);n.position.set(0,FLOOR+.225,.1);s2.add(n);staticBox(G.x,y+.6,G.z,2.3,.6,.8,ry)}}
    CULL.push(g);
    stations.push(J);
  });
  /* ---------- gates ---------- */
  /* a lattice mast: four chords laced on every face, standing on y=0. Used upright and laid across the road */
  const darkSteel=wornM(0x2c3034,0x5a3420,.42,{specular:0x3a3d42,shininess:34});
  function truss(len,s,bay){const L=[],bar=(a,b,t)=>{const v=b.clone().sub(a),g=new THREE.BoxGeometry(t,v.length(),t);g.translate(0,v.length()/2,0);g.applyMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(V3(0,1,0),v.clone().normalize())));g.translate(a.x,a.y,a.z);L.push(g)},h=s/2,Q=[[-h,-h],[h,-h],[h,h],[-h,h]],n=Math.max(2,Math.round(len/(bay||s*1.15)));
    Q.forEach(([x,z])=>bar(V3(x,0,z),V3(x,len,z),s*.13));for(let i=0;i<n;i++)Q.forEach(([x,z],k)=>{const [x2,z2]=Q[(k+1)%4],y0=len*i/n,y1=len*(i+1)/n;(i+k)%2?bar(V3(x,y0,z),V3(x2,y1,z2),s*.07):bar(V3(x2,y0,z2),V3(x,y1,z),s*.07);bar(V3(x,y1,z),V3(x2,y1,z2),s*.07)});return mergeG(L)}
  function gantry(g,half,h,s,bw){const m=new THREE.Mesh(mergeG([truss(h,s).translate(-half,0,0),truss(h,s).translate(half,0,0),truss(half*2+s,s).rotateZ(-Math.PI/2).translate(-half-s/2,h-s/2,0)].concat([-1,1].map(q=>new THREE.BoxGeometry(s*2,.12,s*2).translate(q*half,.06,0)))),darkSteel);m.castShadow=!LOW;m.receiveShadow=true;g.add(m);return m}
  function gate(u,txt,fn,when){const {p,ry}=at(u);const g=new THREE.Group();g.position.set(p.x,p.y,p.z);g.rotation.y=ry;S.add(g);gantry(g,4.4,7.7,.5);[-1,1].forEach(s=>{staticBox(p.x+Math.cos(ry)*s*4.4,3,p.z-Math.sin(ry)*s*4.4,.3,3,.3)});const top=new THREE.Mesh(new THREE.BoxGeometry(9.5,1.3,.8),ink);top.position.set(0,6.9,0);g.add(top);const t=new THREE.Mesh(new THREE.PlaneGeometry(9.4,1.2),printM(label(txt,'',1024,140,true)));t.position.set(0,6.9,.41);g.add(t);const t2=t.clone();t2.rotation.y=Math.PI;t2.position.z=-.41;g.add(t2);return {pos:new THREE.Vector3(p.x,p.y,p.z),fn,when,cool:0,used:false}}
  /* Gates trigger on contact, so nothing that leaves the game is allowed to be one. The
     WhatsApp gate that used to sit here opened wa.me the moment a wheel crossed u=.96 —
     no click, no confirmation, and it re-armed on every lap. It is gone. The only way out
     of this world to WhatsApp now is the button in the chapter 13 panel, and that button
     asks first. Driving, steering, checkpoints, timers and stray taps cannot reach it. */
  const gates=[]; // the story ends in its own closing screen now, see finale()
  /* One confirmation, used by every external link in the game. */
  const extPanel=$('#dext'),extGo=$('#dextgo');let extURL='';
  function askExternal(url){extURL=url;extPanel.classList.add('on');driving=false;for(const k in key)key[k]=0}
  function closeExternal(){extPanel.classList.remove('on');extURL='';driving=true}
  $('#dextcancel').onclick=closeExternal;
  extGo.onclick=()=>{const u=extURL;closeExternal();if(u)window.open(u,'_blank','noopener')};
  /* ---------- playground obstacles ---------- */
  /* shipping crates: sawn boards, a frame of battens, weathered grey */
  const crateM=(function(){const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d'),im=x.createImageData(256,256),a=im.data;
    for(let j=0;j<256;j++)for(let i=0;i<256;i++){const fr=Math.min(i,j,255-i,255-j)<34,vt=fr&&Math.min(i,255-i)<34,u=vt?j:i,v=vt?i:j,b=fr?9:Math.floor((j-34)/47),e=fr?Math.abs(Math.min(i,j,255-i,255-j)-33):Math.min((j-34)%47,46-(j-34)%47),g=noise2(u*.018+b*7,v*.30+b*3)*.6+noise2(u*.06+b*5,v*.9)*.4,nail=!fr&&Math.min(Math.abs(i-48),Math.abs(i-207))<2&&Math.abs((j-34)%47-23)<2,k=(.50+.42*g)*(e<2?.38:e<4?.8:1)*(.85+.25*hash2(b,3))*(nail?.3:1)*(fr?1.06:.92),o=(j*256+i)*4,gr=noise2(i*.02+4,j*.02)*.5;
      a[o]=255*k*(.66-.08*gr);a[o+1]=255*k*(.55-.02*gr);a[o+2]=255*k*(.42+.08*gr);a[o+3]=255}
    x.putImageData(im,0,0);const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=4;return new THREE.MeshLambertMaterial({map:t})})();
  function crateMesh(s){const m=new THREE.Mesh(new THREE.BoxGeometry(s,s,s),crateM);m.castShadow=true;m.receiveShadow=true;return m}
  for(let i=0;i<4;i++)for(let j=0;j<4-i;j++)dynBox(crateMesh(1.1),PG.x-8+(j-1.5+i*.5)*1.15,i*1.12+.6,PG.z-6,.55,.55,.55,6);
  const coneBodies=[];
  const coneG=new THREE.LatheGeometry([[.0,.48],[.035,.48],[.05,.46],[.095,.30],[.155,.08],[.215,-.14],[.285,-.42],[.29,-.44]].reverse().map(p=>new THREE.Vector2(p[0],p[1])),18),coneB=new THREE.LatheGeometry([[.166,.07],[.106,.29]].map(p=>new THREE.Vector2(p[0],p[1])),18),coneM=wornM(0xb4551f,0x4a2a1c,.34),bandM=wornM(0xc9cbc8,0x6a6a66,.40),footM=wornM(0x1d1e20,0x4a463f,.45);
  function cone(x,z){const g=new THREE.Group();const c=new THREE.Mesh(coneG,coneM);c.castShadow=true;g.add(c);g.add(new THREE.Mesh(coneB,bandM));const b=new THREE.Mesh(new THREE.BoxGeometry(.66,.07,.66),footM);b.position.y=-.46;g.add(b);coneBodies.push({b:dynBox(g,x,.5,z,.35,.5,.35,1),x,z})}
  for(let i=0;i<7;i++)cone(PG.x+8,PG.z-10+i*3.2);
  function tire(x,z){const g=new THREE.Group();const t=new THREE.Mesh(new THREE.TorusGeometry(.5,.24,8,16),rubber);t.rotation.x=Math.PI/2;g.add(t);dynBox(g,x,.3,z,.75,.25,.75,4)}
  for(let i=0;i<5;i++)tire(PG.x-3+i*1.6,PG.z+6);
  const rampM=wornM(0x5c5e5c,0x5a3a28,.48);
  function ramp(x,z,ry,ang=.2,base=0){const y=base+.5;const RS=Math.sin(ang)*3.5,RC=Math.cos(ang)*3.5,up=Math.cos(ang)*.25,bk=Math.sin(ang)*.25,s=new THREE.Shape();s.moveTo(-RC-bk,.5-RS+up);s.lineTo(RC-bk,.5+RS+up);s.lineTo(RC-bk,-.6);s.lineTo(-RC-bk-.9,-.6);s.lineTo(-RC-bk-.9,.5-RS+up-.9*Math.tan(ang));
    const rg=new THREE.ExtrudeGeometry(s,{depth:4,bevelEnabled:false});rg.translate(0,0,-2);rg.rotateY(-Math.PI/2);const m=new THREE.Mesh(rg,rampM);m.position.set(x,base,z);m.rotation.y=ry;m.castShadow=true;m.receiveShadow=true;S.add(m);const b=new CANNON.Body({mass:0,material:gM});b.addShape(new CANNON.Box(new CANNON.Vec3(2,.25,3.5)));b.position.set(x,y,z);const q1=new CANNON.Quaternion();q1.setFromAxisAngle(new CANNON.Vec3(0,1,0),ry);const q2=new CANNON.Quaternion();q2.setFromAxisAngle(new CANNON.Vec3(1,0,0),-ang);b.quaternion=q1.mult(q2);world.addBody(b)}
  ramp(PG.x,PG.z-2,0);ramp(PG.x-2,PG.z+12,Math.PI/2,.16);
  /* ---------- the outer valley, built ---------- */
  const SWAY={value:0};
  /* wind: foliage sways a little, per tree, in the vertex shader, so it costs nothing on the CPU */
  function addSway(m,amp){m.customProgramCacheKey=()=>'sway'+amp;m.onBeforeCompile=sh=>{sh.uniforms.uSway=SWAY;sh.vertexShader='uniform float uSway;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n#ifdef USE_INSTANCING\n{float ph=instanceMatrix[3].x*.11+instanceMatrix[3].z*.13;float k=max(0.,position.y+.6);transformed.x+=sin(uSway*1.7+ph)*'+amp+'*k;transformed.z+=cos(uSway*1.3+ph*1.3)*'+amp+'*.7*k;}\n#endif')};return m}
  /* smoke, dust and spray: one instanced draw. Four torn puffs made from noise, each turning and
     swelling as it thins, lit from above, and faded out where it meets the ground so there is never
     a hard edge or a visible disc. */
  let puffTex=null;
  function puffs(){if(puffTex)return puffTex;const n=LOW?64:128,c=document.createElement('canvas');c.width=n*4;c.height=n;const x=c.getContext('2d'),d=x.createImageData(n*4,n);
    let seed=11;const G=new Float32Array(4096).map(()=>(seed=(seed*16807)%2147483647)/2147483647),v=(a,b)=>{const i=Math.floor(a),j=Math.floor(b),f=a-i,g=b-j,u=f*f*(3-2*f),w=g*g*(3-2*g),q=(p,r)=>G[((p&63)+(r&63)*64)];return (q(i,j)*(1-u)+q(i+1,j)*u)*(1-w)+(q(i,j+1)*(1-u)+q(i+1,j+1)*u)*w},
      fb=(a,b)=>v(a,b)*.5+v(a*2.1+5,b*2.1)*.27+v(a*4.3,b*4.3+9)*.15+v(a*8.7+3,b*8.7)*.08;
    for(let k=0;k<4;k++)for(let j=0;j<n;j++)for(let i=0;i<n;i++){const X=(i+.5)/n*2-1,Y=(j+.5)/n*2-1,w=fb(X*2.2+k*13+20,Y*2.2+20),r=Math.hypot(X,Y)+(w-.5)*.75;let a=Math.max(0,Math.min(1,(.86-r)/.72));a=a*a*(3-2*a)*(.45+.75*fb(X*3.6+k*7+40,Y*3.6+30));
      a*=Math.max(0,Math.min(1,(1-Math.hypot(X,Y))*5));const o=(j*n*4+k*n+i)*4;d.data[o]=d.data[o+1]=d.data[o+2]=150+105*Math.min(1,.25+w*1.1);d.data[o+3]=Math.min(255,a*255)}
    x.putImageData(d,0,0);puffTex=new THREE.CanvasTexture(c);return puffTex}
  function makeFX(n){const g=new THREE.InstancedBufferGeometry(),q=new THREE.PlaneGeometry(1,1);g.index=q.index;g.setAttribute('position',q.attributes.position);g.setAttribute('uv',q.attributes.uv);
    const at=(k,z)=>{const a=new THREE.InstancedBufferAttribute(new Float32Array(n*z),z);a.setUsage(THREE.DynamicDrawUsage);g.setAttribute(k,a);return a.array},A=at('iA',4),B=at('iB',4),K=at('iC',4),P=[];g.instanceCount=0;
    const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,fog:true,uniforms:THREE.UniformsUtils.merge([THREE.UniformsLib.fog,{map:{value:null},uL:{value:1}}]),
      vertexShader:'attribute vec4 iA,iB,iC;varying vec2 vU;varying vec4 vC;varying float vY,vT;\n#include <fog_pars_vertex>\nvoid main(){float c=cos(iB.x),s=sin(iB.x);vec2 p=mat2(c,s,-s,c)*position.xy*iA.w;vec4 mvPosition=viewMatrix*vec4(iA.xyz,1.);mvPosition.xy+=p;vU=vec2((uv.x+iB.y)*.25,uv.y);vC=vec4(iC.rgb,iB.z*smoothstep(1.5,6.5,-mvPosition.z));vT=p.y/iA.w;vY=(iA.y+p.y-iB.w)/max(.12,iA.w*.28);gl_Position=projectionMatrix*mvPosition;\n#include <fog_vertex>\n}',
      fragmentShader:'uniform sampler2D map;uniform float uL;varying vec2 vU;varying vec4 vC;varying float vY,vT;\n#include <common>\n#include <fog_pars_fragment>\nvoid main(){vec4 t=texture2D(map,vU);float a=t.a*vC.a*smoothstep(0.,1.,vY);if(a<.004)discard;gl_FragColor=vec4(vC.rgb*t.r*uL*(.88+.34*vT),a);\n#include <tonemapping_fragment>\n#include <encodings_fragment>\n#include <fog_fragment>\n}'});
    m.uniforms.map.value=puffs();const me=new THREE.Mesh(g,m);me.frustumCulled=false;me.renderOrder=5;S.add(me);const col=new THREE.Color();
    for(let i=0;i<n;i++)P.push({on:false,x:0,y:0,z:0,life:0,max:1,vx:0,vy:0,vz:0,s0:1,s1:2,a:.5,grav:0,rot:0,vr:0,k:0,gy:0,r:1,g:1,b:1});
    let k=0;return {emit(x,y,z,c,o){const p=P[k];k=(k+1)%n;col.setHex(c).convertSRGBToLinear();Object.assign(p,{on:true,x,y,z,r:col.r,g:col.g,b:col.b,life:0,max:o.life||1,vx:o.vx||0,vy:o.vy||0,vz:o.vz||0,s0:(o.s0||.6)*1.25,s1:(o.s1||2.2)*1.25,a:o.a||.45,grav:o.grav||0,rot:Math.random()*6.28,vr:(Math.random()-.5)*(o.grav>5?3:.9),k:Math.floor(Math.random()*4),gy:o.gy==null?-1e4:o.gy})},
      upd(dt){let j=0;m.uniforms.uL.value=Math.max(.28,Math.min(1.05,.3+(hemi.intensity-.26)*1.7))/Math.max(.3,R.toneMappingExposure);
        for(let i=0;i<n;i++){const p=P[i];if(!p.on)continue;p.life+=dt;const t=p.life/p.max;if(t>=1){p.on=false;continue}
          const dr=Math.exp(-dt*(p.grav>5?.2:1.5));p.vx*=dr;p.vz*=dr;p.vy=p.vy*(p.grav?1:dr)-p.grav*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;p.rot+=p.vr*dt;
          const e=1-(1-t)*(1-t),o=j*4;A[o]=p.x;A[o+1]=p.y;A[o+2]=p.z;A[o+3]=p.s0+(p.s1-p.s0)*e;B[o]=p.rot;B[o+1]=p.k;B[o+2]=p.a*Math.min(1,t/.08)*Math.pow(1-t,1.6);B[o+3]=p.gy;K[o]=p.r;K[o+1]=p.g;K[o+2]=p.b;j++}
        g.instanceCount=j;me.visible=j>0;if(j){g.attributes.iA.needsUpdate=g.attributes.iB.needsUpdate=g.attributes.iC.needsUpdate=true}}}}
  /* where the drawn tyre touches the road (the physics track is a hand wider on each side) */
  const tyreV=new THREE.Vector3();function tyreAt(i,hp){tyreV.set(i%2?.144:-.144,0,0).applyQuaternion(car.quaternion);tyreV.x+=hp.x;tyreV.y+=hp.y+vis.car.position.y;tyreV.z+=hp.z;return tyreV}
  const FX=makeFX(LOW?60:220),SMOKE=makeFX(LOW?16:34);
  const tiltBody=(x,y,z,a,b,c,ry,pitch)=>{const w=new CANNON.Body({mass:0,material:oM});w.addShape(new CANNON.Box(new CANNON.Vec3(a,b,c)));w.position.set(x,y,z);
    const q1=new CANNON.Quaternion(),q2=new CANNON.Quaternion();q1.setFromAxisAngle(new CANNON.Vec3(0,1,0),ry);q2.setFromAxisAngle(new CANNON.Vec3(1,0,0),pitch);w.quaternion=q1.mult(q2);world.addBody(w);return w};
  /* a solid wedge you can drive up: the visual is a true triangle prism, the collider a slab along its slope plus a back wall */
  function wedge(x,z,ry,L,rise,w,mat){const y=HF.h(x,z)-.04,s=new THREE.Shape();s.moveTo(-L/2,0);s.lineTo(L/2,0);s.lineTo(L/2,rise);s.lineTo(-L/2,0);
    const g=new THREE.ExtrudeGeometry(s,{depth:w,bevelEnabled:false});g.translate(0,0,-w/2);g.rotateY(-Math.PI/2);g.computeVertexNormals();
    const m=new THREE.Mesh(g,mat);m.position.set(x,y,z);m.rotation.y=ry;m.castShadow=!LOW;m.receiveShadow=true;S.add(m);
    const a=Math.atan2(rise,L),T=.6,hyp=Math.hypot(L,rise),yc=rise/2-Math.cos(a)*T/2,zc=Math.sin(a)*T/2;
    tiltBody(x+Math.sin(ry)*zc,y+yc,z+Math.cos(ry)*zc,w/2,T/2,hyp/2,ry,-a);
    staticBox(x+Math.sin(ry)*(L/2-.2),y+rise/2,z+Math.cos(ry)*(L/2-.2),w/2,rise/2,.2,ry);return m}
  const concM=wornM(0x8f8b82,0x6f6a60,.50,{shininess:6},.37),stuntRed=wornM(0x565958,0x5a3a28,.48);
  // dirt tracks from the loop out to each zone
  {const dirtM=surfMat('earth',Object.assign({transparent:true,depthWrite:false,side:THREE.DoubleSide},PO(-1,-1)));
   SPURS.forEach(pts=>{const pos=[],uv=[],idx=[];for(let i=0;i<pts.length;i++){const a=pts[Math.max(0,i-1)],b=pts[Math.min(pts.length-1,i+1)];let tx=b[0]-a[0],tz=b[1]-a[1];const l=Math.hypot(tx,tz)||1;
     const nx=-tz/l*3,nz=tx/l*3,[x,z]=pts[i];pos.push(x+nx,HF.h(x+nx,z+nz)+.09,z+nz,x-nx,HF.h(x-nx,z-nz)+.09,z-nz);uv.push(0,i*.6,1,i*.6);if(i)idx.push((i-1)*2,(i-1)*2+1,i*2,(i-1)*2+1,i*2+1,i*2)}
     const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
     const m=new THREE.Mesh(g,dirtM);m.receiveShadow=true;S.add(m)});
   const SIGN=[['Stunt park','Mega ramp, giant pins, trampolines'],['The UFO','Drive under the light'],['The 230','A barbell the size of a bridge'],['The volcano','Hot. Do not swim.']];
   SPURS.forEach((pts,i)=>{if(pts.length<8)return;const [x,z]=pts[5],[x2,z2]=pts[6],dx=x2-x,dz=z2-z,l=Math.hypot(dx,dz)||1,sx=x-dz/l*5.5,sz=z+dx/l*5.5;
     signPost(sx,sz,HF.h(sx,sz),SIGN[i][0],SIGN[i][1],i%2===1,Math.atan2(-dx,-dz))})}
  /* --- stunt park ---
     One axis runs straight through the park, lined up with the dirt track in, so the mega
     jump finally has a run-up: boost pad, a 24 m kicker, a table top with the ring of fire
     on it, and a long landing. Miss the speed and you land on the table, not a wall.
     Everything else sits either side of that line. */
  const TRAMP=[],PINS=[];let BOWL=null;
  /* the ball slides on a near-frictionless contact and its spin is set from its speed, so a
     shove from a bumper that sits below its centre cannot put backspin on it */
  const ballPM=new CANNON.Material('ball');world.addContactMaterial(new CANNON.ContactMaterial(gM,ballPM,{friction:.008,restitution:.05}));world.addContactMaterial(new CANNON.ContactMaterial(oM,ballPM,{friction:.04,restitution:.35}));
  const SAX=(function(){const sp=SPURS[0],a=sp[0],b=sp[sp.length-1],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz)||1;return {ax:dx/l,az:dz/l,ry:Math.atan2(dx/l,dz/l)}})();
  const SP=(s,t)=>{const q=VZ.stunt;return [q.x+SAX.ax*s+SAX.az*t,q.z+SAX.az*s-SAX.ax*t]};
  (function(){const q=VZ.stunt,gy=HF.h(q.x,q.z),ry=SAX.ry;
    const pad=new THREE.Mesh(new THREE.CircleGeometry(q.r-1,64).rotateX(-Math.PI/2),wornM(0x4e4c48,0x67625a,.50,{shininess:5,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1},.13));pad.position.set(q.x,gy+.03,q.z);pad.receiveShadow=true;S.add(pad);
    // run-up stripe so you can see the line from the track
    {const c=document.createElement('canvas');c.width=64;c.height=512;const x=c.getContext('2d');x.clearRect(0,0,64,512);x.fillStyle='rgba(242,238,230,.85)';for(let i=0;i<512;i+=64)x.fillRect(26,i,12,36);
     const t=new THREE.CanvasTexture(c);const m=new THREE.Mesh(new THREE.PlaneGeometry(1.2,40).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));
     const [x0,z0]=SP(-58+20,0);m.position.set(x0,gy+.05,z0);m.rotation.y=ry;S.add(m)}
    // the mega jump: kicker, table top, landing
    {const [x,z]=SP(-26,0);wedge(x,z,ry,24,6,9,stuntRed)}
    {const [x,z]=SP(-1,0),L=26.2,H=6,m=new THREE.Mesh(new THREE.BoxGeometry(9,H,L),concM);m.position.set(x,gy+H/2-.04,z);m.rotation.y=ry;m.castShadow=!LOW;m.receiveShadow=true;S.add(m);staticBox(x,gy+H/2-.04,z,4.5,H/2,L/2,ry)}
    {const [x,z]=SP(27,0);wedge(x,z,ry+Math.PI,30,6,9,concM)}
    {const [x,z]=SP(-46,0),m=new THREE.Mesh(new THREE.PlaneGeometry(2.4,3.2).rotateX(-Math.PI/2),padList.mat);m.position.set(x,gy+.12,z);m.rotation.y=ry+Math.PI;S.add(m);padList.push({x,y:gy,z,m,ph:9})}
    // kickers and trampolines, off the main line
    {let [x,z]=SP(-6,34);wedge(x,z,ry,8,1.9,5,concM);[x,z]=SP(22,32);wedge(x,z,ry,8,1.9,5,concM);[x,z]=SP(46,12);wedge(x,z,ry+Math.PI/2,9,2.3,5,concM)}
    [SP(-30,22),SP(4,22),SP(34,24)].forEach(([x,z])=>{const y=HF.h(x,z),g=new THREE.Group();g.position.set(x,y,z);S.add(g);
      const mat=new THREE.Mesh(new THREE.CircleGeometry(2.5,28).rotateX(-Math.PI/2),M(0x141414));mat.position.y=.1;g.add(mat);
      const rim=new THREE.Mesh(new THREE.TorusGeometry(2.7,.13,8,32).rotateX(Math.PI/2),steelM);rim.position.y=.14;g.add(rim);TRAMP.push({x,y,z,mat,c:0,b:0})});
    {const [x,z]=SP(-57,7);signPost(x,z,gy,'Mega ramp','Line up, hit the boost, through the fire',false,ry+Math.PI)}
    /* --- bowling: a real lane with rails, a ball you shove with the car, and a scoreboard ---
       Push the ball down the lane (or drive through the pins yourself). Once everything
       settles the pins are counted, the board updates, and the lane re-racks itself. */
    const LT=-26,S0=-40,S1=36,LW=12,LL=S1-S0,BR=1;
    const lp=(s,t)=>SP(s,LT+t);
    {const c=document.createElement('canvas');c.width=256;c.height=2048;const x=c.getContext('2d'),py=s=>(s-S0)/LL*2048,px=t=>(t/LW+.5)*256;
     for(let i=0;i<24;i++){const l=48+((i*37)%9)*3;x.fillStyle='rgb('+(170+l*.4|0)+','+(126+l*.3|0)+','+(78+l*.2|0)+')';x.fillRect(i*256/24,0,256/24+1,2048)}
     x.fillStyle='rgba(60,35,15,.25)';for(let i=0;i<=24;i++)x.fillRect(i*256/24,0,1,2048);
     x.fillStyle='rgba(20,14,8,.85)';x.fillRect(0,py(-30)-3,256,6);
     x.fillStyle='rgba(30,18,10,.7)';for(let k=-3;k<=3;k++){const cx=px(k*1.3),cy=py(-18)+Math.abs(k)*14;x.beginPath();x.moveTo(cx,cy-16);x.lineTo(cx+6,cy+8);x.lineTo(cx-6,cy+8);x.closePath();x.fill()}
     for(let k=-4;k<=4;k++){x.beginPath();x.arc(px(k*1.1),py(-25),3,0,6.283);x.fill()}
     x.fillStyle='rgba(255,248,235,.35)';x.fillRect(0,py(21),256,py(S1)-py(21));
     x.fillStyle='rgba(40,25,12,.6)';for(let r=0;r<4;r++)for(let cc=0;cc<=r;cc++){x.beginPath();x.ellipse(px((cc-r/2)*3),py(24+r*3.1),9,5,0,0,6.283);x.fill()}
     const t=new THREE.CanvasTexture(c);t.anisotropy=4;
     const [x0,z0]=lp((S0+S1)/2,0),lane=new THREE.Mesh(new THREE.BoxGeometry(LW,.1,LL),new THREE.MeshPhongMaterial({map:t,specular:0x6a5a48,shininess:70,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-3}));
     lane.position.set(x0,gy+.01,z0);lane.rotation.y=ry;lane.receiveShadow=true;S.add(lane)}
    // rails down both sides, a pit wall behind the pins
    {const railM=wornM(0x26282b,0x5b3b26,.45),stripe=wornM(0x7e2620,0x77797a,.4);[-1,1].forEach(sd=>{const [x,z]=lp((S0+S1)/2+1,sd*(LW/2+.3));
       const r=new THREE.Mesh(new THREE.BoxGeometry(.6,1,LL+2),railM);r.position.set(x,gy+.5,z);r.rotation.y=ry;r.castShadow=!LOW;S.add(r);
       const st=new THREE.Mesh(new THREE.BoxGeometry(.62,.14,LL+2.02),stripe);st.position.set(x,gy+.82,z);st.rotation.y=ry;S.add(st);staticBox(x,gy+.5,z,.3,.5,(LL+2)/2,ry)});
     const [x,z]=lp(S1+1.6,0),w=new THREE.Mesh(new THREE.BoxGeometry(LW+1.8,4.4,1),railM);w.position.set(x,gy+2.2,z);w.rotation.y=ry;w.castShadow=!LOW;S.add(w);staticBox(x,gy+2.2,z,(LW+1.8)/2,2.2,.5,ry)}
    // pins
    const pr=[[0,-2.1],[.45,-2.1],[.62,-1.5],[.75,-.6],[.62,.3],[.34,.9],[.3,1.3],[.4,1.75],[.3,2.05],[0,2.1]].map(p=>new THREE.Vector2(p[0],p[1]));
    const pg=new THREE.LatheGeometry(pr,18),pm=M(0xf4f1ea),sm=M(0xd01f2d),sg=new THREE.TorusGeometry(.36,.07,6,18).rotateX(Math.PI/2);
    for(let r=0;r<4;r++)for(let c=0;c<=r;c++){const [x,z]=lp(24+r*3.1,(c-r/2)*3),g=new THREE.Group(),b0=new THREE.Mesh(pg,pm);b0.castShadow=!LOW;g.add(b0);
      [1.15,1.42].forEach(yy=>{const st=new THREE.Mesh(sg,sm);st.position.y=yy;g.add(st)});
      const y=HF.h(x,z)+2.12;dynBox(g,x,y,z,.7,2.1,.7,5);PINS.push({b:dyn[dyn.length-1].body,x,y,z})}
    // the ball: glossy, marbled, three finger holes
    const bc=document.createElement('canvas');bc.width=512;bc.height=256;{const x=bc.getContext('2d'),im=x.createImageData(512,256),d=im.data;
      for(let j=0;j<256;j++)for(let i=0;i<512;i++){const u=i/512*6.283,v=j/256*3.1416,w=Math.sin(u*3+Math.sin(v*4+u)*2.2)+Math.sin(v*6+Math.cos(u*2)*1.6),k=(j*512+i)*4,m=.5+.5*Math.sin(w*2.1);
        d[k]=20+m*40|0;d[k+1]=24+m*52|0;d[k+2]=70+m*120|0;d[k+3]=255}x.putImageData(im,0,0);
      x.fillStyle='#050608';[[250,40,13],[274,40,13],[262,78,15]].forEach(([cx,cy,r])=>{x.beginPath();x.ellipse(cx,cy,r,r*.8,0,0,6.283);x.fill()})}
    const ballM=new THREE.MeshPhongMaterial({map:new THREE.CanvasTexture(bc),specular:0xffffff,shininess:110});
    const ball=new THREE.Mesh(new THREE.SphereGeometry(BR,32,22),ballM);ball.castShadow=!LOW;S.add(ball);
    const [hx,hz]=lp(-34,0),bb=new CANNON.Body({mass:60,material:ballPM});bb.addShape(new CANNON.Sphere(BR));bb.position.set(hx,HF.h(hx,hz)+BR+.02,hz);bb.linearDamping=.02;bb.angularDamping=.12;bb.sleepSpeedLimit=.12;world.addBody(bb);
    dyn.push({mesh:ball,body:bb,home:bb.position.clone(),q:bb.quaternion.clone()});
    // scoreboard over the pin deck
    const sc=document.createElement('canvas');sc.width=1024;sc.height=300;const st=new THREE.CanvasTexture(sc);st.encoding=THREE.sRGBEncoding;
    {const [x,z]=lp(S1+1.2,0),g=new THREE.Group();g.position.set(x,gy,z);g.rotation.y=ry+Math.PI;S.add(g);
     const fr=new THREE.Mesh(new THREE.BoxGeometry(11.2,3.5,.3),M(0x121316));fr.position.y=7.4;g.add(fr);
     const f=new THREE.Mesh(new THREE.PlaneGeometry(10.8,3.16),printM(st));f.position.set(0,7.4,.16);g.add(f);
     [-1,1].forEach(s=>{const p=new THREE.Mesh(new THREE.BoxGeometry(.3,5.6,.3),M(0x121316));p.position.set(s*5,2.8,-.2);g.add(p)})}
    {const [x,z]=lp(S0-4,9);signPost(x,z,gy,'Bowling','Push the ball, knock the ten',true,ry+Math.PI)}
    BOWL={ball:bb,R:BR,home:bb.position.clone(),wait:(()=>{const [x,z]=lp(S0-3,LW/2+3);return new CANNON.Vec3(x,HF.h(x,z)+BR+.05,z)})(),racked:false,st:0,t:0,slow:0,last:null,best:0,strikes:0,rolls:0,s0:S0,s1:S1,sc,tex:st,
      along:(x,z)=>{const q=VZ.stunt;return (x-q.x)*SAX.ax+(z-q.z)*SAX.az}};
    drawBowl()})();
  function drawBowl(){const B=BOWL,c=B.sc,x=c.getContext('2d');x.fillStyle='#0f1013';x.fillRect(0,0,1024,300);
    x.fillStyle='#a3a7b0';x.font=FONT(500,34);x.textBaseline='top';x.fillText('Lane 1, giant bowling',40,32);
    const cols=[['Last',B.last==null?'':String(B.last)],['Best',String(B.best)],['Strikes',String(B.strikes)],['Rolls',String(B.rolls)]];
    cols.forEach(([k,v],i)=>{const x0=40+i*245;x.fillStyle='#a3a7b0';x.font=FONT(500,28);x.fillText(k,x0,100);x.fillStyle='#ffffff';x.font=FONT(700,124);x.fillText(v,x0-4,138)});
    B.tex.needsUpdate=true}
  function pinsDown(){let n=0;const up=new CANNON.Vec3(),Y=new CANNON.Vec3(0,1,0);PINS.forEach(P=>{P.b.quaternion.vmult(Y,up);if(up.y<.8||Math.hypot(P.b.position.x-P.x,P.b.position.z-P.z)>1.3)n++});return n}
  function rackBowl(){const B=BOWL,cp=chassisB.position;
    if(!B.racked){const q=VZ.stunt,dx=cp.x-q.x,dz=cp.z-q.z,s=dx*SAX.ax+dz*SAX.az,t=dx*SAX.az-dz*SAX.ax;if(s>B.s1-18&&Math.abs(t+26)<8)return false;
      PINS.forEach(P=>{P.b.position.set(P.x,P.y,P.z);P.b.quaternion.set(0,0,0,1);P.b.velocity.set(0,0,0);P.b.angularVelocity.set(0,0,0);P.b.wakeUp()});B.racked=true;
      if(B.along(B.ball.position.x,B.ball.position.z)>B.s1-20){B.ball.position.copy(B.wait);B.ball.velocity.set(0,0,0);B.ball.angularVelocity.set(0,0,0)}}
    if(Math.hypot(cp.x-B.home.x,cp.z-B.home.z)<3.6)return false;
    B.ball.position.copy(B.home);B.ball.velocity.set(0,0,0);B.ball.angularVelocity.set(0,0,0);B.ball.quaternion.set(0,0,0,1);B.ball.wakeUp();B.racked=false;return true}
  /* --- the UFO --- */
  const UFO=(function(){const q=VZ.ufo,gy=HF.h(q.x,q.z),g=new THREE.Group();g.position.set(q.x,gy+18,q.z);S.add(g);
    const hull=wornM(0x4b5156,0x2c2a28,.40,{specular:0x5a6068,shininess:50});
    const pr=[[0,-1.3],[3.2,-1.1],[7.6,-.2],[8,0],[7.6,.25],[3.4,.9],[0,1.1]].map(p=>new THREE.Vector2(p[0],p[1]));
    const body=new THREE.Mesh(new THREE.LatheGeometry(pr,40),hull);body.castShadow=!LOW;g.add(body);
    const dome=new THREE.Mesh(new THREE.SphereGeometry(3,24,12,0,Math.PI*2,0,Math.PI/2),new THREE.MeshPhongMaterial({color:0x10151a,specular:0x9aa6ae,shininess:120}));dome.position.y=.9;g.add(dome);
    const lm=[new THREE.MeshBasicMaterial({color:0x8c8672}),new THREE.MeshBasicMaterial({color:0x7c8688})],lg=new THREE.SphereGeometry(.28,8,6);
    for(let i=0;i<16;i++){const a=i/16*Math.PI*2,s=new THREE.Mesh(lg,lm[i%2]);s.position.set(Math.cos(a)*7.2,-.05,Math.sin(a)*7.2);g.add(s)}
    const bc=document.createElement('canvas');bc.width=4;bc.height=64;{const x=bc.getContext('2d'),gr=x.createLinearGradient(0,0,0,64);gr.addColorStop(0,'rgba(190,200,200,.34)');gr.addColorStop(1,'rgba(190,200,200,.02)');x.fillStyle=gr;x.fillRect(0,0,4,64)}
    const bm=new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(bc),transparent:true,opacity:.5,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide});
    const beam=new THREE.Mesh(new THREE.CylinderGeometry(2.2,6.5,18,32,1,true),bm);beam.position.y=-9.5;g.add(beam);
    const cc=document.createElement('canvas');cc.width=cc.height=256;{const x=cc.getContext('2d');x.strokeStyle=x.fillStyle='rgba(120,104,64,.55)';x.lineWidth=7;
      [120,92,64].forEach(r=>{x.beginPath();x.arc(128,128,r,0,6.283);x.stroke()});for(let i=0;i<6;i++){const a=i/6*6.283;x.beginPath();x.arc(128+Math.cos(a)*92,128+Math.sin(a)*92,14,0,6.283);x.fill()}x.beginPath();x.arc(128,128,30,0,6.283);x.fill()}
    const crop=new THREE.Mesh(new THREE.PlaneGeometry(30,30).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(cc),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));crop.position.set(q.x,gy+.06,q.z);S.add(crop);
    return {g,gy,lm,bm,x:q.x,z:q.z,hit:false,cool:false,abT:0,t:0}})();
  /* --- the 230: a barbell the size of a bridge, and a kettlebell to match --- */
  (function(){const q=VZ.monu,gy=HF.h(q.x,q.z),g=new THREE.Group();g.position.set(q.x,gy,q.z);S.add(g);
    /* the same bar and the same eight pairs as the page, at thirty-five times life size */
    const G=35.5,K=kit(),F=[],st=new THREE.Group();st.scale.setScalar(G);g.add(st);staticBar(K,[25,25,20,15,10,5,2.5,2.5],.236,0,0,.3,LOW?40:56,F);
    [-1,1].forEach(s=>K.box(0,0xdfe2e7,s*.81,.004,0,.4,.018,.34,.004));st.add(K.build());const nm=numbers(F);nm.position.y=.236;st.add(nm);
    [1,-1].forEach(sd=>staticBox(q.x+sd*28.7,gy+8,q.z,5.3,8,8));
    const kb=new THREE.Group();kb.position.set(-34,0,22);g.add(kb);{const K=kit(),I=0x2a2c31,pr=[[0,0,I],[0,3.6,I],[.3,4.1,I]];
      for(let i=1;i<=22;i++){const a=-.93+i/22*(1.35+.93);pr.push([6.1+6.6*Math.sin(a)-.55,6.9*Math.cos(a),i===12||i===13?0xf4b400:I])}pr.push([12,0,I]);K.lathe(0,pr,[0,0,0],36,'y');
      const R=[],N=34;for(let i=0;i<=N;i++){const t=i/N,a=Math.PI*(1.12-1.24*t),cx=Math.cos(a)*(4.3-.35*Math.sin(Math.PI*t)),cy=11.4+Math.max(-1.6,Math.sin(a)*4.5),r=1.02+.42*Math.pow(Math.abs(2*t-1),3),nx=Math.cos(a),ny=Math.sin(a),ring=[];
        for(let j=0;j<16;j++){const b=j/16*Math.PI*2;ring.push([cx+nx*Math.cos(b)*r,cy+ny*Math.cos(b)*r,Math.sin(b)*r*1.12])}R.push(ring)}K.skin(0,R,I);kb.add(K.build())}
    {const b=new CANNON.Body({mass:0,material:oM});b.addShape(new CANNON.Sphere(6.5));b.position.set(q.x-34,gy+6.4,q.z+22);world.addBody(b)}
    /* plate steel left to rust, like any big piece that lives outdoors */
    {const rust=(m0,k)=>wornM(0x46291b,0x241812,.60,{specular:0x120c08,shininess:8});const cm=rust();g.traverse(o=>{if(o.isMesh&&o!==nm&&o.material&&!Array.isArray(o.material))o.material=cm});nm.material=nm.material.clone();nm.material.color.setScalar(.30)}
    signPost(q.x,q.z+16,gy,'The 230','Drive under the bar',true,0)})();
  /* --- the volcano: basalt cone, a lava lake, three flows and a smoke column --- */
  const VOLC=(function(){const v=VZ.volc,fy=HF.h(v.x,v.z),lavaM=new THREE.MeshBasicMaterial({color:0xff5a1f,side:THREE.DoubleSide});
    const disc=new THREE.Mesh(new THREE.CircleGeometry(v.cr*.85,32).rotateX(-Math.PI/2),lavaM);disc.position.set(v.x,fy+.5,v.z);S.add(disc);
    [.5,2.4,4.3].forEach(a0=>{const pos=[],idx=[];let a=a0,i=0;for(let d=v.cr*.95;d<v.R*.72;d+=2,i++){a+=Math.sin(d*.09+a0)*.035;const cx=v.x+Math.cos(a)*d,cz=v.z+Math.sin(a)*d,w=2.8-1.6*d/v.R,nx=-Math.sin(a)*w,nz=Math.cos(a)*w;
      pos.push(cx+nx,HF.h(cx+nx,cz+nz)+.2,cz+nz,cx-nx,HF.h(cx-nx,cz-nz)+.2,cz-nz);if(i)idx.push((i-1)*2,(i-1)*2+1,i*2,(i-1)*2+1,i*2+1,i*2)}
      const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);S.add(new THREE.Mesh(g,lavaM))});
    const gc=document.createElement('canvas');gc.width=gc.height=64;{const x=gc.getContext('2d'),gr=x.createRadialGradient(32,32,2,32,32,31);gr.addColorStop(0,'rgba(255,130,50,.8)');gr.addColorStop(1,'rgba(255,90,30,0)');x.fillStyle=gr;x.fillRect(0,0,64,64)}
    const glow=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(gc),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:.16}));glow.scale.set(38,24,1);glow.position.set(v.x,fy+7,v.z);S.add(glow);
    return {lavaM,fy,x:v.x,z:v.z,t:0}})();
  /* --- wind turbines along the east ridge --- */
  const TURB=[];[-96,-36,24,84,144].forEach((z,i)=>{const x=234-(i%2)*14;if(zoneHit(x,z,8))return;const y=HF.h(x,z),g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=-Math.PI/2+.25;S.add(g);
    const wm=M(0xc9ccca),TH=56,tw=new THREE.Mesh(new THREE.CylinderGeometry(.95,1.75,TH,18),wm);tw.position.y=TH/2;g.add(tw);const nc=new THREE.Mesh(new THREE.CylinderGeometry(1.05,1.25,7,12).rotateX(Math.PI/2),wm);nc.scale.y=1.05;nc.position.set(0,TH+.9,-.6);g.add(nc);
    const rot=new THREE.Group();rot.position.set(0,TH+.9,3.4);g.add(rot);const hb=new THREE.Mesh(new THREE.SphereGeometry(1.15,14,10),wm);hb.scale.z=1.5;rot.add(hb);
    for(let k=0;k<3;k++){const bg=new THREE.CylinderGeometry(.10,.95,27,8,6);bg.translate(0,14.2,0);const a=bg.attributes.position;for(let q=0;q<a.count;q++){const t=a.getY(q)/27.7,w=Math.min(1,.55+t*3.2),r=.42*(1-t)*(1-t);a.setXYZ(q,a.getX(q)*w*1.25*Math.cos(r)+.25*(1-t),a.getY(q),a.getZ(q)*(.62-.42*Math.min(1,t*4))+a.getX(q)*Math.sin(r)*w)}bg.computeVertexNormals();const b=new THREE.Mesh(bg,wm);b.rotation.z=k*Math.PI*2/3;rot.add(b)}
    staticBox(x,y+10,z,1,10,1);TURB.push({rot,sp:.62+i*.05})});
  /* --- more chaos: a ring of fire over the gap, boulders off the volcano, a shark, fireworks, a speed trap --- */
  const FIRE=(function(){const q=VZ.stunt,gy=HF.h(q.x,q.z),R=3.2,[x,z]=SP(-2,0),g=new THREE.Group();g.position.set(x,gy+6+R+.06,z);g.rotation.y=SAX.ry;S.add(g);
    g.add(new THREE.Mesh(new THREE.TorusGeometry(R,.11,8,56),darkSteel));
    [-1,1].forEach(s=>{const p=new THREE.Mesh(new THREE.BoxGeometry(.35,1.3,.6),M(0x2a2a2a));p.position.set(s*R*.62,-R*.9,0);g.add(p)});
    return {x:g.position.x,y:g.position.y,z:g.position.z,R,ry:SAX.ry,hit:0}})();
  const ROCKS=[];{for(let i=0;i<3;i++){const r=2+i*.4,mesh=new THREE.Mesh(stoneGeo(23+i*8),stoneM);mesh.scale.setScalar(r);mesh.castShadow=!LOW;S.add(mesh);
    const b=new CANNON.Body({mass:500,material:oM});b.addShape(new CANNON.Sphere(r));b.angularDamping=.1;b.sleepSpeedLimit=.4;world.addBody(b);ROCKS.push({mesh,b,r,t:99,a:.3+i*2.1})}}
  /* the boulders start on the volcano, not wherever the physics world was at birth */
  setTimeout(()=>ROCKS.forEach(k=>dropRock(k)),0);
  function dropRock(k){const v=VZ.volc,a=k.a+Math.random()*.7,d=v.cr+4,x=v.x+Math.cos(a)*d,z=v.z+Math.sin(a)*d;k.b.position.set(x,HF.h(x,z)+k.r+1,z);k.b.velocity.set(Math.cos(a)*5,0,Math.sin(a)*5);k.b.angularVelocity.set(0,0,0);k.t=Math.random()*4}
  const TRAP=(function(){const {p,n,tg}=at(.33),g=new THREE.Group();g.position.set(p.x,p.y,p.z);g.rotation.y=Math.atan2(tg.x,tg.z);S.add(g);
    gantry(g,6,6.6,.42);
    const pl=new THREE.Mesh(new THREE.PlaneGeometry(6,.8),printM(label('Speed trap','',1024,140,false),{side:THREE.DoubleSide}));pl.position.set(0,6.3,-.26);pl.rotation.y=Math.PI;g.add(pl);
    return {x:p.x,z:p.z,c:0,best:0}})();
  let fwT=3;
  function WORLD2(dt,now){const t=now/1000;
    UFO.g.visible=Math.hypot(C.position.x-UFO.x,C.position.z-UFO.z)<64;
    const near=(x,z,r)=>Math.hypot(C.position.x-x,C.position.z-z)<r;
    if(near(FIRE.x,FIRE.z,160)){for(let k=0;k<2;k++){const a=Math.random()*6.283;FX.emit(FIRE.x+Math.cos(a)*FIRE.R*Math.cos(FIRE.ry),FIRE.y+Math.sin(a)*FIRE.R,FIRE.z-Math.cos(a)*FIRE.R*Math.sin(FIRE.ry),Math.random()<.5?0xff8a2a:0xffc24a,{life:.55,vy:2.2,s0:.9,s1:2.2,a:.75})}}
    if(near(VZ.volc.x,VZ.volc.z,280))ROCKS.forEach(k=>{k.t+=dt;if(k.t>16||k.b.position.y<-20)dropRock(k);k.mesh.position.copy(k.b.position);k.mesh.quaternion.copy(k.b.quaternion)});
    fwT-=dt;if(fwT<=0&&near(VZ.stunt.x,VZ.stunt.z,300)){fwT=4+Math.random()*4;const x=VZ.stunt.x+(Math.random()-.5)*60,z=VZ.stunt.z+(Math.random()-.5)*60,y=HF.h(x,z)+42+Math.random()*18,col=[0xff5a5a,0x5ad1ff,0xffe15a,0xa6ff6a,0xff8ae0][Math.random()*5|0];
      for(let k=0;k<18;k++){const a=k/18*6.283,e=(Math.random()-.3)*1.2;FX.emit(x,y,z,col,{life:1.7,vx:Math.cos(a)*9,vz:Math.sin(a)*9,vy:e*8,grav:5,s0:1.2,s1:.5,a:.95})}if(near(x,z,120))blip(180+Math.random()*80,.25,.06)}
    if(active&&driving){const cp=car.position,v=chassisB.velocity;
      const fdx=cp.x-FIRE.x,fdz=cp.z-FIRE.z,fal=fdx*SAX.ax+fdz*SAX.az,flt=fdx*SAX.az-fdz*SAX.ax;if(Math.abs(fal)<2.6&&Math.hypot(flt,cp.y-FIRE.y)<FIRE.R+.3&&now-FIRE.hit>3000){FIRE.hit=now;toastMsg('Through the fire');missSet('fire',1);blip(520,.3,.12)}
      TRAP.c=Math.max(0,TRAP.c-dt);if(TRAP.c<=0&&Math.hypot(cp.x-TRAP.x,cp.z-TRAP.z)<7){TRAP.c=4;const kmh=Math.round(Math.hypot(v.x,v.z)*3.6);const nb=kmh>TRAP.best;if(nb)TRAP.best=kmh;toastMsg('Speed trap: '+kmh+' km/h'+(nb?', new best':', best '+TRAP.best));blip(nb?900:600,.15,.08)}}}
  let offD=0,roadU=null,smokeT=0,ufoLift=null;
  function WORLDFX(dt,now){const t=now/1000;SWAY.value=t;
    TURB.forEach(T=>T.rot.rotation.z-=dt*T.sp);
    VOLC.t+=dt;VOLC.lavaM.color.setHSL(.028,.92,.15+.03*Math.sin(VOLC.t*1.3));
    smokeT-=dt;if(smokeT<=0&&Math.hypot(C.position.x-VOLC.x,C.position.z-VOLC.z)<340){smokeT=.35;SMOKE.emit(VOLC.x+(Math.random()-.5)*6,VOLC.fy+4,VOLC.z+(Math.random()-.5)*6,Math.random()<.5?0x77736f:0x8b8782,{life:9,vy:4+Math.random()*2,vx:1.6,vz:.4,s0:7,s1:30,a:.26})}
    {const U=UFO;U.t+=dt;U.g.rotation.y+=dt*.6;U.g.position.y=U.gy+18+Math.sin(U.t*1.1)*.6;U.bm.opacity=.32+.14*Math.sin(U.t*5);if(frameN%14===0)U.lm[0].color.setHex((frameN/14|0)%2?0x8c8672:0x5a4a38)}
    if(active&&driving){const cp=car.position,v=chassisB.velocity,sp2=Math.hypot(v.x,v.z);
      // UFO: lifts you up, spins you round, and puts you back down
      {const U=UFO,dx=cp.x-U.x,dz=cp.z-U.z,d=Math.hypot(dx,dz);
       if(d<6.2&&!U.cool){U.abT+=dt;if(U.abT<3.2)ufoLift=cp.y<U.gy+11?6:0;else{ufoLift=-3;if(cp.y<U.gy+1.6){U.cool=true;ufoLift=null;toastMsg('Returned. Mostly.')}}
         v.x*=.965;v.z*=.965;chassisB.angularVelocity.y+=(1.4-chassisB.angularVelocity.y)*Math.min(1,dt*2);
         if(!U.hit){U.hit=true;toastMsg('Beam me up');blip(300,.5,.1);setTimeout(()=>blip(900,.4,.08),220);missSet('ufo',1)}}
       else{ufoLift=null;if(d>14){U.cool=false;U.hit=false;U.abT=0}}}
      // trampolines
      TRAMP.forEach(T=>{T.c=Math.max(0,T.c-dt);T.b=Math.max(0,T.b-dt*3);T.mat.position.y=.1-T.b*.35;
        if(T.c<=0&&Math.hypot(cp.x-T.x,cp.z-T.z)<2.7&&cp.y<T.y+2.2){v.y=17;T.c=.9;T.b=1;shake=Math.max(shake,.25);blip(420,.18,.1);setTimeout(()=>blip(840,.2,.08),80);
          for(let k=0;k<6;k++)FX.emit(T.x,T.y+.4,T.z,0xd8d2c4,{life:.8,vy:2,vx:(Math.random()-.5)*4,vz:(Math.random()-.5)*4,s0:.6,s1:2.4,a:.35})}});
      // too hot
      if(Math.hypot(cp.x-VOLC.x,cp.z-VOLC.z)<VZ.volc.cr*.85&&cp.y<VOLC.fy+2.5){toastMsg('Too hot. Back to the road.');resetCar()}
      // bowling: wait for a roll, let it settle, count, show it, re-rack
      if(BOWL){const B=BOWL,bb=B.ball,bs=Math.hypot(bb.velocity.x,bb.velocity.z),al=B.along(bb.position.x,bb.position.z);
        if(bs>.15&&bb.position.y<B.home.y+.4)bb.angularVelocity.set(bb.velocity.z/B.R,0,-bb.velocity.x/B.R);
        if(B.st===0){if(bs>1.2||(frameN%10===0&&pinsDown()>0)){B.st=1;B.t=now;B.slow=0}}
        else if(B.st===1){B.slow=bs<.5?B.slow+dt:0;if(al>B.s1-2||B.slow>1.4||now-B.t>16000||bb.position.y<-4){B.st=2;B.t=now}}
        else if(B.st===2){if(now-B.t>2600){const n=pinsDown();B.rolls++;B.last=n;B.best=Math.max(B.best,n);
            if(n===10){B.strikes++;toastMsg('Strike. All ten down.');blip(660,.2,.12);setTimeout(()=>blip(880,.25,.12),120);setTimeout(()=>blip(1320,.4,.1),240);shake=Math.max(shake,.25)}
            else if(n===0)toastMsg('Gutter ball, 0 pins');else{toastMsg(n+(n===1?' pin':' pins')+' down'+(n>=8?', so close':''));blip(520+n*30,.18,.1)}
            if(n>0)missSet('strike',n);drawBowl();B.st=3;B.t=now}}
        else if(B.st===3){if(now-B.t>2400&&rackBowl()){B.st=0}}}
      // tyre smoke, dirt spray, splashes
      if(frameN%4===0){const rn=roadNear(cp.x,cp.z);offD=rn.d;roadU=rn.branch?null:rn.u}
      for(let i=2;i<4;i++){const w=veh.wheelInfos[i],rr=w.raycastResult;if(!w.isInContact||!rr||!rr.hitPointWorld)continue;const hp=rr.hitPointWorld;
        if(sub>.05){if(sp2>2&&Math.random()<.5)FX.emit(hp.x,hp.y+.3,hp.z,0xdcecf2,{life:.8,vy:3+Math.random()*2,vx:(Math.random()-.5)*2,vz:(Math.random()-.5)*2,grav:9,s0:.5,s1:1.7,a:.55});continue}
        const slide=sp2>4&&(w.skidInfo<.75||(key.h&&sp2>5)),tp=tyreAt(i,hp),tx=tp.x,ty=tp.y,tz=tp.z,J=q=>(Math.random()-.5)*q;
        if(slide&&offD<7.5){let nq=dt*(LOW?22:62);while(nq>Math.random()){nq--;FX.emit(tx+J(.3),ty+.16,tz+J(.3),0xd9d7d3,{life:1.5+Math.random()*1.1,vy:.55+Math.random()*.5,vx:v.x*.22+J(1.1),vz:v.z*.22+J(1.1),s0:.5,s1:2.8+Math.random()*1.8,a:.36,gy:ty-.03})}}
        else if(offD>6.5&&sp2>5){let nq=dt*Math.min(LOW?14:40,sp2*1.9);while(nq>Math.random()){nq--;FX.emit(tx+J(.35),ty+.12,tz+J(.35),Math.random()<.5?0xcdbb98:0xb8a481,{life:1.1+Math.random()*.9,vy:.5+Math.random()*.7,vx:v.x*.3+J(1.3),vz:v.z*.3+J(1.3),grav:.25,s0:.45,s1:2.2+Math.random()*1.5,a:.34*Math.min(1,sp2/15),gy:ty-.03})}}}}
    FX.upd(dt);SMOKE.upd(dt)}
  /* ---------- ramp yard: three jumps down the side spur, for the ramp-rally mission.
     The yard sits on top of the Platform hill, not at ground level, so every prop here
     is based off BR_H instead of the 0 the playground's props assume. */
  const RAMPS=[{x:RAMPYARD.x-6,z:RAMPYARD.z-5,ry:0},{x:RAMPYARD.x+6,z:RAMPYARD.z+1,ry:Math.PI/2},{x:RAMPYARD.x-1,z:RAMPYARD.z+9,ry:Math.PI}];
  RAMPS.forEach((r,i)=>{r.id=i;ramp(r.x,r.z,r.ry,.22,BR_H)});
  const rampHit=new Set();
  await onStage(5);
  /* ---------- woodland: two species, clustered into copses, all instanced ---------- */
  const treePts=[],TREES=readTrees(await TREEBUF),TREE_H=[12,16.3,15.5,23,16];
  /* which tree stands where: mostly spruce in the open, firs and pines in the woods */
  const treeKind=(x,z,t)=>{const h=hash2(x*.37+5,z*.37-3);return t?(TREES.length?1+Math.floor(h*37)%4:0):(h<.72||!TREES.length?0:1+Math.floor(h*41)%4)},treeS=(k,s)=>k===0?.52+.42*s:.44+.34*s;
  (function(){
    let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
    const okSpot=(x,z,minRoad)=>{if(zoneHit(x,z,6))return false;
      if(roadNear(x,z).d<minRoad)return false;
      if((x-POND.x)**2+(z-POND.z)**2<(POND.r+6)**2)return false;
      if((x-PG.x)**2+(z-PG.z)**2<24*24)return false;
      if(PADS.some(p=>(p.x-x)**2+(p.z-z)**2<p.r*p.r))return false;
      const h=HF.h(x,z);if(h<.35)return false;
      if(HF.slope(x,z)>1.35)return false;
      return true};
    // copses first, then loners, so the woods clump the way real ones do
    const centres=[];let tries=0;
    while(centres.length<55&&tries<2600){tries++;const x=(rnd()-.5)*(360*MK*LAND),z=(rnd()-.5)*(360*MK*LAND);if(okSpot(x,z,26))centres.push([x,z])}
    centres.forEach(([cx,cz])=>{const n=7+(rnd()*11|0);
      for(let i=0;i<n;i++){const a=rnd()*6.283,r=rnd()*18+2,x=cx+Math.cos(a)*r,z=cz+Math.sin(a)*r;
        if(!okSpot(x,z,13))continue;treePts.push([x,z,.78+rnd()*.85,rnd()<.62?0:1,rnd()*6.283])}});
    tries=0;while(treePts.length<460&&tries<14000){tries++;const x=(rnd()-.5)*(368*MK*LAND),z=(rnd()-.5)*(368*MK*LAND);
      if(!okSpot(x,z,13))continue;treePts.push([x,z,.7+rnd()*.8,rnd()<.5?0:1,rnd()*6.283])}
    /* deeper woods away from the road, saplings along their edges: seen, never touched */
    const more=[],young=[];{let g=0;const lim=(WS-6)*2,wood=(x,z)=>noise2(x*.0125+3,z*.0125-7)*.72+noise2(x*.041-9,z*.041+4)*.28;
      while(more.length<(LOW?260:1150)&&g++<26000){const x=(rnd()-.5)*lim,z=(rnd()-.5)*lim;if(wood(x,z)<.53+.10*rnd())continue;if(!okSpot(x,z,44)||HF.slope(x,z)>1.05)continue;more.push([x,z,.6+rnd()*.95,rnd()<.42?0:1,rnd()*6.283])}
      g=0;while(young.length<(LOW?0:420)&&g++<9000){const q=(rnd()<.6?treePts:more)[rnd()*(rnd()<.6?treePts:more).length|0];if(!q)continue;const a=rnd()*6.283,r=2+rnd()*9,x=q[0]+Math.cos(a)*r,z=q[1]+Math.sin(a)*r;if(okSpot(x,z,8.5))young.push([x,z,-.9+rnd()*.55,0,rnd()*6.283,1])}}
    const ALL=treePts.concat(more,young).map(([x,z,s,t,ry,y])=>{const k=y?0:treeKind(x,z,t);return {x,z,k,s:treeS(k,s),ry}});
    const NK=5,PV=8,pic=new THREE.WebGLRenderTarget(LOW?512:1280,LOW?640:1600,{generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter}),PU={value:pic.texture};pic.texture.anisotropy=4;
    const spruceM=leafMat('spruce'),uNear={value:85},farM=leafMat('spruce',PU,uNear);leafDepth.alphaMap=WU.tL.value;
    lookHooks.push({frame:()=>[spruceM,farM].forEach(m=>m.color.copy(leafM.color))});
    const one=q=>joinG(q.leaf,barkOn(q.wood)),KIND=[];
    for(let k=0;k<NK;k++){const q=k?TREES[k-1]:null;if(k&&!q){KIND.push(null);continue}
      const near=q?scanTree(q):spruceGeo(27,6,9,2,1,1.12),mid=q?scanTree(q,1):spruceGeo(18,5,5,1,1,1.3);
      near.leaf.computeBoundingBox();KIND.push({k,near,mid:one(mid),m:spruceM,H:near.leaf.boundingBox.max.y+.1,L:ALL.filter(a=>a.k===k)})}
    /* eight pictures round every tree for the far stage: brightness, mask, hue, same as the atlas */
    {const ps=new THREE.Scene(),cam=new THREE.OrthographicCamera(-1,1,1,0,-30,30),cc=R.getClearColor(new THREE.Color()),ca=R.getClearAlpha(),vs='attribute vec2 aT;varying vec2 u,t;varying vec3 n;void main(){u=uv;t=aT;n=normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
     const pl=new THREE.ShaderMaterial({uniforms:{t0:WU.tL},side:THREE.DoubleSide,vertexShader:vs,fragmentShader:'uniform sampler2D t0;varying vec2 u,t;varying vec3 n;void main(){vec4 q=texture2D(t0,u,-1.);if(q.g<.42)discard;gl_FragColor=vec4(min(1.,q.r*t.x*(.80+.35*n.y)*1.15),1.,q.b,1.);}'}),
       pw=new THREE.ShaderMaterial({uniforms:{t0:WU.tB},vertexShader:vs,fragmentShader:'uniform sampler2D t0;varying vec2 u;varying vec3 n;void main(){gl_FragColor=vec4(texture2D(t0,u).b*.62,1.,1.,1.);}'});
     const old=R.getRenderTarget(),w=pic.width/PV,h=pic.height/NK,ac=R.autoClear;R.setClearColor(0x660066,1);R.setRenderTarget(pic);R.clear();R.autoClear=false;
     KIND.forEach((K,i)=>{if(!K)return;const a=new THREE.Mesh(K.near.leaf,pl),b=new THREE.Mesh(K.near.wood,pw),W=K.H/4;ps.add(a,b);cam.left=-W;cam.right=W;cam.top=K.H;cam.bottom=0;cam.updateProjectionMatrix();
       for(let v=0;v<PV;v++){a.rotation.y=b.rotation.y=v*Math.PI/4-Math.PI/2;pic.viewport.set(v*w,i*h,w,h);R.setRenderTarget(pic);R.render(ps,cam)}ps.remove(a,b)});
     pic.viewport.set(0,0,pic.width,pic.height);R.autoClear=ac;R.setRenderTarget(old);R.setClearColor(cc,ca)}
    const o=new THREE.Object3D();
    KIND.forEach(k=>{if(!k)return;const n=k.L.length;k.mx=k.L.map(({x,z,s,ry})=>{o.position.set(x,HF.h(x,z)-.06,z);o.scale.set(s,s*(.94+.12*((ry*7)%1)),s);o.rotation.set(Math.sin(ry*3)*.02,ry,Math.cos(ry*5)*.02);o.updateMatrix();return o.matrix.clone()});
      const im=(g,m,sh)=>{const q=new THREE.InstancedMesh(g,m,Math.max(1,n));q.frustumCulled=false;q.castShadow=!LOW;q.receiveShadow=!LOW&&sh===1;if(sh===2)q.customDepthMaterial=leafDepth;q.count=0;S.add(q);return q};
      k.im=[[im(k.near.leaf,k.m,2),im(k.near.wood,barkM,1)],[im(k.mid,k.m,2)]]});
    /* every tree in sight past the near ones, valley and mountainsides together, in one draw */
    {const F=[];ALL.forEach(a=>{if(KIND[a.k])F.push([a.x,HF.h(a.x,a.z)-.1,a.z,a.s,a.k,a.ry])});
     const r=PRND(4711),want=F.length+(LOW?700:5200);let g=0;while(F.length<want&&g++<want*30){const q=WOODS[r()*WOODS.length|0],x=q[0]+(r()-.5)*26,z=q[2]+(r()-.5)*26;if(Math.max(Math.abs(x),Math.abs(z))<WS+2)continue;if(noise2(x*.011+3,z*.011-7)*.7+noise2(x*.043,z*.043)*.3<.42+.16*r())continue;let k=r()<.55?0:TREES.length?1+(r()*4|0):0;F.push([x,q[1]-1.4,z,(k?.62:.85)+r()*.5,k,r()*6.283])}
     const gm=new THREE.InstancedBufferGeometry(),aP=new Float32Array(F.length*4),aQ=new Float32Array(F.length*4);F.forEach(([x,y,z,s,k,ry],i)=>{aP.set([x,y,z,s*KIND[k].H],i*4);aQ.set([k,ry,.5,r()],i*4)});
     gm.setAttribute('position',new THREE.Float32BufferAttribute([-1,0,0,1,0,0,-1,1,0,1,1,0],3));gm.setAttribute('normal',new THREE.Float32BufferAttribute([0,1,0,0,1,0,0,1,0,0,1,0],3));gm.setAttribute('uv',new THREE.Float32BufferAttribute([0,0,1,0,0,1,1,1],2));gm.setAttribute('aT',new THREE.Float32BufferAttribute([1,0,1,0,1,0,1,0],2));gm.setIndex([0,1,2,1,3,2]);
     gm.setAttribute('aP',new THREE.InstancedBufferAttribute(aP,4));gm.setAttribute('aQ',new THREE.InstancedBufferAttribute(aQ,4));gm.instanceCount=F.length;const fm=new THREE.Mesh(gm,farM);fm.frustumCulled=false;fm.name='far trees';S.add(fm)}
    let lf=0;lookHooks.push({frame:(all,dt,f)=>{if(!all&&lf++%8)return;const cx=C.position.x,cz=C.position.z,n1=LOW?12:lookCfg.lite?lookCfg.map>1000&&lookCfg.grass>.2?32:9:46,n2=LOW?55:lookCfg.lite?lookCfg.grass>.2?78:38:120;uNear.value=n2;
      KIND.forEach(k=>{if(!k)return;const c=[0,0];k.L.forEach((q,i)=>{const dx=q.x-cx,dz=q.z-cz,d=Math.hypot(dx,dz);if(d>n2*1.05||d>34&&dx*f.x+dz*f.z<-6)return;const l=d<n1*(.5+.5*Math.min(1,q.s*1.6))?0:1;k.im[l].forEach(m=>m.setMatrixAt(c[l],k.mx[i]));c[l]++});
        k.im.forEach((L,l)=>L.forEach(q=>{q.count=c[l];q.visible=c[l]>0;q.instanceMatrix.needsUpdate=true}))})}});
    // only the roadside trees need to be solid; the rest are scenery and cost nothing
    treePts.forEach(([x,z,s])=>{if(roadNear(x,z).d<42)staticBox(x,HF.h(x,z)+1.2,z,.34,1.2,.34)});
    // low scrub, one draw call, to stop the ground reading as bare polygons
    if(!LOW){const B=[];let t2=0;
      while(B.length<480&&t2<20000){t2++;const x=(rnd()-.5)*(372*MK*LAND),z=(rnd()-.5)*(372*MK*LAND);if(zoneHit(x,z,3))continue;
        if(roadNear(x,z).d<5.5)continue;
        if((x-POND.x)**2+(z-POND.z)**2<(pondR(x,z)*1.02)**2)continue;
        if(HF.h(x,z)<-.15||HF.slope(x,z)>1.5)continue;
        B.push([x,z,.55+rnd()*.8,rnd()*6.283])}
      scatter(bushGeo(),leafMat('bush'),B,(o,[x,z,s,ry])=>{o.position.set(x,HF.h(x,z)-.06,z);o.scale.set(s*1.25,s*(.85+.3*Math.sin(ry)),s*1.25);o.rotation.set(0,ry,0)},{receiveShadow:true,reach:110})}
  })();
  /* ---------- gold rings (the ring-run mission) ---------- */
  const ringPts=[];{let seed=91;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;let tries=0;
    while(ringPts.length<6&&tries<5000){tries++;const x=(rnd()-.5)*(250*MK),z=(rnd()-.5)*(250*MK);
      if(roadNear(x,z).d<15)continue;
      if((x-POND.x)**2+(z-POND.z)**2<(POND.r+8)**2)continue;if((x-PG.x)**2+(z-PG.z)**2<24*24)continue;
      if(PADS.some(p=>(p.x-x)**2+(p.z-z)**2<(p.r+6)**2))continue;
      if(ringPts.some(q=>(q[0]-x)**2+(q[1]-z)**2<30*30))continue;
      if(HF.h(x,z)<.2||HF.slope(x,z)>.85)continue;
      ringPts.push([x,z])}}
  const ringM=new THREE.MeshStandardMaterial({color:LC(0xb08a45),metalness:.85,roughness:.34});
  const rings=ringPts.map((p,i)=>{const y=HF.h(p[0],p[1]);const g=new THREE.Group();g.position.set(p[0],y,p[1]);S.add(g);
    const ring=new THREE.Mesh(new THREE.TorusGeometry(2.05,.05,10,64),ringM);ring.position.y=2.0;ring.castShadow=!LOW;g.add(ring);
    [-1,1].forEach(s=>{const f=new THREE.Mesh(new THREE.BoxGeometry(.07,.07,1.1),darkSteel);f.position.set(s*.42,.03,0);g.add(f)});const ring2=new THREE.Object3D();g.rotation.y=i*1.1;
    g.visible=false;
    return {i,pos:g.position,ring,ring2,g,done:false}});
  let ringIdx=0;
  /* ---------- missions ---------- */
  const MSAVE=(()=>{try{return JSON.parse(localStorage.getItem('sl_miss')||'{}')}catch(e){return{}}})();
  const LAP_TARGET=Math.round(80000*MK/1000)*1000;
  const MISSIONS=[
    {id:'rings',name:'Ring run',hint:'Drive through all six gold rings',goal:6},
    {id:'plates',name:'Load the bar',hint:'Drive through all 24 weight plates on the road',goal:24},
    {id:'cones',name:'Cone slalom',hint:'Knock over seven cones at the playground',goal:7},
    {id:'swim',name:'Take it swimming',hint:'Drive into the pond and wade through',goal:1},
    {id:'air',name:'Send it',hint:'Catch a full second of air off a ramp',goal:1},
    {id:'ramps',name:'Ramp rally',hint:'Take the side road and launch off all three yard ramps',goal:3},
    {id:'strike',name:'Strike',hint:'Knock down all ten giant pins in the stunt park, north of the loop',goal:10},
    {id:'fire',name:'Ring of fire',hint:'Jump the mega ramp through the ring of fire',goal:1},
    {id:'ufo',name:'Close encounter',hint:'Follow the dirt track west and drive under the UFO',goal:1},
    {id:'story',name:'Read the whole thing',hint:'Pull up at all 13 chapters',goal:13},
    {id:'lap',name:'Hot lap',hint:'Time a lap under '+(LAP_TARGET/1000)+'s',goal:1},
  ];
  MISSIONS.forEach(m=>{m.prog=0;if(MSAVE[m.id]){m.done=true;m.prog=m.goal}});
  let missOn=false;try{missOn=localStorage.getItem('sl_misson')==='1'}catch(e){}
  const missEl=$('#dmiss'),missH=$('#dmissh'),missS=$('#dmisss'),missC=$('#dmissc'),missP=$('#dmissp');
  function missSave(){try{const o={};MISSIONS.forEach(m=>{if(m.done)o[m.id]=1});localStorage.setItem('sl_miss',JSON.stringify(o))}catch(e){}}
  const curMission=()=>MISSIONS.find(m=>!m.done)||null;
  function missUI(){const m=curMission(),n=MISSIONS.filter(x=>x.done).length;
    missC.textContent=n+' of '+MISSIONS.length;
    if(!m){missH.textContent='All missions cleared';missS.textContent='You ate. No crumbs left.';missP.textContent=''}
    else{missH.textContent=m.name;missS.textContent=m.hint;missP.textContent=m.goal>1?Math.min(m.prog,m.goal)+' of '+m.goal:''}
    missEl.classList.add('fresh');clearTimeout(missEl._t);missEl._t=setTimeout(()=>missEl.classList.remove('fresh'),6500);
    rings.forEach((r,i)=>{r.g.visible=missOn&&!!m&&m.id==='rings'&&i===ringIdx&&!r.done})}
  function missSet(id,v){const m=MISSIONS.find(x=>x.id===id);if(!m||m.done)return;
    if(v<=m.prog)return;m.prog=v;
    if(m.prog>=m.goal){m.done=true;missSave();if(!missOn)return;blip(680,.3,.13);toastMsg('Mission done: '+m.name);
      const nx=curMission();if(nx)setTimeout(()=>toastMsg('Next up: '+nx.name),1900);else setTimeout(()=>toastMsg('Every mission cleared. Built different.'),1900)}
    else if(missOn)blip(560,.16,.1);
    missUI()}
  missUI();
  {const mb=$('#dmissb'),L=()=>lab(mb,missOn?'Hide side missions':'Side missions');L();mb.onclick=()=>{missOn=!missOn;try{localStorage.setItem('sl_misson',missOn?'1':'0')}catch(e){}missEl.classList.toggle('on',missOn);L();missUI()}}
  /* ---------- circuit: the road is a closed loop, so it is also a race track ---------- */
  const TLEN=curve.getLength();
  const lapEl=$('#dlap'),lapT=$('#dlapt'),lapN=$('#dlapn'),lapB=$('#dlapb'),lapSecs=$$('#dlap .lsec i');
  const boardEl=$('#dboard'),bdList=$('#dbdlist'),bdName=$('#dbdname'),bdSave=$('#dbdsave'),bdNote=$('#dbdnote'),raceBtn=$('#drace');
  function fmtT(ms){if(!isFinite(ms)||ms<=0)return '0:00.00';const m=Math.floor(ms/60000),s=Math.floor(ms%60000/1000),c=Math.floor(ms%1000/10);
    return m+':'+String(s).padStart(2,'0')+'.'+String(c).padStart(2,'0')}
  let LAPS=(()=>{try{const a=JSON.parse(localStorage.getItem('sl_laps')||'[]');return Array.isArray(a)?a:[]}catch(e){return[]}})();
  let raceMode=false,lapArmed=false,lapStart=0,lapProg=0,lapNo=0,lapVoid=false,offT=0,lapU=0,lapInit=false,
      bestMs=LAPS.reduce((a,l)=>Math.min(a,l.ms||Infinity),Infinity),lastMs=0,pendingMs=0,remoteRows=null;
  const cfg=()=>(window.SL_CFG||{});
  const backendReady=()=>{const u=cfg().SCRIPT_URL||'';return /^https:\/\//.test(u)&&!/PASTE_/.test(u)};
  function startRace(){
    if(raceMode){stopRace();return}
    raceMode=true;lapArmed=true;lapVoid=false;lapProg=0;lapNo=0;lapInit=false;offT=0;
    lapEl.classList.add('on');lapEl.classList.remove('void','best');lab(raceBtn,'Stop timing');
    lapT.textContent='0:00.00';lapN.textContent='Cross the line';lapB.textContent='Best '+fmtT(bestMs);
    toastMsg('Timing armed. Cross the start gate to begin.');blip(700,.14)}
  function stopRace(){raceMode=false;lapArmed=false;lapEl.classList.remove('on');lab(raceBtn,'Time a lap')}
  function lapRow(l,me){return '<li class="'+(me?'me pend':'')+'"><span class="p">'+l.p+'</span><span><span class="n">'+
    String(l.n||'Anon').replace(/[<>&]/g,'')+'</span> <span class="v">'+String(l.veh||'').replace(/[<>&]/g,'')+'</span></span><span class="t">'+fmtT(l.ms)+'</span></li>'}
  function renderBoard(){
    const base=(remoteRows&&remoteRows.length?remoteRows:LAPS).slice();
    const saved=LAPS.some(l=>l.ms===pendingMs);
    // the lap you just set shows straight away, marked unsaved until you put a name to it
    if(pendingMs&&!saved)base.push({n:(function(){try{return localStorage.getItem('sl_name')||'You'}catch(e){return 'You'}})(),ms:pendingMs,veh:V.label,pend:true});
    const rows=base.sort((a,b)=>a.ms-b.ms).slice(0,8);
    bdList.innerHTML=rows.length?rows.map((l,i)=>lapRow(Object.assign({p:i+1},l),!!l.pend)).join('')
      :'<li class="em">No laps yet. Hit \u201cTime a lap\u201d, cross the start gate and go round once.</li>';
    bdNote.textContent=pendingMs&&!saved?('Your last lap: '+fmtT(pendingMs)+'. Add a name and save it.')
      :(backendReady()?'Times are shared with everyone who plays this track.':'Times are kept on this device. The shared board switches on once the endpoint is set.')}
  async function pullBoard(){if(!backendReady())return;
    try{const r=await fetch(cfg().SCRIPT_URL+'?board=1',{method:'GET'});const d=await r.json();
      if(d&&Array.isArray(d.laps)){remoteRows=d.laps.filter(l=>l&&isFinite(l.ms));renderBoard()}}catch(e){}}
  /* This used to report success the moment the request came back at all, without ever
     looking at what the server said. The sheet could reply "implausible lap" and the
     button would still say Saved, so a time that never reached the board looked like it
     had. Read the answer and tell the truth about it. */
  async function pushLap(entry){if(!backendReady())return false;
    try{const r=await fetch(cfg().SCRIPT_URL,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},
      body:JSON.stringify({key:cfg().SECRET_KEY,type:'lap',name:entry.n,ms:entry.ms,vehicle:entry.veh,at:new Date().toISOString()})});
      const t=await r.text();let d={};try{d=JSON.parse(t)}catch(e){}
      return !!(r.ok&&d.ok!==false)}catch(e){return false}}
  function openBoard(){boardEl.classList.add('on');try{bdName.value=localStorage.getItem('sl_name')||''}catch(e){}
    bdSave.disabled=!pendingMs;renderBoard();pullBoard()}
  function closeBoard(){boardEl.classList.remove('on')}
  raceBtn.onclick=startRace;$('#dboardb').onclick=openBoard;$('#dboardx').onclick=closeBoard;
  boardEl.addEventListener('click',e=>{if(e.target===boardEl)closeBoard()});
  bdSave.onclick=async()=>{if(!pendingMs)return;
    const nm=(bdName.value||'').trim().slice(0,14)||'Anon';try{localStorage.setItem('sl_name',nm)}catch(e){}
    const entry={n:nm,ms:pendingMs,veh:V.label,at:Date.now()};
    LAPS.push(entry);LAPS.sort((a,b)=>a.ms-b.ms);LAPS=LAPS.slice(0,8);
    try{localStorage.setItem('sl_laps',JSON.stringify(LAPS))}catch(e){}
    bdSave.disabled=true;bdSave.textContent='Saving';
    const ok=await pushLap(entry);
    /* Either way the time is already in this browser, so say which of the two it is
       rather than claiming the shared board took it when it did not. */
    bdSave.textContent=ok?'Saved':'Saved on this device';
    if(ok)pullBoard();
    renderBoard();setTimeout(()=>{bdSave.textContent='Save my time'},1900)};
  function lapDone(ms){
    lastMs=ms;pendingMs=ms;
    const isBest=ms<bestMs;if(isBest)bestMs=ms;
    lapEl.classList.toggle('best',isBest);
    blip(isBest?880:640,.35,.14);
    toastMsg((isBest?'New best lap: ':'Lap: ')+fmtT(ms));
    if(ms<LAP_TARGET)missSet('lap',1);
    lapB.textContent='Best '+fmtT(bestMs);
    setTimeout(()=>lapEl.classList.remove('best'),2600)}
  /* ---------- start / finish gantry ---------- */
  (function(){const {p,ry,n}=at(0);
    // painted line
    const lw=5.5,cg=document.createElement('canvas');cg.width=512;cg.height=128;const cx=cg.getContext('2d'),im=cx.createImageData(512,128);
    for(let j=0;j<128;j++)for(let i=0;i<512;i++){const k=(j*512+i)*4,w=(Math.floor(i/64)+Math.floor(j/64))%2,n=noise2(i*.035,j*.035)*.55+noise2(i*.21+5,j*.21)*.45,tr=Math.exp(-((((i/512)%.5-.125)/.05)**2))+Math.exp(-((((i/512)%.5-.375)/.05)**2));im.data[k]=w?196:26;im.data[k+1]=w?191:26;im.data[k+2]=w?178:27;im.data[k+3]=255*Math.max(0,Math.min(1,(n-.22-.12*tr)*7))*.94}
    cx.putImageData(im,0,0);const lt=new THREE.CanvasTexture(cg);lt.encoding=THREE.sRGBEncoding;lt.anisotropy=8;
    const line=new THREE.Mesh(new THREE.PlaneGeometry(lw,1.4),new THREE.MeshLambertMaterial(Object.assign({map:lt,transparent:true,depthWrite:false},PO(-3,-5))));line.receiveShadow=true;
    line.rotation.set(-Math.PI/2,0,-ry);line.position.set(p.x,p.y+.15,p.z);S.add(line);
    const g=new THREE.Group();g.position.set(p.x,p.y,p.z);g.rotation.y=ry;S.add(g);
    /* one mast on the left with an arm out over the road, so nothing stands in front of chapter 1's boards */
    {const post=new THREE.Mesh(new THREE.BoxGeometry(.24,7.6,.24),ink);post.position.set(4.6,3.8,0);post.castShadow=!LOW;g.add(post);const foot=new THREE.Mesh(new THREE.BoxGeometry(.9,.12,.9),ink);foot.position.set(4.6,.1,0);g.add(foot);
      const arm=new THREE.Mesh(new THREE.BoxGeometry(7.6,.12,.12),ink);arm.position.set(.9,7.5,0);arm.castShadow=!LOW;g.add(arm);staticBox(p.x+Math.cos(ry)*4.6,p.y+3,p.z-Math.sin(ry)*4.6,.2,3,.2)}
    const top=new THREE.Mesh(new THREE.BoxGeometry(6.2,.95,.2),ink);top.position.y=6.85;g.add(top);
    const lab=new THREE.Mesh(new THREE.PlaneGeometry(5.9,.8),printM(label('Start and finish','',1024,139,false)));
    lab.position.set(0,6.85,.12);g.add(lab);const l2=lab.clone();l2.rotation.y=Math.PI;l2.position.z=-.12;g.add(l2)})();
  /* ---------- traffic lights ----------
     Placed between chapters and clear of the two overtaking stretches, so they never
     hold a car up in the middle of a story beat or fight the overtake logic. The AI
     reads them: amber and red both bring a car down to a stop a few metres short of
     the line, and it pulls away again when the light goes green. You are not forced
     to stop — this is a story road, not a driving test — but the traffic behaves. */
  const LIGHTS=[{u:.185,off:0},{u:.545,off:9.5}];
  const L_CYCLE=20,L_GREEN=11,L_AMBER=2;
  const lightPhase=(L,ts)=>{if(rideOn)return 0;const t=((ts+L.off)%L_CYCLE+L_CYCLE)%L_CYCLE;
    return t<L_GREEN?0:t<L_GREEN+L_AMBER?1:2};   // 0 green, 1 amber, 2 red
  (function(){
    const housing=M(0x17181c);
    LIGHTS.forEach(L=>{
      const q=faceAt(L.u,1,7,14);
      const g=new THREE.Group();g.position.set(q.x,q.y,q.z);g.rotation.y=q.ry;S.add(g);
      const pole=new THREE.Mesh(new THREE.CylinderGeometry(.075,.10,4.4,12),steelM);pole.position.y=2.2;g.add(pole);
      const box=new THREE.Mesh(new THREE.BoxGeometry(.52,1.34,.34),housing);box.position.set(0,4.15,.1);g.add(box);
      const hood=new THREE.Mesh(new THREE.BoxGeometry(.6,.08,.42),housing);hood.position.set(0,4.86,.14);g.add(hood);
      // top to bottom: red, amber, green
      L.lamps=[0,1,2].map(k=>{
        const m=new THREE.MeshBasicMaterial({color:0x201f1c,fog:true});
        const s=new THREE.Mesh(new THREE.SphereGeometry(.14,10,8),m);
        s.position.set(0,4.58-k*.42,.28);g.add(s);return m});
      staticBox(q.x,q.y+2,q.z,.17,2,.17);
      CULL.push(g)})})();
  const L_ON=[0xe0352b,0xf0a828,0x35c05a],L_OFF=[0x2c1512,0x2b2412,0x13291a];
  function updLights(ts){for(let i=0;i<LIGHTS.length;i++){const L=LIGHTS[i],ph=lightPhase(L,ts);
    for(let k=0;k<3;k++)L.lamps[k].color.setHex(ph===k?L_ON[k]:L_OFF[k])}}
  await onStage(6);
  /* ---------- car models ----------
     The cars are modelled offline (docs/CARS.md) and shipped as one small binary: half a body per
     model, mirrored here. Each vertex carries its baked ambient occlusion and a material id, so
     everything that is not paint, glass or a lamp is a single mesh and a car is a handful of draws. */
  /*      gloss      satin      gap       metal     inner     seat      liner     mirror    tyre      rim       disc      caliper   bolt */
  const CARLUT={2:[.012,.22,0],3:[.026,.62,0],4:[.003,.9,0],10:[.62,.16,1],12:[.018,.75,0],13:[.03,.6,0],15:[.010,.92,0],14:[.75,.04,1],20:[.014,.80,0],21:[.028,.30,.6],22:[.66,.20,1],23:[.012,.35,0],24:[.34,.30,1],25:[.03,.4,0],
    /* the concept: black panel, black plastic, machinery, cabin, handles, dark rim, cut rim */
    30:[.010,.13,0],31:[.012,.50,0],32:[.05,.55,.5],33:[.016,.62,0],34:[.27,.40,1],36:[.12,.27,1]};
  function carBin(buf){const n=new Uint32Array(buf,0,1)[0],head=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,4,n))),B=4+n,out={};
    head.forEach(m=>{const parts=out[m.n]={};m.p.forEach(([g,nv,ni,off])=>{let o=B+off;const q=new Uint16Array(buf,o,nv*3);o+=nv*6;const oc=new Int16Array(buf,o,nv*2);o+=nv*4;const id=new Uint16Array(buf,o,ni);o+=ni*2;
        const ao=new Uint8Array(buf,o,nv),mt=g==='gloss'?new Uint8Array(buf,o+nv,nv):null,k=m.w?1:2,P=new Float32Array(nv*3*k),N=new Float32Array(nv*3*k),A=new Float32Array(nv*k),V=new Float32Array(nv*3*k),I=new Uint32Array(ni*k),U=g==='plate'?new Float32Array(nv*2*k):null;
        for(let i=0;i<nv;i++){for(let c=0;c<3;c++)P[i*3+c]=q[i*3+c]*m.s+m.o[c];let x=oc[i*2]/32767,y=oc[i*2+1]/32767,z=1-Math.abs(x)-Math.abs(y);if(z<0){const t=x;x=(1-Math.abs(y))*(t>=0?1:-1);y=(1-Math.abs(t))*(y>=0?1:-1)}
          const l=Math.hypot(x,y,z)||1;N[i*3]=x/l;N[i*3+1]=y/l;N[i*3+2]=z/l;A[i]=ao[i]/255;const L=mt&&CARLUT[mt[i]]||[1,.3,0];V[i*3]=L[0];V[i*3+1]=L[1];V[i*3+2]=L[2];
          if(k>1){const j=nv+i;P[j*3]=-P[i*3];P[j*3+1]=P[i*3+1];P[j*3+2]=P[i*3+2];N[j*3]=-N[i*3];N[j*3+1]=N[i*3+1];N[j*3+2]=N[i*3+2];A[j]=A[i];V.copyWithin(j*3,i*3,i*3+3)}}
        I.set(id);if(k>1)for(let i=0;i<ni;i+=3){I[ni+i]=nv+id[i];I[ni+i+1]=nv+id[i+2];I[ni+i+2]=nv+id[i+1]}
        const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.BufferAttribute(P,3));G.setAttribute('normal',new THREE.BufferAttribute(N,3));G.setAttribute('cAO',new THREE.BufferAttribute(A,1));
        if(U){for(let i=0;i<nv*k;i++){const s=P[i*3+2]>0?1:-1;U[i*2]=.5+s*P[i*3]/.51}
          const mid={1:[9,-9],'-1':[9,-9]};for(let i=0;i<nv*k;i++){const s=P[i*3+2]>0?1:-1,y=P[i*3+1];mid[s][0]=Math.min(mid[s][0],y);mid[s][1]=Math.max(mid[s][1],y)}
          for(let i=0;i<nv*k;i++){const s=P[i*3+2]>0?1:-1;U[i*2+1]=(P[i*3+1]-mid[s][0])/(mid[s][1]-mid[s][0])}G.setAttribute('uv',new THREE.BufferAttribute(U,2))}
        else G.setAttribute('cMat',new THREE.BufferAttribute(V,3));
        G.setIndex(new THREE.BufferAttribute(I,1));G.computeBoundingSphere();parts[g]=G})});return out}
  /* occlusion darkens what the sky lights and reflects, never the lamps; cMat carries (grey, roughness, metalness) */
  function carShade(m,multi){m.onBeforeCompile=s=>{
      s.vertexShader='\nattribute float cAO;varying float vAO;'+(multi?'attribute vec3 cMat;varying vec3 vMat;':'')+'\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvAO=cAO;'+(multi?'vMat=cMat;':''));
      s.fragmentShader='varying float vAO;'+(multi?'varying vec3 vMat;':'')+'\n'+s.fragmentShader.replace('#include <aomap_fragment>','reflectedLight.indirectDiffuse*=vAO;reflectedLight.indirectSpecular*=smoothstep(.08,.85,vAO);reflectedLight.directDiffuse*=smoothstep(-.15,.45,vAO);reflectedLight.directSpecular*=smoothstep(.1,.6,vAO);');
      if(multi)s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>','diffuseColor.rgb*=vMat.x;').replace('#include <roughnessmap_fragment>','float roughnessFactor=vMat.y;').replace('#include <metalnessmap_fragment>','float metalnessFactor=vMat.z;')};
    m.customProgramCacheKey=()=>multi?'carM':'carA';return m}
  const carPaint=(hex,o,cc)=>{if(cc&&!LOW){const c=new THREE.Color(hex).convertSRGBToLinear(),met=Math.max(c.r,c.g,c.b)<.55;return ccShade(new THREE.MeshPhysicalMaterial(Object.assign({color:met?c.multiplyScalar(1.15):c,metalness:met?.72:.12,roughness:met?.36:.5,clearcoat:1,clearcoatRoughness:.04},o)),{flake:met?.07:0})}const c=new THREE.Color(hex).convertSRGBToLinear();return carShade(LOW?new THREE.MeshStandardMaterial(Object.assign({color:c,metalness:.25,roughness:.28},o)):new THREE.MeshPhysicalMaterial(Object.assign({color:c,metalness:0,roughness:.55,reflectivity:.2,clearcoat:1,clearcoatRoughness:.02,envMapIntensity:1.35},o)))};
  const carPartM=carShade(new THREE.MeshStandardMaterial({color:0xffffff}),true);
  const carGlaM=ccShade(new THREE.MeshStandardMaterial({color:0x040506,metalness:0,roughness:.03,transparent:true,opacity:.86,depthWrite:false}),{glass:1});
  const carLensM=carShade(new THREE.MeshStandardMaterial({color:0x0a0b0c,metalness:0,roughness:.03,transparent:true,opacity:.16,depthWrite:false}));
  const carRed=()=>carShade(new THREE.MeshStandardMaterial({color:new THREE.Color(0x5a0508).convertSRGBToLinear(),metalness:0,roughness:.05,transparent:true,opacity:.62,depthWrite:false,emissive:new THREE.Color(1,.004,.012),emissiveIntensity:0}));
  const carPlateTex=txt=>{const c=document.createElement('canvas');c.width=512;c.height=112;const x=c.getContext('2d');x.fillStyle='#f3f3ef';x.fillRect(0,0,512,112);x.strokeStyle='#15161a';x.lineWidth=5;x.strokeRect(7,7,498,98);x.fillStyle='#15161a';x.font='700 84px Arial,Helvetica,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(txt,256,60);
    const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=8;return carShade(new THREE.MeshStandardMaterial({map:t,roughness:.45,metalness:0}))};
  const carPlates=['230  KG','SQUAT','BENCH','PULL'].map(carPlateTex);
  const carEm=(hex,k)=>{const c=new THREE.Color(hex).convertSRGBToLinear();return new THREE.MeshStandardMaterial({color:0x111111,emissive:c,emissiveIntensity:k,roughness:.3})};
  function carBody(name,M){const g=new THREE.Group(),P=CARS[name],mt={paint:M.paint,gloss:carPartM,glass:carGlaM,lens:carLensM,redlens:carRed(),drl:M.head,tail:M.tail,rev:M.rev,plate:M.plate||carPlates[0],mirror:carPartM};
    Object.keys(P).forEach(k=>{const m=new THREE.Mesh(P[k],mt[k]);m.castShadow=!LOW&&(k==='paint'||k==='gloss');m.receiveShadow=!LOW&&(k==='paint'||k==='gloss');m.renderOrder=k==='glass'?3:k==='lens'||k==='redlens'?2:1;
      if(k==='redlens')m.onBeforeRender=()=>{m.material.emissiveIntensity=Math.max(0,M.tail.emissiveIntensity-1.2)*.3}; /* the whole cover lights up with the lamps behind it */
      g.add(m)});return g}
  /* w turns with the steering, spin with the road; the caliper stays put */
  function carWheel(M,sx,r,low){const Q=low?'L':'';const w=new THREE.Group();w.rotation.order='YXZ';const spin=new THREE.Group();w.add(spin);const put=(g,m,to)=>{const o=new THREE.Mesh(g,m);o.castShadow=!LOW;o.scale.setScalar(r/.375);if(sx<0)o.rotation.y=Math.PI;o.renderOrder=1;to.add(o);return o};
    put(CARS['wheel'+Q].gloss,carPartM,spin);if(M)put(CARS['cal'+Q].paint,M.paint,w).rotation.x=Math.PI*(sx<0?.08:.92);return {w,spin}}
  const CARS=carBin(await CARBUF);
  /* the traffic wheels came with a coarse tyre: keep their rims, put a round tyre on them */
  {const G=CARS.wheelL.gloss,c=G.attributes.cMat.array,I=Array.from(G.index.array),K=[],T=ccTyreGeo(LOW?24:44),n=G.attributes.position.count,cat=(a,b)=>{const o=new Float32Array(a.length+b.length);o.set(a);o.set(b,a.length);return o};
   for(let i=0;i<I.length;i+=3){const v=I[i],t=q=>Math.abs(c[I[q]*3]-.014)<.0005&&Math.abs(c[I[q]*3+1]-.80)<.01;if(!(t(i)&&t(i+1)&&t(i+2)))K.push(I[i],I[i+1],I[i+2])}
   const m=T.attributes.position.count,cm=new Float32Array(m*3);for(let i=0;i<m;i++){cm[i*3]=.0125;cm[i*3+1]=.82}
   const N=new THREE.BufferGeometry(),tp=T.attributes.position.array.slice();for(let i=0;i<tp.length;i+=3){const r=Math.hypot(tp[i+1],tp[i+2]),f=(.264+(r-.296)*1.236)/r;tp[i+1]*=f;tp[i+2]*=f}
   N.setAttribute('position',new THREE.BufferAttribute(cat(G.attributes.position.array,tp),3));N.setAttribute('normal',new THREE.BufferAttribute(cat(G.attributes.normal.array,T.attributes.normal.array),3));N.setAttribute('cAO',new THREE.BufferAttribute(cat(G.attributes.cAO.array,T.attributes.cAO.array),1));N.setAttribute('cMat',new THREE.BufferAttribute(cat(c,cm),3));
   N.setIndex(K.concat(Array.from(T.index.array,i=>i+n)));N.computeBoundingSphere();CARS.wheelL.gloss=N}
  const npcHeadM=carEm(0xffffff,1);npcHeadM.emissive.multiplyScalar(2.4);
  /* what the rest of the game sees: a body that can lean, wheels that turn, and lamps */
  /* ---------- the player's car ----------
     "Car Concept" by Eric Chadwick (CC-BY 4.0), rebuilt by scripts/car-concept: see docs/LICENSES.md.
     Two weights of the same car: the full one, and a light one for phones and the lowest tier. */
  /* what a polished car sees around it. The sky comes from the scene's own environment; the ground, the car's
     own shadow and a line of trees that slides past as you drive are worked out per pixel, so the reflections
     move with the road on every machine and nothing is rendered twice. */
  const CCU={ccP:{value:new THREE.Vector3()},ccR:{value:new THREE.Vector2(1,0)},ccTr:{value:new THREE.Color()},ccAs:{value:new THREE.Color()},ccGr:{value:new THREE.Color()},ccL:{value:[new THREE.Vector4(),new THREE.Vector4()]}},_ccS=new THREE.Color(),_ccF=new THREE.Vector3();
  const CC_ENV=THREE.ShaderChunk.envmap_physical_pars_fragment.replace('return envMapColor.rgb * envMapIntensity;','return ccWorld(reflectVec,envMapColor.rgb,roughness)*envMapIntensity;');
  const CC_WORLD=`varying vec3 vCW;uniform vec3 ccP,ccTr,ccAs,ccGr;uniform vec2 ccR;uniform sampler2D ccN;uniform vec4 ccL[2];
    vec3 ccWorld(vec3 d,vec3 c,float r){float l=max(length(d.xz),.02),el=d.y/l;vec2 az=d.xz/l,q=(ccP.xz+az*30.)*.012;
      if(el<.5){float n=texture2D(ccN,q).g*.55+texture2D(ccN,q*4.7+.3).g*.45,h=.03+max(0.,n-.42)*.62,s=.010+r*.9;vec3 t=ccTr*(.55+.9*texture2D(ccN,q*11.).g);c=mix(t,c,smoothstep(h-s,h+s,el));}
      if(el<.05+r){float t=min((max(vCW.y-ccP.y,0.)+.02)/max(-d.y,.012),90.);vec2 p=vCW.xz+d.xz*t-ccP.xz;float x=abs(dot(p,ccR)),z=abs(p.x*ccR.y-p.y*ccR.x),k=length(max(vec2(x,z)-vec2(.80,1.95),0.));
        vec3 g=mix(ccGr,ccAs,1.-smoothstep(2.9,3.3,x));g=mix(g,ccAs*5.,(1.-smoothstep(.05,.09,abs(x-2.72)))*.8);g*=mix(.10,1.,smoothstep(0.,1.1,k));c=mix(g,c,smoothstep(-.03-r*.5,.012+r*.5,el));}
      return c;}`;
  /* the two nearest street lamps light the cars themselves, so their glow runs over the paint as you pass under */
  const ccHeads=[];{const L=S.getObjectByName('lamp');if(L){const m=new THREE.Matrix4();for(let i=0;i<L.count;i++){L.getMatrixAt(i,m);ccHeads.push(new THREE.Vector3(-2.05,6.2,0).applyMatrix4(m))}}}
  const ccNight=()=>Math.max(0,Math.min(1,(.52-hemi.intensity)*5));
  function ccLamps(){const nt=ccNight(),L=CCU.ccL.value;let a=null,b=null,da=1e9,db=1e9;if(nt>.02)for(const h of ccHeads){const d=(h.x-car.position.x)**2+(h.z-car.position.z)**2;if(d<da){b=a;db=da;a=h;da=d}else if(d<db){b=h;db=d}}
    [[a,da],[b,db]].forEach(([h,d],i)=>{if(h&&d<1600)L[i].set(h.x,h.y,h.z,nt*3.2*(1-d/1600));else L[i].w=0})}
  lookHooks.push({frame:()=>{ccLamps();const p=CCU.ccP.value;p.copy(car.position);p.y+=vis.car.position.y+CGY;_ccF.set(1,0,0).applyQuaternion(car.quaternion);CCU.ccR.value.set(_ccF.x,_ccF.z).normalize();
    const c=Math.max(.12,SUN_DIR.y)*sun.intensity;_ccS.copy(sun.color).multiplyScalar(c).add(hemi.color.clone().multiplyScalar(hemi.intensity));
    CCU.ccAs.value.setRGB(.058,.058,.060).multiply(_ccS);CCU.ccGr.value.setRGB(.085,.088,.034).multiply(_ccS);CCU.ccTr.value.setRGB(.030,.040,.022).multiply(_ccS)}});
  /* paint is three layers: red metal, flakes that each lean their own way, and a clear coat over the top */
  function ccShade(m,o){const {flake,glass,multi}=o||{};m.onBeforeCompile=s=>{Object.assign(s.uniforms,CCU,{ccN:WU.tN});
      s.vertexShader='attribute float cAO;varying float vAO;varying vec3 vOP,vCW;'+(multi?'attribute vec3 cMat;varying vec3 vMat;':'')+'\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvAO=cAO;vOP=position;vCW=(modelMatrix*vec4(position,1.)).xyz;'+(multi?'vMat=cMat;':''));
      let f='varying float vAO;varying vec3 vOP;'+(multi?'varying vec3 vMat;':'')+'\nvec3 fkH(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.xxy+p.yxx)*p.zyx)-.5;}\n'+CC_WORLD+'\n'+s.fragmentShader.replace('#include <envmap_physical_pars_fragment>',CC_ENV);
      f=f.replace('#include <aomap_fragment>','{float aD=vAO*vAO*.35+vAO*.65,aS=smoothstep(.10,.80,vAO);reflectedLight.indirectDiffuse*=aD;reflectedLight.indirectSpecular*=mix(.04,1.,aS);reflectedLight.directDiffuse*=smoothstep(-.1,.4,vAO);reflectedLight.directSpecular*=smoothstep(.05,.5,vAO);}').replace('#include <lights_fragment_maps>','#include <lights_fragment_maps>\n#ifdef CLEARCOAT\nclearcoatRadiance*=mix(.04,1.7,smoothstep(.10,.80,vAO));\n#endif').replace('#include <lights_fragment_begin>','#include <lights_fragment_begin>\nfor(int i=0;i<2;i++){if(ccL[i].w>.002){vec3 lw=ccL[i].xyz-vCW;float ld=max(length(lw),.5),dn=max(lw.y/ld,0.);IncidentLight dl;dl.direction=normalize((viewMatrix*vec4(lw,0.)).xyz);dl.color=vec3(1.,.84,.60)*ccL[i].w*dn*dn*34./(ld*ld);dl.visible=true;RE_Direct(dl,geometry,material,reflectedLight);}}');
      if(flake)f=f.replace('#include <normal_fragment_maps>','{vec3 q=vOP*900.;float w=max(length(dFdx(q)),length(dFdy(q)));vec3 a=fkH(floor(q)),b=fkH(floor(q*.31)+7.);normal=normalize(normal+(a*'+flake+'*(1.-smoothstep(.5,1.6,w))+b*'+flake+'*.55*(1.-smoothstep(1.5,5.,w))));}');
      if(multi)f=f.replace('#include <color_fragment>','diffuseColor.rgb*=vMat.x;').replace('#include <roughnessmap_fragment>','float roughnessFactor=vMat.y;').replace('#include <metalnessmap_fragment>','float metalnessFactor=vMat.z;');
      /* a pane is dark straight on and a mirror at a glance: what it reflects is never thinned by how clear it is */
      if(glass)f=f.replace('gl_FragColor = vec4( outgoingLight, diffuseColor.a );','{vec3 rf=reflectedLight.directSpecular+reflectedLight.indirectSpecular;float ra=clamp(max(rf.r,max(rf.g,rf.b))*1.1,0.,1.),al=diffuseColor.a+(1.-diffuseColor.a)*ra;gl_FragColor=vec4((outgoingLight-rf)*diffuseColor.a/al+rf/al,al);}');
      s.fragmentShader=f};
    m.customProgramCacheKey=()=>'cc'+(flake||0)+(glass?'g':'')+(multi?'m':'');return m}
  const ccLin=(r,g,b)=>new THREE.Color(r,g,b);
  function ccTyreGeo(seg){const T=[[-.112,.296],[-.128,.306],[-.137,.326],[-.140,.345],[-.139,.3455],[-.137,.352],[-.1375,.3525],[-.130,.370],[-.119,.3795],[-.105,.3835],[-.060,.385],[0,.3853]],L=T.concat(T.slice(0,-1).reverse().map(([x,r])=>[-x,r])),n=L.length,P=[],N=[],U=[],A=[],I=[];
    /* normals from the profile, one row per side of the tread's edge so the pattern stops there */
    const nr=L.map((p,i)=>{const a=L[Math.max(0,i-1)],b=L[Math.min(n-1,i+1)],dx=b[0]-a[0],dr=b[1]-a[1],l=Math.hypot(dx,dr);return [-dr/l,dx/l]});
    const rows=[];L.forEach((p,i)=>{const t=Math.abs(p[0])<=.1191;rows.push([i,t]);if(Math.abs(Math.abs(p[0])-.119)<1e-6)rows[p[0]<0?'splice':'push'](...(p[0]<0?[rows.length-1,0,[i,false]]:[[i,false]]))});
    for(let j=0;j<=seg;j++){const a=j/seg*Math.PI*2,c=Math.cos(a),s=Math.sin(a);rows.forEach(([i,t])=>{const [x,r]=L[i];P.push(x,r*c,r*s);N.push(nr[i][0],nr[i][1]*c,nr[i][1]*s);U.push(t?.5+x/.24:3+r*30,j/seg*32);A.push(.30+.45*Math.min(1,Math.max(0,(r-.296)/.05)))})}
    const m=rows.length;for(let j=0;j<seg;j++)for(let i=0;i<m-1;i++){if(rows[i][0]===rows[i+1][0])continue;const a=j*m+i,b=a+m;I.push(a,b,a+1,a+1,b,b+1)}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setAttribute('cAO',new THREE.Float32BufferAttribute(A,1));g.setIndex(I);return g}
  const ccTread=LOW?null:new THREE.TextureLoader().load('/assets/drive/tread.webp');if(ccTread){ccTread.wrapS=ccTread.wrapT=THREE.RepeatWrapping;ccTread.anisotropy=8}
  const ccTyreM=ccShade(new THREE.MeshStandardMaterial({color:ccLin(.0125,.0125,.013),roughness:.82,metalness:0,envMapIntensity:.8}));
  if(ccTread){ccTyreM.normalMap=ccTread;ccTyreM.normalScale.set(1.1,1.1);const o=ccTyreM.onBeforeCompile;ccTyreM.onBeforeCompile=s=>{o(s);s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_maps>','{vec3 mN=vec3(0.,0.,1.);if(vUv.x<1.5){mN=texture2D(normalMap,vUv).xyz*2.-1.;mN.xy*=normalScale;}normal=perturbNormal2Arb(-vViewPosition,normal,mN,faceDirection);}')};ccTyreM.customProgramCacheKey=()=>'ccT'}
  const ccMats=o=>({paint:o.paint,gloss:ccShade(new THREE.MeshStandardMaterial({color:0xffffff}),{multi:1}),
    seat:ccShade(new THREE.MeshStandardMaterial({color:ccLin(.10,.006,.006),roughness:.55,metalness:0})),
    glass:ccShade(new THREE.MeshStandardMaterial({color:ccLin(.004,.005,.006),roughness:.02,metalness:0,transparent:true,opacity:.62,depthWrite:false,side:THREE.FrontSide}),{glass:1}),
    drl:o.head,tail:o.tail,rev:o.rev,plate:carPlates[0]});
  function buildCC(P,mt){const g=new THREE.Group();Object.keys(P).forEach(k=>{const m=new THREE.Mesh(P[k],mt[k]),big=k==='paint'||k==='gloss';m.castShadow=!LOW&&big;m.receiveShadow=!LOW&&(big||k==='seat');m.renderOrder=k==='glass'?3:1;g.add(m)});return g}
  const ccTyres={};
  function ccWheel(CC,mt,sx,seg){const w=new THREE.Group(),spin=new THREE.Group();w.rotation.order='YXZ';w.add(spin);
    const put=(g,m,to)=>{const o=new THREE.Mesh(g,m);o.castShadow=!LOW;o.receiveShadow=!LOW;if(sx<0)o.rotation.y=Math.PI;o.renderOrder=1;to.add(o);return o};
    put(ccTyres[seg]||(ccTyres[seg]=ccTyreGeo(seg)),ccTyreM,spin);put(CC.conceptW.gloss,mt.gloss,spin).castShadow=false;const c=put(CC.conceptC.paint,mt.paint,w);c.castShadow=false;return {w,spin,cal:c}}
  /* soft contact shadow, shared by every car: the floor's own footprint, darkest at the four tyres */
  let carShG=null,carShM=null;
  {const w=96,h=192,c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d'),d=x.createImageData(w,h);
   for(let j=0;j<h;j++)for(let i=0;i<w;i++){const X=Math.abs((i+.5)/w-.5)*3.2,Z=((j+.5)/h-.5)*6.4,ax=Math.max(0,X-.74),az=Math.max(0,Math.abs(Z)-2.02),e=Math.max(0,1-Math.hypot(ax,az)/.70);let a=.95*e*e*(3-2*e);
     for(const zz of [1.4,-1.4]){const q=((X-.906)/.21)**2+((Z-zz)/.26)**2;a=1-(1-a)*(1-.72*Math.exp(-q))}d.data[(j*w+i)*4+3]=a*255}
   x.putImageData(d,0,0);carShM=new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),color:0x000000,transparent:false,blending:THREE.CustomBlending,blendSrc:THREE.ZeroFactor,blendDst:THREE.OneMinusSrcAlphaFactor,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-6,polygonOffsetUnits:-1500})}
  function buildEV(o){const g=new THREE.Group(),body=new THREE.Group(),rev=carEm(0xffffff,0);rev.emissive.multiplyScalar(2);g.add(body);
    const paint=ccShade(new THREE.MeshPhysicalMaterial({color:ccLin(...o.paint),metalness:.92,roughness:.30,clearcoat:1,clearcoatRoughness:.02,envMapIntensity:1}),{flake:LOW?0:.11});
    return {g,body,wheels:[],tail:o.tail,paint,rev,M:{paint,head:o.head,tail:o.tail,rev}}}
  function buildCar(o){const g=new THREE.Group(),body=new THREE.Group(),kind=o.kind,r=kind==='suv'?.385:.345,tail=carEm(0xff0510,.8);g.add(body);
    const M={paint:carPaint(o.paint,null,true),head:npcHeadM,tail,rev:tail,plate:carPlates[o.plate]};body.add(carBody(kind,M));
    const wheels=[[1,1.3],[-1,1.3],[1,-1.3],[-1,-1.3]].map(([sx,z])=>{const k=carWheel(null,sx,r,true);k.w.position.set(sx*(kind==='suv'?.80:.765),r,z);k.spin.children[0].castShadow=false;g.add(k.w);return k});{const sh=new THREE.Mesh(carShG||(carShG=new THREE.PlaneGeometry(3.2,6.4).rotateX(-Math.PI/2)),carShM);sh.scale.set(.88,1,.94);sh.position.y=.012;sh.renderOrder=.6;g.add(sh)}
    return {g,body,wheels,tail,paint:M.paint,r}}
  /* ---------- traffic: other cars actually driving the loop ---------- */
  const traffic=[];
  (function(){
    const n=LOW?3:7,COLS=[0x23405f,0xd6d8d8,0x1c1e21,0x8f959b,0x26382f,0xc9ccce,0x5b2a24];
    for(let i=0;i<n;i++){
      const lane=(i%2?1:-1)*2.05;
      const bd=new CANNON.Body({mass:0,type:CANNON.Body.KINEMATIC,material:oM});
      bd.addShape(new CANNON.Box(new CANNON.Vec3(.95,.62,2.05)));world.addBody(bd);
      const c=buildCar({paint:COLS[i%COLS.length],kind:i%2?'hatch':'suv',plate:1+i%3});
      c.g.rotation.order='YXZ';S.add(c.g);
      traffic.push({u:(i+.35)/n,lane,base:6.5+((i*53)%10)/10*5.5,spd:0,bd,car:c,pv:0,dive:0,wa:0,py:null})}})();
  function updTraffic(dt,now){rideTraffic(dt);
    for(let i=0;i<traffic.length;i++){const t=traffic[i];
      const {p,tg,n}=at(t.u);
      const x=p.x+n.x*t.lane,z=p.z+n.z*t.lane,y=p.y;
      // ease off if the player is right in front, so they nose along instead of ramming through
      let want=t.base;
      if(active){const dx=car.position.x-x,dz=car.position.z-z,ahead=dx*tg.x+dz*tg.z,off=Math.abs(dx*n.x+dz*n.z);
        const d2=Math.hypot(dx,dz);
        const OV=(progU>.100&&progU<.178)||(progU>.252&&progU<.338);
        if(ahead>0&&ahead<13&&off<2.6)want=Math.max(1.2,t.base*(ahead/13));
        else if(!rideOn&&OV&&ahead>-7&&ahead<36&&off<9)want=t.base*2.4;
        if(d2>150)want=t.base}
      /* A light that is not green brings them down to a stop about four metres short
         of it. The ramp is on distance rather than a hard brake, so they roll up to the
         line and ease away again when it turns, instead of snapping to a halt. */
      {let sd=Infinity;
       for(let li=0;li<LIGHTS.length;li++){const L=LIGHTS[li];
         if(lightPhase(L,now/1000)===0)continue;
         let du=L.u-t.u;if(du<0)du+=1;
         const d=du*TLEN;if(d<30&&d<sd)sd=d}
       if(sd<30)want=Math.min(want,Math.max(0,(sd-4)/9)*t.base)}
      t.spd+=(want-t.spd)*Math.min(1,dt*1.4);
      t.u=(t.u+(t.spd*dt)/TLEN)%1;
      const yaw=Math.atan2(tg.x,tg.z);
      const pitch=Math.atan2(hAt(t.u+.004)-hAt(t.u-.004),TLEN*.008);
      /* the body dives when they brake, the brake lights come on, wheels roll by distance and the fronts steer into the bend */
      const G=t.car.g;G.position.set(x,(Math.abs(x-car.position.x)+Math.abs(z-car.position.z)<150?TOPS(x,z,y+.5):y+.14)-.006,z);G.rotation.set(-pitch,yaw,0);
      const acc=(t.spd-t.pv)/Math.max(dt,.001);t.pv=t.spd;
      t.dive+=(Math.max(-.03,Math.min(.03,acc*.012))-t.dive)*Math.min(1,dt*5);t.car.body.rotation.x=t.dive;
      t.car.tail.emissiveIntensity=(acc<-.6||t.spd<.4)?6:.8;
      let dy=t.py==null?0:yaw-t.py;if(dy>Math.PI)dy-=Math.PI*2;if(dy<-Math.PI)dy+=Math.PI*2;t.py=yaw;
      const stA=Math.max(-.45,Math.min(.45,dy/Math.max(dt,.001)/Math.max(1,t.spd)*2.6));
      t.wa+=t.spd*dt/t.car.r;const W4=t.car.wheels;for(let w=0;w<4;w++){W4[w].spin.rotation.x=t.wa;if(w<2)W4[w].w.rotation.y+=(stA-W4[w].w.rotation.y)*Math.min(1,dt*6)}
      t.bd.position.set(x,y+.86,z);
      t.bd.quaternion.setFromAxisAngle(new CANNON.Vec3(0,1,0),yaw);
      t.bd.velocity.set(tg.x*t.spd,0,tg.z*t.spd);
      t.bd.aabbNeedsUpdate=true}
  }
  /* ---------- animals: circling birds, grazing herds, ducks on the pond ---------- */
  function bird(){const g=new THREE.Group();const bm=new THREE.MeshBasicMaterial({color:0x232220,side:THREE.DoubleSide});
    const body=new THREE.Mesh(new THREE.ConeGeometry(.1,.46,6),bm);body.rotation.x=Math.PI/2;g.add(body);
    const wL=new THREE.Mesh(new THREE.PlaneGeometry(.58,.16),bm);wL.position.x=-.28;g.add(wL);const wR=wL.clone();wR.position.x=.28;g.add(wR);
    return {g,wL,wR}}
  const birds=[];for(let i=0;i<5;i++){const b=bird();const y=8+((i*37)%10)/10*4;b.g.position.set(POND.x+(i-2)*4,y,POND.z+(i%2?4:-4));S.add(b.g);
    birds.push({...b,a:i*1.26,r:8+((i*53)%10),sp:.14+((i*29)%10)/10*.14,y})}
  /* a limb, a neck or a body: ellipses strung along a curve that bends in one plane.
     p: [x, y, z, half width, half depth]; ax is the axis the curve never leaves (0 or 2) */
  function limb(K,hue,p,seg,ax){const cr=(a,b,c,d,t)=>.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t),Q=[],n=p.length;
    for(let i=0;i<n-1;i++)for(let k=0;k<3;k++)Q.push(p[i].map((_,c)=>{const v=cr(p[Math.max(0,i-1)][c],p[i][c],p[i+1][c],p[Math.min(n-1,i+2)][c],k/3);return c>2?Math.max(.001,v):v}));Q.push(p[n-1]);
    const sd=ax===0?[1,0,0]:[0,0,1],R=Q.map((q,i)=>{const a=Q[Math.max(0,i-1)],b=Q[Math.min(Q.length-1,i+1)],t=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],l=Math.hypot(...t)||1;t.forEach((v,k)=>t[k]=v/l);
      const o=[t[1]*sd[2]-t[2]*sd[1],t[2]*sd[0]-t[0]*sd[2],t[0]*sd[1]-t[1]*sd[0]],r=[];for(let j=0;j<seg;j++){const a=j/seg*Math.PI*2,c=Math.cos(a)*q[3],e=Math.sin(a)*q[4];r.push([0,1,2].map(k=>q[k]+sd[k]*c+o[k]*e))}return r});
    K.skin(0,R,typeof hue==='function'?(i,j)=>hue(i/(Q.length-1),R[i][j]):hue)}
  /* deer, in real metres and facing +z: head down to graze, head up to watch, and they bolt from a car */
  const DEER=(function(){const F=0x7d6248,P=0xb8a88e,D=0x2e2219,U=0x6b5139,mesh=fn=>{const K=kit();fn(K);return K.build().children[0].geometry};
    const body=mesh(K=>limb(K,(t,q)=>q[1]<.63?P:q[1]>.9?U:F,[[0,.80,-.50,.004,.004],[0,.80,-.485,.075,.085],[0,.79,-.40,.128,.155],[0,.785,-.24,.142,.175],[0,.765,0,.142,.16],[0,.77,.2,.138,.185],[0,.80,.33,.112,.185],[0,.86,.43,.07,.13],[0,.90,.47,.004,.004]],12,0));
    const neck=st=>mesh(K=>{limb(K,F,[[0,-.15,-.05,.004,.004],[0,-.125,-.04,.07,.09],[0,-.03,-.005,.082,.112],[0,.05,.028,.073,.098],[0,.19,.085,.055,.07],[0,.33,.14,.046,.055],[0,.40,.165,.03,.03],[0,.42,.17,.004,.004]],10,0);
      limb(K,(t,q)=>t>.86?D:t>.62&&q[1]<.37?P:F,[[0,.385,.085,.004,.004],[0,.39,.10,.045,.05],[0,.40,.17,.058,.062],[0,.385,.25,.045,.05],[0,.355,.34,.028,.034],[0,.335,.40,.026,.028],[0,.33,.415,.004,.004]],10,0);
      [-1,1].forEach(s=>{limb(K,F,[[s*.045,.43,.12,.004,.004],[s*.085,.465,.10,.012,.03],[s*.13,.49,.085,.01,.026],[s*.17,.505,.075,.002,.002]],6,2);K.box(0,0x17120e,s*.052,.405,.205,.012,.022,.026,.005);
        if(st){limb(K,P,[[s*.03,.44,.13,.011,.011],[s*.09,.56,.07,.011,.011],[s*.16,.68,.07,.009,.009],[s*.15,.80,.12,.003,.003]],5,2);limb(K,P,[[s*.095,.57,.07,.008,.008],[s*.09,.65,.14,.006,.006],[s*.085,.71,.17,.002,.002]],5,0);limb(K,P,[[s*.158,.68,.07,.007,.007],[s*.21,.74,.05,.005,.005],[s*.235,.80,.06,.002,.002]],5,2)}})});
    const fore=mesh(K=>limb(K,t=>t>.9?D:F,[[0,.06,0,.045,.075],[0,-.12,0,.038,.055],[0,-.33,.008,.024,.028],[0,-.38,.008,.022,.025],[0,-.58,0,.015,.018],[0,-.65,.006,.02,.024],[0,-.715,.02,.024,.034],[0,-.72,.02,.004,.004]],8,0));
    const hind=mesh(K=>limb(K,t=>t>.9?D:F,[[0,.08,.02,.05,.10],[0,-.10,.03,.045,.09],[0,-.24,-.02,.028,.045],[0,-.34,-.075,.02,.03],[0,-.55,-.05,.015,.019],[0,-.65,-.035,.02,.024],[0,-.725,-.02,.024,.034],[0,-.73,-.02,.004,.004]],8,0));
    const tail=mesh(K=>limb(K,P,[[0,.02,.02,.02,.012],[0,-.03,-.035,.03,.016],[0,-.10,-.05,.022,.012],[0,-.14,-.05,.003,.003]],6,0));
    return {body,neck:[neck(false),neck(true)],fore,hind,tail}})();
  function grazer(stag){const g=new THREE.Group();g.scale.setScalar(stag?1.6:1.42);const put=(geo,x,y,z)=>{const m=new THREE.Mesh(geo,coatM);m.position.set(x,y,z);m.castShadow=!LOW;g.add(m);return m};
    put(DEER.body,0,0,0);const neck=put(DEER.neck[stag?1:0],0,.875,.365),tail=put(DEER.tail,0,.86,-.49),legs=[put(DEER.fore,-.075,.72,.27),put(DEER.hind,.08,.73,-.34),put(DEER.fore,.075,.72,.27),put(DEER.hind,-.08,.73,-.34)];
    return {g,legs,neck,tail}}
  const critters=[];
  {let seed=311;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
    const herds=[];let tries=0;
    while(herds.length<(LOW?2:3)&&tries<900){tries++;const x=(rnd()-.5)*(220*MK),z=(rnd()-.5)*(220*MK);
      if(roadNear(x,z).d<26)continue;
      if((x-POND.x)**2+(z-POND.z)**2<(POND.r+14)**2)continue;if((x-PG.x)**2+(z-PG.z)**2<30*30)continue;
      if(HF.h(x,z)<.4||HF.slope(x,z)>.55||zoneHit(x,z,16)||Math.hypot(x-VZ.volc.x,z-VZ.volc.z)<VZ.volc.R+30)continue;
      if(herds.some(h=>(h[0]-x)**2+(h[1]-z)**2<70*70))continue;
      herds.push([x,z])}
    herds.forEach(([hx,hz])=>{const n=3+(rnd()*3|0);
      for(let i=0;i<n;i++){const a=rnd()*6.283,r=rnd()*9;
        const x=hx+Math.cos(a)*r,z=hz+Math.sin(a)*r;
        const c=grazer(i===0);
        c.g.position.set(x,HF.h(x,z),z);c.g.rotation.y=rnd()*6.283;S.add(c.g);
        critters.push({...c,herd:{x:hx,z:hz},tgt:{x,z},t:1+rnd()*7,state:'graze',ry:c.g.rotation.y,spd:0})}})}
  const ducks=[];
  {let seed=1207;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
    /* swans, facing +x: one mesh each */
    const SW=(function(){const K=kit(),W=0xf6f6f3,S2=0xe6e8ea;limb(K,W,[[-.50,.24,0,.004,.004],[-.42,.20,0,.06,.028],[-.26,.13,0,.15,.095],[-.02,.085,0,.195,.14],[.18,.075,0,.165,.135],[.31,.085,0,.10,.105],[.385,.11,0,.004,.004]],14,2);
      [-1,1].forEach(s=>limb(K,(t,q)=>q[1]<.12?S2:W,[[.20,.14,s*.10,.004,.004],[.10,.155,s*.125,.055,.085],[-.12,.17,s*.12,.062,.095],[-.32,.215,s*.075,.045,.055],[-.47,.275,s*.035,.004,.004]],10,2));
      limb(K,W,[[.24,.06,0,.06,.07],[.345,.17,0,.047,.052],[.365,.32,0,.034,.036],[.32,.47,0,.030,.031],[.325,.585,0,.030,.031],[.385,.645,0,.034,.036],[.455,.635,0,.037,.036],[.51,.612,0,.024,.022]],10,2);
      limb(K,0x1d1c1e,[[.49,.625,0,.004,.004],[.50,.622,0,.026,.024],[.525,.612,0,.023,.019],[.545,.60,0,.018,.014]],8,2);limb(K,0xe8892b,[[.535,.605,0,.018,.015],[.58,.588,0,.018,.009],[.625,.572,0,.012,.006],[.635,.568,0,.002,.002]],8,2);
      [-1,1].forEach(s=>K.box(0,0x1d1c1e,.47,.645,s*.034,.014,.014,.008,.003));return K.build().children[0].geometry})();
    for(let i=0;i<(LOW?2:4);i++){const g=new THREE.Group(),m=new THREE.Mesh(SW,coatM);m.position.y=-.12;m.scale.setScalar(1.5);m.castShadow=!LOW;g.add(m);
      const a=rnd()*6.283,rr=POND.r*(.25+rnd()*.45);
      g.position.set(POND.x+Math.cos(a)*rr,WATER_Y+.1,POND.z+Math.sin(a)*rr);S.add(g);
      ducks.push({g,a,r:rr,sp:(.12+rnd()*.2)*(rnd()<.5?-1:1),bob:rnd()*6.283})}}
  /* ---------- weather particles ---------- */
  const PCOUNT=LOW?500:1200;const pGeo=new THREE.BufferGeometry();const pPos=new Float32Array(PCOUNT*3);for(let i=0;i<PCOUNT;i++){pPos[i*3]=(Math.random()-.5)*90;pPos[i*3+1]=Math.random()*40;pPos[i*3+2]=(Math.random()-.5)*90}pGeo.setAttribute('position',new THREE.BufferAttribute(pPos,3));
  const pMat=new THREE.PointsMaterial({color:0xffffff,size:.3,transparent:true,opacity:.8,depthWrite:false});const parts=new THREE.Points(pGeo,pMat);parts.frustumCulled=false;parts.visible=false;S.add(parts);
  /* ---------- the sky belongs to the story, not to a button ----------
     The weather picker is gone. Each chapter names a mood instead, and the world cross-fades
     into it over a few seconds while you keep driving: the climb clouds over, the summit goes
     gold, the last stretch warms up. The fade is nothing but value-lerping across a handful of
     colours and light intensities — no terrain repaint, no rebuilt geometry, nothing that can
     spike a frame halfway through a corner. The ground tint rides on the terrain material,
     which multiplies the vertex colours the heightfield was painted with once at startup. */
  const DUSTA={grey:.05,day:.1,dusk:.34,rain:0,snow:.05,autumn:.3,night:.14};
  const wxOf=id=>WEATHERS.find(w=>w.id===id)||WEATHERS[0];
  const wxCopy=w=>({id:w.id,bg:w.bg,fog:[w.fog[0],w.fog[1]],hemi:w.hemi,sun:w.sun,sunI:w.sunI,ground:w.ground,leaf:w.leaf,
    part:w.part,slip:w.slip,skyTop:w.skyTop,skyBottom:w.skyBottom,star:w.star,sunA:w.sunA,water:w.water,el:w.el,cl:w.cl,ph:w.ph,gr:w.gr,st:w.st,
    terr:[w.terr[0],w.terr[1],w.terr[2]],ridge:[w.ridge[0],w.ridge[1],w.ridge[2]],dust:DUSTA[w.id]||0});
  /* the meet is overcast, the illness is rain, the record opens into low sun, the last stretch is dusk */
  const CHMOOD=['day','day','day','day','grey','grey','day','autumn','rain','dusk','grey','dusk','dusk'];
  let wx=wxCopy(wxOf(CHMOOD[0])),wxA=wxCopy(wx),wxB=wxCopy(wx),wxT=1,wxDur=1,partA=wx.part?1:0;
  const _cA=new THREE.Color(),_cB=new THREE.Color();
  const mixHex=(a,b,t)=>_cA.setHex(a).lerp(_cB.setHex(b),t).getHex();
  const mixN=(a,b,t)=>a+(b-a)*t;
  const snapWx=w=>({id:w.id,bg:w.bg,fog:[w.fog[0],w.fog[1]],hemi:w.hemi,sun:w.sun,sunI:w.sunI,ground:w.ground,leaf:w.leaf,
    part:w.part,slip:w.slip,skyTop:w.skyTop,skyBottom:w.skyBottom,star:w.star,sunA:w.sunA,water:w.water,el:w.el,cl:w.cl,ph:w.ph,gr:w.gr,st:w.st,
    terr:[w.terr[0],w.terr[1],w.terr[2]],ridge:[w.ridge[0],w.ridge[1],w.ridge[2]],dust:w.dust});
  function applyWx(full){
    S.background.setHex(wx.bg);S.fog.color.setHex(wx.bg);S.fog.near=wx.fog[0];S.fog.far=wx.fog[1];
    hemi.intensity=wx.hemi;sun.color.setHex(wx.sun);sun.intensity=wx.sunI;
    /* the weather owns these numbers; the story bands below only bend them, so the
       baseline is re-read here rather than sampled once on the first frame. */
    fogNear0=wx.fog[0];fogFar0=wx.fog[1];hemi0=wx.hemi;sunI0=wx.sunI;
    setSun(wx.el);wxLook(wx,wxT);
    leafM.color.setHex(wx.leaf).convertSRGBToLinear();waterM.color.setHex(wx.water).convertSRGBToLinear();
    terrainM.color.setRGB(wx.terr[0],wx.terr[1],wx.terr[2]);
    starMat.uniforms.uOpacity.value=wx.star;moon.material.opacity=Math.min(1,wx.star*1.35);
    sunSprite.material.color.setHex(wx.sun);sunSprite.material.opacity=wx.sunA*(1-.75*SKYU.uPh.value);dustMat.opacity=wx.dust;
    parts.visible=partA>.02;pMat.opacity=.8*partA;
    pMat.color.setHex(wx.part==='rain'?0x9fb4c8:wx.part==='leaves'?0xd0692a:0xffffff);
    pMat.size=wx.part==='rain'?.16:wx.part==='leaves'?.5:.34;
    applyVehicle()}
  function mood(id,dur){const t=wxOf(id);if(t.id===wxB.id)return;wxA=snapWx(wx);wxB=wxCopy(t);wxT=0;wxDur=dur||6}
  /* Night is a mode you hold, not a mood the road hands you. While it is on it outranks
     the chapter moods and the summit's dusk, so driving into a new chapter does not
     yank the sky back to daylight underneath you; turning it off hands control back. */
  let nightOn=false;
  function toggleNight(){
    nightOn=!nightOn;
    const nb=$('#dnight');lab(nb,nightOn?'Daylight':'Night');
    if(nightOn){mood('night',3.5);toastMsg('Night. Press N to bring the day back.')}
    else{mood(atSummit?'dusk':(CHMOOD[act]||'day'),3.5);toastMsg('Daylight')}}
  function stepWx(dt){
    if(wxT>=1)return;
    wxT=Math.min(1,wxT+dt/wxDur);const e=wxT*wxT*(3-2*wxT);
    wx.bg=mixHex(wxA.bg,wxB.bg,e);wx.sun=mixHex(wxA.sun,wxB.sun,e);wx.ground=mixHex(wxA.ground,wxB.ground,e);
    wx.leaf=mixHex(wxA.leaf,wxB.leaf,e);wx.water=mixHex(wxA.water,wxB.water,e);
    wx.skyTop=mixHex(wxA.skyTop,wxB.skyTop,e);wx.skyBottom=mixHex(wxA.skyBottom,wxB.skyBottom,e);
    wx.fog[0]=mixN(wxA.fog[0],wxB.fog[0],e);wx.fog[1]=mixN(wxA.fog[1],wxB.fog[1],e);
    wx.hemi=mixN(wxA.hemi,wxB.hemi,e);wx.sunI=mixN(wxA.sunI,wxB.sunI,e);
    wx.star=mixN(wxA.star,wxB.star,e);wx.el=mixN(wxA.el,wxB.el,e);wx.cl=mixN(wxA.cl,wxB.cl,e);wx.ph=mixN(wxA.ph,wxB.ph,e);wx.gr=mixN(wxA.gr,wxB.gr,e);wx.st=mixHex(wxA.st,wxB.st,e);wx.sunA=mixN(wxA.sunA,wxB.sunA,e);
    wx.dust=mixN(wxA.dust,wxB.dust,e);wx.slip=mixN(wxA.slip,wxB.slip,e);
    for(let i=0;i<3;i++){wx.terr[i]=mixN(wxA.terr[i],wxB.terr[i],e);wx.ridge[i]=mixN(wxA.ridge[i],wxB.ridge[i],e)}
    if(wxA.part===wxB.part){wx.part=wxB.part;partA=wxB.part?1:0}
    else if(e<.5){wx.part=wxA.part;partA=wxA.part?1-e*2:0}
    else{wx.part=wxB.part;partA=wxB.part?(e-.5)*2:0}
    if(wxT>=1)wx.id=wxB.id;
    applyWx(wxT>=1)}
  /* ---------- vehicle ---------- */
  const car=new THREE.Group();S.add(car);
  const chassisB=new CANNON.Body({mass:190,material:oM});chassisB.addShape(new CANNON.Box(new CANNON.Vec3(1,.32,2)),new CANNON.Vec3(0,.2,0));chassisB.addShape(new CANNON.Box(new CANNON.Vec3(.7,.3,.9)),new CANNON.Vec3(0,.8,-.2));chassisB.angularDamping=.4;chassisB.allowSleep=false;
  {const {p,tg}=at(U0);chassisB.position.set(p.x,p.y+.72,p.z);chassisB.quaternion.setFromAxisAngle(new CANNON.Vec3(0,1,0),Math.atan2(tg.x,tg.z))}
  const veh=new CANNON.RaycastVehicle({chassisBody:chassisB,indexRightAxis:0,indexUpAxis:1,indexForwardAxis:2});
  const wo={radius:.46,directionLocal:new CANNON.Vec3(0,-1,0),suspensionStiffness:40,suspensionRestLength:.42,frictionSlip:2.4,dampingRelaxation:2.8,dampingCompression:4.8,maxSuspensionForce:1e5,rollInfluence:.02,axleLocal:new CANNON.Vec3(-1,0,0),chassisConnectionPointLocal:new CANNON.Vec3(),maxSuspensionTravel:.4,customSlidingRotationalSpeed:-30,useCustomSlidingRotationalSpeed:true};
  [[1,1],[-1,1],[1,-1],[-1,-1]].forEach(([x,z])=>{wo.chassisConnectionPointLocal.set(x,.05,z);veh.addWheel(wo)});
  veh.addToWorld(world);
  /* Chassis dynamics constants. A raycast vehicle with none of this leans like a boat,
     keeps full grip on a wheel that is barely touching the road, and has no idea how
     fast it is going. Front bar is stiffer than the rear on purpose: that biases the
     car towards understeer, which is what you want on a road you are reading signs off.
     Drag is quadratic so the top end tapers on its own instead of hitting the governor,
     and downforce is taken along the body's own up axis so it plants the floor, not the world. */
  const ARB_F=5200,ARB_R=4200,AERO_DRAG=.3,LOAD_CAP=1.6,LOAD_EXP=.6;
  /* Careful with applyForce in this build of cannon: the second argument is a point in
     WORLD space, not an offset from the centre of mass, whatever the docs say. Passing
     a small offset silently applies the force way out near the world origin instead, and
     the lever arm that gives you grows the further you drive from spawn — which reads as
     the car spontaneously backflipping off a jump. Pass chassisB.position for a force
     through the centre of mass, or the actual contact point to apply it at a wheel. */
  const bodyUp=new CANNON.Vec3(),UPV=new CANNON.Vec3(0,1,0),fScratch=new CANNON.Vec3(),
        lvScratch=new CANNON.Vec3(),qScratch=new CANNON.Quaternion(),fwdScratch=new CANNON.Vec3(),
        wComp=[0,0,0,0],wLoad=[0,0,0,0];
  // visuals
  const vis={car:new THREE.Group()};car.add(vis.car);vis.body=new THREE.Group();vis.body.position.y=.55;vis.car.add(vis.body);vis.bodyIn=new THREE.Group();vis.bodyIn.position.y=-.55;vis.body.add(vis.bodyIn);
  const SKN=420;let skI=0;const skLast=[null,null,null,null];
  /* rubber on the road: soft shoulders and a feathered start and end, so the pieces run into one line */
  const skidTex=(()=>{const c=document.createElement('canvas');c.width=32;c.height=64;const x=c.getContext('2d'),d=x.createImageData(32,64);for(let j=0;j<64;j++)for(let i=0;i<32;i++){const u=Math.abs((i+.5)/16-1),v=Math.abs((j+.5)/32-1),e=q=>q*q*(3-2*q);
    d.data[(j*32+i)*4+3]=255*e(Math.min(1,(1-u)*3.2))*e(Math.min(1,(1-v)*2.2))*(.78+.22*Math.cos(u*14))}x.putImageData(d,0,0);return new THREE.CanvasTexture(c)})();
  const skid=new THREE.InstancedMesh(new THREE.PlaneGeometry(.27,.74).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:0x080808,map:skidTex,transparent:true,opacity:.42,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),SKN);
  skid.count=0;skid.frustumCulled=false;if(skid.instanceMatrix.setUsage)skid.instanceMatrix.setUsage(THREE.DynamicDrawUsage);S.add(skid);
  const add=(g,geo,m,x,y,z,sh=true)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=sh;g.add(o);return o};
  const headM=carEm(0xfdfcff,1),tailM=new THREE.MeshStandardMaterial({color:ccLin(.05,.001,.002),emissive:ccLin(1,.012,.010),emissiveIntensity:.5,roughness:.18,toneMapped:false}); // the lamp keeps its own red: film toning would turn it salmon
  headM.emissive.multiplyScalar(2.6);
  const PCAR=buildEV({paint:[.54,.005,.009],head:headM,tail:tailM});
  /* the drawn car stands where the physics wheels do: same axles, same contact patch, 1 mm of nothing in between */
  const CWR=.385,CWX=[.906,.906],CWY=.05-(VEHS.car.rest-.07)-VEHS.car.r+CWR,CGY=CWY-CWR;
  PCAR.g.position.y=CGY;vis.bodyIn.add(PCAR.g);
  /* where the road is really drawn. The physics drives on a coarse grid a hand below the tarmac, so every frame each
     tyre is set on the surface you can see: the road's own triangles where there is one, the land where there isn't. */
  const TOPS=(()=>{const Q=5,cell=new Map(),v=new THREE.Vector3(),T=[];
    S.updateMatrixWorld(true);S.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||!(o.material===roadM||(o.material===terrainM&&o!==HF.mesh&&o.geometry.index&&o.geometry.index.count<2e5&&o.geometry.attributes.aW)))return;
      const p=o.geometry.attributes.position,I=o.geometry.index;if(!I)return;const at=i=>{v.fromBufferAttribute(p,I.getX(i)).applyMatrix4(o.matrixWorld);return [v.x,v.y,v.z]};
      for(let i=0;i<I.count;i+=3){const a=at(i),b=at(i+1),c=at(i+2),x0=Math.min(a[0],b[0],c[0]),x1=Math.max(a[0],b[0],c[0]),z0=Math.min(a[2],b[2],c[2]),z1=Math.max(a[2],b[2],c[2]);if((x1-x0)*(z1-z0)>900)continue;
        const k=T.length;T.push(a[0],a[1],a[2],b[0],b[1],b[2],c[0],c[1],c[2]);
        for(let X=Math.floor(x0/Q);X<=Math.floor(x1/Q);X++)for(let Z=Math.floor(z0/Q);Z<=Math.floor(z1/Q);Z++){const h=X*4096+Z;let L=cell.get(h);if(!L)cell.set(h,L=[]);L.push(k)}}});
    const A=new Float32Array(T);
    return (x,z,near)=>{let y=-1e9;const L=cell.get(Math.floor(x/Q)*4096+Math.floor(z/Q));
      if(L)for(let q=0;q<L.length;q++){const k=L[q],ax=A[k],az=A[k+2],bx=A[k+3]-ax,bz=A[k+5]-az,cx=A[k+6]-ax,cz=A[k+8]-az,d=bx*cz-cx*bz;if(Math.abs(d)<1e-7)continue;
        const px=x-ax,pz=z-az,u=(px*cz-cx*pz)/d,w=(bx*pz-px*bz)/d;if(u<-.001||w<-.001||u+w>1.001)continue;const h=A[k+1]+(A[k+4]-A[k+1])*u+(A[k+7]-A[k+1])*w;if(h>y&&h<near+.7)y=h}
      return y>-1e8?y:HF.h(x,z)-.02}})();
  const seatV=new THREE.Vector3(),seatL=[0,0,0,0];
  function seatCar(dt,wl,wi){const ease=dt>0?1-Math.exp(-dt*16):1,p=vis.car.position;let m=0,n=0;
    for(let i=0;i<4;i++){const tr=Math.max(-.12,Math.min(.14,V.rest-.07-wi[i].suspensionLength));seatV.set((i%2?-1:1)*CWX[i<2?0:1],CGY+tr,i<2?V.zf:V.zb).applyQuaternion(car.quaternion).add(car.position);
      const dy=TOPS(seatV.x,seatV.z,seatV.y+.15)-seatV.y-.006;if(dy>-.16&&dy<.42&&sub<.2){seatL[i]=dy;m+=dy;n++}else seatL[i]=null;wl[i].tr=tr}
    /* the shell follows the four of them softly, each wheel follows its own bit of road exactly */
    const goal=n>2?m/n:.02;p.y+=(goal-p.y)*(vis.fresh?1:ease);
    let lo=0;for(let i=0;i<4;i++){const k=wl[i];k.w.position.set((i%2?-1:1)*CWX[i<2?0:1],CWY+Math.max(-.12,Math.min(.15,k.tr+(seatL[i]===null?0:seatL[i]-p.y))),i<2?V.zf:V.zb);lo+=k.w.position.y}
    if(carSh){const o=carSh.material,a=n>2?1:0;o.opacity+=(a-o.opacity)*(vis.fresh?1:1-Math.exp(-dt*14));const y=i=>wl[i].w.position.y;carSh.position.y=lo/4-CWR+.022;carSh.rotation.set(-Math.atan((y(0)+y(1)-y(2)-y(3))/2/(V.zf-V.zb)),0,Math.atan((y(0)+y(2)-y(1)-y(3))/2/(CWX[0]*2)))}
    if(n>2)vis.fresh=false}
  vis.fresh=true;
  const wv={car:[0,1,2,3].map(i=>{const w=new THREE.Group(),spin=new THREE.Group();w.rotation.order='YXZ';vis.car.add(w);return {w,spin,sets:[]}})};
  const CCMT=ccMats(PCAR.M),ccSets=[];
  function ccAdd(CC,far){const body=buildCC(CC.concept,CCMT);PCAR.body.add(body);const parts=[body];
    wv.car.forEach((k,i)=>{const q=ccWheel(CC,CCMT,i%2?-1:1,far?28:56);q.cal.rotation.x=(i%2?-1:1)*(i<2?2.2:-.35);k.w.add(q.w);k.sets.push(q.spin);parts.push(q.w)});ccSets[far?1:0]=parts;return parts}
  function ccPick(far){const s=ccSets[far?1:0];if(!s)return;ccSets.forEach((q,i)=>q&&q.forEach(o=>o.visible=q===s))}
  ccAdd(carBin(await CCBUF),LOW);
  /* a moonlit car would be a black hole on this road: after dark it takes a little more of the sky */
  lookHooks.push({frame:()=>{const e=1+1.5*ccNight();PCAR.paint.envMapIntensity=e;CCMT.gloss.envMapIntensity=e;CCMT.glass.envMapIntensity=e}});
  let ccAsked=LOW;lookHooks.push({tier:()=>{const far=qTier>=2;if(far&&!ccAsked){ccAsked=true;CARGET(CCFAR,1).then(b=>{ccAdd(carBin(b),true);ccPick(qTier>=2)}).catch(()=>{})}if(!LOW)ccPick(far&&!!ccSets[1])}});
  /* the contact shadow goes when the car leaves the ground */
  const carSh=new THREE.Mesh(carShG||(carShG=new THREE.PlaneGeometry(3.2,6.4).rotateX(-Math.PI/2)),carShM.clone());carSh.renderOrder=.6;vis.car.add(carSh);
  /* real headlights once the light drops: one spot on the road ahead, no shadow */
  let carHL=null;if(!LOW){carHL=new THREE.SpotLight(0xfff1d6,0,64,.46,.85,1);carHL.color.multiplyScalar(17);carHL.position.set(0,CGY+1.45,2.5);carHL.target.position.set(0,CGY-.6,17);vis.car.add(carHL);vis.car.add(carHL.target)}
  /* what a lens does with a bright lamp: a small bloom round the light bar, and its red on the road behind after dark */
  let brakeOn=false,tailGlow=null,tailPool=null;if(!LOW){const c=document.createElement('canvas');c.width=128;c.height=64;const x=c.getContext('2d'),d=x.createImageData(128,64);
    for(let j=0;j<64;j++)for(let i=0;i<128;i++){const X=Math.max(0,Math.abs(i+.5-64)/64-.58)/.42,Y=Math.abs(j+.5-32)/32,q=Math.max(0,1-Math.hypot(X,Y)),k=(j*128+i)*4;d.data[k]=255;d.data[k+1]=22;d.data[k+2]=14;d.data[k+3]=255*q*q*(.35+.65*q*q)}
    x.putImageData(d,0,0);const t=new THREE.CanvasTexture(c),gm=o=>new THREE.MeshBasicMaterial(Object.assign({map:t,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false},o));
    tailGlow=new THREE.Mesh(new THREE.PlaneGeometry(2.7,.95),gm({}));tailGlow.rotation.y=Math.PI;tailGlow.position.set(0,.785,-2.08);tailGlow.renderOrder=6;PCAR.g.add(tailGlow);
    tailPool=new THREE.Mesh(new THREE.PlaneGeometry(4.2,4.6).rotateX(-Math.PI/2),gm({transparent:false,polygonOffset:true,polygonOffsetFactor:-8,polygonOffsetUnits:-2000}));tailPool.position.set(0,CGY+.03,-3.6);tailPool.renderOrder=.7;vis.car.add(tailPool)}
  /* light you can see: two soft beams in front of the car after dark */
  let beams=null;if(!LOW){
    const bm=new THREE.ShaderMaterial({transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{o:{value:0}},
      vertexShader:'varying vec3 vN,vP;varying float vL;void main(){vL=position.z/15.;vec4 p=modelViewMatrix*vec4(position,1.);vN=normalMatrix*normal;vP=p.xyz;gl_Position=projectionMatrix*p;}',
      fragmentShader:'uniform float o;varying vec3 vN,vP;varying float vL;void main(){float f=abs(dot(normalize(vN),normalize(vP)));gl_FragColor=vec4(1.,.95,.84,o*.42*pow(f,2.6)*pow(max(0.,1.-vL),2.2));}'});
    const bg=new THREE.ConeGeometry(2.8,15,32,1,true);bg.rotateX(-Math.PI/2);bg.translate(0,0,7.5);
    beams={m:bm,list:[1,-1].map(sd=>{const b=new THREE.Mesh(bg,bm);b.position.set(sd*.60,CGY+.655,2.06);b.rotation.x=.08;b.visible=false;b.onBeforeRender=()=>{bm.uniforms.o.value=bm.opacity};vis.car.add(b);return b})}}
  const V=VEHS.car;
  /* where the springs settle under the car's own weight, so it starts on its wheels and not in the air */
  const SIT=.27,SITY=()=>V.r+SIT-.05;
  function applyVehicle(){veh.wheelInfos.forEach((w,i)=>{const sx=i%2?-1:1;w.chassisConnectionPointLocal.set(sx*V.xw,.05,i<2?V.zf:V.zb);w.radius=V.r;w.suspensionRestLength=V.rest;w.frictionSlip=V.slip*wx.slip;w.rollInfluence=V.roll;if(!w.suspensionLength)w.suspensionLength=SIT});chassisB.angularDamping=.4}
  function saveAll(){try{localStorage.setItem('sl_drive2',JSON.stringify({seen:[...seen]}))}catch(e){}}
  /* ---------- audio ----------
     It is an electric car, so there is no gearbox drone any more. A motor whine that rises
     smoothly with speed and gets louder under load (and on regen), tyre roar that follows
     the surface, wind that builds at speed, a proper tyre squeal, and a thud on impacts.
     Everything runs through one bus with a gentle compressor so nothing spikes. */
  let AC=null,SND=null;
  function audioInit(){if(AC){try{if(AC.state==='suspended')AC.resume()}catch(e){}return}try{AC=window.__slAC||new (window.AudioContext||window.webkitAudioContext)();try{if(AC.state==='suspended')AC.resume()}catch(e){}
    const T=AC.currentTime,sr=AC.sampleRate,G=v=>{const g=AC.createGain();g.gain.value=v;return g},
      F=(t,f,q)=>{const x=AC.createBiquadFilter();x.type=t;x.frequency.value=f;if(q!=null)x.Q.value=q;return x},
      O=(t,f)=>{const o=AC.createOscillator();o.type=t;o.frequency.value=f;o.start(T);return o},
      L=b=>{const s=AC.createBufferSource();s.buffer=b;s.loop=true;s.start(T,Math.random()*1.5);return s};
    const comp=AC.createDynamicsCompressor();comp.threshold.value=-18;comp.knee.value=14;comp.ratio.value=3.5;comp.attack.value=.005;comp.release.value=.25;
    const bus=G(.9),tone=F('lowpass',18000,.5);bus.connect(tone);tone.connect(comp);comp.connect(AC.destination);
    const n=sr*2,pk=AC.createBuffer(1,n,sr),wh=AC.createBuffer(1,n,sr),pd=pk.getChannelData(0),wd=wh.getChannelData(0);
    {let b0=0,b1=0,b2=0;for(let i=0;i<n;i++){const w=Math.random()*2-1;wd[i]=w;b0=.99765*b0+w*.099046;b1=.963*b1+w*.2965164;b2=.57*b2+w*1.0526913;pd[i]=(b0+b1+b2+w*.1848)*.16}}
    // motor: fundamental, a half-order body and a thin inverter partial, softened by a lowpass
    const mG=G(0),mF=F('lowpass',1000,.7);mF.connect(mG);mG.connect(bus);
    const m1=O('sine',130),m2=O('triangle',65),m3=O('sine',390),g1=G(.6),g2=G(.3),g3=G(.04);
    m1.connect(g1);m2.connect(g2);m3.connect(g3);g1.connect(mF);g2.connect(mF);g3.connect(mF);
    {const lfo=O('sine',4.3),lg=G(1.4);lfo.connect(lg);lg.connect(m1.frequency);lg.connect(m3.frequency)}
    // tyres: tarmac roar (pink noise, lowpassed) and gravel hiss (white, bandpassed)
    const rG=G(0),rF=F('lowpass',300,.6);L(pk).connect(rF);rF.connect(rG);rG.connect(bus);
    const gG=G(0),gF=F('bandpass',1900,.7);L(wh).connect(gF);gF.connect(gG);gG.connect(bus);
    // wind
    const wG=G(0),wF=F('bandpass',700,.45);L(pk).connect(wF);wF.connect(wG);wG.connect(bus);
    // squeal: two narrow resonances on noise, wobbled every frame so it sounds like rubber, not a tone
    const sG=G(0),s1=F('bandpass',1050,11),s2=F('bandpass',2200,13),s2g=G(.55),sn=L(wh);
    sn.connect(s1);sn.connect(s2);s1.connect(sG);s2.connect(s2g);s2g.connect(sG);sG.connect(bus);
    SND={bus,tone,pk,wh,mG,mF,m1,m2,m3,g3,rG,rF,gG,wG,wF,sG,s1,s2,ld:0};
    document.addEventListener('visibilitychange',()=>{try{document.hidden?AC.suspend():AC.resume()}catch(e){}})}catch(e){SND=null}}
  function blip(freq=880,dur=.12,vol=.08){if(!AC||muted)return;try{const T=AC.currentTime,o=AC.createOscillator(),g=AC.createGain();o.type='sine';o.frequency.value=freq;
    g.gain.setValueAtTime(0,T);g.gain.linearRampToValueAtTime(vol,T+.008);g.gain.exponentialRampToValueAtTime(.0001,T+dur);o.connect(g);g.connect(SND?SND.bus:AC.destination);o.start(T);o.stop(T+dur+.02)}catch(e){}}
  // impacts: a low body thud, plus a short panel clank on the hard ones
  function thud(k){if(!AC||muted||!SND)return;try{const T=AC.currentTime,S=SND;
    {const s=AC.createBufferSource();s.buffer=S.pk;const f=AC.createBiquadFilter();f.type='lowpass';f.frequency.value=240+k*520;const g=AC.createGain();
     g.gain.setValueAtTime(0,T);g.gain.linearRampToValueAtTime(.12+.5*k,T+.006);g.gain.exponentialRampToValueAtTime(.0001,T+.42);s.connect(f);f.connect(g);g.connect(S.bus);s.start(T,Math.random());s.stop(T+.46)}
    {const o=AC.createOscillator();o.type='sine';o.frequency.setValueAtTime(92,T);o.frequency.exponentialRampToValueAtTime(36,T+.3);const g=AC.createGain();
     g.gain.setValueAtTime(.08+.32*k,T);g.gain.exponentialRampToValueAtTime(.0001,T+.34);o.connect(g);g.connect(S.bus);o.start(T);o.stop(T+.38)}
    if(k>.45){const s=AC.createBufferSource();s.buffer=S.wh;const f=AC.createBiquadFilter();f.type='bandpass';f.frequency.value=1600+Math.random()*500;f.Q.value=3;const g=AC.createGain();
     g.gain.setValueAtTime(.16*k,T);g.gain.exponentialRampToValueAtTime(.0001,T+.15);s.connect(f);f.connect(g);g.connect(S.bus);s.start(T,Math.random());s.stop(T+.18)}}catch(e){}}
  let hornOn=false;
  function honk(on){if(!AC||muted)return;try{
    if(on&&!hornOn){hornOn=true;const T=AC.currentTime,g=AC.createGain(),lp=AC.createBiquadFilter();lp.type='lowpass';lp.frequency.value=2300;lp.Q.value=.9;
      g.gain.setValueAtTime(0,T);g.gain.linearRampToValueAtTime(.075,T+.025);lp.connect(g);g.connect(SND?SND.bus:AC.destination);
      const oscs=[405,508].map(f=>{const o=AC.createOscillator();o.type='sawtooth';o.frequency.value=f;o.connect(lp);o.start(T);return o});
      hornNodes={g,oscs}}
    else if(!on&&hornOn){hornOn=false;if(hornNodes){const {g,oscs}=hornNodes;g.gain.setTargetAtTime(0,AC.currentTime,.03);setTimeout(()=>{try{oscs.forEach(o=>o.stop());g.disconnect()}catch(e){}},200);hornNodes=null}}
  }catch(e){}}
  let hornNodes=null;
  /* Not listed on the controls, not in the guide, not in the menu. Loud and sudden on
     purpose, but it goes through a hard limiter and the picture never strobes: a
     black/white flicker at that rate is a seizure risk, and the fright comes from the
     cut and the noise anyway, not from hammering the output. Honours the sound toggle,
     and will not fire again for eight seconds. */
  let egT=0;
  function eg(){
    const tn=performance.now();if(tn-egT<8000)return;egT=tn;
    if(AC&&!muted)try{
      const t0=AC.currentTime;
      const lim=AC.createDynamicsCompressor();
      lim.threshold.value=-9;lim.knee.value=0;lim.ratio.value=20;lim.attack.value=.001;lim.release.value=.12;
      lim.connect(AC.destination);
      const out=AC.createGain();out.connect(lim);
      out.gain.setValueAtTime(0,t0);
      out.gain.linearRampToValueAtTime(.8,t0+.01);
      out.gain.setValueAtTime(.8,t0+.42);
      out.gain.exponentialRampToValueAtTime(.0001,t0+1.15);
      const sh=AC.createWaveShaper();
      {const n=1024,c=new Float32Array(n);
       for(let i=0;i<n;i++){const x=i*2/n-1;c[i]=(1+22)*x*20*Math.PI/180/(Math.PI+22*Math.abs(x))}
       sh.curve=c;sh.oversample='2x';sh.connect(out)}
      // the crack that makes you flinch
      {const len=Math.floor(AC.sampleRate*.45),b=AC.createBuffer(1,len,AC.sampleRate),d=b.getChannelData(0);
       for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/len,2.1);
       const s=AC.createBufferSource();s.buffer=b;
       const bp=AC.createBiquadFilter();bp.type='bandpass';bp.frequency.value=2700;bp.Q.value=.6;
       s.connect(bp);bp.connect(sh);s.start(t0)}
      // a semitone-crushed cluster falling away underneath it
      [92,97,139,146,233].forEach((f,i)=>{
        const o=AC.createOscillator();o.type=i%2?'sawtooth':'square';
        o.frequency.setValueAtTime(f*3.1,t0);
        o.frequency.exponentialRampToValueAtTime(f*.55,t0+1);
        const g=AC.createGain();g.gain.value=.2;
        o.connect(g);g.connect(sh);o.start(t0);o.stop(t0+1.2)});
      // and the shriek over the top
      {const o=AC.createOscillator();o.type='sawtooth';
       o.frequency.setValueAtTime(1900,t0);
       o.frequency.exponentialRampToValueAtTime(300,t0+.5);
       const g=AC.createGain();g.gain.setValueAtTime(.26,t0);g.gain.exponentialRampToValueAtTime(.0001,t0+.58);
       o.connect(g);g.connect(sh);o.start(t0);o.stop(t0+.62)}
    }catch(e){}
    try{
      const box=document.createElement('div');
      box.style.cssText='position:fixed;inset:0;z-index:99999;background:#000;pointer-events:none;overflow:hidden;contain:strict';
      
      const im=document.createElement('img');
      im.src=GP(13);
      im.style.cssText='position:absolute;inset:-12%;width:124%;height:124%;object-fit:cover;'+
        'filter:grayscale(1) contrast(3.4) brightness(1.45) invert(1);will-change:transform';
      box.appendChild(im);sec.appendChild(box);
      const s0=performance.now();
      (function j(){
        const k=(performance.now()-s0)/900;
        if(k>=1){box.remove();return}
        const a=1-k;
        im.style.transform='translate('+((Math.random()-.5)*30*a)+'px,'+((Math.random()-.5)*30*a)+'px) scale('+(1.04+Math.random()*.12*a)+') rotate('+((Math.random()-.5)*2.6*a)+'deg)';
        if(k>.8)box.style.opacity=String((1-k)/.2);
        requestAnimationFrame(j)})();
    }catch(e){}}
  mute.onclick=()=>{muted=!muted;lab(mute,muted?'Turn sound on':'Turn sound off')};
  {const nb=$('#dnight');if(nb)nb.onclick=()=>toggleNight()}
  /* ---------- input ---------- */
  /* The bible's "ON THE TRACK" notes, made physical. Each band is a stretch of the loop
     with a drag figure (0 = free, 1 = crawling), a fog distance and a colour the light is
     pulled toward. It is one lookup and two lerps a frame — no extra geometry, no
     post-processing, nothing that scales with the size of the world.
       01  narrow and dim, a drag on the accelerator, forcing a slow start
       05  the car visibly struggles: this is the track's 'gap' moment
       09  the darkest, roughest stretch, low visibility, little control
       10  the payoff: the light opens up at the top of the second hill
     Nothing here ever stops the car, and every band releases before the next chapter. */
  const ZONES=[
    {a:.980,b:1.04,drag:.24,fog:.9,tint:[.94,.95,.98],id:'cp01'},
    {a:-.02,b:.052,drag:.24,fog:.9,tint:[.94,.95,.98],id:'cp01'},
    {a:.262,b:.330,drag:.30,fog:.80,tint:[.90,.90,.94],id:'cp05'},
    {a:.612,b:.700,drag:.26,fog:.6,tint:[.66,.68,.74],id:'cp09'},
    {a:.724,b:.806,drag:0,  fog:1.34,tint:[1.08,1.07,1.02],id:'cp10'},
  ];
  function zoneAt(u){u=((u%1)+1)%1;let d=0,f=1,t0=1,t1=1,t2=1;
    for(let i=0;i<ZONES.length;i++){const Z=ZONES[i];if(u<=Z.a||u>=Z.b)continue;
      // ease in and out of the band so nothing snaps on as you cross the line
      const w=SM(Math.min((u-Z.a),(Z.b-u))/((Z.b-Z.a)*.34));
      if(Z.drag*w>d)d=Z.drag*w;
      f=f+(Z.fog-1)*w;t0=t0+(Z.tint[0]-1)*w;t1=t1+(Z.tint[1]-1)*w;t2=t2+(Z.tint[2]-1)*w}
    return {drag:d,fog:f,tint:[t0,t1,t2]}}
  const key={};
  const KMAP={ArrowUp:'f',KeyW:'f',ArrowDown:'b',KeyS:'b',ArrowLeft:'l',KeyA:'l',ArrowRight:'r',KeyD:'r',Space:'h',ShiftLeft:'boost',ShiftRight:'boost',KeyH:'horn'};
  addEventListener('keydown',e=>{if(!active)return;if(e.code==='Escape'){if(boardEl.classList.contains('on'))closeBoard();else if(extPanel.classList.contains('on'))closeExternal();else if(fin.classList.contains('on'))$('#dfinkeep').click();else if(viewer.classList.contains('on'))closeViewer();else if(recapEl&&recapEl.el.style.display!=='none')closeSummitRecap();else if(bigmap.classList.contains('on'))toggleMap();else exitDrive();return}if(cineOn){if(goEl.classList.contains('on')){if(e.code==='KeyG'){e.preventDefault();endCine();setRide(true)}else if(KMAP[e.code]&&e.code!=='Space'){e.preventDefault();endCine();key[KMAP[e.code]]=1}}else if(e.code==='Space'||e.code==='Enter'){e.preventDefault();showGo()}return}if(viewer.classList.contains('on')&&(e.code==='ArrowLeft'||e.code==='ArrowRight')){$(e.code==='ArrowLeft'?'#dvp':'#dvnx').click();return}if(!driving||e.metaKey||e.ctrlKey||e.altKey)return;if(e.code==='KeyM'){toggleMap();return}if(e.code==='KeyT'){eg();return}if(e.code==='KeyG'){setRide(!rideOn);return}if(e.code==='KeyN'){toggleNight();return}if(e.code==='KeyR'){resetCar();return}if(e.code==='KeyC'){cycleCam();return}if(e.code==='KeyE'||(e.code==='Enter'&&e.target.tagName!=='BUTTON')){interact();return}if(e.code==='KeyL'){startRace();return}if(e.code==='KeyB'){boardEl.classList.contains('on')?closeBoard():openBoard();return}const k=KMAP[e.code];if(!k)return;key[k]=1;e.preventDefault()});
  addEventListener('keyup',e=>{const k=KMAP[e.code];if(k)key[k]=0});
  function hold(el,k){const on=e=>{e.preventDefault();key[k]=1;el.classList.add('dn');try{el.setPointerCapture(e.pointerId)}catch(_){}if(navigator.vibrate)navigator.vibrate(8)};const off=()=>{key[k]=0;el.classList.remove('dn')};el.addEventListener('pointerdown',on);['pointerup','pointercancel','lostpointercapture'].forEach(ev=>el.addEventListener(ev,off));el.addEventListener('contextmenu',e=>e.preventDefault())}
  hold($('#dL'),'l');hold($('#dR'),'r');hold($('#dgas'),'f');hold($('#dbrk'),'b');hold($('#dboost'),'boost');
  $('#dresetb').onclick=resetCar;prompt.addEventListener('click',()=>interact());

  /* ---------- tool menu: five buttons collapse behind one on touch ---------- */
  {const mb=$('#dmenu'),row=$('#drow');
   const setMenu=o=>{row.classList.toggle('open',o);mb.setAttribute('aria-expanded',o?'true':'false')};
   mb.onclick=e=>{e.stopPropagation();setMenu(!row.classList.contains('open'))};
   // any choice inside closes it, and so does a tap on the road
   row.addEventListener('click',e=>{if(e.target.closest('button'))setMenu(false)});
   addEventListener('pointerdown',e=>{
     if(!row.classList.contains('open'))return;
     if(!row.contains(e.target)&&!mb.contains(e.target))setMenu(false);
   },true);}

  /* ---------- tilt steering (phones only) ----------
     Reads gamma (left/right roll) and maps it to an analog steering value, so
     it is smoother than the binary arrow buttons. The first reading becomes
     the neutral point, which means it works however you happen to be holding
     the phone — lying flat or propped up — instead of assuming 0°. iOS 13+
     requires a user gesture to grant permission, hence the button. */
  let tiltOn=false,tiltZero=null,tiltSteer=0,steerActual=0;
  const TILT_RANGE=26;    // degrees of roll for full lock
  const TILT_DEAD=1.6;    // ignore small hand tremor
  const tiltBtn=$('#dtiltb');
  function tiltLabel(){lab(tiltBtn,tiltOn?'Tilt steering off':'Tilt steering on')}
  function onTilt(e){
    if(!tiltOn||e.gamma==null)return;
    // in landscape the roll axis is beta, in portrait it is gamma
    const land=Math.abs(window.orientation||0)===90||innerWidth>innerHeight;
    let v=land?(e.beta||0)*(((window.orientation||0)<0)?-1:1):(e.gamma||0);
    if(tiltZero===null)tiltZero=v;
    let d=v-tiltZero;
    if(Math.abs(d)<TILT_DEAD)d=0;else d-=Math.sign(d)*TILT_DEAD;
    tiltSteer=Math.max(-1,Math.min(1,d/TILT_RANGE));
  }
  async function toggleTilt(){
    if(tiltOn){tiltOn=false;tiltZero=null;tiltSteer=0;tiltLabel();toastMsg('Tilt steering off');return}
    try{
      const D=window.DeviceOrientationEvent;
      if(!D){toastMsg('This phone has no tilt sensor');return}
      if(typeof D.requestPermission==='function'){
        const r=await D.requestPermission();
        if(r!=='granted'){toastMsg('Tilt permission denied');return}
      }
      addEventListener('deviceorientation',onTilt);
      tiltOn=true;tiltZero=null;tiltLabel();
      toastMsg('Tilt on. Hold it how you like, that is centre.');
    }catch(_){toastMsg('Tilt not available here')}
  }
  if(tiltBtn){tiltBtn.onclick=toggleTilt;tiltLabel()}
  // re-centre when the phone is rotated, otherwise neutral is wrong
  addEventListener('orientationchange',()=>{tiltZero=null});
  const rot=$('#drot');let rotDismissed=false;
  function checkRot(){rot.classList.toggle('on',active&&TOUCH&&innerHeight>innerWidth&&!rotDismissed&&!cineOn&&!rideOn)}
  $('#drotx').onclick=()=>{rotDismissed=true;checkRot()};addEventListener('resize',checkRot);addEventListener('orientationchange',()=>setTimeout(()=>{resize();checkRot()},250));
  /* C cycles the camera, like any driving game: chase, far chase, low chase, bonnet, bumper */
  const CAMS=[{n:'Chase',d:6.5,h:1.95,k:1,lag:5.2,ahead:6,ly:.98,fov:55},{n:'Far chase',d:11.5,h:4.6,k:1.2,lag:4.2,ahead:7,ly:.9,fov:48},
    {n:'Low chase',d:5.5,h:1.05,k:.6,lag:7,ahead:8,ly:.66,fov:60},{n:'Bonnet',fp:1,y:.5,z:1.1,fov:66},{n:'Bumper',fp:1,y:.02,z:2.5,fov:70}];
  let camMode=0;try{camMode=Math.min(CAMS.length-1,+localStorage.getItem('sl_cam')||0)}catch(e){}
  const camQ=new THREE.Vector3(),camK={on:false,yaw:0,sp:0,y:0,card:0,top:.7,park:0,off:new THREE.Vector3(),fresh:false},CALM=matchMedia('(prefers-reduced-motion:reduce)').matches;
  function cycleCam(){camMode=(camMode+1)%CAMS.length;try{localStorage.setItem('sl_cam',camMode)}catch(e){}toastMsg('Camera: '+CAMS[camMode].n)}
  $('#dcam').onclick=()=>cycleCam();
  /* a laptop with a touch screen starts on the keys and gets the pedals the moment it is touched */
  sec.addEventListener('pointerdown',e=>{if(e.pointerType==='touch'&&!TOUCH){TOUCH=true;sec.classList.add('touch');if(active&&!cineOn)mob.classList.add('on')}},true);
  function resetCar(){const {p,tg}=at(runUp?U0:progU);PREV.ok=false;vis.fresh=true;physAcc=0;leanVf=0;leanA=0;if(vis.body)vis.body.rotation.set(0,0,0);
    chassisB.position.set(p.x,p.y+SITY()+.04,p.z);chassisB.velocity.set(0,0,0);chassisB.angularVelocity.set(0,0,0);
    chassisB.force.set(0,0,0);chassisB.torque.set(0,0,0);chassisB.linearDamping=.01;chassisB.angularDamping=.4;
    chassisB.quaternion.setFromAxisAngle(new CANNON.Vec3(0,1,0),Math.atan2(tg.x,tg.z));
    veh.wheelInfos.forEach(w=>{w.suspensionLength=SIT;w.deltaRotation=0});
    for(let i=0;i<4;i++){veh.applyEngineForce(0,i);veh.setBrake(0,i)}
    sub=0;inPond=false;steerActual=0;if(raceMode&&!lapArmed&&!lapVoid){lapVoid=true;lapEl.classList.add('void')}blip(330,.2)}
  function toastMsg(s){toast.textContent=s;clearTimeout(toast._t);
    if(window.gsap){gsap.killTweensOf(toast);
      gsap.fromTo(toast,{opacity:0,y:-10,scale:.94},{opacity:1,y:0,scale:1,duration:.45,ease:'back.out(1.7)'});
      toast._t=setTimeout(()=>gsap.to(toast,{opacity:0,y:-8,duration:.35,ease:'power2.in'}),1700)}
    else{toast.classList.add('show');toast._t=setTimeout(()=>toast.classList.remove('show'),1700)}}
  /* ---------- interaction / viewer ---------- */
  let near=null,vi=0;const seen=new Set(SAVE.seen||[]);const photosOnly=JOURNEY.filter(j=>j.photo);
  let atSummit=false,summitMoodBack=null;
  function interact(){if(atSummit){summitRecap();return}if(!near||!driving)return;if(near.final){finale();return}openViewer(near)}
  /* "Look closer": the chapter as a full page. Photographs large, the whole telling, the number, and the way on. */
  function openViewer(s){viewer.classList.add('on');driving=false;for(const k in key)key[k]=0;blip(660,.15);renderViewer(s)}
  const vfig=$('#dvfigs');
  function renderViewer(s){vi=photosOnly.indexOf(s);viewer.classList.toggle('ink',!!s.ink);
    vfig.className='n'+s.photos.length+(s.photos[0].ar>1.2?' land':'');
    vfig.innerHTML=s.photos.map(p=>'<figure style="--ar:'+p.ar+'"><img alt="'+p.cap+'" src="'+p.hi+'"><figcaption>'+p.cap+'</figcaption></figure>').join('');
    $('#dvc').textContent='Chapter '+(+s.chapter);$('#dvt').textContent=s.name;$('#dvl').textContent=s.line;$('#dvb').textContent=curl(s.full);
    $('#dvnum').innerHTML=numHTML(s.num);numIn($('#dvnum'));$('#dvn').textContent=(vi+1)+' of 13';
    const pg=$('#dvpage');pg.scrollTop=0;vfig.scrollLeft=0;
    if(window.gsap&&!CALM){gsap.fromTo([...vfig.children],{autoAlpha:0,y:26},{autoAlpha:1,y:0,duration:.6,stagger:.07,ease:'power3.out',overwrite:true});gsap.fromTo('#dview .vtx>*',{autoAlpha:0,y:14},{autoAlpha:1,y:0,duration:.5,stagger:.045,ease:'power3.out',overwrite:true})}}
  function stepViewer(d){const n=vi+d;if(n<0)return;if(n>=photosOnly.length){closeViewer();finale();return}renderViewer(photosOnly[n])}
  function closeViewer(){viewer.classList.remove('on');driving=true}
  /* ---------- summit recap: park at the peak, get a ~10s montage of the whole story ---------- */
  let recapEl=null,recapTimer=null;
  /* The montage: each chapter full screen over a blurred copy of itself, the weight huge in
     the corner, story-style progress along the top. It ends on the line, set big. */
  function buildRecap(){
    if(recapEl)return recapEl;
    const el=document.createElement('div');el.className='rcp';el.style.display='none';
    el.innerHTML='<div class="rcp-bar"></div><figure class="rcp-fig"><img alt=""></figure>'+
      '<div class="rcp-cap"><div class="rcp-ch"></div><div class="rcp-nm"></div></div><div class="rcp-bw"></div>'+
      '<div class="rcp-q"><span>I did it.</span><span>You can too.</span><em>Swastik</em></div><button type="button" class="dbtn rcp-skip">Skip</button>';
    el.addEventListener('click',()=>closeSummitRecap());
    sec.appendChild(el);   // inside the stage, or it would vanish behind a fullscreen game
    const q=s=>el.querySelector(s);
    recapEl={el,img:q('.rcp-fig img'),ch:q('.rcp-ch'),nm:q('.rcp-nm'),bw:q('.rcp-bw'),bar:q('.rcp-bar')};return recapEl}
  function closeSummitRecap(){
    if(recapTimer){recapTimer.forEach(id=>clearTimeout(id));recapTimer=null}
    if(recapEl){recapEl.el.style.opacity='0';setTimeout(()=>{if(recapEl){recapEl.el.style.display='none';recapEl.el.classList.remove('quote')}},450)}
    driving=true}
  function summitRecap(){
    driving=false;for(const k in key)key[k]=0;
    // opening sting: a short rising arpeggio
    [440,554,659,880].forEach((f,k)=>setTimeout(()=>blip(f,.22,.09),k*90));
    const r=buildRecap();
    const chapters=JOURNEY.filter(J=>J.photo).map(J=>({src:J.photo,ch:'Chapter '+(+J.chapter),nm:J.name,bw:J.bw}));
    if(!chapters.length){closeSummitRecap();return}
    const CH_STEP=720,QUOTE_HOLD=4600;
    r.bar.innerHTML=chapters.map(()=>'<i><b></b></i>').join('');const segs=[...r.bar.children];
    r.el.classList.remove('quote');r.el.style.display='block';requestAnimationFrame(()=>r.el.style.opacity='1');
    const paint=(s,idx)=>{segs.forEach((g,i)=>{g.className=i<idx?'done':'';if(i===idx){g.style.setProperty('--d',CH_STEP+'ms');g.offsetWidth;g.className='run'}});
      r.img.style.opacity='0';
      setTimeout(()=>{if(!recapEl)return;r.img.src=s.src;
        r.img.classList.remove('kb');r.img.offsetWidth;r.img.classList.add('kb');
        r.ch.textContent=s.ch;r.nm.textContent=s.nm;r.bw.innerHTML=s.bw?(s.bw+'<small>kg</small>'):'';r.img.style.opacity='1'},140)};
    paint(chapters[0],0);
    const timers=[];
    chapters.forEach((s,idx)=>{if(idx===0)return;timers.push(setTimeout(()=>paint(s,idx),idx*CH_STEP))});
    const quoteAt=chapters.length*CH_STEP;
    timers.push(setTimeout(()=>{segs.forEach(g=>g.className='done');r.el.classList.add('quote');
      // closing chord: a small resolving cadence
      [523,659,784].forEach((f,k)=>setTimeout(()=>blip(f,.5,.08),k*70))},quoteAt));
    timers.push(setTimeout(closeSummitRecap,quoteAt+QUOTE_HOLD));
    recapTimer=timers;}
  $('#dvx').onclick=closeViewer;$('#dvback').onclick=closeViewer;$('#dvp').onclick=()=>stepViewer(-1);$('#dvnx').onclick=()=>stepViewer(1);
  /* ---------- story + guidance ---------- */
  const storyEl=$('#dstory'),objEl=$('#dobj'),objArrow=$('#dobjarrow'),objTxt=$('#dobjtxt'),objM=$('#dobjm');
  const ask=t=>{prompt.innerHTML=(TOUCH?'':'<kbd>E</kbd>')+'<span>'+t+'</span>'};
  const nextStation=()=>stations.find(s=>!seen.has(s.id)&&s.u>=progU-.03)||stations.find(s=>!seen.has(s.id))||null;
  function bodyweight(){let bw=68;stations.forEach(s=>{if(seen.has(s.id))bw=Math.max(bw,s.bw)});return bw}
  function updBW(){kgEl.innerHTML=bodyweight()+'<small>kg</small>';$('#dkgn').textContent=seen.size?seen.size+' of 13':'';seenEl.innerHTML=JOURNEY.map(j=>'<i'+(seen.has(j.id)?' class="on"':'')+'></i>').join('')}
  /* ---------- the telling ----------
     Each chapter owns a stretch of road that starts well before its boards. On that stretch the story runs in
     one calm spot at the lower left, one thought at a time, each held long enough to read. Driving yourself, a
     thought that no longer fits before the next chapter is dropped (narration first; the title, his own words
     and the number last). In ride along nothing is dropped: the car takes exactly as long as the telling. */
  const curl=t=>String(t).replace(/(^|\s)'/g,'$1\u2018').replace(/'/g,'\u2019');
  const CHU=JOURNEY.map((J,i)=>{if(!i)return 0;const gap=(J.u-JOURNEY[i-1].u)*TLEN;return J.u-Math.min(42,gap*.76)/TLEN});
  const TALE={on:false,ch:-1,seq:[],k:-1,t:0,dur:0,clock:0,now:'',duck:0,over:false};
  const readT=t=>1.35+String(t).length*.043;
  /* side view of a loaded bar, or his bodyweight on the line from 68 to 102 */
  function numHTML(N){if(!N)return '';let art='';
    if(N.kg){const P=[],G=[];let left=(N.kg-20)/2;const put=(L,out)=>[25,20,15,10,5,2.5,1.25].forEach(p=>{while(L.v>=p-.01){L.v-=p;out.push(p)}});
      const L={v:left};put(L,P);if(N.goal){const Q={v:(N.goal-N.kg)/2};put(Q,G)}
      const half=s=>{let x=0,o='<i class="cl"></i>';P.forEach(p=>{const [c,h,w]=PCOL[p];o+='<i class="pl" style="--c:'+c+';--h:'+h+';--w:'+w+'"></i>'});G.forEach(p=>{const [c,h,w]=PCOL[p];o+='<i class="pl gh" style="--h:'+h+';--w:'+w+'"></i>'});return '<span class="sd s'+s+'">'+o+'</span>'};
      art='<div class="nb" aria-hidden="true">'+half(0)+'<i class="sh"></i>'+half(1)+'</div>'}
    else if(N.body){const f=v=>((v-68)/34*100).toFixed(1)+'%';art='<div class="nw" aria-hidden="true"><i class="ln"></i><i class="fl" style="--a:'+f(68)+';--b:'+f(N.body)+'"></i><i class="mk" style="left:'+f(N.body)+'"></i><span>68</span><span>102</span></div>'}
    else if(N.seg)art='<div class="nq" aria-hidden="true">'+N.seg.map(([m,t])=>'<span style="flex:'+m+'"><i></i>'+t+', '+m+' months</span>').join('')+'</div>';
    return '<div class="nv"><b>'+(N.kg||N.body||N.big)+'</b><small>'+(N.unit||'kg')+'</small></div>'+art+'<p class="ns">'+N.sub+'</p>'}
  /* the plates go on one pair at a time, the weight counts up with them */
  function numIn(el){if(!window.gsap||CALM)return;const b=el.querySelector('.nv b');if(!b)return;const v=parseFloat(b.textContent),dec=v%1?1:0,o={v:0};
    [0,1].forEach(s=>{const P=el.querySelectorAll('.s'+s+' .pl');if(P.length)gsap.fromTo(P,{x:s?90:-90,autoAlpha:0},{x:0,autoAlpha:1,duration:.5,stagger:.09,ease:'power3.out',delay:.1})});
    const fl=el.querySelector('.fl');if(fl)gsap.fromTo([fl],{scaleX:0},{scaleX:1,duration:1.1,ease:'power2.out',delay:.1});
    if(v>20)gsap.to(o,{v,duration:1,ease:'power2.out',onUpdate:()=>{b.textContent=o.v.toFixed(dec)},onComplete:()=>{b.textContent=v}})}
  const tellBox=$('#dtell');
  function tellShow(it,J){const old=tellBox.firstElementChild,d=document.createElement('div');d.className='ti '+it.k;
    if(it.k==='title')d.innerHTML='<span class="te">Chapter '+(+J.chapter)+'</span><b>'+J.name+'</b>';
    else if(it.k==='num')d.innerHTML=numHTML(J.num);
    else d.textContent=it.t;
    tellBox.appendChild(d);storyEl.classList.add('on');TALE.now=it.k==='title'?'['+J.name+']':it.k==='num'?'#'+(J.num.kg||J.num.body||J.num.big):it.t;
    if(window.gsap){if(old)gsap.to(old,{autoAlpha:0,duration:.22,overwrite:true,onComplete:()=>old.remove()});gsap.fromTo(d,{autoAlpha:0,y:CALM?0:it.k==='title'?26:12},{autoAlpha:1,y:0,duration:it.k==='title'?.8:.45,delay:old?.2:0,ease:'power3.out'})}
    else if(old)old.remove();
    while(tellBox.children.length>2)tellBox.firstElementChild.remove();
    if(it.k==='num')numIn(d)}
  function tellStop(){TALE.on=false;TALE.seq=[];TALE.k=-1;TALE.now='';storyEl.classList.remove('on');tellBox.innerHTML=''}
  function tellChapter(i){if(raceMode||cineOn){tellStop();return}const J=JOURNEY[i];
    TALE.seq=[{k:'title',dur:2.7,must:1}].concat(J.b.map(([k,t,own])=>k==='q'?{k:'q',t:J.line,dur:readT(J.line),must:1}:k==='num'?{k,dur:3.3,must:1}:{k:own?'q':k,t:own?'\u201c'+t+'\u201d':t,dur:readT(t)}));
    TALE.ch=i;TALE.k=-1;TALE.t=0;TALE.dur=0;TALE.on=true;TALE.duck=2.6;TALE.over=false;tellBox.innerHTML='';tellNext()}
  const tellLeft=()=>TALE.on?Math.max(0,TALE.dur-TALE.t)+TALE.seq.slice(TALE.k+1).reduce((a,q)=>a+q.dur,0):0;
  /* metres of road left on this chapter's stretch */
  const chEnd=i=>i<12?CHU[i+1]:1.0;
  function tellNext(){const J=JOURNEY[TALE.ch];let k=TALE.k+1;
    if(!rideOn){const avail=Math.max(0,chEnd(TALE.ch)-progU)*TLEN/Math.max(3.5,chassisB.velocity.length());
      while(k<TALE.seq.length&&!TALE.seq[k].must&&TALE.seq.slice(k).reduce((a,q)=>a+q.dur,0)>avail)k++}
    if(k>=TALE.seq.length){TALE.over=true;TALE.on=false;TALE.now='';storyEl.classList.remove('on');const d=tellBox.firstElementChild;if(d)(window.gsap?gsap.to(d,{autoAlpha:0,duration:.4,onComplete:()=>d.remove()}):d.remove());
      if(J.final&&!raceMode&&progU>.9)setTimeout(()=>{if(active&&driving&&!raceMode)finale()},500);return}
    TALE.k=k;TALE.t=0;TALE.dur=TALE.seq[k].dur;tellShow(TALE.seq[k],J)}
  function storyTick(dt){TALE.clock+=dt;TALE.duck=Math.max(0,TALE.duck-dt);if(!TALE.on)return;if(raceMode){tellStop();return}TALE.t+=dt;if(TALE.t>=TALE.dur)tellNext()}
  /* ---------- ride along ----------
     The car drives itself: on the left lane, along the same curve the traffic follows. Its speed is worked out
     from the road and the words left on this chapter, quick on the way in and out, near walking pace while the
     boards are in front of it. Any driving key, pedal or tilt hands it straight back at the speed it has. */
  const RD={v:0,want:0,u:0,lane:-1.45,t:0},rideCam={w:0,side:0,x:0,z:0,off:0},rideB=$('#dride'),rideB2=$('#dride2');
  function setRide(on,byKey){on=!!on;if(rideOn===on)return;rideOn=on;sec.classList.toggle('ride',on);
    rideB.firstElementChild.textContent=on?'Take the wheel':'Ride along';lab(rideB2,on?'Take the wheel':'Ride along');
    if(on){for(const k in key)key[k]=0;tiltSteer=0;if(raceMode)stopRace();hint.classList.remove('on');toast._t&&clearTimeout(toast._t);toast.style.opacity=0;
      const rn=roadNear(chassisB.position.x,chassisB.position.z);if(rn.d>7||rn.branch||rn.ring||sub>0)resetCar();
      RD.u=runUp?U0:progU;RD.v=Math.max(0,Math.min(9,chassisB.velocity.length()));if(act>=0&&!TALE.on&&!TALE.over)tellChapter(act);
      if(TOUCH)mob.classList.remove('on')}
    else if(active&&!cineOn){if(TOUCH)mob.classList.add('on');if(byKey)toastMsg('You have the wheel')}
    checkRot()}
  rideB.onclick=()=>{setRide(!rideOn);rideB.blur()};rideB2.onclick=()=>setRide(!rideOn);
  const rideW=d=>{const s=SM((33-d)/12)*SM((d-1.5)/7);return 1+5.2*(1-s)}; // d: metres still to go to the boards
  function rideDrive(dt){const cp=chassisB.position;
    for(let i=0;i<2;i++){const {p,tg}=at(RD.u);RD.u+=((cp.x-p.x)*tg.x+(cp.z-p.z)*tg.z)/TLEN}
    RD.u=((RD.u%1)+1)%1;const here=runUp&&RD.u>.9?RD.u-1:RD.u,ch=Math.max(0,act),J=JOURNEY[ch],end=ch===12?.992:chEnd(ch)+.001;
    /* the integral of 1/speed over what is left of the stretch says how fast the slow part may be */
    if((RD.t-=dt)<=0){RD.t=.12;let I=0;const n=36,D=Math.max(0,end-here)*TLEN;for(let i=0;i<n;i++){const u=here+(end-here)*(i+.5)/n;I+=D/n/rideW((J.u-u)*TLEN)}
      const left=tellLeft();RD.want=left>.4?Math.max(.45,Math.min(11,I/left*rideW((J.u-here)*TLEN))):ch===12?Math.min(5,D*.5):7.5}
    RD.v+=Math.max(-4.5*dt,Math.min(2.4*dt,RD.want-RD.v));
    const L=at(RD.u+(4.2+RD.v*.55)/TLEN),tx=L.p.x+L.n.x*RD.lane-cp.x,tz=L.p.z+L.n.z*RD.lane-cp.z,f=fwdScratch;f.set(0,0,1);chassisB.quaternion.vmult(f,f);
    let e=Math.atan2(tx,tz)-Math.atan2(f.x,f.z);e=Math.atan2(Math.sin(e),Math.cos(e));
    const w=Math.max(-.9,Math.min(.9,e*Math.min(2.4,.35+RD.v*.42))),h=Math.hypot(f.x,f.z)||1,v=chassisB.velocity;
    v.x=f.x/h*RD.v;v.z=f.z/h*RD.v;chassisB.angularVelocity.y=w;
    const st=Math.max(-.42,Math.min(.42,Math.atan2(2.7*w,Math.max(1.2,RD.v))));steerActual+=(st-steerActual)*Math.min(1,dt*7);veh.setSteeringValue(steerActual,0);veh.setSteeringValue(steerActual,1);
    for(let i=0;i<4;i++){veh.applyEngineForce(0,i);veh.setBrake(0,i)}
    if(RD.v-RD.want>.7)tailM.emissiveIntensity=5}
  /* the window seat: while the boards come up, the shot drifts towards them */
  function rideLook(dt){const k=rideCam.w,s=JOURNEY[Math.max(0,act)].side,pt=W<H,rx=-Math.cos(camK.yaw),rz=Math.sin(camK.yaw);rideCam.off+=(s*(pt?1:.0)-rideCam.off)*(1-Math.exp(-dt*1.2));
    rideCam.side+=(s-rideCam.side)*(1-Math.exp(-dt*1.4));const a=rideCam.side*k;
    const cx=-a*(pt?.9:1.5);C.position.x+=rx*cx;C.position.z+=rz*cx;C.position.y+=k*(pt?.5:.25);
    const lx=a*(pt?2.6:1.15);lookT.x+=rx*lx;lookT.z+=rz*lx;lookT.y+=k*(pt?.35:.18)}
  /* traffic keeps to the other lane while the car drives itself, and nobody runs into anybody */
  function rideTraffic(dt){for(let i=0;i<traffic.length;i++){const t=traffic[i];if(t.l0===undefined){t.l0=t.lane;t.b0=t.base}
      const want=rideOn?2.05:t.l0;t.lane+=(want-t.lane)*(1-Math.exp(-dt*.9));let b=t.b0;
      if(rideOn||Math.abs(t.lane-t.l0)>.2)for(let j=0;j<traffic.length;j++){if(j===i)continue;const o=traffic[j];let g=(o.u-t.u)*TLEN;if(g<0)g+=TLEN;if(g<16)b=Math.min(b,Math.max(.4,o.spd*(g-6)/8))}
      t.base=b}
    const J=JOURNEY[Math.max(0,act)],d=(J.u-progU)*TLEN,on=rideOn&&TALE.on?SM((42-d)/14)*SM((d-1)/8):0;rideCam.w+=(on-rideCam.w)*(1-Math.exp(-dt*1.3))}
  /* ---------- the end ---------- */
  const fin=$('#dfin');
  [['#dfinA',68,{body:102,sub:'Bodyweight'}],['#dfinB',120,{kg:230,sub:'Deadlift, first PR to the record'}]].forEach(([q,a,N])=>{$(q).innerHTML=numHTML(N).replace('<b>','<em>'+a+' to </em><b>')});
  {const f=$('#dfinp');f.innerHTML=[['bImg-900','68 kg','.55'],['aImg-900','102 kg','.4615']].map(([n,c,a])=>'<figure style="--ar:'+a+'"><img alt="Swastik at '+c+'" data-src="/assets/img/'+n+'.webp"><figcaption>'+c+'</figcaption></figure>').join('')}
  function finale(){if(fin.classList.contains('on'))return;setRide(false);tellStop();fin.classList.add('on');driving=false;for(const k in key)key[k]=0;if(TOUCH)mob.classList.remove('on');chassisB.velocity.set(0,0,0);blip(392,.5,.1);setTimeout(()=>blip(523,.6,.1),180);
    fin.scrollTop=0;$$('#dfinp img').forEach(i=>{if(!i.src)i.src=i.dataset.src});numIn($('#dfinA'));numIn($('#dfinB'));if(window.gsap&&!CALM)gsap.fromTo('#dfin .fin-in>*',{autoAlpha:0,y:22},{autoAlpha:1,y:0,duration:.6,stagger:.08,ease:'power3.out',overwrite:true})}
  function driveAgain(){progU=0;runUp=true;act=-1;tellStop();resetCar();C.position.set(chassisB.position.x,chassisB.position.y+4,chassisB.position.z);camK.on=false;if(TOUCH)mob.classList.add('on')}
  $('#dfintrial').onclick=()=>{fin.classList.remove('on');exitDrive();const el=$('#apply');el&&setTimeout(()=>el.scrollIntoView({behavior:'smooth'}),120)};
  $('#dfinkeep').onclick=()=>{fin.classList.remove('on');driving=true;driveAgain()};
  $('#dfinx').onclick=()=>{fin.classList.remove('on');driving=true};
  $('#dfinwa').onclick=()=>{fin.classList.remove('on');askExternal('https://wa.me/'+((window.SL_CFG&&SL_CFG.WHATSAPP)||'917384221979')+'?text='+WA_TXT)};
  const beamM=new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.16,depthWrite:false,toneMapped:false});const beam=new THREE.Mesh(new THREE.CylinderGeometry(1.4,1.4,46,20,1,true),beamM);beam.visible=false;S.add(beam); // the board, the pill and the map already say where to go
  const ringB=new THREE.Mesh(new THREE.RingGeometry(2.2,2.6,36),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.7,side:THREE.DoubleSide,depthWrite:false}));ringB.rotation.x=-Math.PI/2;ringB.visible=false;S.add(ringB);beam.name='beam';ringB.name='ring'; // the boards are easy to see now, no marker on the grass
  const guideArrow=new THREE.Group();{const ah=new THREE.Shape();ah.moveTo(0,.62);ah.lineTo(.62,-.1);ah.lineTo(.62,-.5);ah.lineTo(0,.16);ah.lineTo(-.62,-.5);ah.lineTo(-.62,-.1);ah.closePath();const am=new THREE.Mesh(new THREE.ExtrudeGeometry(ah,{depth:.07,bevelEnabled:false}),new THREE.MeshBasicMaterial({color:0xffffff,toneMapped:false,transparent:true,opacity:.92}));am.rotation.x=Math.PI/2;am.scale.setScalar(.62);guideArrow.add(am)}S.add(guideArrow);
  /* ---------- minimap ---------- */
  const MAPS=SAMP.filter((_,i)=>i%2===0);let mapRot=0;
  /* The static half of the map (water, woods, road, hill) never changes, so draw it once
     into an offscreen bitmap. Re-stroking 150 trees as canvas arcs several times a second
     was costing real frames for a 180px widget. */
  const MAPR=116*MK*LAND+26;let mapCache=null;
  /* where each chapter's name sits next to its dot on the big map, so none of them collide */
  const LOFF=[[12,6],[0,-17],[12,-13],[13,2],[13,0],[13,-3],[12,14],[-12,12],[-13,0],[-13,-4],[-13,3],[-12,-6],[0,18]];
  const MC={land:'#dfe9d6',tree:'#a9c99a',road:'#0f1013',mute:'#5e6169',water:'#8fcbe8'};
  function buildMapCache(){
    const CS=1100,k=(CS/2)/MAPR,cv2=document.createElement('canvas');cv2.width=cv2.height=CS;
    const c=cv2.getContext('2d');c.translate(CS/2,CS/2);c.lineCap=c.lineJoin='round';
    const dot=(x,z,r,f)=>{c.fillStyle=f;c.beginPath();c.arc(x*k,z*k,r,0,6.283);c.fill()};
    dot(POND.x,POND.z,POND.r*k,MC.water);
    c.fillStyle='#cfd3d9';c.beginPath();c.rect((PG.x-12)*k,(PG.z-12)*k,24*k,24*k);c.fill();
    treePts.forEach(([x,z])=>dot(x,z,2.6,MC.tree));
    c.strokeStyle='#cdbf9f';c.lineWidth=5;SPURS.forEach(pts=>{c.beginPath();pts.forEach(([x,z],i)=>i?c.lineTo(x*k,z*k):c.moveTo(x*k,z*k));c.stroke()});
    dot(VZ.volc.x,VZ.volc.z,VZ.volc.R*.8*k,'#6b7078');dot(VZ.volc.x,VZ.volc.z,VZ.volc.cr*k,'#ff7a2a');
    dot(VZ.stunt.x,VZ.stunt.z,VZ.stunt.r*k,'#cfd3d9');dot(VZ.ufo.x,VZ.ufo.z,VZ.ufo.r*k,'#cfd3d9');
    c.fillStyle='#cfd3d9';c.fillRect((VZ.monu.x-36)*k,(VZ.monu.z-9)*k,72*k,18*k);
    c.strokeStyle='#8d929b';c.lineWidth=6*k;c.beginPath();BSAMP.forEach((p,i)=>i?c.lineTo(p.x*k,p.z*k):c.moveTo(p.x*k,p.z*k));c.stroke();
    c.beginPath();c.arc(RING.x*k,RING.z*k,RING.r*k,0,6.283);c.stroke();
    c.strokeStyle='#9da2ab';c.lineWidth=8.5*k;c.beginPath();MAPS.forEach((p,i)=>i?c.lineTo(p.x*k,p.z*k):c.moveTo(p.x*k,p.z*k));c.closePath();c.stroke();
    mapCache=cv2;
  }
  function drawMap(c,size,big){const sc=size/2/(big?116*MK*LAND+14:62),px=size/(big?640:150);c.clearRect(0,0,size,size);c.save();
    c.fillStyle=MC.land;c.fillRect(0,0,size,size);c.translate(size/2,size/2);c.lineCap=c.lineJoin='round';
    const q=chassisB.quaternion,yaw=Math.atan2(2*(q.w*q.y+q.x*q.z),1-2*(q.y*q.y+q.z*q.z));
    if(!big){let d=(yaw+Math.PI-mapRot);d=Math.atan2(Math.sin(d),Math.cos(d));mapRot+=d*.1;c.rotate(mapRot);c.translate(-chassisB.position.x*sc,-chassisB.position.z*sc)}
    if(!mapCache)buildMapCache();
    {const s=MAPR*sc;c.drawImage(mapCache,-s,-s,s*2,s*2)}
    // the road behind you turns to ink
    c.strokeStyle=MC.road;c.lineWidth=(big?4:5)*px;c.beginPath();const n=Math.floor(progU*MAPS.length);for(let i=0;i<=n&&i<MAPS.length;i++){const p=MAPS[i];i?c.lineTo(p.x*sc,p.z*sc):c.moveTo(p.x*sc,p.z*sc)}c.stroke();
    const t=performance.now()/500,NX=nextStation();
    const mark=(x,z,r,fill,line)=>{c.beginPath();c.arc(x*sc,z*sc,r*px,0,6.283);c.fillStyle=fill;c.fill();if(line){c.strokeStyle=line;c.lineWidth=2*px;c.stroke()}};
    const text=(s,x,z,dx,dy,w,col)=>{c.font=FONT(w||600,13*px);c.textAlign=dx<0?'right':dx?'left':'center';c.textBaseline='middle';c.lineWidth=4*px;c.strokeStyle='rgba(255,255,255,.92)';c.fillStyle=col||MC.road;const X=x*sc+dx*px,Y=z*sc+(dy||0)*px;c.strokeText(s,X,Y);c.fillText(s,X,Y)};
    traffic.forEach(tc=>{const pt=at(tc.u).p;mark(pt.x,pt.z,big?3:2.4,'#5e6169')});
    stations.forEach(s=>{const on=seen.has(s.id),pulse=near===s||NX===s;
      if(pulse){c.strokeStyle=MC.road;c.lineWidth=1.5*px;c.beginPath();c.arc(s.pos.x*sc,s.pos.z*sc,((big?11:7)+Math.sin(t)*2)*px,0,6.283);c.stroke()}
      mark(s.pos.x,s.pos.z,big?6:4,on?'#0f1013':'#ffffff','#0f1013');
      if(big){const [dx,dy]=LOFF[s.chapter-1];text((+s.chapter)+'  '+s.name,s.pos.x,s.pos.z,dx,dy)}});
    {const mC=curMission();
     if(missOn&&mC&&mC.id==='rings'){const qA=rings[ringIdx];if(qA&&!qA.done){mark(qA.pos.x,qA.pos.z,big?6:4,'#f4b400','#0f1013');if(big)text('Ring '+(ringIdx+1)+' of 6',qA.pos.x,qA.pos.z,12)}}}
    mark(PEAK.x,PEAK.z,(big?6:4)+(atSummit?Math.sin(t):0),'#ffffff','#5e6169');
    if(big){[['Stunt park',VZ.stunt],['UFO',VZ.ufo],['The 230',VZ.monu],['Pond',POND],['Playground',PG]].forEach(([s,q])=>text(s,q.x,q.z,0,0,500,MC.mute));
      text('Volcano',VZ.volc.x,VZ.volc.z,0,28,500,MC.mute);text('Summit',PEAK.x,PEAK.z,PEAK.x>0?-6:6,18,500,MC.mute)}
    c.translate(chassisB.position.x*sc,chassisB.position.z*sc);c.rotate(Math.PI-yaw);c.scale(px*(big?1.5:1.25),px*(big?1.5:1.25));c.fillStyle='#d01f2d';c.strokeStyle='#ffffff';c.lineWidth=1.6;c.beginPath();c.moveTo(0,-8);c.lineTo(5.6,6);c.lineTo(0,3);c.lineTo(-5.6,6);c.closePath();c.fill();c.stroke();c.restore()}
  function toggleMap(){const on=!bigmap.classList.contains('on');bigmap.classList.toggle('on',on);driving=!on;for(const k in key)key[k]=0;if(on)drawMap(bmc.getContext('2d'),bmc.width,true)}
  $('#dmapb').onclick=e=>{toggleMap();e.currentTarget.blur()};$('#dbigx').onclick=toggleMap;
  /* ---------- loop ---------- */
  const camT=new THREE.Vector3(),look=new THREE.Vector3(),fwd=new THREE.Vector3(),tmp=new THREE.Vector3(),lastV=new THREE.Vector3();
  let leanVf=0,leanA=0;const leanF=new CANNON.Vec3(),skUp=new THREE.Vector3(0,1,0),skN=new THREE.Vector3(),skQ=new THREE.Quaternion(),skQ2=new THREE.Quaternion(),skM=new THREE.Matrix4(),skP=new THREE.Vector3(),skS=new THREE.Vector3(1,1,1);
  let last=performance.now(),flipT=0,frameN=0,spdS=0,shake=0,idleT=0,cineOn=false,inPond=false,sub=0,pondToast=0,liftShown=false,missHint=false,airT=0;
  let act=-1,chapEase=0,camRoll=0;const lookT=new THREE.Vector3();
  /* ---------- per-step chassis forces (runs inside every physics step) ---------- */
  let gradeNow=0,physAcc=0;const PSTEP=1/60;
  const PREV={p:new CANNON.Vec3(),q:new CANNON.Quaternion(),ok:false},qA=new THREE.Quaternion(),qB=new THREE.Quaternion();
  const shD=new THREE.Vector3(),shR=new THREE.Vector3(),shU=new THREE.Vector3();
  function physStep(h){
      /* the UFO beam: cancels gravity and eases the car toward a target climb rate, every substep */
      if(ufoLift!==null){fScratch.set(0,chassisB.mass*(24+(ufoLift-chassisB.velocity.y)*5),0);chassisB.applyForce(fScratch,chassisB.position)}
      if(sub>0){
        // buoyancy scales with how submerged it is and is capped under its own weight, so it wallows instead of taking off
        const lift=chassisB.mass*24*sub*.88;
        fScratch.set(0,lift,0);chassisB.applyForce(fScratch,chassisB.position);
        // water grabs the hull: kill spin and sideways slide
        const av=chassisB.angularVelocity,k=Math.min(.55,sub*9*h);av.x-=av.x*k;av.z-=av.z*k;av.y-=av.y*k*.5;
        // quadratic drag, so wading has real weight to it
        const v=chassisB.velocity,vs=v.length();
        if(vs>.05){const dq=Math.min(chassisB.mass*13,vs*vs*7.5)*sub;fScratch.set(-v.x/vs*dq,-v.y/vs*dq*.4,-v.z/vs*dq);chassisB.applyForce(fScratch,chassisB.position)}}
      /* ---------- chassis dynamics ----------
         Three things a raycast vehicle does not give you for free, and all three are
         what made this car feel like a brick on ice. An anti-roll bar per axle, which
         trades load across the car in a corner instead of letting it lean over and ride
         on two wheels. Aero, so the top end tapers off on its own and the faster you go
         the harder the floor is pressed into the road. And tyre grip that scales with how
         hard each wheel is actually loaded — a wheel that has gone light in a corner now
         gives up grip the way a real one does, which is where the understeer comes from. */
      /* Everything below reuses scratch vectors and arrays held outside the loop. This
         block runs sixty times a second, and the version that allocated a dozen Vec3s
         and two arrays per frame handed the collector a steady drip of garbage for no
         reason — which is exactly the kind of thing that shows up as stutter. */
      {const wi=veh.wheelInfos,STATIC=chassisB.mass*Math.abs(world.gravity.y)/4;
       UPV.set(0,1,0);chassisB.quaternion.vmult(UPV,bodyUp);
       for(let i=0;i<wi.length;i++){const w=wi[i],rest=w.suspensionRestLength||1;
         const sf=+w.suspensionForce;
         wLoad[i]=w.isInContact&&isFinite(sf)?Math.max(0,sf):0;
         wComp[i]=w.isInContact?Math.max(0,Math.min(1,w.suspensionLength/rest)):1}
       // anti-roll bars — front axle is wheels 0/1, rear is 2/3. Unrolled, so no closure per frame.
       if(!inPond)for(let ax=0;ax<2;ax++){
         const l=ax*2,r=l+1,k=ax?ARB_R:ARB_F;
         // both wheels on the axle have to be down, or landing off a ramp gets jumpy
         if(!wi[l].isInContact||!wi[r].isInContact||!wi[l].raycastResult||!wi[r].raycastResult)continue;
         const fN=(wComp[l]-wComp[r])*k;if(!isFinite(fN)||Math.abs(fN)<1)continue;
         bodyUp.scale(-fN,fScratch);chassisB.applyForce(fScratch,wi[l].raycastResult.hitPointWorld);
         bodyUp.scale(fN,fScratch);chassisB.applyForce(fScratch,wi[r].raycastResult.hitPointWorld)}
       /* Aero is drag only, applied at the centre of mass so it cannot pitch the car.
          Downforce was tried and thrown out: on springs this soft it squashed the
          suspension until the floor grounded out, which cost half the top speed and
          eventually put the car on its roof. Drag on its own does the useful half —
          it tapers the top end and, because it pulls at the centre of mass while the
          drive pushes at the rear contact patches, it settles the nose under power. */
       if(!inPond){const vv=chassisB.velocity,vs=Math.hypot(vv.x,vv.z);
         if(vs>.5&&isFinite(vs)){
           const dg=Math.min(chassisB.mass*8,vs*vs*AERO_DRAG);
           fScratch.set(-vv.x/vs*dg,0,-vv.z/vs*dg);chassisB.applyForce(fScratch,chassisB.position)}}
       lvScratch.copy(chassisB.velocity);chassisB.quaternion.conjugate(qScratch);qScratch.vmult(lvScratch,lvScratch);
       const lateral=Math.min(1,Math.abs(lvScratch.x)/8),rearGrip=key.h?.58:1,
             grip=V.slip*wx.slip*(1-sub*.72)*(1+gradeNow*.55)*(1+lateral*.22);
       for(let i=0;i<wi.length;i++){
         // load sensitivity: grip climbs with load, but slower than the load does
         const lr=STATIC>0?wLoad[i]/STATIC:1;
         const ls=wi[i].isInContact?Math.max(.4,Math.pow(Math.min(LOAD_CAP,lr),LOAD_EXP)):1;
         wi[i].frictionSlip=grip*(i>1?rearGrip:1)*(isFinite(ls)?ls:1)}
       /* stability control: off the handbrake, the car may not turn much faster than its front wheels ask it to,
          so lifting or braking hard in a bend tightens the line a little instead of swinging the tail round */
       if(!key.h&&!inPond&&ufoLift===null&&wi[2].isInContact&&wi[3].isInContact&&lvScratch.z>4){const av=chassisB.angularVelocity,w=lvScratch.z/2.8*Math.tan(steerActual),m=.16+.10*Math.abs(w),ex=av.y-Math.max(w-m,Math.min(w+m,av.y));av.y-=ex*Math.min(1,h*11)}
       // nothing above is allowed to hand the solver a NaN — that is what used to launch the car
       const F=chassisB.force,T=chassisB.torque;
       if(!isFinite(F.x)||!isFinite(F.y)||!isFinite(F.z))F.set(0,0,0);
       if(!isFinite(T.x)||!isFinite(T.y)||!isFinite(T.z))T.set(0,0,0)}
  }
  world.addEventListener('preStep',()=>{PREV.p.copy(chassisB.position);PREV.q.copy(chassisB.quaternion);PREV.ok=true;
    if(active&&driving)physStep(PSTEP)});
  let raf=0;
  /* nothing is drawn unless the game is open: the page shows a still, not a second renderer */
  function loop(now){if(!active){raf=0;return}raf=requestAnimationFrame(loop);
    const dt=Math.min(.1,(now-last)/1000);last=now;frameN++;
    watchFps(dt);
    const sp=chassisB.velocity.length();
    if(active&&driving){storyTick(dt);
      if(rideOn&&(key.f||key.b||key.l||key.r||key.h||key.boost||Math.abs(tiltSteer)>.3))setRide(false,true);
      const f=key.f?1:0,b=key.b?1:0,l=key.l?1:0,rr=key.r?1:0;
      // water: how far the hull is under the waterline, 0 on dry land, 1 fully submerged
      {const pd=Math.hypot(chassisB.position.x-POND.x,chassisB.position.z-POND.z),pr=pondR(chassisB.position.x,chassisB.position.z);
       sub=pd<pr*1.05?Math.max(0,Math.min(1,(WATER_Y-(chassisB.position.y-.52))/1.5)):0}
      inPond=sub>.06;
      ZN=zoneAt(progU);const zd=ZN.drag;
      padT=Math.max(0,padT-dt);const boost=(key.boost||padT>0)?1:0;
      const eMul=(1-sub*.66)*(1-zd*.52),vmax=V.max*(1+boost*.28)*(1-sub*.68)*(1-zd*.38);
      /* Tractive force used to be flat all the way to the cap, so the car pulled just as
         hard at 90 as it did from rest and then hit a wall. This is the shape a gearbox
         actually gives you: strong off the line, tapering as the revs run out. */
      // pitch: +1 nose-down (descending), -1 nose-up. Taken from the chassis forward axis.
      const fwd=fwdScratch;fwd.set(0,0,1);chassisB.quaternion.vmult(fwd,fwd);
      const grade=Math.max(0,-fwd.y);gradeNow=grade;
      /* Tractive force. The engine is deliberately modest now — it used to be strong enough
         to reach 60 km/h in under a second, which is why the smallest touch of throttle sent
         the car flying. What it no longer has in raw grunt it gets back on a slope: climbAid
         hands the driven wheels exactly the component of weight the hill is taking away, so
         the Pull Hill still climbs at a steady pull the way a low gear would, while flat
         ground stays civilised. Without it this engine cannot get up its own mountain. */
      const climb=Math.max(0,fwd.y);
      const climbAid=climb*chassisB.mass*Math.abs(world.gravity.y)/2;
      const sr=Math.min(1,sp/Math.max(1,vmax)),tq=f?1-.35*sr*sr:1;
      /* S/down: brakes first while you are still rolling forward, then a proper reverse gear
         (with its own hill help) instead of the engine limply fighting the car's momentum */
      const vfw=chassisB.velocity.x*fwd.x+chassisB.velocity.y*fwd.y+chassisB.velocity.z*fwd.z;
      const braking=b&&!f&&vfw>1.2;
      const revF=(b&&!f&&!braking&&vfw>-12)?(V.engine*1.3+grade*chassisB.mass*Math.abs(world.gravity.y)/2)*(1-sub*.5):0;
      const force=f?(V.engine*tq+climbAid)*(1+boost*.4)*eMul*(sp>vmax?0:1):-revF;
      if(PCAR.rev)PCAR.rev.emissiveIntensity=(b&&!f&&vfw<.8)?1.5:0;
      veh.applyEngineForce(-force,2);veh.applyEngineForce(-force,3);
      /* Downhill used to run away: engine force cuts out at V.max, but nothing opposed gravity
         on a descent, so the car kept accelerating with only the 2.2 coast brake resisting it.
         Two things fix it. A governor bleeds speed whenever we are over the cap regardless of
         what the engine is doing, and a grade term adds real engine braking proportional to how
         steep the descent is, the way a low gear would. */
      const over=Math.max(0,sp-vmax)/Math.max(1,vmax);
      const gradeBrake=grade*10*(f?0:1);         // gentle passive braking; the downhill remains driveable
      const govBrake=Math.min(18,over*42);        // scales in only once past the cap
      const coast=(f===0&&b===0)?.8:0;
      /* Brakes are plumbed the way a real car's are: front biased under normal braking,
         because that is where the weight goes when you slow down, and the handbrake on
         the rear axle only, which is what lets it rotate the car instead of just stopping it. */
      const svc=Math.max(coast,gradeBrake,govBrake,braking?16:0);
      for(let i=0;i<4;i++){const fr=i<2;veh.setBrake(Math.max(svc*(fr?1.25:.75),key.h?(fr?0:52):0),i)}
      // hard ceiling: if it is still climbing past the cap, damp the velocity directly
      if(sp>vmax*1.18&&!inPond){const s=vmax*1.18/sp;chassisB.velocity.x*=s;chassisB.velocity.z*=s}
      // steeper ground => more angular damping, which is what kills the hillside wobble
      chassisB.angularDamping=.4+grade*.34;
      /* Steering input: buttons are binary, tilt is analog. Whichever the
         rider is actually using wins, so you can tap an arrow mid-corner
         without turning tilt off. */
      let steerIn=l-rr;
      if(tiltOn&&steerIn===0)steerIn=tiltSteer;
      /* the wheel turns less the faster you go, winds on gently and comes back quickly, so taps are small corrections;
         and with no key down on the road, the car straightens itself along it */
      let st=steerIn*V.steer*(.28+.72*Math.exp(-sp/12));
      if(!steerIn&&roadU!==null&&offD<3.4&&sp>5&&vfw>0&&!key.h){const q=SAMP[Math.floor(((roadU+(3+sp*.35)/TLEN)%1)*N)%N],q2=SAMP[(Math.floor(((roadU+(3+sp*.35)/TLEN)%1)*N)+1)%N];let e=Math.atan2(q2.x-q.x,q2.z-q.z)-Math.atan2(fwd.x,fwd.z);e=Math.atan2(Math.sin(e),Math.cos(e));if(Math.abs(e)>.6)e=0;st=Math.max(-.055,Math.min(.055,e*.5))*Math.min(1,(sp-5)/6)}
      steerActual+=(st-steerActual)*(1-Math.exp(-dt*(steerIn&&st*steerActual>=0&&Math.abs(st)>Math.abs(steerActual)?5.5:11)));veh.setSteeringValue(steerActual,0);veh.setSteeringValue(steerActual,1);
      brakeOn=!!(b||key.h);
      // cannon integrates damping as pow(1-damping,dt), so anything at or above 1 turns the whole
      // body into NaN on the next step. That was the real cause of the car "flying" over the pond.
      chassisB.linearDamping=.01+sub*.82;
      if(sub>0&&now-pondToast>6000){pondToast=now;toastMsg(sub>.6?'Wading through, take it slow':'Careful, shallow water')}
      /* Fixed 60 Hz physics with a real accumulator. cannon's own step(dt,t,n) spreads steps
         unevenly on 90-240 Hz screens, which reads as judder, so the car is stepped here and
         drawn interpolated between the last two physics states. */
      if(rideOn)rideDrive(dt);
      physAcc+=dt;{let n=0;while(physAcc>=PSTEP&&n<4){world.step(PSTEP);physAcc-=PSTEP;n++}if(n>=4)physAcc=0}
      const dv=tmp.set(chassisB.velocity.x,chassisB.velocity.y,chassisB.velocity.z).sub(lastV).length();lastV.set(chassisB.velocity.x,chassisB.velocity.y,chassisB.velocity.z);if(dv>7){shake=Math.min(1,dv/25);thud(Math.min(1,(dv-5)/18))}
      if(chassisB.position.y<-9||!isFinite(chassisB.position.y)||!isFinite(chassisB.velocity.x)){resetCar();toastMsg('Pulled you back onto the road')}
      UPV.set(0,1,0);const up=bodyUp;chassisB.quaternion.vmult(UPV,up);if(up.y<.25){flipT+=dt;if(flipT>1.8){resetCar();flipT=0;toastMsg('Back on the road, lock in')}}else flipT=0;
      if(rideOn||f||b||l||rr||Math.abs(tiltSteer)>.12)idleT=0;else{idleT+=dt;if(idleT>10){idleT=-999;toastMsg(TOUCH?'Hold Gas on the right, or tap Ride along':'W to drive, or G to ride along')}}
      if(frameN%4===0){let best=1e9,bi=0;for(let i=0;i<=N;i+=2){const d=(SAMP[i].x-chassisB.position.x)**2+(SAMP[i].z-chassisB.position.z)**2;if(d<best){best=d;bi=i}}let u=bi/N;if(runUp){if(u>.9)u=0;else if(u>.01)runUp=false}if(best<60&&(u>progU||u<progU-.5))progU=u;prog.geometry.setDrawRange(0,Math.floor(progU*N)*6);if(frameN%16===0)lampLit(progU);
        const summitD=Math.hypot(car.position.x-PEAK.x,car.position.z-PEAK.z);
        const wasSummit=atSummit;atSummit=summitD<12;recapCam=atSummit;
        if(atSummit&&!wasSummit){summitMoodBack=CHMOOD[act]||'day';if(!nightOn)mood('dusk',5);blip(600,.16,.08);toastMsg((TOUCH?'Tap':'Press E')+' for the montage')}
        else if(!atSummit&&wasSummit&&!recapTimer){if(summitMoodBack){if(!nightOn)mood(summitMoodBack,4);summitMoodBack=null}}
        let nn=null,nd=1e9;stations.forEach(s=>{const d=Math.hypot(s.pos.x-car.position.x,s.pos.z-car.position.z);if(d<nd){nd=d;nn=s}});const wasNear=near;near=atSummit||(runUp&&nn&&nn.final)?null:(nd<23?nn:null);
        if(near&&!seen.has(near.id)){seen.add(near.id);saveAll();updBW();
          if(near.id==='cp10'){blip(392,.55,.14);setTimeout(()=>blip(523,.55,.14),150);setTimeout(()=>blip(659,.8,.15),300)}
          else blip(520,.3,.1)}
        /* The chapter you are in is decided by how far round the road you are, not by what
           you happen to be parked next to, so the indicator, the sky and the little camera
           settle all change as you drive into a section rather than when you stop at it. */
        {let a=0;for(let k=0;k<JOURNEY.length;k++)if(progU>=CHU[k])a=k;
         if(a!==act){act=a;const JA=JOURNEY[a];
           chap.textContent='Chapter '+(+JA.chapter)+', '+JA.name;
           chap.classList.remove('mark');void chap.offsetWidth;chap.classList.add('mark');
           if(!nightOn)mood(CHMOOD[a],6);chapEase=1;if(a>0)blip(360,.18,.05);tellChapter(a)}}
        if(near!==wasNear||atSummit!==wasSummit){
          const show=atSummit||!!near;prompt.classList.toggle('on',show);
          if(atSummit)ask('Park for the view');
          else if(near)ask(near.final?'Finish the story':'Look closer')}
        // deadlift climb counter
        const onHill=best<60&&u>HILL.a&&u<HILL.c+.02&&chassisB.position.y>hAt(u)-.5+.3;
        if(onHill){const kgv=Math.round((60+(242.5-60)*Math.min(1,hAt(u)/HILL.H))/2.5)*2.5;liftEl.querySelector('b').textContent=kgv%1?kgv.toFixed(1):kgv;liftEl.querySelector('.dls').textContent=kgv>=230?'Top of the hill':'Keep climbing';if(!liftShown){liftShown=true}liftEl.classList.toggle('on',missOn&&!TALE.on&&!rideOn&&!raceMode)}else if(liftShown&&(u<HILL.a-.01||u>HILL.d)){liftShown=false;liftEl.classList.remove('on')}}
      // a gate is the end of the story, not something to trip over every lap
      if(!raceMode)gates.forEach(g=>{g.cool=Math.max(0,g.cool-dt);
        if(g.used||g.cool>0)return;
        if(g.when&&!g.when())return;
        if(Math.hypot(g.pos.x-car.position.x,g.pos.z-car.position.z)<3.6&&Math.abs(g.pos.y-car.position.y)<4){g.cool=6;g.used=true;g.fn()}});
      /* ---- missions ---- */
      {const mc=curMission();
       if(mc&&mc.id==='rings'){const r=rings[ringIdx];
         if(r&&!r.done&&Math.hypot(r.pos.x-car.position.x,r.pos.z-car.position.z)<3.8){r.done=true;ringIdx++;missSet('rings',ringIdx)}}
       if(sub>.45)missSet('swim',1);
       if(seen.size>=13)missSet('story',13);
       if(frameN%12===0&&mc&&mc.id==='cones'){let k=0;coneBodies.forEach(c=>{if(Math.hypot(c.b.position.x-c.x,c.b.position.z-c.z)>1.5||c.b.position.y<.34)k++});if(k>0)missSet('cones',k)}
       // airtime
       let airborne=true;for(let i=0;i<veh.wheelInfos.length;i++)if(veh.wheelInfos[i].isInContact){airborne=false;break}
       if(airborne&&sp>4&&sub<.1){airT+=dt;if(airT>1)missSet('air',1)}else airT=0;
       if(sp>6)for(const r of RAMPS)if(!rampHit.has(r.id)&&Math.hypot(r.x-car.position.x,r.z-car.position.z)<4){rampHit.add(r.id);missSet('ramps',rampHit.size)}}
      /* ---- lap timing ---- */
      if(raceMode){
        // the ramp yard is off the timed circuit, so treat it exactly like being off-road
        const rn0=roadNear(car.position.x,car.position.z);
        const rn=rn0.branch?{d:99,u:lapU}:rn0;
        if(!lapInit){lapU=rn.u;lapInit=true}
        let du=rn.u-lapU;const wrapFwd=du<-.5,wrapBack=du>.5;
        if(wrapFwd)du+=1;else if(wrapBack)du-=1;
        if(Math.abs(du)<.06&&rn.d<16)lapProg+=du;
        lapU=rn.u;
        if(rn.d>18){offT+=dt;if(offT>2&&!lapVoid&&!lapArmed){lapVoid=true;lapEl.classList.add('void');toastMsg('Lap scrubbed. Stay on the road.')}}
        else offT=Math.max(0,offT-dt*.6);
        if(wrapFwd){
          if(lapArmed){lapArmed=false;lapStart=now;lapNo=1;lapProg=0;lapVoid=false;offT=0;lapEl.classList.remove('void');blip(820,.2);toastMsg('Go')}
          else{const ms=now-lapStart;
            if(!lapVoid&&lapProg>.88&&ms>12000)lapDone(ms);
            else if(lapVoid)toastMsg('Lap scrubbed. Going again.');
            lapStart=now;lapNo++;lapProg=0;lapVoid=false;offT=0;lapEl.classList.remove('void')}}
        if(frameN%4===0&&!lapArmed){lapT.textContent=fmtT(now-lapStart);lapN.textContent='Lap '+lapNo;
          for(let i=0;i<lapSecs.length;i++)lapSecs[i].classList.toggle('on',lapProg>(i+1)*.25-.25)}}
      if(AC&&SND){const S=SND,T=AC.currentTime,vv=chassisB.velocity,spq=isFinite(sp)?sp:0,
          vf=vv.x*fwdScratch.x+vv.y*fwdScratch.y+vv.z*fwdScratch.z,r=Math.min(1.35,Math.abs(vf)/V.max),rev=vf<-.5,
          regen=b&&vf>1.5,load=f?1:regen?.55:(rev&&b)?.8:.1;let air=true;for(let i=0;i<4;i++)if(veh.wheelInfos[i].isInContact)air=false;
        S.bus.gain.setTargetAtTime(muted?0:.9*(TALE.duck>0?.5:1),T,TALE.duck>0?.25:.6);
        S.tone.frequency.setTargetAtTime(sub>.05?420:18000,T,.12);
        /* motor: one smooth whine, no gear shifts. Pitch follows wheel speed (spins up a
           little in the air), level follows load, so lifting off goes quiet like a real EV */
        S.ld+=(load-S.ld)*Math.min(1,dt*6);
        const hz=(rev?100:120)+r*(rev?380:760)+(air&&f?110:0)+(boost?55:0);
        S.m1.frequency.setTargetAtTime(hz,T,.06);S.m2.frequency.setTargetAtTime(hz*.5,T,.06);S.m3.frequency.setTargetAtTime(hz*3.02,T,.06);
        S.g3.gain.setTargetAtTime(.03+(boost?.09:0)+S.ld*.03,T,.1);
        S.mF.frequency.setTargetAtTime(650+S.ld*1400+r*900,T,.08);
        S.mG.gain.setTargetAtTime((.008+S.ld*.07)*(.3+.7*Math.min(1,r*1.6+(f?.25:0))),T,.07);
        // tyres on the surface: tarmac roar on the road, gravel hiss off it
        const ground=air?0:Math.min(1,spq/V.max),off=offD>7?1:0;
        S.rF.frequency.setTargetAtTime(200+ground*1000,T,.1);
        S.rG.gain.setTargetAtTime(ground*(off?.05:.09),T,.1);
        S.gG.gain.setTargetAtTime(ground*off*.075,T,.1);
        // wind builds with the square of speed
        const wv=Math.max(0,spq/V.max-.2);S.wG.gain.setTargetAtTime(Math.min(.075,wv*wv*.13),T,.15);S.wF.frequency.setTargetAtTime(480+spq*20,T,.2);
        // squeal, only on tarmac and only past a small slip, so normal cornering stays quiet
        let sk=0;for(let i=0;i<4;i++){const w=veh.wheelInfos[i];if(w.isInContact)sk=Math.max(sk,1-(w.skidInfo==null?1:w.skidInfo))}if(key.h&&spq>5)sk=Math.max(sk,.75);
        sk=(spq<4||sub>.05||off)?0:Math.max(0,sk-.15)/.85;
        S.sG.gain.setTargetAtTime(Math.min(.05,sk*.07),T,.05);
        S.s1.frequency.setTargetAtTime(960+Math.random()*150+spq*4,T,.03);S.s2.frequency.setTargetAtTime(2100+Math.random()*240,T,.03)}
      honk(!!key.horn);
    }else{if(AC&&SND){const T=AC.currentTime;[SND.mG,SND.rG,SND.gG,SND.wG,SND.sG].forEach(g=>g.gain.setTargetAtTime(0,T,.06))}honk(false)}
    {const cp=chassisB.position,pp=PREV.p,dx=cp.x-pp.x,dy=cp.y-pp.y,dz=cp.z-pp.z;
     if(active&&driving&&PREV.ok&&dx*dx+dy*dy+dz*dz<36){const a=Math.min(1,physAcc/PSTEP);
       car.position.set(pp.x+dx*a,pp.y+dy*a,pp.z+dz*a);
       qA.set(PREV.q.x,PREV.q.y,PREV.q.z,PREV.q.w);qB.set(chassisB.quaternion.x,chassisB.quaternion.y,chassisB.quaternion.z,chassisB.quaternion.w);
       car.quaternion.copy(qA).slerp(qB,a)}
     else{car.position.copy(cp);car.quaternion.copy(chassisB.quaternion)}}
    /* body lean: the shell rolls out of a corner and squats or dives with the throttle,
       a couple of degrees at most. Purely visual, the physics body never moves. */
    if(active&&driving){
      leanF.set(0,0,1);chassisB.quaternion.vmult(leanF,leanF);
      const v=chassisB.velocity,vf=v.x*leanF.x+v.y*leanF.y+v.z*leanF.z;
      const aL=(vf-leanVf)/Math.max(dt,.004);leanVf=vf;leanA+=(aL-leanA)*(1-Math.exp(-dt*6));
      let grounded=0;for(let i=0;i<4;i++)if(veh.wheelInfos[i].isInContact)grounded++;
      /* roll and pitch are two damped springs: the body takes a set in a corner, dives on the brakes,
         squats under power and settles with one small overshoot. The road shakes it a little too. */
      const k=grounded>=3?1:0,rollT=Math.max(-.062,Math.min(.062,chassisB.angularVelocity.y*vf*.0040))*k,pitchT=Math.max(-.030,Math.min(.036,-leanA*.0052))*k;
      {const br=vis.body.rotation,h=Math.min(.05,dt)/3,rough=(offD>7?.0075:.0014)*Math.min(1,sp/14)*k,sv=vis.sv||(vis.sv={r:0,p:0,y:0,h:0}),wi=veh.wheelInfos,tr=i=>Math.max(-.12,V.rest-.07-wi[i].suspensionLength),t0=tr(0),t1=tr(1),t2=tr(2),t3=tr(3);
       /* the shell sits on its wheels: it follows most of the plane through the four hubs, so the arches keep their gap */
       const gy=(t0+t1+t2+t3)/4,gp=-Math.atan((t0+t1-t2-t3)/2/2.8),gr=Math.atan((t0+t2-t1-t3)/2/2.1),pT=pitchT+gp*.8,rT=rollT+gr*.8;
       for(let q=0;q<3;q++){sv.r+=((rT-br.z)*85-sv.r*11)*h;br.z+=sv.r*h;sv.p+=((pT-br.x)*95-sv.p*11.5)*h;br.x+=sv.p*h}
       sv.h+=(gy*.92-sv.h)*(1-Math.exp(-dt*11));sv.y+=dt*(9+sp*.9);vis.bodyIn.position.y=-.55+sv.h+(Math.sin(sv.y*1.7)+Math.sin(sv.y*2.9+1.3)*.6)*rough;
}
      /* skid marks from the rear tyres when they let go, or on the handbrake */
      if(sp>3&&sub<.05)for(let i=2;i<4;i++){const w=veh.wheelInfos[i],rr=w.raycastResult;
        if(!w.isInContact||!rr||!rr.hitPointWorld)continue;
        if(!(w.skidInfo<.8||(key.h&&sp>5))){skLast[i]=null;continue}
        const hp=tyreAt(i,rr.hitPointWorld),nw=rr.hitNormalWorld;
        if(skLast[i]&&(hp.x-skLast[i].x)**2+(hp.z-skLast[i].z)**2<.16)continue;
        skLast[i]={x:hp.x,z:hp.z};
        skN.set(nw.x,nw.y,nw.z);if(skN.y<.5)skN.set(0,1,0);
        const q=chassisB.quaternion,yaw=Math.atan2(2*(q.w*q.y+q.x*q.z),1-2*(q.y*q.y+q.z*q.z));
        skQ.setFromUnitVectors(skUp,skN);skQ2.setFromAxisAngle(skUp,yaw);skQ.multiply(skQ2);
        skP.set(hp.x+skN.x*.035,hp.y+skN.y*.035,hp.z+skN.z*.035);skM.compose(skP,skQ,skS);
        skid.setMatrixAt(skI,skM);skI=(skI+1)%SKN;skid.count=Math.min(SKN,skid.count+1);skid.instanceMatrix.needsUpdate=true}}
    if(active&&driving){const cp=car.position;
      for(let i=0;i<plateList.length;i++){const P=plateList[i];if(P.got)continue;
        const dx=P.g.position.x-cp.x,dz=P.g.position.z-cp.z;
        if(dx*dx+dz*dz<3.3*3.3&&Math.abs(P.g.position.y-cp.y)<3){P.got=true;P.g.visible=false;platesGot++;plateKg+=P.kg*2;
          if(rideOn){missSet('plates',platesGot);continue}blip(640+P.kg*14,.14,.1);if(missOn)toastMsg('+'+P.kg+' kg a side, '+plateKg+' kg on the bar');missSet('plates',platesGot);
          if(platesGot===plateList.length)setTimeout(()=>toastMsg('Every plate loaded. '+plateKg+' kg. Lift it.'),1800)}}
      padCool=Math.max(0,padCool-dt);
      if(padCool<=0&&!rideOn)for(let i=0;i<padList.length;i++){const Q=padList[i],dx=Q.x-cp.x,dz=Q.z-cp.z;
        if(dx*dx+dz*dz<2.7*2.7&&Math.abs(Q.y-cp.y)<2.5){padT=1.6;padCool=1.2;
          leanF.set(0,0,1);chassisB.quaternion.vmult(leanF,leanF);chassisB.velocity.x+=leanF.x*5;chassisB.velocity.z+=leanF.z*5;
          shake=Math.max(shake,.3);blip(980,.16,.1);setTimeout(()=>blip(1320,.2,.08),90);break}}}
    if(sub>0&&active){car.position.y-=sub*.3;ripple.position.set(car.position.x,WATER_Y+.05,car.position.z);ripple.material.opacity=Math.min(.55,sp/9)*sub;ripple.scale.setScalar(1.7+(now/300)%1.3)}else ripple.material.opacity=0;
    // wheels: the drawn ones ride on the same contact patch, inside the arches
    const wi=veh.wheelInfos,wl=wv.car;
    wl.forEach((k,i)=>{const c=wi[i].chassisConnectionPointLocal;k.w.position.set(c.x*.9,.05-wi[i].suspensionLength,c.z);k.w.rotation.set(0,i<2?wi[i].steering:0,0);for(let q=0;q<k.sets.length;q++)k.sets[q].rotation.x=wi[i].rotation});
    {const nt=ccNight(),w=brakeOn?5:.50+nt*.75;tailM.emissiveIntensity+=(w-tailM.emissiveIntensity)*(1-Math.exp(-dt*22));if(tailGlow){tailGlow.material.opacity=brakeOn?.30+.20*nt:.13*nt;tailGlow.visible=tailGlow.material.opacity>.01;tailPool.material.opacity=nt*(brakeOn?.24:.05);tailPool.visible=tailPool.material.opacity>.01}}
    if(frameN%10===0){const ni=Math.max(0,Math.min(1.8,(.48-hemi.intensity)*8));if(carHL)carHL.intensity=ni;headM.emissiveIntensity=1+ni*.5;npcHeadM.emissiveIntensity=.9+ni*.6;if(beams){const o=Math.min(.5,ni*.3);beams.m.opacity=o;beams.list.forEach(b=>b.visible=o>.02)}}
    if(active)for(let i=0;i<dyn.length;i++){const d=dyn[i];if(d.body.sleepState===2&&frameN%30)continue;d.mesh.position.copy(d.body.position);d.mesh.quaternion.copy(d.body.quaternion);if(d.body.position.y<-5){d.body.position.copy(d.home);d.body.quaternion.copy(d.q);d.body.velocity.setZero();d.body.angularVelocity.setZero()}}
    const tt=now/1000;/* the bar on the pull hill goes up with you: on the floor when it comes into view, locked out as you pass */
    if(active)for(let i=0;i<pulls.length;i++){const a=pulls[i],dd=Math.hypot(a.J.pos.x-car.position.x,a.J.pos.z-car.position.z);if(dd>150)continue;
      const w=SM((66-dd)/44);a.p+=(w-a.p)*Math.min(1,dt*2.6);a.set(a.p)}
    rings.forEach(q=>{if(q.g.visible){q.ring.rotation.z+=dt*1.5;q.ring2.rotation.z-=dt*2.1}});
    if(active&&driving)updTraffic(dt,now);
    if(active){WORLDFX(dt,now);WORLD2(dt,now)}
    // the lamps only need repainting a few times a second to read as changing
    if(active&&frameN%5===0)updLights(now/1000);
    if(active)birds.forEach(b=>{b.a+=dt*b.sp;const x=POND.x+Math.cos(b.a)*b.r,z=POND.z+Math.sin(b.a)*b.r;b.g.position.set(x,b.y+Math.sin(tt*.6+b.a)*.6,z);b.g.rotation.y=-b.a+Math.PI/2;const fl=Math.sin(tt*9+b.a)*.9;b.wL.rotation.z=fl;b.wR.rotation.z=-fl});
    if(active)for(let ci=0;ci<critters.length;ci++){const c=critters[ci];
      const near2=active?Math.hypot(car.position.x-c.g.position.x,car.position.z-c.g.position.z):999;
      if(near2<16&&c.state!=='flee'&&sp>3){c.state='flee';c.t=2.5+Math.random()*2;
        const ax=c.g.position.x-car.position.x,az=c.g.position.z-car.position.z,al=Math.hypot(ax,az)||1;
        c.tgt.x=c.g.position.x+ax/al*26;c.tgt.z=c.g.position.z+az/al*26}
      c.t-=dt;
      if(c.t<=0){
        if(c.state==='graze'){c.state='walk';const a=Math.random()*6.283,d=4+Math.random()*9;
          c.tgt.x=c.herd.x+Math.cos(a)*d;c.tgt.z=c.herd.z+Math.sin(a)*d;c.t=4+Math.random()*4}
        else{c.state='graze';c.t=4+Math.random()*7}}
      const want=c.state==='flee'?5.6:c.state==='walk'?1.3:0;
      c.spd+=(want-c.spd)*Math.min(1,dt*3);
      if(c.spd>.05){const dx=c.tgt.x-c.g.position.x,dz=c.tgt.z-c.g.position.z,dd2=Math.hypot(dx,dz);
        if(dd2>.6){const tRy=Math.atan2(dx,dz);let rel=tRy-c.ry;rel=Math.atan2(Math.sin(rel),Math.cos(rel));
          c.ry+=rel*Math.min(1,dt*(c.state==='flee'?4.5:2.4));c.g.rotation.y=c.ry;
          let nx2=c.g.position.x+Math.sin(c.ry)*c.spd*dt,nz2=c.g.position.z+Math.cos(c.ry)*c.spd*dt;
          nx2=Math.max(-128*MK,Math.min(128*MK,nx2));nz2=Math.max(-128*MK,Math.min(128*MK,nz2));
          c.g.position.set(nx2,HF.h(nx2,nz2),nz2)}
        else if(c.state!=='graze'){c.state='graze';c.t=3+Math.random()*5}
        c.legs.forEach((lg,li)=>{lg.rotation.x=Math.sin(tt*(c.state==='flee'?12:5.5)+li*Math.PI/2)*(c.state==='flee'?.75:.42)})}
      else c.legs.forEach(lg=>{lg.rotation.x*=.9});
      // head down in the grass when settled, up and watching when something is moving
      const nk=c.state==='graze'?1.95+Math.sin(tt*1.4+ci)*.06:c.state==='flee'?.12:.02;
      c.neck.rotation.x+=(nk-c.neck.rotation.x)*Math.min(1,dt*3.5);
      c.tail.rotation.x=(c.state==='flee'?.9:0)+Math.sin(tt*2+ci)*.12}
    if(active)ducks.forEach(d=>{d.a+=dt*d.sp;const x=POND.x+Math.cos(d.a)*d.r,z=POND.z+Math.sin(d.a)*d.r;
      d.g.position.set(x,WATER_Y+.1+Math.sin(tt*1.7+d.bob)*.03,z);d.g.rotation.y=-d.a+(d.sp>0?-Math.PI/2:Math.PI/2);
      d.g.rotation.z=Math.sin(tt*2.2+d.bob)*.05});
    if(frameN%8===0){const cx=car.position.x,cz=car.position.z;
      for(let i=0;i<CULL.length;i++){const G=CULL[i];const dx=G.position.x-cx,dz=G.position.z-cz;G.visible=dx*dx+dz*dz<26000}}
    if(active&&parts.visible&&frameN%2===0){const pa=pGeo.attributes.position.array,fall=wx.part==='rain'?38:wx.part==='snow'?4:3;const PN=pGeo.drawRange.count||PCOUNT;for(let i=0;i<PN;i++){const j=i*3;pa[j+1]-=fall*dt*2;if(wx.part!=='rain'){pa[j]+=Math.sin(tt+i)*dt*1.6;pa[j+2]+=Math.cos(tt*.7+i)*dt*1}if(pa[j+1]<0)pa[j+1]+=40}pGeo.attributes.position.needsUpdate=true;parts.position.set(Math.round(car.position.x/10)*10,car.position.y-4,Math.round(car.position.z/10)*10)}
    if(active){const nx=nextStation();const tgt=nx?nx.pos:SAMP[0];
      beam.position.set(tgt.x,tgt.y+38,tgt.z);ringB.position.set(tgt.x,tgt.y+.1,tgt.z);ringB.scale.setScalar(1+Math.sin(now/300)*.12);
      const dx=tgt.x-car.position.x,dz=tgt.z-car.position.z,dist=Math.hypot(dx,dz);const yawT=Math.atan2(dx,dz);
      guideArrow.position.set(car.position.x,car.position.y+2.5+Math.sin(now/260)*.08,car.position.z);guideArrow.rotation.set(-.85,yawT,0,'YXZ');guideArrow.visible=offD>16&&!rideOn&&dist>22&&!cineOn&&camK.park<.15; // only when you have left the road
      const q=chassisB.quaternion,yawC=Math.atan2(2*(q.w*q.y+q.x*q.z),1-2*(q.y*q.y+q.z*q.z));let rel=yawT-yawC;rel=Math.atan2(Math.sin(rel),Math.cos(rel));
      objArrow.style.transform='rotate('+(-rel*180/Math.PI)+'deg)';
      if(frameN%6===0){objTxt.textContent=nx?nx.name:'Back to the start';objM.textContent=(nx?'Next stop, ':'')+Math.round(dist)+' m'}
}
    seatCar(dt,wl,wi);
    stepWx(Math.min(.05,dt));
    fwd.set(0,0,1).applyQuaternion(car.quaternion);fwd.y=0;fwd.normalize();
    /* Camera. Every smoothing constant here is an exponential on dt rather than a fixed
       fraction per frame, so the follow feels identical at 30 fps and at 144 instead of
       snapping on fast machines and swimming on slow ones. The aim point is smoothed
       separately from the position, which is what takes the last of the jitter out of the
       horizon; the body rolls a degree or so into a turn; and driving into a new chapter
       eases the camera back a little and opens the lens for a second, without ever taking
       the car away from you. */
    if(!cineOn&&!recapCam){
      if(chapEase>0)chapEase=Math.max(0,chapEase-dt*.7);
      {const pk=near&&near.kind!=='sign'&&sp<2&&!CAMS[camMode].fp?1:0;camK.park+=(pk-camK.park)*(1-Math.exp(-dt*(pk?1.6:3)))}
      const ce=camK.ce=(camK.ce||0)+(chapEase*chapEase*(3-2*chapEase)-(camK.ce||0))*(1-Math.exp(-dt*2.4)); // eased in as well as out, or the view jumps at every chapter
      const CM=CAMS[camMode],pf=W<H?1.5:1;
      if(CM.fp){camK.on=false;/* bonnet and bumper cams ride on the car itself */
        camT.set(0,CM.y,CM.z).applyQuaternion(car.quaternion).add(car.position);C.position.copy(camT);
        lookT.set(0,CM.y-.25,CM.z+18).applyQuaternion(car.quaternion).add(car.position)}
      else{/* the camera hangs on the car, not on the road behind it: heading, distance and height each trail
           by a little and each has a stop, so the car can never slide or shrink out of the picture */
        const K=camK,yw=Math.atan2(fwd.x,fwd.z),wr=q=>Math.atan2(Math.sin(q),Math.cos(q));if(!K.on){K.on=true;K.yaw=yw;K.sp=sp;K.y=car.position.y;K.off.copy(C.position);K.fresh=true}
        K.yaw+=wr(yw-K.yaw)*(1-Math.exp(-dt*CM.lag));K.yaw=yw-Math.max(-.5,Math.min(.5,wr(yw-K.yaw)));
        K.sp+=(sp-K.sp)*(1-Math.exp(-dt*1.7));K.y+=(car.position.y-K.y)*(1-Math.exp(-dt*10));K.y=car.position.y+Math.max(-.55,Math.min(.55,K.y-car.position.y));
        K.pull=(K.pull||0)+(Math.max(-.35,Math.min(1.1,(sp-K.sp)*.2))-(K.pull||0))*(1-Math.exp(-dt*5)); // a boost pad kicks the car, not the camera
        const dist=(CM.d+K.pull+Math.min(1,sp/30)*.7*CM.k+ce*1.2+K.park*6.5)*pf,hgt=(CM.h-Math.min(1,sp/30)*.16*CM.k+ce*.45-K.card*.8+K.park*.5)*pf;
        camT.set(car.position.x-Math.sin(K.yaw)*dist,K.y+hgt,car.position.z-Math.cos(K.yaw)*dist);camT.y=Math.max(camT.y,HF.h(camT.x,camT.z)+.7);
        /* a chapter card is up in the middle of the screen: sit lower and tip the view so the car stays above it */
        const cardOn=false; // the chapter card lives in the corner now, so the camera has nothing to dodge
        K.card+=((cardOn?1:0)-K.card)*(1-Math.exp(-dt*2.6));if(cardOn&&frameN%12===0)K.top=storyEl.offsetTop/Math.max(1,H);
        if(K.fresh){K.fresh=false;K.off.sub(camT);if(K.off.length()>60)K.off.setLength(60)}K.off.multiplyScalar(Math.exp(-dt*(active?3.4:2)));C.position.copy(camT).add(K.off);
        lookT.set(car.position.x+Math.sin(K.yaw)*CM.ahead,K.y+CM.ly+K.park*1.5,car.position.z+Math.cos(K.yaw)*CM.ahead)}
      if(rideCam.w>.002&&!CM.fp)rideLook(dt);
      if(shake>.01){lookT.x+=(Math.random()-.5)*shake*.3;lookT.y+=(Math.random()-.5)*shake*.3;shake*=Math.pow(.08,dt)}
      if(CM.fp||camK.off.lengthSq()<.04)look.copy(lookT);else look.lerp(lookT,1-Math.exp(-dt*9));
      C.lookAt(look);
      const st0=veh.wheelInfos[0]?veh.wheelInfos[0].steering:0;
      if(!CM.fp&&camK.card>.01&&camK.top>.42&&camK.top<.95){const th=Math.tan(C.fov*Math.PI/360),q=camQ.set(0,-.22,-2.3).applyQuaternion(car.quaternion).add(car.position);C.updateMatrixWorld();q.applyMatrix4(C.matrixWorldInverse);
        C.rotateX(-Math.max(0,Math.min(.23,Math.atan((1.03-2*camK.top)*th)-Math.atan2(q.y,Math.max(1,-q.z))))*camK.card)}
      camRoll+=(-st0*Math.min(1,sp/16)*.06-camRoll)*(1-Math.exp(-dt*4));
      /* a breath of vibration that grows with speed, more of it off the road */
      if(!CALM){const a=Math.pow(Math.min(1,sp/30),2)*(offD>7?.0034:.0011),t=now/1000;C.rotateX((Math.sin(t*31)+Math.sin(t*47.3+1)*.7)*a);C.rotateY((Math.sin(t*27.1+2)+Math.sin(t*39.7)*.6)*a*.7)}
      if(Math.abs(camRoll)>.0005)C.rotateZ(camRoll);
      const tf=CAMS[camMode].fov+rideCam.w*(W<H?14:-6)+Math.pow(Math.min(1.1,sp/30),1.4)*8.5-ce*2.6;
      if(Math.abs(C.fov-tf)>.02){C.fov+=(tf-C.fov)*(1-Math.exp(-dt*3.2));C.updateProjectionMatrix()}}
    else camK.on=false;
    if(!cineOn&&recapCam){camK.on=false;
      // parked at the summit: swing the camera round behind the car so the low sun stays in frame
      camT.copy(car.position).addScaledVector(SUN_DIR_LOW,-15).add(tmp.set(0,6.5,0));
      C.position.lerp(camT,1-Math.exp(-dt*1.1));
      lookT.copy(car.position).addScaledVector(SUN_DIR_LOW,45).add(tmp.set(0,2.5,0));
      look.lerp(lookT,1-Math.exp(-dt*1.4));
      C.lookAt(look);
      if(Math.abs(camRoll)>.0005){camRoll*=Math.exp(-dt*4)}
      if(Math.abs(C.fov-42)>.02){C.fov+=(42-C.fov)*(1-Math.exp(-dt*2));C.updateProjectionMatrix()}}
    const sunOff=recapCam?SUN_OFF_LOW:SUN_OFF_DEFAULT;
    {const d=shD.copy(sunOff).normalize(),r=shR.set(0,1,0).cross(d).normalize(),u=shU.copy(d).cross(r),tx=2*SHR/(sun.shadow.mapSize.x||1024),p=shadowFocus();SKYU.sunDir.value.copy(d);
     const a=Math.round((p.x*r.x+p.y*r.y+p.z*r.z)/tx)*tx,b=Math.round((p.x*u.x+p.y*u.y+p.z*u.z)/tx)*tx,c=p.x*d.x+p.y*d.y+p.z*d.z;
     sun.target.position.set(r.x*a+u.x*b+d.x*c,r.y*a+u.y*b+d.y*c,r.z*a+u.z*b+d.z*c);
     sun.position.copy(sun.target.position).add(sunOff)}
    sky.position.copy(C.position);stars.position.copy(C.position);stars.rotation.y+=dt*.0015;
    /* ---------- night sky: twinkle, moon, the odd shooting star ---------- */
    starMat.uniforms.uTime.value+=dt;
    moon.position.copy(C.position).addScaledVector(MOON_DIR,1700);
    {const lit=wx.star>.12;
     if(!lit){shoot.next=3+Math.random()*8;if(shootL.visible){shootL.visible=false;shootMat.opacity=0}}
     else if(shoot.dur>0){
       shoot.t+=dt;const k=shoot.t/shoot.dur;
       if(k>=1){shoot.dur=0;shootL.visible=false;shootMat.opacity=0;shoot.next=5+Math.random()*11}
       else{
         const a=shootGeo.attributes.position.array;
         // head runs along the path, tail trails behind it
         const hx=shoot.from.x+shoot.dir.x*k*170,hy=shoot.from.y+shoot.dir.y*k*170,hz=shoot.from.z+shoot.dir.z*k*170;
         a[0]=C.position.x+hx;a[1]=hy;a[2]=C.position.z+hz;
         a[3]=C.position.x+hx-shoot.dir.x*26;a[4]=hy-shoot.dir.y*26;a[5]=C.position.z+hz-shoot.dir.z*26;
         shootGeo.attributes.position.needsUpdate=true;
         shootMat.opacity=Math.sin(k*Math.PI)*.85*wx.star}}
     else{
       shoot.next-=dt;
       if(shoot.next<=0){
         const th=Math.random()*6.283,ph=.35+Math.random()*.5,r=250;
         shoot.from.set(Math.sin(ph)*Math.cos(th)*r,Math.cos(ph)*r*.8+70,Math.sin(ph)*Math.sin(th)*r);
         shoot.dir.set(-Math.cos(th)*.7+(Math.random()-.5)*.5,-.35-Math.random()*.3,-Math.sin(th)*.7+(Math.random()-.5)*.5).normalize();
         shoot.t=0;shoot.dur=.55+Math.random()*.45;shootL.visible=true}}}
    sunSprite.position.copy(C.position).addScaledVector(recapCam?SUN_DIR_LOW:SUN_DIR,1800);
    dust.position.set(car.position.x,0,car.position.z);dust.rotation.y+=dt*.02;
    if(active&&frameN%3===0){spdS+=(sp*3.6-spdS)*.4;spd.textContent=Math.max(0,Math.round(spdS))}
    // the shadow map is only redrawn as often as the current tier asks for
    /* the story's light. Captured once the weather has set its own values, then pulled
       toward whatever band of the loop the car is in. */
    {const z=ZN,e=.08;
     S.fog.far+=(fogFar0*z.fog-S.fog.far)*e;S.fog.near+=(fogNear0*Math.min(1,z.fog)-S.fog.near)*e;
     const lt=(z.tint[0]+z.tint[1]+z.tint[2])/3;
     hemi.intensity+=(hemi0*lt-hemi.intensity)*e;sun.intensity+=(sunI0*Math.min(1.25,lt)-sun.intensity)*e}
    if(R.shadowMap.enabled){const se=ULTRA.shEvery;if(se&&frameN%se===0)sun.shadow.needsUpdate=true}
    worldLook(false,dt);
    spNow=active&&!CAMS[camMode].fp?sp:0;draw();if(active&&frameN%6===0)drawMap(mx2,mm.width,false);
  }
  {const an=Math.min(8,R.capabilities&&R.capabilities.getMaxAnisotropy?R.capabilities.getMaxAnisotropy():1);
   if(an>1)S.traverse(o=>{const ms=o.material?(Array.isArray(o.material)?o.material:[o.material]):[];
     ms.forEach(m=>{if(m.map&&m.map.anisotropy<an){m.map.anisotropy=an;m.map.needsUpdate=true}})})}
  /* ---------- cinematic ---------- */
  let cineA=0;
  function cinematic(){cineOn=true;driving=false;cine.classList.add('on');const lines=$$('#dcine span');lines.forEach(l=>l.classList.remove('on'));cineA=0;
    let i=0;const step=()=>{if(!cineOn)return;if(i<lines.length){lines.forEach(l=>l.classList.remove('on'));lines[i].classList.add('on');i++;cine._t=setTimeout(step,1700)}else showGo()};goEl.classList.remove('on');cine.classList.remove('go');step();
    /* a slow arc round the front quarter of the car, by the clock and not by the frame, clear of the start gantry's posts */
    const p0=car.position,f0=new THREE.Vector3(),t0=performance.now(),TT=Math.max(1,lines.length)*1700,RR=innerWidth<innerHeight?11.5:7.6;
    const rf=()=>{if(!cineOn)return;const q=(performance.now()-t0)/TT,k=q<1?q:1+.35*(1-Math.exp(-(q-1)*.5)),a=Math.atan2(f0.set(0,0,1).applyQuaternion(car.quaternion).x,f0.z)-1.28+k*.8;cineA=k;C.position.set(p0.x+Math.sin(a)*RR,p0.y+.75+k*1.1,p0.z+Math.cos(a)*RR);look.set(p0.x,p0.y+.35,p0.z);C.lookAt(look);requestAnimationFrame(rf)};rf()}
  function endCine(){if(!cineOn)return;cineOn=false;missEl.classList.toggle('on',missOn);clearTimeout(cine._t);cine.classList.remove('on');goEl.classList.remove('on');driving=true;missUI();hud.classList.add('on');if(TOUCH)mob.classList.add('on');checkRot();hint.classList.add('on');clearTimeout(hint._t);hint._t=setTimeout(()=>hint.classList.remove('on'),7000);blip(440,.3,.08);objEl.classList.add('on');updBW()}
  /* two ways to go, offered over the opening shot */
  const goEl=$('#dgo');
  function showGo(){if(!cineOn||goEl.classList.contains('on'))return;clearTimeout(cine._t);$$('#dcine span').forEach(l=>l.classList.remove('on'));cine.classList.add('go');goEl.classList.add('on');
    if(window.gsap&&!CALM)gsap.fromTo([...goEl.children],{autoAlpha:0,y:24},{autoAlpha:1,y:0,duration:.55,stagger:.08,ease:'power3.out',overwrite:true});setTimeout(()=>{try{$('#dgoride').focus({preventScroll:true})}catch(e){}},60)}
  $('#dgoride').onclick=()=>{endCine();setRide(true)};$('#dgodrive').onclick=()=>endCine();
  cine.onclick=showGo;
  function resize(){if(!sec.clientWidth)return;W=sec.clientWidth;H=sec.clientHeight;applyQ();C.aspect=W/H;C.updateProjectionMatrix();if(sun.shadow)sun.shadow.needsUpdate=true}addEventListener('resize',resize);
  function enterDrive(){if(active)return;active=true;sec.classList.add('active');wrapSec.classList.add('active');document.documentElement.classList.add('driving');document.body.classList.add('locked');
    if(TOUCH){sec.classList.add('touch');try{const fs=sec.requestFullscreen||sec.webkitRequestFullscreen;if(fs){const pr=fs.call(sec);if(pr&&pr.then)pr.then(()=>{try{screen.orientation.lock('landscape').catch(()=>{})}catch(_){}}).catch(()=>{})}}catch(_){}}
    resize();audioInit();last=performance.now();if(!raf)raf=requestAnimationFrame(loop);cinematic();cine.focus&&cine.focus({preventScroll:true})}
  function exitDrive(){if(!active)return;stopRace();closeBoard();missEl.classList.remove('on');try{if(document.fullscreenElement)document.exitFullscreen().catch(()=>{})}catch(_){}
    document.documentElement.classList.remove('driving');[goEl,fin,extPanel,objEl,storyEl,liftEl,rot,cine,hud,mob,viewer,bigmap,prompt,hint].forEach(e=>e.classList.remove('on'));liftShown=false;
    if(recapEl){if(recapTimer)recapTimer.forEach(clearTimeout);recapTimer=null;recapEl.el.style.display='none'}
    setRide(false);tellStop();act=-1;
    active=false;driving=false;cineOn=false;clearTimeout(cine._t);honk(false);if(AC)try{AC.suspend()}catch(e){}
    sec.classList.remove('active');wrapSec.classList.remove('active');document.body.classList.remove('locked');for(const k in key)key[k]=0;
    window.dispatchEvent(new CustomEvent('sl:drive-exit'))}
  $('#dexit').onclick=exitDrive;

  HF.paint(0,[1,1,1]);groundMap();applyWx(true);applyQ();updBW();
  /* three.js compiles a program the first time a material is drawn, which would cost one enormous
     first frame. It is paid for here, while the last plates are still going on the bar. */
  await onStage(7);await texReady;
  try{C.position.set(car.position.x+7,5,car.position.z+9);C.lookAt(car.position.x,1,car.position.z);worldLook(true,0);await warmShaders();draw();if(POST&&!POST.ok())POST.on=false,POST.free(),draw();firstTier()}catch(e){}
  await onStage(8);
  window.__drive={enter:enterDrive,exit:exitDrive,active:()=>active,near:()=>near,next:()=>nextStation()};
  window.__dbg={R,S,at,draw,POST,top:TOPS,story:()=>({ride:rideOn,ch:act+1,item:TALE.now,k:TALE.k,t:+TALE.t.toFixed(2),clock:+TALE.clock.toFixed(2),v:+RD.v.toFixed(2),u:+progU.toFixed(4),want:+RD.want.toFixed(2)}),setRide:v=>setRide(v),showGo:()=>showGo(),openCh:i=>openViewer(JOURNEY[i]),quality:()=>({tier:qTier,fps:Math.round(qFps),dpr:R.getPixelRatio()}),setTier,chassisB,veh,key:()=>key,active:()=>active,endCine,interact,toggleMap,tp:(u)=>{vis.fresh=true;runUp=false;const {p,tg}=at(u);chassisB.position.set(p.x,p.y+SITY()+.04,p.z);chassisB.velocity.set(0,0,0);chassisB.angularVelocity.set(0,0,0);chassisB.quaternion.setFromAxisAngle(new CANNON.Vec3(0,1,0),Math.atan2(tg.x,tg.z));progU=u},tpXY:(x,z)=>{chassisB.position.set(x,HF.h(x,z)+1.4,z);chassisB.velocity.set(0,0,0);chassisB.angularVelocity.set(0,0,0);chassisB.force.set(0,0,0);chassisB.torque.set(0,0,0)},hAt,C,freeze:v=>{cineOn=!!v},car,critters,birds,ducks,rings,rockPts,HF,pulls,JOURNEY,traffic,startRace:()=>startRace(),lapState:()=>({raceMode,lapArmed,lapProg,lapNo,lapVoid,bestMs}),missions:MISSIONS,openBoard,sub:()=>sub,WEATHERS,nightT:toggleNight,finale,summit:()=>[PEAK.x,PEAK.z],SAMP,PCAR,R0:()=>loop,wx:o=>{const w=wxCopy(Object.assign({},wx,o));wx=wxCopy(w);wxA=wxCopy(w);wxB=wxCopy(w);wxT=1;nightOn=true;partA=0;applyWx(true)},paint:f=>HF.paint(0,[1,1,1]),hemi,sun,preRender:worldLook,tier:setTier,cine:v=>{cineOn=v},park:v=>{driving=!v},exit:exitDrive};
  return window.__drive;
};
})();
