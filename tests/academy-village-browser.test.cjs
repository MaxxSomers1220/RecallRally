'use strict';
// Run with Playwright after building both distributions.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const path=require('node:path');
const dist=path.join(__dirname,'../dist');
const files=require(path.join(dist,'hosted-build.json')).files;

(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:[process.env.FLAT?'--disable-webgl':'--enable-unsafe-swiftshader']});
  try{
    const p=await browser.newPage({viewport:{width:1180,height:820},hasTouch:true,isMobile:true,reducedMotion:'no-preference'});
    p.setDefaultTimeout(25000);
    const errors=[];
    p.on('pageerror',e=>{console.log(e.message);errors.push(e.message);});
    await p.route('**/*',r=>{
      const name=new URL(r.request().url()).pathname.slice(1)||'index.html';
      if(process.env.OFFLINE)return name==='index.html'?r.fulfill({path:path.join(__dirname,'../Ellery_Recall_Rally_Librarian_v4.html'),contentType:'text/html'}):r.abort();
      return Object.hasOwn(files,name)?r.fulfill({path:path.join(dist,name),contentType:files[name].mime}):r.abort();
    });
    const tap=s=>p.locator(s).first().tap();
    const shot=async(name,w=1180,h=820)=>{
      await p.setViewportSize({width:w,height:h});
      await p.waitForTimeout(400);
      if(process.env.VILLAGE_REPORT)await p.screenshot({path:path.join(process.env.VILLAGE_REPORT,name+'.jpg'),quality:93});
    };
    await p.goto('http://village.test/');
    await tap('.court-travel');await tap('.village-link');
    const root=p.locator('.rr-village');
    const before=await p.evaluate(()=>RallyWallet.current);
    assert.equal(await root.evaluate(el=>el.classList.contains('flat')),!!process.env.FLAT);
    await shot('square');
    if(!process.env.FLAT){
      await shot('portrait',820,1180);
      await shot('phone',390,844);
      await shot('landscape',1180,820);
      await tap('[data-zoom]');
      await shot('closer');
      const sign=p.locator('[data-door="1"]');
      const start=await sign.getAttribute('style');
      await p.keyboard.down('ArrowLeft');await p.waitForFunction(start=>document.querySelector('.rr-village [data-door="1"]').getAttribute('style')!==start,start);await p.keyboard.up('ArrowLeft');
      assert.notEqual(start,await sign.getAttribute('style'));
      await p.touchscreen.tap(590,585);
      await p.waitForTimeout(400);
    }
    await tap('[data-door="0"]');
    await p.waitForSelector('.sm-map[open]');await tap('[data-sm=back]');
    await shot('market');
    await p.emulateMedia({reducedMotion:'reduce'});
    await tap('[data-door="2"]');await p.waitForSelector('.rr-home[open]');
    await tap('[data-act=exit]');
    await shot('home');
    await tap('[data-door="1"]');await p.waitForSelector('.rr-village',{state:'detached'});
    assert.deepEqual(await p.evaluate(()=>RallyWallet.current),before);
    await tap('.court-travel');await tap('.village-link');await tap('[data-door="3"]');
    await p.waitForSelector('.workshops .court-house');
    assert.deepEqual(errors,[]);
    console.log('PASS travel, market, home, return and wallet',process.env.FLAT?'fallback':'3D');
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
