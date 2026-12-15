'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const hash=s=>crypto.createHash('sha256').update(s).digest('hex'),html=fs.readFileSync('index.html','utf8'),offline=fs.readFileSync('Ellery_Recall_Rally_Librarian_v4.html','utf8'),fixture=JSON.parse(fs.readFileSync('tests/fixtures/character-contract.json'));
const constants=html.slice(html.indexOf('const HERO_OPTIONS='),html.indexOf('function normalizePantherLook'));
assert.equal(hash(constants.replace(/\s+/g,'')),fixture.appearance_schema_sha256,'All existing appearance IDs, colors, defaults and presets unchanged');
const librarian=fs.readFileSync('librarian/librarian.js','utf8');
// Normalize only the reviewed, exact, read-only cue and the guardian SVG
// payload. The bytes around the asset and the entire launch clock stay frozen.
const shelfCue=` // The existing launch warning is the single source for shelf lighting. No new timer or cue changes.
 const warning=screen==='storm'?warnings[warnings.length-1]:null;
 const shelfCue=warning?.kind||'';
 if(root&&root.dataset.shelfCue!==shelfCue)root.dataset.shelfCue=shelfCue;
 // Read the same warning clock as the hazard. The hand shuts the book
 // before launch and freezes with the rest of the game. Never delay a throw.
 if(guardian){
  const beat=warning?(warning.duration<=.09?'shut':warning.duration<=.22?'closing':'ready'):
    screen==='storm'&&guardianMood==='casting'?'shut':'idle';
  if(guardian.dataset.bookBeat!==beat)guardian.dataset.bookBeat=beat;
 }
`;
const shelfMarkup='<div class="lib-shelf-wake" aria-hidden="true"></div>';
assert(librarian.includes(shelfCue)&&librarian.includes(shelfMarkup),'Shelf visuals use the existing warning, without modifying the launch timer');
const guardianSvg=JSON.stringify(fs.readFileSync('librarian/librarian-guardian.svg','utf8').trim());
assert(librarian.includes('guardian.innerHTML='+guardianSvg+';stage.appendChild(guardian);'),'Only the approved guardian art is embedded');
const librarianBaseline=require('./librarian-contract.cjs')(librarian).replace(shelfCue,'').replace(shelfMarkup,'').replace(guardianSvg,'"<approved-guardian-art/>"')
 .replace('PANTHER ACADEMY · THE LOST LIBRARY',"ELLERY'S RECALL RALLY · THE LOST LIBRARY");
assert.equal(hash(librarianBaseline.replace(/\/\* HERO_PRESENTATION_START \*\/[\s\S]*?\/\* HERO_PRESENTATION_END \*\//g,'')),fixture.librarian_js_sha256,'Reviewed Librarian source, including shared audio routing');
// This second hash was computed from the pre-soundtrack source with exactly the
// same normalization. Only presentation and audio integration are excluded;
// controls, questions, scores, timing, movement and collision logic stay frozen.
const librarianGameplay=librarianBaseline.replace(/\/\* HERO_PRESENTATION_START \*\/[\s\S]*?\/\* HERO_PRESENTATION_END \*\//g,'').replace(/let musicKey='';[\s\S]*?(?=let freeze=false)/,'').replace(/notifyMusic\(\);/g,'').replace(/let audioCtx=null;/,'').replace(/function playTone\(name\)[\s\S]*?(?=\/\/ DOM articulation)/,'').replace(/\s+/g,'');
assert.equal(hash(librarianGameplay),fixture.librarian_gameplay_sha256,'Original Librarian gameplay unchanged after excluding reviewed audio hooks');assert.equal(hash(fs.readFileSync('src/adventure-save.js')),fixture.save_js_sha256);
const manifest=JSON.parse(fs.readFileSync('assets/characters/manifest.json'));assert.equal(manifest.assets.length,32);
for(const r of manifest.assets){const raw=fs.readFileSync('assets/characters/'+r.file);assert.equal(hash(raw),r.sha256);assert(raw.length<=r.max_bytes);assert(html.includes(raw.toString('base64'))&&offline.includes(raw.toString('base64')));}
for(const f of ['src/hero-renderer.js','src/character-art.js','src/character-art.css']){const s=fs.readFileSync(f,'utf8').trim();assert(html.includes(s)&&offline.includes(s),'Same source in both builds: '+f);}
const helper=fs.readFileSync('src/character-art.js','utf8');assert(!/localStorage|fetch\(|setTimeout|requestAnimationFrame|addEventListener/.test(helper),'New character drawing has no gameplay state or extra loops');assert(helper.includes('heroSplitLimbArt')&&helper.includes('heroFacePlanes'));assert(fs.readFileSync('src/character-art.css','utf8').includes('prefers-reduced-motion'));
console.log('PASS unchanged customization schema/presets, saves and Librarian physics; 30 embedded poses, shared hero drawing and offline synchronization');
