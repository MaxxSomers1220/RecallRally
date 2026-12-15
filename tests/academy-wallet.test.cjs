'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const source=fs.readFileSync('src/academy-wallet.js','utf8');
const satellite=fs.readFileSync('src/workshop-spaceflight.js','utf8').match(/const SATELLITE_REWARD=\d+;/)[0];
const storage=new Map([
  ['recall-rally.recovery.v1.Cassini–Huygens','recovered'],
  ['recall-rally.space-coin.v1.Apollo 8','earned'],
  ['recall-rally.space-coin.v1.Made up','earned']
]);
let id='ellie';
function load(blocked=false){
  const wallet=vm.runInNewContext(satellite+source+'\nRallyWallet',{
    RallyLearning:{activeProfile:()=>({id})},
    localStorage:{
      getItem:k=>{if(blocked)throw Error('Storage off');return storage.get(k)??null;},
      setItem:(k,v)=>storage.set(k,v)
    },
    document:{querySelectorAll:()=>[],createElement:()=>({remove(){},setAttribute(){}})},
    queueMicrotask:()=>{}
  });
  wallet.init();return wallet;
}
const w=load();
assert.equal(w.current.coins,8);
assert.equal(w.items.size,w.catalog.length);
assert(w.catalog.every(i=>i.price>0&&Number.isInteger(i.price)&&!!i.slot!==!!i.rooms));
assert(!w.buy('blue')&&!w.buy('missing'));
w.equip('acorn');w.place('sofa','House',40,80);
assert(!w.current.wear.hat&&!w.current.placed.sofa);
assert(w.buy('acorn'));assert(!w.buy('acorn'));
assert.equal(w.current.wear.hat,'acorn');
assert.equal(w.current.coins,2);
const second=load();
assert.equal(second.current.coins,2);
assert(!second.recover('Cassini–Huygens'));
assert(second.recover('Voyager 1'));
assert(!w.recover('Voyager 1'));
w.answer('Apollo 8');w.round(true);
assert.equal(load().current.coins,16);
assert(w.buy('sofa'));assert.equal(w.current.coins,0);
w.place('sofa','Garden',1,1);assert(!w.current.placed.sofa);
w.place('sofa','House',200,-100);
const pos=w.current.placed.sofa;
assert(pos.x<100&&pos.y>60);
assert.equal(w.position(w.items.get('moon'),'House',40,90).y,55);
id='river';assert.equal(w.init().coins,0);
assert(!w.current.placed.sofa);
w.round();assert.equal(w.current.coins,10);
id='ellie';assert.equal(w.init().coins,0);
assert.equal(w.current.placed.sofa.room,'House');
const offline=load(true);
assert(offline.session);
offline.answer();offline.round();assert(offline.buy('frost'));
assert.equal(offline.current.coins,1);
id='river';assert.equal(offline.init().coins,0);
id='ellie';assert.equal(offline.init().wear.wand,'frost');
assert.equal(load().current.coins,0);
console.log('PASS coin migration, profile isolation, spending, placement bounds, satellite replay, storage failure and reload');
