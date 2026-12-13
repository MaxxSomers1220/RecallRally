'use strict';
// Actual renderer and actual encounter controls; academic state is never replaced.
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');const {chromium}=require('playwright');
const root=path.join(__dirname,'..'),screens=process.env.CHARACTER_SCREENSHOTS,viewports=[['desktop',1366,768],['tablet-landscape',1024,768],['tablet-portrait',820,1180],['phone',390,844]].filter(v=>!process.env.CHARACTER_VIEWPORT||v[0]===process.env.CHARACTER_VIEWPORT);let server,browser;
(async()=>{try{
 server=http.createServer((req,res)=>{const f=path.join(root,req.url==='/'?'Ellery_Recall_Rally_Librarian_v4.html':req.url.split('?')[0]);fs.readFile(f,(e,b)=>{if(e){res.writeHead(404).end();return}res.setHeader('Content-Type',f.endsWith('.js')?'text/javascript':f.endsWith('.css')?'text/css':'text/html');res.end(b)})});await new Promise(r=>server.listen(0,'127.0.0.1',r));browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',args:['--no-sandbox','--disable-dev-shm-usage']});if(screens)fs.mkdirSync(screens,{recursive:true});const errors=[];
 for(const [device,width,height]of viewports){const context=await browser.newContext({viewport:{width,height},hasTouch:device!=='desktop',reducedMotion:device==='desktop'?'no-preference':'reduce'}),page=await context.newPage();page.setDefaultTimeout(15000);page.on('pageerror',e=>errors.push(device+': '+e.message));const snap=async(label,sel)=>{if(screens){await page.waitForTimeout(100);await (sel?page.locator(sel):page).screenshot({path:path.join(screens,device+'-'+label+'.jpg'),type:'jpeg',quality:90,...(sel?{}:{fullPage:true})});}};
 await page.goto('http://127.0.0.1:'+server.address().port+'#classic',{waitUntil:'domcontentloaded'});
 if(device==='desktop'){
  const coverage=await page.evaluate(()=>{const before=JSON.stringify({style:heroStyle,look:avatarLook}),old=heroStyle;let variants=0,poses=0;const failures=[];
   function check(look,pose,prefix){const input=JSON.stringify(look),art=renderGameHero(look,{idPrefix:prefix,pose});if(JSON.stringify(look)!==input)failures.push('mutated look');const doc=new DOMParser().parseFromString('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 420">'+art+'</svg>','image/svg+xml');if(doc.querySelector('parsererror'))failures.push('malformed '+prefix);if(!doc.querySelector('.storybook-hero,.hero-tailoring')||!doc.querySelector('.hero-face-planes'))failures.push('missing artwork '+prefix);
    const ids=[...doc.querySelectorAll('[id]')].map(e=>e.id);if(new Set(ids).size!==ids.length)failures.push('duplicate IDs '+prefix);
    for(const e of doc.querySelectorAll('*'))for(const a of [...e.attributes]){const ref=a.value.match(/^url\(#(.+)\)$/)||((a.name==='href'&&a.value.startsWith('#'))?[null,a.value.slice(1)]:null);if(ref&&!doc.getElementById(ref[1]))failures.push('broken SVG reference '+ref[1]);}
    if(/undefined|NaN/.test(art.replace(/data:image[/]webp;base64,[A-Za-z0-9+/=]+/g,'')))failures.push('bad value '+prefix);return art;
   }
   for(const style of ['fairy','panther']){heroStyle=style;const base={...(style==='fairy'?DEFAULT_FAIRY_LOOK:DEFAULT_PANTHER_LOOK),wings:'butterfly',hood:'classic',hoodUp:'up'};for(const[key,opts]of Object.entries(HERO_OPTIONS))for(const o of opts){check(normalizePantherLook({...base,[key]:o.id}),'idle','coverage-'+style+'-'+key+'-'+o.id);variants++;}
    for(const outfit of HERO_OPTIONS.outfit)for(const pose of ['idle','cast','hit','victory']){const look=normalizePantherLook({...base,outfit:outfit.id,skin:'deep',hairStyle:'locs'});const a=check(look,pose,'pose-'+style+'-'+outfit.id+'-'+pose);if(!a.includes('data-hero-outfit="'+outfit.id+'"'))failures.push('outfit lost');poses++;}}
   heroStyle=old;if(JSON.stringify({style:heroStyle,look:avatarLook})!==before)failures.push('global appearance changed');return {variants,poses,failures};});assert.deepEqual(coverage.failures,[]);assert.equal(coverage.poses,48);assert(coverage.variants>250);console.log('PASS all appearance options: '+coverage.variants+' independent variants and 48 outfit/pose combinations, valid unique SVG references and no state mutation');
 }
 await page.locator('#quest-home-new').click();await page.locator(device==='phone'?'#hero-model-panther':'#hero-model-fairy').click();await page.locator('#creator-hero-name').fill(device==='phone'?'Moon Scout':'Star Explorer');
 async function option(key,value){const tab=await page.evaluate(k=>HERO_CATEGORIES.find(c=>c.keys.includes(k)).id,key);await page.locator('[data-hero-tab="'+tab+'"]').click();await page.locator('[data-hero-key="'+key+'"][data-hero-value="'+value+'"]').click();}
 for(const[key,value]of[['skin','deep'],['hairStyle','locs'],['hairColor','silver'],['outfit',device==='phone'?'knight':'ranger'],['outfitColor','forest'],['staff','crystal'],['magicColor','ice'],['shoes','boots']])await option(key,value);
 if(device==='phone')for(const[key,value]of[['hood','armored'],['hoodUp','up'],['ears','tufted']])await option(key,value);
 if(device==='desktop'&&screens){for(const style of ['fairy','panther']){await page.locator('#hero-model-'+style).click();await option('hood',style==='panther'?'classic':'none');if(style==='panther')await option('hoodUp','up');await option('ears',style==='panther'?'pointed':'none');for(const outfit of ['mage','ranger','knight','scholar','bard','alchemist']){await option('outfit',outfit);await snap('hero-'+style+'-'+outfit,'#hero-creator');}}
  await page.locator('#hero-model-fairy').click();await option('hood','none');await option('ears','none');await option('outfit','ranger');}
 await snap('creator-customized','#hero-creator');if(device==='desktop'){await page.locator('#hero-preview-spell').click();await page.waitForTimeout(420);assert.equal(await page.locator('#hero-live-preview .hero-motion-rig').getAttribute('data-hero-motion'),'follow-through');await snap('creator-casting','#hero-creator');}
 await page.locator('#hero-done').click();await page.locator('#quest-speed').selectOption('0');await page.evaluate(()=>setSoundPreference(false));const original=await page.evaluate(()=>({style:heroStyle,name:heroName,look:avatarLook,journal:RallyLearning.snapshot().attempts.length}));
 async function choose(correct){const k=await page.evaluate(correct=>duel.choices.findIndex(c=>(c===duel.deck[duel.index].answer)===correct),correct);if(device==='phone')await page.locator('[data-quest-choice="'+k+'"]').tap();else await page.locator('[data-quest-choice="'+k+'"]').click();assert.equal(await page.evaluate(()=>duel.phase),'result');}
 for(let world=0;world<10;world++){
  await page.locator('#world-next').click();await page.locator('#quest-begin').click();const g=page.locator('.painted-guardian');assert.equal(await g.getAttribute('data-guardian'),String(world));assert.equal(await g.getAttribute('data-character-pose'),'0');
  assert(await page.locator('.hero-body-art .storybook-hero').isVisible());
  const painting=g.locator(world===9?'.moonstone-keeper-sprite':'.guardian-rig-art');
  assert(await painting.isVisible());
  const size=await painting.locator('image').evaluate(async e=>{
   const im=new Image();im.src=e.getAttribute('href');await im.decode();
   return [im.naturalWidth,im.naturalHeight];
  });
  if(world===9){
   assert.deepEqual(size,[600,900],'Moonstone Keeper painting decodes');
   assert(await painting.locator('.keeper-cloak use').isVisible());
   assert.equal(await painting.locator('.keeper-floating-key').count(),3);
  }else assert(size[1]===640&&size[0]>=640,'Jointed guardian painting decodes');
  if(device==='desktop'||world===0||world===9)await snap('guardian-'+world+'-curious');
  await choose(false);assert.equal(await g.getAttribute('data-character-pose'),'1');assert.equal(await g.getAttribute('data-mood'),'casting');assert.match(await page.locator('.duel-feedback-slot').innerText(),/Incorrect answer/);
  if(device==='desktop'||world===0||world===9){await page.waitForTimeout(device==='desktop'?390:50);await snap('guardian-'+world+'-casting');}
  await page.locator('#quest-next').click();await choose(true);assert.equal(await g.getAttribute('data-character-pose'),'2');assert.equal(await g.getAttribute('data-mood'),'impressed');
  if(device==='desktop'&&world===0){assert.equal(await page.locator('.hero-fighter').evaluate(e=>getComputedStyle(e).animationName),'none');await page.waitForFunction(()=>document.querySelector('.hero-body-art .hero-motion-rig').dataset.heroMotion==='follow-through');}
  if(device==='desktop'||world===0||world===9){await page.waitForTimeout(device==='desktop'?380:50);await snap('guardian-'+world+'-reaction');}
  await page.locator('#quest-next').click();for(let j=0;j<3;j++){await choose(true);await page.locator('#quest-next').click();}
  assert.equal(await page.evaluate(()=>questProgress),world+1);assert.equal(await page.locator('.rigby-cutaway .rescue-custom-hero').count(),world===9?1:0);
  if(world===9){if(device==='desktop')await page.waitForTimeout(1600);await snap('customized-reunion','.rigby-cutaway');assert.equal(await page.locator('.rescue-custom-hero [data-avatar-style]').getAttribute('data-avatar-style'),original.style);}
  if(await page.locator('#rigby-skip').count())await page.locator('#rigby-skip').click();await page.locator('#quest-return').click();console.log('PASS '+device+' guardian '+world+': curious/casting/reaction paintings, actual miss, four correct answers and seal');
 }
 assert.equal(await page.evaluate(()=>RallyLearning.snapshot().attempts.length),original.journal+50);assert.deepEqual(await page.evaluate(()=>({style:heroStyle,name:heroName,look:avatarLook})),{style:original.style,name:original.name,look:original.look});
 await page.reload({waitUntil:'domcontentloaded'});await page.locator('#quest-home-continue').click();assert.deepEqual(await page.evaluate(()=>avatarLook),original.look);
 await context.setOffline(true);await page.emulateMedia({reducedMotion:'reduce'});await page.locator('[data-level="9"]').click();await page.locator('#quest-begin').click();await choose(false);assert.equal(await page.locator('.painted-guardian').getAttribute('data-character-pose'),'1','The Moonstone Keeper attacks a miss even in shield stance with offline reduced motion');await page.locator('#quest-next').click();await choose(true);assert.equal(await page.locator('.painted-guardian').getAttribute('data-character-pose'),'2');assert.equal(await page.locator('.hero-body-art [data-hj=left-elbow]').evaluate(e=>getComputedStyle(e).animationName),'none');await snap('offline-reduced-response');await page.locator('#quest-map-back').click();assert.equal(await page.evaluate(()=>questProgress),10);assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));await context.close();
 console.log('PASS '+device+': hero creator/customization, ten real encounters, 50 honest journal attempts, reunion, reload, offline/reduced-motion poses');
 }
 assert.deepEqual(errors,[]);
}finally{if(browser)await browser.close();if(server)await new Promise(r=>server.close(r));}})().catch(e=>{console.error(e);process.exitCode=1});
