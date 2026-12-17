// Flight school uses the Atlas flyby's moving frame. Each exercise is an
// independent encounter, not an invented interplanetary transfer trajectory.
// Speeds are km/s. The planet's speed is a rounded mean orbital speed.
// The incoming excess speed is a design choice for each training pass.
const pilotWorlds=[
  {name:'Jupiter',orbit:5,speed:18,planetSpeed:13,side:-1,aim:3,radius:1.22,
    title:'Jupiter boost',task:'Pick up speed for a long trip. Aim the dotted path through the gold ring.',start:8},
  {name:'Saturn',orbit:6,speed:14,planetSpeed:9.7,side:1,aim:2,radius:1,
    title:'Saturn slowdown',task:'Slow down to meet a research ship. Find the pass that reaches the gold ring.',start:5},
  {name:'Neptune',orbit:8,speed:10,planetSpeed:5.4,side:-1,aim:3,radius:.88,
    title:'Neptune express',task:'Speed up and thread the smaller gold ring to deliver a message.',start:1}
];

function pilotCourse(world,side,distance){
  // Periapsis in units of GM/v∞² equals e − 1. The nine settings all
  // clear the planet. The gate is a position at the end of the same time
  // window for every approach. The ship must also meet the energy objective.
  const flight=(s,d,t)=>gravityFlyby(s,t,{...world,e:2.35+.4*(d-1)});
  const at=t=>flight(side,distance,t);
  const target=flight(world.side,world.aim,1),end=at(1);
  const miss=Math.hypot(end.x-target.x,end.y-target.y);
  const gain=end.after>end.before,correct=gain===(world.side<0);
  const success=correct&&miss<=world.radius;
  const speed=world.side<0?'speed up':'slow down';
  const hint=!correct?`Pass ${world.side<0?'behind':'ahead of'} ${world.name} to ${speed}.`:
    distance>world.aim?'Fly closer for a stronger bend.':'Fly farther out for a gentler bend.';
  return {at,end,target,miss,gain,success,hint};
}

function createGravityPilot({atlas,local,planet,drawPilot,orbitAt,reduced,refreshSpace,resumeAtlas}){
  const briefing=[
    ['Your first gravity assist','Every new pilot needs to know how to turn without using fuel. See the Kestrel? A moving planet can bend your ship’s path, even with the engines off.'],
    ['Fly behind to speed up','Jupiter moves to the right. Pass behind it and its gravity pulls you along. Your ship gains a little of Jupiter’s orbital energy and leaves faster around the Sun.'],
    ['Fly ahead to slow down','Pass in front and Jupiter pulls back. You give it a little energy and leave slower around the Sun. A closer pass bends your path more. Ready to try?']
  ];
  const questions=[
    {title:'Engines off! What bends our flight path?',choices:['Gravity','Air resistance'],correct:0,
      hint:'There’s almost no air in space.',fact:'Gravity pulls even in empty space.'},
    {title:'Where should we pass Jupiter to speed up?',choices:['Ahead','Behind'],correct:1,
      hint:'We want Jupiter to pull us along.',fact:'Flying behind gives us a little of Jupiter’s energy.'},
    {title:'We pass ahead of Jupiter. What happens?',choices:['We slow down','We speed up'],correct:0,
      hint:'This time Jupiter pulls us backward.',fact:'We give Jupiter a little energy and leave slower.'}
  ];
  const head=local('.stellar-head'),body=local('.atlas-body'),canvas=local('.solar-map');
  const btn=(key,label)=>`<button type="button" data-gp="${key}">${label}</button>`;
  head.insertAdjacentHTML('beforeend',`<div class="gp-brand"><small>NEON MOON · <span data-coin-total>${RallyWallet.init().coins}</span> COINS</small>Gravity Assist</div>
    ${btn('intro','Briefing')}${btn('tour','Atlas tour')}${btn('quiz','Quiz')}${btn('game','Fly Kestrel')}`);
  body.insertAdjacentHTML('afterbegin','<img alt="" class="gp-backdrop">');
  local('.gp-backdrop').src=ACADEMY_PAINT.gravityClass;
  const professor=local('.gravity-teacher svg');
  body.insertAdjacentHTML('beforeend',`
    <section class="gp-intro" aria-label="Flight briefing">
      <div class="gp-theatre"><div class="gp-scientist"></div></div>
      <div class="gp-dialog">
        <div aria-live="polite">
          <div class="gp-speaker">Professor Fizzwick <span></span></div>
          <h3 id="gp-title"></h3><p></p>
          <div class="gp-answers" role="group" aria-labelledby="gp-title" hidden></div>
        </div>
        <div class="gp-pages">${btn('prev','‹ Back')}${btn('next','Next ›')}</div>
      </div>
    </section>
    <section class="gp-flight" aria-label="Kestrel flight simulator">
      <div class="gp-chart">
        <div class="gp-worlds" role="group" aria-label="Choose an encounter">
          ${pilotWorlds.map((w,i)=>`<button type="button" data-world="${i}"><canvas width="94" height="72" aria-hidden="true"></canvas>${w.name}<b></b></button>`).join('')}
        </div>
        <div class="gp-view" role="img"></div>
        <div class="gp-key">Drag the ship to aim <span>Gold ring · target</span></div>
      </div>
      <div class="gp-console">
        <div class="gp-lesson">
          <div class="gp-eyebrow"><span>KESTREL</span><b></b></div>
          <div class="gp-objective" role="status"><h3></h3><p></p></div>
        </div>
        <div class="gp-speed">
          <span>Speed relative to the Sun · km/s</span>
          <div><small>Before</small><strong></strong></div>
          <i aria-hidden="true">→</i>
          <div><small class="gp-exit-label"></small><strong></strong></div>
        </div>
        <div class="gp-tune">
          <div class="gp-choices" role="group" aria-label="Approach">
            ${btn('behind','Pass behind')}${btn('ahead','Pass ahead')}
          </div>
          <label for="gp-dial">Flyby distance <span></span></label>
          <div class="gp-dial">${btn('near','Closer')}<input type="range" id="gp-dial" min="1" max="9" step="1">${btn('far','Farther')}</div>
        </div>
        <div class="gp-launch">${btn('launch','Launch')}${btn('again','Try again')}</div>
      </div>
    </section>`);

  const get=key=>local('[data-gp="'+key+'"]');
  const intro=local('.gp-intro'),game=local('.gp-flight'),dial=local('#gp-dial');
  const worlds=[...game.querySelectorAll('[data-world]')],completed=new Set();
  const answers=local('.gp-answers');
  let question=0,answered=false,briefed=false;
  const chart=local('.gp-view'),theatre=local('.gp-theatre');
  let mode,slide=0,index=0,side=-1,distance,course,state='plan',progress=0,previous=0;
  let world=pilotWorlds[0],demoTime=0;
  let handle=null,drag=null;
  const write=(el,text)=>{if(el.textContent!==text)el.textContent=text;};
  const focus=el=>el.focus({preventScroll:true});
  function changeMode(next){
    mode=next;drag=null;
    atlas.dataset.school=mode;
    game.hidden=mode!=='game';intro.hidden=mode!=='intro'&&mode!=='quiz';
    answers.hidden=mode!=='quiz';
    intro.setAttribute('aria-label',mode==='quiz'?'Flight quiz':'Flight briefing');
    canvas.tabIndex=mode==='atlas'?0:-1;
    canvas.setAttribute('aria-hidden',String(mode!=='atlas'));
    (!intro.hidden?local('.gp-scientist'):local('.gravity-teacher')).append(professor);
    if(mode==='atlas'){
      professor.classList.toggle('is-surprised',local('[data-gravity-chapter]').selectedIndex===3);
      resumeAtlas();focus(canvas);
    }else if(mode==='quiz'){
      if(answered&&question===questions.length-1){question=0;answered=false;}
      showSlide(question);
    }else if(mode==='intro')showSlide(0);
    else{
      if(!course)mission(0);
      else update();
      focus(get('behind').disabled?get('launch'):get('behind'));
    }
  }
  function showSlide(i){
    slide=i;demoTime=0;previous=performance.now();
    professor.classList.toggle('is-surprised',slide===1);
    get('next').disabled=false;
    if(mode==='quiz')return showQuestion();
    if(slide===briefing.length-1&&!briefed){
      briefed=true;
      RallyWallet.schoolActivity('Briefing');
    }
    write(local('.gp-speaker span'),(slide+1)+' / '+briefing.length+(briefed?' ✓':' · +3 coins'));
    write(local('.gp-dialog h3'),briefing[slide][0]);
    write(local('.gp-dialog p'),briefing[slide][1]);
    get('prev').hidden=slide===0;
    write(get('next'),slide===briefing.length-1?'Fly Kestrel ›':'Next ›');
    focus(get('next'));refreshSpace();
  }
  function showQuestion(){
    const q=questions[question],last=question===questions.length-1;
    const message=local('.gp-dialog p');
    get('prev').hidden=true;
    write(local('.gp-speaker span'),'Quiz · '+(question+1)+' / '+questions.length);
    write(local('#gp-title'),q.title);
    write(message,'Earn 1 coin per answer and 10 for finishing.');
    write(get('next'),last?'Fly Kestrel ›':'Next ›');
    get('next').disabled=!answered;
    function explain(){
      for(const b of answers.children)b.disabled=true;
      answers.children[q.correct].classList.add('correct');
      write(message,q.fact+(last?' Quiz complete! 3 + 10 = 13 coins.':' +1 coin!'));
      get('next').disabled=false;
      focus(get('next'));
    }
    answers.replaceChildren(...q.choices.map((choice,i)=>{
      const b=document.createElement('button');
      b.type='button';b.textContent=choice;
      b.onclick=()=>{
        if(answered||!b.isConnected)return;
        if(i!==q.correct){
          b.disabled=true;write(message,q.hint+' Try again.');
          focus(answers.children[q.correct]);return;
        }
        answered=true;
        RallyWallet.answer();
        if(last)RallyWallet.round();
        explain();refreshSpace();
      };
      return b;
    }));
    if(answered)explain();else focus(answers.firstChild);
    refreshSpace();
  }
  get('quiz').onclick=()=>changeMode('quiz');
  get('intro').onclick=()=>changeMode('intro');
  get('tour').onclick=()=>changeMode('atlas');
  get('game').onclick=()=>changeMode('game');
  get('next').onclick=()=>{
    if(mode==='quiz'){
      if(!answered)return;
      if(question===questions.length-1)return changeMode('game');
      answered=false;showSlide(++question);
    }else if(slide===briefing.length-1)changeMode('game');
    else showSlide(slide+1);
  };
  get('prev').onclick=()=>showSlide(slide-1);

  function mission(i){
    index=i;world=pilotWorlds[i];
    tune(i===2?1:-1,world.start);
  }
  function tune(s,d){
    if(state==='flying')return;
    state='plan';progress=0;side=s;distance=Math.max(1,Math.min(9,d));
    course=pilotCourse(world,side,distance);
    update();
  }
  function finish(){
    progress=1;state='result';
    if(course.success&&!completed.has(index)){
      completed.add(index);
      const all=completed.size===worlds.length;
      RallyWallet.schoolActivity(all?'Gate + round':world.name+' gate',all);
    }
    update();
  }
  function update(){
    const flying=state==='flying',landed=state==='result',won=landed&&course.success;
    const all=completed.size===worlds.length;
    const {end,gain,success,hint}=course;
    const delta=Math.abs(end.after.toFixed(1)-end.before.toFixed(1)).toFixed(1);
    const aligned=success?'On course':'Adjust course';
    const leg=side<0?'behind':'ahead of';
    const outcome=`Passing ${leg} ${world.name} made you ${delta} km/s ${gain?'faster':'slower'}.`;
    const title=won?(all?'All three gates cleared!':'Gate cleared!'):landed?'Missed the gate':world.title;
    const note=won?outcome+(all?' 9 + 10 = 19 coins for the course!':''):
      landed?outcome+' '+hint:flying?'Engines off. Watch the planet pull your ship onto a new course.':world.task;
    write(local('.gp-eyebrow span'),all?'KESTREL ✓':'+3 per gate');
    write(local('.gp-eyebrow b'),completed.size+' / 3 gates');
    write(local('.gp-objective h3'),title);write(local('.gp-objective p'),note);
    write(local('.gp-exit-label'),landed?'After':'Predicted exit');
    write(local('.gp-speed strong'),end.before.toFixed(1));
    write(local('.gp-speed div:last-child strong'),end.after.toFixed(1));
    write(local('.gp-tune label span'),distance+' / 9');
    dial.value=distance;dial.setAttribute('aria-valuetext',distance+' of 9, '+aligned);
    for(const [i,b] of worlds.entries()){
      b.setAttribute('aria-pressed',String(i===index));
      write(b.querySelector('b'),completed.has(i)?'✓':'');
      b.disabled=flying;
    }
    for(const b of [get('behind'),get('ahead'),dial,get('near'),get('far')])b.disabled=flying;
    get('near').disabled=flying||distance===1;get('far').disabled=flying||distance===9;
    get('behind').setAttribute('aria-pressed',String(side<0));
    get('ahead').setAttribute('aria-pressed',String(side>0));
    write(get('launch'),flying?'Finish flight':won&&!all?'Next flight ›':landed?'Plan again':'Launch');
    get('again').hidden=!landed;
    write(get('again'),'Replay');
    write(local('.gp-key').firstChild,landed?'Cyan line · path flown ':flying?'Engines off ':'Drag the ship to aim ');
    write(local('.gp-key span'),landed?(won?'Gate cleared':'Gate missed'):flying?'Coasting':aligned);
    game.classList.toggle('on-target',success);
    game.classList.toggle('in-flight',flying);
    chart.classList.toggle('aiming',state==='plan');
    chart.setAttribute('aria-label',`Kestrel passes ${leg} ${world.name}. ${aligned}. Speed changes from ${end.before.toFixed(1)} to ${end.after.toFixed(1)} km/s relative to the Sun.`);
    refreshSpace();
  }
  worlds.forEach((button,i)=>{
    const g=button.querySelector('canvas').getContext('2d');
    planet(g,pilotWorlds[i].name,47,36,i===1?21:32,.35,.1);
    button.onclick=()=>mission(i);
  });
  get('behind').onclick=()=>tune(-1,distance);
  get('ahead').onclick=()=>tune(1,distance);
  get('near').onclick=()=>tune(side,distance-1);
  get('far').onclick=()=>tune(side,distance+1);
  dial.oninput=()=>tune(side,dial.valueAsNumber);
  function launch(){
    drag=null;
    if(reduced.matches){finish();return;}
    state='flying';progress=0;previous=performance.now();update();focus(get('launch'));
  }
  get('again').onclick=launch;
  get('launch').onclick=()=>{
    if(state==='flying'){finish();return;}
    if(state==='result'){
      if(course.success&&completed.size<worlds.length)mission(worlds.findIndex((_,i)=>!completed.has(i)));
      else tune(side,distance);
      focus(get('behind'));return;
    }
    launch();
  };
  // Dragging the Kestrel selects a real incoming trajectory. The pilot never
  // teleports the ship during a coast. The same choices work via the dial.
  chart.onpointerdown=e=>{
    if(state!=='plan'||!handle||drag||e.button!==0)return;
    if(Math.hypot(e.clientX-handle.x,e.clientY-handle.y)>handle.r+12)return;
    chart.setPointerCapture(e.pointerId);
    drag={id:e.pointerId,offset:e.clientX-handle.x};
  };
  chart.onpointermove=e=>{
    if(drag?.id!==e.pointerId||state!=='plan')return;
    let closest=Infinity,choice;
    for(const entry of handle.starts){
      const gap=Math.abs(entry.x+drag.offset-e.clientX);
      if(gap<closest){closest=gap;choice=entry;}
    }
    if(side!==choice.s||distance!==choice.d)tune(choice.s,choice.d);
  };
  chart.onlostpointercapture=()=>{drag=null;};

  // One canvas and one animation loop serve the briefing, the player and
  // the historical tour. CSS reserves space for controls in both orientations.
  const tau=2*Math.PI;
  function ring(ctx,x,y,r,color,width=1){
    ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.lineWidth=width;ctx.strokeStyle=color;ctx.stroke();
  }
  function glow(ctx,x,y,r,color){
    const halo=ctx.createRadialGradient(x,y,0,x,y,r);
    halo.addColorStop(0,color);halo.addColorStop(1,'transparent');
    ctx.fillStyle=halo;ctx.fillRect(x-r,y-r,2*r,2*r);
  }
  function text(ctx,x,y,label,color){
    ctx.save();ctx.font='bold 13px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.strokeStyle='#030c21';ctx.lineWidth=4;ctx.strokeText(label,x,y);
    ctx.fillStyle=color;ctx.fillText(label,x,y);ctx.restore();
  }
  function orrery(ctx,x,y,r,locate=0){
    // A compressed view of the real Atlas orbital longitudes.
    ctx.save();ctx.translate(x,y);
    const day=7800+(locate?0:demoTime*.009);
    glow(ctx,0,0,r*.9,'#1874a98c');
    for(let i=1;i<=8;i++){
      const distance=r*(.14+i*.105);
      const [a,b]=orbitAt(i,day).point;
      const angle=Math.atan2(b,a);
      ctx.beginPath();ctx.ellipse(0,0,distance,distance*.43,0,0,tau);
      ctx.strokeStyle=i===(locate||5)?'#ffeea6':'#77efffa1';
      ctx.lineWidth=i===(locate||5)?1.8:1;ctx.stroke();
      const px=distance*Math.cos(angle),py=-distance*.43*Math.sin(angle);
      const radius=r*[0,.015,.024,.027,.021,.085,.055,.038,.036][i];
      if(i===locate)ring(ctx,px,py,radius+4,'#ffd683',1.7);
      planet(ctx,['','Mercury','Venus','Earth','Mars','Jupiter','Saturn','Uranus','Neptune'][i],px,py,radius,.35,.1);
    }
    planet(ctx,'Sun',0,0,r*.089,.25,.1);
    ctx.restore();
  }
  function courseLine(ctx,at,point,t,planned){
    ctx.beginPath();
    for(let i=0;i<=88;i++)ctx.lineTo(...point(at(t*i/88)));
    ctx.setLineDash(planned?[3,7]:[]);ctx.lineCap='round';
    ctx.strokeStyle=planned?'#adfaff':'#56fff1';ctx.lineWidth=planned?2.6:3.5;
    ctx.shadowBlur=planned?4:12;ctx.shadowColor='#1cf8ff';ctx.stroke();
    ctx.setLineDash([]);ctx.shadowBlur=0;
  }
  function drift(ctx,px,y,r){
    ctx.fillStyle=ctx.strokeStyle='#ffcf83';ctx.lineWidth=2.5;
    ctx.beginPath();ctx.moveTo(px+r+4,y);ctx.lineTo(px+r*2.25,y);ctx.stroke();
    ctx.beginPath();ctx.moveTo(px+r*2.25+5,y);ctx.lineTo(px+r*2.25-5,y-5);
    ctx.lineTo(px+r*2.25-5,y+5);ctx.fill();
  }
  function drawBriefing(ctx,w,h){
    ctx.clearRect(0,0,w,h);
    const box=theatre.getBoundingClientRect();
    const x=w*.55,y=box.top+box.height*.47;
    const r=Math.min(w*.325,box.height*.56);
    const float=reduced.matches?0:Math.sin(demoTime/650)*r*.022;
    if(!slide){
      orrery(ctx,x,y+r*.18,r);
      glow(ctx,x,y-r*.25,r*.4,'#47eaffaa');
      drawPilot(ctx,x,y-r*.25+float,r*.31,-.28,0);
    }else{
      const u=r/16,s=slide===1?-1:1;
      const at=t=>gravityFlyby(s,t,{e:2.95});
      const t=reduced.matches ? .53:Math.min(1,(demoTime%6200)/5100);
      const point=p=>[x+p.x*u,y-p.y*u];
      const model=at(t),px=x+model.planetX*u;
      ctx.fillStyle='#041334bf';ctx.beginPath();ctx.roundRect(x-13*u,y-12*u,28*u,25*u,22);ctx.fill();
      ctx.strokeStyle='#75edff99';ctx.lineWidth=1.4;ctx.stroke();
      courseLine(ctx,at,point,1,true);
      courseLine(ctx,at,point,t,false);
      planet(ctx,'Jupiter',px,y,u*.95,.35,.1);
      drift(ctx,px,y,u);
      const [sx,sy]=point(model);
      drawPilot(ctx,sx,sy,Math.max(8,u*1.08),-Math.atan2(model.vy,model.vx),null);
      if(r>110&&(mode!=='quiz'||answered))text(ctx,x,y+11*u,slide===1?'Behind  ·  Speed up':'Ahead  ·  Slow down','#ffdf94');
    }
  }
  function drawGame(ctx){
    const rect=chart.getBoundingClientRect(),w=rect.width,h=rect.height;
    if(w<1||h<1)return;
    ctx.save();ctx.translate(rect.left,rect.top);
    ctx.beginPath();ctx.rect(0,0,w,h);ctx.clip();
    const unit=Math.max(1,Math.min((w-40)/23.5,(h-Math.min(59,h*.18))/19.5));
    if(w>=450&&h>=345){
      const scale=Math.min(92,w*.13,h*.19);
      orrery(ctx,scale+15,scale*.62,scale,world.orbit);
      text(ctx,scale+15,scale*1.14+6,'Orbit '+world.orbit+'  ·  '+world.name,'#beddfc');
    }
    const cx=w/2,cy=h/2+unit*.27;
    const point=p=>[cx+unit*p.x,cy-unit*p.y];
    const model=course.at(progress);
    const [x,y]=point(model),[tx,ty]=point(course.target);
    const px=state==='plan'?cx:cx+model.planetX*unit;
    const radius=unit*(index===1 ? .64:1.04);
    // A local, Sun-relative view. The planet moves along the amber line.
    const hue=['#e6914e59','#eac88f54','#378bff94'][index];
    glow(ctx,px,cy,unit*6,hue);
    ctx.strokeStyle='#ffc2767a';ctx.setLineDash([9,7]);ctx.lineWidth=1.5;
    ctx.beginPath();ctx.moveTo(0,cy);ctx.lineTo(w,cy);ctx.stroke();ctx.setLineDash([]);
    [3,6,9].forEach(n=>ring(ctx,px,cy,n*unit,'#96e7ff1c'));
    if(state!=='plan')ring(ctx,cx,cy,radius,'#ffc67585',1.4);
    planet(ctx,world.name,px,cy,radius,.35,.1);
    drift(ctx,px,cy,radius);
    if(h>220)text(ctx,px,cy+radius+17,world.name,'#ffe0a0');
    courseLine(ctx,course.at,point,1,true);
    if(progress>0)courseLine(ctx,course.at,point,progress,false);
    const gate=Math.max(6,unit*world.radius);
    const color=state==='result'&&course.success?'#76ffba':'#ffce57';
    ctx.shadowColor=color;ctx.shadowBlur=10;
    ring(ctx,tx,ty,gate,color,3.4);
    ctx.shadowBlur=0;
    ctx.setLineDash([3,5]);ring(ctx,tx,ty,gate+5,color,1.4);ctx.setLineDash([]);
    const [ex,ey]=point(course.end);
    ctx.beginPath();ctx.arc(ex,ey,4,0,tau);ctx.fillStyle='#a9fffa';ctx.fill();
    if(w>350&&h>270)text(ctx,tx-gate-40,ty-3,'GATE',color);
    const base=Math.max(10,Math.min(39,unit*1.35));
    const clearance=Math.hypot(x-px,y-cy)-radius*(index===1?1.9:1);
    const r=Math.min(base,Math.max(7,clearance));
    if(state==='plan'){
      handle={x:rect.left+x,y:rect.top+y,r,starts:[]};
      for(const s of [-1,1])for(let d=1;d<=9;d++){
        const [sx,sy]=point(pilotCourse(world,s,d).at(0));
        handle.starts.push({s,d,x:sx+rect.left});
        ctx.fillStyle='#a4e9ff8a';ctx.beginPath();ctx.arc(sx,sy,Math.min(2.4,unit*.1),0,tau);ctx.fill();
      }
    }
    // The canopy stays upright in drawPilot as the fuselage follows velocity.
    drawPilot(ctx,x,y,r,-Math.atan2(model.vy,model.vx),null);
    if(state==='result'&&course.success){
      for(let i=0;i<12;i++){
        const a=tau*i/12;
        const d=Math.max(gate,r)+7;
        ctx.fillStyle=i%2?'#ffc75e':'#b0fff8';ctx.beginPath();
        ctx.arc(x+Math.cos(a)*d,y+Math.sin(a)*d,i%2?2:3,0,tau);ctx.fill();
      }
    }
    ctx.restore();
  }
  function paint(ctx,w,h,now){
    const dt=Math.max(0,Math.min(100,now-previous));previous=now;
    if(!intro.hidden){
      if(!reduced.matches){demoTime+=dt;refreshSpace();}
      drawBriefing(ctx,w,h);
    }else{
      if(state==='flying'){
        progress+=dt/5200;
        if(progress>=1||reduced.matches)finish();else refreshSpace();
      }
      drawGame(ctx);
    }
  }
  changeMode('intro');
  return {paint,get active(){return mode!=='atlas';}};
}
