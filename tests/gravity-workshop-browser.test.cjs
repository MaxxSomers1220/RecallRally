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
    const timeline = workshop.locator('.gravity-player input');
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
    const button = key=>workshop.locator('[data-gp="'+key+'"]');
    const press = key=>button(key).tap();
    const setDistance = n=>workshop.locator('#gp-dial').fill(String(n));
    const flight = workshop.locator('.gp-flight');
    const objective = workshop.locator('.gp-objective');
    const pilotTitle = workshop.locator('.gp-dialog h3');
    const money=async(coins,rounds=0)=>{
      assert.deepEqual(await page.evaluate(()=>[RallyWallet.current.coins,RallyWallet.current.rounds]),[coins,rounds]);
      assert.equal(await workshop.locator('[data-coin-total]').textContent(),String(coins));
    };
    await pilotTitle.waitFor();await money(0);
    assert.match(await workshop.locator('.gp-dialog').innerText(),/Professor Fizzwick[\s\S]*new pilot/);
    await press('next');
    assert.match(await pilotTitle.innerText(),/speed up/);
    await press('next');
    assert.match(await pilotTitle.innerText(),/slow down/);
    await press('prev');await press('next');await press('next');
    await flight.waitFor();
    await money(3);
    await press('quiz');
    for(const [width,height] of [[1180,820],[390,844],[844,390],[320,568],[568,320],[820,1180]]){
      await page.setViewportSize({width,height});await frame();await visibleControls();
    }
    const choice=text=>workshop.locator('.gp-answers').getByRole('button',{name:text});
    await choice('Air resistance').tap();await money(3);
    assert(await button('next').isDisabled());
    await choice('Gravity').tap();
    await choice('Gravity').evaluate(b=>b.click());await money(4);
    await press('game');await press('quiz');
    assert(await choice('Gravity').isDisabled());
    await press('next');await choice('Behind').tap();await money(5);
    await press('next');await choice('We slow down').press('Enter');
    assert.match(await workshop.locator('.gp-dialog').innerText(),/Quiz complete.*13 coins/);
    await money(16,1);
    await press('next');
    await flight.waitFor();
    for(const [width,height] of [[1180,820],[390,844],[844,390],[320,568],[568,320],[820,1180]]){
      await page.setViewportSize({width,height});await frame();await visibleControls();
      assert(await workshop.locator('.gp-view').evaluate(el=>el.clientHeight>=125),'Flight chart stays playable at '+width);
    }
    await press('launch');
    assert.match(await objective.innerText(),/Missed[\s\S]*closer/);
    await press('launch');
    await frame();
    const drag=await page.evaluate(()=>{
      const view=document.querySelector('.gp-view').getBoundingClientRect();
      const u=Math.min((view.width-40)/23.5,(view.height-Math.min(59,view.height*.18))/19.5);
      const start=d=>pilotCourse(pilotWorlds[0],-1,d).at(0);
      return {x:view.left+view.width/2+start(8).x*u,
        y:view.top+view.height/2+u*(.27-start(8).y),target:view.left+view.width/2+start(4).x*u};
    });
    await page.mouse.move(drag.x,drag.y);await page.mouse.down();
    await page.mouse.move(drag.target,drag.y,{steps:5});await page.mouse.up();
    assert.equal(await workshop.locator('#gp-dial').inputValue(),'4');
    await press('near');
    assert.equal(await workshop.locator('#gp-dial').inputValue(),'3');
    await press('launch');
    assert.match(await objective.innerText(),/Gate cleared/);
    await money(19,1);await press('again');await money(19,1);
    assert.match(await workshop.locator('.gp-eyebrow').innerText(),/1 \/ 3/);
    await press('launch');
    assert.match(await objective.innerText(),/Saturn/);
    await press('launch');
    assert.match(await objective.innerText(),/Pass ahead/);
    await press('ahead');await setDistance(2);await press('launch');
    assert.match(await objective.innerText(),/Gate cleared[\s\S]*slower/);
    await press('launch');await press('behind');await setDistance(3);await press('launch');
    assert.match(await objective.innerText(),/All three gates cleared/);
    await money(35,2);
    await press('again');await money(35,2);
    await press('intro');await press('tour');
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
    await money(38,2);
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
    let balance=38;
    for(const [id,count,date,au] of [['4',10,'5 Nov 2018',119],['5',8,'25 Aug 2012',122],['8',7,'1 Jan 2025',61]]){
      await workshop.locator('[data-probe]').selectOption(id);
      assert.equal(await chapter.locator('option').count(),count);
      await seek(1000);
      assert.equal(await stamp.innerText(),date);
      assert.equal(await workshop.locator('.gravity-range').innerText(),au+'.0 AU from Sun');
      assert.equal(await chapter.inputValue(),String(count-1));
      assert.equal((await workshop.locator('.gravity-script').innerText()).includes('heliopause'),id!=='8');
      assert.match(await workshop.locator('.gravity-key').innerText(),/illustrated/);
      await money(balance,2);
      // Each illustrated chapter is reachable by touch with animation off.
      for(let i=0;i<count;i++){
        await chapter.selectOption(String(i));await frame();
      }
      balance+=3;await money(balance,2);
      await seek(0);await seek(1000);await money(balance,2);
    }
    await workshop.locator('[data-orbit=exit]').tap();
    await workshop.waitFor({state:'detached'});
    assert(await door.evaluate(e=>document.activeElement===e));
    await page.emulateMedia({reducedMotion:'no-preference'});
    await door.press('Enter');
    await button('game').press('Enter');
    await button('launch').press('Enter');
    await workshop.locator('.gp-flight.in-flight').waitFor();
    assert(await button('ahead').isDisabled());
    await page.waitForFunction(()=>document.querySelector('.gp-objective h3').textContent.includes('Missed'));
    await money(47,2); // Skipping the briefing and missing the gate pay nothing.
    await press('tour');
    await page.waitForFunction(()=>document.querySelector('.gravity-player input')?.valueAsNumber>1);
    await page.keyboard.press('Escape');
    await workshop.waitFor({state:'detached'});
    await page.keyboard.down('ArrowLeft');
    await page.getByRole('button',{name:'Enter Flight Base'}).waitFor();
    await page.keyboard.up('ArrowLeft');
    await page.reload();await page.waitForSelector('.court-rocket');
    assert.equal(await page.evaluate(()=>RallyWallet.current.coins),47);
    assert.deepEqual(errors,[]);
    console.log(engine+' briefing, three Kestrel flights, Atlas playback, chapter controls, flyby lab, three departures and return passed');
  } finally {
    await browser.close();
  }
})().catch(error=>{console.error(error);process.exitCode=1;});
