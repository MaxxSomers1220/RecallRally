'use strict';
// After the hosted build, run with Playwright and CHROMIUM_PATH set.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const path=require('node:path');
const root=path.resolve(__dirname,'..'),dist=path.join(root,'dist');
const files=require(path.join(dist,'hosted-build.json')).files;

(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--disable-webgl']});
  try{
    const p=await browser.newPage({viewport:{width:1180,height:820},hasTouch:true,reducedMotion:'reduce'});
    p.setDefaultTimeout(18000);
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    await p.addInitScript(()=>{
      window.__RECALL_RALLY_TEST__=true;
      localStorage.setItem('recall-rally.space-coin.v1.Voyager 2','earned');
      localStorage.setItem('recall-rally.recovery.v1.Voyager 2','recovered');
    });
    await p.route('**/*',r=>{
      const name=new URL(r.request().url()).pathname.slice(1)||'index.html';
      return Object.hasOwn(files,name)?r.fulfill({path:path.join(dist,name),contentType:files[name].mime}):r.abort();
    });
    const tap=s=>p.locator(s).first().tap();
    const click=s=>p.locator(s).first().evaluate(el=>el.click());
    const act=async s=>{
      await tap('[data-act="'+s+'"]');
      if(s==='exit'&&await p.locator('.sm-map[open]').count())await tap('[data-sm=back]');
    };
    const tab=s=>tap('.rr-shop [data-tab="'+s+'"]');
    const wallet=()=>p.evaluate(()=>RallyWallet.current);
    const coins=async n=>assert.equal((await wallet()).coins,n);
    const resize=(width,height)=>p.setViewportSize({width,height});
    const enter=async()=>{
      await p.waitForSelector('.court-shop');
      await tap('.court-shop');await tap('[data-sm=directory]');
      await p.waitForSelector('.rr-shop[open]');
    };
    const purchase=async(group,id)=>{
      await tab(group);await tap('[data-item="'+id+'"]');
      const before=await wallet();
      await act('buy');await tap('[data-confirm]');
      if(['Pets','Clothes','Wands','Hats'].includes(group))await act('use');
      const price=await p.evaluate(id=>RallyWallet.items.get(id).price,id);
      await coins(before.coins-price);
      assert((await wallet()).owned.includes(id));
      assert.equal(await p.locator('[data-act="buy"]').count(),0);
    };
    await p.goto('http://test.local/');
    await enter();await coins(8);
    assert(await p.locator('[data-act="buy"]').isDisabled());
    await act('exit');
    await p.reload();await p.waitForSelector('.court-shop');await coins(8);
    const first=await p.evaluate(()=>RallyLearning.activeProfile().id);

    // Drive the original quiz handlers, including an early exit, repeated
    // answers, a replayed summary and the unlogged team variant.
    await p.evaluate(()=>{
      mode='written';$('clock').value='0';startRound();
      choose(game.choices.findIndex(s=>s!==current().answer));finish();goHome();
    });
    await coins(8);
    const count=await p.evaluate(()=>{
      mode='written';startRound();const n=game.deck.length;
      for(let i=0;i<n;i++){
        const k=game.choices.indexOf(current().answer);
        choose(k);choose(k);advance();
      }
      finish();goHome();return n;
    });
    await coins(18+count);
    await p.evaluate(()=>{
      mode='quick';$('seating').value='teams';startRound();
      complete(true,0,'Team');complete(true,0,'Team');goHome();
    });
    await coins(19+count);
    console.log('PASS conversion, early exit, completed round, team, duplicate grading');

    const beforeLib=(await wallet()).coins;
    await click('#lib-launch');
    await p.waitForSelector('#lib-start');
    await p.evaluate(()=>{
      const lib=window.__librarianTest;lib.start();
      for(let i=0;i<8;i++){lib.choose(lib.options.indexOf(lib.question.answer));lib.next();}
      lib.next();lib.close();
    });
    await coins(beforeLib+18);
    const beforeLab=(await wallet()).coins;
    await click('#open-science-lab');await click('[data-sl-station="potion"]');
    for(let i=0;i<5;i++){
      await p.evaluate(()=>{
        const id=document.querySelector('.sl-question').dataset.questionId;
        const q=SAMPLES.find(q=>q.id===id);
        const choice=[...document.querySelectorAll('[data-sl-choice]')].find(b=>b.querySelector('span').textContent===q.answer);
        choice.click();choice.click();
      });
      await click('#sl-next');
    }
    await coins(beforeLab+15);await click('#sl-close');
    for(const [kind,answers] of [['plant',[1,6,5,3]],['cell',[7,0,1,5,4]]]){
      const before=(await wallet()).coins,plant=kind==='plant';
      await click('[data-workshop="'+kind+'"]');
      await click(plant?'[data-start-quiz]':'[data-ce-toggle]');
      for(const a of answers){
        const selector=plant?'button[data-part="'+a+'"]':'button[data-cell-part="'+a+'"]';
        await click(selector);await click(selector);
        await click(plant?'.plant-info [data-next]':'[data-ce-next]');
      }
      await coins(before+answers.length+10);
      await click('.rally-workshop .workshop-head button');
    }
    console.log('PASS Librarian, Science Lab and both field quizzes');
    await enter();
    await purchase('Pets','pixel');await act('use');assert(!(await wallet()).wear.pet);await act('use');
    await purchase('Hats','acorn');await purchase('Clothes','aurora');await purchase('Wands','frost');
    await purchase('Furniture','chair');await act('use');await act('put');
    const chair=p.locator('[data-piece="chair"]');
    const box=await chair.boundingBox();
    await p.mouse.move(box.x+box.width/2,box.y+box.height/2);
    await p.mouse.down();await p.mouse.move(box.x+box.width/2+84,box.y+box.height/2-25,{steps:4});await p.mouse.up();
    assert((await wallet()).placed.chair.x>60,'Dragged chair stays where dropped');
    await act('pack');assert(!(await wallet()).placed.chair);
    await tap('[data-item="chair"]');await act('put');
    await act('switch');await purchase('Art','peaks');await act('use');
    await p.locator('.rr-stage .rr-scene').tap({position:{x:200,y:200}});
    const wall=(await wallet()).placed.peaks;
    assert(wall.room==='House'&&wall.y<=55);
    await act('switch');await purchase('Garden','roses');await act('use');await act('put');
    await tab('Yard');await tap('[data-item="roses"]');await act('put');
    assert.equal((await wallet()).placed.roses.room,'Yard');
    await act('switch');await purchase('Cars','red');await act('use');await act('put');
    await act('exit');
    const saved=await wallet();
    assert.equal(saved.placed.red.room,'Garage');
    assert.deepEqual(saved.wear,{pet:'pixel',hat:'acorn',outfit:'aurora',wand:'frost'});
    await p.reload();
    await p.waitForSelector('.court-actor [data-shop-hat="acorn"]');
    for(const selector of ['.rr-pet','[data-shop-outfit="aurora"]','[data-shop-wand="frost"]']){
      assert.equal(await p.locator('.court-actor '+selector).count(),1);
    }
    assert.deepEqual(await wallet(),saved);
    console.log('PASS buying, equipping, dragging, packing, changing rooms, reload');
    for(const [width,height] of [[820,1180],[390,844],[320,568],[844,390]]){
      await resize(width,height);await tap('.court-house');await tab('Garage');
      assert(await p.isVisible('[data-piece="red"]'));
      await act('switch');await tab('Owned');
      assert.equal(await p.locator('.rr-card').count(),saved.owned.length);
      assert(await p.locator('.rr-shop').evaluate(el=>el.scrollWidth<=innerWidth+1));
      await act('exit');
    }
    await resize(820,1180);
    await tap('.court-tools [aria-label="My learning"]');await tap('#learning-add-player');
    await p.fill('#learning-new-name','Quinn');await tap('#learning-new-player button');
    await tap('#learning-dialog [data-close]');await coins(0);
    const second=await p.evaluate(()=>RallyLearning.activeProfile().id);
    assert.deepEqual((await wallet()).owned,[]);
    await tap('.court-house');assert.equal(await p.locator('[data-piece]').count(),0);await act('exit');
    await tap('.court-tools [aria-label="My learning"]');await p.selectOption('#learning-profile',first);
    await tap('#learning-dialog [data-close]');assert.deepEqual(await wallet(),saved);
    // Quinn starts from zero. Use the actual Written Practice handlers for
    // both the 12-coin starting balance and the 8/10 wish journey.
    const switchPlayer=async id=>{
      await tap('.court-tools [aria-label="My learning"]');
      await p.selectOption('#learning-profile',id);await tap('#learning-dialog [data-close]');
    };
    const profile=()=>p.evaluate(()=>RallyLearning.activeProfile().id);
    const round=points=>p.evaluate(points=>{
      mode='written';$('clock').value='0';$('round-length').value='10';startRound();
      if(document.querySelector('.rr-earnings button:enabled')?.getClientRects().length)throw Error('Shop during quiz');
      for(let i=0;i<10;i++){
        choose(game.choices.findIndex(v=>(v===current().answer)===(i<points)));advance();
      }
      finish(); // Visiting an already complete summary must be idempotent.
    },points);
    await switchPlayer(second);
    await round(2);await coins(12);await p.evaluate(()=>goHome());
    await enter();await tap('[data-wish="pixel"]');await tap('[data-wish="sprout"]');
    assert.equal((await wallet()).wish,'sprout');
    assert.match(await p.locator('.rr-note').innerText(),/12 more coins for Sprout!/);
    assert(await p.locator('[data-act="buy"]').isDisabled());
    await tab('Affordable');assert.equal(await p.locator('[data-item=sprout]').count(),0);
    await tab('Wished');assert.equal(await p.locator('.rr-card').count(),1);
    await tap('[data-wish=sprout]');assert.equal((await wallet()).wish,null);
    await tap('[data-wish=sprout]');await act('exit');await coins(12);
    await p.reload();await tap('.court-wish');assert.equal(await p.locator('.rr-preview h3').innerText(),'Sprout');
    await act('exit');await round(8);await coins(30);
    assert.equal(await p.locator('.rr-earnings strong').innerText(),'8 for answers + 10 for finishing = 18 coins. You now have 30.');
    await tap('.rr-earnings .primary');await act('buy');
    assert.equal(await p.locator('.rr-pop p').innerText(),'30 − 24 = 6 coins left');
    await tap('[data-dismiss]');await coins(30);await act('buy');
    await p.locator('[data-confirm]').evaluate(b=>{b.click();b.click();});
    await coins(6);await act('use');await p.waitForSelector('.rr-welcome.asleep');
    await p.reload();await p.waitForSelector('.court-house');
    assert.equal(await profile(),second);
    assert.deepEqual((await wallet()).owned,['sprout']);await coins(6);
    assert.equal((await wallet()).wear.pet,'sprout');
    await tap('.court-house');assert.equal(await p.locator('.rr-welcome').count(),0);
    await act('exit');await switchPlayer(first);assert.deepEqual(await wallet(),saved);
    console.log('PASS practice, single wish, cancel and double confirmation, one reduced-motion welcome and profile reload');

    await switchPlayer(second);await enter();await tab('Moon Nights');
    await act('collection');
    assert.equal(await p.locator('.rr-preview .rr-trying').count(),4);
    assert.deepEqual((await wallet()).placed,{});await coins(6);
    await act('buy');await tap('[data-confirm]');await act('use');await act('put');
    await coins(0);const rug=(await wallet()).placed.rug;
    await p.keyboard.press('ArrowRight');assert.equal((await wallet()).placed.rug.x,rug.x+2);
    await act('undo');assert.deepEqual((await wallet()).placed.rug,rug);
    await act('exit');await switchPlayer(first);
    await tap('.court-house');await tap('[data-piece=chair]');await p.waitForSelector('.rr-nap .sprite-0');
    await act('shelf');await tap('[data-memory]');assert.match(await p.locator('.rr-pop p').innerText(),/satellite/);
    await tap('[data-dismiss]');await tab('Garage');await tap('[data-piece=red]');await p.waitForSelector('.rr-drive');
    await tap('[data-dismiss]');await tab('Yard');await act('door');await act('exit');
    assert.deepEqual(await wallet(),saved);
    console.log('PASS non-mutating collection, independent rug, keyboard undo, Pixel, keepsake and car ride');

    assert.deepEqual(errors,[]);
    console.log('PASS small screens and profile isolation');
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
