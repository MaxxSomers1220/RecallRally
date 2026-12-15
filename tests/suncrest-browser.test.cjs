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
      await tap('.luna-flight-guide');
      await door.waitFor();
      assert.equal(await page.locator('.sun-deck[open]').count(),0,'Reaching the door leaves entry up to the player');
      await door.tap();
      await page.waitForSelector('.sun-deck[open]');
    };
    await board();
    const answers=['Radio beeps','Yuri Gagarin','Earth','Sea of Tranquility','Neptune','Io','Jupiter','Titan','Pluto'];
    const steps=[4,3,4,5,5,4,4,5,4];
    for(const [i,answer] of answers.entries()){
      await page.locator('.sun-deck select').selectOption(String(i));
      for(let n=1;n<steps[i];n++){
        await page.locator('[data-next]').evaluate(b=>b.click());
        assert((await page.locator('.sun-deck footer b').textContent()).startsWith((n+1)+' / '+steps[i]));
      }
      await tap('[data-check]');
      if(!i){
        await tap('.sun-deck section div button:text("Engine noise")');
        assert.match(await page.locator('.sun-deck aside').textContent(),/ 0 Space Coins/);
      }
      await tap('.sun-deck section div button:text("'+answer+'")');
      assert.match(await page.locator('.sun-deck output').textContent(),/Correct/);
      await tap('.sun-deck section>button');
      assert((await page.locator('.sun-deck aside').textContent()).includes(' '+(i+1)*5+' Space Coins'));
    }
    await page.setViewportSize({width:390,height:844});
    await tap('[data-chart]');
    assert.equal(await page.locator('.flight-slot select').inputValue(),'8');
    await tap('[data-suncrest]');
    await tap('[data-return]');
    await door.waitFor();
    assert.ok(await door.evaluate(button=>button===document.activeElement),'Returning restores focus at the Flight Base door');
    await door.press('Enter');
    await page.waitForSelector('.sun-deck[open]');
    await page.reload();
    await board();
    await tap('[data-check]');
    await tap('.sun-deck section div button:text("Neptune")');
    assert.match(await page.locator('.sun-deck output').textContent(),/already earned/);
    assert.match(await page.locator('.sun-deck aside').textContent(),/45 Space Coins/);
    assert.deepEqual(errors,[]);
    console.log(engine+' passed Flight Base entry and return, 9 cockpit flights, 38 stops, coin awards, retry, atlas and reload');
  }finally{await browser.close();}
})();
