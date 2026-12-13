'use strict';
// Run after node scripts/build-hosted.cjs. No server or external network required.
const assert = require('node:assert/strict');
const path = require('node:path');
const {chromium} = require('playwright');
const dist = path.resolve(__dirname, '..', 'dist');
const assets = require(path.join(dist, 'hosted-build.json')).files;
const base = 'http://academy.test/';

// [x, y, width, height] in the original paintings, independent of the renderer's
// channel definitions. Probe open water away from the moving mist and spray.
const scenes = [
  {room:'courtyard', art:[1672,941], fall:[1355,808,26,43], pool:[838,490,37,13]},
  {room:'workshops', art:[1536,1024], fall:[787,881,45,46], pool:[777,965,59,23]},
  {room:'workshops', art:[941,1672], fall:[456,1339,37,48], pool:[466,1520,54,36]},
  {room:'courtyard', art:[941,1672], fall:[146,1399,45,51], pool:[452,1490,61,33]}
];

async function checkWater(page, scene, reduced) {
  const tag = scene.room+' '+scene.art.join('×')+(reduced?' reduced':' moving');
  await page.emulateMedia({reducedMotion:reduced?'reduce':'no-preference'});
  // Let the media change and its first redraw settle before measuring motion.
  await page.waitForTimeout(160);
  const results = await page.locator('.court-effects').evaluate(async (canvas, scene) => {
    const ctx = canvas.getContext('2d');
    const sx = canvas.width/scene.art[0], sy = canvas.height/scene.art[1];
    const probes = [scene.fall, scene.pool].map(([x,y,w,h]) => {
      const read = () => ctx.getImageData(Math.round(x*sx), Math.round(y*sy),
        Math.round(w*sx), Math.round(h*sy)).data;
      const prev = read();
      return {read, prev, changes:new Uint8Array(prev.length/4)};
    });
    for (let frame=0; frame<5; frame++) {
      await new Promise(resolve => setTimeout(resolve, 117));
      for (const probe of probes) {
        const next = probe.read(), prev = probe.prev;
        for (let i=0; i<prev.length; i+=4) {
          // Compare visible color, ignoring RGB noise in almost transparent pixels.
          const a = prev[i+3], b = next[i+3];
          if (Math.abs(a-b)>5 || Math.abs(prev[i]*a-next[i]*b)>5*255 ||
              Math.abs(prev[i+1]*a-next[i+1]*b)>5*255 ||
              Math.abs(prev[i+2]*a-next[i+2]*b)>5*255) probe.changes[i/4]++;
        }
        probe.prev = next;
      }
    }
    return probes.map(({changes}) => ({
      changed:changes.some(n=>n>0),
      sustained:changes.filter(n=>n>=2).length/changes.length
    }));
  }, scene);
  for (const [i, kind] of ['waterfall','pool'].entries()) {
    // A stray petal or sparkle crossing a static painting should not count.
    if (reduced) assert(!results[i].changed, tag+' '+kind+' still animates');
    else assert(results[i].sustained > .20, tag+' '+kind+' lacks sustained motion');
  }
  console.log('PASS', tag, 'waterfall and pool', results.map(p=>Math.round(100*p.sustained)+'%').join(' / '));
}

(async () => {
  const browser = await chromium.launch({
    executablePath:process.env.CHROMIUM_PATH || '/usr/bin/chromium',
    args:['--no-sandbox','--enable-unsafe-swiftshader']
  });
  const deadline = setTimeout(() => browser.close(), 90000);
  try {
    const page = await browser.newPage({viewport:{width:1366,height:768}, reducedMotion:'no-preference'});
    const errors = [];
    page.setDefaultTimeout(20000);
    page.on('pageerror', e => errors.push(e.message));
    await page.route('**/*', route => {
      const url = new URL(route.request().url());
      const file = url.pathname.slice(1) || 'index.html';
      if (url.origin !== new URL(base).origin || !Object.hasOwn(assets,file)) return route.abort();
      return route.fulfill({path:path.join(dist,file), contentType:assets[file].mime});
    });
    await page.goto(base);
    for (const scene of scenes) {
      const portrait = scene.art[0] < scene.art[1];
      if (portrait && page.viewportSize().width !== 390) await page.setViewportSize({width:390,height:844});
      const room = scene.room==='workshops' ? '.workshops' : ':not(.workshops)';
      if (!await page.locator('.academy-court'+room).count()) await page.locator('.court-wing').click();
      await page.locator('.academy-court'+room+':not(.crossing) .court-land[style*="opacity: 1"]').waitFor();
      await checkWater(page, scene, false);
      await checkWater(page, scene, true);
    }
    assert.deepEqual(errors, []);
  } finally {
    clearTimeout(deadline);
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
