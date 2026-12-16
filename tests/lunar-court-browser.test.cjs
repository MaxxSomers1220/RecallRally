// Run with Playwright after building both the hosted and standalone games.
const engine = process.env.HOME_HUB_ENGINE || 'chromium';
const browserType = require('playwright')[engine];
const assert = require('node:assert/strict');
const path = require('node:path');
const dist = path.resolve(__dirname, '../dist');
const assets = require(path.join(dist, 'hosted-build.json')).files;

(async () => {
  const browser = await browserType.launch(engine==='chromium' ? {executablePath:process.env.CHROMIUM_PATH, args:['--disable-webgl']} : {});
  try {
    const page = await browser.newPage({viewport:{width:1180,height:820},hasTouch:true});
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    page.setDefaultTimeout(18000);
    await page.route('**/*', route => {
      const file = new URL(route.request().url()).pathname.slice(1) || 'index.html';
      if(file==='standalone')return route.fulfill({path:path.resolve(dist,'../Ellery_Recall_Rally_Librarian_v4.html'),contentType:'text/html'});
      return Object.hasOwn(assets,file)
        ? route.fulfill({path:path.join(dist,file),contentType:assets[file].mime})
        : route.abort();
    });
    const tap = selector => page.locator(selector).tap();
    const court = page.locator('.luna[data-court] .lunar-court');
    const stars = n => page.waitForFunction(count => document.querySelectorAll('.luna-counter .charged').length===count,n);
    const focused = selector => page.waitForFunction(s => document.activeElement === document.querySelector(s),selector);
    const home = async () => {
      await page.waitForSelector('.luna',{state:'detached'});
      await focused('.court-rocket');
    };
    const sizes = [[1180,820],[820,1180],[1024,768],[1366,768],[390,844],[320,568],[844,390],[568,320]];
    const layout = async selector => {
      for(const [width,height] of sizes){
        await page.setViewportSize({width,height});
        await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done))));
        const issues = await page.locator(selector).evaluateAll(buttons => buttons.filter(el=>{
          const {left,top,width,height,right,bottom}=el.getBoundingClientRect();
          return width<44 || height<44 || left<0 || top<0 || right>innerWidth || bottom>innerHeight ||
            !el.contains(document.elementFromPoint(left+width/2,top+height/2));
        }).map(el=>el.className));
        assert.deepEqual(issues,[],width+' × '+height+' controls');
      }
    };
    await page.goto('http://test.local/');
    await tap('.court-rocket');
    await tap('.luna-skip');
    await court.waitFor();
    assert.equal(await court.locator('button:visible').count(),6);
    // The painted hangar itself is a destination, even above the sign.
    await page.touchscreen.tap(174,315);
    await page.waitForSelector('.luna[data-hangar] .luna-briefing');
    await page.keyboard.press('Escape');
    await focused('.lunar-flight');
    await tap('.lunar-gravity');
    await tap('.atlas.gravity [data-orbit=exit]');
    await focused('.lunar-gravity');
    await tap('.lunar-flight');
    await tap('.luna-briefing [data-board]');
    await tap('.sun-deck[open] [data-return]');
    await focused('.lunar-flight');
    // A route can be changed partway. Only the station reached should light.
    await tap('.lunar-power');
    await tap('.lunar-habitat');
    await stars(1);
    await page.waitForSelector('.lunar-habitat.online');
    await tap('.luna-switch');
    await tap('.luna-counter');
    await tap('[data-station="0"]');
    await stars(2);
    await tap('.luna-switch');
    await court.waitFor();
    assert.equal(await court.locator('.online').count(),2);
    await page.keyboard.down('ArrowUp');
    await stars(3);
    await page.keyboard.up('ArrowUp');
    assert.match(await court.locator('output').innerText(),/Moon Base online/);
    await tap('.lunar-comms');
    await stars(3);
    await tap('.luna-switch');
    await tap('.luna-switch');
    await page.keyboard.down('ArrowDown');
    await page.waitForSelector('.luna[data-returning]');
    await page.keyboard.up('ArrowDown');
    await home();

    await page.emulateMedia({reducedMotion:'reduce'});
    await page.goto('http://test.local/standalone');
    await tap('.court-rocket');
    await court.waitFor();
    await stars(0);
    await layout('.lunar-site, .luna-switch, .luna-counter');
    await tap('.luna-switch');
    await layout('.luna-switch, .luna-counter, .luna-guides button');
    await tap('.luna-switch');
    await page.setViewportSize({width:820,height:1180});
    await tap('.luna-counter');
    await tap('[data-station="1"]');
    await stars(1);
    await focused('.lunar-comms');
    await page.touchscreen.tap(684,846);
    await stars(2);
    await page.setViewportSize({width:1180,height:820});
    await tap('.lunar-habitat');
    await stars(3);
    await tap('.luna-counter');
    assert.equal(await page.locator('.luna-missions').getByText('Restored. Visit again.').count(),3);
    await tap('.lunar-home');
    await home();
    assert.deepEqual(errors,[]);
    console.log(engine+' lunar courtyard passed both builds, phone and tablet layouts, travel, repairs, Moonwalk, cockpit and workshop return');
  }finally{await browser.close();}
})();
