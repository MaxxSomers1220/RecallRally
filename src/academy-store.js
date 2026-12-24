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
    const sheets={
      'rr-sprite.sm-bots':'bots','rr-sprite.sm-goods':'goods','rr-scene.sm-suite,.sm-room':'suites',
      'sm-stage,.rr-canvas0':'marketMap','sm-stage.tall':'marketTall','sm-merchant':'keepers','sm-counter,.sm-postcard,.hero-preview-panel':'shops',
      'rr-building':'village','rr-sprite':'market','rr-night':'nights','rr-scene':'cottage','rr-peaks':'court','rr-moon':'moon'
    };
    for(const it of catalog)if(it.paint&&it.paint!=='marketMap')sheets['rr-'+it.id]=it.paint;
    style.textContent=Object.entries(sheets).map(([selector,key])=>
      `.${selector}{background-image:url("${ACADEMY_PAINT[key]}")}`).join('\n');
    document.head.append(style);
  }
  const building=house=>`<i aria-hidden="true" class="rr-building" style="background-position:${house?'right':'left'} center"></i>`;
  const sprite=index=>`<i class="rr-sprite sprite-${index}" aria-hidden="true" style="background-position:${(index%4)*100/3}% ${Math.floor(index/4)*100/3}%"></i>`;
  const svg=(view,paths)=>`<svg aria-hidden="true" viewBox="${view}" stroke-linecap="round" stroke-linejoin="round">${paths}</svg>`;
  function hat(id){
    const brim='<path d="M-73 2Q-6-19 71-4Q99 5 68 15Q-3 30-72 14Q-90 9-73 2" fill="#44356d"/>';
    const tone=items.get(id).tone;
    if(tone){
      const band='<path d="M-57-6Q0-24 57-6L54 7Q0-7-54 7Z" fill="#ffdf86"/>';
      const designs={
        ears:'<path d="M-56 3L-49-54L-9-15H9L49-54L56 3Z"/><path fill="#fff3c6" d="M-45-8L-43-36L-23-13M45-8L43-36L23-13"/>'+band,
        bow:'<path d="M0-16Q-60-66-49-16Q-61 24 0-6Q61 24 49-16Q60-66 0-16Z"/><circle cy="-12" r="12" fill="#ffc282"/>',
        tiara:'<path d="M-56-22L-31-9 -29-35 -12-22 0-56 12-22 29-35 31-9 56-22 49 7H-49Z"/>'+band+'<path fill="white" d="M0-32L10-10 0 0 -10-10Z"/>',
        topper:brim+'<path d="M-51 0L-60-51Q0-62 60-51L51 0Z"/>'+band,
        sailor:'<path d="M-51 1Q-90-41 0-48Q90-41 51 1Z"/><ellipse cy="3" rx="58" ry="10" fill="#fdf8db"/>'+band,
        laurel:Array.from({length:9},(_,i)=>`<ellipse rx="9" ry="16" transform="translate(${(i-4)*12} ${-22+Math.abs(i-4)*4}) rotate(${i<4?-45:45})"/>`).join(''),
        bee:'<path d="M-23-5L-42-34M23-5L42-34" stroke-width="7"/><circle cx="-42" cy="-39" r="11"/><circle cx="42" cy="-39" r="11"/>'+band
      };
      return `<g data-shop-hat="${id}" stroke="#592c37" stroke-width="3.3" fill="${tone}">${designs[id]}<path d="M-4-15L0-22 4-15 0-8Z" fill="#fffbb9" stroke="none"/></g>`;
    }
    const detail=id==='crown'?
      '<path d="M-54-26L-27-8 0-45 27-8 54-26 43 9Q0 18-43 9Z" fill="#f5ab31"/><path d="M-46-3Q0 6 46-3L43 9Q0 17-43 9Z" fill="#ffe385"/><path d="M0-29L12-7 0 8-12-7Z" fill="#18d2da"/><path d="M-5-9L0-19" stroke="white"/><g fill="#fff092"><circle cy="-43" r="6"/><circle cx="54" cy="-26" r="5"/><circle cx="-54" cy="-26" r="5"/></g>':
      id==='acorn'?
      '<path fill="#a84622" d="M-65 0Q-64-33-12-43L12-54 10-41Q65-34 66 3Z"/><path fill="#ffd079" d="M-62-5Q-1-29 63-5L61 11Q0-6-60 11Z"/><path fill="#86b548" d="M9-39Q28-64 48-53Q42-31 9-39Z"/><path stroke="#fca657" fill="none" d="M-43-19Q-35-30-19-34M-19-20L-7-35M14-20L9-34"/><circle cx="43" cy="-3" r="9" fill="#ec6936"/>':
      brim+'<path d="M-61 5Q-31-72 34-51L19-41 43-28 56 6Z" fill="#6656a3"/><path d="M-58-4Q-3-24 53-4L57 8Q0-6-62 9Z" fill="#2eaabe"/><path fill="#ffdc57" d="M0-34L6-19 23-18 10-8 14 9 0 0-14 9-11-8-22-18-6-19Z"/><path stroke="#d7b4ff" fill="none" d="M-36-25Q-12-52 17-49"/>';
    return `<g data-shop-hat="${id}" stroke="#502d31" stroke-width="3.6" stroke-linejoin="round">${detail}</g>`;
  }
  function wand(id){
    const gem=items.get(id);
    const color=gem.tone||{frost:'#75ddff',rose:'#ff709e',vine:'#55e5aa'}[id];
    const jewel=id==='rose'?'M0 23C-55-8-9-43 0-17C10-43 55-8 0 23Z':id==='vine'?'M0 21Q-42 12-38-21Q-13-21 0-3Q14-21 38-21Q41 13 0 21Z':'M0-34L9-11 28-15 18 1 27 16 8 12 0 30-8 12-27 16-18 1-28-15-9-11Z';
    return `<g data-shop-wand="${id}" stroke="#572e47" stroke-width="3" stroke-linejoin="round">
      <path d="M-6 12H6L4 117H-4Z" fill="#f8bf5d"/><path d="M-3 24V112" stroke="#fff9c9"/>
      <circle cy="114" r="7" fill="${color}"/><path d="M-8 48L8 38M-8 60L8 50M-8 72L8 62" stroke="#975a37"/>
      ${gem.glyph?`<circle r="32" fill="${color}"/><text y="16" text-anchor="middle" font-size="48" stroke-width="1" fill="#fff5b3">${gem.glyph}</text>`:`<path fill="${color}" d="${jewel}"/>`}<circle r="${gem.glyph?0:10}" fill="#ffe79f"/><circle r="${gem.glyph?0:5}" fill="white" stroke="none"/>
      <path d="M-30-24V-36M-36-30H-24M25 24V31M21 27H29" stroke="#ffe59a"/>
    </g>`;
  }
  function outfit(wear=wallet.current.wear){
    const {outfit,hat:cap,wand:staff}=wear;
    const colors={aurora:'#65ffe2',sunset:'#ffadd5',ember:'#ff9137'};
    const tone=colors[outfit]||items.get(outfit)?.colors?.[1],dye=outfit&&shadeFor(outfit,wear);
    return {
      look:{...items.get(outfit)?.look,...(dye?{outfitColor:dye}:{}),...items.get(staff)?.look,...(cap?{hoodUp:'down',ears:'none'}:{})},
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
  const collections={
    'Neon Moon Nights':['rug','planet','projector','bed','moon','sprout','eclipse','tiara','wishmoon'],
    'Briar Hollow':['velvet','hearth','lamp','peaks','flick','briar','laurel','clover'],
    'Sugarplum Stage':['dancer','piano','canopy','canvas8','mochi','sorbet','bow','lyre'],
    'Ocean Explorers':['fish','globe','scrolls','canvas6','bubbles','tide','sailor','cloud']
  };
  function lunarToy(n){
    const tone=['#ffb444','#ff886a','#b298ff','#63eeef','#fc8caf','#91c6ff'][n];
    const shapes=[
      '<circle r="19"/><g fill="none"><ellipse rx="49" ry="13" transform="rotate(24)"/><ellipse rx="39" ry="14" transform="rotate(-44)"/></g><circle cx="39" cy="23" r="8"/><circle cx="-24" cy="28" r="10" fill="#c4a3ff"/>',
      '<g transform="rotate(26)"><path d="M-15 6Q-39 13-30 41L0 22 30 41Q39 13 15 6"/><path fill="#eef5ff" d="M-14 27Q-28-17 0-52Q28-17 14 27Z"/><circle cy="-6" r="11"/><path d="M-9 27Q-5 40 0 48Q8 38 9 27"/></g>',
      '<path d="M-21-7L-34 39M-17-7L3 40M-17-7L-10 33" stroke="#ffc566" stroke-width="7"/><g transform="rotate(-26)"><rect x="-48" y="-21" width="60" height="14"/><rect x="-26" y="-30" width="66" height="32" rx="6"/><ellipse cx="40" cy="-14" rx="10" ry="22" fill="#77f2ff"/></g>',
      '<ellipse cy="11" rx="35" ry="15"/><path d="M-30 0Q-26-49 0-48Q26-49 30 0" fill="#88beff"/><ellipse rx="51" ry="15" fill="#8e79d7"/><path d="M-35 1H35" stroke="#ffeba5" stroke-width="8" stroke-dasharray="1 16"/>',
      '<path d="M-22 19Q-17-39 42-46L23-17 47-23Q29 13-22 19"/><circle cx="-17" cy="14" r="25" fill="#ffdd87"/><circle cx="-17" cy="14" r="12"/>',
      '<path d="M0-52L10-16 44-30 19 0 38 24 9 17 0 44 -9 17 -38 24 -19 0 -44-30 -10-16Z"/><circle r="12" fill="#fffabe"/>'
    ];
    return svg('-60 -60 120 120',`<g stroke="#422667" fill="${tone}" stroke-width="4"><ellipse cy="48" rx="35" ry="8" fill="#fac563"/>${shapes[n]}<path d="M-31-35h-16m8-8v16M29 28h16m-8-8v16" stroke="#ffec91"/></g>`);
  }
  function roomClass(room){
    return wallet.extension(room)?'sm-suite':'';
  }
  function shadeFor(item,wear){
    return wear.dye===undefined?wallet.current.shades[item]:wear.dye;
  }
  function icon(item){
    if(item.sheet)return `<i class="rr-sprite sm-${item.sheet}" aria-hidden="true" style="background-position:${item.index%4*100/3}% ${Math.floor(item.index/4)*100/3}%"></i>`;
    if(item.orbit!=null)return lunarToy(item.orbit);
    if(item.unlock)return `<i aria-hidden="true" class="rr-painting sm-room" style="${roomImage(item.unlock)}"></i>`;
    if(item.night)return night(item.night);
    if(Number.isInteger(item.art))return sprite(item.art);
    if(item.slot==='hat')return svg('-91 -90 182 182',`<g transform="translate(0 17)">${hat(item.id)}</g>`);
    if(item.slot==='wand')return svg('-85 -85 170 170',`<g transform="rotate(34) translate(0 -44)">${wand(item.id)}</g>`);
    if(item.slot==='outfit'){
      const colors=item.colors||{aurora:['#17578a','#3bd9ce'],sunset:['#ad3264','#efa34d'],ember:['#a33832','#ff8846']}[item.id];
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
    const i=wallet.extension(room)?.suite??rooms.indexOf(room);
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
    const banner=root.querySelector('.summary-hero');
    banner.style.setProperty('--room-art','url("'+HOME_HUB_ART[game.mode]+'")');
    const panel=document.createElement('section');
    panel.className='rr-earnings';
    root.querySelector('.summary-hero').after(panel);
    const profile=RallyLearning.activeProfile().id;
    function refresh(){
      if(RallyLearning.activeProfile().id!==profile){panel.remove();return;}
      const data=wallet.init(),it=items.get(data.wish);
      banner.querySelector('.summary-icon').innerHTML=hero(data.wear,'results');
      const text=finished?`${correct} for answers + 10 for finishing = ${correct+10} coins.`:
        `${correct} coin${correct===1?'':'s'} for answers.`;
      panel.innerHTML=`${coin}<div><strong>${text} You now have ${data.coins}.</strong>
        ${it?`<div>${goalText(it,data.coins)}</div>`:''}</div>
        ${it?`<button class="rr-progress"></button><button class="primary">Visit ${it.name}</button>`:
          finished?'<button class="secondary" data-dream>Dream Book</button>':''}`;
      if(!it){
        const dream=panel.querySelector('[data-dream]');
        if(dream)dream.onclick=()=>open(false,dream,null,refresh,'dream');
        return;
      }
      const badge=panel.querySelector('.rr-progress'),visit=panel.querySelector('.primary');
      showWish(badge,data);
      badge.onclick=visit.onclick=()=>open(false,visit,it.id,refresh);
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
  function open(home,opener,initial,onReturn,shopId){
    const dialog=document.createElement('dialog'),profile=RallyLearning.activeProfile().id;
    dialog.className='rr-shop';
    document.body.append(dialog);
    wallet.init();
    const find=selector=>dialog.querySelector(selector);
    const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
    let selected=home?null:items.get(initial)||catalog[0],group=selected?.group||'Pets',room='House';
    let notice='',editing=false,drag=null,undo=null,showSet=false;
    const marketVisit=!!opener.closest('.sm-map');
    let vendor=Number.isInteger(shopId)?shopId:initial?selected.shop:null;
    let book=shopId==='dream',page='Favorites',category='',cheapest=false;
    let theme=Object.keys(collections)[0];
    const fitting={},dyes={};
    if(vendor!=null&&!initial){
      selected=catalog.find(it=>it.shop===vendor);group=selected.group;
    }
    let journey=0;
    const owned=it=>wallet.current.owned.includes(it.id);
    const worn=it=>it.slot&&wallet.current.wear[it.slot]===it.id;
    function active(){
      if(!dialog.open)return false;
      if(profile===RallyLearning.activeProfile().id)return true;
      dialog.close();return false;
    }
    // Only cross-screen visits belong in the trail. Keep a reference to the
    // item and the view, never a copy of a child's wallet or furniture.
    const trail=[];
    let filter='All';
    const stockFilters=['All','Can buy','Saved','Owned'];
    function stock(){
      const list=catalog.filter(it=>it.shop===vendor&&(
        filter==='All'||(filter==='Owned'?owned(it):filter==='Saved'?
          wallet.current.favorites.includes(it.id):!owned(it)&&it.price<=wallet.current.coins)));
      return cheapest?list.sort((a,b)=>a.price-b.price):list;
    }
    function remember(){
      const focus=document.activeElement;
      const key=focus&&dialog.contains(focus)?Object.keys(focus.dataset)[0]:null;
      trail.push({home,book,vendor,selected,group,room,editing,showSet,page,category,theme,cheapest,filter,
        title:home?'My House':book?'Dream Book':vendor==null?'All items':StarlightMarket.shops[vendor].short,
        focus:key?`[data-${key}="${CSS.escape(focus.dataset[key])}"]`:null,
        scroll:[...dialog.querySelectorAll('.rr-grid,nav,.sm-list,.sm-cover,.rr-tray')].map(el=>[el.scrollLeft,el.scrollTop])});
      if(trail.length>20)trail.shift();
    }
    function previous(){
      const view=trail.pop();
      ({home,book,vendor,selected,group,room,editing,showSet,page,category,theme,cheapest,filter}=view);
      notice='';
      render(view.focus);
      dialog.querySelectorAll('.rr-grid,nav,.sm-list,.sm-cover,.rr-tray').forEach((el,i)=>{
        if(view.scroll[i])el.scrollTo(...view.scroll[i]);
      });
    }
    function findShop(opener){
      StarlightMarket.guide(opener,home||book?null:vendor,it=>{
        if(!active())return;
        visit(it);
      });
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
      const specialty=!home&&vendor!=null;
      const heart=specialty?data.favorites.includes(it.id):hearted;
      const status=worn(it)?'Equipped':here||'Owned';
      return `<div class="rr-tile"><button class="rr-card" data-item="${it.id}" aria-pressed="${selected===it}">
        <span class="rr-icon">${icon(it)}</span><strong>${it.name}</strong>
        ${home?'':`<small>${owned(it)?'✓ '+status:coin+' '+it.price}</small>`}
        </button>${home||owned(it)?'':`<button class="rr-heart" data-${specialty?'save':'wish'}="${it.id}" aria-pressed="${heart}"
        aria-label="${specialty?(heart?'Remove favorite':'Favorite'):(hearted?'Clear wish for':'Pin wish for')} ${it.name}">${specialty?(heart?'♥':'♡'):(hearted?'★':'☆')}</button>`}</div>`;
    }
    function preview(it){
      const data=wallet.current,wear={...data.wear};
      if(it.slot)wear[it.slot]=it.id;
      const where=showSet?'House':data.placed[it.id]?.room||it.rooms?.[0]||'Yard';
      const samples={};
      if(!it.slot&&!it.unlock){
        const choices=showSet?Object.keys(collection):[it.id];
        for(const id of choices){
          const piece=items.get(id),point=collection[id]||[55,piece.wall?47:88];
          samples[id]=!showSet&&data.placed[id]||wallet.placement(piece,where,...point);
        }
      }
      const display=it.unlock?`<div class="sm-blueprint">${icon(it)}</div>`:it.slot?hero(wear,'shop-preview'):placed(where,samples,showSet);
      const use=it.unlock?'Enter room':it.slot?(worn(it)?'Unequip':it.id==='sprout'&&data.welcome?'Take Sprout home':'Equip now'):'Place now';
      const desc=showSet?'Neon Moon Nights · Each piece sold separately':it.detail||it.rooms?.join(' · ')||'Try it on your hero';
      const saved=data.favorites.includes(it.id);
      const progress=data.wish===it.id?goalText(it,data.coins):'';
      return `<section class="rr-preview" aria-label="Preview">
        <div class="rr-scene ${roomClass(where)}" style="${roomImage(where)}">${display}
          ${!it.night?`<button class="rr-set" data-act="visit">${shopFor(it).short} ›</button>`:''}
          ${it.night?`<button class="rr-set" data-act="collection" aria-pressed="${showSet}">${showSet?'Just this piece':'Preview full room'}</button>`:''}
        </div>
        <div class="rr-details">
          <h3>${it.name}</h3><p>${desc}</p>
          ${owned(it)?`<button class="rr-action" data-act="use">${use}</button>`:
          `<div class="rr-offer"><button data-save="${it.id}" aria-pressed="${saved}">${saved?'♥ Saved':'♡ Save'}</button>
          <button class="rr-action" data-act="buy" ${data.coins<it.price?'disabled':''}>Buy for ${coin} ${it.price}</button></div>`}
          <div class="rr-note" role="status">${notice||progress||(!owned(it)&&data.coins<it.price?goalText(it,data.coins):
            owned(it)?'In your collection':'Tap ☆ to pin a goal.')}</div>
        </div>
      </section>`;
    }
    function shop(){
      const list=available();
      if(!list.includes(selected))selected=list[0]||null;
      const filters=['Affordable','Wished','Owned'];
      const prompt=group==='Wished'?'Tap ☆ on an item to pin a goal.':group==='Affordable'?'Earn coins by playing a round.':'Your purchases will appear here.';
      return `${tabs([...groups.filter(g=>g!=='Owned'),'Moon Nights'],group)}
        <div class="rr-filter"><strong>${group==='Moon Nights'?'Neon Moon Nights':group}</strong>${filters.map(f=>
          `<button data-tab="${f}" aria-pressed="${group===f}">${f==='Wished'?'★ Pinned':f}</button>`).join('')}</div>
        <div class="rr-store-main">${list.length?`<div class="rr-grid">${list.map(card).join('')}</div>${preview(selected)}`:
          `<div class="rr-empty">${night(0)}${prompt}<button data-tab="Pets">Browse pets</button></div>`}</div>`;
    }
    const shopFor=it=>StarlightMarket.shops[it.shop];
    const trials=['Play fetch','Dressing room','Cast a spell','Explore room','Design garden','Test drive','Moon display','Frame art','Take a tour'];
    const previewWear=it=>({...wallet.current.wear,...fitting,...(it.slot?{[it.slot]:it.id}:{}),dye:dyes[it.slot==='outfit'?it.id:fitting.outfit]});
    function boutique(){
      const data=wallet.current,keeper=StarlightMarket.shops[vendor],list=stock();
      const controls=`<div class="sm-browse" role="group" aria-label="Filter and sort shop">
        ${stockFilters.map(f=>`<button data-stock="${f}" aria-pressed="${filter===f}">${f}</button>`).join('')}
        <button data-act="price" aria-pressed="${cheapest}">${cheapest?'✓ ':''}Cheapest</button></div>`;
      if(!list.length){
        const hint=filter==='Saved'?'Tap a heart to save a favorite.':filter==='Owned'?'No purchases here yet.':
          'Keep saving! You can still try everything for free.';
        return `<div class="sm-interior" style="--tint:${keeper.tone}">
          <div class="sm-counter" style="${StarlightMarket.sheet(vendor)}">
            <div class="sm-speech"><b>${keeper.keeper}</b>${hint}</div>${StarlightMarket.merchant(vendor)}
          </div>
          <section class="sm-stock">${controls}<div class="sm-empty">
            <strong role="status">No matches in this shop</strong>
            <button class="rr-action" data-stock="All">Show everything</button>
          </div></section></div>`;
      }
      if(!list.includes(selected))selected=list[0];
      const it=selected;
      const pinned=data.wish===it.id;
      const wear=it.slot&&it.slot!=='pet';
      const action=it.unlock?'Enter room':it.slot?(worn(it)?'Unequip':it.id==='sprout'&&data.welcome?'Take Sprout home':'Equip now'):'Place now';
      const offer=owned(it)?`<button data-act="use" class="rr-action">${action}</button>`:
        `<button data-act="pin" aria-pressed="${pinned}">${pinned?'Unpin':'Pin goal'}</button>
          <button data-act="buy" class="rr-action" ${data.coins<it.price?'disabled':''}>Buy for ${coin} ${it.price}</button>`;
      return `<div class="sm-interior" style="--tint:${keeper.tone}">
        <div class="sm-counter" style="${StarlightMarket.sheet(it.shop)}">
          <div class="sm-speech"><b>${keeper.keeper}</b>${keeper.line}</div>
          ${StarlightMarket.merchant(it.shop)}
          <div class="sm-feature ${wear?'sm-fitting':''}">${wear?hero(previewWear(it),'fitting'):icon(it)}</div>
          <button data-act="trial">✦ ${trials[it.shop]}</button>
        </div>
        <section class="sm-stock" aria-label="Shop display">
          ${controls}
          <div class="rr-grid" aria-label="${list.length} treasures">${list.map(card).join('')}</div>
          <section class="rr-preview sm-check" aria-label="Preview">
            <div class="sm-stepper">
              ${list.length>1?'<button data-step="-1" aria-label="Previous item">‹</button>':''}
              <div><h3>${it.name}</h3> ${list.length>1?`<small>${list.indexOf(it)+1} / ${list.length}</small>`:''}
                <div class="rr-note" role="status">${notice||(!owned(it)&&(pinned||data.coins<it.price)?goalText(it,data.coins):it.detail||(owned(it)?'In your collection':`${data.coins} − ${it.price} = ${data.coins-it.price} coins left`))}</div></div>
              ${list.length>1?'<button data-step="1" aria-label="Next item">›</button>':''}
            </div>
            <div>${offer}</div>
          </section>
        </section>
      </div>`;
    }
    function stepItem(delta,fromKey=false){
      const list=stock();
      const next=list[(list.indexOf(selected)+delta+list.length)%list.length];
      if(vendor===1&&selected.slot)fitting[selected.slot]=selected.id;
      selected=next;notice='';
      const selector='[data-item="'+next.id+'"]';
      render(fromKey?selector:'[data-step="'+delta+'"]');
      if(!fromKey)find(selector).scrollIntoView({block:'nearest'});
    }
    function visit(it){
      if(book||home||vendor!==it.shop)remember();
      filter='All';
      vendor=it.shop;book=false;home=false;showSet=false;editing=false;selected=it;group=it.group;
      render('[data-item="'+it.id+'"]');
    }
    function design(ids){
      const wear={...wallet.current.wear},layout={};
      let n=0;
      for(const id of ids){
        const it=items.get(id);
        if(it.slot)wear[it.slot]=id;
        else layout[id]=wallet.placement(it,'House',...(it.wall?[50,47]:[[46,83],[76,77],[27,73],[61,96],[85,96]][n++]));
      }
      return placed('House',layout,true)+hero(wear,'design');
    }
    function journal(){
      const data=wallet.current,saved=data.favorites.map(id=>items.get(id)),goal=items.get(data.wish);
      const sum=list=>list.reduce((total,it)=>total+(owned(it)?0:it.price),0);
      const total=sum(saved);
      const looks=page==='Looks',designIds=looks?collections[theme]:data.plan;
      const list=looks?designIds.map(id=>items.get(id)):(page==='Treasures'?[...data.owned].reverse().map(id=>items.get(id)):page==='Design'?data.plan.map(id=>items.get(id)):saved)
        .filter(i=>!category||category===i.group);
      const left=total-data.coins;
      const label=looks?'To collect':page==='Treasures'?'Owned':page==='Design'?'Design cost':'On this page';
      const rows=list.map(it=>{
        const chosen=data.plan.includes(it.id),pin=it===goal;
        const favorited=data.favorites.includes(it.id);
        return `<li><button data-visit="${it.id}"><span class="rr-thumb">${icon(it)}</span>
          <span>${it.name}<small>${it.group} · ${owned(it)?'Owned':it.price+' coins'}</small></span></button>
          ${looks?owned(it)?'':`<button data-favorite="${it.id}" aria-pressed="${favorited}">${favorited?'♥ Saved':'♡ Save'}</button>`:it.slot||it.rooms?.includes('House')?`<button data-plan="${it.id}" aria-pressed="${chosen}" aria-label="${chosen?'Remove from':'Add to'} design · ${it.name}">${chosen?'✓ Design':'+ Design'}</button>`:''}
          ${looks||owned(it)?'':`<button data-goal="${it.id}" aria-pressed="${pin}" aria-label="${pin?'Unpin':'Pin'} ${it.name}">${pin?'Pinned':'Pin'}</button>
          <button data-remove="${it.id}" aria-label="Remove ${it.name} from favorites">×</button>`}</li>`;
      }).join('');
      return `<section class="sm-book"><div class="sm-cover">
        <h3>${looks?theme:'My dream room &amp; outfit'}</h3>
        <div class="rr-scene" style="${roomImage('House')}">${design(designIds)}</div>
        <p>${looks?'Try the full look. Choose each piece separately.':data.plan.length?`My design · ${sum(data.plan.map(id=>items.get(id)))} coins to finish`:'Tap + Design by a favorite or treasure to try it here.'}</p>
        ${goal?`<button class="sm-goal" data-visit="${goal.id}"><span class="rr-thumb">${icon(goal)}</span><span>${goalText(goal,data.coins)}<progress max="${goal.price}" value="${Math.min(data.coins,goal.price)}"></progress></span></button>`:'<p>Pin one favorite to follow it after practice.</p>'}
        <p class="sm-budget">All favorites · ${total} coins<br>${left>0?`${left} more to save`:`${-left} coins left after buying all`}</p>
      </div>
      <div class="sm-pages">
        <nav aria-label="Dream Book">${['Favorites','Design','Looks','Treasures'].map(name=>`<button data-page="${name}" aria-pressed="${page===name}">${name}</button>`).join('')}</nav>
        <div class="sm-index">${looks?`<select aria-label="Preview collection">${Object.keys(collections).map(name=>`<option ${theme===name?'selected':''}>${name}</option>`).join('')}</select>`:
          `<select aria-label="Filter by category"><option value="">All categories</option>${groups.filter(g=>g!=='Owned').map(g=>`<option ${category===g?'selected':''}>${g}</option>`).join('')}</select>`}
        <strong>${label} · ${page==='Treasures'?list.length:sum(list)+' coins'}</strong></div>
        <ul class="sm-list">${rows||`<li>${category?'No items in this category.':page==='Design'?'Choose a favorite or treasure to start your design.':page==='Treasures'?'Your purchases will appear here.':'Tap a heart in any shop to save a favorite.'}
          ${category?`<button data-page="${page}">All categories</button>`:'<button data-act="find">Find a shop</button>'}</li>`}</ul>
        <output>${notice||(looks?'Saving a favorite leaves your own design in place.':'Mix a hat, outfit, wand, pet, picture and up to five furnishings.')}</output>
        </div></section>`;
    }
    function bookEvent(button){
      const {visit:id,plan,remove,goal,favorite,page:next}=button.dataset;
      const y=find('.sm-list').scrollTop;
      if(id){visit(items.get(id));return;}
      if(next){page=next;category='';}
      if(plan&&!wallet.plan(plan))notice='Room full! Remove a furnishing to try another.';
      if(remove||favorite)wallet.favorite(remove||favorite);
      if(goal)wallet.wish(goal===wallet.current.wish?null:goal);
      render(favorite?'[data-favorite="'+favorite+'"]':next?'[data-page="'+page+'"]':plan?'[data-plan="'+plan+'"]':'[data-goal="'+(goal||remove)+'"]');
      if(!next)find('.sm-list').scrollTop=y;
    }
    dialog.onchange=e=>{
      if(!active()||!e.target.matches('.sm-index select'))return;
      if(page==='Looks')theme=e.target.value;else category=e.target.value;
      render('.sm-index select');
    };
    function tryItem(it){
      if(it.shop===5){drive(it);return;}
      const stageRoom=it.unlock?'Yard':it.shop===4?'Garden':'House';
      const captions=['Throw the ball','Next hat','Cast again','Rearrange','Next garden',null,'Rearrange','Change frame','Step inside'];
      const pop=popup(it.name+' · '+trials[it.shop],`<div class="rr-scene sm-trial" style="${roomImage(stageRoom)}" tabindex="0"></div>
        <div class="sm-options"></div><p role="status">Free preview</p>
        <button data-play class="rr-action">${captions[it.shop]}</button> <button data-dismiss>Done</button>`);
      const view=pop.querySelector('.sm-trial'),message=pop.querySelector('p'),play=pop.querySelector('[data-play]');
      let cycle=0;
      const actor=()=>hero(previewWear(it),'trial-hero');
      const animate=(el,frames,ms)=>{if(!reduced)el.animate(frames,{duration:ms,easing:'ease-in-out'});};
      if(it.shop===0||it.shop===2){
        view.innerHTML=actor();view.classList.add('sm-playground');
        const pal=it.shop===0;
        message.textContent=pal?it.name+' wants to play!':'Tap to try a little magic.';
        play.onclick=()=>{
          view.querySelectorAll('.sm-spell').forEach(el=>el.remove());
          if(pal){
            const friend=view.querySelector('.rr-pet');
            animate(friend,[{translate:'0 0'},{translate:'210% -15%',offset:.58},{translate:'190% -46%'},{translate:'0 0'}],1600);
            view.insertAdjacentHTML('beforeend','<i class="sm-spell sm-ball"></i>');
            animate(view.querySelector('.sm-ball'),[{left:'18%',top:'62%'},{left:'58%',top:'18%'},{left:'83%',top:'83%'},{left:'83%',top:'70%'},{left:'42%',top:'84%'}],1600);
            message.textContent=it.name+' brought it back! ♥';
          }else{
            for(let n=0;n<14;n++){
              const spark=document.createElement('i');spark.className='sm-spell';
              spark.textContent=it.glyph||({vine:'❧',frost:'❄',rose:'♥'}[it.id]);
              spark.style.color=it.tone||'#a7fcff';
              spark.style.left=(64+27*Math.sin(n*.45))+'%';spark.style.top=(36+28*Math.cos(n*.45))+'%';
              view.append(spark);
              animate(spark,[{left:'27%',top:'48%',opacity:.5},{opacity:1}],600+n*42);
            }
            message.textContent=it.name+' · '+(++cycle)+' spells cast';
          }
        };
        if(!pal)play.onclick();
      }else if(it.shop===1){
        const look=previewWear(it);
        pop.addEventListener('close',()=>{if(active())render('[data-act=trial]');});
        const paint=()=>{
          view.innerHTML=hero(look,'mirror');view.classList.add('sm-mirror');
          const dress=items.get(look.outfit),cap=items.get(look.hat);
          message.textContent=[dress?.name,cap?.name].filter(Boolean).join(' + ');
          const options=pop.querySelector('.sm-options');
          options.innerHTML=`<button data-swap>Next outfit</button>${dress?['original','pink','forest','ocean','indigo'].map(c=>`<button data-color="${c}" aria-pressed="${((look.dye===undefined?wallet.current.shades[dress.id]:look.dye)||'original')===c}">${c}</button>`).join(''):''}${dress&&owned(dress)?'<button data-apply>Keep color</button>':''}`;
        };
        const next=slot=>{
          const opts=catalog.filter(i=>i.slot===slot);
          look[slot]=opts[(opts.findIndex(i=>i.id===look[slot])+1)%opts.length].id;
          if(slot==='outfit')look.dye=dyes[look.outfit];
          paint();
        };
        pop.querySelector('.sm-options').onclick=e=>{
          if(!active())return;
          if(e.target.hasAttribute('data-swap'))next('outfit');
          if(e.target.dataset.color){
            look.dye=e.target.dataset.color==='original'?null:e.target.dataset.color;
            dyes[look.outfit]=look.dye;paint();
          }
          if(e.target.hasAttribute('data-apply')){
            wallet.shade(look.outfit,look.dye===undefined?wallet.current.shades[look.outfit]:look.dye);
            message.textContent='Color saved!';
          }
        };
        play.onclick=()=>next('hat');paint();
      }else if(it.unlock){
        const tour=()=>{
          const inside=cycle%2;
          view.classList.toggle('sm-suite',!!inside);
          view.style.cssText=roomImage(inside?it.unlock:'Yard');
          view.innerHTML=(inside?'':placed('Yard',{})+`<div class="sm-blueprint">${icon(it)}</div>`)+actor();
          message.textContent=inside?'Tap to walk around '+it.name+'.':'A new doorway in your yard';
          play.textContent=inside?'Back to yard':'Step inside';
        };
        play.onclick=()=>{cycle++;tour();};
        const walk=(x,y)=>{
          if(cycle%2)Object.assign(view.querySelector('.rr-hero').style,{left:Math.min(77,Math.max(0,x))+'%',bottom:Math.min(31,Math.max(2,y))+'%'});
        };
        view.onclick=e=>{
          const rect=view.getBoundingClientRect();
          walk((e.clientX-rect.left)*100/rect.width-11,(rect.bottom-e.clientY)*100/rect.height);
        };
        view.onkeydown=e=>{
          const actor=view.querySelector('.rr-hero'),k=e.key;
          if(!k.startsWith('Arrow'))return;
          e.preventDefault();walk((parseFloat(actor.style.left)||3)+(k==='ArrowRight'?7:k==='ArrowLeft'?-7:0),
            (parseFloat(actor.style.bottom)||7)+(k==='ArrowUp'?7:k==='ArrowDown'?-7:0));
        };
        tour();
      }else{
        const gallery=it.wall,settings=it.shop===4?['roses','arbor','swing']:it.shop===6?['rug','planet','projector']:['velvet','lamp','books'];
        const arrange=()=>{
          const samples={},spots=[[50,92],[19,78],[80,78],[67,70]];
          const pieces=gallery?[it.id]:[it.id,...settings.filter(id=>id!==it.id)];
          pieces.forEach((id,i)=>samples[id]=wallet.placement(items.get(id),stageRoom,...(gallery?[50,51]:spots[(i+cycle)%4])));
          view.innerHTML=placed(stageRoom,samples,!gallery)+actor();
          if(gallery){
            const art=view.querySelector('.piece-'+it.id+' i');
            art.style.borderColor=['#fad188','#aadffc','#ed9397'][cycle%3];
            message.textContent=['Gold','Silver','Rose'][cycle%3]+' frame · preview';
          }else message.textContent='Try a layout · pieces sold separately';
        };
        play.onclick=()=>{cycle++;arrange();};
        arrange();
      }
    }
    function render(focus){
      const inside=!home&&!book&&vendor!=null;
      const title=home?'My House':book?'Dream Book':inside?StarlightMarket.shops[vendor].name:'All items';
      dialog.classList.toggle('sm-vendor',inside);
      dialog.classList.toggle('sm-journal',book);
      const greeting=group==='Moon Nights'?'Tap a treasure to try it in your room.':
        'Tap ☆ to pin a goal or ♡ Save to add a favorite.';
      const back=marketVisit?'Market':opener.closest('.rr-village')?'Village':onReturn?'Results':'Courtyard';
      const last=trail.at(-1);
      const scroll=find('.rr-grid')?.scrollTop||0;
      const nav=find('nav')?.scrollLeft||0;
      drag=null;journey++;
      dialog.setAttribute('aria-label',title);
      dialog.classList.toggle('rr-home',home);
      dialog.innerHTML=`<div class="rr-frame">
        <header>
          ${last?`<button data-act="back" aria-label="Back to ${last.title}">‹ <span>${last.title}</span></button>`:''}
          <button data-act="exit" aria-label="Return to ${back}">${last?'':'‹ '}${back}</button>
          <h2>${inside||book?'':home?building(true):night(0)}<span>${title}${home||inside||book?'':`<small>${greeting}</small>`}</span></h2>
          <span class="rr-total">${coin} <b data-coin-total>${wallet.current.coins}</b></span>
          <button data-act="guide" aria-label="Find a shop" aria-haspopup="dialog">Shops</button>
          ${home||book||last?.book?'':'<button class="sm-journal-btn" data-act="book">Dream Book</button>'}
          ${inside||book?'':`<button data-act="switch">${home?'All items':'My House'} ›</button>`}
        </header>
        ${wallet.session?'<div role="alert" class="rr-warning">Saving unavailable. Rewards and purchases last for this visit only.</div>':''}
        ${home?cottage():book?journal():inside?boutique():shop()}
      </div>`;
      if(home&&selected)find('[data-piece="'+selected.id+'"]')?.classList.add('chosen');
      if(find('nav'))find('nav').scrollLeft=nav;
      const grid=find('.rr-grid');
      if(focus&&grid&&!focus.startsWith('[data-tab')&&!focus.startsWith('[data-stock')&&focus!=='[data-act="price"]')grid.scrollTop=scroll;
      const target=focus&&find(focus);
      if(dialog.open)(target||find('[data-act="back"],[data-act="exit"]')).focus({preventScroll:true});
      if(target?.matches('[data-tab],[data-item]'))target.scrollIntoView({block:'nearest',inline:'nearest'});
      if(home)welcomeSprout();
    }
    function browse(category){
      if(home||book)remember();
      vendor=null;book=false;home=false;editing=false;group=category;showSet=false;
      selected=available()[0]||null;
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
        if(ok&&dyes[it.id])wallet.shade(it.id,dyes[it.id]);
        pop.close();
        notice=ok?'Added to your collection!':'Balance changed. Check your coins.';
        if(['Affordable','Wished'].includes(group))group=it.group;
        if(ok&&filter!=='All')filter='Owned';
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
        <button data-dismiss>Back to ${home?room:'shop'}</button>`);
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
    function magic(stage,it,piece,actor,hint){
      // Effects are transient. A toy never changes the coordinates of a saved piece.
      const actions={
        rest:['Time for a rest…','Z z z'],chime:['The clock strikes three!','♫  ♫  ♫'],
        music:['A little concert!','♪ ♫ ♬'],glow:['A cozy glow.','✦  ✧'],
        story:['Once upon a time, a tiny knight found a star…','✧ ✧ ✧'],
        bubble:['A trail of bubbles!','○ ◌ ◯'],run:['Off we go!','✧  ✦  ✧'],
        sky:['Look up at the stars!','☆ ✧ ✩'],spin:['Around the sun!','☀'],swing:['Back and forth!','✿ ❀ ✿']
      };
      const [line,stars]=actions[it.action]||[];
      if(!line)return;
      hint.textContent=line;
      if(it.action==='sky'){
        let skyView=stage.querySelector('.sm-starfield');
        if(skyView)skyView.remove();
        else stage.insertAdjacentHTML('afterbegin',`<div class="rr-sky sm-starfield">${sky}</div>`);
      }
      if(it.action==='glow')piece.classList.toggle('light-on');
      if(it.action==='music'||it.action==='chime'){
        for(const delay of [0,250,500])setTimeout(()=>{if(stage.isConnected)tone('correct');},delay);
      }
      if(!reduced){
        const movement={
          run:[{translate:'0'},{translate:(wallet.current.placed[it.id].x>50?'-110%':'110%')+' -24%'},{translate:'0'}],
          spin:[{rotate:'0deg'},{rotate:'360deg'}],swing:[{rotate:'0deg'},{rotate:'9deg'},{rotate:'-9deg'},{rotate:'0deg'}]
        };
        const target=it.action==='rest'?actor:piece.firstElementChild;
        target.animate(movement[it.action]||[{scale:'1'},{scale:'1.12'},{scale:'1'}],{duration:1100,easing:'ease-in-out'});
      }
      return stars;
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
      sparkle.textContent=magic(stage,it,stage.querySelector('.piece-'+id),actor,hint)||(it.grows?'✿ ❀ ✿':id==='apple'?'🍎':'✧ ✦ ✧');
      if(it.wall){
        popup(it.name,`<div class="sm-art">${icon(it)}</div><button data-dismiss>Back to ${room}</button>`);
      }
      stage.append(sparkle);
    }
    function cottage(){
      const it=selected,pos=it&&wallet.current.placed[it.id],here=pos?.room===room;
      const additions=catalog.filter(item=>item.unlock&&owned(item));
      const list=catalog.filter(item=>owned(item)&&wallet.fits(item,room));
      const hint=it?(it.wall?'Tap the wall to hang your art.':'Tap the floor or use the arrow keys.'):
        editing?'Choose a piece or drag it to move.':'Tap to walk. Try a piece of furniture!';
      return `${tabs([...rooms,...additions.map(i=>i.unlock)],room)}
        <div class="rr-stage"><div class="rr-scene ${roomClass(room)} ${editing?'editing':''}" tabindex="0" aria-label="${room}. ${hint}" style="${roomImage(room)}">
          ${placed(room)}${hero(wallet.current.wear,'house-hero')}
          ${room==='House'&&!editing?Lakeside.fridgeButton:''}
          ${room==='Yard'&&!editing?'<button data-act="door" class="rr-door" aria-label="Enter the house">⌂</button>':''}
          ${room==='Yard'&&!editing?`<div class="sm-portals">${additions.map(a=>`<button data-tab="${a.unlock}" title="${a.name}" aria-label="Visit ${a.name}">${icon(a)}</button>`).join('')}</div>`:''}
          ${it?`<div aria-hidden="true" class="rr-zone ${it.wall?'wall':''}"></div>`:''}
        </div></div>
        <div class="rr-controls">
          <button data-act="decorate" aria-pressed="${editing}">${editing?'Explore':'Decorate'}</button>
          <div role="status" class="rr-hint">${notice||hint}</div>
          ${editing?`<button data-act="undo" ${undo?'':'disabled'}>Undo</button>
            ${it?`<button data-act="${here?'pack':'put'}">${here?'Put away':pos?'Move here':'Place here'}</button>
            <button data-act="done">Done</button>`:'<button data-act="browse">Shop</button>'}`:
            `${wallet.current.wear.pet?'<button data-act="pet">Play</button>':''}<button data-act="shelf">Keepsakes</button>`}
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
      if(!home)remember();
      book=false;home=true;room=name;editing=edit;selected=it;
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
      if(act==='back'){previous();return;}
      if(act==='guide'||act==='find'){findShop(button);return;}
      if(act==='book'){
        remember();book=true;render('[data-page="'+page+'"]');
        return;
      }
      if(book){bookEvent(button);return;}
      if(button.dataset.stock||act==='price'){
        if(act==='price')cheapest=!cheapest;
        else filter=button.dataset.stock;
        selected=stock()[0]||selected;
        render(act==='price'?'[data-act="price"]':'[data-stock="'+filter+'"]');
        return;
      }
      if(button.dataset.step){stepItem(+button.dataset.step);return;}
      if(act==='trial'){tryItem(selected);return;}
      if(act==='pet'){tryItem(items.get(wallet.current.wear.pet));return;}
      if(act==='visit'){visit(selected);return;}
      if(act==='pin'){
        wallet.wish(selected.id===wallet.current.wish?null:selected.id);
        notice=wallet.current.wish?goalText(selected,wallet.current.coins):'Goal unpinned. Still saved in your Dream Book.';
        render('[data-act="pin"]');return;
      }
      if(button.dataset.save){
        const id=button.dataset.save;
        selected=items.get(id);
        if(group==='Wished'&&wallet.current.wish===id)group=selected.group;
        showSet=false;wallet.favorite(id);notice=wallet.current.favorites.includes(id)?'Saved in your Dream Book.':'Removed from favorites.';
        render('[data-save="'+id+'"]');return;
      }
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
        if(!home&&vendor===1&&selected?.slot)fitting[selected.slot]=selected.id;
        showSet=false;selected=items.get(item||piece);
        render(piece?'.rr-scene':'[data-item="'+item+'"]');return;
      }
      if(act==='door'){enterRoom('House');return;}
      if(act==='decorate'){enterRoom(room,!editing);return;}
      if(act==='fridge'){Lakeside.open(button,'fridge');return;}
      if(act==='shelf'){keepsakes();return;}
      if(act==='browse'){browse({House:'Furniture',Yard:'Garden',Garden:'Garden',Garage:'Cars'}[room]||'Furniture');return;}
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
        if(selected.unlock){enterRoom(selected.unlock);return;}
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
    dialog.oncancel=e=>{
      if(e.target===dialog&&trail.length){e.preventDefault();if(active())previous();}
    };
    dialog.onkeydown=e=>{
      e.stopPropagation();
      if(!active()||find('.rr-pop[open]'))return;
      if(!home){
        if(vendor!=null&&!book&&e.target.matches('[data-item],[data-step]')&&
            (e.key==='ArrowLeft'||e.key==='ArrowRight')&&!e.altKey&&!e.metaKey&&!e.ctrlKey){
          e.preventDefault();stepItem(e.key==='ArrowLeft'?-1:1,true);
        }
        return;
      }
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
      const back=keepFocus?opener:document.querySelector(marketVisit?'[data-sm=guide]':onReturn?'#summary-title':'.court-shop');
      back?.focus({preventScroll:true});
    };
    render();dialog.showModal();
    if(initial)find('[data-item="'+initial+'"]')?.scrollIntoView({block:'nearest'});
  }
  return {open,icon,building,coin,outfit,pet,mountArt,chooseBase,showWish,summary};
})();
