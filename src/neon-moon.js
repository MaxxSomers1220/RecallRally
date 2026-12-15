// A round trip from the academy. No profile, reward, or save mutations.
function visitNeonMoon(berth, reduced, resetCourt) {
  const stations = [
    {x:185, name:'Power Relay', mission:'Light the landing deck.', restored:'Landing deck lit.', color:'#5efaff'},
    {x:740, name:'Comms Tower', mission:'Reconnect the base to Panther Academy.', restored:'Academy signal restored.', color:'#ff65c7'},
    {x:1310, name:'Habitat Hub', mission:'Bring the crew quarters online.', restored:'Crew quarters online.', color:'#ffda62'}
  ];
  const flightBaseX=1640, deckEnd=1790;
  const academy = berth.closest('.academy-court');
  const ship = berth.querySelector('img');
  const base = new Image();
  base.src = ACADEMY_PAINT.moon;
  const dialog = document.createElement('dialog');
  dialog.className = 'luna';
  dialog.setAttribute('aria-label','Neon Moon • Suncrest flight');
  dialog.innerHTML = `
    <canvas aria-label="Moon base. Tap a power star, or move with the arrow keys and jump with Space. Visit the Flight Base at the far end of the deck."></canvas>
    <button class="luna-exit" type="button">‹ Academy</button>
    <button class="luna-skip" type="button">Skip flight ›</button>
    <button type="button" class="luna-flight-guide" hidden>Flight Base ›</button>
    <button type="button" class="luna-counter" aria-expanded="false" aria-controls="luna-missions" hidden>
      Missions <span aria-hidden="true"><i>★</i><i>★</i><i>★</i></span>
    </button>
    <div class="luna-logo" hidden><b>NEON MOON</b><small>LUNAR BASE • 1986</small></div>
    <button type="button" class="luna-flight-door" hidden>Approach</button>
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
  const flightGuide=find('.luna-flight-guide'), flightDoor=find('.luna-flight-door');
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
  function resize(){
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if(!w||!h)return;
    const d=Math.min(devicePixelRatio||1,2,2300/Math.max(w,h));
    canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);
    H=w<h?Math.max(940,600*h/w):720;W=H*w/h;scale=canvas.height/H;
    ground=H*(w<h ? .736 : .78);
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
  function ascent(){
    const b=ship.getBoundingClientRect(),ratio=H/canvas.clientHeight;
    const u=clamp((flight-1.65)/1.65,0,1),v=ease(u);
    const cx=(b.left+b.width/2)*ratio*(1-v)+W*.5*v;
    const bottom=b.bottom*ratio*(1-v)+H*.59*v-90*Math.sin(u*Math.PI);
    const height=b.height*ratio*(1-v)+Math.min(H*.41,W*.54)*v;
    const ignition=clamp((flight-1.17)*3,0,1);
    if(u>0){
      ctx.globalAlpha=Math.min(1,u*2);
      box(0,0,W,H,gradient(0,H,['#050925','#281757','hsl(218,74%,'+(72-50*u)+'%)']));
      ctx.globalAlpha=1;
      for(const [a,b,c,d] of dust){
        const y=H*((b+u*u*(2+c*2)+flight*c*.15)%1);
        const len=(2+u*u*120)*c;
        path([[a*W,y],[a*W+(a-.5)*len*.32,y+len]],d>.7?'#fdd7ff9e':'#9df8ff85',1+d*2);
      }
    }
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
    for(const el of [counter,flightGuide,find('.luna-dock'),find('.luna-logo')])el.hidden=false;
    find('.luna-skip').hidden=true;
    find('.luna-exit').focus({preventScroll:true});
    message.textContent='Restore three stations. Jump into a power star or choose a station in Missions.';
    chord([440,554,659,880]);
  }
  function panorama(){
    const progress=clamp(x/1400,0,1);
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
    box(-labelWidth/2,dy-112,labelWidth,32,'#101637ee');
    box(-labelWidth/2,dy-81,labelWidth,2,color);
    ctx.fillStyle='#fff9e1';ctx.fillText(name,0,dy-96);
    ctx.restore();
  }
  function drawFlightBase(px,ready){
    const color=ready?'#ffe59a':'#77e8fb';
    ctx.save();ctx.translate(px,ground);
    oval(0,1,132,10,'#0d1030');
    path([[-127,-95],[-93,-151],[74,-151],[125,-110],[125,0],[-127,0]],'#343c68',0,true);
    path([[-127,-95],[-93,-151],[74,-151],[125,-110]],'#a2c9ef',5);
    box(-127,-99,252,8,'#131936');
    box(-127,-91,252,3,'#77e8fb');
    for(const sx of [-91,65]){
      box(sx,-77,26,45,'#151d43');
      box(sx+3,-73,20,16,'#73def0');
      box(sx+3,-52,20,16,'#428eaf');
    }
    box(-53,-87,106,87,'#111936');
    box(-44,-79,88,79,'#27365c');
    box(-41,-76,39,75,'#435481');
    box(2,-76,39,75,'#435481');
    box(-44,-6,88,6,color);
    box(-63,-76,5,61,color);box(58,-76,5,61,color);
    box(-109,-189,218,35,'#101934');
    box(-109,-156,218,2,'#a2c9ef');
    ctx.fillStyle='#fff4cd';ctx.font='900 23px system-ui';ctx.textAlign='center';
    ctx.fillText('FLIGHT BASE',0,-163);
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
  const atFlightBase=()=>Math.abs(x-flightBaseX)<=56;
  function approachFlightBase(){
    if(atFlightBase()){
      flightDoor.focus({preventScroll:true});
      return;
    }
    target=flightBaseX;
    assist=false;
    message.textContent='Heading to the Flight Base.';
  }
  function placeFlightDoor(){
    const px=(screenX+flightBaseX)*canvas.clientWidth/W;
    flightDoor.hidden=px<60||px>canvas.clientWidth-60;
    if(flightDoor.hidden)return;
    flightDoor.style.left=px+'px';
    flightDoor.style.top=(ground-42)*canvas.clientHeight/H+'px';
    const ready=atFlightBase();
    const label=ready?'Enter Flight Base':'Walk to Flight Base';
    if(flightDoor.getAttribute('aria-label')===label)return;
    flightDoor.setAttribute('aria-label',label);
    flightDoor.textContent=ready?'Enter':'Approach';
    if(ready&&target===flightBaseX){
      message.textContent='Flight Base. Enter to choose a space flight.';
      if(document.activeElement===flightGuide)flightDoor.focus({preventScroll:true});
    }
  }
  function play(dt){
    score();
    const dir=Number(pressed('right'))-Number(pressed('left'));
    if(dir){target=null;assist=false;}
    const dx=target===null?dir*300*dt:clamp(target-x,-300*dt,300*dt);
    if(assist&&target!==null&&Math.abs(target-x)<174&&!y)jump();
    if(queued>0&&y===0){vy=592;queued=0;note(240,.36,.06,0,false,725);}
    queued=Math.max(0,queued-dt);
    vy-=890*dt;y=Math.max(0,y+vy*dt);
    if(!y)vy=0;
    if(dx)face=Math.sign(dx);
    x=clamp(x+dx,shipX,deckEnd);
    stride=dx?stride+dt*13:0;
    if(target===x&&!assist)target=null;
    for(const [i,s] of stations.entries()){
      if(s.lit||Math.abs(x-s.x)>55||y<62)continue;
      s.lit=true;charge++;celebrate=t;
      if(assist&&target===s.x)assist=false;
      burst(s.x,ground-185,s.color);
      indicators[i].classList.add('charged');
      missionButtons[i].querySelector('span').textContent='Restored. Visit again.';
      chord(charge===3?[440,554,659,880,1108,1318]:[523,659,784]);
      message.textContent=charge===3
        ? s.restored+' Base online! Visit the Flight Base for a space flight.'
        : s.restored+' '+charge+' of 3 stations restored.';
    }
    screenX=clamp(W*.43-x,W-deckEnd-W*.62,W*.49-shipX);
    panorama();deck();
    const pad=screenX+shipX;
    const shipHeight=Math.min(W*.37,330);
    oval(pad,ground,shipHeight*.34,shipHeight*.042,'#131838','#98fcff',3);
    rocket(pad,ground,shipHeight,0);
    for(const [i,s] of stations.entries())tower(screenX+s.x,s,i);
    drawFlightBase(screenX+flightBaseX,atFlightBase());
    astronaut(screenX+x);
    placeFlightDoor();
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
  function tick(now){
    if(!dialog.open)return;
    const dt=last?Math.min(.05,(now-last)/1000):0;
    last=now;
    ctx.setTransform(scale,0,0,scale,0,0);
    ctx.clearRect(0,0,W,H);
    if(landed){t+=dt;play(dt);}
    else{
      flight+=dt;
      if(flight>=4.2){arrive();play(0);}else ascent();
    }
    frame=requestAnimationFrame(tick);
  }
  function setKey(id,key){
    if(!landed)return;
    if(key==='jump')jump();
    held.set(id,key);
  }
  function releaseAll(){held.clear();last=0;}
  const keys={ArrowRight:'right',d:'right',ArrowLeft:'left',a:'left',ArrowUp:'jump',w:'jump',' ':'jump'};
  dialog.onkeydown=e=>{
    e.stopPropagation();
    if(e.key===' '&&e.target.closest('.luna-counter,.luna-missions,.luna-flight-guide,.luna-flight-door'))return;
    const key=keys[e.key];
    if(landed&&key&&!e.altKey&&!e.ctrlKey&&!e.metaKey){
      e.preventDefault();if(!e.repeat)setKey(e.code,key);
    }
  };
  dialog.onkeyup=e=>{held.delete(e.code);};
  function showMissions(show){
    missionPanel.hidden=!show;
    counter.setAttribute('aria-expanded',String(show));
    if(show)(missionButtons[stations.findIndex(station=>!station.lit)]||missionButtons[0]).focus();
    else counter.focus();
  }
  counter.onclick=()=>showMissions(missionPanel.hidden);
  dialog.oncancel=event=>{
    if(missionPanel.hidden)return;
    event.preventDefault();
    showMissions(false);
  };
  for(const [i,button] of missionButtons.entries()){
    button.onclick=()=>{
      const station=stations[i];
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
    if(!landed||screenX===undefined)return;
    const px=e.clientX*W/canvas.clientWidth-screenX,py=e.clientY*H/canvas.clientHeight;
    const match=Math.abs(py-ground+185)<95 && (
      guide&&Math.abs(px+screenX-guide.px)<65 ? guide.star :
      stations.find(s=>!s.lit&&Math.abs(px-s.x)<65)
    );
    assist=!!match;
    target=match?match.x:clamp(px,shipX,deckEnd);
    if(!match&&py<ground-40)jump();
  };
  flightGuide.onclick=approachFlightBase;
  flightDoor.onclick=()=>{
    if(!atFlightBase()){
      approachFlightBase();
      return;
    }
    target=null;
    cancelAnimationFrame(frame);
    releaseAll();
    const atlas=openFieldWorkshop(flightDoor,'Space Flights',workshopRoutes,'routes');
    atlas.addEventListener('close',()=>{
      if(dialog.open)frame=requestAnimationFrame(tick);
    },{once:true});
    atlas.querySelector('[data-atlas-switch=space]').click();
    atlas.querySelector('[data-suncrest]').click();
  };
  find('.luna-exit').onclick=()=>dialog.close();
  find('.luna-skip').onclick=arrive;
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
