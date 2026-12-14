// Run after build-hosted.cjs with Playwright Chromium installed.
const {chromium} = require('playwright');
const assert = require('node:assert/strict');
const path = require('node:path');
const dist = path.resolve(__dirname, '../dist');
const assets = require(path.join(dist, 'hosted-build.json')).files;

(async () => {
  const browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH, args:['--disable-webgl']});
  try {
    const page = await browser.newPage({viewport:{width:1366,height:830},hasTouch:true});
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    page.setDefaultTimeout(8000);
    await page.route('**/*', route => {
      const file = new URL(route.request().url()).pathname.slice(1) || 'index.html';
      return Object.hasOwn(assets,file)
        ? route.fulfill({path:path.join(dist,file),contentType:assets[file].mime})
        : route.abort();
    });
    await page.goto('http://test.local/');
    await page.locator('[data-workshop="routes"]').first().evaluate(e => e.click());
    const globe = page.locator('.sea-globe');
    const turn = key => page.click('[data-sea-turn="'+key+'"]');
    const zoom = expected => page.waitForFunction(n =>
      Math.abs(Number(document.querySelector('.sea-globe').dataset.seaZoom)-n)<.01, expected);
    const camera = () => globe.getAttribute('data-sea-camera');
    await zoom(1);
    const home = await camera();
    await turn('in');
    await zoom(1.5);
    await turn('out');
    await zoom(1);
    for(let i=0;i<9;i++) await globe.press('=');
    await zoom(5);
    assert(await page.locator('[data-sea-turn="in"]').isDisabled());
    await globe.press('-');
    await zoom(4.5);
    await globe.press('0');
    await zoom(1);
    await globe.hover();
    await page.mouse.wheel(0,-150);
    await page.waitForFunction(() => Number(document.querySelector('.sea-globe').dataset.seaZoom)>1);
    await page.mouse.down();
    await page.mouse.move(420,400,{steps:5});
    await page.mouse.up();
    await page.waitForFunction(c => document.querySelector('.sea-globe').dataset.seaCamera!==c,home);
    await turn('reset');
    await zoom(1);
    assert.equal(await camera(),home);

    await page.setViewportSize({width:390,height:844});
    await globe.scrollIntoViewIfNeeded();
    const box = await globe.boundingBox();
    const x = box.x+box.width/2, y = box.y+box.height*213/445;
    const client = await page.context().newCDPSession(page);
    const touch = (type,d) => client.send('Input.dispatchTouchEvent',{type,touchPoints:
      d ? [{x:x-d,y,id:1},{x:x+d,y,id:2}] : []});
    await touch('touchStart',22);
    await touch('touchMove',42);
    await touch('touchMove',55);
    await touch('touchEnd');
    await zoom(2.5);
    assert.equal(await camera(),home);
    assert.equal(await globe.getAttribute('data-sea-visible'),'all');
    await page.locator('.sea-key').first().tap();
    await page.locator('.sea-globe[data-sea-visible="0"]').waitFor();
    await zoom(2.5);
    assert.equal(await globe.getAttribute('data-sea-visible'),'0');
    await page.click('[data-sea-view="flat"]');
    assert(await globe.isHidden());
    await page.click('[data-sea-view="globe"]');
    await zoom(2.5);
    for(let i=0;i<5;i++) await globe.press('=');
    await zoom(5);
    // Pan far enough that the next stop (Vinland) would be off screen.
    for(let i=0;i<8;i++) await turn('right');
    await page.locator('.sail').click();
    await zoom(5);
    assert.equal(await camera(),'-55.50,51.60');
    assert.match(await page.locator('.journal').innerText(),/stop 2 of 3/i);
    assert(await page.evaluate(() => document.documentElement.scrollWidth<=innerWidth));
    await page.click('[data-sea-all]');
    await zoom(1);
    assert.equal(await camera(),home);
    for(let i=0;i<8;i++){
      await page.selectOption('.atlas-label select',String(i));
      await page.click('[data-mariner=play]');
      await page.waitForFunction(()=>Number(document.querySelector('.helm input').value)>0);
      await page.click('[data-mariner=play]');
      await page.locator('.helm input').press('End');
      await page.waitForFunction(()=>document.querySelector('.helm input').value==='1000');
      assert.match(await page.locator('.sail').innerText(),/Return to first stop/);
      await page.click('[data-mariner=inspect]');
      assert(await page.locator('.ship-name').isVisible());
      await globe.press('ArrowRight');
      await page.waitForFunction(()=>Number(document.querySelector('.sea-globe').dataset.hullYaw)>0);
      await page.click('[data-mariner=inspect]');
      assert(await page.locator('.ship-name').isHidden());
    }
    assert.deepEqual(errors,[]);
    console.log('Eight sea routes, timelines, ship rotation and globe controls passed');
  } finally {
    await browser.close();
  }
})();
