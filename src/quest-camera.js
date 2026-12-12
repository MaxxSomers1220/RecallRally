// One camera and one renderer survive the round trips between the map and
// guardian encounters. No frame loop runs while a duel or dialog is open.
function questCamera(T) {
  function terrainCanvas(){
    const canvas=document.createElement('canvas');
    canvas.className='land-terrain';
    canvas.setAttribute('aria-hidden','true');
    return canvas;
  }
  let canvas=terrainCanvas();
  const citadel=document.createElement('canvas');
  citadel.width=citadel.height=180;
  const sky=document.createElement('canvas');
  sky.className='land-atmosphere';
  sky.setAttribute('aria-hidden','true');
  const drawEffects=questAtmosphere(sky);
  const camera=new T.OrthographicCamera(-1,1,1,-1,1,400);
  const v=new T.Vector3();
  let renderer,software=false,overviewImage,buffer,viewContext;
  try {
    const context=canvas.getContext('webgl2',{alpha:true,antialias:true,failIfMajorPerformanceCaveat:true});
    if(!context)throw Error('WebGL2 unavailable');
    // Software GL drivers can take seconds per frame to draw the shadow map.
    // In that case draw the meshes directly, and cache the stationary view.
    const info=context.getExtension('WEBGL_debug_renderer_info');
    if(info&&/swiftshader|llvmpipe|software rasterizer/i.test(context.getParameter(info.UNMASKED_RENDERER_WEBGL))){
      context.getExtension('WEBGL_lose_context')?.loseContext();
      throw Error('Using the software renderer');
    }
    renderer=new T.WebGLRenderer({canvas,context,alpha:true,antialias:true});
    renderer.shadowMap.enabled=true;
    renderer.shadowMap.type=T.PCFSoftShadowMap;
    renderer.shadowMap.autoUpdate=false;
  }catch(error){
    software=true;
    canvas=terrainCanvas();
    viewContext=canvas.getContext('2d');
    buffer=document.createElement('canvas');
    renderer=questRaster(T,buffer);
  }
  const base={zoom:1,angle:0,x:0,z:0};
  let goal={...base},current={...base},width=0,height=0,unit=1;
  let geo,realm,dirty=true,shadows=true,lastDraw=-Infinity,lastStep=0;
  let pitch,fit,centerZ,opening=-1,earned=0,openedAt=0;
  canvas.addEventListener('webglcontextrestored',()=>{dirty=shadows=true;});
  function project(x,y,z){
    v.set(x,y,z).project(camera);
    return {x:(1+v.x)*width*.5,y:(1-v.y)*height*.5};
  }
  function at(point){return project(point.x,point.y,point.z)}
  // Save a tiny view of the real spires for the moonstone when a close-up
  // carries the distant castle beyond the top or sides of the screen.
  function rememberCitadel(){
    const s=geo.sites[9];
    const p=project(s.x,s.y+7.6,s.z);
    const r=unit*10,dx=canvas.width/width,dy=canvas.height/height;
    const ctx=citadel.getContext('2d');
    ctx.clearRect(0,0,180,180);
    ctx.drawImage(canvas,(p.x-r)*dx,(p.y-r)*dy,2*r*dx,2*r*dy,0,0,180,180);
  }
  // With an orthographic lens a pan or zoom at fixed yaw is an exact crop
  // of a wider view. Keep that view on the CPU path for smooth navigation.
  // Rotate the actual meshes for every change of yaw, and draw close-ups at
  // their final pixel density when the camera settles.
  function softwareView(moving,transforming) {
    const w=canvas.width,h=canvas.height;
    const center=project(0,0,centerZ);
    const span=1.46*current.zoom;
    const dx=center.x/width-span/2,dy=center.y/height-span/2;
    const covered=dx<=0&&dy<=0&&dx+span>=1&&dy+span>=1;
    if(transforming||dirty||overviewImage?.angle!==current.angle)overviewImage=null;
    const useOverview=!transforming&&covered&&(moving||current.zoom<1.12);
    if(useOverview&&!overviewImage&&current.angle===goal.angle){
      const wide=camera.clone();
      wide.position.x-=current.x;
      wide.position.z-=current.z;
      wide.zoom=1/span;
      wide.updateProjectionMatrix();
      const image=document.createElement('canvas');
      image.width=buffer.width=Math.round(w*1.34);
      image.height=buffer.height=Math.round(h*1.34);
      renderer.render(realm.scene,wide);
      image.getContext('2d').drawImage(buffer,0,0);
      overviewImage={image,angle:current.angle};
    }
    viewContext.clearRect(0,0,w,h);
    if(useOverview&&overviewImage){
      viewContext.drawImage(overviewImage.image,dx*w,dy*h,w*span,h*span);
    }else{
      if(buffer.width!==w||buffer.height!==h){buffer.width=w;buffer.height=h}
      renderer.render(realm.scene,camera);
      viewContext.drawImage(buffer,0,0);
    }
  }
  function resize(w,h) {
    if(!w||!h||width===w&&height===h)return;
    const portrait=w/h<.86;
    if(!geo||geo.portrait!==portrait){
      realm?.dispose();
      geo=questGeography(T,portrait);
      realm=questRealm(T,geo);
      realm.progress(earned);
      goal={...base};current={...base};
      shadows=true;
    }
    width=w;height=h;
    const narrow=w/h<1.37;
    pitch=portrait?.73:narrow?.69:.583;
    centerZ=portrait?-2:-10.5;
    fit=portrait?Math.max(53,115*w/h):Math.max(112,(narrow?82:72)*w/h);
    const dpr=Math.min(devicePixelRatio||1,software?1:1.8,Math.sqrt((software?850000:1950000)/(w*h)));
    const cols=Math.round(w*dpr),rows=Math.round(h*dpr);
    if(software){canvas.width=cols;canvas.height=rows}
    else renderer.setSize(cols,rows,false);
    dirty=true;
  }
  function mount(parent,progress,reveal,reduce){
    parent.prepend(canvas,sky);
    resize(parent.clientWidth||innerWidth,parent.clientHeight||innerHeight);
    earned=progress;
    opening=reveal&&!reduce?earned:-1;
    openedAt=performance.now();
    realm.progress(earned,opening,0);
    dirty=shadows=true;lastStep=0;
    if(reveal||earned===0)goal={...base};
  }
  function pan(dx,dy){
    const c=Math.cos(current.angle),s=Math.sin(current.angle);
    const fore=dy/Math.sin(pitch);
    const range=Math.min(1,.18+1.2*(goal.zoom-1));
    const xMax=(geo.portrait?21:46)*range,zMax=(geo.portrait?66:46)*range;
    goal.x=Math.min(xMax,Math.max(-xMax,goal.x-(dx*c+fore*s)/unit));
    goal.z=Math.min(zMax,Math.max(-zMax,goal.z-(fore*c-dx*s)/unit));
  }
  function zoom(scale,anchor) {
    const old=goal.zoom;
    goal.zoom=Math.max(1,Math.min(3.6,old*scale));
    const k=old/goal.zoom;
    if(goal.zoom===1)goal.x=goal.z=0;
    else if(anchor){
      goal.x=k*goal.x+(1-k)*anchor.x;
      goal.z=k*goal.z+(1-k)*(anchor.z-centerZ);
    }
  }
  function rotate(delta){goal.angle=Math.max(-.48,Math.min(.48,goal.angle+delta))}
  function update(now,hero,walking,reduce) {
    const seconds=reduce?0:now*.001;
    const dt=lastStep?Math.min(.32,(now-lastStep)/1000):.016;
    lastStep=now;
    const blend=reduce?1:1-Math.exp(-dt*9.5);
    if(walking&&goal.zoom>1.12){goal.x=hero.x;goal.z=hero.z-centerZ;}
    let moving=false,settled=false;
    for(const key of Object.keys(goal)) {
      const delta=goal[key]-current[key];
      if(!reduce&&Math.abs(delta)>(key==='angle' ? .001 : .002)) {
        current[key]+=delta*blend;
        moving=true;
      }else if(delta){
        current[key]=goal[key];
        settled=true;
      }
    }
    const fraction=opening===-1||walking||reduce?1:Math.max(0,Math.min(1,(now-openedAt)/1550));
    const transforming=opening!==-1;
    if(transforming){
      realm.progress(earned,opening,fraction);
      if(fraction===1){opening=-1;shadows=true}
    }
    // A stationary camera only needs a slow water-reflection refresh. The
    // lightweight particle canvas and walking character are independent.
    if(dirty || moving || settled || transforming || (!reduce&&!software&&now-lastDraw>155)){
      const viewWidth=fit/current.zoom,viewHeight=viewWidth*height/width;
      unit=width/viewWidth;
      camera.left=-viewWidth/2;camera.right=-camera.left;
      camera.top=viewHeight/2;camera.bottom=-camera.top;
      camera.updateProjectionMatrix();
      const dist=164;
      const x=current.x,z=current.z+centerZ;
      camera.position.set(x+Math.sin(current.angle)*dist*Math.cos(pitch),
          dist*Math.sin(pitch),z+Math.cos(current.angle)*dist*Math.cos(pitch));
      camera.lookAt(x,0,z);
      camera.updateMatrixWorld();
      if(!realm.scene.fog)realm.scene.fog=new T.Fog('#d9d2f3',174,227);
      realm.scene.fog.near=174+current.z*.6;
      realm.scene.fog.far=227+current.z*.6;
      if(!software&&shadows)renderer.shadowMap.needsUpdate=true;
      realm.tide.value=seconds;
      if(software)softwareView(moving,transforming);
      else renderer.render(realm.scene,camera);
      if(current.zoom===1&&!current.angle&&!current.x&&!current.z&&(dirty||settled))rememberCitadel();
      dirty=shadows=false;lastDraw=now;
    }
    drawEffects({geo,realm,project,width,height,unit,time:seconds,earned,opening,fraction,reduce});
    return {moving:moving||transforming,unit,angle:current.angle,zoom:current.zoom,width,height};
  }
  function overview(){goal={...base}}
  function focus(p) {
    // Aim above the ground so the spires and the traveler's head stay in frame.
    const behind=(p.y+2)/Math.tan(pitch);
    goal.x=p.x-behind*Math.sin(goal.angle);
    goal.z=p.z-centerZ-behind*Math.cos(goal.angle);
    goal.zoom=2.08;
  }
  return {mount,resize,update,at,pan,zoom,rotate,overview,focus,citadel,
    get geo(){return geo;},get scale(){return unit;}};
}
