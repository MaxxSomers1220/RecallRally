// The mirror owns preview actions. Only a chosen walk follows the player out.
const HeroStudio=(()=>{
 const walks=['Adventurous','Playful','Royal','Curious','Brave','Sneaky','Magical','Excited'];
 const memory=new Map();
 const owner=()=>RallyLearning.activeProfile().id;
 const key=id=>'recall-rally.walk.v1.'+id;
 function walk(){
  const id=owner();
  if(!memory.has(id)){
   let saved;
   try{saved=localStorage.getItem(key(id));}catch{}
   memory.set(id,walks.includes(saved)?saved:walks[0]);
  }
  return memory.get(id);
 }
 let original,editing,zoomed,comparing;
 function frame(){
  const root=$('hero-live-preview'),svg=root.firstElementChild;
  if(!svg)return;
  svg.setAttribute('viewBox',zoomed?'52 20 216 185':'-35 -8 390 440');
  $('mirror-zoom').setAttribute('aria-pressed',String(zoomed));
  $('mirror-zoom').textContent=zoomed?'Full hero':'Face zoom';
  $('mirror-compare').setAttribute('aria-pressed',String(comparing));
  $('mirror-compare').textContent=comparing?'Show new':'Before';
 }
 function changed(){
  comparing=false;
  frame();
 }
 function begin(){
  editing=owner();
  original=$('hero-live-preview').innerHTML;
  zoomed=false;
  $('mirror-walk').value=walk();
  $('mirror-action').value='listening';
  $('hero-live-preview').dataset.motionAction='listening';
  changed();
 }
 function setup(){
  $('hero-creator-title').textContent='Hero Atelier';
  const panel=$('hero-live-preview');
  panel.parentElement.querySelector('.hero-preview-header small').textContent='✦ Enchanted mirror ✦';
  panel.insertAdjacentHTML('afterend','<div class="mirror-controls">'+
   '<button id="mirror-zoom" type="button">Face zoom</button><button id="mirror-compare" type="button">Before</button>'+
   '<label>My walk<select id="mirror-walk">'+walks.map(name=>'<option>'+name+'</option>').join('')+'</select></label>'+
   '<label>Preview<select id="mirror-action"><option value="listening">Stand</option><option value="walk">Walk</option><option value="run">Run</option><option value="wave">Wave</option><option value="victory">Celebrate</option><option value="dance">Dance</option></select></label></div>');
  const action=$('mirror-action');
  $('mirror-zoom').onclick=()=>{zoomed=!zoomed;frame();};
  $('mirror-compare').onclick=()=>{
   if(comparing){renderHeroCreatorPreview();return;}
   comparing=true;panel.innerHTML=original;frame();
  };
  action.onchange=()=>{
   panel.classList.remove('preview-casting');
   panel.dataset.motionAction=action.value;
   zoomed=false;frame();HeroMotion.preview();
  };
  $('mirror-walk').onchange=e=>{
   if(owner()!==editing)return;
   const name=e.target.value;
   memory.set(editing,name);
   try{localStorage.setItem(key(editing),name);}
   catch{$('hero-creator-status').textContent='This walk is available for this visit only.';}
   action.value='walk';action.onchange();
  };
  $('hero-preview-spell').addEventListener('click',()=>{
   if(comparing)renderHeroCreatorPreview();
   zoomed=false;frame();
  },true);
 }
 return {setup,begin,changed,walk};
})();
