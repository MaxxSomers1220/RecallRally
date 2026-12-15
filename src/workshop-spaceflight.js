// Recovery credit is derived from the saved set of unique satellite missions.
const SATELLITE_REWARD=3;

// Times are fractions of a compressed flight. Each entry starts a new caption.
// Keep flybys separate from orbit insertions, even at the same planet.
function spaceFlightLesson(mission,label,body,fact){
  if(['Earth orbit','One orbit','Radio signal','Lunar orbit','Rejoin in orbit'].includes(label)||
      (mission==='Cassini–Huygens'&&label==='Saturn')){
    const signal=label==='Radio signal';
    return {kind:'orbit',body,signal,duration:13000,preview:.37,phases:[
      [0,'In orbit',fact],
      [.2,'Forward motion',signal?'The rings show radio waves spreading out from Sputnik.':'Blue shows forward motion. The orange arrow shows gravity pulling toward '+body+'.'],
      [.48,'Far side','Follow the trail around the far side of '+body+'. Gravity keeps bending the path.'],
      [.84,'Around the bend',signal?'Radio waves carried Sputnik’s beeps down to listeners on Earth.':
        'The craft moves so fast sideways that it keeps falling around '+body+' and missing the surface.'],
      [1,'One full orbit',mission==='Sputnik 1'?'Back to the start! A real lap around Earth took Sputnik about 98 minutes.':
        'One trip all the way around '+body+' is one orbit.']
    ]};
  }
  if(label==='Reentry')return {kind:'sputnik',body,duration:8500,preview:.53,phases:[
    [0,'Lower orbit','Even high above Earth, thin air slowed Sputnik. Its orbit got lower and lower.'],
    [.26,'Reentry','As Sputnik fell into thicker air, drag slowed it down and intense heat built up.'],
    [.51,'Breaking apart','Sputnik had no heat shield. It broke apart and burned up in the atmosphere.'],
    [.84,'Burned up','Sputnik’s flight ended high above Earth in January 1958.']
  ]};
  if(label==='Return to Earth')return {kind:'vostok',body,duration:14000,preview:.77,phases:[
    [0,'Leaving orbit','Vostok fired its engine to slow down. Gravity pulled its path down into the air.'],
    [.21,'Reentry','A heat shield protected Gagarin as the air slowed his round capsule.'],
    [.48,'Ejection','About 7 km above Earth, Gagarin ejected from the capsule. Watch them separate.'],
    [.62,'Two parachutes','Gagarin and his capsule each had a parachute. Air pushed up on the fabric to slow them down.'],
    [.96,'Touchdown','Gagarin landed safely on the ground, separate from his capsule.']
  ]};
  if(label==='Pacific splashdown')return {kind:'apollo',body,duration:14500,preview:.76,phases:[
    [0,'Earth return','Only the cone-shaped command module carried the crew back into Earth’s atmosphere.'],
    [.21,'Reentry','The capsule squeezed the air in front of it, heating it up. The heat shield protected the crew.'],
    [.46,'Drogue chutes','Two small parachutes steadied the capsule and slowed it down.'],
    [.62,'Main chutes','Three large parachutes opened. More fabric caught more air and slowed the fall.'],
    [.94,'Splashdown',fact]
  ]};
  if(mission==='Cassini–Huygens'&&label==='Titan')return {kind:'huygens',body,duration:13000,preview:.74,phases:[
    [0,'Huygens probe','Cassini released a small probe called Huygens to explore Titan.'],
    [.21,'Atmospheric entry','Titan has a thick atmosphere. A heat shield protected Huygens as it slowed.'],
    [.46,'Main chute','A parachute opened in the orange haze and the heat shield dropped away.'],
    [.68,'Descent chute','Huygens switched to a smaller parachute to reach the ground before its batteries ran out.'],
    [.96,'Touchdown',fact]
  ]};
  if(mission==='Galileo'&&label==='Jupiter')return {kind:'galileo',body,duration:12000,preview:.71,phases:[
    [0,'Galileo probe','Galileo entered orbit around Jupiter. A separate probe plunged into its clouds.'],
    [.21,'Atmospheric entry','The probe’s heat shield took the heat as the gas slowed the probe down.'],
    [.46,'Parachute','A parachute opened. The probe measured the air and sent data up to Galileo.'],
    [.82,'Deep clouds','Jupiter has no solid surface to land on. Heat and pressure ended the probe’s signal.']
  ]};
  return null;
}

function drawFlightLesson(ctx,lesson,time,view){
  const {kind,phases}=lesson;
  const [,phase,caption]=phases.findLast(([start])=>time>=start);
  ctx.save();
  if(kind==='orbit')drawFlightOrbit(ctx,lesson,time,view);
  else drawFlightDescent(ctx,lesson,time,view);
  ctx.restore();
  return {phase,caption};
}

function drawFlightOrbit(ctx,{body,signal},t,{w,span,mid,angle,tilt,escort,planet}){
  // Project a circle in an inclined plane. Draw its far half before the globe
  // so the spacecraft and the path can both pass behind the planet.
  const pi=Math.PI,a=2*pi*t,r=Math.min(w*.32,span*.54);
  const incline=.53+tilt*.17,roll=-.29+angle*.08;
  const x=r*Math.cos(a),y=r*incline*Math.sin(a),depth=Math.sin(a);
  const scale=body==='Saturn'?.43:.62;
  ctx.translate(w/2-.13*(x*Math.cos(roll)-y*Math.sin(roll)),mid-.13*(x*Math.sin(roll)+y*Math.cos(roll)));
  ctx.rotate(roll);
  function arc(start,end,color,width){
    if(end<=start)return;
    ctx.beginPath();ctx.ellipse(0,0,r,r*incline,0,start,end);
    ctx.lineWidth=width;ctx.strokeStyle=color;ctx.stroke();
  }
  function half(start){
    arc(start,start+pi,'#031735bd',5);
    ctx.setLineDash([6,5]);
    arc(start,start+pi,'#9dedffcc',2);
    ctx.setLineDash([]);
    arc(start,Math.min(start+pi,a),'#ffe089',2.6);
    ctx.beginPath();ctx.arc(start?-r:r,0,4,0,pi*2);
    ctx.fillStyle=start?'#a2eeff':'#ffe88f';ctx.fill();
  }
  function arrow(dx,dy,size,color){
    ctx.save();ctx.rotate(Math.atan2(dy,dx));
    ctx.strokeStyle='#07192b';ctx.lineWidth=3;
    ctx.beginPath();ctx.moveTo(size*.52,-2);ctx.lineTo(size,-2);
    ctx.lineTo(size,-7);ctx.lineTo(size+12,0);ctx.lineTo(size,7);
    ctx.lineTo(size,2);ctx.lineTo(size*.52,2);ctx.closePath();
    ctx.stroke();ctx.fillStyle=color;ctx.fill();ctx.restore();
  }
  function craft(){
    const s=r*(.225+.055*depth);
    ctx.save();ctx.translate(x,y);
    if(signal){
      for(let i=0;i<3;i++){
        const wave=(t*9+i/3)%1;
        ctx.strokeStyle='rgba(121,255,251,'+(1-wave)+')';
        ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,0,s+wave*r*.49,0,2*pi);ctx.stroke();
      }
    }
    if(!signal&&t>=.2&&t<.48){
      arrow(-Math.sin(a),incline*Math.cos(a),r*.39,'#7affff');
      arrow(-x,-y,r*.39,'#ffaf5e');
    }
    ctx.rotate(-roll+.33*Math.cos(a));
    ctx.shadowColor='#58caff';ctx.shadowBlur=9;
    ctx.drawImage(escort,-s,-s,2*s,2*s);
    ctx.restore();
  }
  half(pi);
  if(depth<0)craft();
  ctx.rotate(-roll);
  planet(ctx,body,0,0,r*scale,.6+angle,.1+tilt);
  ctx.rotate(roll);
  half(0);
  if(depth>=0)craft();
  else if(Math.hypot(x,y)<scale*r){
    // A hollow tracking mark locates the hidden craft on the far side.
    ctx.save();ctx.translate(x,y);
    ctx.beginPath();ctx.arc(0,0,Math.max(8,r*.057),0,2*pi);
    ctx.fillStyle='#041539b8';ctx.fill();
    ctx.setLineDash([4,3]);ctx.lineWidth=2;ctx.strokeStyle='#ffed8b';ctx.stroke();
    ctx.restore();
  }
}

// Use the same normalized time for playback and scrubbing. Vehicle and
// atmosphere are drawn separately so the camera can follow the descent.
function drawFlightDescent(ctx,{kind,body},t,{w,h,span,mid,angle,tilt,planet,escort}){
  const pi=Math.PI;
  const ramp=(a,b)=>Math.max(0,Math.min(1,(t-a)/(b-a)));
  function smooth(a,b){
    const v=ramp(a,b);
    return v*v*(3-2*v);
  }
  const apollo=kind==='apollo',vostok=kind==='vostok',sputnik=kind==='sputnik';
  const titan=kind==='huygens',jupiter=kind==='galileo',warm=titan||jupiter;
  const atmosphere=smooth(.22,.46),arrival=smooth(.64,.94);
  const unit=Math.min(w*.41,span*.46);
  const ground=mid+span*(.36+.31*(1-arrival));
  const drift=(t-.5)*angle*w*.04;
  const x=w*(.24+.26*(1-(1-ramp(0,.49))**1.5))+drift;
  const y=mid+span*(-.33+.40*ramp(0,.49)**1.45+.11*ramp(.49,.65)+.13*ramp(.65,.95));
  const size=unit*(.065+.084*smooth(0,.38));
  function oval(x,y,rx,ry,fill){
    ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,2*pi);ctx.fillStyle=fill;ctx.fill();
  }
  function gradient(x,y,x1,y1,...colors){
    const g=ctx.createLinearGradient(x,y,x1,y1);
    colors.forEach((c,i)=>g.addColorStop(i/(colors.length-1),c));
    return g;
  }
  function shape(path,fill,stroke,width=1.5){
    const p=new Path2D(path);ctx.fillStyle=fill;ctx.fill(p);
    if(stroke){ctx.lineWidth=width;ctx.strokeStyle=stroke;ctx.stroke(p);}
  }
  if(atmosphere<1){
    // Approach an expanding limb without regenerating the surface texture per frame.
    const radius=Math.max(span*.85,w*.59)*(1+1.04*smooth(0,.42));
    const horizon=mid+span*(.11-.43*smooth(.03,.44)+tilt*.07);
    ctx.save();ctx.translate(w*.63,horizon+radius);ctx.scale(radius/250,radius/250);
    const air=ctx.createRadialGradient(0,0,249,0,0,270);
    air.addColorStop(0,'#fffde6');air.addColorStop(.2,warm?'#ffb75e':'#52dfff');
    air.addColorStop(.55,warm?'#fc7c3344':'#235bffa1');air.addColorStop(1,'#08144e00');
    oval(0,0,270,270,air);
    planet(ctx,body,0,0,250,angle+.82,-.32+tilt);
    // The narrow blue band widens into a hazy horizon as the craft falls.
    ctx.beginPath();ctx.arc(0,0,250,0,pi*2);ctx.clip();
    const haze=ctx.createRadialGradient(0,0,145,0,0,250);
    haze.addColorStop(0,warm?'#db855f33':'#1957a54d');
    haze.addColorStop(.74,warm?'#d0794dba':'#187cdbc9');
    haze.addColorStop(.96,warm?'#ffb65ad9':'#72cffff0');
    haze.addColorStop(1,'#f3ffff');
    oval(0,0,250,250,haze);
    for(let i=0;i<88;i++){
      const a=Math.sin(i*2.8)*.62,d=249-((i*.61803+1-.25*t)%1)**2*57;
      ctx.save();ctx.rotate(a);
      const b=4+14*Math.sin(i*.94)**2;
      const cloud=gradient(-b,0,b,0,'#ffffee00','#fff9dd66','#ffffee00');
      oval(0,-d,b,.08+(250-d)*.017,cloud);
      ctx.restore();
    }
    ctx.restore();
  }
  if(atmosphere>0){
    ctx.save();ctx.globalAlpha=atmosphere;
    const sky=sputnik?['#010519','#07246a','#2983ed']:titan?['#774020','#ec8627','#ffe4a4']:jupiter?['#713849','#e29a77','#fbe3b2']:
      ['#102b77','#389ce3','#fff9ea'];
    ctx.fillStyle=gradient(0,mid-span*.64,0,mid+span*.39,...sky);
    ctx.fillRect(0,0,w,h);
    if(sputnik){
      // Stay above the cloud tops after burn-up. No debris reaches the ground.
      const radius=Math.max(span,w)*1.65;
      const edge=mid+span*(.27-.09*t);
      const band=ctx.createRadialGradient(w/2,edge+radius,radius-span*.5,w/2,edge+radius,radius+span*.07);
      band.addColorStop(0,'#102c64');band.addColorStop(.68,'#237de2');
      band.addColorStop(.87,'#b7f3ff');band.addColorStop(1,'#31beff00');
      oval(w/2,edge+radius,radius+span*.07,radius+span*.07,band);
      for(let i=0;i<43;i++){
        const u=w*((i*.619+t*.1)%1);
        const v=edge+span*(.02+.32*Math.sin(i*1.42)**2)+(u-w/2)**2/(2*radius);
        oval(u,v,unit*(.07+.24*(i%7)/7),unit*.008,'#faffff35');
      }
    }
    // Layers of clouds stream upwards as the camera falls with the craft.
    for(let i=0;!sputnik&&i<32;i++){
      const d=.35+.65*(i%5)/4;
      const cx=w*((i*.38197+t*.14*d+1+angle*.035)%1);
      const cy=mid+span*(.73-((i*.217+t*d*1.27)%1)*1.42);
      const s=unit*d*(.3+.13*Math.cos(i));
      ctx.save();ctx.translate(cx,cy);ctx.scale(s,s);
      ctx.globalAlpha=atmosphere*d*(jupiter?.82:.44);
      const c=gradient(0,-.29,0,.1,'#fff9dc',warm?'#f6bb7b55':'#dffaff2b');
      shape('M-1 0Q-.84-.1-.57-.09Q-.46-.24-.25-.2Q.02-.48.34-.13Q.7-.15 1 0Q0 .12-1 0',c);
      ctx.restore();
    }
    ctx.restore();
  }
  if(arrival>0&&!jupiter&&!sputnik){
    const sea=apollo;
    const colors=sea?['#54cce1','#1578ba','#082e70']:
      titan?['#cd7b3d','#994321','#502537']:['#caab61','#92a755','#32543f'];
    const horizon=ground-.115*span;
    if(!sea){
      for(let j=0;j<3;j++){
        ctx.beginPath();ctx.moveTo(0,ground);
        for(let i=0;i<=60;i++){
          const height=(.032+.022*Math.sin(i*.38+2*j)+.016*Math.cos(i*.92)-j*.012);
          ctx.lineTo(w*i/60,horizon-height*span);
        }
        ctx.lineTo(w,ground);ctx.fillStyle=(titan?['#e59648','#b96832','#944829']:['#8cabbb','#709298','#537b66'])[j];ctx.fill();
      }
    }
    ctx.fillStyle=gradient(0,horizon,0,horizon+span*.32,...colors);
    ctx.fillRect(0,horizon,w,h);
    for(let i=0;i<140;i++){
      const depth=(i*.617)%1,u=w*((i*.037+t*(sea?.034:0))%1);
      const v=horizon+span*.32*depth**2;
      oval(u,v,w*(.006+.019*depth),.5+depth,sea?'#bdffff85':i%2?'#000e1e30':'#fff2914d');
    }
  }
  const heat=smooth(.12,.28)*(1-smooth(sputnik?.64:.34,sputnik?.84:.47));
  const separate=vostok?smooth(.48,.63):0;
  const landed=smooth(apollo?.94:.96,1);
  const opening=apollo?smooth(.607,.695):smooth(vostok?.56:.46,vostok?.66:.55);
  const sway=Math.sin(t*52)*.028*opening*(1-landed);
  const impact=apollo?.94:.96;
  const down=smooth(.70,impact);
  const cx=x+unit*(sway+separate*.48);
  const cy=y+(ground-y-size*(apollo?.24:.7))*down+(apollo?.02*unit*Math.sin(landed*pi*2):0);
  const bank=.91*(1-smooth(.23,sputnik?.96:.48))+sway*3;
  if(arrival&&!jupiter&&!sputnik){
    ctx.save();ctx.globalAlpha=arrival;
    oval(cx,ground,size*1.4,size*.21,'#08182e68');
    if(vostok)oval(x-.48*unit,ground,size*.7,size*.13,'#08182e68');
    ctx.restore();
  }

  // A canopy expands from the apex. Every suspension line ends on its payload.
  function chute(px,py,dx,height,r,open,red){
    if(open<=0)return;
    const fall=1-landed;
    const width=r*(.07+.93*open);
    const base=py-height*(.1+.9*Math.sqrt(open))*fall+(ground-py)*landed;
    const offset=dx*fall+landed*(dx*.9+r*1.5);
    const fabricHeight=width*(.17+.83*fall);
    ctx.save();ctx.translate(px+offset,base);
    ctx.scale(width,fabricHeight);
    ctx.beginPath();
    for(let k=-4;k<=4;k++){
      ctx.moveTo(k/4,0);ctx.lineTo(-offset/width,(py-base)/fabricHeight);
    }
    ctx.lineWidth=.025;ctx.strokeStyle='#2a293a';ctx.stroke();
    ctx.lineWidth=.011;ctx.strokeStyle='#ffeed3';ctx.stroke();
    for(let k=0;k<8;k++){
      const a=(k-4)/4,b=a+.25;
      const stripe=k%2===0;
      const color=stripe?red:'#fffdf3';
      ctx.beginPath();ctx.moveTo(0,-.78);
      ctx.bezierCurveTo(a*.74,-.78,a,-.37,a,0);
      ctx.quadraticCurveTo((a+b)/2,-.091,b,0);
      ctx.bezierCurveTo(b,-.37,b*.74,-.78,0,-.78);
      ctx.fillStyle=gradient(a,-.71,b,0,color,stripe?'#ff693b':'#fff2d7',stripe?'#b51a2a':'#b6bfda');
      ctx.fill();ctx.lineWidth=.014;ctx.strokeStyle='#5120368f';ctx.stroke();
    }
    oval(0,-.774,.1,.033,'#612230');
    ctx.restore();
  }
  if(apollo){
    const drogue=smooth(.46,.52)*(1-smooth(.585,.615));
    for(const side of [-1,1])chute(cx,cy-size*.68,side*unit*.14,unit*.47,unit*.14,drogue,'#ff4a11');
    for(const side of [-1,1,0]){
      chute(cx,cy-size*.67,unit*(side*.50-2*sway),unit*(side?.72:.91),unit*.27,opening,'#ff4021');
    }
  }else if(!sputnik){
    const radius=titan?.41-.2*smooth(.67,.72):.36;
    chute(cx,cy-size*.52,-unit*sway*2,unit*.72,unit*radius,opening,'#ff4328');
  }
  if(separate>0){
    const px=x-unit*(.48*separate+sway);
    const py=cy-unit*.095*Math.sin(pi*separate)-unit*.097*(1-down);
    chute(px,py-size*.32,unit*2*sway,.79*unit,.32*unit,smooth(.55,.66),'#ff701e');
    ctx.save();ctx.translate(px,py);ctx.scale(size*.043,size*.043);
    ctx.rotate(-sway*3);
    shape('M-5 -4L-10 -9L-12 -6L-7 2L-4 4L-6 14H-2L0 6L2 14H6L4 4L7 2L12 -6L10 -9L5 -4Z','#ff7424','#32213b');
    oval(0,-8,6,6,'#fffcdb');oval(0,-8,5,4,'#273150');
    oval(-1,-9,2,1,'#9beafd');ctx.restore();
  }

  ctx.save();ctx.translate(cx,cy);ctx.scale(size,size);
  if(heat>0){
    ctx.save();ctx.globalAlpha=heat;ctx.rotate(-bank);
    const glow=ctx.createRadialGradient(0,0,.5,0,0,2.45);
    glow.addColorStop(0,'#fff8a4');glow.addColorStop(.36,'#ff5015ab');glow.addColorStop(1,'#ef204700');
    oval(0,0,2.45,2.45,glow);
    for(let i=0;i<24;i++){
      const k=Math.sin(i*7.82),v=Math.sin(t*37+i*3.1);
      const length=heat*(5+2*Math.cos(i*.64)+v);
      ctx.fillStyle=gradient(0,.8,0,-length,'#fffcc0','#ff9a28b2','#ff2f1900');
      ctx.beginPath();ctx.moveTo(-.3,.6);ctx.quadraticCurveTo(-1.38,.54,k*1.56,-length);
      ctx.quadraticCurveTo(1.46,.04,.23,.76);ctx.fill();
    }
    for(let i=0;i<22;i++){
      const v=(t*4+i*.7123)%1;
      const d=(i%2?1:-1)*(.47+Math.sin(i*3.34)**2*(.4+v));
      ctx.globalAlpha=heat*(1-v);
      oval(d,-v*5,.016,.06+.23*v,i%3?'#ffe88c':'#fff9df');
    }
    ctx.restore();
  }
  ctx.rotate(-bank);
  if(sputnik){
    const burn=smooth(.49,.70);
    if(burn<1){
      const s=1.22*(1-burn);
      ctx.drawImage(escort,-s,-s,s*2,s*2);
    }
    if(burn>0){
      ctx.globalAlpha=1-smooth(.66,.84);
      for(let i=0;i<29;i++){
        const a=i*2.4,d=(t-.49)*14*(1+i%4);
        oval(d*.28*Math.cos(a),d*(.3*Math.sin(a)-.56),.048,.15,i%2?'#fff9aa':'#ff692e');
      }
    }
  }else{
    const metal=gradient(-.8,0,.8,0,'#3b4962','#effbff','#a4b5cf','#2e334e');
    const shield=gradient(0,.27,0,.8,'#361e2d',heat>.2?'#ff5312':'#18172a','#ffe493');
    if(apollo){
      shape('M-.92 .34L-.24 -.64H.24L.92 .34Q0 .7-.92 .34',metal,'#202340',.045);
      shape('M-.86 .26L-.67 .05Q0 .2 .67 .05L.86 .26Q0 .49-.86 .26','#647693');
      shape('M-.92 .34Q0 .59 .92 .34L.88 .49Q0 .91-.88 .49Z',shield,'#221f33',.03);
      for(const k of [-1,1])oval(k*.24,-.19,.095,.13,'#122341');
      oval(0,-.65,.235,.055,'#252d46');
    }else if(vostok){
      const sphere=ctx.createRadialGradient(-.36,-.36,.01,0,0,.77);
      ['#fcebc2','#9a8c69','#372e37'].forEach((c,i)=>sphere.addColorStop(i*.5,c));
      oval(0,0,.72,.72,sphere);oval(-.08,0,.39,.39,'#d1c6ae');
      oval(-.08,0,.33,.33,separate?'#161724':'#394762');if(!separate)oval(-.15,-.08,.15,.14,'#7fcfe7');
    }else{
      oval(0,.16,.56,.43,'#924412');
      shape('M-.63 -.17L-.34 -.38H.34L.63 -.17V.17H-.63Z',metal,'#362739',.04);
      oval(0,-.17,.63,.115,'#ffe4ac');oval(0,.13,.63,.09,'#d78829');
      if(t<.6){
        ctx.translate(0,smooth(.48,.6)*6);ctx.globalAlpha=1-smooth(.51,.6);
        shape('M-.95 -.14Q0 0 .95 -.14L.35 .68Q0 .85-.35 .68Z',shield);
      }
    }
  }
  ctx.restore();
  if(apollo&&t>=impact){
    const v=ramp(impact,1);
    oval(cx,ground,size*(1.1+2*v),size*.16,'#d6ffff92');
    ctx.globalAlpha=1-v;
    for(let i=0;i<48;i++){
      const side=i%2?-1:1;
      oval(cx+side*size*(.58+v*(1+Math.cos(i)*1.34+1)),
        ground-size*v*(1-v)*(2+6*Math.sin(i*3.89)**2),size*.08,size*.15,'#f5ffff');
    }
  }
  if(jupiter){
    ctx.globalAlpha=smooth(.79,.96);
    ctx.fillStyle=gradient(0,mid-.55*span,0,mid+.5*span,'#e2935000','#e5a674','#7e3e35');
    ctx.fillRect(0,0,w,h);
  }
}
