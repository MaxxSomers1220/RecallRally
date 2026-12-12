'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const {join}=require('node:path');
const source=fs.readFileSync(join(__dirname,'../src/workshop-math.js'),'utf8');
const decode=s=>s.replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&');
const ends=markup=>[...markup.matchAll(/<text[^>]*>(.*?)<\/text>/g)].map(m=>decode(m[1])).join(' | ');
const model=vm.runInNewContext(source.replace(' const work = problems.map',' return {problems,topics,topicDecks,deck};\n const work = problems.map')+'\nworkshopMath(null)');
const {problems,topicDecks,deck}=model;
const unboxed=x=>JSON.parse(JSON.stringify(x));
assert.equal(problems.length,50);
assert.deepEqual(unboxed(topicDecks.map(x=>x.length)),[10,10,10,10,10]);
assert.equal(new Set(deck).size,50);
assert.equal(new Set(problems.map(x=>x.prompt)).size,50);
assert.deepEqual(unboxed(problems.slice(0,4).map(x=>x.name)),['Rectangle perimeter','Order the decimals','Grouping','Parallel lines']);
const sorted=(a,desc=false)=>a.sort((x,y)=>desc?y-x:x-y).map(x=>x.toLocaleString('en-US')).join(desc?' > ':' < ');
const decRound=(x,n)=>Math.round(x*n)/n;
const expected=[
 '4 ÷ 2 = 2','0.07 < 0.70 < 0.77','6 + 6 + 6 = 18','Same distance apart',
 sorted([2.304,2.34,2.043]), sorted([45009,45090,44999],true),'0.6 > 0.58',
 String(decRound(8.67,10)), decRound(3468,.01).toLocaleString('en-US'),
 '400 + 7 + 0.5 + 0.03 = 407.53',String(6/100),'0.49 × 10 = '+(49*10/100),String(3+604/1000),
 String(35-(8+7)),String(7+4*5),String((14-9)*(6+2)),String(48/6-3),String(36/6*2),
 '(6 + 2) × 3 = '+((6+2)*3),String(4*(12-(5+3))),String(8*13),String((27+9)/4-2),
 (2+1)+'/4','3/6 = 1/2',(6-1)+'/8','4 1/4', (20/4*3)+' stickers','2/6 = 1/3',
 '3 ÷ 1/4 = '+(3/(1/4)), '1/6 of the whole', '0.35 = '+(35/5)+'/'+(100/5),'5/8 < 3/4',
 (8*5)+' square feet',(5*3*4)+' cubic centimeters',(72/(6*4))+' inches','Isosceles','Perpendicular lines',
 '2 lines of symmetry',(2.4*100)+' cm',(8*3+4*2)+' square feet',
 '$'+((1000-475-185)/100).toFixed(2),(4*1.25)+' liters',Math.ceil(83/24)+' buses',
 Math.floor(94/8)+' full packs, '+(94%8)+' left',(150-38-47)+' pages','2 1/4 miles','1 hour 25 minutes',
 (3*2)+' different snacks',(96-4*13-2*16)+' seeds',(36/4/10)+' liter per pitcher'
];
assert.equal(expected.length,50);
problems.forEach((p,i)=>{
 assert.ok(p.name&&p.prompt&&p.hint,i);
 assert.ok(p.steps.length>=3,p.name);
 assert.ok(p.steps.every(([caption,svg])=>caption&&svg&&/<(path|text|circle|rect)[ >]/.test(svg)),p.name);
 assert.ok(ends(p.steps.at(-1)[1]).includes(expected[i]),p.name+': '+ends(p.steps.at(-1)[1])+' expected '+expected[i]);
});
// A small in-memory DOM harness verifies navigation, content and the live worked-example controls.
class El {
 constructor(){ this.options=[];this.attrs={};this.classList={toggle(){}};}
 add(x){this.options.push(x);}
 setAttribute(k,v){this.attrs[k]=v;}
 getAttribute(k){return this.attrs[k];}
 replaceChildren(...nodes){this.options=nodes;this.children=nodes;}
 focus(){this.focused=true;}
}
const nodes=new Map();
const root={querySelector(s){if(!nodes.has(s))nodes.set(s,new El());return nodes.get(s);}};
let tick=null,starts=0;
const env={root,clearInterval(){tick=null;},setInterval(fn){tick=fn;starts++;return 1;},Option:class{constructor(text,value){this.text=text;this.value=value;}},
 document:{createElementNS(){return new El();},createElement(){return new El();}}};
const stop=vm.runInNewContext(source+'\nworkshopMath(root)',env);
const q=sel=>root.querySelector(sel),b=id=>q('[data-mw="'+id+'"]'),topic=q('.mw-topic'),picker=q('.mw-problem'),note=q('textarea');
assert.equal(topic.options.length,5);
note.value='my work';note.oninput();
for(let t=0;t<topic.options.length;t++){
 topic.value=topic.options[t].value;topic.onchange();
 assert.equal(picker.options.length,10);
 for(let j=0;j<picker.options.length;j++){
  picker.value=picker.options[j].value;picker.onchange();
  const n=t*10+j+1;
  assert.equal(q('.mw-counter').textContent,'Problem '+n+' of 50');
  assert.equal(q('.mw-question').textContent,problems[Number(picker.value)].prompt);
  b('show').onclick();
  assert.equal(q('.mw-work').hidden,true);
  assert.ok(!q('.mw-guide').hidden);
  assert.equal(tick,null,'Steps wait for the player');
  assert.equal(q('.mw-step-rail').children[0].getAttribute('aria-current'),'step');
  const steps=problems[Number(picker.value)].steps;
  for(let k=0;k<steps.length;k++){
   assert.equal(q('.mw-guide [role=status]').textContent,'Step '+(k+1)+' of '+steps.length+' · '+steps[k][0]);
   assert.ok(q('.mw-guide svg').innerHTML.includes(steps[k][1]));
   if(k<steps.length-1)b('next').onclick();
  }
  assert.ok(b('next').disabled);
  assert.equal(q('.mw-step-rail').children.at(-1).getAttribute('aria-current'),'step');
  b('back').onclick();
  assert.ok(!q('.mw-work').hidden);
 }
}
assert.ok(b('problem-next').disabled);
topic.value='0';topic.onchange();
assert.equal(note.value,'my work');
assert.equal(starts,0);
b('show').onclick();b('play').onclick();
assert.equal(starts,1);tick();assert.match(q('.mw-guide [role=status]').textContent,/^Step 2 of/);
q('.mw-step-rail').children[0].onclick();assert.equal(tick,null);
assert.match(q('.mw-guide [role=status]').textContent,/^Step 1 of/);
b('play').onclick();tick();tick();assert.equal(tick,null,'Optional playback stops at the answer');
b('play').onclick();assert.match(q('.mw-guide [role=status]').textContent,/^Step 1 of/);
b('back').onclick();assert.equal(tick,null);assert.equal(note.value,'my work');
b('grid').setAttribute('aria-pressed','true');b('grid').onclick();assert.equal(b('grid').getAttribute('aria-pressed'),'false');
stop();
console.log('50 questions, 5 topics, all worked steps and answer fixtures, navigation and typed-work restoration passed');
