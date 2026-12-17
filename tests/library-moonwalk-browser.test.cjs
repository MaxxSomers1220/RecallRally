'use strict';
// Run after both builds. The clock is stepped, but all game actions go through visible controls.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const base=path.resolve(__dirname,'..'),dist=path.join(base,'dist');
const assets=require(path.join(dist,'hosted-build.json')).files;
const standalone=process.env.LIBRARY_PREVIEW||path.join(base,'Ellery_Recall_Rally_Librarian_v4.html');
const report=process.env.LIBRARY_EVIDENCE;
async function play(browser,tag,width,height,offline,touch){
 const context=await browser.newContext({viewport:{width,height},hasTouch:touch,reducedMotion:tag==='phone'?'reduce':'no-preference'});
 const errors=[],page=await context.newPage();
 page.setDefaultTimeout(18000);
 page.on('pageerror',error=>errors.push(error.message));
 await page.addInitScript(()=>window.__RECALL_RALLY_TEST__=true);
 await page.route('**/*',r=>{
  const url=new URL(r.request().url()),file=url.pathname.slice(1)||'index.html';
  if(url.origin==='http://library.test'){
   if(offline&&file==='index.html')return r.fulfill({path:standalone,contentType:'text/html'});
   if(!offline&&Object.hasOwn(assets,file))return r.fulfill({path:path.join(dist,file),contentType:assets[file].mime});
  }
  if(file!=='favicon.ico')errors.push('Unexpected request '+url);
  return r.abort();
 });
 const press=async (button,position)=>{
  const b=typeof button==='string'?page.locator(button):button;
  if(touch)await b.tap({position});else await b.click({position});
 };
 const tick=seconds=>page.evaluate(seconds=>{
  const t=window.__librarianTest;
  for(let left=seconds;left>1e-9;left-=1/60)t.update(Math.min(1/60,left));
  t.render();
 },seconds);
 const state=()=>page.evaluate(()=>{
  const t=window.__librarianTest;
  return {x:t.hero.x,y:t.hero.y,vy:t.hero.vy,screen:t.state,points:t.points,hearts:t.hearts,
   attempts:RallyLearning.snapshot().attempts.length,kind:t.warnings[0]?.kind,
   flight:t.books.filter(b=>!b.hit&&!b.passed).length,round:t.round};
 });
 const snap=async label=>{
  if(!report)return;
  fs.mkdirSync(report,{recursive:true});
  await page.screenshot({path:path.join(report,tag+'-'+label+'.jpg'),quality:92});
 };
 try{
  await page.goto('http://library.test/');
  if(offline)await context.setOffline(true);
  await press('.court-travel');
  await press(page.locator('.court-list button').filter({hasText:'The Librarian'}));
  await page.waitForSelector('#lib-chat');
  await page.evaluate(()=>window.__librarianTest.setFrozen(true));
  const before=await state();
  assert.equal(before.screen,'intro');
  assert.match(await page.innerText('#lib-question'),/coziest chair/);await snap('welcome');
  await press('#lib-chat');
  assert.equal(await page.textContent('#lib-speaker'),await page.evaluate(()=>heroName));
  await press('#lib-chat');
  assert.match(await page.innerText('#lib-question'),/eight correct answers/);await snap('strict');
  await press('#lib-practice');await tick(.01);
  assert.equal((await state()).screen,'practice');
  const stage=page.locator('.lib-canvas-wrap'),box=await stage.boundingBox();
  const move=(x,y)=>press(stage,{x:box.width*x,y:box.height*y});
  await move(.54,.86);await tick(.3);
  assert(Math.abs((await state()).x-before.x-90)<1,'tap walks at Moonwalk pace');
  await tick(1);assert(Math.abs((await state()).x-960*.54)<4,'stop at the chosen spot');
  await move(.78,.59);await tick(.3);
  const air=await state();
  assert(air.y>130&&air.y<142&&air.vy>320&&air.vy<330,'same ascending arc');
  await page.keyboard.down('ArrowLeft');await tick(.2);await page.keyboard.up('ArrowLeft');
  const steered=await state();assert(Math.abs(steered.x-air.x+60)<1,'air steering cancels destination');
  await tick(.16);const apex=await state();assert.equal(apex.x,steered.x);
  assert(apex.y>188&&apex.y<199,'Moonwalk peak');await snap('practice');
  await tick(.56);await press('#lib-jump');await tick(.24);
  assert((await state()).y>40,'a jump queued just before landing fires');
  await tick(14);
  const after=await state();
  assert.deepEqual([after.hearts,after.points,after.round,after.attempts],[4,0,0,before.attempts],'practice is free');
  await press('#lib-start');await tick(.01);await snap('question');
  assert.equal((await state()).x,before.x);
  const wrong=await page.evaluate(()=>{const t=window.__librarianTest;return t.options.findIndex(x=>x!==t.question.answer)});
  await press(page.locator('.lib-choice').nth(wrong));await tick(.23);
  for(const [i,kind] of ['high','low','drop','low'].entries()){
   let s=await state();
   for(let n=0;!s.kind&&n<40;n++){await tick(.08);s=await state()}
   assert.equal(s.kind,kind);assert.equal(s.flight,0,'one hazard at a time');
   if(kind==='drop'){
    await snap('falling');await move(.84,.86);await tick(2.16);
    assert((await state()).x>790,'move off the mark');
   }else{
    for(let n=0;n<50&&!/now/i.test(await page.innerText('#lib-attack'));n++)await tick(.05);
    assert.match(await page.innerText('#lib-attack'),/now/i);
    await press('#lib-jump');await tick(.45);
    if(!i)await snap('jump');
    await tick(.78);
   }
   assert.equal((await state()).hearts,4,'dodge on the displayed cue: '+kind);
  }
  await tick(1);
  const won=await state();
  assert.deepEqual([won.screen,won.points,won.hearts,won.attempts],['review',100,4,before.attempts+1]);
  assert.equal(await page.innerText('#lib-learn-answer'),await page.evaluate(()=>window.__librarianTest.question.answer));
  await snap('review');await press('#lib-next');await tick(16.2);
  assert.equal((await state()).screen,'storm','timeouts still launch storms');
  await press('#lib-close');await page.waitForSelector('#lib-overlay',{state:'detached'});
  assert.deepEqual(errors,[]);
  console.log('PASS',tag,offline?'standalone disconnected':'hosted','travel, chat, practice, movement, queue, 4 dodges, review, timeout, exit');
 }finally{await context.close()}
}
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',args:['--no-sandbox','--disable-dev-shm-usage']});
 try{
  for(const v of [['laptop',1366,768,false,false],['phone',390,844,true,true],['landscape',1024,768,true,true],['portrait',820,1180,true,true]])await play(browser,...v);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
