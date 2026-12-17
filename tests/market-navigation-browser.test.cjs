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
    const press=key=>p.keyboard.press(key);
    const wallet=()=>p.evaluate(()=>RallyWallet.current);
    const shot=async name=>{
      if(!process.env.MARKET_REPORT)return;
      await p.waitForTimeout(300);
      await p.screenshot({path:path.join(process.env.MARKET_REPORT,name+'.jpg'),quality:95});
    };
    const fit=async selectors=>{
      const issues=await p.evaluate(selectors=>[...document.querySelectorAll(selectors)].flatMap(el=>{
        if(!el.getClientRects().length)return [];
        const r=el.getBoundingClientRect();
        if(r.left< -1||r.right>innerWidth+1||r.width<43.9||r.height<43.9||el.scrollWidth>el.clientWidth+2)
          return [[el.outerHTML.slice(0,94),r.left,r.width,r.height,el.scrollWidth]];
        return [];
      }),selectors);
      assert.deepEqual(issues,[],JSON.stringify(p.viewportSize()));
    };
    await p.goto('http://market.test/');
    await p.waitForSelector('.court-shop');
    await tap('.court-travel');await shot('01-quick-travel');
    await tap('.court-places button:nth-child(2)');
    await p.waitForSelector('.sm-book');
    await act('find');
    assert.equal(await p.locator('[data-destination]').count(),9);
    await press('Escape');
    await p.waitForSelector('.sm-book');
    await act('exit');
    assert(await p.locator('.court-travel').evaluate(el=>el===document.activeElement));
    await tap('.court-travel');await tap('.court-places button:first-child');
    await tap('[data-shop="0"]');await act('exit');
    assert(await p.evaluate(()=>{
      const hero=document.querySelector('.sm-hero').getBoundingClientRect();
      const face={x:hero.left+hero.width/2,y:hero.top+hero.height*.32};
      return [...document.querySelectorAll('[data-shop]>span')].every(el=>{
        const r=el.getBoundingClientRect();
        return face.x<r.left||face.x>r.right||face.y<r.top||face.y>r.bottom;
      });
    }),'Hero should stand clear of the shop signs on return');
    const start=await wallet();
    await tap('[data-sm=guide]');await shot('02-shop-guide');
    const search=term=>p.fill('.sm-guide input',term);
    await search('pet');
    const matches=await p.locator('[data-match]').evaluateAll(els=>els.map(el=>RallyWallet.items.get(el.dataset.match).group));
    assert.equal(matches.filter(group=>group==='Pets').length,12);
    assert(!matches.includes('Garden'));
    await search('cat');await p.waitForSelector('[data-match=pixel]');
    await search('not-a-real-shop');await tap('[data-reset]');
    assert.equal(await p.locator('[data-destination]').count(),9);
    await search('robot DRAGON');
    assert.equal(await p.locator('[data-match]').count(),1);
    await press('Enter');
    await p.waitForSelector('[data-item=sprout][aria-pressed=true]');
    await tap('[data-step="1"]');
    await p.waitForSelector('[data-item=flick][aria-pressed=true]');
    await press('ArrowLeft');
    await p.waitForSelector('[data-item=sprout][aria-pressed=true]');
    await tap('[data-stock="Can buy"]');await p.waitForSelector('.sm-empty');
    assert.equal(await p.locator('[data-act=buy]').count(),0);
    await tap('.sm-empty button');await act('price');
    assert.equal(await p.locator('.sm-stock [data-item]').first().getAttribute('data-item'),'pebble');
    await tap('[data-item=wishstar]');
    const scroll=()=>p.locator('.rr-grid').evaluate(el=>el.scrollTop);
    const y=await scroll();assert(y>0);
    await act('guide');await tap('[data-destination="5"]');
    await p.waitForSelector('[data-item=red]');
    await act('book');await tap('[data-page=Looks]');
    await p.selectOption('.sm-index select','Sugarplum Stage');
    await tap('.sm-list [data-visit]');await act('trial');await press('Escape');
    assert.equal(await p.locator('.rr-pop[open]').count(),0);
    await act('back');
    assert.equal(await p.inputValue('.sm-index select'),'Sugarplum Stage');
    await press('Escape');await p.waitForSelector('[data-item=red]');
    await act('back');
    assert.equal(await scroll(),y);
    await p.waitForSelector('[data-item=wishstar][aria-pressed=true]');
    assert.equal(await p.getAttribute('[data-act=price]','aria-pressed'),'true');
    assert.deepEqual(await wallet(),start);
    console.log('PASS shop guide, free previews, keyboard, shop and journal return paths');

    await act('exit');await tap('[data-sm=directory]');
    await tap('[data-item=sprout]');await tap('[data-save=sprout]');
    assert.deepEqual((await wallet()).favorites,['sprout']);
    assert.equal((await wallet()).wish,null);
    await tap('[data-wish=sprout]');await act('exit');
    await shot('03-market');
    for(const [width,height] of [[820,1180],[390,844],[320,568],[568,320],[844,390],[1024,768]]){
      await p.setViewportSize({width,height});await p.waitForTimeout(180);
      await fit('.sm-map button[data-sm]');
      await tap('[data-sm=guide]');await fit('.sm-guide button,.sm-guide input');
      if(width===820)await shot('04-portrait-guide');
      await tap('.sm-guide [data-close]');
      await tap('[data-sm=goal]');
      await p.waitForSelector('[data-item=sprout][aria-pressed=true]');
      await fit('.rr-shop header button,.sm-browse button,.sm-check button');
      await tap('[data-stock=Saved]');
      assert.equal(await p.locator('[data-item]').count(),1);
      if(width===820)await shot('05-portrait-sprout');
      await act('exit');
    }
    await tap('[data-sm=back]');
    await p.setViewportSize({width:1180,height:820});
    console.log('PASS wallet pin, separate favorite and savings goal, touch sizes in six viewports');

    await tap('.court-travel');await tap('.court-list button:nth-child(4)');
    const round=points=>p.evaluate(points=>{
      if(game.mode!=='written'||game.phase!=='open'||game.deck.length!==10)throw Error('Unexpected game state');
      for(let i=0;i<10;i++){
        choose(game.choices.findIndex(answer=>(answer===current().answer)===(i<points)));advance();
      }
    },points);
    await round(2);await p.waitForTimeout(1950);
    await shot('06-practice');
    await tap('#summary-actions .primary');
    assert.equal(await p.locator('.rr-earnings:visible').count(),0);
    await round(8);
    assert.equal((await wallet()).coins,30);
    await p.waitForTimeout(1950);await shot('07-results');
    await tap('.rr-earnings .primary');await shot('08-paws');
    await tap('[data-stock="Can buy"]');await tap('[data-item=sprout]');
    await act('buy');await tap('[data-confirm]');
    assert.equal((await wallet()).coins,6);
    assert.deepEqual((await wallet()).owned,['sprout']);
    await p.waitForSelector('[data-stock=Owned][aria-pressed=true]');
    await act('use');await p.waitForSelector('.rr-home');
    await act('back');await p.waitForSelector('[data-item=sprout][aria-pressed=true]');
    await act('exit');await p.waitForSelector('.rr-earnings [data-dream]');
    await tap('.rr-earnings [data-dream]');await tap('[data-page=Treasures]');
    await p.waitForSelector('.sm-list [data-visit=sprout]');await act('exit');
    await tap('#summary-actions button:last-child');await p.waitForSelector('.court-shop');
    assert.equal((await wallet()).coins,6);
    assert.deepEqual(errors,[]);
    console.log('PASS repeat round, checkout, take home, back to results and courtyard');
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
