'use strict';
// After both builds, run with Playwright. Tap the painted artwork itself so
// moving a hit target away from the fountain is caught even on a tall map.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const path=require('node:path');
const root=path.resolve(__dirname,'..'),dist=path.join(root,'dist');
const assets=require(path.join(dist,'hosted-build.json')).files;
const standalone=process.env.FOUNTAIN_PREVIEW||path.join(root,'Ellery_Recall_Rally_Librarian_v4.html');
const report=process.env.FOUNTAIN_REPORT;

async function play(browser,touch){
  const sizes=touch?[[390,844],[820,1180],[844,390],[320,568]]:[[1366,768],[1180,820]];
  const p=await browser.newPage({hasTouch:touch,isMobile:touch,reducedMotion:touch?'reduce':'no-preference',
    viewport:{width:sizes[0][0],height:sizes[0][1]}});
  p.setDefaultTimeout(20000);
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  await p.route('**/*',r=>{
    const url=new URL(r.request().url()),name=url.pathname.slice(1)||'index.html';
    if(url.origin==='http://fountain.test'){
      if(touch&&name==='index.html')return r.fulfill({path:standalone,contentType:'text/html'});
      if(!touch&&Object.hasOwn(assets,name))return r.fulfill({path:path.join(dist,name),contentType:assets[name].mime});
    }
    if(name!=='favicon.ico')errors.push('Unexpected request '+url);
    return r.abort();
  });
  const press=s=>touch?p.tap(s):p.click(s);
  const wallet=()=>p.evaluate(()=>RallyWallet.current);
  const balance=async n=>{
    assert.equal((await wallet()).coins,n);
    assert.equal(await p.locator('.sm-coins b').textContent(),String(n));
  };
  const point=async(y,x=.5)=>{
    const rect=await p.locator('.sm-stage').boundingBox();
    return [rect.x+x*rect.width,rect.y+y*rect.height];
  };
  const once=async xy=>touch?p.touchscreen.tap(...xy):p.mouse.click(...xy);
  const twice=async xy=>{
    if(touch){await once(xy);await once(xy);}
    else await p.mouse.dblclick(...xy);
  };
  await p.goto('http://fountain.test/');
  if(touch)await p.context().setOffline(true);
  await press('.court-shop');
  await p.waitForSelector('.sm-fountain');
  const before=await wallet();
  let total=before.coins;
  const position=()=>p.locator('.sm-hero').getAttribute('style');
  const start=await position();
  await once(await point(.50));
  await p.waitForTimeout(920);
  await balance(total);
  assert.notEqual(await position(),start,'A lone tap still walks to the fountain');
  await once(await point(.50));await once(await point(.71));await once(await point(.50));
  await balance(total);
  await once(await point(.71));
  await p.waitForTimeout(520);
  for(const [width,height] of sizes){
    await p.setViewportSize({width,height});
    await p.waitForTimeout(180);
    const star=await point(width<height ? .45 : .43);
    const basin=await point(.50);
    await twice(star);
    await balance(total+=100);
    const reward=p.locator('.sm-map .coin-reward');
    assert.match(await reward.innerText(),/\+100 coins/);
    assert(await reward.evaluate(el=>el.offsetTop>=document.querySelector('.sm-map header').getBoundingClientRect().bottom),
      'Coin notice must clear the market controls');
    assert.equal(await p.locator('.sm-glimmer').evaluate(el=>getComputedStyle(el).animationName),touch?'none':'sm-wish');
    if(report){
      await p.waitForTimeout(350);
      await p.screenshot({path:path.join(report,'fountain-'+width+'.png')});
    }
    await twice(basin);await twice(basin);
    await balance(total+=200);
    assert.equal(await p.locator('.sm-glimmer').count(),1);
    console.log('PASS star, water, repeated pairs at',width,height);
  }
  const button=p.locator('.sm-fountain');
  await button.focus();
  await p.keyboard.down('Enter');await p.keyboard.down('Enter');await p.keyboard.up('Enter');
  await balance(total);
  await p.keyboard.press('Enter');
  await balance(total+=100);
  await p.waitForTimeout(1600);
  assert.equal(await p.locator('.sm-glimmer').count(),0);
  assert.deepEqual(await wallet(),{...before,coins:total});
  // Spend the coins in an actual shop, then check the saved balance.
  await press('[data-shop="0"]');await press('[data-item="pixel"]');
  await press('[data-act="buy"]');await press('[data-confirm]');
  await press('[data-act="exit"]');await balance(total-=12);
  await press('[data-sm="back"]');
  assert.equal(await p.locator('.court-coins b').innerText(),String(total));
  await p.reload();await p.waitForSelector('.court-shop');
  const saved=await wallet();
  assert.equal(saved.coins,total);assert(saved.owned.includes('pixel'));
  assert.deepEqual(errors,[]);
  await p.close();
  console.log('PASS single tap, movement, keyboard repeat, wallet, spending and reload',touch?'standalone offline':'hosted');
}
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--disable-webgl']});
  try{await play(browser,false);await play(browser,true);}finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
