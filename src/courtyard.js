// Project the painted courtyard onto a ground plane and architectural volumes.
// Coordinates use the source painting's width and height as independent units.
function mountAcademyCourt(home) {
  const court = document.createElement('section');
  court.className = 'academy-court';
  court.setAttribute('aria-label', 'Panther Academy courtyard');
  court.innerHTML = '<div class="court-bar"><h1>Panther Academy</h1><button class="court-wing" type="button">Field workshops →</button></div><div class="court-view" tabindex="0" aria-label="Courtyard paths. Tap a building to enter, or use the arrow keys to walk."><canvas aria-hidden="true"></canvas><div class="court-actor" aria-hidden="true"></div><div class="court-doors"></div></div>';
  const view = court.querySelector('.court-view');
  const actor = court.querySelector('.court-actor');
  const doors = court.querySelector('.court-doors');
  const wing = court.querySelector('.court-wing');
  const title = court.querySelector('h1');
  const rooms = [
    ['Quick Recall',20,40,'#mode-quick'], ['Rescue Rigby',50,39,'#mode-adventure'],
    ['The Librarian',84,41,'#lib-launch'], ['Written Practice',21,70,'#mode-written'],
    ['Science Lab',82,71,'#open-science-lab']
  ];
  const workshops = [
    ['Math Workshop',28,35,'math'], ['Explorer Routes',72,35,'routes'],
    ['Plant Anatomy',28,77,'plant'], ['Cell Explorer',73,77,'cell']
  ];
  let field = false;
  let x = 50, y = 72;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const paint = COURTYARD_PAINT;
  view.style.backgroundImage = 'url("' + paint + '")';
  const mainCanvas=view.querySelector('canvas');
  const fieldCanvas=document.createElement('canvas');
  fieldCanvas.setAttribute('aria-hidden','true');
  fieldCanvas.hidden=true;
  view.prepend(fieldCanvas);
  const camera = courtyardCamera(mainCanvas, paint);
  let fieldCamera;
  function centre() {return [50,field?51:66];}
  function nearestPath(nx,ny) {
    const [cx,cy]=centre();
    const paths=(field?workshops:rooms).map(room=>[room[1],room[2]+4]);
    paths.push([50,92]);
    let best=[cx,cy], distance=Infinity;
    for(const [ex,ey] of paths){
      const vx=ex-cx,vy=ey-cy;
      const t=Math.max(0,Math.min(1,((nx-cx)*vx+(ny-cy)*vy)/(vx*vx+vy*vy)));
      const px=cx+vx*t,py=cy+vy*t;
      const gap=Math.hypot(nx-px,ny-py);
      if(gap<distance){distance=gap;best=[px,py];}
    }
    return best;
  }
  const move = (nx,ny) => {
    x=Math.max(8,Math.min(92,nx));
    y=Math.max(38,Math.min(92,ny));
    actor.style.left=x+'%';
    actor.style.top=y+'%';
    actor.style.setProperty('--size', String(.69+y/190));
    (field?fieldCamera:camera)?.((x-50)/50, (y-66)/50, reduced.matches);
  };
  function refreshHero() {
    actor.innerHTML='<svg viewBox="-35 0 390 425" focusable="false">'+renderGameHero(avatarLook,{idPrefix:'court-hero',pose:'idle'})+'</svg>';
  }
  function showDoors() {
    doors.replaceChildren();
    title.textContent=field?'Field workshops':'Panther Academy';
    wing.textContent=field?'← Courtyard':'Field workshops →';
    for(const [label,dx,dy,target] of field?workshops:rooms) {
      const door=document.createElement('button');
      door.type='button';
      door.className='court-door';
      door.textContent=label;
      door.style.left=dx+'%';
      door.style.top=dy+'%';
      door.addEventListener('click',()=>{
        move(dx,dy+4);
        let selector=field?'#home-view [data-workshop="'+target+'"]':target;
        if(target==='#mode-adventure') {
          selector=document.getElementById('quest-home-continue').hidden?'#quest-home-new':'#quest-home-continue';
        }
        document.querySelector(selector)?.click();
      });
      doors.append(door);
    }
  }
  wing.onclick=()=>{
    field=!field;
    mainCanvas.hidden=field;fieldCanvas.hidden=!field;
    view.style.backgroundImage='url("'+(field?WORKSHOP_COURT_PAINT:paint)+'")';
    if(field&&!fieldCamera)fieldCamera=courtyardCamera(fieldCanvas,WORKSHOP_COURT_PAINT,true);
    showDoors();move(...centre());
  };
  view.addEventListener('click',event=>{
    if(event.target.closest('button')) return;
    const bounds=view.getBoundingClientRect();
    move(...nearestPath((event.clientX-bounds.left)*100/bounds.width,(event.clientY-bounds.top)*100/bounds.height));
    view.focus({preventScroll:true});
  });
  view.addEventListener('keydown',event=>{
    if(event.target!==view) return;
    const step={ArrowLeft:[-4,0],ArrowRight:[4,0],ArrowUp:[0,-4],ArrowDown:[0,4]}[event.key];
    if(step) {event.preventDefault();move(x+step[0],y+step[1]);}
  });
  home.prepend(court);
  refreshHero();
  new MutationObserver(refreshHero).observe(document.getElementById('avatar-preview'),{childList:true});
  showDoors();
  move(x,y);
}

// A fixed projection lets each roof and wall reuse the corresponding painted texture.
// The renderer sleeps between camera movements. The underlying image also supplies
// the full courtyard on devices without a usable graphics context.
function courtyardCamera(canvas, painting, field=false) {
  const gl=canvas.getContext('webgl',{alpha:true,antialias:true});
  if(!gl) return;
  const vertices=[];
  function triangle(a,b,c) {vertices.push(...a,...b,...c);}
  function quad(a,b,c,d) {triangle(a,b,c);triangle(c,d,a);}
  // World axes: east, elevation, south. yScreen = south - elevation.
  quad([0,0,0],[1,0,0],[1,0,1],[0,0,1]);
  function pavilion(cx,base,w,depth,h,roof) {
    const left=cx-w/2,right=cx+w/2,back=base-depth;
    const a=[left,0,base],b=[right,0,base],c=[right,h,base],d=[left,h,base];
    const e=[left,h,back],f=[right,h,back];
    quad(a,b,c,d);
    quad(e,d,a,[left,0,back]);quad(c,f,[right,0,back],b);
    const ridgeL=[left+w*.21,h+roof,back+depth*.52],ridgeR=[right-w*.21,h+roof,back+depth*.52];
    quad(d,c,ridgeR,ridgeL);quad(f,e,ridgeL,ridgeR);
    triangle(e,d,ridgeL);triangle(c,f,ridgeR);
  }
  if(field){
    pavilion(.20,.35,.22,.05,.16,.08);
    pavilion(.81,.35,.23,.04,.19,.10);
    pavilion(.19,.77,.22,.06,.16,.08);
    pavilion(.82,.78,.24,.06,.16,.08);
  }else{
  pavilion(.195,.395,.201,.042,.127,.046);
  pavilion(.502,.385,.132,.026,.124,.047);
  pavilion(.847,.40,.072,.019,.249,.046);
  pavilion(.203,.712,.202,.050,.155,.064);
  pavilion(.83,.709,.170,.045,.146,.080);
  }
  const program=gl.createProgram();
  for(const [type,source] of [[gl.VERTEX_SHADER,'attribute vec3 p;uniform vec2 cam;varying vec2 uv;void main(){uv=vec2(p.x,p.z-p.y);float relief=p.y*.9+p.z*.22;vec2 shift=cam*relief;gl_Position=vec4((uv.x-.5)*2.+shift.x,(.5-uv.y)*2.+shift.y,.94-p.z*.8-p.y*.2,1.);}'],[gl.FRAGMENT_SHADER,'precision mediump float;uniform sampler2D tex;varying vec2 uv;void main(){gl_FragColor=texture2D(tex,uv);}']]) {
    const shader=gl.createShader(type);gl.shaderSource(shader,source);gl.compileShader(shader);gl.attachShader(program,shader);gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))return;
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(vertices),gl.STATIC_DRAW);
  const pos=gl.getAttribLocation(program,'p');
  gl.enableVertexAttribArray(pos);gl.vertexAttribPointer(pos,3,gl.FLOAT,false,0,0);
  const camera=gl.getUniformLocation(program,'cam');
  gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
  for(const axis of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D,axis,gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
  gl.enable(gl.DEPTH_TEST);
  let ready=false,dx=0,dy=0;
  function draw(){
    if(!ready||!canvas.clientWidth)return;
    const scale=Math.min(window.devicePixelRatio||1,1.5);
    const w=Math.round(canvas.clientWidth*scale),h=Math.round(canvas.clientHeight*scale);
    if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}
    gl.viewport(0,0,w,h);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    gl.uniform2f(camera,dx,dy);gl.drawArrays(gl.TRIANGLES,0,vertices.length/3);
  }
  const image=new Image();
  image.onload=()=>{
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,image);
    ready=true;draw();
  };
  image.src=painting;
  if(typeof ResizeObserver==='function')new ResizeObserver(draw).observe(canvas);
  canvas.addEventListener('webglcontextlost',()=>{canvas.hidden=true;});
  return (x,y,reduced)=>{dx=reduced?0:x*.038;dy=reduced?0:y*.025;draw();};
}
