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
    await page.click('[data-atlas-switch="space"]');
    const scene = page.locator('.apollo-scene');
    const flat = page.locator('.space-chart');
    const picker = page.locator('.flight-slot select');
    const pose = () => scene.getAttribute('data-apollo-yaw');
    const capture = async name => {
      if(process.env.SPACE_SHOTS) await scene.screenshot({path:path.join(process.env.SPACE_SHOTS,name+'.png')});
    };
    assert.equal(await picker.locator('option').count(),10);
    const map=page.locator('.solar-map');
    assert(await map.isVisible());
    const box=await map.boundingBox();
    assert.equal(box.width,1366);
    assert.equal(box.height,830);
    const trails=page.locator('[data-path]');
    const timeline=page.locator('.trip-meter input');
    assert.equal(await trails.locator('option').count(),10);
    assert.equal(await trails.inputValue(),'4');
    await page.click('[data-orbit="spacing"]');
    assert.equal(await page.getAttribute('[data-orbit="spacing"]','aria-pressed'),'true');
    await page.click('[data-orbit="spacing"]');
    await timeline.press('Home');
    await page.waitForFunction(()=>document.querySelector('.trip-meter input').value==='0');
    await page.click('[data-orbit="ride"]');
    await page.waitForFunction(()=>Number(document.querySelector('.trip-meter input').value)>10);
    await page.click('[data-orbit="ride"]');
    await page.click('.sky-scale-info');
    assert.match(await page.locator('.distance-notes').innerText(),/7.13 billion km/);
    await page.click('.distance-notes button');
    // Check the exhibit actually renders a different projection after rotation.
    const pixels=()=>map.evaluate(canvas=>canvas.toDataURL('image/jpeg',.35));
    for(let i=0;i<9;i++){
      await trails.selectOption(String(i));
      const name=await trails.locator('option:checked').textContent();
      assert.equal(await timeline.inputValue(),'1000');
      await page.click('[data-orbit="inspect"]');
      assert.equal(await page.locator('.craft-card h3').textContent(),name);
      const initial=await pixels();
      await map.press('ArrowUp');
      await page.waitForFunction(()=>Number(document.querySelector('.solar-map').dataset.tilt)>0);
      assert(initial!==await pixels(),name+' rotates');
      await page.click('[data-orbit="back"]');
      assert.equal(await trails.inputValue(),String(i));
    }
    await trails.selectOption('4');
    const before=await pixels();
    await map.press('d');
    await page.waitForTimeout(350);
    assert(before!==await pixels(),'Pilot moves with keyboard');
    await page.mouse.click(box.width/2,box.height/2);
    assert.equal(await page.locator('.world-info h3').textContent(),'Sun');
    await page.click('[data-orbit="home"].sky-brand');
    await page.click('[data-orbit="play"]');
    assert.equal(await page.getAttribute('[data-orbit="play"]','aria-pressed'),'true');
    await page.click('[data-orbit="play"]');
    await map.press('ArrowRight');
    await page.waitForFunction(()=>Number(document.querySelector('.solar-map').dataset.rotation)>0);
    await page.click('[data-orbit="in"]');
    await page.waitForFunction(()=>Number(document.querySelector('.solar-map').dataset.zoom)>1);
    for(let i=1;i<=8;i++){
      await page.selectOption('.planet-picker',String(i));
      assert.equal(await page.locator('.world-info h3').textContent(),await page.locator('.planet-picker option:checked').textContent());
    }
    await page.selectOption('.planet-picker','6');
    await page.click('[data-flight="7"]');
    assert.match(await page.locator('.journal').textContent(),/Cassini/);
    for(const [index,count] of [4,3,4,5,5,4,4,5,4].entries()){
      await picker.selectOption(String(index));
      assert(await scene.isVisible() && await flat.isHidden());
      assert.equal(await page.getAttribute('[data-apollo-view="3d"]','aria-pressed'),'true');
      assert.equal(await page.locator('button[data-stop]').count(),count);
      const views = new Set();
      for(let j=0;j<count;j++){
        if(j) await page.click('.sail');
        assert.equal(await scene.getAttribute('data-apollo-milestone'),String(j));
        views.add(await scene.evaluate(canvas => canvas.toDataURL('image/jpeg',.3)));
        await capture('flight'+index+j);
      }
      assert.equal(views.size,count);
      const initial = await pose();
      await scene.press('ArrowRight');
      await page.waitForFunction(old => document.querySelector('.apollo-scene').dataset.apolloYaw!==old,initial);
      await page.click('[data-apollo-turn="reset"]');
      assert.equal(await pose(),initial);
      await page.click('[data-apollo-view="flat"]');
      assert(await flat.isVisible() && await scene.isHidden());
      if(index===2){
        await page.click('button[data-stop="2"]');
        await page.click('[data-apollo-view="3d"]');
        assert(await scene.isVisible());
        await page.click('[data-apollo-view="flat"]');
      }
    }
    for(const [width,height] of [[1366,768],[1024,768],[820,1180],[390,844]]){
      await page.setViewportSize({width,height});
      await picker.selectOption('0');
      await picker.selectOption('4');
      assert(await scene.isVisible());
      await page.locator('[data-orbit="in"]').tap();
      await page.locator('[data-apollo-turn="reset"]').tap();
      assert(await page.locator('.atlas').evaluate(e => e.scrollWidth<=e.clientWidth+1));
      if(process.env.SPACE_SHOTS) await page.screenshot({path:path.join(process.env.SPACE_SHOTS,'deck'+width+'.png')});
    }
    await page.click('.sky-brand');
    await page.waitForSelector('.solar-map');
    if(browser.browserType().name()==='chromium'){
      const session=await page.context().newCDPSession(page);
      await trails.selectOption('4');
      await page.locator('[data-orbit="inspect"]').tap();
      const finger=(type,y)=>session.send('Input.dispatchTouchEvent',{type,touchPoints:y?[{x:185,y,id:1}]:[]});
      await finger('touchStart',640);
      await finger('touchMove',350);
      await page.waitForFunction(()=>Number(document.querySelector('.solar-map').dataset.tilt)>Math.PI);
      await finger('touchMove',235);
      await finger('touchEnd');
      await page.waitForFunction(()=>Number(document.querySelector('.solar-map').dataset.tilt)<2);
      await page.locator('[data-orbit="back"]').tap();
      const touch=(type,d)=>session.send('Input.dispatchTouchEvent',{type,touchPoints:d?
        [{x:195-d,y:420,id:1},{x:195+d,y:420,id:2}]:[]});
      await touch('touchStart',22);
      await touch('touchMove',43);
      await touch('touchMove',63);
      await touch('touchEnd');
      await page.waitForFunction(()=>Number(document.querySelector('.solar-map').dataset.zoom)>2);
      assert.equal(await page.locator('.world-info').count(),0);
    }
    await page.setViewportSize({width:844,height:390});
    await page.selectOption('.planet-picker','6');
    await page.locator('[data-flight="7"]').tap();
    await page.click('[data-orbit="log"]');
    assert(await page.locator('.flight-log').isVisible());
    await page.click('[data-orbit="trace"]');
    assert.equal(await trails.inputValue(),'7');
    await page.click('[data-atlas-switch="sea"]');
    assert(await page.locator('.sea-globe').isVisible());
    assert.deepEqual(errors,[]);
    console.log('Nine routes and rotating spacecraft, pilot, timeline, 38 milestones, flat diagrams and responsive controls passed');
  } finally {
    await browser.close();
  }
})();
