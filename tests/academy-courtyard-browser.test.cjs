'use strict';
// Run after both builds. The normal entry uses the hosted files, and the
// narrow-screen run receives just the offline HTML with all networking blocked.
const engine = process.env.HOME_HUB_ENGINE || 'chromium';
const browserType = require('playwright')[engine];
const path = require('node:path');
const fs = require('node:fs');
const assert = require('node:assert/strict');
const base = 'http://academy.test/';
const root = path.resolve(__dirname,'..');
const dist = path.join(root,'dist');
const report = process.env.HOME_HUB_REPORT;
const assets = JSON.parse(fs.readFileSync(path.join(dist,'hosted-build.json'))).files;

async function check(width,height,touch) {
  const tag = width+'x'+height;
  const browser = await browserType.launch(engine==='chromium' ? {
    executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium',
    args: ['--no-sandbox',touch ? '--disable-webgl' : '--enable-unsafe-swiftshader']
  } : {});
  const page = await browser.newPage({
    viewport: {width,height}, hasTouch: touch, isMobile: touch,
    reducedMotion: touch ? 'reduce' : 'no-preference'
  });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('response', r => {
    if (r.status() >= 400 && !r.url().endsWith('/favicon.ico')) errors.push(r.status() + ' ' + r.url());
  });
  page.setDefaultTimeout(18000);
  await page.route('**/*',route=>{
    const url = new URL(route.request().url());
    const file = url.pathname.slice(1)||'index.html';
    if(touch && file==='index.html') return route.fulfill({
      path:path.join(root,'Ellery_Recall_Rally_Librarian_v4.html'),contentType:'text/html'
    });
    if(touch || url.origin!==new URL(base).origin || !Object.hasOwn(assets,file)){
      if(file!=='favicon.ico') errors.push('Unexpected request '+url);
      return route.abort();
    }
    return route.fulfill({path:path.join(dist,file),contentType:assets[file].mime});
  });
  const view = page.locator('.court-view');
  const actor = page.locator('.court-actor');
  const press = async locator => {
    if (typeof locator === 'string') locator = page.locator(locator);
    if (touch) await locator.tap();
    else await locator.click();
  };
  const enter = async (label, selector) => {
    const door = page.locator('.court-door').filter({hasText: new RegExp('^\\s*' + label + '\\s*$')});
    await press(door);
    await page.locator(selector).first().waitFor();
    console.log('PASS', label, selector);
  };
  const home = async () => {
    await press('#home-brand');
    await view.waitFor();
    await actor.waitFor();
  };
  const inspect = async stage => {
    if (report) {
      fs.mkdirSync(report,{recursive:true});
      await page.screenshot({path:path.join(report,'academy-'+tag+'-'+stage+'.jpg'),quality:86});
    }
    const sizes = touch ? [[320,568],[568,320],[844,390],[820,1180],[1180,820],[width,height]] : [[width,height]];
    for(const [w,h] of sizes){
      await page.setViewportSize({width:w,height:h});
      const layout = await page.evaluate(async () => {
        // Let the media query switch paintings and place the new entrances.
        await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
        const bounds = Array.from(document.querySelectorAll('.academy-court button')).map(button => {
          const {left,top,right,bottom,width,height} = button.getBoundingClientRect();
          const name = button.getAttribute('aria-label') || button.textContent.trim();
          const hit = document.elementFromPoint(left+width/2,top+height/2);
          return {name,left,top,right,bottom,width,height,clear:button.contains(hit)};
        });
        return {bounds,viewport:[innerWidth,innerHeight],
          document:[document.documentElement.scrollWidth,document.documentElement.scrollHeight],
          dock:document.querySelectorAll('.court-dock button').length};
      });
      assert.deepEqual(layout.document,layout.viewport);
      assert.equal(layout.dock,5);
      for(const b of layout.bounds){
        const label = stage+' '+w+'×'+h+' '+b.name;
        assert(b.left>=0 && b.top>=0 && b.right<=w && b.bottom<=h,label+' inside viewport');
        assert(b.width>=44 && b.height>=44,label+' touch target');
        assert(b.clear,label+' unobstructed');
      }
    }
  };
  try {
    await page.goto(base, {waitUntil:'domcontentloaded'});
    await actor.waitFor();
    await page.waitForLoadState('load');
    assert(await page.locator('.court-wish').isHidden());
    await press('.court-shop');
    await press('[data-sm=directory]');
    await press('[data-wish="sprout"]');
    await press('[data-act="exit"]');
    await press('[data-sm=back]');
    await page.locator('.court-wish').waitFor();
    await inspect('court');
    await press('.court-secret');
    await page.locator('.court-prints').waitFor();
    await press('.court-travel');
    assert.equal(await page.locator('.court-list button').count(),9);
    await press('.court-list button:nth-child(8)');
    await press('dialog.rally-workshop[data-chapter="plant"] .workshop-head button');
    await press('.court-tools [aria-label="Settings"]');
    await press('.court-settings a[href="#classic"]');
    await page.locator('#quest-home-new').waitFor();
    await press('.court-return');
    await view.waitFor();
    await view.focus();
    const position = await actor.boundingBox();
    await page.keyboard.down('ArrowRight');
    await page.waitForFunction(x => document.querySelector('.court-actor').getBoundingClientRect().x > x + 1, position.x);
    await page.keyboard.up('ArrowRight');
    await page.locator('.court-actor.walking').waitFor({state:'hidden'});
    console.log('PASS keyboard walk');
    await press('.court-wing');
    if(touch) assert.equal(await page.locator('.court-departure').count(),0,'Reduced motion skips the crossing');
    await page.locator('.academy-court:not(.crossing)').waitFor();
    await page.locator('.court-door').filter({hasText:'Math Workshop'}).waitFor();
    await inspect('workshops');
    await press('.court-secret');
    assert.match(await page.locator('.court-message').textContent(), /lily pond/);
    await press('.court-house');
    await press('.rr-shop [data-act="exit"]');
    await page.locator('.rr-shop').waitFor({state:'detached'});
    assert(await page.locator('.workshops .court-house').evaluate(b=>document.activeElement===b),'Return to the same courtyard and button');
    for (const [label,key] of [['Math Workshop','math'], ['Explorer Routes','routes'], ['Plant Anatomy','plant'], ['Cell Explorer','cell']]) {
      await enter(label, 'dialog.rally-workshop[data-chapter="'+key+'"][open]');
      await press('dialog.rally-workshop .workshop-head button');
      await page.locator('dialog.rally-workshop').waitFor({state:'detached'});
    }
    await press('.court-wing');
    if(touch) assert.equal(await page.locator('.court-departure').count(),0,'Reduced motion skips the crossing');
    await page.locator('.academy-court:not(.crossing)').waitFor();
    await enter('The Librarian','#lib-start');
    await press('#lib-close');
    await page.locator('#lib-overlay').waitFor({state:'hidden'});
    // Hit the glass of the observatory instead of its text button.
    const box = await page.locator('.court-world').boundingBox();
    const x = box.x+box.width*.86, y = box.y+box.height*(touch ? .69 : .51);
    if(touch) await page.touchscreen.tap(x,y);
    else await page.mouse.click(x,y);
    await page.locator('#science-lab[open]').waitFor();
    console.log('PASS Science Lab dome');
    await press('#sl-close');
    await page.locator('#science-lab').waitFor({state:'hidden'});
    for (const label of ['Quick Recall','Written Practice']) {
      await enter(label,'#question-text');
      await press('#round-options');
      const quick = label === 'Quick Recall';
      if (quick) {
        await page.locator('#seating').selectOption('solo');
        await page.locator('#reveal').selectOption('instant');
      }
      await page.locator('#clock').selectOption('0');
      await press('#start');
      await page.locator('#game-view').waitFor();
      if (quick) {
        await page.keyboard.press('Space');
        await page.locator('#typed-answer').fill(await page.evaluate(() => current().answer));
        await press('.answer-form button');
      } else {
        const index = await page.evaluate(() => game.choices.indexOf(current().answer));
        assert(index >= 0);
        await press(page.locator('#interaction .choice').nth(index));
      }
      assert.equal(await page.evaluate(() => game.scores[0]),1);
      await home();
      await page.waitForFunction(()=>document.querySelector('.court-energy i').style.width==='100%');
      console.log('PASS graded response and energy', label);
    }
    const beforeSeal=await page.evaluate(()=>RallyWallet.current.coins);
    assert.equal(beforeSeal,2,'Quick Recall and Written Practice each paid one coin');
    await enter('Rescue Rigby','#hero-done');
    await press('#hero-model-panther');
    await page.locator('#creator-hero-name').fill('River Scout');
    await press('#hero-done');
    await press('.explorer-open');
    await page.locator('#quest-speed').selectOption('0');
    await press('.explorer-journal .land-close');
    await press('#world-next');
    await press('#quest-begin');
    for (let i=0; i<4; i++) {
      const answer = await page.evaluate(() => duel.choices.indexOf(duel.deck[duel.index].answer));
      assert(answer >= 0);
      await press('[data-quest-choice="' + answer + '"]');
      await press('#quest-next');
    }
    if (await page.locator('#rigby-skip').isVisible()) await press('#rigby-skip');
    await press('#quest-return');
    assert.equal(await page.evaluate(() => questProgress),1);
    assert.equal(await page.evaluate(()=>RallyWallet.current.coins),beforeSeal+14,'Four correct answers and a single seal bonus');
    await home();
    await page.reload({waitUntil:'domcontentloaded'});
    await actor.waitFor();
    const saved = await page.evaluate(() => ({
      name:heroName, look:heroStyle,
      actor:document.querySelector('.court-actor [data-hero-style]')?.dataset.heroStyle,
      progress:questProgress
    }));
    assert.deepEqual(saved,{name:'River Scout',look:'panther',actor:'panther',progress:1});
    await press('.court-house');
    await press('[data-act=shelf]');
    await press('[data-memory="0"]');
    assert.match(await page.locator('.rr-pop p').innerText(),/Mosswood Meadows/);
    await press('[data-dismiss]');
    await press('[data-act=exit]');
    assert.equal(await page.evaluate(()=>RallyWallet.current.coins),beforeSeal+14);
    await enter('Rescue Rigby','#world-next');
    assert.match(await page.locator('#world-next').innerText(),/Firefly Forest/);
    await home();
    console.log('PASS saved hero, first seal and resume');
    assert.deepEqual(errors,[]);
    console.log('PASS', tag, 'all nine destinations and returns');
  } catch (error) {
    console.error('Page errors', errors);
    if(report) await page.screenshot({path:path.join(report,'academy-'+tag+'-failure.jpg')}).catch(()=>{});
    throw error;
  } finally {
    await browser.close();
  }
}
check(1366,768,false).then(()=>check(390,844,true)).catch(error => {console.error(error); process.exitCode=1;});
