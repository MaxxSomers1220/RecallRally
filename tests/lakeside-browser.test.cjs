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
    const p=await browser.newPage({viewport:{width:1180,height:820},hasTouch:true,isMobile:true,reducedMotion:process.env.TIMED?'no-preference':'reduce'});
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
      if(process.env.LAKE_REPORT)await p.screenshot({path:path.join(process.env.LAKE_REPORT,name+'.jpg'),quality:93});
    };
    const wallet=()=>p.evaluate(()=>RallyWallet.current);
    const back=()=>tap('.lake-panel [data-close]');
    await p.goto('http://lake.test/');
    await tap('.court-travel');await tap('.village-link');
    await tap('[data-door="4"]');await p.waitForSelector('.lake-game');
    await shot('water');
    await tap('[data-cast="0"]');await tap('[data-reel]');
    assert.deepEqual((await wallet()).fridge,{});
    await tap('[data-cast="0"]');await p.waitForSelector('[data-phase=bite]');
    await tap('[data-reel]');
    for(let i=0;i<2;i++){
      if(process.env.TIMED){
        // Trigger on the same frame as the green marker, even on slow software renderers.
        await p.waitForFunction(()=>{
          if(Math.abs(parseFloat(document.querySelector('.lake-meter i').style.left)-50)>=12)return false;
          document.querySelector('[data-reel]').click();return true;
        });
      }else await tap('[data-reel]');
    }
    assert.deepEqual((await wallet()).fridge,{sunfin:1});
    await back();await tap('[data-door="0"]');await p.waitForSelector('.lake-stall');
    await shot('market');await shot('portrait',820,1180);
    await tap('.lake-stall');await tap('[data-food=apple]');
    assert.equal(await p.isDisabled('[data-confirm-food]'),true);
    await tap('[data-cancel]');await back();
    await p.evaluate(()=>RallyWallet.round());
    await tap('[data-sm=guide]');await p.fill('.sm-guide input','Honeycrisp');await tap('[data-grocer]');
    await tap('[data-food=apple]');await shot('shop');await tap('[data-cancel]');
    assert.equal((await wallet()).coins,10);
    for(let i=0;i<2;i++){
      await tap('[data-food=apple]');
      await p.locator('[data-confirm-food]').evaluate(b=>{b.click();b.click();});
    }
    assert.equal((await wallet()).coins,6);
    await back();await p.keyboard.press('Escape');
    await tap('[data-sm=home]');await tap('[data-act=fridge]');
    await shot('fridge');await back();await shot('house');
    await p.reload();await p.waitForSelector('.court-house');
    assert.deepEqual((await wallet()).fridge,{sunfin:1,apple:2});
    await tap('.court-house');await tap('[data-act=fridge]');
    await tap('[data-food=apple]');await tap('[data-confirm-food]');
    await back();await tap('[data-act=exit]');
    assert.deepEqual((await wallet()).fridge,{sunfin:1,apple:1});
    await tap('.court-tools [aria-label="My learning"]');await tap('#learning-add-player');
    await p.fill('#learning-new-name','Quinn');await tap('#learning-new-player button');
    await tap('#learning-dialog [data-close]');
    assert.deepEqual((await wallet()).fridge,{});
    assert.equal((await wallet()).coins,0);
    assert.deepEqual(errors,[]);
    console.log('PASS fishing, groceries, serving, reload and profile isolation');
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
