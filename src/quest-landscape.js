// Presentation layer for the original quest. Keep all save, deck, encounter
// and travel decisions with the same handlers as the classic chapter map.
function mountQuestLandscape() {
  const panel=document.getElementById('adventure-panel');
  const home=document.getElementById('home-view');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let camera,session,award=null,priorMap;
  const symbols={
    journal:'<path d="M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14M5 9l4 1m6 0 4-1M5 13l4 1m6 0 4-1"/>',
    plus:'<path d="M4 12h16M12 4v16"/>',minus:'<path d="M4 12h16"/>',
    west:'<path d="m8 3-5 5 5 5M3 8h9a7 7 0 1 1-7 9"/>',
    east:'<path d="m16 3 5 5-5 5m5-5h-9a7 7 0 1 0 7 9"/>',
    compass:'<circle cx="12" cy="12" r="9.5"/><path fill="currentColor" d="m16 6-2 7-6 5 2-7z"/>',
    close:'<path d="m6 6 12 12M6 18 18 6"/>',
    seal:'<path fill="currentColor" stroke="none" d="M12 0Q13 10 23 12 13 14 12 24 10 14 1 12 10 10 12 0"/>',
    check:'<path d="m4 12 5 5L20 6"/>',
    locate:'<circle cx="12" cy="12" r="7"/><path d="M12 1v8m0 6v8M1 12h8m6 0h8"/>'
  };
  const icon=id=>'<svg viewBox="0 0 24 24" fill="none" aria-hidden="true" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">'+symbols[id]+'</svg>';
  function attach(map) {
    const earned=questProgress;
    const reveal=award===earned;
    award=null;
    const abort=new AbortController();
    const listen=(el,ev,fn,options={})=>el.addEventListener(ev,fn,{...options,signal:abort.signal});
    const layer=document.createElement('section');
    layer.className='quest-realm-view';
    layer.dataset.earned=earned;
    layer.setAttribute('aria-label','Rescue Rigby adventure map');
    const button=(cls,label,name)=>'<button class="'+cls+'" type="button" title="'+label+'" aria-label="'+label+'">'+icon(name)+'</button>';
    layer.innerHTML=`
      <div class="land-view" tabindex="0" aria-label="Drag to pan. Use the arrow keys to explore, Q and E to rotate, plus and minus to zoom, and Home for the full map.">
        <div class="land-doors"></div>
        <div class="land-hero" aria-hidden="true"><svg viewBox="-35 0 390 425">${renderGameHero(avatarLook,{idPrefix:'trail-hero',pose:'idle'})}</svg></div>
        <div class="land-home-dog" aria-hidden="true">${earned===LANDS.length?rigbyPuppet(earned,'trail-home'):''}</div>
      </div>
      <button type="button" class="land-horizon" hidden aria-label="Find Moonstone Citadel" title="Find Moonstone Citadel"></button>
      <div class="land-tools">
        <button class="land-glimpse" type="button" aria-label="Glimpse Rigby" title="Glimpse Rigby" aria-haspopup="dialog">${rigbyPuppet(earned,'trail-glimpse')}</button>
        <button class="explorer-open" type="button" aria-label="Explorer’s journal" aria-haspopup="dialog">${icon('journal')}<span>Journal</span></button>
      </div>
      <div class="land-turn" role="group" aria-label="Rotate camera">
        ${button('land-left','Rotate left','west')}
        ${button('land-overview','Show full map','compass')}
        ${button('land-right','Rotate right','east')}
      </div>
      <div class="land-lens" role="group" aria-label="Zoom camera">
        ${button('land-locate','Find '+esc(heroName),'locate')}
        ${button('land-zoom-out','Zoom out','minus')}
        ${button('land-zoom-in','Zoom in','plus')}
      </div>
      <div class="land-banner" role="status"></div>
      <div class="land-depart"></div>
      <dialog class="explorer-journal" aria-label="Explorer’s journal">
        <div class="land-dialog-head"><h2>Explorer’s journal</h2>${button('land-close','Close journal','close')}</div>
        <div class="land-book-body"></div>
      </dialog>
      <dialog class="land-vision" aria-label="Rigby at Moonstone Citadel">
        <div class="land-dialog-head"><h2>Through the moonstone</h2>${button('land-close','Close glimpse','close')}</div>
      </dialog>`;
    const find=sel=>layer.querySelector(sel);
    const view=find('.land-view'),hero=find('.land-hero');
    const journal=find('.explorer-journal'),vision=find('.land-vision');
    const banner=find('.land-banner'),book=find('.land-book-body');
    const horizon=find('.land-horizon');
    const next=document.getElementById('world-next');
    const rebinding=next.textContent.startsWith('Restart encounter');
    const savedAction=next.onclick;
    const originalText=next.textContent;
    const slots=[];
    function borrow(...controls) {
      for(const control of controls) {
        const slot=document.createComment('adventure control');
        control.before(slot);
        slots.push({slot,control});
      }
      return controls;
    }
    const status=document.getElementById('world-status');
    const progress=panel.querySelector('.journey-objective');
    const buttons=[];
    let alertTimer,raf=0,disposed=false,previousFrame=-Infinity;
    let free=null,foot=questLocation,travel=null,heroPoint;
    const pointers=new Map();
    let drag=false;
    function note(text) {
      clearTimeout(alertTimer);
      banner.textContent=text;
      alertTimer=setTimeout(()=>banner.textContent='',3400);
    }
    function busy(){return questWalking||questArrivedIndex!==null||!!duel}
    function go(i) {
      if(busy()||i>questProgress)return;
      travel=null;
      if(i===null)savedAction.call(next);
      else travelToLand(i);
      request();
    }
    function request(){if(!disposed&&!raf&&!document.hidden&&!document.querySelector('dialog[open]'))raf=requestAnimationFrame(draw)}
    const setPoint=(el,p)=>{el.style.left=p.x+'px';el.style.top=p.y+'px'};
    function draw(now) {
      raf=0;
      if(disposed||!layer.isConnected||document.hidden||document.querySelector('dialog[open]'))return;
      if(!reduced.matches&&now-previousFrame<30){request();return}
      previousFrame=now;
      const {geo}=camera;
      const walk=questWalking&&questDestination!==null;
      if(walk){
        if(!travel)travel={from:foot,to:questDestination};
        const ratio=questTravelAnimation?.effect?.getComputedTiming().progress??0;
        foot=travel.from+(travel.to-travel.from)*ratio;
        free=null;
      }else if(travel||questArrivedIndex!==null){
        travel=null;foot=questLocation;
      }else if(free){
        const t=reduced.matches?1:Math.max(0,Math.min(1,(now-free.start)/free.duration));
        foot=free.from+(free.to-free.from)*t*t*(3-2*t);
        if(t===1)free=null;
      }
      const leg=Math.min(LANDS.length-1,Math.max(0,Math.ceil(foot)));
      const last=heroPoint;
      heroPoint=geo.sample(leg,foot-leg+1);
      const state=camera.update(now,heroPoint,walk||!!free,reduced.matches);
      const {unit,width,height,zoom}=state;
      const p=camera.at(heroPoint);
      if(last&&Math.abs(heroPoint.x-last.x)>.01)hero.classList.toggle('west',last.x>heroPoint.x);
      hero.classList.toggle('walking',!!(walk||free));
      hero.style.width=Math.min(145,Math.max(48,unit*6.7))+'px';
      setPoint(hero,p);
      if(earned===LANDS.length)setPoint(find('.land-home-dog'),{x:p.x-unit*3.6,y:p.y});
      buttons.forEach((door,i)=>{
        const site=geo.sites[i];
        const location=camera.at({x:site.x,y:site.y+(i===9?6.6:4),z:site.z});
        if(i===9)horizon.hidden=earned===LANDS.length||(
          location.x>0&&location.x<width&&location.y>0&&location.y<height);
        const w=Math.max(44,(i===9?13:10)*unit),h=Math.max(44,(i===9?16:10.2)*unit);
        setPoint(door,location);
        door.style.width=w+'px';door.style.height=h+'px';
        door.disabled=busy()||i>earned;
        door.tabIndex=(location.x<0||location.x>width||location.y<0||location.y>height)?-1:0;
        door.classList.toggle('near',Math.hypot(p.x-location.x,p.y-location.y)<Math.max(62,unit*8));
      });
      find('.land-overview svg').style.transform='rotate('+(-state.angle)+'rad)';
      find('.land-zoom-out').disabled=zoom<=1.001;
      find('.land-zoom-in').disabled=zoom>=3.599;
      layer.classList.toggle('land-busy',busy());
      if(!reduced.matches||state.moving||walk||free)request();
    }
    function open(dialog) {
      if(busy())return;
      dialog.showModal();
      dialog.scrollTop=0;
      cancelAnimationFrame(raf);raf=0;
    }
    for(const dialog of [journal,vision]){
      dialog.querySelector('button.land-close').onclick=()=>dialog.close();
      dialog.addEventListener('close',request);
      dialog.addEventListener('click',event=>{
        if(event.target!==dialog)return;
        const r=dialog.getBoundingClientRect();
        if(event.clientX<r.left||event.clientY<r.top||event.clientX>r.right||event.clientY>r.bottom)dialog.close();
      });
    }
    // Move the real controls into the book. Their bound handlers still own
    // preferences, confirmation, science inventory and backup feedback.
    const instructions=document.createElement('p');
    instructions.className='land-tip';
    instructions.textContent='Choose a landmark to meet its guardian. Tap an open road to walk there. Drag to pan, pinch or scroll to zoom, and use the compass to see the whole trail. Earlier victories are open for rematches.';
    const routes=document.createElement('div');
    routes.className='land-index';
    LANDS.forEach((land,i)=>{
      const state=i<earned?'won':i===earned?'next':'locked';
      const door=document.createElement('button');
      door.type='button';door.dataset.landmark=i;
      door.className='land-door '+state;
      door.disabled=i>earned;
      door.setAttribute('aria-label',land.land+' · '+land.name+' · '+({won:'Rematch',next:'Travel',locked:'Locked'})[state]);
      door.innerHTML='<span>'+(state==='won'?icon('check'):state==='next'?icon('seal'):'')+esc(land.land)+'</span>';
      door.onclick=()=>go(i);
      find('.land-doors').append(door);buttons.push(door);
      const item=document.createElement('button');
      item.type='button';item.disabled=i>earned;
      item.innerHTML='<strong>'+esc(land.land)+'</strong><small>'+esc(land.name)+'</small><span>'+esc(i<earned?land.reward+' · Rematch':i===earned?'Next guardian':'Locked')+'</span>';
      item.onclick=()=>{journal.close();go(i)};
      routes.append(item);
    });
    const refreshJournal=journalWasOpen;
    journalWasOpen=false;
    const collect=selector=>Array.from(panel.querySelectorAll(':scope > '+selector));
    book.append(...borrow(...collect('#quest-welcome'),progress),instructions,
      ...borrow(...collect('.run-record'),...collect('.world-toolbar')),routes,
      ...borrow(...collect('.seal-map-help'),...collect('.sl-map-entrance'),
        ...collect('.world-how'),...collect('.quest-save'),document.getElementById('world-new-run')));
    vision.append(...borrow(...collect('.rigby-mission')));
    listen(book.querySelector('#quest-bank'),'change',()=>{journalWasOpen=true},{capture:true});
    for(const action of book.querySelectorAll('#world-new-run,#quest-science-lab')) {
      listen(action,'click',()=>journal.close(),{capture:true});
    }
    find('.explorer-open').onclick=()=>open(journal);
    find('.land-glimpse').onclick=()=>open(vision);
    find('.land-depart').append(...borrow(next,status));
    next.onclick=()=>go(null);
    function caption(){
      if(busy()||rebinding)return;
      const target=LANDS[Math.min(earned,LANDS.length-1)];
      next.innerHTML='<small>'+(earned===LANDS.length?'Rematch':'Travel to')+'</small><span>'+esc(target.land)+' <b aria-hidden="true">→</b></span>';
    }
    caption();
    const live=new MutationObserver(()=>{caption();request()});
    live.observe(status,{childList:true});
    document.body.classList.add('exploring-quest');
    panel.prepend(layer);
    camera??=questCamera(QuestThree);
    camera.mount(view,earned,reveal,reduced.matches);
    horizon.append(camera.citadel);
    horizon.onclick=()=>{camera.focus(camera.geo.sites[9]);request()};
    if(reveal)note(earned===10?'The ward has fallen. Rigby is free!':LANDS[earned-1].reward+' opens the way to '+LANDS[earned].land+'!');
    const size=new ResizeObserver(()=>{
      if(view.clientWidth&&view.clientHeight)camera.resize(view.clientWidth,view.clientHeight);
      request();
    });
    size.observe(view);
    find('.land-overview').onclick=()=>{camera.overview();request()};
    find('.land-locate').onclick=()=>{if(heroPoint)camera.focus(heroPoint);request()};
    find('.land-zoom-in').onclick=()=>{camera.zoom(1.4,heroPoint);request()};
    find('.land-zoom-out').onclick=()=>{camera.zoom(1/1.4);request()};
    for(const [selector,turn] of [['.land-left',-.17],['.land-right',.17]])find(selector).onclick=()=>{camera.rotate(turn);request()};
    function midpoint() {
      const [a,b]=[...pointers.values()];
      return b?{x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.hypot(a.x-b.x,a.y-b.y)}:a;
    }
    listen(view,'pointerdown',e=>{
      if(busy()||e.button!==0)return;
      if(!pointers.size)drag=false;
      pointers.set(e.pointerId,{x:e.clientX,y:e.clientY,startX:e.clientX,startY:e.clientY});
    });
    listen(window,'pointermove',e=>{
      const p=pointers.get(e.pointerId);
      if(!p)return;
      const a=midpoint();
      if(!drag&&pointers.size===1&&Math.hypot(e.clientX-p.startX,e.clientY-p.startY)<5)return;
      drag=true;
      p.x=e.clientX;p.y=e.clientY;
      const b=midpoint();
      if(b.d&&a.d)camera.zoom(b.d/a.d);
      if(e.shiftKey)camera.rotate((b.x-a.x)*.006);
      else camera.pan(b.x-a.x,b.y-a.y);
      request();
    });
    for(const name of ['pointerup','pointercancel'])listen(window,name,e=>pointers.delete(e.pointerId));
    listen(window,'blur',()=>pointers.clear());
    listen(view,'click',e=>{
      if(drag&&e.detail!==0){e.stopPropagation();return}
      if(busy()||e.target.closest('button'))return;
      const rect=view.getBoundingClientRect(),x=e.clientX-rect.left,y=e.clientY-rect.top;
      const gap=point=>{const p=camera.at(point);return Math.hypot(p.x-x,p.y-y)};
      const {sites,tracks}=camera.geo;
      for(const s of sites){
        if(s.i<=earned)continue;
        const hit=buttons[s.i].getBoundingClientRect();
        if(e.clientX<hit.left||e.clientX>hit.right||e.clientY<hit.top||e.clientY>hit.bottom)continue;
        if(s.i===9){open(vision);return}
        note(s.i===earned+1?LANDS[s.i-1].reward+' opens '+LANDS[s.i].land+'.':LANDS[s.i].land+' lies beyond the mist.');
        return;
      }
      let best=Math.max(20,camera.scale*2.8),to=null;
      for(let i=0;i<Math.min(earned+1,tracks.length);i++){
        tracks[i].forEach((point,k)=>{
          const d=gap(point);
          if(d<best){best=d;to=i-1+k/(tracks[i].length-1)}
        });
      }
      if(to!==null){
        free={from:foot,to,start:performance.now(),duration:Math.min(3700,Math.max(190,Math.abs(to-foot)*1340))};
        request();
      }
    },{capture:true});
    listen(view,'wheel',e=>{
      if(e.ctrlKey||e.metaKey)return;
      e.preventDefault();
      camera.zoom(Math.exp(-Math.sign(e.deltaY)*.16));request();
    },{passive:false});
    listen(document,'keydown',e=>{
      if(e.ctrlKey||e.metaKey||e.altKey||busy()||document.querySelector('dialog[open]'))return;
      const controls={
        q:()=>camera.rotate(-.09),e:()=>camera.rotate(.09),
        '-':()=>camera.zoom(.8),'=':()=>camera.zoom(1.25,heroPoint),'+':()=>camera.zoom(1.25,heroPoint),
        home:camera.overview,arrowleft:()=>camera.pan(42,0),arrowright:()=>camera.pan(-42,0),
        arrowup:()=>camera.pan(0,42),arrowdown:()=>camera.pan(0,-42)
      };
      const move=controls[e.key.toLowerCase()];
      if(move){e.preventDefault();move();request()}
    });
    listen(document,'visibilitychange',request);
    listen(reduced,'change',request);
    listen(document,'close',request,{capture:true});
    if(refreshJournal)open(journal);
    request();
    return ()=>{
      disposed=true;
      abort.abort();live.disconnect();size.disconnect();cancelAnimationFrame(raf);
      clearTimeout(alertTimer);
      document.body.classList.remove('exploring-quest');
      // A menu change can leave the same map in place. Give its controls
      // and their original behavior back before leaving the 3D view.
      if(panel.contains(map)){
        for(const {slot,control} of slots)slot.replaceWith(control);
        next.onclick=savedAction;
        if(!busy())next.textContent=originalText;
      }
      layer.remove();
    };
  }
  let journalWasOpen=false;
  function sync() {
    if(typeof duel==='object'&&duel?.newSeal)award=duel.land+1;
    const map=(!panel.hidden&&!home.hidden&&home.classList.contains('home-choice-open')&&
        document.body.dataset.academyView==='court'&&!duel)?panel.querySelector('#quest-world'):null;
    if(map===priorMap)return;
    session?.();session=null;priorMap=map;
    if(map)session=attach(map);
    else journalWasOpen=false;
  }
  const monitor=new MutationObserver(sync);
  monitor.observe(panel,{childList:true,attributes:true,attributeFilter:['hidden']});
  monitor.observe(home,{attributes:true,attributeFilter:['hidden','class']});
  monitor.observe(document.body,{attributes:true,attributeFilter:['data-academy-view']});
  sync();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mountQuestLandscape,{once:true});
else mountQuestLandscape();
