// Run after build-hosted.cjs with Playwright installed.
const engine = process.env.HOME_HUB_ENGINE || 'chromium';
const browserType = require('playwright')[engine];
const assert = require('node:assert/strict');
const path = require('node:path');
const dist = path.resolve(__dirname, '../dist');
const assets = require(path.join(dist, 'hosted-build.json')).files;

(async () => {
  const browser = await browserType.launch(engine==='chromium' ? {executablePath:process.env.CHROMIUM_PATH, args:['--disable-webgl']} : {});
  try {
    const page = await browser.newPage({viewport:{width:820,height:1180},hasTouch:true});
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    page.setDefaultTimeout(20000);
    await page.route('**/*', route => {
      const file = new URL(route.request().url()).pathname.slice(1) || 'index.html';
      return Object.hasOwn(assets,file)
        ? route.fulfill({path:path.join(dist,file),contentType:assets[file].mime})
        : route.abort();
    });
    await page.goto('http://test.local/');
    await page.emulateMedia({reducedMotion:'reduce'});
    const tap=s=>page.locator(s).first().tap();
    const door=page.getByRole('button',{name:'Enter Flight Base'});
    const board=async()=>{
      await tap('.court-rocket');
      await tap('.luna-switch');
      await tap('.luna-flight-guide');
      await door.waitFor();
      assert.equal(await page.locator('.sun-deck[open]').count(),0,'Reaching the door leaves entry up to the player');
      await door.tap();
      assert.match(await page.locator('.luna-briefing').innerText(),/satellites/i);
      await tap('[data-board]');
      await page.waitForSelector('.sun-deck[open]');
    };
    await board();
    const flight=page.locator('.sun-deck select');
    const pathButtons=page.locator('.sun-deck nav button');
    const scene=page.locator('.sun-deck>canvas');
    const pixels=()=>scene.evaluate(c=>c.toDataURL('image/jpeg',.25));
    assert.equal(await flight.inputValue(),'4');
    await pathButtons.nth(1).tap();
    assert.match(await page.locator('.sun-deck footer b').innerText(),/Jupiter/);
    assert.match(await page.locator('[data-next]').innerText(),/Saturn/);
    await tap('[data-model]');
    assert.match(await page.locator('.sun-deck footer b').innerText(),/Deep-space probe/);
    const view=await pixels();
    await scene.press('ArrowRight');
    assert.notEqual(view,await pixels(),'The historical craft can rotate in place');
    await scene.press('Escape');
    assert.match(await page.locator('.sun-deck footer b').innerText(),/Jupiter/);
    assert.ok(await page.locator('[data-model]').evaluate(b=>b===document.activeElement));
    await tap('[data-prev]');
    assert.equal(await pathButtons.first().getAttribute('aria-current'),'step');
    const timeline=page.locator('.flight-timeline input');
    const phase=page.locator('.flight-timeline span');
    const play=page.locator('.sun-deck [data-play]');
    const coins=async total=>assert.equal(await page.locator('.sun-deck aside span').innerText(),'◉ '+total+' Coins');
    const seek=async (value,label)=>{
      await timeline.fill(String(value));
      assert.equal(await phase.innerText(),label);
    };
    await coins(0);
    // A flyby should never substitute an orbit or a probe landing.
    await pathButtons.nth(1).tap();
    assert(await timeline.isHidden());
    await pathButtons.first().tap();
    const answers=['Radio beeps','Yuri Gagarin','Earth','Sea of Tranquility','Neptune','Io','Jupiter','Titan','Pluto'];
    const steps=[4,3,4,5,5,4,4,5,4];
    // Recover Voyager 2 first. After Apollo 11 the next unfinished flight is Voyager 1.
    const order=[4,0,1,2,3,5,6,7,8];
    for(const [round,i] of order.entries()){
      const answer=answers[i];
      if(round===1)await flight.selectOption('0');
      assert.equal(await flight.inputValue(),String(i));
      assert.equal(await pathButtons.count(),steps[i]);
      assert.ok(await page.locator('[data-recover]').isHidden());
      for(let n=1;n<steps[i];n++){
        await page.locator('[data-next]').evaluate(b=>b.click());
        assert((await page.locator('.sun-deck footer b').textContent()).startsWith((n+1)+' / '+steps[i]));
        assert.equal(await pathButtons.nth(n).getAttribute('aria-current'),'step');
        if(i===0&&n===1){
          assert.equal(await play.innerText(),'Play','Reduced motion starts paused');
          await seek(340,'Forward motion');
          const firstSide=await pixels();
          await seek(740,'Far side');
          assert.notEqual(firstSide,await pixels());
          await tap('[data-model]');
          assert(await timeline.isHidden());
          await tap('.sun-deck [data-resume]');
          assert.equal(await timeline.inputValue(),'740');
          await seek(1000,'One full orbit');
          assert.equal(await play.innerText(),'Replay');
          await play.tap();
          await page.waitForFunction(()=>document.querySelector('.flight-timeline input').valueAsNumber<300);
          await play.tap();
          assert.equal(await play.innerText(),'Play');
        }
        if(i===0&&n===3){
          await seek(540,'Breaking apart');
          await seek(1000,'Burned up');
        }
        if(i===1&&n===2){
          await seek(520,'Ejection');
          await seek(770,'Two parachutes');
          assert.match(await page.locator('.sun-deck footer p').innerText(),/Gagarin/);
          await seek(1000,'Touchdown');
        }
        if((i===2||i===3)&&n===steps[i]-1){
          await seek(270,'Reentry');
          await tap('[data-model]');
          assert.match(await page.locator('.sun-deck footer b').innerText(),/Command module/);
          await tap('.sun-deck [data-resume]');
          const descent=await pixels();
          await seek(520,'Drogue chutes');
          await seek(760,'Main chutes');
          assert.notEqual(descent,await pixels());
          await seek(1000,'Splashdown');
        }
        if(i===6&&n===2){
          await seek(660,'Parachute');
          await seek(1000,'Deep clouds');
        }
        if(i===7&&n===3){
          await seek(580,'Main chute');
          await seek(810,'Descent chute');
          await seek(1000,'Touchdown');
        }
      }
      assert.match(await page.locator('[data-next]').innerText(),/Collect satellite/);
      await tap(round%2?'[data-next]':'[data-recover]');
      assert.equal(await page.locator('[data-recover]').isDisabled(),true);
      await coins(round*4+3);
      await page.locator('[data-recover]').evaluate(b=>b.click());
      await coins(round*4+3);
      assert.match(await flight.locator('option:checked').innerText(),/✓/);
      assert.match(await page.locator('.sun-deck aside small').innerText(),new RegExp((round+1)+' / 9'));
      await tap('[data-check]');
      if(i===0){
        await tap('.sun-deck section div button:text("Engine noise")');
        await coins(7);
      }
      await tap('.sun-deck section div button:text("'+answer+'")');
      assert.match(await page.locator('.sun-deck output').textContent(),/Correct/);
      await tap('.sun-deck section>button');
      await coins((round+1)*4);
      if(round<order.length-1)await tap('[data-next]');
    }
    assert.match(await page.locator('[data-recover]').innerText(),/All 9 recovered/);
    await tap('[data-next]');
    assert.equal(await flight.inputValue(),'8');
    assert.equal(await pathButtons.first().getAttribute('aria-current'),'step');
    await page.setViewportSize({width:390,height:844});
    await tap('[data-chart]');
    assert.equal(await page.locator('.flight-slot select').inputValue(),'8');
    await tap('[data-suncrest]');
    await tap('[data-return]');
    await door.waitFor();
    assert.ok(await door.evaluate(button=>button===document.activeElement),'Returning restores focus at the Flight Base door');
    await door.press('Enter');
    await tap('[data-board]');
    await page.waitForSelector('.sun-deck[open]');
    await page.reload();
    await board();
    await tap('[data-check]');
    await tap('.sun-deck section div button:text("Neptune")');
    assert.match(await page.locator('.sun-deck output').textContent(),/\+1 coin/);
    await coins(37);
    assert.match(await page.locator('.sun-deck aside small').innerText(),/9 \/ 9/);
    await tap('.sun-deck section>button');
    await page.emulateMedia({reducedMotion:'no-preference'});
    await flight.selectOption('1');
    await pathButtons.nth(1).tap();
    await page.waitForFunction(()=>document.querySelector('.flight-timeline input').valueAsNumber>20);
    assert.equal(await play.innerText(),'Pause');
    await pathButtons.last().tap();
    assert(await page.locator('[data-recover]').isHidden());
    await seek(990,'Touchdown');
    await play.tap();
    await page.waitForFunction(()=>document.querySelector('.sun-deck [data-play]').textContent==='Replay');
    assert(await page.locator('[data-recover]').isEnabled());
    await tap('[data-recover]');
    await coins(40);
    assert(await page.locator('[data-recover]').isDisabled());
    await seek(990,'Touchdown');await seek(1000,'Touchdown');
    assert(await page.locator('[data-recover]').isDisabled());
    await coins(40);
    await page.emulateMedia({reducedMotion:'reduce'});
    await pathButtons.nth(1).tap();
    await pathButtons.last().tap();
    assert(await page.locator('[data-recover]').isDisabled());
    await tap('[data-chart]');await tap('[data-suncrest]');
    assert(await page.locator('[data-recover]').isDisabled(),'Opening the last stop is not a fresh flight');
    await tap('[data-relaunch]');
    await pathButtons.last().tap();
    await tap('[data-next]');
    await coins(43);
    assert.equal(await page.evaluate(()=>RallyWallet.current.salvage.length),9);
    await page.reload();await board();await coins(43);
    assert.deepEqual(errors,[]);
    console.log(engine+' passed Flight Base entry and return, 3D inspection, 9 cockpit flights, 38 stops, recovery, coin awards, retry, atlas and reload');
  }finally{await browser.close();}
})();
