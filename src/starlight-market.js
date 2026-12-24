// The same shop indices address the paintings, keeper portraits and the map.
const StarlightMarket=(()=>{
  const shops=[
    ['Paws & Pistons','Paws & Pistons','Pip','A scratch behind the ears starts their engines!','Pets','#ffd391'],
    ['The Enchanted Wardrobe','Enchanted Wardrobe','Rosie','Let’s find a hat to match your cape.','Clothes','#ffa8d1'],
    ['Wand & Wonder','Wand & Wonder','Orin','Try a spell. I’ve enchanted the ceiling!','Wands','#c7b4ff'],
    ['The Cozy Cottage','Cozy Cottage','Bea','Come in, dear. Make yourself at home.','Furniture','#ffd984'],
    ['Petal & Potion','Petal & Potion','Ivy','Let’s plant a little patch of magic.','Garden','#93ffd4'],
    ['Comet Motors','Comet Motors','Dash','Buckle up! Pick a ride for a test lap.','Cars','#ffae88'],
    ['Lunar Imports','Lunar Imports','NOVA','Special delivery from the Moon. Try the stars!','Moon Nights','#8ceaff'],
    ['The Artist’s Loft','Artist’s Loft','Cleo','Which picture feels like you? Let’s frame it.','Art','#ffd09e'],
    ['Dream Builders','Dream Builders','Bruno','Roll out the blueprints! Take a tour before you build.','Extensions','#90d6ff']
  ].map(([name,short,keeper,line,group,tone],i)=>({name,short,keeper,line,group,tone,i}));
  const sheet=i=>`background-position:${i%3*50}% ${Math.floor(i/3)*50}%`;
  const merchant=i=>`<i aria-hidden="true" class="sm-merchant" style="${sheet(i)}"></i>`;
  const mark=i=>`<span class="sm-mark" aria-hidden="true">${['🐾','🎀','✦','🏠','🌷','🏁','🪐','🎨','🔨'][i]}</span>`;
  function plan(tall){
    // Sign anchors, facade rectangles and walkable entrances in percent.
    const locations=tall?[
      [17,27,0,11,34,17,21,29],[83,27,68,10,32,17,79,29],[50,26,35,4,32,22,50,29],
      [19,44,0,29,36,15,35,44],[81,44,64,28,36,16,65,44],
      [19,60,0,46,37,14,35,61],[81,60,64,46,36,14,65,61],
      [19,82,0,62,36,19,34,82],[81,82,65,62,35,19,66,82]
    ]:[
      [13,32,0,10,24,22,17,34],[32,31,24,10,17,21,33,34],[50,31,41,1,18,30,50,34],
      [68,31,59,11,20,20,68,34],[87,32,79,10,21,22,84,34],
      [15,56,0,34,30,22,26,56],[85,56,70,34,30,22,74,56],
      [15,91,0,59,30,32,26,87],[85,91,70,59,30,32,74,87]
    ];
    const points=locations.map(p=>p.slice(-2));
    // Walk around either side of the fountain. The central crosswalks never
    // pass through the water or the stalls.
    const ring=tall?[[50,72],[40,60],[39,44],[50,40],[61,44],[60,60],[50,58],[41,80],[59,80],[50,92]]:
      [[50,71],[34,57],[36,41],[50,37],[64,41],[66,57],[50,60],[35,81],[65,81],[50,91]];
    points.push(...ring);
    const edges=[[9,10],[10,11],[11,12],[12,13],[13,14],[14,9],[10,15],[15,14],[15,9],
      [9,16],[16,7],[16,10],[9,17],[17,8],[17,14],[16,18],[17,18],[9,18],[10,5],[14,6]];
    edges.push(...(tall?[[0,11],[0,2],[2,1],[2,12],[1,13],[11,3],[13,4]]:[[0,1],[1,2],[2,3],[3,4],[1,11],[2,12],[3,13]]));
    return {locations,points,edges};
  }
  const distance=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1]);
  function path(map,from,to){
    const costs=map.points.map(()=>Infinity),previous=[],unseen=new Set(map.points.keys());
    costs[from]=0;
    while(unseen.size){
      const i=[...unseen].reduce((a,b)=>costs[a]<costs[b]?a:b);
      if(i===to)break;
      unseen.delete(i);
      for(const [a,b] of map.edges){
        if(a!==i&&b!==i)continue;
        const j=i===a?b:a;
        const cost=costs[i]+distance(map.points[i],map.points[j]);
        if(cost<costs[j]){costs[j]=cost;previous[j]=i;}
      }
    }
    const out=[];
    for(let i=to;i!==from;i=previous[i])out.unshift(i);
    return out;
  }
  const wares=['Robot pets','Outfits & hats','Magic wands','Furniture & toys','Garden','Cars','Moon treasures','Wall art','New rooms'];
  const normalize=text=>text.toLowerCase().replace(/['’]/g,'').replace(/[^a-z0-9]+/g,' ').trim();

  // Shared by the square and every shop. A lookup never changes the underlying
  // selection or scroll position until a child actually chooses a destination.
  function guide(opener,current,choose){
    const panel=document.createElement('dialog');
    panel.className='sm-guide';
    panel.setAttribute('aria-label','Find a shop');
    panel.innerHTML=`<div class="sm-guide-head"><h2>Find a shop</h2>
        <button data-close aria-label="Close shop guide" autofocus>×</button></div>
      <div class="sm-lookup">
        <input type="search" aria-label="Find an item or shop" placeholder="Search for a pet, hat, shop…" autocomplete="off" enterkeyhint="search">
        <button data-clear hidden>Clear</button>
      </div>
      <button data-grocer>Food store · Honeydew Grocer</button><output aria-live="polite"></output><div class="sm-results"></div>`;
    document.body.append(panel);
    const input=panel.querySelector('input'),results=panel.querySelector('.sm-results');
    const clear=panel.querySelector('[data-clear]'),status=panel.querySelector('output');
    const {catalog,current:data}=RallyWallet;
    const stock=shops.map(s=>catalog.filter(it=>it.shop===s.i));
    const aliases={pixel:'cat kitty',bolt:'dog pup',mochi:'rabbit',sprout:'drake',wishstar:'pony horse',honey:'bee'};
    const entries=catalog.map(it=>{
      const s=shops[it.shop];
      const terms=[it.name,it.detail,it.group,aliases[it.id],it.slot,s.keeper,s.name];
      if(it.group!=='Hats'&&it.group!=='Clothes')terms.push(wares[s.i]);
      return {it,name:normalize(it.name),words:normalize(terms.join(' ')).split(' ')};
    });
    function show(){
      const query=normalize(input.value);
      const grocer=panel.querySelector('[data-grocer]');
      grocer.hidden=!!query&&
        !normalize('Food store Honeydew Grocer groceries fruit snacks '+RallyWallet.food.filter(f=>f.price).map(f=>f.name).join(' ')).includes(query);
      clear.hidden=!input.value;
      results.scrollTop=0;
      results.classList.toggle('sm-matches',!!query);
      if(!query){
        status.textContent='Choose a shop to go straight inside.';
        results.innerHTML=shops.map(s=>{
          const prices=stock[s.i].map(it=>it.price);
          return `<button data-destination="${s.i}" style="--tint:${s.tone}" aria-current="${current===s.i}">
            <span class="sm-postcard" style="${sheet(s.i)}">${merchant(s.i)}</span>
            <span class="sm-caption"><b>${wares[s.i]}</b><span>${s.short}</span>
            <small>${current===s.i?'You’re here':'From '+Math.min(...prices)+' coins'}</small></span>
          </button>`;
        }).join('');
        return;
      }
      const parts=query.split(' ');
      // Prefer whole words and their plurals. “Pet” should find robots
      // without filling the results with the stock of Petal & Potion.
      const matchers=parts.map(part=>{
        const exact=word=>word===part||word===part+'s'||word+'s'===part;
        return entries.some(e=>e.words.some(exact))?exact:word=>word.startsWith(part);
      });
      const hits=entries.filter(e=>matchers.every(matches=>e.words.some(matches)))
        .sort((a,b)=>Number(b.name.startsWith(query))-Number(a.name.startsWith(query)));
      status.textContent=hits.length?hits.length+(hits.length===1?' match':' matches'):!grocer.hidden?'Find groceries at Honeydew Grocer.':'Try a shorter word, like “cat” or “hat”.';
      results.innerHTML=hits.map(({it})=>`<button data-match="${it.id}" style="--tint:${shops[it.shop].tone}">
        <span class="rr-thumb">${AcademyStore.icon(it)}</span>
        <span class="sm-caption"><b>${it.name}</b><span>${shops[it.shop].short}</span>
        <small>${data.owned.includes(it.id)?'✓ Owned':it.price+' coins'}${data.wish===it.id?' · Goal':data.favorites.includes(it.id)?' · ♥ Saved':''}</small></span>
      </button>`).join('')||'<button data-reset>See all shops</button>';
    }
    input.oninput=show;
    panel.onkeydown=e=>{
      e.stopPropagation();
      if(e.key==='Enter'&&e.target===input&&!e.isComposing){
        e.preventDefault();
        if(!e.repeat&&normalize(input.value))(results.querySelector('[data-match]')||panel.querySelector('[data-grocer]:not([hidden])'))?.click();
      }
    };
    panel.onclick=e=>{
      const btn=e.target.closest('button');
      if(!btn)return;
      if(btn===clear||btn.hasAttribute('data-reset')){input.value='';show();input.focus();return;}
      if(btn.hasAttribute('data-grocer')){Lakeside.open(btn,'store',show);return;}
      panel.close();
      if(btn.hasAttribute('data-close'))return;
      const it=RallyWallet.items.get(btn.dataset.match);
      choose(it||stock[Number(btn.dataset.destination)][0]);
    };
    panel.onclose=()=>panel.remove();
    opener.focus({preventScroll:true});show();panel.showModal();
  }

  function open(opener,onReturn){
    const dialog=document.createElement('dialog'),reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
    dialog.className='sm-map';dialog.setAttribute('aria-label','Starlight Market');
    const owner=RallyLearning.activeProfile().id;
    const query=s=>dialog.querySelector(s);
    const button=(id,caption)=>`<button data-sm="${id}">${caption}</button>`;
    dialog.innerHTML=`<header>${button('back',onReturn?'‹ Village':'‹ Academy')}<h2>Starlight Market</h2>
      <div class="sm-purse"><button data-sm="goal" hidden></button>
      <span class="sm-coins">${AcademyStore.coin}<b data-coin-total></b></span></div></header>
      <div class="sm-stage" tabindex="-1" role="group" aria-label="Tap a storefront or follow paths with arrow keys. Enter opens the nearest door.">
        <div class="sm-water" aria-hidden="true"></div><div class="sm-lights" aria-hidden="true"></div>
        <button class="sm-fountain" type="button" aria-label="Starlight Fountain. Activate twice to make a wish."></button>
        <div class="sm-walker west" aria-hidden="true"></div><div class="sm-walker east" aria-hidden="true"></div>
        <div class="sm-hero" aria-hidden="true"></div>
        ${shops.map(s=>`<button data-shop="${s.i}" aria-label="${s.name}" style="--tint:${s.tone}"><span>${mark(s.i)}${s.short}</span></button>`).join('')}
        <button class="lake-stall" aria-label="Food store · Honeydew Grocer">${Lakeside.stall}<span>Food store</span></button>
        <output class="sm-note"  aria-live="polite"></output>
      </div>
      <footer>${button('guide','Find a shop')}${button('directory','All items')}${button('dream','Dream Book')}${button('home','My House')}</footer>`;
    document.body.append(dialog);
    const stage=query('.sm-stage'),hero=query('.sm-hero'),note=query('.sm-note');
    const fountain=query('.sm-fountain');
    let firstTap=0,glimmerTimer;
    function cancelTap(){
      clearTimeout(firstTap);firstTap=0;
    }
    function makeWish(){
      if(owner!==RallyLearning.activeProfile().id){dialog.close();return;}
      RallyWallet.fountain();
      AcademyStore.showWish(query('[data-sm=goal]'),RallyWallet.current);
      // A fresh burst restarts the glimmer even during rapid repeat wishes.
      clearTimeout(glimmerTimer);
      fountain.innerHTML='<span class="sm-glimmer" aria-hidden="true">'+
        [[3,53],[17,22],[34,4],[65,16],[84,30],[99,60],[72,81],[25,87]].map(([x,y],i)=>
          `<i style="left:${x}%;top:${y}%;animation-delay:${(i*3%8)*55}ms"></i>`).join('')+
        [-1,0,1].map(x=>`<span style="--x:${x}">${AcademyStore.coin}</span>`).join('')+'</span>';
      glimmerTimer=setTimeout(()=>fountain.replaceChildren(),1500);
    }
    const doors=Array.from(dialog.querySelectorAll('[data-shop]'));
    const place=(el,x,y)=>{el.style.left=x+'%';el.style.top=y+'%';};
    const passive=(pose,name)=>`<svg viewBox="-35 0 390 425">${renderGameHero(pose,{idPrefix:name,pose:'idle',wear:name==='market-walk'?RallyWallet.current.wear:{}})}</svg>`;
    query('.west').innerHTML=passive({...avatarLook,outfit:'scholar',outfitColor:'ocean',cape:'short',hairColor:'brown'},'visitor-blue');
    query('.east').innerHTML=passive({...avatarLook,outfit:'bard',outfitColor:'berry',cape:'none',hairColor:'black'},'visitor-rose');
    let map,tall,at=9,frame=0,held=null,segment=null;
    function refresh(){
      if(owner!==RallyLearning.activeProfile().id){dialog.close();return;}
      const purse=RallyWallet.init();
      query('[data-coin-total]').textContent=purse.coins;
      AcademyStore.showWish(query('[data-sm=goal]'),purse);
      const dream=query('[data-sm=dream]');
      dream.textContent='Dream Book'+(purse.favorites.length?' · '+purse.favorites.length:'');
      hero.innerHTML=passive(avatarLook,'market-walk')+AcademyStore.pet();
      for(const s of shops){
        const display=query('[data-shop="'+s.i+'"] .sm-display');
        if(display)display.innerHTML=AcademyStore.icon(RallyWallet.catalog.find(it=>it.group===s.group||(s.i===6&&it.night)));
      }
    }
    function draw(p){
      place(hero,...p);
      hero.style.setProperty('--size',(.72+p[1]*.004).toFixed(3));
    }
    function stop(){
      cancelTap();
      cancelAnimationFrame(frame);frame=0;held=null;segment=null;
      hero.classList.remove('stepping');doors.forEach(d=>d.classList.remove('approach'));
      note.textContent='';
    }
    function layout(){
      const next=stage.clientWidth/stage.clientHeight<.93;
      if(map&&next===tall)return;
      stop();tall=next;map=plan(tall);stage.classList.toggle('tall',tall);
      for(const [i,d] of doors.entries()){
        const [x,y,l,t,w,h]=map.locations[i];
        place(d,l,t);d.style.width=w+'%';d.style.height=h+'%';
        place(d.firstElementChild,(x-l)/w*100,(y-t)/h*100);
        if([0,5,6,7].includes(i)&&!d.querySelector('.sm-display')){
          const el=document.createElement('i');el.className='sm-display';el.setAttribute('aria-hidden','true');d.append(el);
        }
      }
      const water=query('.sm-water');
      place(water,50,tall?49.8:49.5);
      water.innerHTML=Array.from({length:15},(_,i)=>`<i style="--n:${i};left:${8+i*6}%;animation-delay:-${i*.37}s"></i>`).join('');
      const lights=tall?[[4,8],[87,7],[50,5],[31,22],[67,23],[19,41],[82,39],[23,56],[79,54],[50,45],[9,75],[74,73],[22,87],[75,87]]:
        [[10,5],[26,1],[50,2],[79,5],[16,24],[33,24],[49,25],[69,26],[88,25],[20,50],[82,50],[13,80],[90,79],[35,84],[63,84]];
      query('.sm-lights').innerHTML=lights.map(([x,y],i)=>`<i style="left:${x}%;top:${y}%;animation-delay:-${i*.49}s"></i>`).join('');
      refresh();draw(map.points[at]);
    }
    function enter(i,initial=null){
      stop();
      if(owner!==RallyLearning.activeProfile().id){dialog.close();return;}
      const target=initial?query('[data-sm="guide"]'):doors[i]||query('[data-sm="'+i+'"]');
      // Step back into the square on return instead of hiding behind a sign.
      if(!initial&&typeof i==='number')at=[10,10,9,14,14,10,14,16,17][i];
      draw(map.points[at]);
      AcademyStore.open(i==='home',target,initial,refresh,typeof i==='number'?i:i==='dream'?'dream':null);
    }
    function go(to,openDoor=true){
      cancelAnimationFrame(frame);
      doors.forEach(d=>d.classList.toggle('approach',Number(d.dataset.shop)===to));
      note.textContent=to<9&&openDoor?'Walking to '+shops[to].name:'';
      const start=segment||map.points[at];
      // Rejoin the connecting end of the current path on a mid-walk change.
      const route=path(map,at,to);
      if(segment&&route[0]!==segment.next)route.unshift(at);
      let p=start,then=performance.now();
      hero.classList.add('stepping');
      function step(now){
        let left=reduced?Infinity:Math.min(64,now-then)*.068;
        then=now;
        while(route.length){
          const q=map.points[route[0]],d=distance(p,q);
          if(q[0]!==p[0])hero.classList.toggle('facing-left',q[0]<p[0]);
          if(left<d){
            p=p.map((v,i)=>v+(q[i]-v)*left/d);
            segment=p;segment.next=route[0];draw(p);
            frame=requestAnimationFrame(step);return;
          }
          left-=d;p=q;at=route.shift();
        }
        frame=0;segment=null;draw(p);hero.classList.remove('stepping');
        if(at<9&&openDoor)enter(at);
        else if(held&&!reduced)steer(...held);
      }
      step(then);
    }
    function steer(x,y){
      // Up from the foot of the fountain follows the left fork.
      if(at===15&&y<0){go(10);return;}
      let best=-1,score=.24;
      for(const [a,b] of map.edges){
        if(a!==at&&b!==at)continue;
        const j=a===at?b:a,p=map.points[at],q=map.points[j];
        const dot=((q[0]-p[0])*x+(q[1]-p[1])*y)/distance(p,q);
        if(dot>score){score=dot;best=j;}
      }
      if(best>=0)go(best);
    }
    dialog.onclick=e=>{
      if(owner!==RallyLearning.activeProfile().id){dialog.close();return;}
      const btn=e.target.closest('button');
      held=null;
      // Pair clicks ourselves so a mouse's extra dblclick event cannot pay
      // twice, and touch and keyboard can use exactly the same gesture.
      const secondTap=btn===fountain&&firstTap;
      cancelTap();
      if(secondTap){makeWish();return;}
      if(btn?.hasAttribute('data-shop')){
        const i=+btn.dataset.shop;
        if(btn.classList.contains('approach')){
          enter(i);
        }else go(i);
        return;
      }
      if(btn?.matches('.lake-stall')){
        stop();draw(map.points[at]);Lakeside.open(btn,'store',refresh);return;
      }
      if(btn?.dataset.sm==='guide'){
        stop();draw(map.points[at]);
        guide(btn,null,it=>enter(it.shop,it.id));
        return;
      }
      if(btn?.dataset.sm==='goal'){
        stop();draw(map.points[at]);
        AcademyStore.open(false,btn,RallyWallet.current.wish,refresh);
        return;
      }
      if(btn?.dataset.sm==='back'){dialog.close();return;}
      if(btn&&btn!==fountain){enter(btn.dataset.sm);return;}
      if(!stage.contains(e.target))return;
      const r=stage.getBoundingClientRect(),p=[(e.clientX-r.left)*100/r.width,(e.clientY-r.top)*100/r.height];
      const to=btn===fountain&&!e.detail?15:map.points.reduce((best,q,i)=>distance(q,p)<distance(map.points[best],p)?i:best,9);
      if(btn===fountain){
        // Only a single tap walks to the water. Leave the view clear for a wish.
        firstTap=setTimeout(()=>{firstTap=0;go(to,false);},500);
      }else{go(to,false);stage.focus();}
    };
    const keys={arrowleft:[-1,0],a:[-1,0],arrowright:[1,0],d:[1,0],arrowup:[0,-1],w:[0,-1],arrowdown:[0,1],s:[0,1]};
    dialog.onkeydown=e=>{
      e.stopPropagation();
      if(e.target===fountain&&(e.key==='Enter'||e.key===' ')){
        if(e.repeat)e.preventDefault();
        return;
      }
      cancelTap();
      const vec=keys[e.key.toLowerCase()];
      if(vec&&!e.metaKey&&!e.ctrlKey&&!e.altKey){
        e.preventDefault();stage.focus();held=vec;
        if(!frame&&(!e.repeat||reduced))steer(...vec);
      }else if((e.key==='Enter'||e.key===' ')&&e.target===stage){
        e.preventDefault();
        if(at<9)enter(at);else doors[0].focus();
      }
    };
    dialog.oncancel=e=>{
      if(frame){e.preventDefault();stop();draw(map.points[at]);stage.focus();}
    };
    dialog.onkeyup=e=>{if(keys[e.key.toLowerCase()])held=null;};
    dialog.onfocusout=()=>{held=null;};
    const resize=new ResizeObserver(layout);
    dialog.onclose=()=>{stop();clearTimeout(glimmerTimer);resize.disconnect();dialog.remove();renderAvatarPreview();onReturn?.();opener.focus({preventScroll:true});};
    dialog.showModal();layout();stage.focus();resize.observe(stage);
  }
  return {open,guide,shops,merchant,sheet,plan,path};
})();
