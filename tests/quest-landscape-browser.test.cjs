'use strict';
// Run against the built game on port 3000 or set QUEST_URL to the preview.
const assert = require('node:assert/strict');
const engine = process.env.HOME_HUB_ENGINE || 'chromium';
const browserType = require('playwright')[engine];
const url = process.env.QUEST_URL || 'http://127.0.0.1:3000/';

async function check(touch) {
  const browser = await browserType.launch(engine === 'chromium' ? {
    executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium',
    args: ['--no-sandbox', touch ? '--disable-webgl' : '--enable-unsafe-swiftshader']
  } : {});
  try {
    const page = await browser.newPage({
      viewport: touch ? {width:390, height:844} : {width:1366, height:768},
      hasTouch: touch,
      isMobile: touch,
      reducedMotion: touch ? 'reduce' : 'no-preference'
    });
    page.setDefaultTimeout(18000);
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('response', response => {
      if (response.status() >= 400 && !response.url().endsWith('/favicon.ico')) {
        errors.push(response.status() + ' ' + response.url());
      }
    });
    const press = selector => touch ? page.locator(selector).tap() : page.locator(selector).click();
    const landmark = index => '.quest-realm-view button[data-landmark="' + index + '"]';
    const map = page.locator('.quest-realm-view').filter({has:page.locator('button[data-landmark]')});
    const hero = touch ? 'Sky Scout' : 'River Scout';

    async function checkMap(seals) {
      await map.waitFor();
      await map.locator('canvas:visible').first().waitFor();
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),
        'No horizontal page overflow');
      const locks = await map.locator('button[data-landmark]').evaluateAll(buttons =>
        buttons.map(b => [Number(b.dataset.landmark), b.disabled]).sort((a,b) => a[0]-b[0]));
      assert.deepEqual(locks, Array.from({length:10}, (_, i) => [i, i > seals]));
      const saved = await page.evaluate(() => ({hero:heroName, seals:questProgress, keys:questKeys}));
      assert.deepEqual(saved, {hero, seals, keys:Array.from({length:seals}, (_, i) => i)});
      assert.equal(await map.locator('.land-hero [data-hero-style]').first().getAttribute('data-hero-style'),
        touch ? 'fairy' : 'panther');
      assert.equal(await map.locator('.land-locate').getAttribute('title'), 'Find ' + hero);
    }

    async function start(world, selector) {
      await press(selector);
      await page.locator('#quest-begin').waitFor();
      assert.equal(await page.evaluate(() => duel.land), world, 'Reached selected guardian');
      await press('#quest-begin');
      await page.locator('#quest-prompt').waitFor();
    }

    async function win(world, selector, rematch = false) {
      await start(world, selector);
      for (let score = 1; score <= 4; score++) {
        const choice = await page.evaluate(() => duel.choices.indexOf(duel.deck[duel.index].answer));
        assert(choice >= 0, 'The live answer appears among the choices');
        await press('[data-quest-choice="' + choice + '"]');
        assert.deepEqual(await page.evaluate(() => duel.scores), [score, 0]);
        await press('#quest-next');
      }
      if (!rematch || world === 9) {
        const scene = page.locator('.rigby-cutaway .illustrated-rescue');
        assert.equal(await scene.getAttribute('data-rescue-stage'), String(world+1));
        assert.equal(await scene.locator('.rescue-custom-hero').count(), world === 9 ? 1 : 0,
          'Reunion only after the final seal');
        if(world===9){
          const film=page.locator('#rigby-cinema[open]'),slider=film.locator('input');
          assert(await film.isVisible());
          await press('[data-rf-pause]');
          assert.equal(await film.getAttribute('data-shot'),'gate');
          assert(await film.locator('#rf-keeper').isVisible());
          assert.equal(await page.evaluate(()=>adventureMusicState()),'finale');
          await slider.fill('3.5');
          assert.match(await film.locator('#rf-bars').getAttribute('transform'),/-430/);
          await slider.fill('5');
          assert.equal(await film.getAttribute('data-shot'),'run');
          const paw=film.locator('[data-leg="3"] g');
          const pose=await paw.getAttribute('transform');
          await page.waitForTimeout(150);
          assert.equal(await slider.inputValue(),'5');
          await slider.fill('5.15');
          assert.notEqual(await paw.getAttribute('transform'),pose);
          await slider.fill('8');
          assert.equal(await film.getAttribute('data-shot'),'home');
          assert(await film.locator('.rescue-custom-hero').isVisible());
          assert.match(await film.locator('.rf-caption').innerText(),/River Scout/);
          if(rematch){
            await slider.fill('12.3');
            await press('[data-rf-pause]');
            await film.waitFor({state:'detached'});
          }else await press('#rigby-skip');
        }else await press('#rigby-skip');
      }
      await page.locator('#quest-return').waitFor();
      assert.equal(await page.evaluate(() => duel.phase), 'won');
      assert.equal(await page.evaluate(() => Boolean(duel.newSeal)), !rematch);
      if (world === 9) assert.match(await page.locator('#quest-result-title').innerText(), /rescued Rigby/i);
      await press('#quest-return');
      await checkMap(world+1);
      console.log('PASS', rematch ? 'rematch' : 'first victory', world);
    }

    await page.goto(url, {waitUntil:'domcontentloaded'});
    await press('.court-door.door-paw');
    if(!touch)await press('#hero-model-panther');
    await page.locator('#creator-hero-name').fill(hero);
    await press('#hero-done');
    await checkMap(0);
    await press('.explorer-open');
    const journal = page.locator('dialog.explorer-journal[open]');
    await journal.locator('#quest-speed').selectOption('0');
    assert(await journal.locator('#quest-bank').isVisible());
    await page.keyboard.press('Escape');
    await journal.waitFor({state:'hidden'});
    const destination = page.locator(landmark(0));
    const marker = page.locator('.land-hero');
    await page.locator('.land-hero[style]').waitFor();
    const startWidth = (await destination.boundingBox()).width;
    await press('.land-zoom-in');
    await page.locator('.land-horizon').waitFor();
    await page.waitForFunction(width => document.querySelector('.land-door').clientWidth > width*1.2, startWidth);
    await press('.land-horizon');
    await page.locator('.land-horizon').waitFor({state:'hidden'});
    await page.waitForFunction(() => document.querySelector('[data-landmark="9"]').getBoundingClientRect().top > 5);
    await press('.land-left');
    await page.waitForFunction(() => parseFloat(document.querySelector('.land-overview svg').style.transform.slice(7)) > 0.05);
    await press('.land-overview');
    await page.waitForFunction(() => document.querySelector('.land-zoom-out').disabled);
    if (!touch) {
      const start = await marker.evaluate(el => [parseFloat(el.style.left), parseFloat(el.style.top)]);
      const hall = await destination.boundingBox();
      // Click the first open stretch of the path, clear of the hall itself.
      await page.mouse.click(start[0]+(hall.x+hall.width/2-start[0])*.27, start[1]-hall.height*.21);
      await page.waitForFunction(x => parseFloat(document.querySelector('.land-hero').style.left)>x+15, start[0]);
      assert.equal(await page.evaluate(() => questLocation), -1, 'Exploring preserves the saved arrival');
    }
    await press('.land-glimpse');
    const vision = page.locator('dialog.land-vision[open]');
    await vision.waitFor();
    await page.keyboard.press('Escape');
    await vision.waitFor({state:'hidden'});
    await checkMap(0);

    if (touch) {
      await page.setViewportSize({width:844, height:390});
      await checkMap(0);
      await page.setViewportSize({width:390, height:844});
      await checkMap(0);
      await start(0, landmark(0));
      const question = await page.locator('#quest-prompt').innerText();
      await page.setViewportSize({width:844, height:390});
      assert.equal(await page.locator('#quest-prompt').innerText(), question);
      await press('#quest-map-back');
      await checkMap(0);
      console.log('PASS touch, reduced motion, rotation and return from encounter');
    } else {
      await win(0, landmark(0));
      await win(0, landmark(0), true);
      await page.reload({waitUntil:'domcontentloaded'});
      await press('.court-door.door-paw');
      await checkMap(1);
      for (let world = 1; world < 10; world++) await win(world, '#world-next');
      await page.reload({waitUntil:'domcontentloaded'});
      await press('.court-door.door-paw');
      await checkMap(10);
      const coins=()=>page.evaluate(()=>RallyWallet.current.coins);
      for(let run=0;run<2;run++){
        const before=await coins();
        await win(9, '#world-next', true);
        assert.equal(await coins(),before+14,'Four answers and one finish per reunion');
        assert.equal(await page.evaluate(()=>new Set(questKeys).size),10);
      }
      await start(0, landmark(0));
      await press('#quest-map-back');
      await checkMap(10);
      console.log('PASS ten seals, rematches across the map, hero, reload and Rigby rescue');
    }
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
}

check(false).then(() => check(true)).catch(error => {
  console.error(error);
  process.exitCode = 1;
});
