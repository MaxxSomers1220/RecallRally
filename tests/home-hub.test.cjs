'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),crypto=require('node:crypto'),vm=require('node:vm'),hash=b=>crypto.createHash('sha256').update(b).digest('hex');
const html=fs.readFileSync('index.html','utf8'),offline=fs.readFileSync('Ellery_Recall_Rally_Librarian_v4.html','utf8'),manifest=JSON.parse(fs.readFileSync('assets/home/manifest.json'));let total=0;
assert.deepEqual(manifest.assets.map(a=>a.key),["hall","quick","written","science","library","adventure","workshop-math","workshop-routes","workshop-plant","workshop-cell"]);for(const a of manifest.assets){const bytes=fs.readFileSync('assets/home/'+a.file);assert.equal(bytes.length,a.bytes);assert(bytes.length<=a.max_bytes);assert.equal(hash(bytes),a.sha256);assert.equal(hash(fs.readFileSync(a.source)),a.source_sha256);assert(html.includes(bytes.toString('base64'))&&offline.includes(bytes.toString('base64')));total+=bytes.length}assert(total<650000,'Home and field chapter paint budget <650kB');
for(const file of ['src/home-hub.js','src/home-hub.css']){const text=fs.readFileSync(file,'utf8').trim();assert(html.includes(text)&&offline.includes(text),'Shared home source: '+file)}
const js=fs.readFileSync('src/home-hub.js','utf8');new vm.Script(js);assert(!/localStorage|fetch\(|setTimeout\(|setInterval\(|requestAnimationFrame|questProgress\s*=(?!=)|duel\.[\w]+\s*=(?!=)/.test(js),'No persistence/academic/timer/frame-loop writes in hub');assert(!/user-scalable=no|maximum-scale=1/.test(html));
assert(html.includes('id="quest-home-card"'));assert(js.includes("quest.querySelector('details').classList.add"),'Keep original backup ancestry');
console.log('PASS ten bounded/provenanced local paintings in both builds, same homepage source, existing controls, no persistence/academic/animation-loop writes; zoom retained');
const css=fs.readFileSync('src/home-hub.css','utf8');
for(const hook of ['academy-diorama-sky','academy-diorama-paint','academy-diorama-lights','academy-play','academy-rigby'])assert(js.includes(hook)&&css.includes(hook),'Arrival layer/control '+hook);
assert(js.includes("rigbyPuppet(10,'academy-greeter')")&&css.includes('academy-tail-wag'));
assert(css.includes('prefers-reduced-motion:reduce'));
for(const file of ['src/academy-rescue.js','src/academy-rescue.css','src/academy-playrooms.js','src/academy-playrooms.css','src/academy-finish.css','src/academy-layout-review.css','src/academy-quick-start.css','src/academy-quick-start.js']){
 const s=fs.readFileSync(file,'utf8').trim();
 assert(html.includes(s)&&offline.includes(s),'Shared world presentation: '+file);
 if(file.endsWith('.js'))new vm.Script(s,{filename:file});
}
assert.equal(offline.split('/* ACADEMY_WORLD_START */').length,2,'Exactly one world presentation bundle');
console.log('PASS local diorama, Rigby and room presentation bundle in both builds');
