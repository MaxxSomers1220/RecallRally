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
    const sheets={'rr-building':'village','rr-sprite':'market','rr-scene':'cottage','rr-peaks':'court','rr-moon':'moon'};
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
  function icon(item){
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
  function styleAt(item,pos){
    return `width:${item.width}%;left:${pos.x}%;top:${pos.y}%;z-index:${Math.round(pos.y)}`;
  }
  function placed(room){
    return Object.entries(wallet.current.placed).map(([id,pos])=>{
      if(pos.room!==room)return '';
      const it=items.get(id);
      return `<button type="button" class="rr-piece" data-piece="${id}" style="${styleAt(it,pos)}" aria-label="Move ${it.name}">${icon(it)}</button>`;
    }).join('');
  }
  function open(home,opener){
    const dialog=document.createElement('dialog');
    dialog.className='rr-shop';
    document.body.append(dialog);
    let group=home?'Owned':'Pets',room='House',selected=home?null:catalog[0],notice='',drag=null;
    const find=selector=>dialog.querySelector(selector);
    const owned=item=>wallet.current.owned.includes(item.id);
    const worn=item=>item.slot&&wallet.current.wear[item.slot]===item.id;
    const available=()=>group==='Owned'?wallet.current.owned.map(id=>items.get(id)):catalog.filter(it=>it.group===group);
    function roomItems(){
      return catalog.filter(item=>item.rooms?.includes(room)&&owned(item));
    }
    function tabs(labels,value){
      return `<nav aria-label="${home?'Home spaces':'Store categories'}">${labels.map(label=>
        `<button data-tab="${label}" aria-pressed="${label===value}">${label}</button>`).join('')}</nav>`;
    }
    function card(it){
      const pos=wallet.current.placed[it.id];
      const state=worn(it)?'Equipped':pos?pos.room:'Owned';
      return `<button class="rr-card" data-item="${it.id}" aria-pressed="${it===selected}">
        <span class="rr-icon">${icon(it)}</span>
        <strong>${it.name}</strong>
        <small>${owned(it)?'✓ '+state:coin+' '+it.price}</small>
      </button>`;
    }
    function shelf(){
      const list=available();
      if(!list.length)return '<div class="rr-empty">Your collection will appear here. Choose a category to start exploring.</div>';
      return list.map(card).join('');
    }
    function preview(it){
      if(!it)return '';
      const data=wallet.current,wear={...data.wear};
      if(it.slot)wear[it.slot]=it.id;
      const where=it.rooms?.[0]||'Yard',gap=it.price-data.coins;
      const pos=wallet.position(it,where,55,it.wall?47:87);
      const display=it.slot?hero(wear,'shop-preview'):
        `<span class="rr-sample" style="${styleAt(it,pos)}">${icon(it)}</span>`;
      const use=it.slot?(worn(it)?'Unequip':it.slot==='pet'?'Take along':'Equip'):'Place in '+where;
      const describe=it.detail?it.detail+' · Follows your hero':it.rooms?it.rooms.join(' · '):'Try it on your hero';
      return `<section class="rr-preview" aria-label="Preview">
        <div class="rr-scene" style="${roomImage(where)}">${display}</div>
        <div class="rr-details">
          <h3>${it.name}</h3><p>${describe}</p>
          ${owned(it)?`<button class="rr-action" data-act="use">${use}</button>`:
          `<button class="rr-action" data-act="buy" ${gap>0?'disabled':''}>${it.slot?'Buy & equip':'Buy for'} ${coin} ${it.price}</button>`}
          <div class="rr-note" role="status">${notice||(!owned(it)&&gap>0?'Earn '+gap+' more coin'+(gap===1?'':'s'):owned(it)?'In your collection':'')}</div>
        </div>
      </section>`;
    }
    function shop(){
      return `${tabs(groups,group)}
        <div class="rr-store-main"><div class="rr-grid">${shelf()}</div>${preview(selected)}</div>
        <footer>Earn 1 coin per correct answer and 10 for each seal or completed round.</footer>`;
    }
    function cottage(){
      const it=selected,pos=it&&wallet.current.placed[it.id],here=pos?.room===room;
      const instruction=it?(it.wall?'Tap the wall to hang your art.':'Tap a spot to place your item.'):'Select an item or drag it to move it.';
      const list=roomItems();
      return `${tabs(rooms,room)}
        <div class="rr-home-main">
          <div class="rr-stage">
            <div class="rr-scene ${it?'editing':''}" tabindex="0" aria-label="${room}. ${instruction} Arrow keys move the selected item." style="${roomImage(room)}">
              ${placed(room)}${hero(wallet.current.wear,'house-hero')}
              ${it?`<div aria-hidden="true" class="rr-zone ${it.wall?'wall':''}"></div>`:''}
            </div>
          </div>
          <section class="rr-inventory">
            <div class="rr-line"><h3>${it?it.name:'My things'}</h3>
              ${it?`${here?'<button data-act="pack">Put away</button>':''}<button data-act="done">Done</button>`:''}</div>
            <div role="status" class="rr-hint">${notice||(!list.length?'Find something for your '+room.toLowerCase()+' at the store.':instruction)}</div>
            ${it&&!here?`<button class="rr-action" data-act="put">${pos?'Move here':'Place here'}</button>`:''}
            <div class="rr-grid">${list.map(card).join('')}</div>
            <button class="rr-browse" data-act="browse">Shop for the ${room.toLowerCase()} ›</button>
          </section>
        </div>`;
    }
    function render(focus){
      const title=home?'My House':'Starlight Store';
      const oldScroll=find('.rr-grid')?.scrollTop||0;
      dialog.setAttribute('aria-label',title);
      dialog.classList.toggle('rr-home',home);
      dialog.innerHTML=`<div class="rr-frame">
        <header>
          <button data-act="exit" aria-label="Return to courtyard">‹<span> Courtyard</span></button>
          <h2>${building(home)}${title}</h2>
          <span class="rr-total">${coin} <b data-coin-total>${wallet.current.coins}</b> Coins</span>
          <button data-act="switch">${home?'Store':'My House'} ›</button>
        </header>
        ${wallet.session?'<div role="alert" class="rr-warning">Saving unavailable. Purchases and rewards are for this visit only.</div>':''}
        ${home?cottage():shop()}
      </div>`;
      if(home&&selected)find('[data-piece="'+selected.id+'"]')?.classList.add('chosen');
      if(focus){
        if(focus.startsWith('[data-item')||focus.startsWith('[data-act'))find('.rr-grid').scrollTop=oldScroll;
        find(focus)?.focus({preventScroll:true});
      }
    }
    function browse(category){
      home=false;group=category;selected=available()[0]||null;
      render('[data-tab="'+group+'"]');
    }
    function placeHere(){
      // Spread new pieces out so a second purchase doesn't hide the first.
      const points=selected.wall?[[50,48],[69,46],[31,46]]:[[54,87],[79,78],[32,78],[65,69],[42,96],[83,95]];
      const others=Object.entries(wallet.current.placed).filter(([id,p])=>
        p.room===room&&!!items.get(id).wall===!!selected.wall);
      const spot=points.find(([x,y])=>others.every(([id,p])=>
        Math.hypot(x-p.x,y-p.y)>(items.get(id).width+selected.width)*.4));
      move(...(spot||points[0]));
    }
    function move(x,y){
      if(!selected)return;
      wallet.place(selected.id,room,x,y);
      notice='';
      render('.rr-scene');
    }
    function coords(e){
      const r=find('.rr-scene').getBoundingClientRect();
      return [(e.clientX-r.left)*100/r.width,(e.clientY-r.top)*100/r.height];
    }
    dialog.onclick=e=>{
      const button=e.target.closest('button');
      if(!button){
        if(home&&selected&&e.target.closest('.rr-scene'))move(...coords(e));
        return;
      }
      const {tab,item,piece,act}=button.dataset;
      notice='';
      if(act==='exit'){dialog.close();return;}
      if(act==='switch'){
        if(home){browse('Pets');return;}
        home=true;selected=null;render('[data-tab="'+room+'"]');return;
      }
      if(tab){
        if(!home){browse(tab);return;}
        room=tab;selected=null;render('[data-tab="'+room+'"]');return;
      }
      if(item||piece){
        selected=items.get(item||piece);
        render(piece?'.rr-scene':'[data-item="'+item+'"]');return;
      }
      if(act==='browse'){browse({House:'Furniture',Yard:'Garden',Garden:'Garden',Garage:'Cars'}[room]);return;}
      if(!selected)return;
      const id=selected.id;
      if(act==='buy'){
        if(wallet.buy(id)){
          notice=selected.slot?'Purchased and equipped!':'Added to your collection!';
        }
        render('[data-act="use"]');return;
      }
      if(act==='use'){
        if(selected.slot){
          wallet.equip(id);notice=worn(selected)?'Equipped!':'Unequipped.';
          render('[data-act="use"]');return;
        }
        home=true;room=wallet.current.placed[id]?.room||selected.rooms[0];
        render('.rr-scene');return;
      }
      if(act==='put'){placeHere();return;}
      if(act==='pack')wallet.pack(id);
      selected=null;render('[data-item="'+id+'"]');
    };
    dialog.onpointerdown=e=>{
      const piece=e.target.closest('[data-piece]');
      if(!piece||e.button!==0||drag)return;
      const id=piece.dataset.piece;
      drag={piece,id,pointer:e.pointerId,start:coords(e),base:wallet.current.placed[id]};
      piece.setPointerCapture(e.pointerId);
    };
    dialog.onpointermove=e=>{
      if(!drag||drag.pointer!==e.pointerId)return;
      const [x,y]=coords(e),[sx,sy]=drag.start;
      if(!drag.next&&Math.hypot(x-sx,y-sy)<1)return;
      const it=items.get(drag.id);
      drag.next=wallet.position(it,room,drag.base.x+x-sx,drag.base.y+y-sy);
      drag.piece.style.cssText=styleAt(it,drag.next);
    };
    dialog.onpointerup=e=>{
      if(!drag||drag.pointer!==e.pointerId)return;
      const {id,next}=drag;drag=null;
      if(next){selected=items.get(id);move(next.x,next.y);}
    };
    dialog.onpointercancel=()=>{drag=null;render();};
    dialog.onkeydown=e=>{
      if(!home||!selected)return;
      const direction={ArrowLeft:[-2,0],ArrowRight:[2,0],ArrowUp:[0,-2],ArrowDown:[0,2]}[e.key];
      if(!direction)return;
      e.preventDefault();
      const p=wallet.current.placed[selected.id];
      move((p?.x??54)+direction[0],(p?.y??(selected.wall?47:87))+direction[1]);
    };
    dialog.onclose=()=>{dialog.remove();renderAvatarPreview();opener.focus({preventScroll:true});};
    wallet.init();render();dialog.showModal();
  }
  return {open,building,coin,outfit,pet,mountArt,chooseBase};
})();
