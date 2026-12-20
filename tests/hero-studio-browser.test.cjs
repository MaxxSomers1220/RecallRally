'use strict';
// Run with Playwright after building both distributions.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const path=require('node:path');
const dist=path.join(__dirname,'../dist');
const files=require(path.join(dist,'hosted-build.json')).files;

(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--disable-webgl']});
  try{
    const p=await browser.newPage({viewport:{width:1180,height:820},hasTouch:true,isMobile:true,reducedMotion:'no-preference'});
    p.setDefaultTimeout(15000);
    const errors=[];
    p.on('pageerror',e=>{console.log(e.message);errors.push(e.message);});
    await p.route('**/*',r=>{
      const name=new URL(r.request().url()).pathname.slice(1)||'index.html';
      return Object.hasOwn(files,name)?r.fulfill({path:path.join(dist,name),contentType:files[name].mime}):r.abort();
    });
    const tap=s=>p.locator(s).first().tap();
    const mirror='#hero-live-preview';
    const pose=state=>p.waitForSelector(mirror+' [data-hero-motion="'+state+'"]');
    const select=(selector,value)=>p.selectOption(selector,value);
    const walk=()=>p.inputValue('#mirror-walk');
    await p.goto('http://atelier.test/');
    await tap('.court-profile');
    const profile=await p.evaluate(()=>RallyLearning.activeProfile().id);
    const original=await p.evaluate(()=>JSON.stringify(avatarLook));
    await tap('#mirror-zoom');
    assert.equal(await p.getAttribute(mirror+'>svg','viewBox'),'52 20 216 185');
    await tap('[data-hero-key=face][data-hero-value=round]');
    await tap('#mirror-compare');
    assert.equal(await p.getAttribute('#mirror-compare','aria-pressed'),'true');
    await tap('#mirror-compare');
    assert.notEqual(await p.evaluate(()=>JSON.stringify(avatarLook)),original);
    const styles=await p.locator('#mirror-walk option').allTextContents();
    assert.equal(styles.length,8);
    for(const style of styles.slice(1)){
      await select('#mirror-walk',style);
      await pose('walk');
      assert.equal(await p.evaluate(()=>HeroStudio.walk()),style);
    }
    for(const state of ['wave','run','dance','victory','listening']){
      await select('#mirror-action',state);await pose(state);
    }
    for(const [width,height] of [[1024,768],[820,1180],[390,844],[320,568]]){
      await p.setViewportSize({width,height});await p.waitForTimeout(200);
      const clipped=await p.evaluate(()=>{
        const panel=document.querySelector('.hero-preview-panel').getBoundingClientRect();
        return [...document.querySelectorAll('.mirror-controls button,.mirror-controls select,#hero-preview-spell,#creator-hero-name')].filter(el=>{
          const r=el.getBoundingClientRect();
          return !el.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2))||r.top<panel.top-1||r.bottom>panel.bottom+1||r.left<panel.left||r.right>panel.right||r.height<38;
        }).map(el=>el.id);
      });
      assert.deepEqual(clipped,[],width+'px '+clipped);
    }
    await p.setViewportSize({width:1180,height:820});
    await tap('#hero-done');await p.reload();await tap('.court-profile');
    assert.equal(await walk(),'Excited');
    await tap('#hero-done');
    await tap('.court-shop');
    await tap('[data-shop="0"]');
    await p.waitForSelector('.sm-hero [data-hero-motion=walk]');
    await p.waitForSelector('.rr-shop[open]');
    await tap('[data-act=exit]');await tap('[data-sm=back]');
    const profiles='.court-tools [aria-label="My learning"]';
    await tap(profiles);await tap('#learning-add-player');await p.fill('#learning-new-name','Kit');
    await tap('#learning-new-player button');await tap('#learning-dialog [data-close]');
    await tap('.court-profile');assert.equal(await walk(),'Adventurous');
    await p.emulateMedia({reducedMotion:'reduce'});
    await select('#mirror-walk','Royal');await pose('walk');
    await tap('#hero-done');await tap(profiles);await select('#learning-profile',profile);
    await tap('#learning-dialog [data-close]');await tap('.court-profile');
    assert.equal(await walk(),'Excited');
    assert.deepEqual(errors,[]);
    console.log('PASS mirror, actions, walks, responsive controls, reload, reduced motion and profile isolation');
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
