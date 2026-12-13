'use strict';
// Build the real Amplify command list, then play its emitted HTML and sibling modules.
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),cp=require('node:child_process'),assert=require('node:assert/strict');const root=path.join(__dirname,'..'),stage=fs.mkdtempSync(path.join(os.tmpdir(),'home-hub-package-')),report=path.resolve(process.env.HOME_HUB_REPORT||'docs/reviews/home-hub');
try{
 for(const name of ['index.html','Ellery_Recall_Rally_Librarian_v4.html','src','scripts','tests','assets','librarian','data'])fs.cpSync(path.join(root,name),path.join(stage,name),{recursive:true});
 const block=fs.readFileSync(path.join(root,'amplify.yml'),'utf8').match(/commands:\r?\n([\s\S]*?)^\s{2}artifacts:/m)?.[1];assert(block);for(const line of block.split(/\r?\n/).filter(s=>s.trim())){assert(/^\s+- \S/.test(line));const cmd=line.trim().slice(2),r=cp.spawnSync('bash',['-euo','pipefail','-c',cmd],{cwd:stage,encoding:'utf8'});assert.equal(r.status,0,cmd+'\n'+r.stdout+r.stderr);console.log('PASS actual Amplify command:',cmd)}
 const feedback=cp.spawnSync(process.execPath,[path.join(root,'tests/home-hub-feedback-browser.test.cjs')],{cwd:root,stdio:'inherit',env:{...process.env,HOME_HUB_HTML:path.join(stage,'dist/index.html'),HOME_HUB_REPORT:path.join(report,'amplify'),HOME_HUB_FEEDBACK_VIEWS:'laptop,small-phone,tablet-portrait'}});assert.equal(feedback.status,0,'Actual Amplify card contrast and native pointer feedback');
 const html=fs.readFileSync(path.join(stage,'dist/index.html'),'utf8'),manifest=JSON.parse(fs.readFileSync(path.join(stage,'dist/hosted-build.json'))),game=fs.readFileSync(path.join(stage,'dist',manifest.routes.game),'utf8');assert(game.includes('HOME_HUB_START')&&!html.includes(';base64,'));const state=path.join(report,'completed-state.json');const r=cp.spawnSync(process.execPath,[path.join(root,'tests/home-hub-browser.test.cjs')],{cwd:root,stdio:'inherit',env:{...process.env,HOME_HUB_HTML:path.join(stage,'dist/index.html'),HOME_HUB_REPORT:path.join(report,'amplify'),HOME_HUB_VIEWS:'small-phone,tablet-portrait',...(fs.existsSync(state)?{HOME_HUB_COMPLETED_STATE:state}:{})}});assert.equal(r.status,0,'Actual Amplify homepage plays every destination and retains state');console.log('PASS actual Amplify output: two layouts, live modes, hero/progress, offline and storage failures');
 // The legacy browser journeys exercise the optional classic menu. Also play
 // the default courtyard using the actual hosted artifact and offline file.
 cp.execFileSync(process.execPath,[path.join(stage,'tests/academy-courtyard-browser.test.cjs')],{
  cwd:stage,stdio:'inherit',env:{...process.env,HOME_HUB_REPORT:path.join(report,'academy')}
 });
}finally{fs.rmSync(stage,{recursive:true,force:true})}
