// Panther Academy field atlas. Presentation only: the game still owns every
// departure, encounter, answer point, seal and save.
const AcademyRescue = (() => {
  // These hand-drawn landmark silhouettes identify the same rooms on the
  // map and in their duel header. Their key also matches the arena painting.
  const atlas = [
    ['mosswood','#d2e8ab','#5d9360','<path d="M3 30 9 23l5 1 5-10 4 2 4-9 8 12 3-2 4 7 7 6z"/><path class="crest-light" d="M20 28 27 15l8 13z"/><path class="crest-line" d="M6 34h38m-32-3 4-3m19 3 4-3"/>'],
    ['firefly','#aff6d5','#408e78','<path d="M8 31h12v-6h-8v-3l5-7h-3l6-6 6 6h-3l5 7v3h-8v6h9v-8l5-6a9 9 0 0 1 12 0v14z"/><path class="crest-light" d="M35 25h5v6h-5zM8 9l2-3 2 3-2 3zM35 8l3-4 3 4-3 4z"/><path class="crest-line" d="M6 34h39"/>'],
    ['coast','#bce8f1','#438ba8','<path d="M5 29h8v-4l6-7v8l7 3h6l2-12h-3v-4l5-4 5 4v4h-3l2 12h6v4H5z"/><path class="crest-light" d="M35 13h3v4h-3zM20 13l4 11h-4z"/><path class="crest-line" d="M6 36q3-3 6 0t6 0 6 0 6 0 6 0 6 0"/>'],
    ['peaks','#ddd0ff','#886bb3','<path d="M3 31 18 8l8 11 5-7 16 19z"/><path class="crest-light" d="m13 16 5-8 7 10-3-2-2 2-2-4-2 4zm14 3 4-7 7 10-4-2-2 2-2-4z"/><path class="crest-line" d="M19 26q4-1 7 2 3-3 7-2v6q-4-1-7 2-3-3-7-2z"/>'],
    ['cloudsong','#ffe1a2','#ae8058','<path d="M6 31V18l5-6 5 6v2h4v-9l5-7 5 7v9h4v-2l5-6 5 6v13z"/><path class="crest-light" d="M22 26v-6l3-4 3 4v6zM10 20h3v5h-3zm27 0h3v5h-3z"/><path class="crest-line" d="M4 35q10 2 18 0t22 0"/>'],
    ['crystal','#e6caff','#9178cc','<path d="m4 31 4-14 7 5 5-6 2-9 7-3 5 7v10l5-5 6 3 2 12z"/><path class="crest-light" d="m29 4-2 11 7 6V11zm-7 3-2 9 7-1zM8 17l2 11 5-6zm31-1 2 10 4-7z"/><path class="crest-line" d="m8 34 34 0"/>'],
    ['clockwork','#f5ca91','#a97849','<path d="M4 31V20h5v-6h5v6h6v-7l6-6 6 6v18zM32 21h13v10H32z"/><path class="crest-light" d="M16 24h3v7h-3zm22 1h3v6h-3z"/><circle class="crest-line" cx="26" cy="17" r="4"/><path class="crest-line" d="M25 14v4h2m10 1v-3l2-2 3 2v3"/>'],
    ['sunken','#b7f2ef','#418fa5','<path d="M6 31v-8h4v-4l6-5 6 5v4h4v8zm22 0V23h4v-3l5-4 5 4v3h3v8z"/><path class="crest-light" d="M14 31v-6l2-2 2 2v6zm21 0v-5l2-2 2 2v5z"/><path class="crest-line" d="M6 35q3-3 6 0t6 0 6 0 6 0 6 0 6 0M8 12h.1m21 0h.1m9-5h.1m-18 1h.1"/>'],
    ['skygarden','#d5edd0','#71a789','<path d="M5 20q5-3 9 0 2-7 10-5 4-4 9-1 6-1 12 4l-7 7-10 7-10-6z"/><path class="crest-light" d="M23 15 24 4h2l1 11zM26 9q4-5 9-4-2 5-9 5zm-2 1q-4-5-8-4 1 4 8 5z"/><path class="crest-line" d="M5 35q5-4 10 0m19-2q6-3 11 0M8 21q6 0 11 3"/>'],
    ['moonstone','#e2ccff','#9483bf','<path d="M6 31V19l4-7 4 7v5h4V15l7-9 7 9v9h4v-5l4-7 4 7v12z"/><path class="crest-light" d="M23 31v-9l2-3 2 3v9zM36 8a5 5 0 0 0 7-3 4 4 0 1 1-7 3z"/><path class="crest-line" d="M9 23h2m28 0h2M7 35h37"/>']
  ];
  const icon = (realm, extra='') => '<svg class="academy-realm-crest '+extra+'" viewBox="0 0 50 40" aria-hidden="true" focusable="false"><g class="crest-shape">'+realm[3]+'</g></svg>';
  function setRealm(el, realm) {
    el.dataset.academyRealm=realm[0];
    el.style.setProperty('--realm-light',realm[1]);
    el.style.setProperty('--realm-shade',realm[2]);
  }
  // The crooked eastern arch is a landmark, not another stop. Its hanging
  // lantern is the same prop in the atlas and in the painted sanctuary.
  const svgNamespace='http://www.w3.org/2000/svg';
  const acornEarned=()=>typeof questKeys!=='undefined' && questKeys.includes(0);
  function mosswoodLantern(surface,lit) {
    const id='mosswood-'+surface+'-aura';
    return '<defs><radialGradient id="'+id+'"><stop stop-color="#fff2a6" stop-opacity=".94"/><stop offset=".25" stop-color="#ffcc70" stop-opacity=".65"/><stop offset=".58" stop-color="#ff9b3e" stop-opacity=".24"/><stop offset="1" stop-color="#ec8936" stop-opacity="0"/></radialGradient></defs>'+
      '<ellipse class="mosswood-lantern-halo" cy="25" rx="32" ry="38" fill="url(#'+id+')"/>'+
      '<path d="M0 0v15m0-6-2 3 2 3 2-3-2-3" fill="none" stroke="#d6b477" stroke-width="2" stroke-linecap="round"/>'+
      '<path d="M-4 16 0 13 4 16 10 20 7 35 4 39H-4l-3-4-3-15Z" fill="var(--moss-lantern-glass)" stroke="#3f3328" stroke-width="2"/>'+
      '<path d="M-6 20h12m-12 0 2 13m10-13-2 13M-6 34H6M0 19v15m-3 3 3 4 3-4" fill="none" stroke="#ba8f50" stroke-width="1.45" stroke-linecap="round"/>'+
      (lit?'<path class="mosswood-lantern-flame" d="M0 31c-6-4 4-6 1-11 4 3 4 8-1 11Z" fill="#fff4bd"/>':'');
  }
  function mosswoodLandmark(surface,lit,fresh=false) {
    const landmark=document.createElementNS(svgNamespace,'g');
    landmark.setAttribute('class','mosswood-arch-landmark'+(fresh?' mosswood-arch-awakened':''));
    landmark.setAttribute('data-mosswood-arch',surface);
    landmark.setAttribute('data-mosswood-lantern',lit?'lit':'dark');
    landmark.setAttribute('aria-hidden','true');
    const map=surface==='map';
    landmark.setAttribute('transform',map?'translate(89 135) scale(.95)':'translate(562 77) scale(.94)');
    if(!map) {
      // The existing background already paints the arch at this location.
      // Hang our prop under that arch instead of laying stone over the scene.
      landmark.innerHTML=mosswoodLantern(surface,lit);
      return landmark;
    }
    landmark.innerHTML='<defs><linearGradient id="mosswood-atlas-stone" x1="0" y1="0" x2=".86" y2="1"><stop stop-color="#c6a276"/><stop offset=".45" stop-color="#987759"/><stop offset=".75" stop-color="#63564a"/><stop offset="1" stop-color="#37483f"/></linearGradient></defs>'+
      '<ellipse cx="53" cy="111" rx="54" ry="10" fill="#232d2a" opacity=".48"/>'+
      '<path d="M6 108 11 69Q11 50 28 39Q44 30 55 11Q60 20 75 26Q99 40 101 62L104 106 83 109 81 68Q78 54 67 48Q57 43 53 36Q46 47 37 52Q26 64 26 76L22 108Z" fill="url(#mosswood-atlas-stone)" stroke="#302b23" stroke-width="3" stroke-linejoin="round"/>'+
      '<path d="M7 104 13 68Q14 52 30 43Q47 32 55 14Q61 24 73 29Q97 43 98 66l5 35" fill="none" stroke="#d3a977" stroke-width="2" opacity=".84"/>'+
      '<path d="M24 86 12 84m15-14-12-5m19-10-12-8m24-4-7-8m25 6 6-10m8 22 10-8m-5 24 14-3m-13 19 15-2M7 101l17 1m60-2 19-2" fill="none" stroke="#3e3631" stroke-width="1.7" opacity=".85"/>'+
      '<path d="M16 109 20 73Q23 55 40 46Q51 39 56 24Q63 37 77 44Q91 53 93 70l3 39M35 42l5 7m26-16-5 10m17 0-5 7" fill="none" stroke="#dcac76" stroke-width="1.3"/>'+
      '<path d="m55 17 8 12-8 11-9-10zm0 7 4 5-4 5-4-5z" fill="#735943" fill-rule="evenodd" stroke="#dcb87b" stroke-width=".9"/>'+
      '<path d="M10 105q5-11 12-3l8 8-17 4zm73 1 6-8 16 5 5 8-24 3zM14 60q1-7 10-10l-4 7zM71 27l5 1 7 5-8-1z" fill="#657a3e" stroke="#3a4730" stroke-width=".95"/>'+
      '<g transform="translate(54 45) scale(.92)">'+mosswoodLantern(surface,lit)+'</g>';
    return landmark;
  }
  function mapInk(map, progress, latest) {
    const trail = map.querySelector('#quest-route');
    if (!trail) return;
    // This is an ornamental copy, not the original path used by travel.
    const trace = document.createElementNS(svgNamespace,'path');
    trace.setAttribute('d',trail.getAttribute('d'));
    trace.setAttribute('class','academy-lit-trail');
    trace.setAttribute('aria-hidden','true');
    if (latest>=0) trace.classList.add('fresh-trail');
    const stops=[...map.querySelectorAll('.world-stop[data-level]')];
    const earned=stops.filter(n=>Number(n.dataset.level)<progress);
    if(earned.length) {
      let length=0,target=0;
      try {
        length=trail.getTotalLength();
        const xy=WORLD_STOPS[Number(earned[earned.length-1].dataset.level)];
        let distance=Infinity;
        for(let i=0;i<=160;i++){
          const t=length*i/160,p=trail.getPointAtLength(t),d=(p.x-xy.x)**2+(p.y-xy.y)**2;
          if(d<distance){distance=d;target=t;}
        }
      } catch(_) {}
      if (length>0 && target>0) {
        trace.setAttribute('stroke-dasharray',target.toFixed(1)+' '+length.toFixed(1));
        trail.nextElementSibling?.after(trace);
      }
    }
  }
  function decorateMap(map, latest) {
    if (map.hasAttribute('data-academy-atlas')) return;
    const progress = Math.max(0,Math.min(atlas.length,Number(map.dataset.rescueStage)||0));
    map.dataset.academyAtlas=String(progress);
    for(const stop of map.querySelectorAll('.world-stop[data-level]')) {
      const i=Number(stop.dataset.level),realm=atlas[i],span=stop.querySelector(':scope > span');
      if(!realm||!span) continue;
      const state=i<progress?'earned':i===progress?'next':'locked';
      setRealm(stop,realm);
      stop.dataset.academySeal=state;
      if(state==='earned' && i===latest) stop.classList.add('academy-seal-new');
      // The existing aria-label already describes the name and lock status.
      span.innerHTML=icon(realm)+'<span class="academy-stop-status">'+(state==='earned'?'✓':state==='locked'?'◇':'✦')+'</span>';
    }
    mapInk(map,progress,latest);
    // This art sits just uphill from the Mosswood waypoint in SVG map
    // coordinates. Position stays aligned on desktop and touch layouts.
    const waypoint=map.querySelector('.world-stop[data-level="0"]');
    const labels=map.querySelector('.painted-map-label');
    if(waypoint&&labels) labels.before(mosswoodLandmark('map',acornEarned(),latest===0&&acornEarned()));
    const objective=map.parentElement?.querySelector('.journey-objective');
    if (objective) {
      const realm=atlas[Math.min(progress,atlas.length-1)];
      setRealm(objective,realm);
      objective.querySelectorAll('.journey-steps > span').forEach((step,i)=>{
        setRealm(step,atlas[i]);
        step.innerHTML=icon(atlas[i]);
        if(i===latest) step.classList.add('academy-seal-new');
      });
    }
  }
  // A presentation-only latch: revisiting or re-rendering the already-awarded
  // result keeps the front face visible but never replays the reveal.
  const sealReveals=new WeakSet();
  const rim=Array.from({length:16},(_,i)=>'<span class="seal-medallion-band" style="--seal-angle:'+(i*22.5)+'deg"></span>').join('');
  const back='<svg viewBox="0 0 50 50" aria-hidden="true" focusable="false"><circle cx="25" cy="25" r="20" fill="none" stroke="currentColor" stroke-dasharray="1.5 3"/><circle cx="25" cy="25" r="14.5" fill="none" stroke="currentColor" stroke-width=".65"/><path d="M25 6 30 20 44 25 30 30 25 44 20 30 6 25 20 20Z" fill="#b7894b" stroke="#ffe6a3" stroke-width=".65"/><path d="M25 10 28 22 40 25 28 28 25 40 22 28 10 25 22 22Z" fill="#35475b" stroke="#f4db9c" stroke-width=".6"/><circle cx="25" cy="25" r="3.5" fill="#ffdd88"/><path d="m13 13 3 3m18 18 3 3m0-24-3 3M16 34l-3 3" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"/></svg>';
  function medallion(realm,reveal) {
    return '<span class="academy-seal-medallion'+(reveal?' medallion-reveal':'')+'" aria-hidden="true">'+
      '<span class="seal-medallion-front">'+icon(realm,'crest-victory')+'</span>'+
      '<span class="seal-medallion-back">'+back+'</span>'+rim+'</span>';
  }
  function decorateDuel(board, encounter) {
    const i=encounter?.land, realm=atlas[i];
    if (!realm || board.hasAttribute('data-academy-realm')) return;
    setRealm(board,realm);
    board.dataset.academyDuelPhase=encounter.phase;
    const d=board.querySelector('.duel-location-icon');
    if (d) d.innerHTML=icon(realm);
    if(i===0) {
      const shade=board.querySelector('.illustrated-world.world-0 .world-painted-depth')?.nextElementSibling;
      if(shade) shade.after(mosswoodLandmark('duel',acornEarned()));
    }
    const celebrate=encounter.newSeal||encounter.rescueStage===atlas.length;
    if (celebrate&&['won','rescue'].includes(encounter.phase)) board.dataset.academyAwarded='true';
    const outcome=board.querySelector('.duel-outcome .guardian-icon');
    if(outcome&&encounter.phase==='won') {
      if(celebrate) {
        outcome.dataset.academyMedallion='true';
        outcome.innerHTML=medallion(realm,!sealReveals.has(encounter));
        sealReveals.add(encounter);
      } else {
        outcome.innerHTML=icon(realm,'crest-victory');
      }
    }
  }
  function init(){
    const panel=document.getElementById('adventure-panel');
    if(!panel) return;
    let lastMap=null,justEarned=-1,seenBoard=null;
    const update=()=>{
      const board=panel.querySelector(':scope > .duel-board');
      if(board&&board!==seenBoard) {
        seenBoard=board;
        const encounter=typeof duel==='object'?duel:null;
        decorateDuel(board,encounter);
        if(encounter?.newSeal && ['won','rescue'].includes(encounter.phase)) justEarned=encounter.land;
      }
      const map=panel.querySelector('#quest-world');
      if(map&&map!==lastMap) {
        lastMap=map;decorateMap(map,justEarned);justEarned=-1;
      }
    };
    // Existing renders replace child elements. An observer on the panel's
    // immediate children catches completed renders without wrapping controls.
    new MutationObserver(update).observe(panel,{childList:true});
    update();
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});
  else init();
  return Object.freeze({landmarks:atlas.length});
})();
