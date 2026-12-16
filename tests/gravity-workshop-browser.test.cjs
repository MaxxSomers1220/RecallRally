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
    const page = await browser.newPage({viewport:{width:820,height:1180},hasTouch:true,reducedMotion:'reduce'});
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
    const workshop = page.locator('.atlas.gravity');
    const map = workshop.locator('.solar-map');
    const door = page.getByRole('button',{name:'Enter Gravity Assist Workshop'});
    const timeline = workshop.locator('input[type=range]');
    const chapter = workshop.locator('[data-gravity-chapter]');
    const stamp = workshop.locator('.gravity-stamp');
    const play = workshop.locator('[data-run]');
    const frame = () => page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done()))));
    const seek = async n => {await timeline.fill(String(n));await frame();};
    const visibleControls = async () => {
      const clipped = await workshop.locator('button:visible, select:visible, input:visible').evaluateAll(els=>
        els.filter(el=>{
          const {left,top,right,bottom}=el.getBoundingClientRect();
          return left<0||top<0||right>innerWidth||bottom>innerHeight;
        }).map(el=>el.outerHTML));
      assert.deepEqual(clipped,[]);
    };

    await page.tap('.court-rocket');
    await page.tap('.luna-switch');
    await page.tap('.luna-gravity-guide');
    await door.waitFor();
    assert.equal(await workshop.count(),0,'Entry waits for the player');
    await door.tap();
    await map.waitFor();
    await frame();
    assert.equal(await play.innerText(),'Play');
    assert.equal(await stamp.innerText(),'20 Aug 1977');
    assert.match(await workshop.locator('.gravity-script').innerText(),/Fizzwick[\s\S]*exhaust/);
    const initial = await map.getAttribute('data-rotation');
    await map.press('ArrowRight');
    await frame();
    assert.notEqual(await map.getAttribute('data-rotation'),initial);
    await workshop.locator('[data-orbit=reset]').tap();
    await frame();
    assert.equal(await map.getAttribute('data-rotation'),initial);
    await play.tap();
    await page.waitForFunction(()=>document.querySelector('.gravity-player input').valueAsNumber>5);
    await play.tap();
    await frame();
    assert.notEqual(await stamp.innerText(),'20 Aug 1977');
    assert.equal(await play.innerText(),'Play');
    await workshop.locator('[data-forward]').tap();
    await frame();
    assert.equal(await chapter.inputValue(),'1');
    await workshop.locator('[data-rewind]').tap();
    await frame();
    assert.equal(await chapter.inputValue(),'0');
    await chapter.selectOption('2');
    await frame();
    assert.match(await workshop.locator('.gravity-script').innerText(),/gold ring/);
    const paused = await stamp.innerText();
    await workshop.locator('[data-lab]').tap();
    await frame();
    const flyby = workshop.locator('.gravity-test');
    assert.match(await flyby.getAttribute('aria-label'),/22.2 to 29.5 km/);
    await flyby.locator('[data-side="1"]').tap();
    await frame();
    assert.match(await flyby.getAttribute('aria-label'),/22.2 to 10.7 km/);
    assert.equal(await timeline.inputValue(),'500','Reduced motion previews closest approach');
    await play.tap();
    await frame();
    assert(Number(await timeline.inputValue())<500,'Play begins with the incoming probe');
    await seek(1000);
    assert.equal(await play.innerText(),'Replay');
    for(const [width,height] of [[320,568],[844,390],[1180,820]]){
      await page.setViewportSize({width,height});
      await frame();
      await visibleControls();
      await workshop.locator('[data-lab]').tap();
      await frame();
      assert.equal(await stamp.innerText(),paused);
      await visibleControls();
      if(width!==1180)await workshop.locator('[data-lab]').tap();
    }
    for(const [id,count,date,au] of [['4',10,'5 Nov 2018',119],['5',8,'25 Aug 2012',122],['8',7,'1 Jan 2025',61]]){
      await workshop.locator('[data-probe]').selectOption(id);
      assert.equal(await chapter.locator('option').count(),count);
      await seek(1000);
      assert.equal(await stamp.innerText(),date);
      assert.equal(await workshop.locator('.gravity-range').innerText(),au+'.0 AU from Sun');
      assert.equal(await chapter.inputValue(),String(count-1));
      assert.equal((await workshop.locator('.gravity-script').innerText()).includes('heliopause'),id!=='8');
      assert.match(await workshop.locator('.gravity-key').innerText(),/illustrated/);
    }
    await workshop.locator('[data-orbit=exit]').tap();
    await workshop.waitFor({state:'detached'});
    assert(await door.evaluate(e=>document.activeElement===e));
    await page.emulateMedia({reducedMotion:'no-preference'});
    await door.press('Enter');
    await page.waitForFunction(()=>document.querySelector('.gravity-player input')?.valueAsNumber>1);
    await page.keyboard.press('Escape');
    await workshop.waitFor({state:'detached'});
    await page.keyboard.down('ArrowLeft');
    await page.getByRole('button',{name:'Enter Flight Base'}).waitFor();
    await page.keyboard.up('ArrowLeft');
    assert.deepEqual(errors,[]);
    console.log(engine+' workshop entry, Atlas playback, chapter controls, flyby lab, three departures and return passed');
  } finally {
    await browser.close();
  }
})().catch(error=>{console.error(error);process.exitCode=1;});
