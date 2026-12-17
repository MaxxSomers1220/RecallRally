// A round trip from the academy. No profile, reward, or save mutations.
function visitNeonMoon(berth, reduced, resetCourt) {
  const stations = [
    {x:185, name:'Power Relay', mission:'Light the landing deck.', restored:'Landing deck lit.', color:'#5efaff'},
    {x:740, name:'Comms Tower', mission:'Reconnect the base to Panther Academy.', restored:'Academy signal restored.', color:'#ff65c7'},
    {x:1310, name:'Habitat Hub', mission:'Bring the crew quarters online.', restored:'Crew quarters online.', color:'#ffda62'}
  ];
  const flightBaseX=1700, gravityX=2360, deckEnd=gravityX+170;
  let doorOpen=0;
  const academy = berth.closest('.academy-court');
  const ship = berth.querySelector('img');
  const base = new Image();
  base.src = ACADEMY_PAINT.moon;
  const gate=new Image(),hangar=new Image();
  gate.src=ACADEMY_PAINT.gate;
  const observatory=new Image();
  observatory.src=ACADEMY_PAINT.gravity;
  const dialog = document.createElement('dialog');
  dialog.className = 'luna';
  dialog.setAttribute('aria-label','Neon Moon • Suncrest flight');
  dialog.innerHTML = `
    <canvas tabindex="-1" aria-label="Moonwalk. Move with the arrow keys, jump with Space or tap a power star. Walk right for the Flight Base and Gravity Assist Workshop or left for Suncrest." aria-hidden="true"></canvas>
    <section class="lunar-court" tabindex="-1" aria-label="Lunar courtyard. Tap a building to visit, walk with arrow keys or WASD, or restore a station marked with a star." hidden></section>
    <section class="luna-briefing" aria-label="Flight briefing" hidden>
      <strong>PIP · FLIGHT CREW</strong><em>◉ +${SATELLITE_REWARD} PER SATELLITE</em>
      <p>Pilot, Moon Base needs parts from retired satellites! Follow a craft and collect one at the end. Fly from launch again for another 3 coins!</p>
      <div><button type="button" data-leave-hangar>Back outside</button>
      <button type="button" data-board>Board Kestrel ›</button></div>
    </section>
    <button class="luna-exit" type="button">‹ Academy</button>
    <button class="luna-switch" type="button" hidden>
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round">
        <path d="M9 2a10 10 0 1 0 13 13A10 10 0 0 1 9 2Zm8 0v7m-3.5-3.5h7"/>
        <path d="M6 4 2 6v14l6-2 8 2 6-2V4l-6 2-8-2ZM8 4v14m8-12v14"/>
      </svg><span>Moonwalk</span>
    </button>
    <button class="luna-skip" type="button">Skip flight ›</button>
    <div class="luna-guides" hidden>
      <button type="button" class="luna-flight-guide">Flight Base ›</button>
      <button type="button" class="luna-gravity-guide" aria-label="Go to Gravity Assist Workshop">Gravity Assist ›</button>
    </div>
    <button type="button" class="luna-counter" aria-expanded="false" aria-controls="luna-missions" hidden>
      Missions <span aria-hidden="true"><i>★</i><i>★</i><i>★</i></span>
    </button>
    <div class="luna-logo" hidden><b>NEON MOON</b><small>LUNAR BASE • 1986</small></div>
    <button type="button" class="luna-home" aria-label="Fly Suncrest back to Panther Academy" hidden><span>Fly home</span></button>
    <button type="button" class="luna-flight-door" hidden>Approach</button>
    <button type="button" class="luna-gravity-door" hidden>Approach</button>
    <div class="luna-dock" hidden>
      <button type="button" data-luna="left" aria-label="Walk left">←</button>
      <button type="button" data-luna="right" aria-label="Walk right">→</button>
      <output aria-live="polite"></output>
      <button type="button" data-luna="jump" class="luna-jump">Jump ↑</button>
    </div>
    <section class="luna-missions" id="luna-missions" aria-label="Moon Base missions" hidden>
      <p>Restore the Moon Base</p>
      <ul>${stations.map((station,index)=>`
        <li><button type="button" data-station="${index}">
          <strong>${station.name}</strong>
          <span>${station.mission}</span>
        </button></li>`).join('')}</ul>
    </section>`;
  const find = s => dialog.querySelector(s);
  const canvas=find('canvas'), ctx=canvas.getContext('2d');
  const counter=find('.luna-counter'), message=find('output');
  const home=find('.luna-home'),skip=find('.luna-skip');
  const flightDoor=find('.luna-flight-door'),gravityDoor=find('.luna-gravity-door');
  const buildings=[
    {x:flightBaseX,name:'Flight Base',guide:find('.luna-flight-guide'),door:flightDoor,enter:()=>showHangar(true)},
    {x:gravityX,name:'Gravity Assist Workshop',guide:find('.luna-gravity-guide'),door:gravityDoor,
      enter:()=>openAtlas(gravityDoor,true)}
  ];
  const missionPanel=find('.luna-missions');
  const missionButtons=Array.from(missionPanel.querySelectorAll('button'));
  const indicators=Array.from(counter.querySelectorAll('i'));
  const portrait = new Image();
  const art=renderGameHero(avatarLook,{idPrefix:'luna-face',pose:'idle'}).replace(/<image\b[^>]*>/g,'');
  portrait.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="180" height="180" viewBox="76 43 160 160">'+art+'</svg>');
  const tau=Math.PI*2,clamp=(x,min,max)=>Math.max(min,Math.min(max,x));
  const ease=t=>t*t*(3-2*t);
  let seed=1986;
  const random=()=>((seed=seed*16807%2147483647)/2147483647);
  const dust=Array.from({length:160},()=>[random(),random(),random(),random()]);
  let W,H,ground,scale,screenX,t=0,flight=0,frame,last,landed=false,step=-1;
  let x=0,y=0,vy=0,face=1,stride=0,target=null,assist=false,queued=0;
  let guide=null,charge=0,celebrate=-10,beat=-1;
  const held=new Map(), sparks=[];
  const pressed=key=>[...held.values()].includes(key);
  const shipX=-175;
  let homeTime=null,inCourt=true,atlasOpen=false;
  const layer=find('.lunar-court'),switcher=find('.luna-switch');
  const court=lunarCourt({layer,ctx,stations,reduced,restore,rocket,glow,oval,
    enter(key,button){
      releaseAll();
      if(key==='home')beginReturn();
      else if(key==='flight')showHangar(true);
      else openAtlas(button,true);
    },
    drawPilot(px,py,size,direction,walk,lift){
      face=direction;stride=walk;y=lift;
      ctx.save();ctx.translate(px,py);ctx.scale(size,size);
      ctx.translate(0,-ground);astronaut(0);ctx.restore();
      y=0;
    }
  });
  function resize(){
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if(!w||!h)return;
    const d=Math.min(devicePixelRatio||1,2,2300/Math.max(w,h));
    canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);
    H=w<h?Math.max(940,600*h/w):720;W=H*w/h;scale=canvas.height/H;
    ground=H*(w<h ? .736 : .78);
    court.resize(W,H,h);
    const bay=w<h?ACADEMY_PAINT.hangarPortrait:ACADEMY_PAINT.hangar;
    if(hangar.getAttribute('src')!==bay)hangar.src=bay;
  }

  // The same audio graph and mute/volume preferences as the academy.
  const voices=new Set();
  function note(hz,duration,level=.04,delay=0,music=false,endHz=hz){
    if(!soundOn||!audioContext||!fxBus||document.hidden||music&&!musicPrefs.on)return;
    const osc=audioContext.createOscillator(), gain=audioContext.createGain();
    const at=audioContext.currentTime+delay;
    osc.type=music?'triangle':'sine';
    osc.frequency.setValueAtTime(hz,at);
    osc.frequency.exponentialRampToValueAtTime(endHz,at+duration);
    gain.gain.setValueAtTime(0,at);
    gain.gain.linearRampToValueAtTime(level,at+.015);
    gain.gain.exponentialRampToValueAtTime(.0001,at+duration);
    osc.connect(gain);gain.connect(music?musicBus:fxBus);
    voices.add(osc);osc.onended=()=>voices.delete(osc);
    osc.start(at);osc.stop(at+duration);
  }
  function chord(notes){
    notes.forEach((hz,i)=>note(hz,.55,.064,i*.085));
  }
  function score(){
    const n=Math.floor(t*6);
    if(n===beat)return;
    beat=n;
    const bass=[110,87.31,130.81,98][Math.floor(n/8)%4];
    if(n%2===0)note(bass,.36,.12,0,true);
    const riff=[2,3,4,6,5,4,3,4];
    note(bass*riff[n%8]*(charge===3?2:1),.35,.055,0,true);
  }
  function gradient(y0,y1,stops){
    const g=ctx.createLinearGradient(0,y0,0,y1);
    stops.forEach((c,i)=>g.addColorStop(i/(stops.length-1),c));return g;
  }
  function box(x,y,w,h,color){
    ctx.fillStyle=color;ctx.fillRect(x,y,w,h);
  }
  function oval(x,y,w,h,c,edge,line=2){
    ctx.beginPath();ctx.ellipse(x,y,w,h,0,0,tau);
    ctx.fillStyle=c;ctx.fill();
    if(edge){ctx.strokeStyle=edge;ctx.lineWidth=line;ctx.stroke();}
  }
  function path(points,color,width=2,fill=false){
    ctx.beginPath();for(const [x,y] of points)ctx.lineTo(x,y);
    if(fill){ctx.closePath();ctx.fillStyle=color;ctx.fill();}
    else{ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();}
  }
  function glow(x,y,r,color){
    const g=ctx.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');
    box(x-r,y-r,2*r,2*r,g);
  }
  function star(x,y,r,c){
    glow(x,y,r*2.6,c+'8a');
    const points=Array.from({length:10},(_,i)=>{
      const a=tau*i/10,s=i%2?r*.47:r;return [x+Math.sin(a)*s,y-Math.cos(a)*s];
    });
    path(points,c,0,true);
    path([...points,points[0]],'#fffbd9',2);
    for(let i=0;i<10;i+=2)path([points[i],[x,y],points[(i+1)%10]],'#ffffff8a',0,true);
  }
  function rocket(cx,bottom,height,thrust){
    const w=height*2/3;
    if(thrust>0){
      ctx.save();ctx.globalCompositeOperation='lighter';
      for(const k of [-1,0,1]){
        const px=cx+k*w*.19,py=bottom-(k?.059:.016)*height;
        const size=(k?.05:.094)*height;
        const plume=height*thrust*(k?.61:1)*(.94+.06*Math.sin(flight*79+k));
        glow(px,py,size*3,'#44dfffaa');
        for(const [s,color] of [[1.2,'#2164ff88'],[.84,'#12cfff'],[.55,'#fffbdb']]){
          ctx.beginPath();ctx.moveTo(px-size*s,py);
          ctx.quadraticCurveTo(px-size*s*.8,py+plume*s*.4,px,py+plume*s);
          ctx.quadraticCurveTo(px+size*s*.8,py+plume*s*.4,px+size*s,py);
          ctx.fillStyle=color;ctx.fill();
        }
      }
      ctx.restore();
    }
    if(ship.naturalWidth)ctx.drawImage(ship,cx-w/2,bottom-height,w,height);
  }
  function flightSky(speed,opacity){
    ctx.save();
    ctx.globalAlpha=opacity;
    box(0,0,W,H,gradient(0,H,['#050925','#281757','hsl(218,74%,'+(72-50*speed)+'%)']));
    for(const [a,b,c,d] of dust){
      const y=H*((b+speed*speed*(2+c*2)+flight*c*.15)%1);
      const len=(2+speed*speed*120)*c;
      path([[a*W,y],[a*W+(a-.5)*len*.32,y+len]],d>.7?'#fdd7ff9e':'#9df8ff85',1+d*2);
    }
    ctx.restore();
  }
  function ascent(){
    const b=ship.getBoundingClientRect(),ratio=H/canvas.clientHeight;
    const u=clamp((flight-1.65)/1.65,0,1),v=ease(u);
    const cx=(b.left+b.width/2)*ratio*(1-v)+W*.5*v;
    const bottom=b.bottom*ratio*(1-v)+H*.59*v-90*Math.sin(u*Math.PI);
    const height=b.height*ratio*(1-v)+Math.min(H*.41,W*.54)*v;
    const ignition=clamp((flight-1.17)*3,0,1);
    if(u>0)flightSky(u,Math.min(1,u*2));
    if(ignition&&u<1){
      const z=clamp((flight-1.17)/1.7,0,1);
      ctx.globalAlpha=(1-u)*ignition;
      for(const [a,b,c,d] of dust.slice(0,78)){
        oval(cx+(a-.5)*z*W,bottom+u*H-z*H*.26*b,8+70*c*z,11+45*c*z,d<.55?'#acbde9':'#fff5df');
      }
      ctx.globalAlpha=1;
    }
    if(v>.5){
      glow(cx,bottom-height*.35,height*1.25,'#526aff55');
      for(const r of [0,.33,.66]){
        const cycle=(flight+r)%1;
        ctx.globalAlpha=(1-cycle)*(2*v-1);
        oval(cx,bottom-height*(.86-cycle*1.7),height*(.2+cycle),height*(.07+cycle*.3),'#3fc5ff22','#5ee8ff',4);
      }
      ctx.globalAlpha=1;
    }
    rocket(cx,bottom,height,ignition);
    if(flight<1.17){
      const n=Math.min(2,Math.floor(flight/.39));
      if(step!==n){step=n;note(440,.22);}
      const cy=H*.32;
      glow(W/2,cy,92,'#081641ee');
      ctx.textAlign='center';ctx.font='italic 1000 82px system-ui';
      ctx.lineWidth=8;ctx.strokeStyle='#132446';ctx.strokeText(3-n,W/2,cy+23);
      ctx.fillStyle='#ffed96';ctx.fillText(3-n,W/2,cy+23);
    }else if(step<3){
      step=3;note(74,2,.16,0,false,280);chord([330,440,660,880]);
    }
    if(flight>3.8)box(0,0,W,H,'rgba(210,248,255,'+clamp((flight-3.8)*2.5,0,1)+')');
  }
  function arrive(){
    if(landed)return;
    landed=true;dialog.dataset.landed='true';
    for(const el of [counter,switcher,find('.luna-logo')])el.hidden=false;
    skip.hidden=find('.luna-exit').hidden=true;
    setView(true);
    chord([440,554,659,880]);
  }
  function setView(courtyard){
    releaseAll();
    if(!missionPanel.hidden)showMissions(false);
    inCourt=courtyard;
    dialog.toggleAttribute('data-court',inCourt);
    dialog.setAttribute('aria-label',inCourt?'Neon Moon courtyard':'Neon Moon · Moonwalk');
    switcher.querySelector('span').textContent=inCourt?'Moonwalk':'Courtyard';
    layer.hidden=!inCourt;
    canvas.setAttribute('aria-hidden',String(inCourt));
    for(const el of [find('.luna-guides'),find('.luna-dock')])el.hidden=inCourt;
    flightDoor.hidden=gravityDoor.hidden=home.hidden=true;
    target=null;assist=false;queued=x=y=vy=stride=0;face=1;
    sparks.length=0;
    court.reset();
    message.textContent=charge===3?'Base online! Walk right to visit the Flight Base.':
      'Jump into a power star or choose a station in Missions.';
    (inCourt?layer:canvas).focus({preventScroll:true});
  }
  switcher.onclick=()=>setView(!inCourt);
  function restore(station){
    if(station.lit)return false;
    station.lit=true;charge++;celebrate=t;
    const i=stations.indexOf(station);
    indicators[i].classList.add('charged');
    missionButtons[i].querySelector('span').textContent='Restored. Visit again.';
    counter.setAttribute('aria-description',charge+' of 3 stations restored.');
    chord(charge===3?[440,554,659,880,1108,1318]:[523,659,784]);
    message.textContent=charge===3
      ? station.restored+' Base online! Visit the Flight Base for a space flight.'
      : station.restored+' '+charge+' of 3 stations restored.';
    return true;
  }
  function panorama(){
    const progress=clamp(x/gravityX,0,1);
    const w=Math.max(W*1.1,Math.min(1680,H*2)),h=w/2;
    const shift=clamp(w*(.28+.46*progress)-W*(W<H ? .49 : .285),0,w-W);
    const horizon=W<H ? ground-h*.75 : (H-h)*.45;
    box(0,0,W,H,'#050923');
    if(base.naturalWidth)ctx.drawImage(base,-shift,horizon,w,h);
    if(horizon>0)box(0,horizon-1,W,46,gradient(horizon-1,horizon+45,['#050923','#05092300']));
    for(const [a,b,c,d] of dust){
      const px=a*W,py=b*H*.49;
      ctx.globalAlpha=.5+.45*Math.sin(c*15+t*(reduced?0:1.4));
      box(px,py,1+d,1+d,'#ffffff');
      if(c>.94){box(px-4,py,9,1,'#b6ffff');box(px,py-4,1,9,'#d6ffff');}
    }
    ctx.globalAlpha=1;
    // A commuter train crosses the elevated track behind the landing deck.
    const rail=ground-46;
    for(let j=0;j<W+200;j+=165){
      const a=j-((x+300)*.55)%165;
      box(a,rail,18,50,'#141937');box(a,rail,3,50,'#8778b6');
    }
    box(0,rail,W,9,'#191a3c');box(0,rail,W,2,'#ff89d6');
    const car=((reduced?0:t*96)+W*.75)%(W+520)-300-x*.13;
    for(let i=0;i<4;i++){
      const a=car-i*72;
      box(a,rail-14,70,13,'#50558c');box(a,rail-14,70,2,'#ccd2ff');
      for(let j=0;j<7;j++)box(a+4+j*9,rail-10,6,4,'#ffeaa2');
    }
    glow(car+70,rail-7,20,'#ffec97');
    if(charge===3){
      for(let i=0;i<5;i++){
        const a=W*(.14+.18*i);
        path([[a,rail],[a+Math.sin((reduced?0:t)*.8+i)*125,60]],'#92fffa50',13);
      }
    }
  }
  function deck(){
    const y=ground;
    box(0,y,W,H-y,gradient(y,H,['#665aa2','#221e52','#080c28']));
    box(0,y,W,6,'#131a3f');box(0,y,W,2,'#9fffff');
    for(let i=0;i<4;i++)box(0,y+15+12*i*i,W,2,'#9384bf80');
    for(let i=-16;i<17;i++){
      const a=100*i-((x+250)%100),b=W/2+a;
      path([[b,y],[b+a*.9,H]],'#0c103b',3);
      box(b+4,y+6,85,4,stations[0].lit?(i%3?'#ffca71':'#fff1c5'):'#82738e');
      box(b+4,y+35,90,10,'#171339');
      box(b+6,y+37,86,3,charge===3?'#ffe67f':'#fb62d1');
    }
  }
  function tower(px,station,index){
    if(px<-45||px>W+45)return;
    const {lit,color,name}=station;
    const py=ground-8;
    ctx.save();ctx.translate(px,py);
    box(-38,-13,76,21,'#0e1032');
    box(-35,-12,70,5,'#9398cb');
    box(-19,-66,38,54,'#263261');
    box(-18,-63,6,48,'#a9b7ef');
    for(let i=0;i<4;i++)box(-8,-54+i*9,20,4,lit?color:'#101738');
    box(-25,-74,50,13,'#080f2a');box(-22,-72,44,5,lit?color:'#ef8a6f');
    if(lit){
      box(-2,-181,4,110,color);
      glow(0,-76,77,color+'9e');
    }
    if(px<30||px>W-30){
      ctx.restore();
      return;
    }
    const dy=-185+(reduced?0:7*Math.sin(t*2.8+index));
    ctx.strokeStyle=color;ctx.lineWidth=2;
    ctx.beginPath();ctx.arc(0,dy,41,0,tau);ctx.stroke();
    if(lit)oval(0,dy,34,34,'#172d51',color);
    star(0,dy,lit?21:32,color);
    if(!lit){
      path([[-10,dy-66],[0,dy-57],[10,dy-66]],'#fff5af',4);
    }
    ctx.font='700 '+Math.max(18,12*W/canvas.clientWidth)+'px system-ui';
    ctx.textAlign='center';ctx.textBaseline='middle';
    const labelWidth=ctx.measureText(name).width+24;
    ctx.translate(clamp(px,labelWidth/2+5,W-labelWidth/2-5)-px,0);
    box(-labelWidth/2,dy-112,labelWidth,32,'#101637ee');
    box(-labelWidth/2,dy-81,labelWidth,2,color);
    ctx.fillStyle='#fff9e1';ctx.fillText(name,0,dy-96);
    ctx.restore();
  }
  function drawFlightBase(px,dt){
    const ready=atBuilding(flightBaseX),goal=ready?1:0;
    doorOpen=reduced?goal:doorOpen+clamp(goal-doorOpen,-dt*2.5,dt*2.5);
    if(px<-250||px>W+250)return;
    ctx.save();ctx.translate(px,ground);
    const width=Math.min(W*.73,478),light=ready?'#ffe992':'#86ffff';
    oval(0,1,width*.52,13,'#080c29bb');
    // Lay out the lettering, beacons and sliding airlock in the gate artwork's coordinates.
    ctx.scale(width/1402,width/1402);ctx.translate(-701,-1057);
    if(gate.naturalWidth)ctx.drawImage(gate,0,0);
    else box(20,490,1362,567,'#18254a');
    ctx.textAlign='center';ctx.font='italic 1000 79px system-ui';
    ctx.shadowColor=ready?'#ff8f00':'#31b5ff';ctx.shadowBlur=9;
    ctx.fillStyle=light;ctx.fillText('FLIGHT BASE',701,669,601);
    ctx.shadowBlur=0;
    const clock=reduced?0:t;
    for(const [i,[x,y]] of [[701,60],[620,184],[783,214],[160,339],[1270,345]].entries()){
      const halo=43+24*Math.cos(clock*3+i);
      glow(x,y,halo,'#ff426ddd');oval(x,y,8,8,'#fff8c3');
    }
    const opening=[[348,1058],[348,820],[438,730],[964,730],[1054,820],[1054,1058]];
    if(doorOpen<1){
      ctx.save();
      path(opening,'#0b112a00',0,true);ctx.clip();
      const steel=gradient(725,1060,['#122044','#647ea0','#1f2851']);
      for(const side of [-1,1]){
        ctx.save();ctx.translate(701+side*360*ease(doorOpen),0);ctx.scale(side,1);
        box(0,724,360,340,steel);
        for(let i=0;i<7;i++)box(0,749+i*48,360,7,'#1c2946');
        box(0,719,24,340,'#081a39');box(10,719,8,340,'#ff716b');ctx.restore();
      }
      ctx.restore();
    }
    if(ready){
      for(let i=0;i<4;i++){
        const d=(i/4+clock*.55)%1;
        for(const side of [-1,1])glow(701+side*(105+175*d),989+68*d,12+37*d,'#ffb02adc');
      }
    }
    ctx.restore();
  }
  function drawGravityWorkshop(px){
    if(px<-266||px>W+266)return;
    const width=Math.min(W*.76,526),clock=reduced?0:t;
    ctx.save();ctx.translate(px,ground);
    oval(0,2,width*.48,13,'#070a27b8');
    ctx.scale(width/1457,width/1457);ctx.translate(-730,-1067);
    if(observatory.naturalWidth)ctx.drawImage(observatory,0,0);
    else box(240,550,980,516,'#152756');
    ctx.textAlign='center';
    ctx.font='italic 1000 63px system-ui';ctx.fillStyle='#9affff';
    ctx.fillText('GRAVITY ASSIST',730,818,512);
    // Miniature moving orrery behind the observatory glass.
    ctx.save();ctx.translate(730,397);ctx.rotate(-.28);
    glow(0,0,160,'#ff9b3fbd');
    oval(0,0,55,55,'#ffcb42','#fffbd0',6);
    for(const [i,c] of ['#5bfaff','#ff9fdc','#ffce7c'].entries()){
      const r=118+i*79,a=clock*(.96-.32*i)+i*2.35;
      oval(0,0,r,r*.39,'#00000000','#9aeaffb3',4);
      const dx=r*Math.cos(a),dy=r*.39*Math.sin(a);
      glow(dx,dy,46,c+'97');oval(dx,dy,i*4+15,i*4+15,c,'#efffff',3);
      if(i===2)oval(dx,dy,42,9,'#00000000',c,4);
    }
    ctx.restore();
    for(const [i,[a,b]] of [[332,16],[734,53],[1348,489]].entries())
      glow(a,b,48+Math.cos(clock*3+i)*17,'#ff315bbe');
    if(atBuilding(gravityX))glow(730,1020,180,'#52fffca8');
    ctx.restore();
  }
  function astronaut(px){
    const ink='#0d1235',white='#fff8ef',blue='#6383d3';
    ctx.save();ctx.translate(px,ground);
    oval(0,4,40-y*.08,7,'#07082a8c');
    ctx.translate(0,-y);ctx.scale(face,1);
    const walk=Math.sin(stride), lift=y>0;
    const limb=(a,b,c)=>{
      path([a,b,c],ink,20);
      path([a,b,c],white,14);
    };
    ctx.lineCap='round';
    box(-35,-79,25,47,ink);box(-32,-76,20,37,blue);box(-31,-71,4,24,'#7ffbff');
    if(lift)glow(-24,-22,24,'#56faff');
    for(const side of [-1,1]){
      const knee=lift?side*15:walk*side*13;
      const foot=side*11+knee, fy=lift?-15-side*8:-7-Math.max(0,side*walk)*9;
      limb([side*9,-39],[knee+side*12+5,-25],[foot,fy]);
      oval(foot+4,fy,13,8,blue,ink,3);box(foot,fy-4,12,3,white);
    }
    oval(0,-59,26,31,white,ink,4);
    box(-20,-49,40,9,blue);box(-10,-47,19,6,'#172751');
    star(0,-63,10,'#ffac25');
    for(const side of [-1,1]){
      const hand=side*(lift?49:30)-walk*11*side,hy=lift?-82+side*8:-44+side*walk*6;
      limb([side*20,-72],[side*34,-57],[hand,hy]);
      oval(hand,hy,10,10,'#ed475a',ink,3);
    }
    oval(0,-106,41,40,white,ink,4);
    oval(-37,-104,9,17,blue,ink,3);oval(-37,-104,4,9,'#68ffff');
    ctx.translate(5,-106);
    oval(0,0,34,33,'#306194',ink,4);
    ctx.beginPath();ctx.arc(0,0,32,0,tau);ctx.clip();
    if(portrait.naturalWidth)ctx.drawImage(portrait,-33,-33,66,66);
    oval(-15,-20,10,4,'#ffffff95');
    ctx.restore();
  }
  function burst(px,py,color){
    if(reduced)return;
    for(let i=0;i<34;i++){
      const a=random()*tau,v=80+random()*200;
      sparks.push({px,py,vx:v*Math.cos(a),vy:v*Math.sin(a),life:1,color});
    }
  }
  function jump(){queued=.16;}
  const approachX=location=>location-(location===gravityX?165:112);
  const atBuilding=location=>Math.abs(x-location)<=(location===gravityX?176:135)&&y===0;
  function placeDoor({door,guide,x:location,name}){
    const px=(screenX+location)*canvas.clientWidth/W;
    door.hidden=px<55||px>canvas.clientWidth-55;
    if(door.hidden)return;
    door.style.left=px+'px';
    door.style.top=(ground-(door===gravityDoor?37:70))*canvas.clientHeight/H+'px';
    const ready=atBuilding(location),label=(ready?'Enter ':'Walk to ')+name;
    if(door.getAttribute('aria-label')===label)return;
    door.setAttribute('aria-label',label);
    door.textContent=ready?'Enter ›':'Approach';
    door.classList.toggle('ready',ready);
    if(ready&&(target===approachX(location)||target===null)){
      message.textContent=door===flightDoor?'Flight Base. Enter to fly or walk right to the Gravity Assist Workshop.':
        'Gravity Assist Workshop. Learn to fly the Kestrel with Professor Fizzwick.';
      if(document.activeElement===guide)door.focus({preventScroll:true});
    }
  }
  function beginReturn(){
    if(reduced){dialog.close();return;}
    homeTime=0;
    stride=y=0;
    releaseAll();
    dialog.dataset.returning='true';
    dialog.setAttribute('aria-label','Returning to Panther Academy');
    skip.hidden=false;
    skip.focus({preventScroll:true});
    chord([659,554,440]);
    note(90,.98,.12,.43,false,480);
  }
  function flyHome(dt){
    homeTime+=dt;
    flight+=dt;
    if(homeTime<1.4){
      const board=ease(clamp(homeTime/.48,0,1));
      const thrust=clamp((homeTime-.43)/.26,0,1);
      const lift=clamp((homeTime-.62)/.78,0,1);
      const launch=inCourt?court.scene():drawMoonDeck(dt);
      const {pad}=launch,height=inCourt?launch.size:launch.height;
      const floor=inCourt?launch.bottom:ground;
      if(lift)flightSky(lift,ease(lift));
      rocket(pad,floor-lift*lift*(floor+height),height,thrust);
      if(board<1){
        // Bring the astronaut up to Suncrest's cockpit before ignition.
        ctx.save();
        ctx.translate(pad+(inCourt?0:x-shipX)*(1-board),floor-height*.63*board);
        const suit=(inCourt?height/168:1)*(1-.86*board);
        ctx.scale(suit,suit);
        ctx.translate(0,-ground);
        astronaut(0);
        ctx.restore();
      }
    }else{
      // The academy sits behind the transparent dialog. Land on its actual pad.
      const b=ship.getBoundingClientRect(),ratio=H/canvas.clientHeight;
      const remaining=1-clamp((homeTime-1.4)/1.04,0,1);
      const height=b.height*ratio;
      const bottom=b.bottom*ratio-(b.bottom*ratio+height)*remaining*remaining;
      flightSky(remaining,ease(remaining));
      rocket((b.left+b.width/2)*ratio,bottom,height,Math.sin(remaining*Math.PI)*.55);
      if(!remaining)dialog.close();
    }
  }
  function drawMoonDeck(dt){
    // Leave room for both the observatory and the astronaut on narrow screens.
    const pan=clamp((x-flightBaseX)/420,0,1)*Math.max(0,165-.155*W);
    screenX=clamp(W*.43-x-pan,W-deckEnd-W*.62,W*.49-shipX);
    panorama();deck();
    const pad=screenX+shipX,height=Math.min(W*.37,330);
    oval(pad,ground,height*.34,height*.042,'#131838','#98fcff',3);
    for(const [i,s] of stations.entries())tower(screenX+s.x,s,i);
    drawFlightBase(screenX+flightBaseX,dt);
    drawGravityWorkshop(screenX+gravityX);
    return {pad,height};
  }
  function play(dt){
    score();
    if(inCourt){
      court.draw(dt,Number(pressed('right'))-Number(pressed('left')),Number(pressed('down'))-Number(pressed('up')));
      return;
    }
    const dir=Number(pressed('right'))-Number(pressed('left'));
    if(dir){target=null;assist=false;}
    const pace=target===approachX(gravityX)?480:300;
    const dx=target===null?dir*300*dt:clamp(target-x,-pace*dt,pace*dt);
    if(assist&&target!==null&&Math.abs(target-x)<174&&!y)jump();
    if(queued>0&&y===0){vy=592;queued=0;note(240,.36,.06,0,false,725);}
    queued=Math.max(0,queued-dt);
    vy-=890*dt;y=Math.max(0,y+vy*dt);
    if(!y)vy=0;
    if(dx)face=Math.sign(dx);
    x=clamp(x+dx,shipX,deckEnd);
    stride=dx?stride+dt*13:0;
    if(target===x&&!assist)target=null;
    for(const s of stations){
      if(s.lit||Math.abs(x-s.x)>55||y<62)continue;
      restore(s);
      if(assist&&target===s.x)assist=false;
      burst(s.x,ground-185,s.color);
    }
    if(y===0&&x-shipX<=45){
      beginReturn();
      if(!reduced)flyHome(0);
      return;
    }
    const {pad,height:shipHeight}=drawMoonDeck(dt);
    rocket(pad,ground,shipHeight,0);
    const ratio=canvas.clientWidth/W;
    home.hidden=pad<0;
    if(!home.hidden){
      home.style.left=pad*ratio+'px';
      home.style.top=ground*ratio+'px';
      home.style.width=shipHeight*ratio*2/3+'px';
      home.style.height=(shipHeight*ratio+38)+'px';
    }
    astronaut(screenX+x);
    buildings.forEach(placeDoor);
    const nearest=stations.filter(s=>!s.lit).sort((a,b)=>Math.abs(a.x-x)-Math.abs(b.x-x))[0];
    guide=null;
    if(nearest){
      const pos=screenX+nearest.x;
      if(pos<30||pos>W-30){
        guide={px:pos<30?65:W-65,star:nearest};
        ctx.save();ctx.translate(guide.px,ground-185);
        ctx.scale(pos<30?-1:1,1);
        oval(0,0,48,36,'#0b133cde','#ffeaab');
        star(-9,0,21,nearest.color);
        path([[18,-11],[30,0],[18,11]],'#fff4ab',5);ctx.restore();
      }
    }
    if(!reduced&&charge===3&&t-celebrate<5&&sparks.length<75)
      burst(random()*W-screenX,H*(.18+.23*random()),stations[Math.floor(random()*3)].color);
    for(let i=sparks.length-1;i>=0;i--){
      const p=sparks[i];p.px+=dt*p.vx;p.py+=dt*p.vy;p.vy+=dt*235;p.life-=dt;
      if(p.life<0){sparks.splice(i,1);continue;}
      ctx.globalAlpha=p.life;box(p.px+screenX,p.py,5,5,p.color);
    }
    ctx.globalAlpha=1;
    if(t<.45&&!reduced)box(0,0,W,H,'rgba(210,248,255,'+(1-t/.45)+')');
  }
  const briefing=find('.luna-briefing');
  const board=find('[data-board]');
  let inside=false,entryTime=0,boardingTime=null;
  function showHangar(show){
    inside=show;
    dialog.toggleAttribute('data-hangar',show);
    briefing.hidden=!show;
    releaseAll();
    if(show){
      entryTime=0;boardingTime=null;
      board.disabled=false;
      face=1;
      board.focus({preventScroll:true});
      chord([330,494,659]);
    }else{
      stride=0;
      (inCourt?court.flight:flightDoor).focus({preventScroll:true});
    }
  }
  function drawBay(floor,unit,clock,launch){
    box(0,0,W,H,gradient(0,H,['#080e2b','#143764','#060921']));
    const art=hangar.naturalWidth?hangar:base;
    if(art.naturalWidth){
      const aspect=art.naturalWidth/art.naturalHeight;
      const height=Math.max(W/aspect,floor*(aspect>1?1.11:1.07));
      const top=floor-height*(aspect>1?.90:.95);
      ctx.drawImage(art,(W-height*aspect)/2,top,height*aspect,height);
      box(0,floor,W,H-floor,gradient(floor,Math.min(H,top+height),['#080c2500','#090d29']));
    }
    // A rotating magnetic cradle. The outer stanchions light up for launch.
    ctx.save();ctx.translate(W/2,floor);ctx.scale(unit,unit);
    ctx.translate(62,-19);
    oval(0,9,321,52,'#0a1135','#576697',4);
    oval(0,0,320,50,'#14214a','#a1faff',3);
    oval(0,0,287,42,'#050b29','#ff61cd',3);
    oval(0,0,265,38,'#12316c','#4267b4',2);
    ctx.save();ctx.scale(1,.153);ctx.rotate(clock*.23);
    for(let i=0;i<36;i++){
      ctx.rotate(tau/36);
      box(293,-10,18,20,i%3?'#587ab1':'#fff5be');
      if(i%6===0){
        ctx.beginPath();ctx.arc(0,0,244,0,.78);
        ctx.strokeStyle='#50faff';ctx.lineWidth=8;ctx.stroke();
      }
    }
    ctx.restore();
    ctx.globalCompositeOperation='lighter';
    for(const side of [-1,1]){
      ctx.save();ctx.scale(side,1);
      for(let i=0;i<3;i++){
        const dx=194+i*38;
        const power=(.55+.25*Math.cos(clock*2.6+i))*(1-launch);
        ctx.globalAlpha=power;
        const beam=gradient(-210,0,['#42efff00','#1d7fff38','#60ffffd2']);
        path([[dx-12,0],[dx-41,-210],[dx+38,-210],[dx+12,0]],beam,0,true);
        glow(dx,0,35,'#24bfff');
      }
      ctx.restore();
    }
    if(launch)glow(30,-110,280,'#17baff'+Math.round(145*Math.sin(launch*Math.PI)).toString(16).padStart(2,'0'));
    ctx.restore();
  }
  function drawHangar(dt){
    entryTime+=dt;
    const entered=reduced?1:ease(clamp(entryTime/1.1,0,1));
    if(boardingTime!==null)boardingTime+=dt;
    const boarding=boardingTime===null?0:reduced?1:clamp(boardingTime/2.4,0,1);
    const climb=ease(Math.min(1,boarding*1.7));
    const launch=ease(clamp((boarding-.62)/.38,0,1));
    const floor=(briefing.offsetTop-17)*H/canvas.clientHeight;
    const unit=Math.min(W/935,Math.max(1,floor)/565);
    drawBay(floor,unit,reduced?0:entryTime,launch);
    ctx.save();ctx.translate(W/2,floor);ctx.scale(unit,unit);
    const hover=reduced?0:Math.sin(entryTime*2.2);
    const shipX=112+launch*W/unit,shipY=-248+hover*4-launch*W*.36/unit;
    ctx.save();
    ctx.globalAlpha=1-launch;
    oval(shipX-29,-22,209+hover*5,24,'#080d2dad');
    ctx.translate(shipX-68,-19);ctx.scale(1,.16);
    glow(-40,0,92,'#5894ff77');glow(49,0,103,'#36f4ff7a');
    ctx.restore();
    const [seatX,seatY]=drawKestrel(ctx,shipX,shipY,206,.7,-.28+.19*launch,
      Math.sqrt(launch),climb===1?portrait:null);
    // Pip's magnetic repair arm and work light.
    ctx.save();ctx.translate(375,-100);
    oval(0,77,47,9,'#080b2da1');
    if(!reduced)ctx.translate(0,-3*Math.sin(entryTime*3));
    path([[-22,8],[-61,-4],[-64,-38]],'#1a2546',18);
    path([[-78,-54],[-65,-38],[-51,-55]],'#ffd763',9);
    path([[-22,8],[-61,-4],[-64,-38]],'#93a7cd',9);
    oval(-61,-4,9,9,'#ffbf53','#141d3e',3);
    box(-23,4,46,46,gradient(4,50,['#fa9e30','#ffd464','#e77618']));
    box(-17,15,34,9,'#253467');
    oval(0,58,21,21,'#15132d','#7882af',5);
    oval(0,-24,46,37,gradient(-62,11,['#fff8a7','#ffb840','#d65618']),'#191a43',5);
    oval(0,-21,37,22,'#141d3e');
    for(const side of [-1,1]){
      oval(side*13,-22,5,!reduced&&entryTime%3.4>3.26?1:9,'#91ffff');
      box(42*side-4,-34,8,23,'#93a7cd');box(42*side-2,-31,4,14,'#80ffff');
    }
    path([[22,13],[45,26],[55,13]],'#7c92bc',9);
    oval(55,13,10,10,'#ffca55','#172046',3);
    box(-10,17,16,5,'#77faff');
    box(-4,-78,8,21,'#f8be62');glow(0,-78,20,'#ff5980');
    oval(0,-78,7,7,'#fff0aa');ctx.restore();
    if(climb<1){
      const heroX=-W/(2*unit)*(1-entered)-315*entered+(seatX+315)*climb;
      // Aim the hero's helmet at the seat as the suit shrinks into the distance.
      const heroY=-22*(1-climb)+(seatY+53)*climb-55*Math.sin(climb*Math.PI);
      stride=entered<1||climb>0?entryTime*13:0;
      ctx.save();ctx.translate(heroX,heroY);
      ctx.scale(1.22-.72*climb,1.22-.72*climb);
      ctx.translate(0,-ground);astronaut(0);ctx.restore();
    }
    ctx.restore();
    if(boarding===1){
      showHangar(false);
      openAtlas(inCourt?court.flight:flightDoor,false);
    }
  }
  board.onclick=()=>{
    entryTime=1.1;
    boardingTime=0;
    board.disabled=true;
    note(95,1.6,.08,0,false,590);
  };
  find('[data-leave-hangar]').onclick=()=>showHangar(false);
  function tick(now){
    if(!dialog.open)return;
    const dt=last?Math.min(.05,(now-last)/1000):0;
    last=now;
    ctx.setTransform(scale,0,0,scale,0,0);
    ctx.clearRect(0,0,W,H);
    if(homeTime!==null)flyHome(dt);
    else if(inside){
      drawHangar(dt);
      if(!inside)return;
    }else if(landed){t+=dt;play(dt);}
    else{
      flight+=dt;
      if(flight>=4.2){arrive();play(0);}else ascent();
    }
    if(dialog.open&&!atlasOpen)frame=requestAnimationFrame(tick);
  }
  function setKey(id,key){
    if(!landed)return;
    if(key==='jump')jump();
    held.set(id,key);
  }
  function releaseAll(){held.clear();last=0;}
  const keys={ArrowRight:'right',d:'right',ArrowLeft:'left',a:'left',ArrowUp:'up',w:'up',ArrowDown:'down',s:'down',' ':'jump'};
  dialog.onkeydown=e=>{
    e.stopPropagation();
    if(inside||homeTime!==null||!missionPanel.hidden)return;
    if(e.key===' '&&e.target.closest('button'))return;
    const key=keys[e.key.length===1?e.key.toLowerCase():e.key];
    if(landed&&key&&!e.altKey&&!e.ctrlKey&&!e.metaKey){
      e.preventDefault();
      if(e.repeat)return;
      (inCourt?layer:canvas).focus({preventScroll:true});
      if(inCourt){
        if(key==='jump'){court.jump();return;}
        court.stop();
      }
      setKey(e.code,!inCourt&&key==='up'?'jump':key);
    }
  };
  dialog.onkeyup=e=>{if(held.delete(e.code)&&inCourt)court.stop();};
  function showMissions(show){
    if(show){releaseAll();court.stop();}
    missionPanel.hidden=!show;
    counter.setAttribute('aria-expanded',String(show));
    if(show)(missionButtons[stations.findIndex(station=>!station.lit)]||missionButtons[0]).focus();
    else counter.focus();
  }
  counter.onclick=()=>showMissions(missionPanel.hidden);
  dialog.addEventListener('pointerdown',event=>{
    if(!missionPanel.hidden&&!event.target.closest('.luna-missions,.luna-counter'))showMissions(false);
  });
  dialog.oncancel=event=>{
    if(inside){event.preventDefault();showHangar(false);return;}
    if(missionPanel.hidden)return;
    event.preventDefault();
    showMissions(false);
  };
  for(const [i,button] of missionButtons.entries()){
    button.onclick=()=>{
      const station=stations[i];
      if(inCourt){showMissions(false);court.visit(station);return;}
      target=station.x;
      assist=!station.lit;
      message.textContent=assist
        ? 'Heading to '+station.name+'. '+station.mission
        : 'Revisiting '+station.name+'. '+station.restored;
      showMissions(false);
    };
  }
  for(const button of dialog.querySelectorAll('[data-luna]')){
    button.onpointerdown=e=>{
      button.setPointerCapture(e.pointerId);setKey(e.pointerId,button.dataset.luna);
      button.classList.add('held');
    };
    button.onlostpointercapture=e=>{held.delete(e.pointerId);button.classList.remove('held');};
    button.onclick=e=>{
      if(e.detail!==0)return;
      if(button.dataset.luna==='jump')jump();
      else{target=clamp(x+(button.dataset.luna==='left'?-105:105),shipX,deckEnd);assist=false;}
    };
  }
  canvas.onclick=e=>{
    if(inCourt||inside||homeTime!==null||!landed||screenX===undefined)return;
    const px=e.clientX*W/canvas.clientWidth-screenX,py=e.clientY*H/canvas.clientHeight;
    const match=Math.abs(py-ground+185)<95 && (
      guide&&Math.abs(px+screenX-guide.px)<65 ? guide.star :
      stations.find(s=>!s.lit&&Math.abs(px-s.x)<65)
    );
    const building=buildings.find(b=>Math.abs(px-b.x)<226);
    if(!match&&building&&py>=ground-365&&py<=ground){
      building.door.click();
      return;
    }
    assist=!!match;
    target=match?match.x:clamp(px,shipX,deckEnd);
    if(!match&&py<ground-40)jump();
  };
  home.onclick=()=>{
    if(!missionPanel.hidden)showMissions(false);
    target=shipX;
    assist=false;
    queued=0;
    message.textContent='Boarding Suncrest for Panther Academy.';
  };
  for(const {x:location,name,door,guide,enter} of buildings){
    guide.onclick=()=>{
      if(!missionPanel.hidden)showMissions(false);
      if(atBuilding(location)){door.focus({preventScroll:true});return;}
      target=approachX(location);assist=false;
      message.textContent='Heading to the '+name+'.';
    };
    door.onclick=()=>{
      if(!atBuilding(location)){guide.click();return;}
      if(!missionPanel.hidden)showMissions(false);
      target=null;assist=false;queued=0;
      enter();
    };
  }
  function openAtlas(door,gravity){
    atlasOpen=true;
    cancelAnimationFrame(frame);
    releaseAll();
    const atlas=openFieldWorkshop(door,gravity?'Gravity Assist Workshop':'Space Flights',
      root=>workshopRoutes(root,gravity),'routes');
    atlas.addEventListener('close',()=>{
      atlasOpen=false;
      if(dialog.open)frame=requestAnimationFrame(tick);
    },{once:true});
    if(gravity){
      atlas.querySelector('[data-gp=next]').focus({preventScroll:true});
    }else{
      atlas.querySelector('[data-atlas-switch=space]').click();
      atlas.querySelector('[data-suncrest]').click();
    }
  }
  find('.luna-exit').onclick=()=>dialog.close();
  skip.onclick=()=>homeTime===null?arrive():dialog.close();
  dialog.onclose=()=>{
    cancelAnimationFrame(frame);
    window.removeEventListener('resize',resize);
    window.removeEventListener('blur',releaseAll);
    for(const osc of voices)osc.stop();
    dialog.remove();
    academy.classList.remove('in-orbit');
    resetCourt();
    berth.focus({preventScroll:true});
    syncAdventureMusic();
  };
  window.addEventListener('resize',resize);
  window.addEventListener('blur',releaseAll);
  document.body.append(dialog);
  dialog.showModal();
  academy.classList.add('in-orbit');
  resize();
  syncAdventureMusic();
  if(reduced)arrive();
  frame=requestAnimationFrame(tick);
}

// The Kestrel uses the same model on the launch pad and under the chase camera.
// Coordinates run across the wings, up from the keel, and forward to the nose.
function drawKestrel(ctx,x,y,size,yaw,bank,thrust,pilot){
  const ink='#0a1534',cyan='#76ffff',gold='#ffd067';
  const cosYaw=Math.cos(yaw),sinYaw=Math.sin(yaw);
  const cosRoll=Math.cos(bank),sinRoll=Math.sin(bank);
  const pitch=.46,cosPitch=Math.cos(pitch),sinPitch=Math.sin(pitch);
  function project(span,height,forward){
    const across=span*cosRoll-height*sinRoll;
    const up=span*sinRoll+height*cosRoll;
    const depth=forward*cosYaw-across*sinYaw;
    return [across*cosYaw+forward*sinYaw,-up*cosPitch-depth*sinPitch];
  }
  function gradient(a,b,...colors){
    const fill=ctx.createLinearGradient(...a,...b);
    colors.forEach((color,i)=>fill.addColorStop(i/(colors.length-1),color));
    return fill;
  }
  function paint(shape,fill,edge=ink,width=2){
    if(fill){ctx.fillStyle=fill;ctx.fill(shape);}
    if(edge){ctx.strokeStyle=edge;ctx.lineWidth=width;ctx.stroke(shape);}
  }
  function panel(points,fill,edge=ink,width=2){
    const shape=new Path2D();
    for(const point of points)shape.lineTo(...point);
    if(fill)shape.closePath();
    paint(shape,fill,edge,width);
  }
  function oval(rx,ry,fill,edge,width){
    const shape=new Path2D();
    shape.ellipse(0,0,rx,ry,0,0,Math.PI*2);
    paint(shape,fill,edge,width);
  }
  function light(point,radius,color){
    const glow=ctx.createRadialGradient(...point,0,...point,radius);
    glow.addColorStop(0,'white');glow.addColorStop(.17,color);glow.addColorStop(1,color+'00');
    ctx.fillStyle=glow;ctx.fillRect(point[0]-radius,point[1]-radius,2*radius,2*radius);
  }

  ctx.save();
  ctx.translate(x,y);ctx.scale(size/200,size/200);
  ctx.lineJoin='round';ctx.lineCap='round';
  const pearl=gradient([0,-86],[0,72],'#ffffff','#ccdeff','#7e96c7','#455077');
  const rose=gradient([0,-65],[0,75],'#ff8398','#ff275f','#aa114d');
  const steel=gradient([0,-50],[0,55],'#6277a4','#26385b','#0b1429');

  // Position markings along the chord so they follow the sweep and bank.
  function wing(side,upper){
    const span=upper?220:178,lift=upper?99:-92;
    const root=upper?10:-14,tip=upper?-66:-40;
    function at(t,chord){
      const leading=(upper?62:46)*(1-t)+tip*t;
      const trailing=-91*(1-t)+(tip-36)*t;
      return project(side*(40+(span-40)*t),root+(lift-root)*t,leading+(trailing-leading)*chord);
    }
    const outline=[at(0,0),at(1,0),at(1,1),at(.9,1),at(.72,.84),at(.32,.84),at(.25,1),at(0,1)];
    // A bevel keeps a rim visible even when a wing turns edge-on.
    panel(outline.map(([x,y])=>[x,y+5]),'#23365e',ink,4);
    panel(outline,upper?pearl:'#91a8d8',ink,3);
    panel([at(0,.3),at(.76,.47),at(.88,.97),at(.72,.84),at(.32,.84),at(0,.73)],steel);
    panel([at(.09,.51),at(.58,.61),at(.77,.78),at(.56,.7)],cyan,null);
    panel([at(.54,0),at(1,0),at(1,1),at(.9,1)],rose);
    panel([at(.26,0),at(.36,0),at(.61,.84),at(.49,.84)],'#ee295b',null);
    panel([at(.15,0),at(.33,.5),at(.33,.84)],null,'#546995',1.6);
    panel([at(0,0),at(.99,0)],null,'#fff8f5',2);
    light(at(.98,.26),13,upper?'#ff516f':cyan);
  }

  function fuselage(){
    const nose=project(0,0,266);
    for(const side of [-1,1]){
      const flank=(span,height,z)=>project(side*span,height,z);
      const spine=project(0,31,-40);
      const cheek=flank(42,0,49);
      const chine=flank(27,-6,117);
      const rear=flank(40,0,-94);
      panel([nose,chine,cheek,rear,flank(23,-26,-80),flank(13,-17,106)],steel);
      panel([nose,flank(13,-17,106),flank(23,-26,-80),project(0,-30,-96)],'#20274b');
      panel([nose,flank(18,18,125),flank(37,23,40),spine,project(0,18,-109),rear,cheek,chine],pearl);
      panel([nose,flank(12,4,151),flank(37,12,46),flank(40,2,0),chine],rose,null);
      panel([flank(4,6,207),flank(11,9,155),flank(26,12,99)],'#fff8c7',null);
    }
    panel([nose,project(-23,19,113),project(-28,28,0),project(0,31,-40),
      project(28,28,0),project(23,19,113)],pearl,'#526796',1.5);
    panel([nose,project(-8,10,169),project(0,14,140),project(8,10,169)],rose);
    // A recessed tail vent between the twin drives.
    panel([project(-30,11,-92),project(30,11,-92),project(17,-22,-98),
      project(0,-29,-98),project(-17,-22,-98)],steel);
    for(let y=-14;y<=0;y+=7){
      panel([project(-14,y,-99),project(0,y-5,-99),project(14,y,-99)],null,y===-14?cyan:'#839cc5',2.5);
    }
    // Dorsal spine and the golden navigation star.
    panel([project(-31,25,12),project(0,32,47),project(31,25,12),project(26,22,-91),
      project(0,14,-111),project(-26,22,-91)],steel);
    for(let z=-75;z<=-30;z+=15){
      panel([project(-18,26,z),project(0,30,z-9),project(18,26,z)],null,ink,5);
      panel([project(-18,27,z),project(0,31,z-9),project(18,27,z)],null,'#869dbe',2.5);
    }
    const star=[];
    for(let i=0;i<8;i++){
      const a=i*Math.PI/4,r=i%2?7:18;
      star.push(project(Math.sin(a)*r,31,-3+Math.cos(a)*r*1.4));
    }
    panel(star,gold);
  }

  const seat=project(0,37,67);
  function canopy(){
    const sweep=Math.abs(sinYaw);
    const glass=gradient([0,-24],[0,23],'#adfaff','#08acd9','#124482','#070f2e');
    ctx.save();ctx.translate(...seat);ctx.rotate(-bank-.08*sweep);
    const cowl=new Path2D();
    const back=-27-18*sweep,front=27+32*sweep;
    cowl.moveTo(back,11);
    cowl.bezierCurveTo(-26-16*sweep,-36,22-12*sweep,-38,front,11-6*sweep);
    cowl.quadraticCurveTo(-8,27,back,11);
    paint(cowl,glass,ink,6);
    ctx.save();ctx.clip(cowl);
    if(pilot?.naturalWidth)ctx.drawImage(pilot,-22,-23,44,44);
    const reflection=new Path2D('M-60 -34H3L-48 13H-60Z M-37 16L15 -30H25L-31 16Z');
    paint(reflection,'#ffffff44',null);
    const frame=new Path2D();
    frame.moveTo(-19-11*sweep,17);
    frame.quadraticCurveTo(-22-12*sweep,-18,-8-8*sweep,-29);
    paint(frame,null,'#26376a',5);
    ctx.restore();
    const rim=new Path2D();
    rim.moveTo(back,11);
    rim.quadraticCurveTo(-8,27,front,11-6*sweep);
    paint(rim,null,gold,3);
    const glint=new Path2D();
    glint.moveTo(-14-6*sweep,-15);
    glint.quadraticCurveTo(-5-6*sweep,-26,11,-14);
    paint(glint,null,'#edffff',3);
    ctx.restore();
  }

  function enginePosition(side){
    const tail=project(side*52,0,-112),front=project(side*52,0,40);
    const angle=Math.atan2(front[1]-tail[1],front[0]-tail[0]);
    const length=Math.hypot(front[0]-tail[0],front[1]-tail[1]);
    return {tail,angle,length};
  }
  const band=gradient([0,-28],[0,28],'#4f6996','#101934','#64769b','#111730');
  function engine({tail,angle,length}){
    ctx.save();ctx.translate(...tail);ctx.rotate(angle);
    const plating=gradient([0,-29],[0,29],'#788eb2','#fff','#e6f3ff','#8b9fc9','#29385d');
    panel([[-1,-25],[length*.42,-30],[length,-16],[length+13,0],[length,16],[length*.42,30],[-1,25]],plating,ink,3);
    panel([[length*.39,-29],[length*.52,-26],[length*.76,21],[length*.61,25]],rose,null);
    panel([[length*.62,-24],[length*.82,-20],[length,-10]],null,'#faffff',3);
    panel([[length*.73,-11],[length*.98,-6],[length+4,0],[length*.78,0]],steel,'#697fa7',1);
    panel([[length*.79,-6],[length*.94,-4]],null,cyan,2);
    panel([[0,-25],[length*.29,-28],[length*.29,28],[0,25]],band);
    for(let i=0;i<3;i++){
      const dx=length*(.08+i*.08);
      panel([[dx,-24],[dx,24]],null,i===1?gold:'#9daed1',2);
    }
    ctx.restore();
  }
  function exhaust({tail,angle,length}){
    ctx.save();ctx.translate(...tail);ctx.rotate(angle);
    ctx.scale(Math.abs(cosYaw*cosPitch),1);
    oval(27,27,band,ink,3);
    oval(22,22,'#071229','#c0ebff',1.5);
    for(let i=0;i<12;i++){
      ctx.rotate(Math.PI/6);
      panel([[17,-2],[22,-3],[22,3],[17,2]],i%3?'#547298':gold,null);
    }
    oval(17,17,'#134ad2','#59efff',2);
    oval(12,12,'#58f6ff','#008af7',2);
    oval(8,8,'white',null);
    ctx.restore();
    if(thrust>0){
      const plume=(105+length*.5)*thrust;
      ctx.save();ctx.translate(...tail);ctx.rotate(angle);
      ctx.globalCompositeOperation='lighter';
      // A soft halo around a tapering blue plume and white-hot core.
      ctx.save();ctx.scale(plume/45,1);
      const halo=ctx.createRadialGradient(-14,0,0,-14,0,34);
      halo.addColorStop(0,'#087fffcc');halo.addColorStop(1,'#113aff00');
      ctx.fillStyle=halo;ctx.fillRect(-48,-34,54,68);
      ctx.restore();
      for(const [r,color] of [[21,'#127bff'],[12,'#31ceff'],[6,'#ffffff']]){
        const trail=gradient([0,0],[-plume,0],color,color+'80',color+'00');
        const jet=new Path2D();
        jet.moveTo(0,-r);jet.bezierCurveTo(-plume*.35,-r,-plume*.45,-r*.2,-plume,0);
        jet.bezierCurveTo(-plume*.45,r*.2,-plume*.35,r,0,r);
        paint(jet,trail,null);
      }
      ctx.restore();
    }
    light(tail,16+thrust*10,'#59edff');
  }
  const far=sinYaw>0?-1:1;
  for(const side of [far,-far]){
    wing(side,false);
    wing(side,true);
  }
  const farEngine=enginePosition(far),nearEngine=enginePosition(-far);
  // Only the side view puts an engine above the hull. Both nozzles sit aft of it.
  const sideView=Math.abs(sinYaw)>.4;
  engine(farEngine);
  if(!sideView)engine(nearEngine);
  fuselage();
  if(sideView)engine(nearEngine);
  canopy();
  exhaust(farEngine);
  exhaust(nearEngine);
  ctx.restore();
  return [x+seat[0]*size/200,y+seat[1]*size/200];
}
