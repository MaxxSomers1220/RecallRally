const assert=require('node:assert/strict');
const fs=require('node:fs'), vm=require('node:vm'), path=require('node:path');
const node = (dataset={}, attrs={}) => ({
  dataset, attrs, textContent:'',innerHTML:'',hidden:true, classes:new Set(),
  classList:{toggle(name,on){on?this.owner.classes.add(name):this.owner.classes.delete(name)}},
  hasAttribute(x){return x in this.attrs},setAttribute(x,v){this.attrs[x]=v},
  focus(){this.focused=true},closest(){return this}, matches(){return true}
});
const equip=n=>{n.classList.owner=n; return n;};
const asset=(label,html)=>{
  if(process.env.RR_SCIENCE_SVG===undefined)return;
  fs.writeFileSync(path.join(process.env.RR_SCIENCE_SVG,label+'.svg'),html.replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" '));
};
const load = (file,name,root) => vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../src/workshop-'+file),'utf8')+'\n'+name+'(root)',{root});
{
  const shared=Object.fromEntries(['.plant-tabs','.plant-task','svg','figcaption','.plant-options','.plant-info','[data-start-quiz]','[data-part]'].map(x=>[x,equip(node())]));
  const get=x=>shared[x]??(shared[x]=equip(node()));
  const tissue=Array.from({length:7},(_,i)=>equip(node({tissue:String(i)})));
  const pins=Array.from({length:7},(_,i)=>equip(node({pin:String(i)})));
  const picks=Array.from({length:7},(_,i)=>equip(node({part:String(i)})));
  const events={};
  const section={querySelector:get,querySelectorAll:s=>s==='[data-part]'?picks:[...tissue,...pins],contains:()=>true,addEventListener:(k,v)=>events[k]=v,removeEventListener:(k)=>delete events[k]};
  const cleanup=load('plant.js','workshopPlant',{querySelector:()=>section});
  const svg=()=>'<svg viewBox="0 0 408 282">'+get('svg').innerHTML+'</svg>';
  const interact=(target)=>events.click({target});
  assert.equal((get('svg').innerHTML.match(/data-pin=/g)||[]).length,7);
  assert.match(get('.plant-info').innerHTML,/Petal/);
  assert.equal((get('svg').innerHTML.match(/data-tissue=/g)||[]).length,7);
  assert.match(svg(),/plant-pollen/);
  interact(pins[1]);
  assert.match(get('.plant-info').innerHTML,/Anther/);
  assert.equal(pins[1].classes.has('chosen'),true);
  assert.equal(tissue[1].classes.has('chosen'),true);
  assert.equal(picks[1].attrs['aria-pressed'],'true');
  asset('science-flower',svg());
  interact(equip(node({plate:'tree'},{'data-plate':''})));
  assert.match(svg(),/plant-endgrain/);
  interact(tissue[5]);
  assert.match(get('.plant-info').innerHTML,/Cambium/);
  assert.equal(tissue[5].classes.has('chosen'),true);
  asset('science-tree',svg());
  interact(equip(node({}, {'data-start-quiz':''})));
  assert.match(get('.plant-task').textContent,/Question 1 of 4/);
  interact(picks[0]);
  assert.match(get('.plant-info').textContent,/Look again/);
  for(const i of [1,6,5,3]){
    interact(picks[i]);
    assert.match(get('.plant-info').innerHTML,/Correct!/);
    interact(equip(node({}, {'data-next':''})));
  }
  assert.match(get('.plant-info').textContent,/Field quiz complete/);
  cleanup();assert.equal(events.click,undefined);
}
{
  const shared=Object.fromEntries(['.ce-detail','[data-ce-next]','[data-ce-toggle]','.ce-picks button'].map(x=>[x,equip(node())]));
  const points=Array.from({length:8},(_,i)=>equip(node({cellPart:String(i)})));
  const plantPins=points.map(p=>equip(node({...p.dataset})));
  const animalPins=points.slice(0,6).map(p=>equip(node({...p.dataset})));
  const events={};
  const root={querySelector:x=>shared[x],querySelectorAll:()=>[...points,...plantPins,...animalPins],addEventListener:(k,v)=>events[k]=v,removeEventListener:(k)=>delete events[k]};
  const cleanup=load('cell.js','workshopCell',root);
  const getSVG=()=>root.innerHTML.match(/<svg.*?<\/svg>/gs);
  const paint=(target)=>events.click({target:{closest:s=>s==='[data-cell-part]'?target:null}});
  const button=(id)=>events.click({target:{closest:s=>s===id?shared[id]:null}});
  const [plant,animal]=getSVG();
  assert.equal((plant.match(/tabindex="0"/g)||[]).length,8);
  assert.equal((animal.match(/tabindex="0"/g)||[]).length,6);
  assert.match(plant,/ce-leaf-rim/);
  assert.doesNotMatch(animal,/fill="url\(#ce-animal-rim\)"/);
  assert.match(shared['.ce-detail'].textContent,/Nucleus/);
  paint(animalPins[3]);
  assert.match(shared['.ce-detail'].textContent,/Mitochondria/);
  assert.equal(plantPins[3].attrs['aria-pressed'],'true');
  assert.equal(animalPins[3].attrs['aria-pressed'],'true');
  let prevented=false;
  const keyTarget=plantPins[7];
  keyTarget.closest=s=>s==='[data-cell-part]'?keyTarget:null;
  events.keydown({target:keyTarget,key:'Enter',preventDefault(){prevented=true;}});
  assert.equal(prevented,true);
  assert.match(shared['.ce-detail'].textContent,/Chloroplasts/);
  asset('science-leaf-cell',plant);
  asset('science-animal-cell',animal);
  button('[data-ce-toggle]');
  assert.match(root.innerHTML,/Question 1 of 5/);
  assert.doesNotMatch(root.innerHTML,/Rigid wall · large central vacuole/);
  paint(animalPins[2]); assert.match(shared['.ce-detail'].textContent,/Try again/);
  for(const i of [7,0,1,5,4]){
    paint(plantPins[i]);
    assert.match(shared['.ce-detail'].textContent,/Correct!/);
    button('[data-ce-next]');
  }
  assert.match(root.innerHTML,/Try the no-label quiz/);
  cleanup();assert.deepEqual(events,{});
}
console.log('Science modules: 2 botanical plates, 2 cell plates, selectable tissues, synchronized labels, keyboard activation, all 9 quiz answers, and cleanup passed.');
