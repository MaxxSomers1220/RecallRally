// Artwork is shared between the shop shelf, the hero rig and the cottage.
const AcademyStore=(()=>{
  const wallet=RallyWallet,{items,catalog}=wallet;
  const rooms=['House','Yard','Garden','Garage'];
  const groups=[...new Set(catalog.map(i=>i.group)),'Owned'];
  const coin='<i class="rr-coin" aria-hidden="true">★</i>';
  // Bind each sheet once. In the single-file game an image URL can be over
  // a megabyte, so never repeat it in each shelf card or during a drag.
  function mountArt(){
    const style=document.createElement('style');
    const sheets={'rr-building':'village','rr-sprite':'market','rr-night':'nights','rr-scene':'cottage','rr-peaks':'court','rr-moon':'moon'};
    style.textContent=Object.entries(sheets).map(([selector,key])=>
      `.${selector}{background-image:url("${ACADEMY_PAINT[key]}")}`).join('\n');
    document.head.append(style);
  }
  const building=house=>`<i aria-hidden="true" class="rr-building" style="background-position:${house?'right':'left'} center"></i>`;
  const sprite=index=>`<i class="rr-sprite sprite-${index}" aria-hidden="true" style="background-position:${(index%4)*100/3}% ${Math.floor(index/4)*100/3}%"></i>`;
  const svg=(view,paths)=>`<svg aria-hidden="true" viewBox="${view}" stroke-linecap="round" stroke-linejoin="round">${paths}</svg>`;
  function hat(id){
    const brim='<path d="M-73 2Q-6-19 71-4Q99 5 68 15Q-3 30-72 14Q-90 9-73 2" fill="#44356d"/>';
    const detail=id==='crown'?
      '<path d="M-54-26L-27-8 0-45 27-8 54-26 43 9Q0 18-43 9Z" fill="#f5ab31"/><path d="M-46-3Q0 6 46-3L43 9Q0 17-43 9Z" fill="#ffe385"/><path d="M0-29L12-7 0 8-12-7Z" fill="#18d2da"/><path d="M-5-9L0-19" stroke="white"/><g fill="#fff092"><circle cy="-43" r="6"/><circle cx="54" cy="-26" r="5"/><circle cx="-54" cy="-26" r="5"/></g>':
      id==='acorn'?
      '<path fill="#a84622" d="M-65 0Q-64-33-12-43L12-54 10-41Q65-34 66 3Z"/><path fill="#ffd079" d="M-62-5Q-1-29 63-5L61 11Q0-6-60 11Z"/><path fill="#86b548" d="M9-39Q28-64 48-53Q42-31 9-39Z"/><path stroke="#fca657" fill="none" d="M-43-19Q-35-30-19-34M-19-20L-7-35M14-20L9-34"/><circle cx="43" cy="-3" r="9" fill="#ec6936"/>':
      brim+'<path d="M-61 5Q-31-72 34-51L19-41 43-28 56 6Z" fill="#6656a3"/><path d="M-58-4Q-3-24 53-4L57 8Q0-6-62 9Z" fill="#2eaabe"/><path fill="#ffdc57" d="M0-34L6-19 23-18 10-8 14 9 0 0-14 9-11-8-22-18-6-19Z"/><path stroke="#d7b4ff" fill="none" d="M-36-25Q-12-52 17-49"/>';
    return `<g data-shop-hat="${id}" stroke="#502d31" stroke-width="3.6" stroke-linejoin="round">${detail}</g>`;
  }
  function wand(id){
    const color={frost:'#75ddff',rose:'#ff709e',vine:'#55e5aa'}[id];
    const jewel=id==='rose'?'M0 23C-55-8-9-43 0-17C10-43 55-8 0 23Z':id==='vine'?'M0 21Q-42 12-38-21Q-13-21 0-3Q14-21 38-21Q41 13 0 21Z':'M0-34L9-11 28-15 18 1 27 16 8 12 0 30-8 12-27 16-18 1-28-15-9-11Z';
    return `<g data-shop-wand="${id}" stroke="#572e47" stroke-width="3" stroke-linejoin="round">
      <path d="M-6 12H6L4 117H-4Z" fill="#f8bf5d"/><path d="M-3 24V112" stroke="#fff9c9"/>
      <circle cy="114" r="7" fill="${color}"/><path d="M-8 48L8 38M-8 60L8 50M-8 72L8 62" stroke="#975a37"/>
      <path fill="${color}" d="${jewel}"/><circle r="10" fill="#ffe79f"/><circle r="5" fill="white" stroke="none"/>
      <path d="M-30-24V-36M-36-30H-24M25 24V31M21 27H29" stroke="#ffe59a"/>
    </g>`;
  }
  function outfit(wear=wallet.current.wear){
    const {outfit,hat:cap,wand:staff}=wear;
    const colors={aurora:'#65ffe2',sunset:'#ffadd5',ember:'#ff9137'};
    const tone=colors[outfit];
    return {
      look:{...items.get(outfit)?.look,...items.get(staff)?.look,...(cap?{hoodUp:'down',ears:'none'}:{})},
      hat:cap?`<g transform="translate(160 80)">${hat(cap)}</g>`:'',
      wand:staff?`<g class="panther-weapon" transform="rotate(9 267 164)"><g transform="translate(267 89)">${wand(staff)}</g></g>`:'',
      trim:tone?`<g data-shop-outfit="${outfit}" stroke="#69394b" stroke-width="2"><path d="M110 195L160 219 210 195 201 221 160 246 119 221Z" fill="${tone}"/><path d="M115 205L160 232 205 205" stroke="#ffe295" stroke-width="5" fill="none"/><path d="M160 209L173 229 160 250 147 229Z" fill="#ffe49e"/><path d="M160 216L167 229 160 241 153 229Z" fill="${tone}"/></g>`:''
    };
  }
  // A direct choice in Customize Hero takes precedence over the corresponding
  // store layer. The player keeps the purchase and can equip it again.
  function chooseBase(key){
    for(const [slot,id] of Object.entries(wallet.current.wear)){
      const look=items.get(id).look;
      if((slot==='hat'&&['hood','hoodUp','ears'].includes(key))||(look&&Object.hasOwn(look,key)))wallet.equip(id);
    }
  }
  const night=i=>`<i class="rr-night" aria-hidden="true" style="background-position:${(i%3)*50}% ${i<3?0:100}%"></i>`;
  function icon(item){
    if(item.night)return night(item.night);
    if(Number.isInteger(item.art))return sprite(item.art);
    if(item.slot==='hat')return svg('-91 -90 182 182',`<g transform="translate(0 17)">${hat(item.id)}</g>`);
    if(item.slot==='wand')return svg('-85 -85 170 170',`<g transform="rotate(34) translate(0 -44)">${wand(item.id)}</g>`);
    if(item.slot==='outfit'){
      const colors={aurora:['#17578a','#3bd9ce'],sunset:['#ad3264','#efa34d'],ember:['#a33832','#ff8846']}[item.id];
      return svg('0 0 120 120',`<g stroke="#60283c" stroke-width="2.6"><path fill="${colors[0]}" d="M43 12Q60 26 77 12L99 24 113 65 94 74 81 51 100 103Q56 119 20 103L39 51 26 74 7 65 21 24Z"/><path fill="${colors[1]}" d="M21 24L43 11 60 31 77 11 99 24 88 42 60 53 32 42Z"/><path fill="#ffda72" d="M60 22L71 39 60 55 49 39ZM36 59H84L86 68H34Z"/><path stroke="#ffdf94" stroke-width="5" d="M22 97Q60 111 98 97M60 70V100" fill="none"/></g>`);
    }
    return `<i aria-hidden="true" class="rr-painting rr-${item.id}"></i>`;
  }
  function pet(wear=wallet.current.wear){
    const p=items.get(wear.pet);
    return p?`<span class="rr-pet" title="${p.name}">${icon(p)}</span>`:'';
  }
  function hero(wear,prefix){
    return `<span class="rr-hero">${svg('-35 -5 390 430',renderGameHero(avatarLook,{pose:'idle',idPrefix:prefix,wear}))}${pet(wear)}</span>`;
  }
  function roomImage(room){
    const i=rooms.indexOf(room);
    return `background-position:${i%2?'right':'left'} ${i<2?'top':'bottom'}`;
  }
  function goalText(it,coins){
    const gap=it.price-coins;
    return gap>0?`${gap} more coin${gap===1?'':'s'} for ${it.name}!`:`You can bring ${it.name} home!`;
  }
  function showWish(el,data){
    const it=items.get(data.wish);
    el.hidden=!it;
    if(!it){el.replaceChildren();return;}
    el.title=goalText(it,data.coins);
    el.setAttribute('aria-label',`Visit ${it.name}. ${el.title}`);
    el.innerHTML=`<span class="rr-thumb">${icon(it)}</span><span>${data.coins>=it.price?'Ready!':data.coins+' / '+it.price}
      <progress value="${Math.min(it.price,data.coins)}" max="${it.price}"></progress></span>`;
  }
  function summary(correct,finished){
    const root=document.getElementById('summary-view');
    const panel=document.createElement('section');
    panel.className='rr-earnings';
    root.querySelector('.summary-hero').after(panel);
    const profile=RallyLearning.activeProfile().id;
    function refresh(){
      if(RallyLearning.activeProfile().id!==profile){panel.remove();return;}
      const data=wallet.init(),it=items.get(data.wish);
      const text=finished?`${correct} for answers + 10 for finishing = ${correct+10} coins.`:
        `${correct} coin${correct===1?'':'s'} for answers.`;
      panel.innerHTML=`${coin}<div><strong>${text} You now have ${data.coins}.</strong>
        ${it?`<div>${goalText(it,data.coins)}</div>`:''}</div>
        ${it?`<button class="rr-progress"></button><button class="primary">Visit ${it.name}</button>
          <button class="secondary">Keep playing</button>`:''}`;
      if(!it)return;
      const badge=panel.querySelector('.rr-progress'),visit=panel.querySelector('.primary');
      showWish(badge,data);
      badge.onclick=visit.onclick=()=>open(false,visit,it.id,refresh);
      panel.querySelector('.secondary').onclick=()=>startRound();
    }
    refresh();
  }
  function styleAt(it,pos){
    return `width:${it.width}%;left:${pos.x}%;top:${pos.y}%;z-index:${it.id==='rug'?1:Math.round(pos.y)}`;
  }
  // Preview positions are a temporary overlay. They never reach the wallet.
  const collection={rug:[46,95],planet:[77,75],bed:[66,94],projector:[22,77]};
  const sky=svg('0 0 600 160',`<g fill="none" stroke="#9bdbff" stroke-width="1.2">
    <path d="M56 92 95 41 123 112 160 48 199 94M386 42 421 59 444 87 471 96 505 143 550 125 540 80 471 96"/>
    ${[[56,92],[95,41],[123,112],[160,48],[199,94],[386,42],[421,59],[444,87],[471,96],[505,143],[550,125],[540,80]].map(([x,y])=>
      `<path transform="translate(${x} ${y})" fill="#fff6bf" d="M0-9 2-2 9 0 2 2 0 9-2 2-9 0-2-2Z"/>`).join('')}
    </g>`);
  const flower=svg('0 0 40 40',`<g fill="currentColor" stroke="#fff0ad" stroke-width="1.2">
    ${Array.from({length:8},(_,i)=>`<ellipse cx="20" cy="10" rx="5" ry="9" transform="rotate(${i*45} 20 20)"/>`).join('')}
    <circle cx="20" cy="20" r="7" fill="#c46425"/><circle cx="18" cy="18" r="3" fill="#ffed77"/></g>`);
  const blooms=(it,data)=>Math.min(3,data.rounds-(data.planted[it.id]??data.rounds));
  function placed(room,samples=null,showSet=false){
    const data=wallet.current;
    // The collection staging clears freestanding furniture from the preview
    // only. The individual item view always shows the player's own furniture.
    const saved=showSet?Object.fromEntries(Object.entries(data.placed).filter(([id])=>items.get(id).wall)):data.placed;
    const layout={...saved,...samples};
    const on=id=>layout[id]?.room===room&&(samples?.[id]||data.lights[id]!==false);
    let html='';
    if(on('projector'))html+=`<div class="rr-sky" aria-hidden="true">${sky}</div>`;
    else if(on('planet'))html+='<div class="rr-aqua"></div>';
    else if(layout.lamp?.room===room&&!on('lamp'))html+='<div class="rr-dusk"></div>';
    for(const [id,pos] of Object.entries(layout)){
      if(pos.room!==room)continue;
      const it=items.get(id),tag=samples?'span':'button';
      const illuminated=['lamp','planet','projector'].includes(id)&&on(id);
      const growth=it.grows?blooms(it,data):0;
      html+=`<${tag} class="rr-piece piece-${id}${illuminated?' light-on':''}${samples?.[id]?' rr-trying':''}"
        ${samples?'':`type="button" data-piece="${id}" aria-label="${it.name}"`}
        style="${styleAt(it,pos)}">${icon(it)}
        ${growth?`<span class="rr-blossoms" aria-hidden="true">${flower.repeat(growth)}</span>`:''}</${tag}>`;
    }
    return html;
  }
  function open(home,opener,initial,onReturn){
    const dialog=document.createElement('dialog'),profile=RallyLearning.activeProfile().id;
    dialog.className='rr-shop';
    document.body.append(dialog);
    wallet.init();
    const find=selector=>dialog.querySelector(selector);
    const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
    let selected=home?null:items.get(initial)||catalog[0],group=selected?.group||'Pets',room='House';
    let notice='',editing=false,drag=null,undo=null,showSet=false;
    let journey=0;
    const owned=it=>wallet.current.owned.includes(it.id);
    const worn=it=>it.slot&&wallet.current.wear[it.slot]===it.id;
    function active(){
      if(!dialog.open)return false;
      if(profile===RallyLearning.activeProfile().id)return true;
      dialog.close();return false;
    }
    function available(){
      if(group==='Owned')return wallet.current.owned.map(id=>items.get(id));
      if(group==='Affordable')return catalog.filter(it=>!owned(it)&&it.price<=wallet.current.coins);
      if(group==='Wished')return catalog.filter(it=>it.id===wallet.current.wish);
      if(group==='Moon Nights')return catalog.filter(it=>it.night);
      return catalog.filter(it=>it.group===group);
    }
    function tabs(labels,value){
      return `<nav aria-label="${home?'Home spaces':'Store categories'}">${labels.map(label=>
        `<button data-tab="${label}" aria-pressed="${label===value}">${label}</button>`).join('')}</nav>`;
    }
    function card(it){
      const data=wallet.current,here=data.placed[it.id]?.room,hearted=data.wish===it.id;
      const status=worn(it)?'Equipped':here||'Owned';
      return `<div class="rr-tile"><button class="rr-card" data-item="${it.id}" aria-pressed="${selected===it}">
        <span class="rr-icon">${icon(it)}</span><strong>${it.name}</strong>
        ${home?'':`<small>${owned(it)?'✓ '+status:coin+' '+it.price}</small>`}
        </button>${home||owned(it)?'':`<button class="rr-heart" data-wish="${it.id}" aria-pressed="${hearted}"
        aria-label="${hearted?'Clear wish for':'Wish for'} ${it.name}">${hearted?'♥':'♡'}</button>`}</div>`;
    }
    function preview(it){
      const data=wallet.current,wear={...data.wear};
      if(it.slot)wear[it.slot]=it.id;
      const where=showSet?'House':data.placed[it.id]?.room||it.rooms?.[0]||'Yard';
      const samples={};
      if(!it.slot){
        const choices=showSet?Object.keys(collection):[it.id];
        for(const id of choices){
          const piece=items.get(id),point=collection[id]||[55,piece.wall?47:88];
          samples[id]=!showSet&&data.placed[id]||wallet.placement(piece,where,...point);
        }
      }
      const display=it.slot?hero(wear,'shop-preview'):placed(where,samples,showSet);
      const use=it.slot?(worn(it)?'Unequip':it.id==='sprout'&&data.welcome?'Take Sprout home':'Equip now'):'Place now';
      const desc=showSet?'Neon Moon Nights · Each piece sold separately':it.detail||it.rooms?.join(' · ')||'Try it on your hero';
      const progress=data.wish===it.id?goalText(it,data.coins):'';
      return `<section class="rr-preview" aria-label="Preview">
        <div class="rr-scene" style="${roomImage(where)}">${display}
          ${it.night?`<button class="rr-set" data-act="collection" aria-pressed="${showSet}">${showSet?'Just this piece':'Preview full room'}</button>`:''}
        </div>
        <div class="rr-details">
          <h3>${it.name}</h3><p>${desc}</p>
          ${owned(it)?`<button class="rr-action" data-act="use">${use}</button>`:
          `<button class="rr-action" data-act="buy" ${data.coins<it.price?'disabled':''}>Buy for ${coin} ${it.price}</button>`}
          <div class="rr-note" role="status">${notice||progress||(!owned(it)&&data.coins<it.price?goalText(it,data.coins):
            owned(it)?'In your collection':'Tap ♡ to save a wish.')}</div>
        </div>
      </section>`;
    }
    function shop(){
      const list=available();
      const filters=['Affordable','Wished','Owned'];
      const prompt=group==='Wished'?'Choose a heart to pin one wish.':group==='Affordable'?'Earn coins by playing a round.':'Your purchases will appear here.';
      return `${tabs([...groups.filter(g=>g!=='Owned'),'Moon Nights'],group)}
        <div class="rr-filter"><strong>${group==='Moon Nights'?'Neon Moon Nights':group}</strong>${filters.map(f=>
          `<button data-tab="${f}" aria-pressed="${group===f}">${f==='Wished'?'♥ ':''}${f}</button>`).join('')}</div>
        <div class="rr-store-main">${list.length?`<div class="rr-grid">${list.map(card).join('')}</div>${preview(selected)}`:
          `<div class="rr-empty">${night(0)}${prompt}<button data-tab="Pets">Browse pets</button></div>`}</div>`;
    }
    function render(focus){
      const title=home?'My House':'Starlight Store';
      const greeting=group==='Moon Nights'?'Tap a treasure to try it in your room.':
        wallet.current.wish?'Your wish is safe. Change it with a heart.':'Choose a heart to save for one treasure.';
      const back=onReturn?'Results':'Courtyard';
      const scroll=find('.rr-grid')?.scrollTop||0;
      const nav=find('nav')?.scrollLeft||0;
      drag=null;journey++;
      dialog.setAttribute('aria-label',title);
      dialog.classList.toggle('rr-home',home);
      dialog.innerHTML=`<div class="rr-frame">
        <header>
          <button data-act="exit" aria-label="Return to ${back}">‹<span> ${back}</span></button>
          <h2>${home?building(true):night(0)}<span>${title}${home?'':`<small>${greeting}</small>`}</span></h2>
          <span class="rr-total">${coin} <b data-coin-total>${wallet.current.coins}</b></span>
          <button data-act="switch">${home?'Store':'My House'} ›</button>
        </header>
        ${wallet.session?'<div role="alert" class="rr-warning">Saving unavailable. Rewards and purchases last for this visit only.</div>':''}
        ${home?cottage():shop()}
      </div>`;
      if(home&&selected)find('[data-piece="'+selected.id+'"]')?.classList.add('chosen');
      if(!home)find('nav').scrollLeft=nav;
      const grid=find('.rr-grid');
      if(focus&&grid&&!focus.startsWith('[data-tab'))grid.scrollTop=scroll;
      const target=focus&&find(focus);
      if(target)target.focus({preventScroll:true});
      if(target?.matches('[data-tab],[data-item]'))target.scrollIntoView({block:'nearest',inline:'nearest'});
      if(home)welcomeSprout();
    }
    function browse(category,item){
      home=false;editing=false;group=category;showSet=false;
      selected=item||available()[0]||null;
      render('[data-tab="'+group+'"]');
    }
    function popup(title,html){
      const pop=document.createElement('dialog');
      pop.className='rr-pop';
      pop.setAttribute('aria-label',title);
      pop.innerHTML=`<h3>${title}</h3>${html}`;
      pop.onkeydown=e=>e.stopPropagation();
      pop.onclick=e=>{e.stopPropagation();if(e.target.closest('[data-dismiss]'))pop.close();};
      pop.onclose=()=>pop.remove();
      dialog.append(pop);pop.showModal();
      return pop;
    }
    function checkout(it){
      const balance=wallet.init().coins;
      if(owned(it)||balance<it.price){render();return;}
      const pop=popup('Bring home '+it.name+'?',`<div class="rr-icon">${icon(it)}</div>
        <p>${balance} − ${it.price} = ${balance-it.price} coins left</p>
        <button data-dismiss>Cancel</button> <button class="rr-action" data-confirm>Confirm purchase</button>`);
      const confirm=pop.querySelector('[data-confirm]');
      confirm.onclick=()=>{
        if(confirm.disabled||!pop.open||!active())return;
        confirm.disabled=true;
        const ok=wallet.buy(it.id,{equipNow:false,balance});
        pop.close();
        notice=ok?'Added to your collection!':'Balance changed. Check your coins.';
        if(['Affordable','Wished'].includes(group))group=it.group;
        render(ok?'[data-act="use"]':'[data-act="buy"]');
      };
    }
    function welcomeSprout(){
      if(room!=='House'||editing||!wallet.welcome())return;
      const stage=find('.rr-stage .rr-scene'),friend=stage.querySelector('.rr-pet');
      const lamp=wallet.current.placed.lamp;
      const near=lamp?.room==='House'?lamp:{x:77,y:86};
      if(near!==lamp)stage.insertAdjacentHTML('beforeend',`<span class="rr-guest-light" style="${styleAt(items.get('lamp'),near)}">${sprite(15)}</span>`);
      stage.append(friend);
      const x=near.x+(near.x>50?-13:13);
      friend.className='rr-welcome';
      friend.style.left=x+'%';friend.style.top=near.y+'%';
      const settle=()=>{friend.innerHTML=night(5);friend.classList.add('asleep');};
      find('.rr-hint').textContent='Welcome home, Sprout!';
      if(reduced){settle();return;}
      friend.animate([
        {left:'98%',top:'27%'},{left:'54%',top:'45%'},{left:'33%',top:'70%'},
        {left:'29%',top:'62%'},{left:'33%',top:'70%'},{left:'47%',top:'51%'},
        {left:x+'%',top:near.y+'%'}
      ],{duration:2700,easing:'ease-in-out'}).onfinish=settle;
    }
    function keepsakes(){
      const {salvage,wins}=wallet.init();
      const souvenirs=questKeys.map(i=>{
        const land=LANDS[i];
        return [land.icon,land.reward,`You earned this seal in ${land.land} by defeating ${land.name}.`];
      });
      for(const name of new Set([...salvage,...wins])){
        const memories=[];
        if(wins.includes(name))memories.push('You answered the flight quiz correctly.');
        if(salvage.includes(name))memories.push('You recovered a satellite for Moon Base.');
        souvenirs.push(['🪐',name,memories.join(' ')]);
      }
      const pop=popup('My keepsakes',`<div class="rr-souvenirs">${souvenirs.map(([art,name],i)=>
        `<button data-memory="${i}"><span aria-hidden="true">${art}</span>${name}</button>`).join('')}</div>
        <p role="status">${souvenirs.length?'Choose a keepsake to remember your adventure.':'Earn a seal in Rescue Rigby or recover a satellite on Neon Moon.'}</p>
        <button data-dismiss>Back to ${room}</button>`);
      pop.querySelectorAll('[data-memory]').forEach((btn,i)=>btn.onclick=()=>{
        pop.querySelector('p').textContent=souvenirs[i][2];
      });
    }
    function restPet(stage,id,pos){
      const petId=id==='chair'?'pixel':wallet.current.wear.pet;
      const hint=find('.rr-hint');
      if(!petId||!wallet.current.owned.includes(petId)){
        hint.textContent=id==='chair'?'A cozy spot for reading.':'The bed lights up. Bring a robot pet along for a nap!';
        stage.querySelector('.piece-'+id).classList.add('light-on');return;
      }
      const item=items.get(petId);
      const rest=document.createElement('span');
      rest.className='rr-nap';
      rest.style.left=pos.x+'%';
      rest.style.top=(pos.y-(id==='chair'?6:4))+'%';
      rest.innerHTML=(petId==='sprout'?night(5):icon(item))+'<b>Z z z</b>';
      if(petId===wallet.current.wear.pet)stage.querySelector('.rr-hero .rr-pet')?.setAttribute('hidden','');
      stage.append(rest);
      hint.textContent=`${item.name} is ${id==='chair'?'napping in the reading chair.':'curled up in the charging bed.'}`;
    }
    // Only the trip is temporary. A car parked in the garage stays there.
    function drive(it){
      const pop=popup('A spin in the yard',`<div class="rr-drive rr-scene" style="${roomImage('Yard')}">
        <div class="rr-cruiser">${hero({...wallet.current.wear,pet:null},'driver')}${icon(it)}</div>
        </div><p role="status">${reduced?'A sunny stop under the trees.':it.name+' is on the move!'}</p>
        <button data-dismiss>Back to ${room}</button>`);
      if(reduced)return;
      const car=pop.querySelector('.rr-cruiser');
      const lap=car.animate([
        {left:'82%',top:'85%',transform:'scale(1)'},
        {left:'18%',top:'86%',transform:'scale(1)',offset:.38},
        {left:'14%',top:'68%',transform:'scale(.55,.74)',offset:.46},
        {left:'19%',top:'59%',transform:'scale(-.66,.66)',offset:.54},
        {left:'79%',top:'59%',transform:'scale(-.66,.66)',offset:.86},
        {left:'85%',top:'69%',transform:'scale(-.4,.8)',offset:.93},
        {left:'82%',top:'85%',transform:'scale(1)'}
      ],{duration:4500,easing:'ease-in-out'});
      lap.onfinish=()=>{pop.querySelector('p').textContent='Back from your drive!';};
    }
    async function explore(id,point){
      const stage=find('.rr-stage .rr-scene'),actor=stage.querySelector('.rr-hero');
      const hint=find('.rr-hint'),step=++journey;
      const it=items.get(id),pos=wallet.current.placed[id];
      const [x,y]=pos?[pos.x+(pos.x>50?-1:1)*(it.width*.45+8),pos.y+3]:point;
      stage.querySelectorAll('.rr-nap,.rr-welcome,.rr-guest-light,.rr-burst').forEach(el=>el.remove());
      actor.querySelector('.rr-pet')?.removeAttribute('hidden');
      if(wallet.current.wear.pet&&!actor.querySelector('.rr-pet'))actor.insertAdjacentHTML('beforeend',pet());
      const from=actor.getBoundingClientRect(),area=stage.getBoundingClientRect();
      const left=(from.left+from.width/2-area.left)/area.width*100;
      const top=(from.bottom-area.top)/area.height*100;
      const dest={left:Math.min(82,Math.max(12,x))+'%',top:Math.min(97,Math.max(68,y))+'%'};
      actor.getAnimations().forEach(anim=>anim.cancel());
      Object.assign(actor.style,dest);
      if(!reduced){
        const ms=Math.max(240,Math.min(1050,Math.hypot(x-left,y-top)*15));
        actor.classList.add('rr-walking');
        const walk=actor.animate([{left:left+'%',top:top+'%'},dest],{duration:ms,easing:'ease-in-out'});
        try{await walk.finished;}catch{return;}
        if(step!==journey||!active())return;
        actor.classList.remove('rr-walking');
      }
      if(!it){hint.textContent='Tap something to explore.';return;}
      if(['lamp','planet','projector'].includes(id)){
        wallet.toggleLight(id);
        const light=wallet.current.lights[id]?'on':'off';
        notice=it.name+' turned '+light+'.';
        render('[data-piece="'+id+'"]');
        Object.assign(find('.rr-hero').style,dest);return;
      }
      if(id==='chair'||id==='bed'){restPet(stage,id,pos);return;}
      if(it.group==='Cars'){drive(it);return;}
      const actions={
        rug:'A shower of shooting stars!',
        globe:'Spin the globe. Where would you explore?',
        books:'A spellbook opens to a map of the stars.',
        sofa:'A soft seat for a story.',
        spring:'The stars in the fountain sparkle.',
        apple:'A bright apple from your tree!',
        bench:'A little rest in the sun.',
        moon:'A view from the Neon Moon flight deck.',
        peaks:'The sun rises over Panther Academy.'
      };
      hint.textContent=it.grows?(blooms(it,wallet.current)===3?'In full bloom!':`${blooms(it,wallet.current)} of 3 blossoms. Finish a round to grow another!`):actions[id]||it.name;
      const sparkle=document.createElement('div');
      sparkle.className='rr-burst';sparkle.style.left=pos.x+'%';sparkle.style.top=pos.y+'%';
      sparkle.setAttribute('aria-hidden','true');
      sparkle.textContent=it.grows?'✿ ❀ ✿':id==='apple'?'🍎':'✧ ✦ ✧';
      stage.append(sparkle);
    }
    function cottage(){
      const it=selected,pos=it&&wallet.current.placed[it.id],here=pos?.room===room;
      const list=catalog.filter(item=>owned(item)&&item.rooms?.includes(room));
      const hint=it?(it.wall?'Tap the wall to hang your art.':'Tap the floor or use the arrow keys.'):
        editing?'Choose a piece or drag it to move.':'Tap to walk. Try a piece of furniture!';
      return `${tabs(rooms,room)}
        <div class="rr-stage"><div class="rr-scene ${editing?'editing':''}" tabindex="0" aria-label="${room}. ${hint}" style="${roomImage(room)}">
          ${placed(room)}${hero(wallet.current.wear,'house-hero')}
          ${room==='Yard'&&!editing?'<button data-act="door" class="rr-door" aria-label="Enter the house">⌂</button>':''}
          ${it?`<div aria-hidden="true" class="rr-zone ${it.wall?'wall':''}"></div>`:''}
        </div></div>
        <div class="rr-controls">
          <button data-act="decorate" aria-pressed="${editing}">${editing?'Explore':'Decorate'}</button>
          <div role="status" class="rr-hint">${notice||hint}</div>
          ${editing?`<button data-act="undo" ${undo?'':'disabled'}>Undo</button>
            ${it?`<button data-act="${here?'pack':'put'}">${here?'Put away':pos?'Move here':'Place here'}</button>
            <button data-act="done">Done</button>`:'<button data-act="browse">Shop</button>'}`:
            '<button data-act="shelf">Keepsakes</button>'}
        </div>
        ${editing?`<section class="rr-grid rr-tray" aria-label="My things">${list.map(card).join('')||'Find something new in the store.'}</section>`:''}`;
    }
    function move(x,y){
      if(!selected||!editing)return;
      const id=selected.id;
      undo={id,pos:wallet.current.placed[id],room};
      wallet.place(id,room,x,y);
      notice='';render('.rr-scene');
    }
    function placeHere(){
      const points=selected.wall?[[50,48],[69,46],[31,46]]:[[54,87],[79,78],[32,78],[65,69],[42,96],[83,95]];
      const others=Object.entries(wallet.current.placed).filter(([id,p])=>
        p.room===room&&!!items.get(id).wall===!!selected.wall);
      const spot=points.find(([x,y])=>others.every(([id,p])=>
        Math.hypot(x-p.x,y-p.y)>(items.get(id).width+selected.width)*.4));
      move(...(spot||points[0]));
    }
    function coords(e){
      const r=find('.rr-scene').getBoundingClientRect();
      return [(e.clientX-r.left)*100/r.width,(e.clientY-r.top)*100/r.height];
    }
    function enterRoom(name,edit=false,it=null){
      home=true;room=name;editing=edit;selected=it;
      render(it?'.rr-scene':'[data-tab="'+room+'"]');
    }
    dialog.onclick=e=>{
      if(!active())return;
      const button=e.target.closest('button');
      notice='';
      if(!button){
        if(home&&e.target.closest('.rr-scene')){
          if(editing)move(...coords(e));else explore(null,coords(e));
        }
        return;
      }
      const {tab,item,piece,act,wish}=button.dataset;
      if(act==='collection'){showSet=!showSet;render('[data-act="collection"]');return;}
      if(act==='exit'){dialog.close();return;}
      if(act==='switch'){if(home)browse('Pets');else enterRoom(room);return;}
      if(tab){if(home)enterRoom(tab,editing);else browse(tab);return;}
      if(wish){
        const clear=wallet.current.wish===wish;
        wallet.wish(clear?null:wish);
        if(group==='Wished'&&clear)group=items.get(wish).group;
        showSet=false;selected=items.get(wish);
        if(clear)notice='Wish cleared.';
        render('[data-wish="'+wish+'"]');return;
      }
      if(piece&&editing&&selected&&!wallet.current.placed[selected.id]&&e.detail){
        move(...coords(e));return;
      }
      if(item||piece){
        if(piece&&!editing){explore(piece);return;}
        showSet=false;selected=items.get(item||piece);
        render(piece?'.rr-scene':'[data-item="'+item+'"]');return;
      }
      if(act==='door'){enterRoom('House');return;}
      if(act==='decorate'){enterRoom(room,!editing);return;}
      if(act==='shelf'){keepsakes();return;}
      if(act==='browse'){browse({House:'Furniture',Yard:'Garden',Garden:'Garden',Garage:'Cars'}[room]);return;}
      if(act==='undo'&&undo){
        const {id,pos}=undo;
        if(pos)wallet.place(id,pos.room,pos.x,pos.y);else wallet.pack(id);
        room=pos?.room||undo.room;undo=null;selected=null;
        notice='Move undone.';render('.rr-scene');return;
      }
      if(!selected)return;
      const id=selected.id;
      if(act==='buy'){checkout(selected);return;}
      if(act==='use'){
        if(selected.slot){
          wallet.equip(id);
          if(id==='sprout'&&worn(selected)&&wallet.current.welcome){enterRoom('House');return;}
          notice=worn(selected)?'Equipped!':'Unequipped.';
          render('[data-act="use"]');return;
        }
        enterRoom(wallet.current.placed[id]?.room||selected.rooms[0],true,selected);return;
      }
      if(act==='put'){placeHere();return;}
      if(act==='pack'){undo={id,pos:wallet.current.placed[id],room};wallet.pack(id);}
      selected=null;render('[data-item="'+id+'"]');
    };
    dialog.onpointerdown=e=>{
      const piece=e.target.closest('[data-piece]');
      if(!piece||!editing||e.button!==0||drag||!active())return;
      if(selected&&!wallet.current.placed[selected.id])return;
      const id=piece.dataset.piece;
      drag={piece,id,pointer:e.pointerId,start:coords(e),base:wallet.current.placed[id]};
      piece.setPointerCapture(e.pointerId);
    };
    dialog.onpointermove=e=>{
      if(!drag||drag.pointer!==e.pointerId)return;
      const [x,y]=coords(e),[sx,sy]=drag.start;
      if(!drag.next&&Math.hypot(x-sx,y-sy)<1)return;
      const it=items.get(drag.id);
      drag.next=wallet.placement(it,room,drag.base.x+x-sx,drag.base.y+y-sy);
      drag.piece.style.cssText=styleAt(it,drag.next);
    };
    dialog.onpointerup=e=>{
      if(!drag||drag.pointer!==e.pointerId||!active())return;
      const {id,next}=drag;drag=null;
      if(next){selected=items.get(id);move(next.x,next.y);}
    };
    dialog.onpointercancel=()=>{if(drag)render('.rr-scene');};
    dialog.onkeydown=e=>{
      if(!home||!active())return;
      const direction={ArrowLeft:[-2,0],ArrowRight:[2,0],ArrowUp:[0,-2],ArrowDown:[0,2]}[e.key];
      if(!direction)return;
      if(!editing&&e.target.matches('.rr-scene')){
        e.preventDefault();
        const actor=find('.rr-stage .rr-hero');
        explore(null,[(parseFloat(actor.style.left)||15)+direction[0]*3,(parseFloat(actor.style.top)||92)+direction[1]*2]);
        return;
      }
      if(!editing||!selected)return;
      e.preventDefault();
      const p=wallet.current.placed[selected.id];
      move((p?.x??54)+direction[0],(p?.y??(selected.wall?47:87))+direction[1]);
    };
    dialog.onclose=()=>{
      dialog.remove();renderAvatarPreview();
      onReturn?.();
      const keepFocus=opener.isConnected&&!opener.hidden&&(!opener.matches('.court-wish')||wallet.current.wish);
      const back=keepFocus?opener:document.querySelector(onReturn?'#summary-title':'.court-shop');
      back?.focus({preventScroll:true});
    };
    render();dialog.showModal();
  }
  return {open,building,coin,outfit,pet,mountArt,chooseBase,showWish,summary};
})();
