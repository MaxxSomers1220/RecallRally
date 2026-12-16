// Bridge centres, door signs and building outlines in each painting's coordinates.
// The final ramp is Suncrest's landing pad. Academy trails handle turns and returns.
function lunarPlan(portrait) {
  if(portrait)return {
    centre:[50,55],radius:[24,8],
    paths:[
      [[36,51],[30,48],[25,45]],
      [[50,45],[50,39],[50,30]],
      [[64,51],[70,48],[75,45]],
      [[32,62],[28,65],[25,68]],
      [[68,62],[72,65],[75,68]],
      [[50,66],[50,78],[50,86]]
    ],
    signs:[[19,44],[50,33],[81,44],[19,82],[81,82],[50,95]],
    facades:[
      '0,32 10,24 25,25 28,32 39,39 37,42 0,44',
      '35,31 42,16 46,10 62,10 54,23 65,31 55,33 44,33',
      '62,40 70,28 83,25 95,29 100,42 75,43',
      '0,65 15,63 29,66 39,75 36,81 0,82',
      '65,67 77,60 92,61 100,67 100,82 60,81'
    ],
    beacons:[[16,24],[60,11.5],[78.5,37.5],[25,77],[82,68]]
  };
  return {
    centre:[50,59],radius:[18,10],
    paths:[
      [[37,53],[32,50],[24,45]],
      [[50,48],[50,42],[50,37]],
      [[63,53],[68,50],[77,45]],
      [[36,68],[32,71],[28,75]],
      [[64,68],[68,71],[73,75]],
      [[50,72],[50,79],[50,86]]
    ],
    signs:[[15,46],[50,39.8],[84,46],[15,87],[85,87],[50,95]],
    facades:[
      '0,39 7,23 9,13 20,10 23,23 33,40 26,45 2,45',
      '41,38 47,12 49,0 57,0 56,14 52,15 59,39',
      '69,41 75,20 82,12 90,14 97,26 100,44 72,44',
      '0,64 8,54 19,53 26,65 29,82 2,86',
      '72,70 79,57 82,46 89,46 94,56 100,57 100,84 72,84'
    ],
    beacons:[[13.5,8.5],[56,3.3],[81,33],[21,79],[85,62]]
  };
}

function lunarCourt({layer,ctx,stations,reduced,restore,enter,rocket,drawPilot,glow,oval}){
  const icons={
    flight:'<path d="M12 2c4 4 4 7 4 11l3 5-5-1h-4l-5 1 3-5c0-4 0-7 4-11Z M10 20l2 2 2-2"/><circle cx="12" cy="10" r="1.6"/>',
    gravity:'<circle cx="12" cy="12" r="7"/><ellipse cx="12" cy="12" rx="12" ry="3" transform="rotate(-33 12 12)"/>',
    star:'<path fill="currentColor" d="m12 2 3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1Z"/>',
    check:'<path d="m4 12 5 5 11-11" stroke-width="3"/>',
    home:'<path d="m2 12 10-9 10 9m-17-2v10h14V10M10 20v-6h4v6"/>'
  };
  const icon=key=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+icons[key]+'</svg>';
  const rooms=[
    {label:'Flight Base',key:'flight',color:'#78eeff'},
    {station:stations[1],key:'comms',color:'#ff97ed'},
    {label:'Gravity Assist',key:'gravity',color:'#9abaff'},
    {station:stations[2],key:'habitat',color:'#75ffbd'},
    {station:stations[0],key:'power',color:'#ffce60'},
    {label:'Fly home',key:'home',color:'#82faff'}
  ];
  const plate=new Image();
  const facade=document.createElementNS('http://www.w3.org/2000/svg','svg');
  facade.setAttribute('viewBox','0 0 100 100');
  facade.setAttribute('preserveAspectRatio','none');
  facade.setAttribute('aria-hidden','true');
  facade.classList.add('lunar-buildings');
  layer.innerHTML=AcademyStore.pet();
  const pet=layer.querySelector('.rr-pet');
  layer.append(facade);
  const status=document.createElement('output');
  status.className='lunar-status';
  status.setAttribute('aria-live','polite');
  layer.append(status);
  let plan,trails,position,tall,sky,width,height,padY,route=[],pending=null;
  let heading=1,stride=0,leap=0,notice=0,elapsed=0,repaired=null;
  const place=(el,[x,y])=>{el.style.left=x+'%';el.style.top=y+'%';};
  for(const [i,room] of rooms.entries()){
    const button=document.createElement('button');
    button.type='button';
    button.className='lunar-site lunar-'+room.key;
    button.style.setProperty('--tone',room.color);
    button.innerHTML='<span><i>'+icon(room.station?'star':room.key)+'</i>'+(room.label||room.station.name)+'</span>';
    button.onclick=()=>go(i);
    room.button=button;
    if(room.key!=='home'){
      const polygon=document.createElementNS(facade.namespaceURI,'polygon');
      polygon.onclick=()=>button.click();
      polygon.onpointerenter=()=>button.classList.add('lit');
      polygon.onpointerleave=()=>button.classList.remove('lit');
      facade.append(polygon);
    }
    layer.append(button);
  }
  function refresh(){
    for(const {station,button,label,key} of rooms){
      if(station){
        button.classList.toggle('online',!!station.lit);
        button.querySelector('i').innerHTML=icon(station.lit?'check':'star');
        button.setAttribute('aria-label',station.name+(station.lit?' · Restored. Visit again.':' · '+station.mission));
      }else button.setAttribute('aria-label',key==='home'?'Fly Suncrest back to Panther Academy':
        'Enter '+label+(key==='gravity'?' Workshop':''));
    }
  }
  function reset(){
    route=[];pending=null;stride=leap=notice=0;repaired=null;
    position=plan.centre;status.textContent='';
    rooms.forEach(room=>room.button.classList.remove('approach'));
    refresh();
  }
  function resize(w,h,screenHeight){
    width=w;
    const portrait=w/h<.91;
    sky=h*(portrait ? .025 : .076);
    height=h-sky;
    // Leave enough space below Suncrest for its label on a short phone screen.
    padY=Math.min(.905,1-48/screenHeight);
    layer.style.top=sky/h*100+'%';
    if(tall===portrait)return;
    const previous=position && trails.nearest(position);
    tall=portrait;
    plan=lunarPlan(tall);
    trails=academyTrails(plan);
    plate.src=tall?ACADEMY_PAINT.lunarPortrait:ACADEMY_PAINT.lunar;
    rooms.forEach(({button},i)=>place(button,plan.signs[i]));
    Array.from(facade.children).forEach((polygon,i)=>polygon.setAttribute('points',plan.facades[i]));
    // Keep a selected destination through rotation, with a route on the new map.
    const wasHeadingTo=pending;
    reset();
    if(previous)position=trails.tracks[previous.trail][previous.step];
    if(wasHeadingTo!==null)go(wasHeadingTo);
  }
  function arrive(i){
    const {station,button,key}=rooms[i];
    route=[];pending=null;stride=0;
    button.classList.remove('approach');
    if(!station){enter(key,button);return;}
    const fresh=restore(station);
    if(fresh){
      refresh();leap=reduced?0:.76;repaired=i;
    }
    status.textContent=(fresh?station.restored:station.name+' online.')+
      (stations.every(s=>s.lit)?' Moon Base online!':'');
    notice=2.6;
  }
  function walk(point,destination=null){
    if(pending!==null)rooms[pending].button.classList.remove('approach');
    pending=destination;
    notice=0;status.textContent='';repaired=null;
    route=trails.route(position,point);
    if(destination!==null)rooms[destination].button.classList.add('approach');
    if(reduced||!route.length){
      position=point;route=[];
      if(destination!==null)arrive(destination);
    }
  }
  function go(i){
    if(pending===i){position=trails.tracks[i].at(-1);arrive(i);return;}
    walk(trails.tracks[i].at(-1),i);
  }
  function visit(station){
    const i=rooms.findIndex(r=>r.station===station);
    rooms[i].button.focus({preventScroll:true});go(i);
  }
  layer.onclick=e=>{
    if(e.target!==layer)return;
    const box=layer.getBoundingClientRect();
    const pt=[(e.clientX-box.left)*100/box.width,(e.clientY-box.top)*100/box.height];
    const near=trails.nearest(pt);
    if(!trails.plaza(pt)&&trails.distance(pt,near.point)>5)return;
    if(trails.plaza(pt))walk(pt);
    else if(near.step===trails.tracks[near.trail].length-1)go(near.trail);
    else walk(near.point);
    layer.focus({preventScroll:true});
  };
  function steer(dx,dy,step){
    const length=Math.hypot(dx,dy);
    const next=[position[0]+dx/length*step*100/width,position[1]+dy/length*step*100/height];
    if(trails.plaza(next)&&trails.plaza(position)){route=[next];return;}
    const score=track=>{
      const end=track.at(-1);
      const vx=(end[0]-50)*width,vy=(end[1]-plan.centre[1])*height;
      return (vx*dx+vy*dy)/Math.hypot(vx,vy);
    };
    const track=trails.plaza(position)?trails.tracks.reduce((a,b)=>score(a)>score(b)?a:b):trails.tracks[trails.nearest(position).trail];
    if(score(track)<=0){route=trails.route(position,plan.centre);return;}
    const i=trails.tracks.indexOf(track);
    if(trails.distance(position,track.at(-1))>.01){
      route=trails.route(position,track.at(-1));pending=i;
    }
  }
  function stop(){
    if(pending!==null)rooms[pending].button.classList.remove('approach');
    pending=null;route=[];stride=0;
  }
  function move(dt,dx,dy){
    let remaining=dt*Math.max(width,height*.78)*((dx||dy) ? .34 : .73);
    if((dx||dy)&&remaining&&!route.length)steer(dx,dy,remaining);
    const start=position;
    while(route.length&&remaining>0){
      const dest=route[0];
      const dist=Math.hypot((dest[0]-position[0])*width/100,(dest[1]-position[1])*height/100);
      if(dist>remaining){
        position=position.map((v,i)=>v+(dest[i]-v)*remaining/dist);
        break;
      }
      remaining-=dist;position=route.shift();
    }
    const delta=position[0]-start[0];
    if(Math.abs(delta)>.001)heading=Math.sign(delta);
    stride=route.length||dx||dy?stride+dt*14:0;
    if(!route.length&&pending!==null)arrive(pending);
    if(notice>0&&(notice-=dt)<=0){status.textContent='';repaired=null;}
    leap=Math.max(0,leap-dt);
  }

  function scene(){
    const h=height+sky;
    ctx.fillStyle='#080a29';ctx.fillRect(0,0,width,h);
    if(plate.naturalWidth)ctx.drawImage(plate,0,sky,width,height);
    const shade=ctx.createLinearGradient(0,sky-1,0,sky+height*.106);
    shade.addColorStop(0,'#080a29');shade.addColorStop(1,'#080a2900');
    ctx.fillStyle=shade;ctx.fillRect(0,sky-1,width,height*.11);
    const time=reduced?0:elapsed;
    for(const [i,room] of rooms.entries()){
      const track=trails.tracks[i],lit=room.station?.lit,color=room.color;
      if(i<5){
        const [x,y]=plan.beacons[i];
        const r=height*(lit ? .049 : .017)*(1+.22*Math.sin(time*3+i));
        glow(x*width/100,sky+y*height/100,r,color+'a6');
      }
      if(lit||i===pending){
        // Running lights along each bridge point back to the newly powered hub.
        const pts=track.slice(10);
        for(let j=0;j<3;j++){
          const u=(j/3+time*.55)%1;
          const [a,b]=pts[Math.floor((i===pending?u:1-u)*(pts.length-1))];
          glow(a*width/100,sky+b*height/100,height*.017,color+'cc');
          oval(a*width/100,sky+b*height/100,height*.004,height*.0025,'#fff');
        }
      }
    }
    if(repaired!==null&&!reduced){
      const [x,y]=plan.beacons[repaired];
      const t=2.6-notice;
      if(t<1.4)for(let j=0;j<22;j++){
        const a=j*Math.PI/11,r=height*t*(.07+.018*(j%3));
        const px=x*width/100+r*Math.cos(a),py=sky+y*height/100+r*Math.sin(a)+height*t*t*.06;
        glow(px,py,height*.015,rooms[repaired].color+'99');
        oval(px,py,height*.003,height*.003,'#fff5bb');
      }
    }
    if(stations.every(station=>station.lit)){
      // Orbiting lights on the central platform celebrate all three repairs.
      const [cx,cy]=plan.centre;
      for(let j=0;j<12;j++){
        const a=time*.65+j*Math.PI/6;
        const px=width*(cx+.85*plan.radius[0]*Math.cos(a))/100;
        const py=sky+height*(cy+.9*plan.radius[1]*Math.sin(a))/100;
        glow(px,py,height*.021,'#ffcd4ce6');
        oval(px,py,height*.0045,height*.003,'#fff7b1');
      }
    }
    const pad=width/2,bottom=sky+height*padY,size=Math.min(height*.166,width*.196);
    oval(pad,bottom+size*.045,size*.49,size*.105,'#0d1133','#444a9b',2);
    oval(pad,bottom,size*.48,size*.1,'#192859','#78ffff',2);
    oval(pad,bottom,size*.34,size*.067,'#262765','#fa91fc',2);
    return {pad,bottom,size};
  }
  function draw(dt,dx,dy){
    elapsed+=dt;move(dt,dx,dy);
    const {pad,bottom,size}=scene();
    rocket(pad,bottom,size,0);
    const [x,y]=position;
    const scale=Math.min(height*(tall ? .112 : .137),width*.174)/146*(1+.007*(y-plan.centre[1]));
    const lift=Math.sin(Math.PI*leap/.76)*58;
    drawPilot(x*width/100,sky+y*height/100,scale,heading,stride,lift);
    if(pet){
      pet.style.width=scale*72/width*100+'%';
      pet.style.transform='translate(-50%,-95%)';
      place(pet,[x+heading*scale*70/width*100,y]);
    }
  }
  return {resize,reset,visit,draw,scene,stop,
    jump(){if(!leap&&!reduced)leap=.76;},
    get flight(){return rooms[0].button;}};
}
