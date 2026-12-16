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
  const items=new Map(catalog.map(item=>[item.id,item]));
  const empty=()=>({coins:0,owned:[],wear:{},placed:{},salvage:[],wins:[],wish:null,welcome:false,rounds:0,planted:{},lights:{}});
  const clamp=(n,min,max)=>Math.min(max,Math.max(min,n));
  function position(item,room,x,y){
    if(!item?.rooms?.includes(room)||!Number.isFinite(x)||!Number.isFinite(y))return null;
    const margin=item.width/2+1;
    return {room,x:clamp(x,item.wall?31:margin,item.wall?69:100-margin),y:clamp(y,item.wall?38:66,item.wall?55:98)};
  }
  function clean(source){
    const data=empty();
    if(!source)return data;
    if(Number.isSafeInteger(source.coins)&&source.coins>=0)data.coins=source.coins;
    const valid=(list,allowed)=>[...new Set(Array.isArray(list)?list.filter(allowed):[])];
    data.owned=valid(source.owned,id=>items.has(id));
    if(items.has(source.wish)&&!data.owned.includes(source.wish))data.wish=source.wish;
    data.welcome=source.welcome===true&&data.owned.includes('sprout');
    if(Number.isSafeInteger(source.rounds)&&source.rounds>=0)data.rounds=source.rounds;
    for(const id of data.owned){
      if(typeof source.lights?.[id]==='boolean')data.lights[id]=source.lights[id];
      const item=items.get(id);
      if(item.grows){
        // Start the extra blooms for flowers owned before this upgrade, too.
        const start=source.planted?.[id];
        data.planted[id]=Number.isSafeInteger(start)&&start>=0&&start<=data.rounds?start:data.rounds;
      }
      if(item.slot&&source.wear?.[item.slot]===id)data.wear[item.slot]=id;
      const p=source.placed?.[id],pos=p&&position(item,p.room,p.x,p.y);
      if(pos)data.placed[id]=pos;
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
  function round(seal=false){init();data.rounds++;credit(10,seal?'Seal earned':'Round complete');}
  function recover(name){
    init();
    if(!flights.includes(name)||data.salvage.includes(name))return false;
    data.salvage.push(name);credit(SATELLITE_REWARD,'Satellite');return true;
  }
  function wish(id){
    init();
    if(id!==null&&(!items.has(id)||data.owned.includes(id)))return false;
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
    if(!pos||!init().owned.includes(id))return;
    data.placed[id]=pos;save();
  }
  function pack(id){if(init().owned.includes(id)){delete data.placed[id];save();}}
  return {catalog,items,init,answer,round,recover,buy,wish,welcome,toggleLight,equip,place,pack,position,placement,
    get current(){return owner===RallyLearning.activeProfile().id?data:init();},
    get session(){return session;}};
})();
