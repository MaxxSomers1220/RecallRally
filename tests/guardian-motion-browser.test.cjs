'use strict';
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict'),{chromium}=require('playwright');
const root=path.join(__dirname,'..'),folder=process.env.GUARDIAN_RECORDINGS,views=[['desktop',1366,768],['tablet-landscape',1024,768],['tablet-portrait',820,1180],['phone',390,844]].filter(v=>!process.env.GUARDIAN_VIEWPORT||v[0]===process.env.GUARDIAN_VIEWPORT);let browser,server;
(async()=>{try{
 server=http.createServer((q,r)=>{const f=path.join(root,q.url==='/'?'Ellery_Recall_Rally_Librarian_v4.html':q.url.split('?')[0]);fs.readFile(f,(e,b)=>{if(e){r.writeHead(404).end();return}r.setHeader('Content-Type',f.endsWith('.js')?'text/javascript':f.endsWith('.css')?'text/css':'text/html');r.end(b)})});await new Promise(r=>server.listen(0,'127.0.0.1',r));browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',args:['--no-sandbox','--disable-dev-shm-usage']});if(folder)fs.mkdirSync(folder,{recursive:true});const errors=[];
 for(const [device,width,height]of views){const context=await browser.newContext({viewport:{width,height},hasTouch:device!=='desktop',reducedMotion:'no-preference',...(folder?{recordVideo:{dir:path.join(folder,'raw'),size:{width,height}}}:{})}),page=await context.newPage();page.setDefaultTimeout(15000);page.on('pageerror',e=>errors.push(device+': '+e.message));await page.goto('http://127.0.0.1:'+server.address().port+'#classic',{waitUntil:'domcontentloaded'});
 await page.locator('#quest-home-new').click();await page.locator('#creator-hero-name').fill('Motion Explorer');await page.locator('#hero-done').click();await page.locator('#quest-speed').selectOption('0');await page.evaluate(()=>setSoundPreference(false));const appearance=await page.evaluate(()=>JSON.stringify({heroName,heroStyle,avatarLook}));const initialAttempts=await page.evaluate(()=>RallyLearning.snapshot().attempts.length);
 const snap=async(name)=>{if(folder)await page.screenshot({path:path.join(folder,device+'-'+name+'.jpg'),type:'jpeg',quality:88,fullPage:true})};
 // The Keeper has a solid body, floating keys and a separately clipped cloak.
 // Its spell follows the same release point as the other guardians.
 const values=()=>page.evaluate(()=>{
  const anchor=duel.land===9?'.keeper-duelist .moonstone-keeper-sprite > g > use':'[data-g-fixed-feet]';
  const m=$('adventure-panel').querySelector(anchor).getCTM();
  return{info:GuardianMotion.inspect(),foot:[m.a,m.b,m.c,m.d,m.e,m.f]};
 });
 async function choose(right){const i=await page.evaluate(right=>duel.choices.findIndex(x=>(x===duel.deck[duel.index].answer)===right),right);if(device==='phone')await page.locator('[data-quest-choice="'+i+'"]').tap();else await page.locator('[data-quest-choice="'+i+'"]').click();}
 function near(a,b,epsilon,message){assert.equal(a.length,b.length);a.forEach((v,i)=>assert(Math.abs(v-b[i])<epsilon,message+' '+i+': '+v+' vs '+b[i]));}
 for(let land=0;land<10;land++){
  await page.locator('#world-next').click();await page.locator('#quest-begin').click();assert.equal(await page.locator('.guardian-rig').getAttribute('data-guardian'),String(land));const before=await values();
  const idleEvidence=await page.evaluate(async duration=>{
   const start=performance.now(),ratios=[],cloak=new Set(),key=new Set();
   const rig=document.querySelector('.guardian-rig');
   while(performance.now()-start<duration){
    if(duel.land===9){
     cloak.add(getComputedStyle(rig.querySelector('.keeper-cloak')).transform);
     key.add(getComputedStyle(rig.querySelector('.keeper-floating-key')).transform);
    }else{
     const e=rig.querySelector('[data-g-eye]');
     ratios.push(Number(e.getAttribute('ry'))/Number(e.dataset.radius));
    }
    await new Promise(requestAnimationFrame);
   }
   return{min:Math.min(...ratios),max:Math.max(...ratios),cloak:cloak.size,key:key.size};
  },folder&&device==='desktop'&&land===0?8800:3900);
  if(land===9)assert(idleEvidence.cloak>10&&idleEvidence.key>10,'Keeper cloak and keys animate independently');
  else assert(idleEvidence.min<.6&&idleEvidence.max>.95,'Painted eyes blink through intermediate apertures');
  const idle=await values();assert(idle.info.frames>before.info.frames+3,'Live frame loop');near(before.foot,idle.foot,.00001,'Planted feet stay fixed');
  if(land===0){await page.emulateMedia({reducedMotion:'reduce'});await page.waitForFunction(()=>!GuardianMotion.inspect().scheduled);await page.emulateMedia({reducedMotion:'no-preference'});await page.waitForFunction(()=>GuardianMotion.inspect().scheduled);await page.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,value:true});document.dispatchEvent(new Event('visibilitychange'))});const count=await page.evaluate(()=>GuardianMotion.inspect().frames);await page.waitForTimeout(120);assert.equal(await page.evaluate(()=>GuardianMotion.inspect().frames),count);await page.evaluate(()=>{delete document.hidden;document.dispatchEvent(new Event('visibilitychange'))});assert.equal(await page.evaluate(()=>duel.paused),true);await page.locator('#quest-resume').click();await snap('listening');await page.locator('#quest-pause').click();assert.equal((await page.evaluate(()=>GuardianMotion.inspect())).scheduled,false);await page.waitForTimeout(150);await page.locator('#quest-resume').click();assert((await page.evaluate(()=>GuardianMotion.inspect())).scheduled);}
  // Arm the recorder before the native choice click to capture the complete wind-up.
  await page.evaluate(()=>{window.__guardianCastLog=new Promise(resolve=>{const begin=e=>{if(!e.target.closest('[data-quest-choice]'))return;document.removeEventListener('click',begin,true);const phases=new Set(),samples=[],start=performance.now();let firstFrameMs=null,last=start,maxGapMs=0,releaseGap=Infinity,keysGlow=false;const sample=()=>{const now=performance.now();if(firstFrameMs===null)firstFrameMs=now-start;maxGapMs=Math.max(maxGapMs,now-last);last=now;const s=GuardianMotion.inspect();phases.add(s.state);samples.push(s.values.arm0);
   if(duel.land===9&&s.state==='casting'){
    const target=guardianReleaseFocus(9);
    const point=document.querySelector('.guardian-motion-focus').transform.baseVal.getItem(0).matrix;
    releaseGap=Math.min(releaseGap,Math.hypot(target.x-point.e,target.y-point.f));
    keysGlow ||= getComputedStyle(document.querySelector('.keeper-duelist .keeper-floating-key')).filter!=='none';
   }
   if(performance.now()-start<1150)requestAnimationFrame(sample);else resolve({phases:[...phases],samples,firstFrameMs,maxGapMs,releaseGap,keysGlow})};requestAnimationFrame(sample)};document.addEventListener('click',begin,true)})});
  await choose(false);const phaseLog=await page.evaluate(()=>window.__guardianCastLog);
  assert(phaseLog.phases.includes('casting')&&phaseLog.phases.includes('follow-through'),'Cast has timed intermediate phases '+JSON.stringify({device,land,phases:phaseLog.phases,samples:phaseLog.samples.length,firstFrameMs:phaseLog.firstFrameMs,maxGapMs:phaseLog.maxGapMs}));assert(new Set(phaseLog.samples.map(x=>x.toFixed(1))).size>10,'Joint has many in-between positions');const cast=await values();near(before.foot,cast.foot,.00001,'No sliding feet during cast');
  if(land===9){
   assert(phaseLog.keysGlow,'Keeper keys glow while casting');
   assert(phaseLog.releaseGap<1.25,'Keeper magic reaches the release point: '+phaseLog.releaseGap);
  }else{
   const alignment=await page.evaluate(()=>{const r=GUARDIAN_RIGS[duel.land],node=$('adventure-panel').querySelector(r.arms[0].child.hand?'[data-g-joint="arm0-tip-wrist"]':'[data-g-joint="arm0-tip"]'),focus=$('adventure-panel').querySelector('.guardian-motion-focus');const a=new DOMPoint(...r.focus).matrixTransform(node.getScreenCTM()),b=new DOMPoint(0,0).matrixTransform(focus.getScreenCTM());return Math.hypot(a.x-b.x,a.y-b.y)});assert(alignment<1.25,'Magic focus attached to animated hand/tool: '+alignment);
  }
  if(folder)await snap('guardian-'+land+'-follow-through');
  await page.waitForFunction(()=>!duel.fxActive);
  const continuity=await page.evaluate(()=>{const a=GuardianMotion.inspect().values;document.getElementById('quest-next').click();const b=GuardianMotion.inspect().values;return Math.max(...['head','arm0','arm0-tip'].map(k=>Math.abs(a[k]-b[k])))});assert(continuity<.05,'Return-to-question starts from current pose without a snap');
  await choose(true);await page.waitForTimeout(folder?700:100);assert.equal(await page.evaluate(()=>GuardianMotion.inspect().state),'reaction');await page.locator('#quest-next').click();
  for(let j=0;j<3;j++){await choose(true);if(folder&&device==='desktop')await page.waitForTimeout(j===1?850:100);await page.locator('#quest-next').click();}
  assert.equal(await page.evaluate(()=>questProgress),land+1);assert.equal(await page.evaluate(()=>GuardianMotion.inspect().scheduled),false,'Rescue detaches presentation loop');if(await page.locator('#rigby-skip').count())await page.locator('#rigby-skip').click();assert.equal(await page.evaluate(()=>GuardianMotion.inspect().state),'celebrating');await page.locator('#quest-return').click();assert.deepEqual(await page.evaluate(()=>({active:GuardianMotion.inspect().active,scheduled:GuardianMotion.inspect().scheduled})),{active:false,scheduled:false});
  console.log('PASS '+device+' guardian '+land+': continuous motion, fixed anchor, spell focus, no-snap next, honest seal, cleanup');
 }
 assert.equal(await page.evaluate(()=>RallyLearning.snapshot().attempts.length),initialAttempts+50);assert.equal(await page.evaluate(()=>JSON.stringify({heroName,heroStyle,avatarLook})),appearance);
 // Fast input, loss, replay and repeated mount/unmount must leave one loop and safe scores.
 await page.locator('[data-level="9"]').click();await page.locator('#quest-begin').click();for(let i=0;i<4;i++){await choose(false);await page.locator('#quest-next').click();}assert.equal(await page.evaluate(()=>duel.phase),'lost');assert.equal(await page.evaluate(()=>questProgress),10);await page.locator('#quest-return').click();
 for(let i=0;i<3;i++){await page.locator('[data-level="9"]').click();await page.locator('#quest-begin').click();await choose(false);await page.locator('#quest-map-back').click();assert.equal(await page.evaluate(()=>GuardianMotion.inspect().scheduled),false)}
 await context.setOffline(true);await page.emulateMedia({reducedMotion:'reduce'});await page.locator('[data-level="9"]').click();await page.locator('#quest-begin').click();assert.equal(await page.evaluate(()=>GuardianMotion.inspect().scheduled),false);await choose(false);assert.equal(await page.locator('.guardian-rig').getAttribute('data-motion-state'),'casting');
 const keeperLayers=page.locator('.keeper-duelist :is(.keeper-cloak,.keeper-floating-key)');
 assert.deepEqual(await keeperLayers.evaluateAll(nodes=>nodes.map(n=>getComputedStyle(n).animationName)),Array(4).fill('none'));
 await page.locator('#quest-next').click();await choose(true);assert.equal(await page.locator('.guardian-rig').getAttribute('data-motion-state'),'reaction');await snap('offline-reduced');await page.locator('#quest-map-back').click();assert.equal(await page.evaluate(()=>GuardianMotion.inspect().active),false);
 await context.setOffline(false);await page.reload({waitUntil:'domcontentloaded'});await page.locator('#quest-home-continue').click();assert.equal(await page.evaluate(()=>questProgress),10);assert.equal(await page.evaluate(()=>JSON.stringify({heroName,heroStyle,avatarLook})),appearance);
 assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));await page.close();if(folder){await page.video().saveAs(path.join(folder,device+'-journey.webm'));}await context.close();
 console.log('PASS '+device+': 50 graded questions, defeat, rapid advancement/repeated exits, customized save, offline reduced motion');
 }
 assert.deepEqual(errors,[]);
}finally{if(browser)await browser.close();if(server)await new Promise(r=>server.close(r));}})().catch(e=>{console.error(e);process.exitCode=1});
