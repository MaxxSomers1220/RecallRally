// One local wallet per learner. Old flight milestones were browser-wide.
const RallyWallet=(()=>{
  const key='recall-rally.wallet.v1';
  const flights=['Sputnik 1','Vostok 1','Apollo 8','Apollo 11','Voyager 2','Voyager 1','Galileo','Cassini–Huygens','New Horizons'];
  const catalog=[
    // Numeric art indexes point into the four by four market sprite sheet.
    {id:'pixel',name:'Pixel',detail:'Robot kitten',group:'Pets',price:12,art:0,slot:'pet'},
    {id:'bolt',name:'Bolt',detail:'Robot puppy',group:'Pets',price:12,art:1,slot:'pet'},
    {id:'mochi',name:'Mochi',detail:'Robot bunny',group:'Pets',price:16,art:2,slot:'pet'},
    {id:'sprout',name:'Sprout',detail:'Robot dragon',group:'Pets',price:24,art:3,slot:'pet'},
    {id:'aurora',name:'Aurora cloak',group:'Clothes',price:15,slot:'outfit',look:{outfit:'scholar',outfitColor:'ocean',cape:'long',capeColor:'teal',pattern:'stars',belt:'chain'}},
    {id:'sunset',name:'Sunset silks',group:'Clothes',price:18,slot:'outfit',look:{outfit:'bard',outfitColor:'berry',cape:'split',capeColor:'gold',pattern:'runes',belt:'sash'}},
    {id:'ember',name:'Ember guard',group:'Clothes',price:22,slot:'outfit',look:{outfit:'knight',outfitColor:'ember',cape:'mantle',capeColor:'crimson',shoulders:'plate',gloves:'gauntlets'}},
    {id:'starlit',name:'Starlit hat',group:'Hats',price:8,slot:'hat'},
    {id:'crown',name:'Sun crown',group:'Hats',price:14,slot:'hat'},
    {id:'acorn',name:'Acorn cap',group:'Hats',price:6,slot:'hat'},
    {id:'frost',name:'Frost bloom',group:'Wands',price:10,slot:'wand',look:{staff:'starwand',magicColor:'ice',magicStyle:'stars'}},
    {id:'rose',name:'Rose quartz',group:'Wands',price:14,slot:'wand',look:{staff:'starwand',magicColor:'rose',magicStyle:'stars'}},
    {id:'vine',name:'Jade wing',group:'Wands',price:16,slot:'wand',look:{staff:'starwand',magicColor:'emerald',magicStyle:'leaves'}},
    {id:'sofa',name:'Royal sofa',group:'Furniture',price:16,art:4,rooms:['House'],width:33},
    {id:'books',name:'Spell library',group:'Furniture',price:12,art:5,rooms:['House'],width:24},
    {id:'globe',name:'Atlas globe',group:'Furniture',price:8,art:6,rooms:['House','Garage'],width:17},
    {id:'chair',name:'Reading chair',group:'Furniture',price:9,art:7,rooms:['House'],width:22},
    {id:'lamp',name:'Starlight lamp',group:'Furniture',price:5,art:15,rooms:['House','Garage'],width:18},
    {id:'rug',name:'Crescent rug',group:'Furniture',price:6,night:1,rooms:['House'],width:37,detail:'Step on the crescent to scatter stars.'},
    {id:'planet',name:'Planet lamp',group:'Furniture',price:18,night:2,rooms:['House','Garage'],width:19,detail:'Light the room with a turquoise glow.'},
    {id:'bed',name:'Charging bed',group:'Furniture',price:28,night:3,rooms:['House','Garage'],width:24,detail:'A cozy charging spot for a robot pet.'},
    {id:'projector',name:'Star projector',group:'Furniture',price:54,night:4,rooms:['House'],width:20,detail:'Project moving constellations on the ceiling.'},
    {id:'peaks',name:'Academy dawn',group:'Art',price:4,rooms:['House'],width:20,wall:true},
    {id:'moon',name:'Neon Moon',group:'Art',price:7,rooms:['House'],width:20,wall:true},
    {id:'red',name:'Cherry Comet',group:'Cars',price:25,art:8,rooms:['Garage','Yard'],width:43},
    {id:'blue',name:'Sky Racer',group:'Cars',price:35,art:9,rooms:['Garage','Yard'],width:43},
    {id:'spring',name:'Star fountain',group:'Garden',price:16,art:10,rooms:['Yard','Garden'],width:28},
    {id:'bench',name:'Park bench',group:'Garden',price:9,art:11,rooms:['Yard','Garden'],width:26},
    {id:'roses',name:'Roses',grows:true,group:'Garden',price:3,art:12,rooms:['Garden','Yard','House'],width:15},
    {id:'sunflowers',name:'Sunflowers',grows:true,group:'Garden',price:4,art:13,rooms:['Garden','Yard'],width:16},
    {id:'apple',name:'Apple tree',group:'Garden',price:12,art:14,rooms:['Garden','Yard'],width:31}
  ];
  // Each row maps to the matching hand-painted prop on one of two sheets.
  const animals=[
    ['flick','Flick','Fennec fox',19],['bao','Bao','Panda',28],['hoot','Hoot','Owl',23],['bubbles','Bubbles','Axolotl',34],
    ['wishstar','Wishstar','Unicorn',64],['pebble','Pebble','Hedgehog',8],['pippin','Pippin','Otter',29],['honey','Honey','Bumblebee',14]
  ];
  animals.forEach(([id,name,kind,price],index)=>catalog.push({id,name,price,detail:'Robot '+kind.toLowerCase(),group:'Pets',sheet:'bots',index,slot:'pet'}));
  const cars=[['zip','Ruby roadster',29],['rover','Moon rover',52],['van','Petal van',44],['dash','Emerald dash',60],['wings','Golden wings',85],['jet','Midnight jet',115]];
  cars.forEach(([id,name,price],i)=>catalog.push({id,name,price,group:'Cars',sheet:'bots',index:i+8,rooms:['Garage','Yard'],width:43}));
  const furnishings=[
    ['velvet','Velvet settee',25,34,'rest'],['canopy','Rose canopy',55,32,'rest'],['clock','Wizard clock',22,21,'chime'],
    ['hearth','Amber hearth',45,29,'glow'],['scrolls','Story tower',26,25,'story'],['piano','Twilight piano',60,32,'music'],
    ['fish','Bubble reef',39,25,'bubble'],['castle','Toy fortress',15,22,'story'],['daisy','Pocket daisy',3,16,'grow'],
    ['mushroom','Toadstool den',9,19,'glow'],['swing','Rose swing',28,28,'swing'],['cascade','Cloud spring',32,27,'bubble'],
    ['sakura','Blossom tree',46,36,'grow'],['ducks','Duck pond',24,27,'bubble'],['mill','Meadow mill',20,24,'swing'],
    ['arbor','Wisteria arch',35,29,'grow'],['train','Whistle train',16,22,'run'],['dancer','Music box',8,15,'music']
  ];
  furnishings.forEach(([id,name,price,width,action],i)=>{
    const garden=i>=8&&i<16;
    catalog.push({id,name,price,width,action,grows:action==='grow',group:garden?'Garden':'Furniture',
      sheet:i<16?'goods':'bots',index:i<16?i:i-2,rooms:garden?['Garden','Yard']:['House','Garage']});
  });
  const suits=[
    ['briar','Briar scout',12,'ranger','forest','short','sage','paws','#38685a','#aeda87'],
    ['sorbet','Strawberry silk',20,'bard','pink','long','pink','stars','#e488ac','#ffe6a2'],
    ['eclipse','Eclipse robes',34,'mage','indigo','long','violet','runes','#453574','#ca9eff'],
    ['moss','Potion keeper',17,'alchemist','forest','split','teal','runes','#378262','#ffd56a'],
    ['swan','Swan dancer',26,'bard','ivory','split','blue','plain','#f9dda8','#71caf8'],
    ['blaze','Fire scout',21,'ranger','ember','short','gold','stars','#ad4137','#ffac35'],
    ['tide','Tide knight',38,'knight','ocean','mantle','blue','paws','#326090','#afdee9'],
    ['festival','Festival suit',23,'scholar','berry','short','crimson','runes','#9d4f77','#f8bf95']
  ];
  for(const [id,name,price,outfit,outfitColor,cape,capeColor,pattern,base,trim] of suits){
    catalog.push({id,name,price,group:'Clothes',slot:'outfit',colors:[base,trim],look:{outfit,outfitColor,cape,capeColor,pattern}});
  }
  const hats=[['ears','Fox ears',11,'#ed8540'],['bow','Silk bow',5,'#ee5487'],['tiara','Ice tiara',19,'#81e7fe'],
    ['topper','Showtime hat',15,'#734191'],['sailor','Sailor cap',7,'#4a93bf'],['laurel','Leaf wreath',6,'#70bc60'],['bee','Bumble band',8,'#fbbc35']];
  for(const [id,name,price,tone] of hats)catalog.push({id,name,price,tone,group:'Hats',slot:'hat'});
  const wands=[
    ['sun','Solar flare',24,'gold','stars','#ffae32','☀'],['lotus','Lotus song',15,'rose','leaves','#ff9be3','✿'],
    ['cloud','Rain maker',13,'cyan','claws','#68c8f2','☂'],['opal','Prism light',28,'purple','stars','#bb8afa','♦'],
    ['clover','Clover charm',9,'emerald','leaves','#81d556','♣'],['whisker','Paw prints',18,'gold','paws','#f79944','🐾'],
    ['snow','Snow dance',21,'ice','claws','#99f6ff','❄'],['lyre','Songbird',12,'rose','stars','#ff8a92','♫'],
    ['wishmoon','Moonbeam',43,'purple','stars','#ad96ff','☾']
  ];
  for(const [id,name,price,magicColor,magicStyle,tone,glyph] of wands){
    catalog.push({id,name,price,tone,glyph,group:'Wands',slot:'wand',look:{staff:'starwand',magicColor,magicStyle}});
  }
  const prints=[['marketMap','Market lights',6],['suncrest','Suncrest sky',8],['lunar','Moon promenade',9],
    ['gravity','Star charts',12],['gate','Launch day',7],['hangar','Flight deck',10],
    ['workshop','Inventors’ plaza',11],['travel','Distant lands',5],['lunarPortrait','Lunar towers',13]];
  prints.forEach(([paint,name,price],i)=>catalog.push({id:'canvas'+i,name,price,paint,group:'Art',wall:true,width:23,rooms:['House']}));
  const orbitals=[['solar','Solar mobile',14,'☀'],['shuttle','Rocket toy',8,'🚀'],['scope','Stargazer',30,'🔭'],
    ['ufo','Flying saucer',19,'🛸'],['comet','Comet lantern',25,'☄'],['beacon','Star beacon',37,'✦']];
  orbitals.forEach(([id,name,price,glyph],orbit)=>catalog.push({id,name,price,orbit,glyph,group:'Furniture',
    width:18,rooms:['House','Garage'],action:['spin','run','sky','run','glow','sky'][orbit]}));
  const additions=[['oak','Treehouse',65],['dome','Observatory',100],['reef','Ocean hall',150],['clouds','Cloud palace',200]];
  additions.forEach(([id,name,price],suite)=>catalog.push({id,name,price,suite,group:'Extensions',rooms:['Yard'],width:25,unlock:name,detail:'A new room to explore and decorate.'}));
  for(const item of catalog){
    item.shop=item.night||item.orbit!=null?6:{Pets:0,Clothes:1,Hats:1,Wands:2,Furniture:3,Garden:4,Cars:5,Art:7,Extensions:8}[item.group];
  }
  const extension=room=>room&&catalog.find(i=>i.unlock===room);
  const fits=(item,room)=>!item?.unlock&&(item?.rooms?.includes(room)||extension(room)&&item?.rooms?.includes('House'));

  const items=new Map(catalog.map(item=>[item.id,item]));
  // Consumables stack independently of permanent shop unlocks.
  const food=[
    ['apple','Honeycrisp apple',2],['pear','Golden pear',2],['berries','Moon berries',3],
    ['milk','Meadow milk',3],['bread','Sunrise loaf',4],['cake','Starberry cake',6],
    ['sunfin','Sunfin',0],['trout','Rainbow trout',0],['sapphire','Sapphire bass',0]
  ].map(([id,name,price])=>({id,name,price}));
  function stockFood(id,balance){
    const purse=init(),item=food.find(f=>f.id===id);
    if(!item||purse.coins<item.price||(item.price&&balance!==purse.coins))return false;
    const count=purse.fridge[id]||0;
    if(!Number.isSafeInteger(count+1))return false;
    purse.fridge[id]=count+1;purse.coins-=item.price;save();return true;
  }
  function serveFood(id){
    const fridge=init().fridge;
    if(!Object.hasOwn(fridge,id))return false;
    if(!--fridge[id])delete fridge[id];
    save();return true;
  }
  const empty=()=>({coins:0,fridge:{},owned:[],wear:{},placed:{},salvage:[],wins:[],wish:null,favorites:[],plan:[],shades:{},welcome:false,rounds:0,planted:{},lights:{}});
  const clamp=(n,min,max)=>Math.min(max,Math.max(min,n));
  function position(item,room,x,y){
    if(!fits(item,room)||!Number.isFinite(x)||!Number.isFinite(y))return null;
    const margin=item.width/2+1;
    return {room,x:clamp(x,item.wall?31:margin,item.wall?69:100-margin),y:clamp(y,item.wall?38:66,item.wall?55:98)};
  }
  function clean(source){
    const data=empty();
    if(!source)return data;
    if(Number.isSafeInteger(source.coins)&&source.coins>=0)data.coins=source.coins;
    const valid=(list,allowed)=>[...new Set(Array.isArray(list)?list.filter(allowed):[])];
    for(const {id} of food){
      const count=source.fridge?.[id];
      if(Number.isSafeInteger(count)&&count>0)data.fridge[id]=count;
    }
    data.owned=valid(source.owned,id=>items.has(id));
    if(items.has(source.wish)&&!data.owned.includes(source.wish))data.wish=source.wish;
    data.favorites=valid(source.favorites,id=>items.has(id)&&!data.owned.includes(id));
    if(data.wish&&!data.favorites.includes(data.wish))data.favorites.push(data.wish);
    for(const id of valid(source.plan,id=>data.owned.includes(id)||data.favorites.includes(id)))addToPlan(data,id);
    data.welcome=source.welcome===true&&data.owned.includes('sprout');
    if(Number.isSafeInteger(source.rounds)&&source.rounds>=0)data.rounds=source.rounds;
    for(const id of data.owned){
      if(typeof source.lights?.[id]==='boolean')data.lights[id]=source.lights[id];
      const item=items.get(id);
      if(item.slot==='outfit'&&['pink','forest','ocean','indigo'].includes(source.shades?.[id]))data.shades[id]=source.shades[id];
      if(item.grows){
        // Start the extra blooms for flowers owned before this upgrade, too.
        const start=source.planted?.[id];
        data.planted[id]=Number.isSafeInteger(start)&&start>=0&&start<=data.rounds?start:data.rounds;
      }
      if(item.slot&&source.wear?.[item.slot]===id)data.wear[item.slot]=id;
      const p=source.placed?.[id],pos=p&&position(item,p.room,p.x,p.y);
      if(pos&&accessible(data,pos.room))data.placed[id]=pos;
    }
    for(const k of ['salvage','wins'])data[k]=valid(source[k],name=>flights.includes(name));
    return data;
  }
  let data,owner,raw,session=false,players={},toast;
  function save(){
    players[owner]=data;
    if(!session)try{
      const next=JSON.stringify(players);
      localStorage.setItem(key,next);raw=next;
    }catch{session=true;}
    document.querySelectorAll('[data-coin-total]').forEach(el=>el.textContent=String(data.coins));
  }
  function init(){
    const id=RallyLearning.activeProfile().id;
    // Refresh before transactions so another tab's latest purchase is respected.
    if(!session)try{
      const value=localStorage.getItem(key);
      if(value!==raw){
        const parsed=JSON.parse(value||'{}');
        if(!parsed||typeof parsed!=='object'||Array.isArray(parsed))throw Error('Invalid wallet');
        players=parsed;raw=value;owner=null;
      }
    }catch{session=true;}
    if(id===owner)return data;
    owner=id;data=clean(players[id]);
    if(!players.migrated){
      // The marker and the credit are saved in the same write. Keep the
      // legacy keys intact for older copies of the game on this device.
      try{
        data.salvage=flights.filter(name=>localStorage.getItem('recall-rally.recovery.v1.'+name)==='recovered');
        data.wins=flights.filter(name=>localStorage.getItem('recall-rally.space-coin.v1.'+name)==='earned');
        data.coins+=data.salvage.length*SATELLITE_REWARD+data.wins.length*5;
      }catch{session=true;}
      players.migrated=true;
      save();
    }
    return data;
  }
  function credit(n,reason){
    data.coins+=n;save();
    toast?.remove();
    const el=toast=document.createElement('span');
    el.className='coin-reward';el.setAttribute('role','status');
    el.textContent='+'+n+(n===1?' coin':' coins')+(reason?' · '+reason:'');
    // Let the lab finish replacing its feedback panel before showing the reward.
    queueMicrotask(()=>{
      if(el!==toast)return;
      const dialogs=document.querySelectorAll('dialog[open]');
      (dialogs[dialogs.length-1]||document.body).append(el);
      setTimeout(()=>el.remove(),1850);
    });
  }
  function answer(flight){
    init();
    if(flight&&flights.includes(flight)&&!data.wins.includes(flight))data.wins.push(flight);
    credit(1);
  }
  const roundBonus=10;
  function round(seal=false){init();data.rounds++;credit(roundBonus,seal?'Seal earned':'Round complete');}
  function fountain(){init();credit(100,'Starlight Fountain');}
  function schoolActivity(reason,finalGate=false){
    init();
    if(finalGate)data.rounds++;
    credit(3+(finalGate?roundBonus:0),reason);
  }
  // Salvage is the permanent souvenir list. A flight has its own cargo hold,
  // emptied at launch, never by replaying or scrubbing a landing animation.
  function beginFlight(name,fromLaunch){
    init();
    const pilot=owner;
    let collected=!fromLaunch&&data.salvage.includes(name);
    return {
      get collected(){return collected;},
      recover(){
        if(collected||!flights.includes(name))return false;
        init();
        if(owner!==pilot)return false;
        collected=true;
        if(!data.salvage.includes(name))data.salvage.push(name);
        credit(SATELLITE_REWARD,'Satellite');
        return true;
      }
    };
  }
  const accessible=(save,room)=>!extension(room)||save.owned.includes(extension(room).id);
  function favorite(id){
    init();
    if(!items.has(id)||data.owned.includes(id))return;
    if(data.favorites.includes(id)){
      data.favorites=data.favorites.filter(i=>i!==id);
      data.plan=data.plan.filter(i=>i!==id);
      if(data.wish===id)data.wish=null;
    }else data.favorites.push(id);
    save();
  }
  // One design, composed of an outfit plus a room. Replacing one piece
  // never removes it from favorites or moves an owned object.
  function addToPlan(target,id){
    const item=items.get(id);
    if(!item?.slot&&!item?.rooms?.includes('House'))return false;
    if(item.slot||item.wall){
      target.plan=target.plan.filter(i=>item.wall?!items.get(i).wall:items.get(i).slot!==item.slot);
    }else if(target.plan.filter(i=>!items.get(i).slot&&!items.get(i).wall).length>=5)return false;
    target.plan.push(id);return true;
  }
  function plan(id){
    init();
    if(!data.favorites.includes(id)&&!data.owned.includes(id))return false;
    if(data.plan.includes(id))data.plan=data.plan.filter(i=>i!==id);
    else if(!addToPlan(data,id))return false;
    save();return true;
  }
  function shade(id,color){
    if(!init().owned.includes(id)||items.get(id).slot!=='outfit')return;
    if(['pink','forest','ocean','indigo'].includes(color))data.shades[id]=color;
    else delete data.shades[id];
    save();
  }
  function wish(id){
    init();
    if(id!==null&&(!items.has(id)||data.owned.includes(id)))return false;
    if(id&&!data.favorites.includes(id))data.favorites.push(id);
    data.wish=id;save();return true;
  }
  function welcome(){
    if(!init().welcome||data.wear.pet!=='sprout')return false;
    data.welcome=false;save();return true;
  }
  function toggleLight(id){
    if(!init().owned.includes(id)||!['lamp','planet','projector'].includes(id))return;
    data.lights[id]=data.lights[id]===false;
    save();
  }
  function buy(id,{equipNow=true,balance}={}){
    const item=items.get(id);
    init();
    if(balance!==undefined&&data.coins!==balance)return false;
    if(!item||data.owned.includes(id)||data.coins<item.price)return false;
    data.coins-=item.price;data.owned.push(id);
    data.favorites=data.favorites.filter(i=>i!==id);
    if(data.wish===id)data.wish=null;
    if(id==='sprout')data.welcome=true;
    if(item.grows)data.planted[id]=data.rounds;
    if(item.slot&&equipNow)data.wear[item.slot]=id;
    save();return true;
  }
  function equip(id){
    const slot=items.get(id)?.slot;
    if(!slot||!init().owned.includes(id))return;
    if(data.wear[slot]===id)delete data.wear[slot];
    else data.wear[slot]=id;
    save();
  }
  // Restrict only new placements. Existing rooms load at their original coordinates.
  function placement(item,room,x,y){
    const p=position(item,room,x,y);
    if(!p)return null;
    if(room==='Yard'&&p.x-item.width/2<25){
      const safeY=61+item.width*1.27;
      if(safeY>97)p.x=26+item.width/2;
      else p.y=Math.max(safeY,p.y);
    }
    if(item.id==='rug')p.y=Math.max(80,p.y);
    return p;
  }
  function place(id,room,x,y){
    const pos=placement(items.get(id),room,x,y);
    if(!pos||!init().owned.includes(id)||!accessible(data,room))return;
    data.placed[id]=pos;save();
  }
  function pack(id){if(init().owned.includes(id)){delete data.placed[id];save();}}
  return {food,stockFood,serveFood,catalog,items,fits,extension,plan,shade,favorite,init,answer,round,fountain,schoolActivity,beginFlight,buy,wish,welcome,toggleLight,equip,place,pack,position,placement,
    get current(){return owner===RallyLearning.activeProfile().id?data:init();},
    get session(){return session;}};
})();
