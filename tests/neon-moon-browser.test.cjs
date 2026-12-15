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
    // Tap the first star, then the guide for each star beyond the edge.
    for(const [i,left] of [288,348,348].entries()){
      await page.touchscreen.tap(left,501);
      await energized(i+1);
      await page.waitForTimeout(400);
    }
    assert.match(await page.locator('.luna-dock output').textContent(),/Base online/);
    await page.locator('.luna-exit').tap();
    await page.waitForSelector('.luna',{state:'detached'});
    await rocket.waitFor();
    assert.deepEqual(errors,[]);
    console.log(engine+' Neon Moon launch, keyboard, skip, reduced motion, touch mission and return passed');
  }finally{await browser.close();}
})();
