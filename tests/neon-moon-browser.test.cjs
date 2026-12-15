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
    const page = await browser.newPage({viewport:{width:1366,height:768},hasTouch:true});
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
    const rocket = page.getByRole('button',{name:'Launch Suncrest to Neon Moon'});
    const landed = '.luna[data-landed]';
    const energized = count => page.waitForFunction(n =>
      document.querySelectorAll('.luna-counter .charged').length === n, count);
    await rocket.click();
    await page.waitForSelector('.luna-skip');
    await page.waitForSelector(landed);
    await page.keyboard.down('ArrowRight');
    await page.keyboard.press('Space');
    await energized(1);
    await page.keyboard.up('ArrowRight');
    await page.keyboard.press('Escape');
    await page.waitForSelector('.luna',{state:'detached'});
    await rocket.tap();
    await page.click('.luna-skip');
    await page.waitForSelector(landed);
    await page.click('.luna-exit');
    await page.waitForSelector('.luna',{state:'detached'});

    await page.setViewportSize({width:390,height:844});
    await page.emulateMedia({reducedMotion:'reduce'});
    await rocket.tap();
    await page.waitForSelector(landed);
    assert.equal(await page.isVisible('.luna-skip'),false);
    await energized(0);
    // Tap the first star, then the guide for the next star beyond the edge.
    for(const [i,left] of [288,348].entries()){
      await page.touchscreen.tap(left,501);
      await energized(i+1);
      await page.waitForTimeout(400);
    }
    // The mission list also lets a touch player travel to a named station.
    await page.setViewportSize({width:820,height:1180});
    const missions = page.getByRole('button',{name:'Missions',exact:true});
    const missionList = page.getByRole('region',{name:'Moon Base missions'});
    await missions.tap();
    assert.equal(await missions.getAttribute('aria-expanded'),'true');
    assert.match(await missionList.getByRole('button',{name:/Power Relay/}).textContent(),/Restored/);
    await page.keyboard.press('Escape');
    assert.equal(await missions.getAttribute('aria-expanded'),'false');
    await page.keyboard.press('Space');
    await missionList.getByRole('button',{name:/Habitat Hub/}).tap();
    await energized(3);
    assert.match(await page.locator('.luna-dock output').textContent(),/Crew quarters online.*Base online.*Flight Base/);
    await page.keyboard.down('ArrowRight');
    await page.getByRole('button',{name:'Enter Flight Base'}).waitFor();
    await page.keyboard.up('ArrowRight');
    assert.equal(await page.locator('.sun-deck[open]').count(),0,'Walking to the door does not launch a flight');
    await missions.tap();
    assert.equal(await missionList.getByText('Restored. Visit again.').count(),3);
    await missionList.getByRole('button',{name:/Power Relay/}).tap();
    assert.match(await page.locator('.luna-dock output').textContent(),/Revisiting Power Relay/);
    await energized(3);
    await page.setViewportSize({width:320,height:568});
    const flightsBox = await page.locator('.luna-flight-guide').boundingBox();
    const missionsBox = await missions.boundingBox();
    assert.ok(flightsBox.x+flightsBox.width<=missionsBox.x,'Flight Base and Missions fit side by side');
    await page.locator('.luna-exit').tap();
    await page.waitForSelector('.luna',{state:'detached'});
    await rocket.waitFor();
    assert.deepEqual(errors,[]);
    console.log(engine+' Neon Moon launch, keyboard, skip, reduced motion, touch missions, mission list and return passed');
  }finally{await browser.close();}
})();
