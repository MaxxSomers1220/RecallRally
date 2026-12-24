// A shared, walkable exterior. Positions use x east, y up and z south.
function academyVillageScene(T){
  const scene=new T.Scene(),groves=questGroves(T);
  scene.background=new T.Color(0xffdcb8);
  scene.fog=new T.Fog(0xffe2d4,51,78);
  const sun=new T.DirectionalLight(0xffe2ab,2.15);
  sun.position.set(-18,30,14);sun.castShadow=true;
  Object.assign(sun.shadow.camera,{left:-23,right:23,top:23,bottom:-23,near:1,far:80});
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.mapSize.set(1536,1536);sun.shadow.normalBias=.025;sun.shadow.bias=-.0002;
  scene.add(sun,new T.HemisphereLight(0xfff8ff,0xbdacfb,1.98));

  // Bake the static village into a single vertex-coloured mesh.
  const positions=[],colors=[],normals=[],indices=[];
  const v=new T.Vector3(),tint=new T.Color(),matrix=new T.Matrix4(),normal=new T.Matrix3();
  const box=new T.BoxGeometry(),round=new T.CylinderGeometry(1,1,1,16);
  const point=new T.ConeGeometry(1,1,12),gem=new T.OctahedronGeometry(1);
  function add(g,x,y,z,w,h,d,c,angle=0){
    matrix.makeRotationZ(angle).scale(v.set(w,h,d)).setPosition(x,y,z);
    normal.getNormalMatrix(matrix);
    const a=g.attributes,start=positions.length/3;
    if(c!=null)tint.set(c);
    for(let i=0;i<a.position.count;i++){
      v.fromBufferAttribute(a.position,i).applyMatrix4(matrix);positions.push(v.x,v.y,v.z);
      v.fromBufferAttribute(a.normal,i).applyNormalMatrix(normal);normals.push(v.x,v.y,v.z);
      if(a.color)tint.fromBufferAttribute(a.color,i);
      colors.push(tint.r,tint.g,tint.b);
    }
    for(let i=0;i<(g.index?.count??a.position.count);i++)indices.push(start+(g.index?g.index.getX(i):i));
  }
  let seed=721;
  function random(){seed=Math.imul(seed,16807)>>>0;return seed/4294967296;}
  function plant(kind,x,z,size){
    const mesh=kind==='flowers'?groves.bloom(seed):groves.tree(kind,seed);
    add(mesh.children[0].geometry,x,0,z,size,size,size);
    random();
  }
  const gold=0xffbd41,oak=0x753942,cream=0xffdfac,light=0xffec85,navy=0x303465;
  add(box,0,-.55,-20,110,1,54,0x8bc967);
  add(box,0,-1,32,110,1,50,0x40c5d6);
  for(let i=0;i<200;i++)add(box,random()*54-27,-.49,7+random()*28,random()*1.6,.015,.075,0x96f4ed);
  for(let x=-26;x<=26;x+=.78)add(gem,x,-.15,7,.65,.28+random()*.35,.54,0x8a8799);
  for(let i=0;i<96;i++){
    const x=random()*64-32,z=-11-random()*24;
    add(point,x,0,z,4,5+random()*17,5,0x6a85a0);
  }
  for(let i=0;i<105;i++){
    const x=random()*48-24,z=random()*25-19;
    if(z<-9||Math.abs(x)>14)plant(i%6?'pine':'cherry',x,z,.7+random()*.74);
  }
  for(const side of [-1,1]){
    for(let i=0;i<6;i++)plant(i%2?'oak':'cherry',side*(5.2+random()*1.2),-8+i*1.18,.65+random()*.38);
    plant('cherry',side*13.8,-1,1.25);
    for(let i=0;i<45;i++)plant('flowers',side*(2+random()*12),4.3+random()*1.9,.6+random()*.65);
    for(let i=0;i<25;i++)plant('flowers',side*(2+random()*5),-1-random()*3.6,.76);
  }
  // Cedar pier, a striped sailing dinghy and clusters of water lilies.
  for(let i=0;i<13;i++)add(box,0,.02,6.31+i*.39,3,.18,.375,i%2?0xad653e:0xbd7951);
  for(const side of [-1,1]){
    for(const z of [6.65,8.6,10.7]){
      add(round,side*1.43,0,z,.14,1.42,.14,oak);
      add(round,side*1.43,.69,z,.16,.13,.16,gold);
    }
    for(let i=0;i<40;i++){
      const x=side*(5.5+random()*11),z=7.6+random()*2.9;
      const radius=.16+random()*.25;
      add(round,x,-.46,z,radius,.05,radius,i%2?0x288675:0x63ad56);
      if(i%4===0)add(gem,x,-.36,z,.15,.2,.15,0xff92c5);
    }
  }
  add(round,-3.56,-.33,10.3,2.18,.55,.91,navy);
  add(round,-3.56,-.03,10.3,2.23,.12,.94,gold);
  add(round,-3.56,.04,10.3,2,.07,.74,oak);
  add(round,-3.56,1.4,10.3,.065,3.48,.065,oak);
  for(let i=0;i<14;i++){
    const w=1.61-i*.11;
    add(box,-3.65-w/2,.54+i*.17,10.3,w,.18,.08,i%6<3?0xd7466b:cream);
    add(box,-3.46+w*.36,.54+i*.17,10.3,w*.72,.18,.08,cream);
  }
  add(box,-3.21,3.1,10.3,.67,.34,.08,0xcf3052);
  // Stone promenade and brass compass rose.
  for(let i=-18;i<=18;i++)for(let j=-1;j<=1;j++){
    const color=[0xeac097,0xf2d7ac,0xf5cea3][Math.floor(random()*3)];
    add(box,i*.61,0,1.35+j*.78,.598,.08,.77,color);
    if(i>=-9&&i<6)add(box,j*.78,.005,i*.61,.77,.09,.598,color);
  }
  for(const [radius,color,y] of [[2.8,oak,.06],[2.72,gold,.08],[2.54,navy,.1],[2.27,cream,.12]])
    add(round,0,y,1.35,radius,.04,radius,color);
  for(let i=0;i<12;i++){
    const a=i*Math.PI/6;
    add(gem,1.79*Math.cos(a),.15,1.35+1.79*Math.sin(a),.28,.03,.28,i%3?gold:navy);
  }
  function tower(x,z,h,r,color){
    add(round,x,h/2,z,r,h,r,cream);
    for(const y of [.24,h-.32,h])add(round,x,y,z,r*1.08,.17,r*1.08,oak);
    add(round,x,h+.08,z,1.3*r,.15,1.3*r,gold);
    add(point,x,h+1.35*r+.14,z,1.32*r,2.7*r,1.32*r,color);
    add(gem,x,h+2.78*r,z,.21,.45,.21,gold);
    for(let y=1.4;y<h-.3;y+=1.7){
      add(box,x,y,z+r,.45,.99,.08,navy);
      add(box,x,y,z+r+.04,.26,.79,.06,light);
    }
  }
  function hall(x,z,h,color){
    add(box,x,h/2,z,5.6,h,3.9,cream);
    for(const dx of [-2.66,-1.04,1.04,2.66])add(box,x+dx,h/2,z+2,.18,h,.2,oak);
    for(const y of [.27,h-.08])add(box,x,y,z+2,5.66,.2,.24,oak);
    for(let i=0;i<9;i++)add(box,x,h+i*.21,z,6.45-i*.66,.29,4.65-i*.055,i===0?gold:color);
    for(const sign of [-1,1]){
      add(box,x+sign*1.5,h+.9,z+2.32,3.58,.15,.22,gold,-sign*.54);
      const wx=x+sign*1.85;
      add(box,wx,1.55,z+2,1.18,1.6,.18,navy);
      for(const dx of [-.25,.25])for(const y of [1.23,1.88])add(box,wx+dx,y,z+2.11,.41,.55,.08,light);
      add(box,wx,.75,z+2.18,1.32,.19,.4,oak);
    }
    add(box,x,1.2,z+2,1.85,2.45,.25,oak);
    add(box,x,1.14,z+2.15,1.53,2.28,.14,color);
    add(box,x,1.09,z+2.24,.07,2.19,.06,gold);
    add(gem,x,1.24,z+2.29,.2,.29,.12,gold);
    add(box,x,.1,z+2.42,2.2,.22,.74,0xffe8c9);
    add(box,x,h+.74,z+2.25,.86,.86,.14,gold,Math.PI/4);
    add(box,x,h+.74,z+2.36,.59,.59,.14,navy,Math.PI/4);
  }
  hall(0,-7.2,4,navy);
  tower(0,-8.7,6.15,1.2,0x583497);
  for(const s of [-1,1])tower(s*3,-6.9,4.85,.94,0x4057a6);
  hall(-10,-2.4,3.6,0xa43375);
  tower(-12.57,-3.35,4.4,.86,0x8d367d);
  for(let i=0;i<13;i++)add(box,-12.58+i*.43,2.94,.03,.43,.42,1.32,i%2?0xfff4be:0xeb536e);
  hall(10,-2.4,3.3,0x19756f);
  add(box,11.7,4.35,-3,.68,2.4,.73,oak);
  add(box,11.7,5.54,-3,.87,.28,.88,cream);
  for(const side of [-1,1]){
    for(const [x,z] of [[7,-.22],[12.7,1.4],[2,-3.6],[4.2,3.1]]){
      add(round,x*side,1,z,.095,2,.095,navy);
      add(box,x*side,2,z,.39,.63,.39,light);
      add(point,x*side,2.49,z,.45,.4,.45,navy);
      add(gem,x*side,2.71,z,.1,.19,.1,gold);
    }
    for(let i=0;i<12;i++)add(box,side*(2+i),.46,6.4,.16,1,.16,oak);
    add(box,side*7.5,.86,6.4,11.3,.14,.16,oak);
  }
  const geometry=new T.BufferGeometry();
  for(const [name,data] of Object.entries({position:positions,normal:normals,color:colors}))
    geometry.setAttribute(name,new T.Float32BufferAttribute(data,3));
  geometry.setIndex(indices);
  const mesh=new T.Mesh(geometry,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));
  mesh.castShadow=mesh.receiveShadow=true;scene.add(mesh);
  return {scene,dispose(){geometry.dispose();mesh.material.dispose();sun.shadow.dispose();}};
}

function openAcademyVillage(opener,returnToCampus){
  const T=QuestThree,dialog=document.createElement('dialog');
  dialog.className='rr-village';
  dialog.setAttribute('aria-label','Academy village');
  const doors=[
    {title:'Starlight Market',x:-10,z:1.35},
    {title:'Panther Academy',x:0,z:-3.8},
    {title:'My House',x:10,z:1.35},
    {title:'Field Workshops',x:0,z:7},
    {title:'Go fishing',x:.85,z:6.8}
  ];
  dialog.innerHTML='<canvas tabindex="0" aria-label="Tap a path to walk, or use arrow keys and Enter"></canvas>'+
    '<div class="village-hero" aria-hidden="true"></div>'+
    doors.map((d,i)=>'<button class="village-door" data-door="'+i+'">'+d.title+'</button>').join('')+
    '<div class="village-bar"><button data-leave>‹ Courtyard</button><button data-zoom>Closer</button></div>'+
    '<output aria-live="polite">Tap a path to walk or a sign to enter</output>';
  const find=s=>dialog.querySelector(s),canvas=find('canvas'),hero=find('.village-hero'),hint=find('output');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const camera=new T.OrthographicCamera(-1,1,1,-1,.1,100);
  let renderer,world,frame=0,previous=0,inside=false,closeUp=false;
  let x=0,z=2.45,cx=0,scale,width,height,goal=null;
  const held=new Set(),clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  let sin,cos,margin;
  function refresh(){
    const wear=RallyWallet.init().wear;
    hero.innerHTML='<svg viewBox="-35 0 390 425">'+renderGameHero(avatarLook,{pose:'idle',idPrefix:'village-player',wear})+'</svg>'+AcademyStore.pet();
  }
  function draw(){
    const span=width/scale;
    const follow=Math.max(0,15.8-span/2);
    cx=clamp(x,-follow,follow);
    canvas.style.transform='translateX('+(-margin-cx*scale)+'px)';
    const px=u=>width/2+(u-cx)*scale,py=v=>height/2+(2*cos+v*sin)*scale;
    hero.style.cssText='left:'+px(x)+'px;top:'+py(z)+'px;width:'+scale*2.65+'px';
    doors.forEach((d,i)=>{
      const btn=find('[data-door="'+i+'"]'),half=btn.offsetWidth/2+6;
      btn.style.left=clamp(px(i===3?-4.8:i===4?4.8:d.x),half,width-half)+'px';
      const top=i>=3?Math.min(height-83,py(8.9)):Math.max(84,py(d.z)-scale*(i===1?5.6:4.9));
      btn.style.top=top+'px';
      btn.classList.toggle('near',Math.hypot(d.x-x,d.z-z)<1.1);
    });
  }
  function resize(){
    if(!dialog.open||!renderer||inside)return;
    width=dialog.clientWidth;height=dialog.clientHeight;
    scale=Math.min(width/(closeUp?16:Math.min(32,Math.max(20,32*width/height))),height/(closeUp?13:18));
    // In an orthographic view a lateral pan is exactly a translation.
    // Render the extra scenery once and pan the canvas on the compositor.
    const pitch=closeUp ? .46 : .59;
    sin=Math.sin(pitch);cos=Math.cos(pitch);
    margin=Math.ceil(Math.max(0,15.8*scale-width/2));
    const full=width+margin*2;
    renderer.setPixelRatio(Math.min(devicePixelRatio,1.5,3584/full));
    renderer.setSize(full,height,false);
    canvas.style.width=full+'px';
    const w=full/scale/2,h=height/scale/2;
    camera.position.set(0,2+45*sin,45*cos);
    camera.lookAt(0,2,0);
    Object.assign(camera,{left:-w,right:w,top:h,bottom:-h});
    camera.updateProjectionMatrix();renderer.render(world.scene,camera);draw();
  }
  function stop(){
    cancelAnimationFrame(frame);frame=previous=0;goal=null;held.clear();
    hero.classList.remove('stepping');
  }
  function enter(index){
    stop();
    if(index===1||index===3){dialog.close();returnToCampus(index===3);return;}
    inside=true;
    const button=find('[data-door="'+index+'"]');
    function resume(){
      if(!dialog.open)return;
      inside=false;if(!renderer)return;refresh();resize();hint.textContent='Welcome back to the village';
    }
    if(index===4)Lakeside.fish(button,resume);
    else if(index===0)StarlightMarket.open(button,resume);
    else AcademyStore.open(true,button,null,resume);
  }
  function walk(now){
    frame=0;
    if(!dialog.open||inside)return;
    const step=previous?Math.min(.08,(now-previous)/1000)*7:0;
    previous=now;
    let dx=0,dz=0;
    for(const key of held){dx+=keys[key][0];dz+=keys[key][1];}
    if(goal){
      // Cross the main promenade before turning into either narrow lane.
      const leaving=(z<.85||z>3.95)&&Math.abs(goal.x)>1.25;
      const turning=(goal.z<.85||goal.z>3.95)&&Math.abs(x)>1.25;
      dx=(leaving?0:goal.x)-x;
      dz=(leaving||turning?1.35:goal.z)-z;
    }
    const dist=Math.hypot(dx,dz);
    if(goal&&(Math.hypot(goal.x-x,goal.z-z)<=step||reduced.matches)){
      const {index}=goal;x=goal.x;z=goal.z;stop();draw();
      if(index!=null)enter(index);else hint.textContent='Choose a sign to visit';
      return;
    }
    if(!dist){stop();return;}
    if(dx)hero.classList.toggle('west',dx<0);
    const reach=z<.85||z>3.95?1.25:12;
    x=clamp(x+step*dx/dist,-reach,reach);
    const lane=Math.abs(x)<=1.25;
    z=clamp(z+step*dz/dist,lane?-4:.85,lane?7:3.95);
    hero.classList.add('stepping');draw();frame=requestAnimationFrame(walk);
  }
  function visit(index){
    if(goal?.index===index){x=goal.x;z=goal.z;draw();enter(index);return;}
    stop();
    goal={...doors[index],index};
    hint.textContent='Walking to '+goal.title;
    frame=requestAnimationFrame(walk);
  }
  doors.forEach((d,i)=>find('[data-door="'+i+'"]').onclick=()=>visit(i));
  canvas.onclick=e=>{
    stop();
    const u=clamp(cx+(e.clientX-width/2)/scale,-12,12);
    const v=((e.clientY-height/2)/scale-2*cos)/sin;
    if(v>=6.4){visit(u>=-5.8&&u< -1.5?3:4);return;}
    const door=doors.findIndex((d,i)=>i<3&&Math.abs(d.x-u)<3.1&&v<d.z);
    if(door>=0){visit(door);return;}
    goal={x:u,z:clamp(v,Math.abs(u)<=1.25?-4:.85,3.95)};
    frame=requestAnimationFrame(walk);
  };
  const keys={arrowleft:[-1,0],arrowright:[1,0],arrowdown:[0,1],arrowup:[0,-1],w:[0,-1],a:[-1,0],s:[0,1],d:[1,0]};
  dialog.onkeydown=e=>{
    e.stopPropagation();
    const key=e.key.toLowerCase();
    if(!renderer)return;
    if(keys[key]&&!e.ctrlKey&&!e.metaKey&&!e.altKey){
      e.preventDefault();goal=null;held.add(key);canvas.focus();
      if(!frame)frame=requestAnimationFrame(walk);
    }else if(e.key==='Enter'&&e.target===canvas&&!e.repeat){
      const i=z>5.5&&x>.25?4:doors.findIndex(d=>Math.hypot(d.x-x,d.z-z)<1.5);
      if(i>=0)enter(i);else hint.textContent='Move closer to a door or tap its sign';
    }
  };
  dialog.onkeyup=e=>held.delete(e.key.toLowerCase());
  dialog.oncancel=e=>{if(frame){e.preventDefault();stop();hint.textContent='Choose another path';}};
  find('[data-leave]').onclick=()=>dialog.close();
  find('[data-zoom]').onclick=e=>{closeUp=!closeUp;e.target.textContent=closeUp?'Overview':'Closer';resize();};
  const observer=new ResizeObserver(resize);
  function release(){
    stop();observer.disconnect();window.removeEventListener('blur',stop);
    world?.dispose();renderer?.dispose();renderer=null;world=null;
  }
  function fallback(){
    release();
    dialog.classList.add('flat');
    hint.textContent='3D is unavailable here. Choose a destination.';
    doors.forEach((d,i)=>find('[data-door="'+i+'"]').onclick=()=>enter(i));
  }
  dialog.onclose=()=>{release();dialog.remove();opener.focus({preventScroll:true});};
  document.body.append(dialog);dialog.showModal();
  const context=canvas.getContext('webgl2',{antialias:true,alpha:false});
  if(!context){fallback();return;}
  renderer=new T.WebGLRenderer({canvas,context,antialias:true});
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;
  world=academyVillageScene(T);refresh();resize();observer.observe(dialog);
  canvas.addEventListener('webglcontextlost',fallback,{once:true});
  window.addEventListener('blur',stop);
}
