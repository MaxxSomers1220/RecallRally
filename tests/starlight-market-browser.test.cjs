'use strict';
// Run against the hosted build with Playwright. MARKET_REPORT is optional.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const path=require('node:path');
const dist=path.join(__dirname,'../dist');
const files=require(path.join(dist,'hosted-build.json')).files;

(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--disable-webgl']});
  try{
    const p=await browser.newPage({viewport:{width:1180,height:820},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
    p.setDefaultTimeout(15000);
    const errors=[];
    p.on('pageerror',e=>{console.log(e.message);errors.push(e.message);});
    await p.route('**/*',r=>{
      const name=new URL(r.request().url()).pathname.slice(1)||'index.html';
      return Object.hasOwn(files,name)?r.fulfill({path:path.join(dist,name),contentType:files[name].mime}):r.abort();
    });
    const tap=s=>p.locator(s).first().tap();
    const act=s=>tap('[data-act="'+s+'"]');
    const shop=i=>tap('[data-shop="'+i+'"]');
    const wallet=()=>p.evaluate(()=>RallyWallet.current);
    const shot=async tag=>{
      if(!process.env.MARKET_REPORT)return;
      await p.waitForTimeout(250);
      await p.screenshot({path:path.join(process.env.MARKET_REPORT,tag+'.jpg'),quality:95});
    };
    await p.goto('http://market.test/');
    await p.waitForSelector('.court-shop');
    const first=await p.evaluate(()=>{
      for(let i=0;i<13;i++)RallyWallet.round();
      RallyWallet.buy('honey');RallyWallet.buy('chair');RallyWallet.place('chair','House',74,83);
      renderAvatarPreview();
      return RallyLearning.activeProfile().id;
    });
    await p.waitForTimeout(1900);
    await tap('.court-shop');
    await p.waitForSelector('.sm-hero .rr-pet');
    assert.equal(await p.locator('.sm-map [data-shop]').count(),9);
    await shot('00-Starlight-Market');
    assert(await p.evaluate(()=>{
      const sheet=id=>{
        const span=document.createElement('span');
        span.innerHTML=AcademyStore.icon(RallyWallet.items.get(id));
        document.body.append(span);
        const url=getComputedStyle(span.firstElementChild).backgroundImage;
        span.remove();return url;
      };
      return ['pixel','flick','velvet'].every(id=>sheet(id)!=='none')&&
        new Set(['pixel','flick','velvet'].map(sheet)).size===3;
    }),'Original, companion and furnishings art must resolve to separate sheets');
    const start=await p.locator('.sm-hero').getAttribute('style');
    await p.keyboard.press('ArrowLeft');
    assert.notEqual(await p.locator('.sm-hero').getAttribute('style'),start);
    const ids=['flick','aurora','lotus','velvet','arbor','rover','planet','canvas0','oak'];
    for(const [i,id] of ids.entries()){
      const before=await wallet();
      await shop(i);
      await tap('[data-item="'+id+'"]');
      const name=await p.locator('.rr-shop h2').innerText();
      assert.equal(name,await p.evaluate(i=>StarlightMarket.shops[i].name,i));
      await shot('0'+(i+1)+'-'+name.replace(/[^a-z]+/ig,'-'));
      await act('trial');
      if(i!==5)await tap('[data-play]');
      if(i===1)await tap('[data-color="pink"]');
      if(i===8){
        await p.waitForSelector('.sm-trial.sm-suite');
        await tap('.sm-trial');
        await shot('12-Treehouse-Tour');
      }
      await tap('[data-dismiss]');
      assert.deepEqual(await wallet(),before);
      await tap('[data-save="'+id+'"]');
      if(i===8)await act('pin');
      await act('exit');
      assert.equal((await wallet()).wish,i===8?'oak':null);
      console.log('PASS free trial and favorite',name);
    }
    assert.deepEqual((await wallet()).favorites,ids);
    await tap('[data-sm="dream"]');
    for(const id of ['flick','aurora','lotus','velvet','planet','canvas0'])await tap('[data-plan="'+id+'"]');
    assert.equal((await wallet()).plan.length,6);
    await p.locator('.sm-list').evaluate(el=>el.scrollTop=0);
    await shot('10-Dream-Book');
    const personal=await wallet();
    await tap('[data-page=Looks]');
    await p.selectOption('.sm-index select','Sugarplum Stage');
    assert.equal(await p.locator('.sm-list li').count(),8);
    assert.deepEqual(await wallet(),personal);
    await shot('16-Sugarplum-Stage');
    await tap('[data-page=Favorites]');
    await p.selectOption('.sm-index select','Pets');
    assert.equal(await p.locator('[data-visit="flick"]').count(),1);
    assert.equal(await p.locator('.sm-list li').count(),1);
    await tap('[data-goal="flick"]');
    assert.equal((await wallet()).wish,'flick');
    await tap('.sm-list [data-visit="flick"]');
    await act('buy');await tap('[data-dismiss]');
    const coins=(await wallet()).coins;
    await act('buy');await p.locator('[data-confirm]').evaluate(btn=>{btn.click();btn.click();});
    assert.equal((await wallet()).coins,coins-19);
    assert.equal((await wallet()).wish,null);
    await act('use');await act('exit');
    await shop(8);await act('buy');await tap('[data-confirm]');await act('use');
    await p.waitForSelector('.rr-stage .sm-suite');
    await act('decorate');await tap('[data-item="chair"]');await act('put');
    assert.equal((await wallet()).placed.chair.room,'Treehouse');
    await act('undo');assert.equal((await wallet()).placed.chair.room,'House');
    await tap('[data-tab="Treehouse"]');await tap('[data-item="chair"]');await act('put');
    await act('decorate');await shot('13-Treehouse-Home');
    await act('exit');await tap('[data-sm=back]');
    const saved=await wallet();
    await p.reload();await p.waitForSelector('.court-shop');
    assert.deepEqual(await wallet(),saved);
    assert.equal(saved.placed.chair.room,'Treehouse');
    const profile='.court-tools [aria-label="My learning"]';
    await tap(profile);await tap('#learning-add-player');
    await p.fill('#learning-new-name','Kit');await tap('#learning-new-player button');await tap('#learning-dialog [data-close]');
    const blank=await wallet();
    assert.equal(blank.coins,0);assert.deepEqual(blank.favorites,[]);assert.deepEqual(blank.plan,[]);
    await tap('.court-house');
    assert.equal(await p.locator('[data-tab="Treehouse"]').count(),0);await act('exit');
    await tap(profile);await p.selectOption('#learning-profile',first);await tap('#learning-dialog [data-close]');
    assert.deepEqual(await wallet(),saved);
    console.log('PASS plans, purchase, equipped pet, extension, placement, reload and profile isolation');
    await tap('.court-shop');
    for(const [width,height] of [[820,1180],[390,844],[320,568],[844,390],[568,320]]){
      await p.setViewportSize({width,height});await p.waitForTimeout(240);
      if(width===820)await shot('11-Portrait-Market');
      await shop(0);
      if(width===820)await shot('14-Portrait-Paws');
      for(const selector of ['.rr-shop','.sm-interior']){
        assert(await p.locator(selector).evaluate(el=>el.scrollWidth<=el.clientWidth+2),selector+' overflow at '+width);
      }
      await act('book');
      if(width===820)await shot('15-Portrait-Dream-Book');
      await tap('[data-page=Treasures]');
      assert.equal(await p.locator('.sm-list li').count(),saved.owned.length);
      await act('exit');
    }
    assert.deepEqual(errors,[]);
    console.log('PASS portrait tablet, phone and landscape controls');
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
