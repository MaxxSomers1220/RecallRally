// The atlas stores heliocentric JPL samples up to each mission's last encounter.
// Only the workshop adds a schematic outward leg. Never change the atlas totals.
function gravityVoyage(id,track){
  const day=date=>(Date.parse(date+'T00:00:00Z')-Date.UTC(2000,0,1,12))/86400000;
  const last=track.at(-1),end=last[0];
  const jupiter=day({4:'1979-07-09',5:'1979-03-05',8:'2007-02-28'}[id]);
  const outbound={
    // Date, approximate distance (AU), illustrative ecliptic longitude and latitude.
    4:['2018-11-05',119,290,-30],
    5:['2012-08-25',122,256,35],
    8:['2025-01-01',61,287,2]
  }[id];
  const [date,r,lon,lat]=outbound,finish=day(date);
  const a=lon*Math.PI/180,b=lat*Math.PI/180;
  const destination=[r*Math.cos(a)*Math.cos(b),r*Math.sin(a)*Math.cos(b),r*Math.sin(b)];
  const route=track.map(p=>p.slice(0,4));
  for(let i=1;i<=64;i++){
    const u=i/64;
    route.push([end+(finish-end)*u,...destination.map((n,j)=>last[j+1]+(n-last[j+1])*u)]);
  }
  // Each chapter gets reading time, even for a short encounter. The planets
  // and the marker always use the same day, including when the user scrubs.
  const chapters=[];
  function chapter(start,title,note,world,meeting){
    chapters.push({start,title,note,world,meeting});
  }
  chapter(track[0][0],'Rocket thrust','A rocket pushes exhaust backward. The exhaust pushes the rocket forward. That works even in empty space!',3);
  chapter(track[0][0]+32,'Coasting','The launch rocket is gone. Our probe coasts with its engines off. The Sun’s gravity keeps bending its path.',5,jupiter);
  chapter(jupiter-245,'Aim ahead','See the gold ring? That’s where Jupiter will be when we arrive. Aim for that meeting point, because Jupiter keeps moving.',5,jupiter);
  chapter(jupiter-35,'Jupiter flyby','This is a gravity assist! Jupiter bends our path. Passing behind it gives us some of its orbital energy. We speed up around the Sun.',5,jupiter);
  if(id===4){
    const saturn=day('1981-08-25'),uranus=day('1986-01-24');
    chapter(jupiter+65,'Next stop, Saturn','Jupiter aimed Voyager 2 toward Saturn. The gold arc shows how far Saturn moves before the probe catches up.',6,saturn);
    chapter(saturn+1,'A chain of assists','Saturn bent the path toward Uranus. This rare arrangement of the four giant planets happens about once every 175 years.',7,uranus);
    chapter(uranus+1,'The ice giants','Uranus turned Voyager 2 toward Neptune. Notice how slowly distant Neptune moves along its orbit.',8,end);
    chapter(end-20,'Leaving Neptune','Neptune pulled Voyager 2 below the planets’ orbital plane. A gravity assist can change direction and even slow a craft down.',8);
    chapter(end+15,'Beyond the planets','The purple route illustrates the outward trip. Voyager 2 coasted for another 29 years before crossing the edge of the Sun’s wind.');
  }else if(id===5){
    chapter(jupiter+65,'Saturn and Titan','Jupiter’s pull sent Voyager 1 toward Saturn. Engineers timed the approach for a close look at Saturn’s moon Titan.',6,end);
    chapter(end-35,'A different exit','The Titan encounter and Saturn’s gravity turned Voyager 1 above the planets’ orbital plane. It skipped Uranus and Neptune.',6);
    chapter(end+10,'Beyond the planets','Follow the purple illustration. Gravity still acts out here, but Voyager 1 is moving fast enough to escape the Sun.');
  }else{
    const pluto=day('2015-07-14');
    chapter(jupiter+55,'A shorter trip','The Jupiter assist cut about three years off the trip to Pluto. Small thruster firings helped fine-tune the aim.');
    chapter(pluto-60,'The Kuiper Belt','New Horizons flew by Pluto, then kept going through the icy Kuiper Belt to a small world called Arrokoth.');
    chapter(end,'Past Arrokoth','The purple line sketches the journey beyond Arrokoth. New Horizons is on an escape path, still inside the bubble of solar wind.');
  }
  if(id!==8)chapter(finish,'Interstellar space','In '+date.slice(0,4)+' the probe crossed the heliopause, where the Sun’s wind meets interstellar space. More distant icy objects still orbit the Sun.');
  const segments=chapters.at(-1).start===finish?chapters.length-1:chapters.length;
  return {chapters,segments,route,end,finish};
}

// An idealized hyperbolic encounter in Jupiter's frame. Distances are in
// units of GM/v∞², time in GM/v∞³. Add the planet's orbital velocity to
// compare incoming and outgoing speeds in the Sun's frame.
function gravityFlyby(side,progress,{e=2.2,speed=18,planetSpeed=13}={}){
  const q=Math.sqrt(e*e-1);
  const time=(progress-.5)*16;
  let H=Math.asinh(time/e);
  for(let i=0;i<6;i++)H-=(e*Math.sinh(H)-H-time)/(e*Math.cosh(H)-1);
  const c=Math.cosh(H),s=Math.sinh(H),den=e*c-1;
  const x=side*q*(e-c-s)/e,y=(e-c+q*q*s)/e;
  const vx=-side*q*(s+c)/(e*den),vy=(-s+q*q*c)/(e*den);
  const planetX=planetSpeed*time/speed;
  return {planetX,x:x+planetX,y,vx:vx*speed+planetSpeed,vy:vy*speed,
    before:Math.hypot(planetSpeed,speed),
    after:Math.hypot(planetSpeed-side*speed*2*q/(e*e),speed*(1-2/(e*e)))};
}

function createGravityWorkshop({local,tracks,space,planet,drawPilot,orbitAt,fmtDate,travelPoint,exhibitCraft,reduced,refreshSpace,resetView}){
  const atlas=local('.atlas');
  atlas.classList.add('gravity');
  local('.stellar-head').innerHTML=`
    <button type="button" data-orbit="exit" aria-label="Back to Neon Moon">‹ Moon Base</button>
    <div class="gravity-name"><small>SOLAR ATLAS</small><strong>Gravity Assist Workshop</strong></div>
    <select aria-label="Choose a spacecraft" data-probe>${[4,5,8].map(i=>'<option value="'+i+'">'+space[i].name+'</option>').join('')}</select>
    <button type="button" data-lab>Flyby lab</button>`;
  local('.atlas-body').innerHTML=`
    <canvas class="solar-map" tabindex="0" aria-label="Solar Atlas. Drag or use arrow keys to turn the view. Pinch to zoom."></canvas>
    <div class="gravity-status">
      <span class="gravity-stamp"></span><span class="gravity-range"></span>
      <button type="button" data-orbit="reset">Reset view</button>
    </div>
    <div class="gravity-test" role="group" hidden>
      <button type="button" data-side="-1">Pass behind</button>
      <button type="button" data-side="1">Pass ahead</button>
    </div>
    <div class="stellar-foot">
      <div class="gravity-console">
        <div class="gravity-teacher" aria-hidden="true">${SCIENCE_LAB_ART.professor}</div>
        <div class="gravity-script" aria-live="polite">
          <div><strong>Professor Fizzwick</strong><span class="gravity-step"></span></div>
          <p></p>
        </div>
        <div class="gravity-player">
          <button type="button" data-run></button>
          <input type="range" aria-label="Workshop timeline" min="0" max="1000" value="0">
          <button type="button" data-rewind aria-label="Previous chapter">‹</button>
          <select aria-label="Choose a chapter" data-gravity-chapter></select>
          <button type="button" data-forward aria-label="Next chapter">›</button>
        </div>
      </div>
      <div class="gravity-key"></div>
    </div>`;
  const run=local('[data-run]'),slider=local('.gravity-player input'),prev=local('[data-rewind]'),next=local('[data-forward]');
  const chooser=local('[data-probe]'),chapter=local('[data-gravity-chapter]'),toggle=local('[data-lab]');
  const status=local('.gravity-status'),controls=local('.gravity-test'),key=local('.gravity-key');
  const note=local('.gravity-script p'),step=local('.gravity-step');
  const stamp=local('.gravity-stamp'),range=local('.gravity-range');
  const thumb=document.createElement('canvas');
  thumb.width=thumb.height=200;
  let id,voyage,playing,lab=false,preview=false,side=-1,t=0,previous=0,saved,chapterIndex=-1;
  // Each tour and the pair of lab passes can pay once per workshop visit.
  // Track chapters shown so jumping straight to the end skips the bonus.
  const tours=new Set(),passes=new Set();
  let seen;
  const write=(el,value)=>{if(el.textContent!==value)el.textContent=value;};
  function seek(value,play){
    preview=false;t=value;playing=play&&value<1;previous=performance.now();
    refreshSpace();
  }
  function choose(){
    id=Number(chooser.value);
    voyage=gravityVoyage(id,tracks[id]);
    resetView(id);
    const g=thumb.getContext('2d');g.clearRect(0,0,200,200);
    exhibitCraft(g,100,100,97,space[id].name,0,0);
    chapter.replaceChildren(...voyage.chapters.map((c,i)=>new Option(c.title,i)));
    chapterIndex=-1;seen=new Set();
    seek(0,!reduced.matches);
  }
  function experiment(value){
    side=value;
    for(const b of controls.children)b.setAttribute('aria-pressed',String(Number(b.dataset.side)===side));
    // Show the encounter in the still preview, then play the full approach.
    seek(reduced.matches ? .5 : 0,!reduced.matches);
    preview=reduced.matches;
  }
  function setLab(open){
    lab=open;
    if(lab){
      saved={t,playing};experiment(-1);
    }else seek(saved.t,saved.playing);
    atlas.classList.toggle('testing',lab);
    chooser.hidden=status.hidden=prev.hidden=next.hidden=chapter.hidden=lab;
    controls.hidden=!lab;
    toggle.textContent=lab?'Back to tour':'Flyby lab';
    local('.solar-map').setAttribute('aria-label',lab?'Model of a Jupiter gravity assist':'Solar Atlas. Drag or use arrow keys to turn the view. Pinch to zoom.');
  }
  toggle.onclick=()=>setLab(!lab);
  for(const b of controls.children)b.onclick=()=>experiment(Number(b.dataset.side));
  chooser.onchange=choose;
  run.onclick=()=>seek(preview||t===1?0:t,!playing);
  slider.oninput=()=>seek(slider.valueAsNumber/1000,false);
  const jump=i=>seek(i/voyage.segments,playing);
  prev.onclick=()=>jump(chapterIndex-1);
  next.onclick=()=>jump(chapterIndex+1);
  chapter.onchange=()=>jump(Number(chapter.value));
  choose();

  function tick(now){
    const {chapters,segments,route,end,finish}=voyage;
    if(playing){
      t=Math.min(1,t+Math.max(0,Math.min(100,now-previous))/(lab?10500:segments*7600));
      if(t>=1)playing=false;
      else refreshSpace();
    }
    previous=now;
    slider.value=Math.round(1000*t);
    write(run,playing?'Pause':t===1?'Replay':'Play');
    if(lab){
      // In reduced motion the still preview already compares both speeds.
      if((preview||t===1)&&!passes.has(side)){
        passes.add(side);
        if(passes.size===2)RallyWallet.schoolActivity('Flyby lab');
      }
      const model=gravityFlyby(side,t);
      write(step,(side<0?'Pass behind':'Pass ahead')+(passes.size===2?' ✓':''));
      write(note,side<0?'Pass behind Jupiter and it pulls the probe along its orbit. The probe gains energy and Jupiter loses a tiny bit. Try passing ahead.':
        'Pass in front and Jupiter pulls back on the probe. Some energy goes to Jupiter, so the probe leaves moving slower around the Sun.');
      write(key,'Speeds relative to the Sun  ·  '+(passes.size===2?'Both passes complete ✓':'Finish both passes for 3 coins'));
      controls.setAttribute('aria-label','Flyby speed changes from '+model.before.toFixed(1)+' to '+model.after.toFixed(1)+' km/s relative to the Sun');
      slider.setAttribute('aria-valuetext',step.textContent+', '+Math.round(t*100)+'%');
      return {lab,model};
    }
    const pos=t*segments;
    const i=Math.min(chapters.length-1,Math.floor(pos+1e-8)),c=chapters[i];
    const until=chapters[i+1]?.start??finish;
    const day=c.start+(until-c.start)*Math.max(0,pos-i);
    const sample=travelPoint(route,(day-route[0][0])/(finish-route[0][0]));
    const au=Math.hypot(...sample.pt.slice(1,4));
    if(i!==chapterIndex){
      chapterIndex=i;chapter.value=String(i);
      seen.add(i);
      prev.disabled=i===0;next.disabled=i===chapters.length-1;
      local('.sl-fizzwick').classList.toggle('is-surprised',i===3||i===chapters.length-1);
    }
    if(i===chapters.length-1&&seen.size===chapters.length&&!tours.has(id)){
      tours.add(id);
      RallyWallet.schoolActivity('Atlas tour');
    }
    write(step,(i+1)+' / '+chapters.length+'  ·  '+c.title+(tours.has(id)?' ✓':i===0?' · +3 coins':''));
    write(note,c.note);
    write(stamp,fmtDate(day));
    write(range,au.toFixed(1)+' AU from Sun');
    write(key,day>end?'Purple = illustrated onward path  ·  Planet sizes enlarged':
      'Cyan = flown  ·  Dashes = planned  ·  Compressed distances  ·  1 AU = Earth–Sun distance');
    slider.setAttribute('aria-valuetext',c.title+', '+stamp.textContent);
    return {lab,id,playing,route,sample,day,au,chapter:c,launch:i===0,outbound:day>end,cut:tracks[id].length};
  }

  function drawProbe(ctx,x,y,r){
    ctx.save();ctx.shadowBlur=10;ctx.shadowColor='#91ecff';
    ctx.drawImage(thumb,x-r,y-r,r*2,r*2);
    ctx.restore();
  }
  function tag(ctx,x,y,text,color){
    ctx.save();
    ctx.textBaseline='middle';ctx.textAlign='center';ctx.font='700 13px system-ui';
    ctx.strokeStyle='#040d23';ctx.lineWidth=4;ctx.lineJoin='round';ctx.strokeText(text,x,y);
    ctx.fillStyle=color;ctx.fillText(text,x,y);
    ctx.restore();
  }
  function arrow(ctx,x,y,dx,dy,color){
    ctx.save();ctx.translate(x,y);ctx.rotate(Math.atan2(dy,dx));
    const length=Math.hypot(dx,dy);
    ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(length,0);
    ctx.strokeStyle=color;ctx.lineWidth=2;ctx.stroke();
    ctx.beginPath();ctx.moveTo(length+7,0);ctx.lineTo(length-3,-5);ctx.lineTo(length-3,5);
    ctx.closePath();ctx.fillStyle=color;ctx.fill();ctx.restore();
  }
  function flyby(ctx,model,w,top,height){
    const unit=Math.min((w-56)/20,(height-50)/16.4);
    const mid=w*.5-(side<0?2.2:0)*unit,cy=top+height*.5-1.15*unit;
    const point=p=>[mid+p.x*unit,cy-p.y*unit];
    const px=mid+model.planetX*unit,[x,y]=point(model);
    ctx.save();
    ctx.fillStyle='#08132b66';ctx.fillRect(0,0,w,top+height);
    ctx.beginPath();ctx.moveTo(0,cy);ctx.lineTo(w,cy);
    ctx.strokeStyle='#ffcf8177';ctx.lineWidth=1.4;ctx.setLineDash([7,6]);ctx.stroke();
    // A future route and the portion already flown use identical dynamics.
    function curve(fraction,color,width){
      ctx.beginPath();
      for(let i=0;i<=100;i++)ctx.lineTo(...point(gravityFlyby(side,fraction*i/100)));
      ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();
    }
    curve(1,'#b6f8ff9c',2);ctx.setLineDash([]);
    ctx.shadowBlur=9;ctx.shadowColor='#28fff9';curve(t,'#69fff5',3);ctx.shadowBlur=0;
    const r=unit*.77;
    planet(ctx,'Jupiter',px,cy,r,.48,.12);
    tag(ctx,px,cy+r+15,'Jupiter','#ffd78b');
    arrow(ctx,px+r+3,cy,Math.min(50,unit*1.6),0,'#ffcb74');
    ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(x,y,4,0,Math.PI*2);ctx.fill();
    const s=Math.max(15,Math.min(33,unit*1.1));
    const shift=side*Math.min(s*1.5,w*.072);
    ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+shift,y);ctx.strokeStyle='#9effff';ctx.lineWidth=1;ctx.stroke();
    drawProbe(ctx,x+shift,y,s);
    const scale=Math.min(1.55,unit/20);
    arrow(ctx,x,y,model.vx*scale,-model.vy*scale,'#92ffff');
    const short=height<250;
    const comparison='Before  '+model.before.toFixed(1)+' km/s    →    After  '+model.after.toFixed(1)+' km/s';
    tag(ctx,w/2,short?top+4:top+12,comparison,'#ffdb8f');
    ctx.restore();
  }
  function destination(ctx,view,project,line){
    const {world,meeting}=view.chapter;
    if(!world||!meeting||meeting<=view.day)return;
    // Sample successive positions along the planet's orbit, not a chord.
    const arc=Array.from({length:47},(_,i)=>project(orbitAt(world,view.day+(meeting-view.day)*i/46).point));
    line(arc,'#ffcd62',2.5);
    return arc.at(-1);
  }
  function highlight(ctx,view,targets,meeting){
    const p=targets.find(p=>p.i===view.chapter.world);
    if(!p)return;
    ctx.save();ctx.beginPath();ctx.arc(p.x,p.y,p.r+6,0,Math.PI*2);
    ctx.strokeStyle='#ffdf8b';ctx.lineWidth=1.6;ctx.setLineDash([4,5]);ctx.stroke();ctx.restore();
    if(!meeting)return;
    const [x,y]=meeting;
    ctx.save();
    ctx.beginPath();ctx.arc(x,y,12,0,Math.PI*2);ctx.fillStyle='#101529bd';ctx.fill();
    ctx.beginPath();ctx.arc(x,y,11,0,Math.PI*2);ctx.strokeStyle='#ffdf77';ctx.lineWidth=2.5;ctx.stroke();
    ctx.beginPath();ctx.arc(x,y,4,0,Math.PI*2);ctx.fillStyle='#ffdf77';ctx.fill();
    ctx.restore();
  }
  // An inset at launch shows the two opposite forces. Tie the exhaust
  // to the timeline so that pause and reduced motion freeze it too.
  function engine(ctx,w,top,height){
    if(height<160||(w<680&&height<390))return;
    const scale=w<680 ? .8 : 1;
    ctx.save();
    ctx.translate(12,top+3);ctx.scale(scale,scale);
    ctx.beginPath();ctx.roundRect(0,0,192,74,15);
    ctx.fillStyle='#091632ef';ctx.fill();ctx.strokeStyle='#6593bf';ctx.lineWidth=1;ctx.stroke();
    tag(ctx,45,18,'Exhaust','#ffce7b');tag(ctx,149,18,'Thrust','#82fff1');
    arrow(ctx,68,47,-46,0,'#ffbd64');arrow(ctx,129,47,45,0,'#82fff1');
    for(let j=0;j<22;j++){
      const u=(t*voyage.segments*14+j/22)%1;
      ctx.fillStyle=j%2?'#ffab48':'#fff5ac';ctx.globalAlpha=1-u;
      ctx.beginPath();ctx.arc(79-u*52,47+(3+9*u)*Math.sin(j*39),2.7-u,0,Math.PI*2);ctx.fill();
    }
    ctx.globalAlpha=1;
    ctx.fillStyle='#8199c8';ctx.fillRect(76,41,14,12);
    ctx.beginPath();ctx.moveTo(82,32);ctx.lineTo(101,43);ctx.lineTo(101,51);ctx.lineTo(82,62);
    ctx.fillStyle='#ff7746';ctx.fill();
    ctx.beginPath();ctx.moveTo(84,39);ctx.quadraticCurveTo(111,36,123,47);
    ctx.quadraticCurveTo(111,58,84,55);ctx.fillStyle='#f3f6ff';ctx.fill();
    ctx.fillStyle='#0875ae';ctx.beginPath();ctx.arc(104,47,5,0,Math.PI*2);ctx.fill();
    ctx.restore();
  }
  const pilot=createGravityPilot({atlas,local,planet,drawPilot,orbitAt,reduced,refreshSpace,
    resumeAtlas(){previous=performance.now();refreshSpace();}
  });
  return {pilot,tick,flyby,destination,highlight,drawProbe,engine,get lab(){return lab;}};
}
