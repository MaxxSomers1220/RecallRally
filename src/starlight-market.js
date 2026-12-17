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
  function open(opener){
    const dialog=document.createElement('dialog'),reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
    dialog.className='sm-map';dialog.setAttribute('aria-label','Starlight Market');
    const owner=RallyLearning.activeProfile().id;
    const query=s=>dialog.querySelector(s);
    const button=(id,caption)=>`<button data-sm="${id}">${caption}</button>`;
    dialog.innerHTML=`<header>${button('back','‹ Academy')}<h2>Starlight Market</h2>
      <span class="sm-coins">${AcademyStore.coin}<b data-coin-total></b></span></header>
      <div class="sm-stage" tabindex="-1" role="group" aria-label="Tap a storefront or follow paths with arrow keys. Enter opens the nearest door.">
        <div class="sm-water" aria-hidden="true"></div><div class="sm-lights" aria-hidden="true"></div>
        <button class="sm-fountain" type="button" aria-label="Starlight Fountain. Activate twice to make a wish."></button>
        <div class="sm-walker west" aria-hidden="true"></div><div class="sm-walker east" aria-hidden="true"></div>
        <div class="sm-hero" aria-hidden="true"></div>
        ${shops.map(s=>`<button data-shop="${s.i}" aria-label="${s.name}" style="--tint:${s.tone}"><span>${mark(s.i)}${s.short}</span></button>`).join('')}
        <output class="sm-note" aria-live="polite"></output>
      </div>
      <footer>${button('directory','All shops')}${button('dream','Dream Book')}${button('home','My House')}</footer>`;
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
    function enter(i){
      stop();
      if(owner!==RallyLearning.activeProfile().id){dialog.close();return;}
      const target=doors[i]||query('[data-sm="'+i+'"]');
      AcademyStore.open(i==='home',target,null,refresh,typeof i==='number'?i:i==='dream'?'dream':null);
    }
    function go(to,openDoor=true){
      cancelAnimationFrame(frame);
      doors.forEach(d=>d.classList.toggle('approach',Number(d.dataset.shop)===to));
      note.textContent=to<9?'Walking to '+shops[to].name:'';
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
      const btn=e.target.closest('button');
      held=null;
      // Pair clicks ourselves so a mouse's extra dblclick event cannot pay
      // twice, and touch and keyboard can use exactly the same gesture.
      const secondTap=btn===fountain&&firstTap;
      cancelTap();
      if(secondTap){makeWish();return;}
      if(btn?.hasAttribute('data-shop')){go(+btn.dataset.shop);return;}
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
    dialog.onkeyup=e=>{if(keys[e.key.toLowerCase()])held=null;};
    dialog.onfocusout=()=>{held=null;};
    const resize=new ResizeObserver(layout);
    dialog.onclose=()=>{stop();clearTimeout(glimmerTimer);resize.disconnect();dialog.remove();renderAvatarPreview();opener.focus({preventScroll:true});};
    dialog.showModal();layout();stage.focus();resize.observe(stage);
  }
  return {open,shops,merchant,sheet,plan,path};
})();
