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

// A pinned wish reserves no funds. The checkout price and profile remain current.
id='sprout-test';
const player=load();
player.round();player.answer();player.answer();
assert.equal(player.current.coins,12);
assert(player.wish('pixel'));assert(player.wish('sprout'));
assert(!player.wish('unknown'));assert(!player.buy('sprout'));
assert.equal(load().current.wish,'sprout');
for(let i=0;i<8;i++)player.answer();
player.round();
assert.equal(player.current.coins,30);
assert(!player.buy('sprout',{balance:12}));
assert(player.buy('sprout',{equipNow:false,balance:30}));
assert(!player.buy('sprout'));assert(!player.wish('sprout'));
assert.equal(player.current.wish,null);assert(!player.welcome());
player.equip('sprout');
assert(load().welcome());assert(!player.welcome());
assert.equal(player.current.coins,6);
assert.equal(player.current.owned.join(','),'sprout');
assert(player.buy('rug'));assert.equal(player.current.coins,0);
player.round();assert(player.buy('roses'));player.round();
assert.equal(load().current.rounds-player.current.planted.roses,1);
assert(player.buy('lamp'));player.toggleLight('lamp');
assert.equal(load().current.lights.lamp,false);
player.wish('planet');
id='ellie';assert.equal(player.init().wish,null);assert.equal(player.current.placed.sofa.room,'House');
id='sprout-test';assert.equal(player.init().wish,'planet');
assert.equal(player.current.salvage.length,0);
const blocked=load(true);
blocked.answer();blocked.wish('sprout');
assert.equal(blocked.current.wish,'sprout');
assert.equal(load().current.wish,'planet');
console.log('PASS wishes, exact checkout, one welcome, garden growth, lighting and session isolation');

// A pre-upgrade plant keeps its placement and begins growing on the next round.
id='old-garden';
const key='recall-rally.wallet.v1',legacy=JSON.parse(storage.get(key));
legacy[id]={coins:13,owned:['sunflowers'],placed:{sunflowers:{room:'Garden',x:51,y:77}}};
storage.set(key,JSON.stringify(legacy));
const old=load();assert.equal(old.current.coins,13);
assert.equal(old.current.planted.sunflowers,0);old.round();
assert.equal(load().current.rounds,1);assert.equal(old.current.placed.sunflowers.x,51);
console.log('PASS existing garden migration');
