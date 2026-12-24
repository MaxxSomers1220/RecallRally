// Descriptions and names stay live in the DOM, including on the WebGL fallback.
function academyEnergy(attempts, now) {
  let latest = -Infinity;
  for (const attempt of attempts) {
    if (attempt.outcome !== 'correct') continue;
    const stamp = Date.parse(attempt.answeredAt);
    if (stamp <= now) latest = Math.max(latest, stamp);
  }
  return Math.max(0, Math.round(100 * (1 - (now - latest) / 86400000)));
}

function mountAcademyCourt(home) {
  AcademyStore.mountArt();
  const byId = id => document.getElementById(id);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const portrait = matchMedia('(max-aspect-ratio: 9/10)');
  const destinations = [
    ['Quick Recall', 'mode-quick', 'bolt', 'quick'],
    ['Rescue Rigby', 'mode-adventure', 'paw', 'adventure'],
    ['The Librarian', 'lib-launch', 'book', 'library'],
    ['Written Practice', 'mode-written', 'quill', 'written'],
    ['Science Lab', 'open-science-lab', 'flask', 'science'],
    ['Math Workshop', 'math', 'triangle', 'workshop-math'],
    ['Explorer Routes', 'routes', 'globe', 'workshop-routes'],
    ['Plant Anatomy', 'plant', 'leaf', 'workshop-plant'],
    ['Cell Explorer', 'cell', 'cell', 'workshop-cell']
  ];
  const marks = {
    bolt: '<path fill="currentColor" d="M15 2 4 14h7l-2 8 11-13h-7z"/>',
    paw: '<g fill="currentColor" stroke="none"><ellipse cx="4.5" cy="10" rx="2.4" ry="3.3"/><ellipse cx="9.2" cy="5.8" rx="2.3" ry="3.4"/><ellipse cx="15.2" cy="5.8" rx="2.3" ry="3.4"/><ellipse cx="20" cy="10" rx="2.4" ry="3.3"/><path d="M6 15Q12 5 18 15C23 22 16 22 12 20Q0 24 6 15"/></g>',
    book: '<path d="M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14M5 9l4 1m6 0 4-1M5 13l4 1m6 0 4-1"/>',
    quill: '<path d="M3 22 16 9M6 18C3 9 12 4 22 2l-3 8-6 2h4q-3 6-11 6Z"/>',
    flask: '<path d="M8 3h8m-6 0v7L4 20q0 2 2 2h12q2 0 2-2l-6-10V3M8 15q3-2 5 0h4"/><circle cx="11" cy="18" r=".7"/>',
    triangle: '<path d="M3 3v18h18L3 3Zm4 10v4h4zM3 9h2m-2 4h2m-2 4h2"/>',
    globe: '<circle cx="12" cy="12" r="10"/><ellipse cx="12" cy="12" rx="4" ry="10"/><path d="M3 8h18M3 16h18"/>',
    leaf: '<path d="M5 18C0 5 16 7 21 2c1 14-5 20-16 16Zm-3 4 13-12"/>',
    cell: '<circle cx="12" cy="12" r="10"/><circle cx="10" cy="10" r="4"/><path d="m16 16 1-2m-8 3h2m6-9v1"/>',
    settings: '<circle cx="12" cy="12" r="3.3"/><path d="M10 2h4l.6 2.7 2 .9 2.4-1.3 2.2 3-1.9 2 .6 2.2 2.4 1.3-1.1 3.7-2.7-.1-1.4 1.7.3 2.6-3.5 1.4-1.5-2.1h-2l-1.8 2-3.3-1.8.5-2.6-1.3-1.8-2.6-.2-.8-3.7 2.5-1.1.7-2-1.6-2.2 2.5-2.8 2.4 1.5 2-.8z"/>',
    star: '<path fill="currentColor" stroke="none" d="M12 0Q13 11 22 12 13 13 12 24 11 13 2 12 11 11 12 0"/>'
  };
  const icon = key => '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">'+marks[key]+'</svg>';
  const court = document.createElement('section');
  court.className = 'academy-court';
  court.style.setProperty('--travel-art','url("'+ACADEMY_PAINT.travel+'")');
  court.setAttribute('aria-label','Explore Panther Academy');
  court.innerHTML = `
    <div class="court-view" tabindex="0" aria-label="Walk with the arrow keys or WASD. Select a destination to enter.">
      <div class="court-world">
        <canvas class="court-land" aria-hidden="true"></canvas>
        <canvas class="court-effects" aria-hidden="true"></canvas>
        <svg class="court-buildings" aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none"></svg>
        <div class="court-target" hidden></div>
        <div class="court-actor" aria-hidden="true"></div>
        <button type="button" class="court-secret" aria-label="Investigate the magical light">${icon('star')}</button>
        <div class="court-doors"></div>
      </div>
    </div>
    <div class="court-hud">
      <button type="button" class="court-profile" aria-label="Customize hero">
        <span class="court-face"></span>
        <span class="court-stats"><strong></strong><span class="court-energy" aria-hidden="true"><i></i></span></span>
        <span class="court-totals">
          <span class="court-coins">${AcademyStore.coin}<b data-coin-total></b></span>
          <span class="court-seals">${icon('paw')}<small></small></span>
        </span>
      </button>
      <button type="button" class="court-wish" hidden></button>
      <h1 class="court-name"><span></span></h1>
      <div class="court-tools">
        <button type="button" class="court-round" aria-label="My learning" title="My learning">${icon('book')}</button>
        <button type="button" class="court-round" aria-label="Settings" title="Settings">${icon('settings')}</button>
      </div>
      <nav class="court-dock" aria-label="Academy destinations">
        <button type="button" class="court-travel" aria-haspopup="dialog">
          <i class="court-compass" aria-hidden="true"></i><span>Quick travel</span>
        </button>
        <button type="button" class="court-shop" aria-haspopup="dialog">
          ${AcademyStore.building(false)}<span>Market</span>
        </button>
        <button type="button" class="court-rocket" aria-label="Launch Suncrest to Neon Moon" aria-haspopup="dialog">
          <i aria-hidden="true"><img alt="" src="${ACADEMY_PAINT.suncrest}"></i><span>Neon Moon</span>
        </button>
        <button type="button" class="court-house" aria-haspopup="dialog">
          ${AcademyStore.building(true)}<span>My House</span>
        </button>
        <button type="button" class="court-wing"><i aria-hidden="true"></i><span></span></button>
      </nav>
      <div class="court-message" role="status"></div>
    </div>`;
  home.prepend(court);
  const find = selector => court.querySelector(selector);
  const view = find('.court-view');
  const world = find('.court-world');
  const actor = find('.court-actor');
  const target = find('.court-target');
  const wing = find('.court-wing');
  const doors = find('.court-doors');
  const buildings = find('.court-buildings');
  const secret = find('.court-secret');
  const message = find('.court-message');
  let model, effects;
  const portraitButton = find('.court-profile');
  const compass = find('.court-compass');
  let field = false;
  let plan, trails, position;
  let awake = false;
  let path = [], pending = null, frame = 0, lastTime = 0;
  let yaw = 0, pitch = 0;
  let width = 0, height = 0;
  let noticeTimer;
  const held = new Set();

  const energy = find('.court-energy');
  let energyTimer, profileAttempts;
  const energyHelp = 'A correct solo answer fills your energy. It fades over 24 hours and never limits play.';
  function refreshEnergy() {
    const level = academyEnergy(profileAttempts, Date.now());
    energy.firstElementChild.style.width = level+'%';
    const label = 'Hero energy '+level+'%. '+energyHelp;
    portraitButton.title = label;
    portraitButton.setAttribute('aria-description', label);
  }
  function refreshHero() {
    const purse=RallyWallet.init();
    find('[data-coin-total]').textContent=purse.coins;
    AcademyStore.showWish(find('.court-wish'),purse);
    profileAttempts = RallyLearning.snapshot().attempts;
    actor.innerHTML = '<svg viewBox="-35 0 390 425">'+renderGameHero(avatarLook,{idPrefix:'court-hero',pose:'idle'})+'</svg>'+AcademyStore.pet();
    find('.court-face').innerHTML = '<svg viewBox="72 43 174 174" aria-hidden="true">'+renderGameHero(avatarLook,{idPrefix:'court-portrait',pose:'idle'})+'</svg>';
    find('.court-profile strong').textContent = heroName;
    refreshEnergy();
    const count = questProgress+' / '+LANDS.length;
    portraitButton.setAttribute('aria-label','Customize '+heroName+', '+count+' seals, '+purse.coins+' coins');
    if (find('.court-profile small').textContent !== count) find('.court-profile small').textContent = count;
  }
  new MutationObserver(()=>{if(awake) refreshHero();}).observe(byId('avatar-preview'),{childList:true});
  for(const house of [false,true]){
    const button=find(house?'.court-house':'.court-shop');
    button.onclick=()=>{stop();if(house)AcademyStore.open(true,button);else StarlightMarket.open(button);};
  }
  find('.court-wish').onclick=e=>{stop();AcademyStore.open(false,e.currentTarget,RallyWallet.current.wish);};
  portraitButton.onclick = () => openHeroCreator('settings');
  find('[aria-label="My learning"]').onclick = () => byId('open-learning').click();

  function panel(title,style) {
    const dialog = document.createElement('dialog');
    dialog.className = 'court-panel '+style;
    dialog.setAttribute('aria-label',title);
    dialog.innerHTML = '<div class="court-panel-head"><h2>'+title+'</h2><button type="button" aria-label="Close">×</button></div>';
    dialog.querySelector('button').onclick = () => dialog.close();
    dialog.addEventListener('click',event => {
      if (event.target !== dialog) return;
      const box=dialog.getBoundingClientRect();
      if (event.clientX<box.left || event.clientX>box.right ||
          event.clientY<box.top || event.clientY>box.bottom) dialog.close();
    });
    document.body.append(dialog);
    return dialog;
  }
  const travel = panel('Quick travel','court-travel-panel');
  const list = document.createElement('div');
  list.className = 'court-list';
  for (const room of destinations) {
    const button = document.createElement('button');
    button.type = 'button';
    button.innerHTML = '<img loading="lazy" alt="" src="'+HOME_HUB_ART[room[3]]+'"><span>'+room[0]+'</span>';
    button.onclick = () => {
      travel.close();
      launch(room);
    };
    list.append(button);
  }
  const places=document.createElement('div');
  places.className='court-places';
  const shortcuts=[
    ['Starlight Market',AcademyStore.building(false),()=>find('.court-shop').click()],
    ['Dream Book',icon('book'),()=>AcademyStore.open(false,find('.court-travel'),null,null,'dream')],
    ['My House',AcademyStore.building(true),()=>find('.court-house').click()],
    ['Neon Moon','<img alt="" src="'+ACADEMY_PAINT.suncrest+'">',()=>launch(moonTrip)]
  ];
  for(const [name,art,go] of shortcuts){
    const button=document.createElement('button');
    button.type='button';
    button.innerHTML=art+'<span>'+name+'</span>';
    button.onclick=()=>{travel.close();stop();go();};
    places.append(button);
  }
  const games=document.createElement('h3');
  games.textContent='Games & workshops';
  const village=document.createElement('button');
  village.className='village-link';
  village.textContent='✦ Explore the 3D village';
  village.onclick=()=>{travel.close();stop();openAcademyVillage(find('.court-travel'),workshops=>{if(field!==workshops)wing.click();});};
  travel.append(village,places,games,list);
  find('.court-travel').onclick = () => {stop();travel.showModal();travel.scrollTop=0;};

  // Share the real controls and save handlers while the settings drawer is open.
  const settings = panel('Settings','court-settings');
  const help = document.createElement('p');
  help.textContent = 'Tap a building to enter. Tap a path or use the arrow keys or WASD to walk. Look for a star above the water.';
  const classicLink = document.createElement('a');
  classicLink.href = '#classic';
  classicLink.textContent = 'Use classic menu';
  const energyNote = document.createElement('p');
  energyNote.textContent = energyHelp;
  settings.append(help,energyNote,classicLink);
  const courtyardLink = document.createElement('a');
  courtyardLink.href = '#courtyard';
  courtyardLink.textContent = 'Explore the courtyard';
  courtyardLink.className = 'court-return';
  home.querySelector('.academy-play').after(courtyardLink);
  const settingsItems = ['audio-settings','quest-home-card','help-panel','game-note'].map(byId).filter(Boolean);
  const slots = settingsItems.map(item => {
    const slot = document.createComment('Academy settings');
    item.before(slot);
    return slot;
  });
  find('[aria-label="Settings"]').onclick = () => {
    settings.append(...settingsItems);
    settings.showModal();
  };
  settings.addEventListener('close',() => {
    byId('audio-settings').open = false;
    settingsItems.forEach((item,i) => slots[i].after(item));
  });
  settings.addEventListener('click',event => {
    if (event.target.closest('#quest-home-new,#quest-home-continue,a[href="#play-area"]')) settings.close();
  },true);

  const moonTrip = {};
  const rocket = find('.court-rocket');
  rocket.onclick = () => {
    if (pending===moonTrip) launch(moonTrip);
    // Approach the centre berth via the stairs, or the near edge of the
    // plaza in paintings where the path ends at the water.
    else walk(!field && !portrait.matches ? [50,85] :
      [plan.centre[0],plan.centre[1]+plan.radius[1]],moonTrip);
  };
  function launch(room) {
    if (room===moonTrip) {
      stop();
      visitNeonMoon(rocket, reduced.matches, () => {
        position=plan.centre;
        yaw=pitch=0;
        render();
      });
      return;
    }
    const action = room[1];
    let button = byId(action);
    if (action === 'mode-adventure') {
      button = byId('quest-home-continue').hidden ? byId('quest-home-new') : byId('quest-home-continue');
    } else if (room[3].startsWith('workshop-')) {
      button = home.querySelector('button[data-workshop="'+action+'"]');
    }
    if (button?.disabled || !button) {
      announce('This room is still opening. Try again in a moment.');
      return;
    }
    // Return from an activity on open ground, clear of its door plaque.
    stop();
    position=plan.centre;
    yaw=pitch=0;
    render();
    button.click();
  }

  function announce(text) {
    clearTimeout(noticeTimer);
    message.textContent = text;
    noticeTimer = setTimeout(() => {message.textContent='';},4200);
  }

  function discover() {
    effects.burst(...plan.secret);
    if (field) {
      announce('A star fell into the lily pond. The workshops are glowing!');
      for (const [x,y] of plan.lights.slice(0,6)) effects.burst(x,y);
    } else {
      announce(questProgress===LANDS.length ? 'Rigby is home!' : 'A message from Rigby! Follow the pawprints to the gate.');
      const path = trails.tracks[1];
      const prints = document.createElement('div');
      prints.className = 'court-prints';
      for (let i=0;i<8;i++) {
        const stamp = document.createElement('span');
        stamp.innerHTML = icon('paw');
        const [x,y] = path[Math.round((path.length-1)*i/8)];
        place(stamp,[x+(i%2 ? .7 : -.7),y]);
        stamp.style.animationDelay = (i*.15)+'s';
        prints.append(stamp);
      }
      world.querySelector('.court-prints')?.remove();
      world.append(prints);
      setTimeout(()=>prints.remove(),4500);
    }
  }
  secret.onclick = discover;
  function place(node,[x,y]) {
    node.style.left = x+'%';
    node.style.top = y+'%';
  }
  let crossing;
  function endCrossing() {
    if (!crossing) return;
    for (const animation of crossing.animations) animation.cancel();
    world.insertBefore(actor,secret);
    crossing.layer.remove();
    crossing.backdrop.remove();
    crossing = null;
    actor.classList.remove('walking');
    court.classList.remove('crossing');
  }
  function stop() {
    endCrossing();
    cancelAnimationFrame(frame);
    frame = 0;
    path = [];
    pending = null;
    held.clear();
    actor.classList.remove('walking');
    target.hidden = true;
  }
  function chooseScene() {
    if (court.hidden) return;
    stop();
    if (!model) {
      model = academyModel(find('.court-land'));
      effects = academyEffects(find('.court-effects'));
    }
    plan = academyPlan(field,portrait.matches);
    trails = academyTrails(plan);
    position = plan.centre;
    yaw = pitch = 0;
    message.textContent = '';
    world.querySelector('.court-prints')?.remove();
    court.classList.toggle('workshops',field);
    find('.court-name span').textContent = field ? 'Field Workshops' : 'Panther Academy';
    wing.querySelector('span').textContent = field ? 'Courtyard' : 'Workshops';
    wing.setAttribute('aria-label',field ? 'Return to courtyard' : 'Field workshops');
    place(secret,plan.secret);
    buildings.replaceChildren();
    doors.replaceChildren();
    const rooms = field ? destinations.slice(5) : destinations.slice(0,5);
    rooms.forEach((room,index) => {
      const door = document.createElement('button');
      door.type = 'button';
      door.className = 'court-door door-'+room[2];
      door.innerHTML = '<span class="court-plaque"><i>'+icon(room[2])+'</i>'+room[0]+'</span>';
      place(door,plan.labels[index]);
      door.onclick = () => {
        if (pending===room) {
          launch(room);
          return;
        }
        walk(trails.tracks[index].at(-1),room);
      };
      doors.append(door);
      // The painted facade and its keyboard-accessible label share one action.
      const facade = document.createElementNS(buildings.namespaceURI,'polygon');
      facade.setAttribute('points',plan.facades[index]);
      facade.onpointerenter = () => door.classList.add('lit');
      facade.onpointerleave = () => door.classList.remove('lit');
      facade.onclick = () => door.click();
      buildings.append(facade);
    });
    const scene = plan;
    const painting = new Image();
    const land = find('.court-land');
    land.style.opacity = '0';
    world.style.backgroundImage = 'url("'+scene.image+'")';
    painting.onload = () => {
      if (scene !== plan) return;
      model.setScene(painting,field);
      land.style.opacity = '1';
      effects.setWater(painting,model.projectGround);
      render();
    };
    painting.src = scene.image;
    effects.setScene(scene);
    render();
  }
  wing.onclick = () => {
    if (crossing) return;
    const direction = field ? -1 : 1;
    const origin = actor.getBoundingClientRect();
    const painting = world.style.backgroundImage;
    field = !field;
    chooseScene();
    actor.classList.toggle('west',direction < 0);
    if (!awake || reduced.matches || !world.animate) return;

    // Keep the live rig on a separate camera layer. Layout updates can
    // lag behind the compositor on phones, especially during image decode.
    const backdrop = document.createElement('div');
    backdrop.className = 'court-departure';
    backdrop.style.backgroundImage = painting;
    backdrop.style.left = -100*direction+'%';
    world.insertBefore(backdrop,actor);
    const layer = document.createElement('div');
    layer.className = 'court-crossing-layer';
    view.append(layer);
    layer.append(actor);
    const destination = actor.getBoundingClientRect();
    const dx = origin.left - destination.left, dy = origin.bottom - destination.bottom;
    actor.classList.add('walking');
    court.classList.add('crossing');
    const timing = {duration:1100,easing:'cubic-bezier(.36,.08,.35,1)'};
    const pan = world.animate([{transform:'translateX('+direction*100+'%)'},
      {transform:'translateX(0)'}],timing);
    const steps = layer.animate([
      {transform:'translate('+dx+'px,'+dy+'px)'},
      {transform:'translate('+(dx*.8+direction*width*.06)+'px,'+(dy*.8-8)+'px)',offset:.2},
      {transform:'translate('+(dx*.23-direction*width*.052)+'px,'+(dy*.23-8)+'px)',offset:.77},
      {transform:'translate(0,0)'}
    ],timing);
    const reveal = doors.animate([{opacity:0},{opacity:0,offset:.68},{opacity:1}],timing);
    crossing = {backdrop,layer,animations:[pan,steps,reveal]};
    pan.onfinish = () => { if (crossing?.backdrop === backdrop) endCrossing(); };
  };
  portrait.addEventListener('change',chooseScene);

  // An orthographic, lightly damped follow camera. The scenery, interactive
  // anchors and hero all share a transform, even on a device without WebGL.
  function render() {
    if (!plan || court.hidden) return;
    place(actor,position);
    const depth = Math.max(.76,Math.min(1.1,1+(position[1]-plan.centre[1])*.006));
    actor.style.setProperty('--court-scale',depth);
    world.style.transform = 'translate3d('+(-yaw*2.6)+'%,'+(-pitch*2.6)+'%,0)';
    model.draw(yaw,pitch);
  }
  function resize() {
    width = world.clientWidth;
    height = world.clientHeight;
    if (width && height && plan) render();
  }
  if (typeof ResizeObserver==='function') new ResizeObserver(resize).observe(world);
  else window.addEventListener('resize',resize);
  function requestFrame() {
    if (!frame && awake) frame=requestAnimationFrame(tick);
  }
  function walk(destination,room=null) {
    stop();
    pending=room;
    view.focus({preventScroll:true});
    if (reduced.matches) {
      position=destination;
      pending=null;
      render();
      if (room) launch(room);
      return;
    }
    path=trails.route(position,destination);
    place(target,destination);
    target.hidden=false;
    actor.classList.add('walking');
    lastTime=performance.now();
    requestFrame();
  }
  view.addEventListener('click', event => {
    if (event.target.closest('button,polygon')) return;
    const box=world.getBoundingClientRect();
    const point=[(event.clientX-box.left)*100/box.width,(event.clientY-box.top)*100/box.height];
    walk(trails.plaza(point)?point:trails.nearest(point).point);
  });

  const directions = {
    ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0],
    w:[0,-1],s:[0,1],a:[-1,0],d:[1,0]
  };
  function keyName(event) {return event.key.length===1?event.key.toLowerCase():event.key;}
  document.addEventListener('keydown',event=>{
    if (!awake || event.ctrlKey || event.metaKey || event.altKey) return;
    if (event.key==='Escape') {stop();return;}
    const key=keyName(event);
    if (!directions[key]) return;
    event.preventDefault();
    if (event.repeat || held.has(key)) return;
    if (!held.size) {
      stop();
      view.focus({preventScroll:true});
      lastTime=performance.now();
    }
    path=[];
    held.add(key);
    requestFrame();
  });
  document.addEventListener('keyup',event=>{
    if (held.delete(keyName(event))) path=[];
  });
  window.addEventListener('blur',()=>{if(held.size) stop();});

  // Walk freely on the plaza, then follow the curved trail closest to the
  // requested compass bearing. Reversing the direction takes you back.
  function steer(step) {
    const vector = [0,0];
    for (const key of held) {
      vector[0]+=directions[key][0];
      vector[1]+=directions[key][1];
    }
    const length=Math.hypot(...vector);
    if (!length) return;
    const [dx,dy]=vector.map(value=>value/length);
    const point=[position[0]+dx*step*100/width,position[1]+dy*step*100/height];
    if (trails.plaza(point)) {
      path=[point];
      return;
    }
    const direction = trail => {
      const end=trail.at(-1);
      const vx=(end[0]-plan.centre[0])*width;
      const vy=(end[1]-plan.centre[1])*height;
      return (vx*dx+vy*dy)/Math.hypot(vx,vy);
    };
    const near=trails.nearest(position);
    let track=trails.tracks[near.trail];
    if (trails.plaza(position)) {
      track = trails.tracks.reduce((a,b)=>direction(a)>direction(b)?a:b);
      if (direction(track)<.5) return;
      path=trails.route(position,track.at(-1));
    } else {
      path=trails.route(position,direction(track)>0?track.at(-1):plan.centre);
    }
  }

  function tick(now) {
    frame=0;
    if (!awake) return;
    const dt=Math.max(0,Math.min(.05,(now-lastTime)/1000));
    lastTime=now;
    let budget=dt*Math.max(width,height*.85)*(pending ? .69 : .32);
    if (held.size && !path.length && budget>0) steer(budget);
    const before=position;
    while (path.length && budget>0) {
      const next=path[0];
      const dx=(next[0]-position[0])*width/100,dy=(next[1]-position[1])*height/100;
      const distance=Math.hypot(dx,dy);
      if (distance>budget+.0001) {
        position=position.map((value,i)=>value+(next[i]-value)*budget/distance);
        break;
      }
      budget-=distance;
      position=path.shift();
    }
    const moved=trails.distance(position,before)>.0001;
    if (moved) {
      const vx=(position[0]-before[0])*width,vy=(position[1]-before[1])*height;
      // The painted needle starts 40 degrees east of north.
      compass.style.setProperty('--bearing',(Math.atan2(vx,-vy)*180/Math.PI-40)+'deg');
      if (Math.abs(vx)>Math.abs(vy)*.1) actor.classList.toggle('west',vx<0);
    }
    actor.classList.toggle('walking',!!path.length || (held.size>0 && moved));
    const desiredYaw = reduced.matches?0:(position[0]-50)/34;
    const desiredPitch = reduced.matches?0:(position[1]-plan.centre[1])/36;
    const damping=1-Math.exp(-dt*7);
    yaw+=(desiredYaw-yaw)*damping;
    pitch+=(desiredPitch-pitch)*damping;
    render();
    if (!path.length) {
      target.hidden=true;
      const nearest=trails.nearest(position);
      const end=trails.tracks[nearest.trail].at(-1);
      const entered=held.size && moved && trails.distance(position,end)<.1;
      const room = pending || (entered && destinations[nearest.trail+(field?5:0)]);
      if (room && (pending || nearest.trail<plan.labels.length)) {
        stop();
        launch(room);
        return;
      }
    }
    if (path.length || held.size || Math.abs(desiredYaw-yaw)+Math.abs(desiredPitch-pitch)>.002) requestFrame();
  }

  function sync() {
    const active=!court.hidden && document.body.dataset.hubAwake==='true' && !document.hidden;
    if (awake===active) return;
    awake=active;
    effects?.setActive(active);
    if (!home.hidden && home.classList.contains('home-choice-open') && settings.open) settings.close();
    clearInterval(energyTimer);
    if (!active) {stop();return;}
    energyTimer = setInterval(refreshEnergy, 60000);
    refreshHero();
    resize();
    if (document.activeElement===document.body) view.focus({preventScroll:true});
  }
  new MutationObserver(sync).observe(document.body,{attributes:true,attributeFilter:['data-hub-awake']});
  new MutationObserver(()=>{if(settings.open && home.classList.contains('home-choice-open'))settings.close();})
    .observe(home,{attributes:true,attributeFilter:['class']});
  document.addEventListener('visibilitychange',sync);
  reduced.addEventListener('change',()=>{endCrossing();yaw=pitch=0;render();});
  // Both entry points keep the same game, profile and activity handlers.
  // A bookmarked classic menu doesn't allocate either canvas or fetch the world.
  function setHomeLayout(classic) {
    if (settings.open) settings.close();
    document.body.dataset.academyView=classic?'classic':'court';
    court.hidden=classic;
    if (!classic) chooseScene();
    sync();
  }
  window.addEventListener('hashchange',()=>{
    if (location.hash==='#classic' || location.hash==='#courtyard' || !location.hash) {
      setHomeLayout(location.hash==='#classic');
      (court.hidden ? courtyardLink : view).focus({preventScroll:true});
    }
  });
  setHomeLayout(location.hash==='#classic');
}
