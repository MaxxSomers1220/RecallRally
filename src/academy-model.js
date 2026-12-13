// One orthographic camera for the two courtyards. The hand-painted plate is a
// projective texture: each point samples the painting from the original camera,
// even as the viewing camera orbits the plaza. Distances here are in art pixels.
function academyGeometry(field, portrait) {
  const vertices = [];
  const [width,height] = portrait ? [941,1672] : field ? [1536,1024] : [1672,941];
  // A point is [east, south on the ground plane, height, metallic highlight].
  // The shader converts the last two spatial axes to the camera's world scale.
  function triangle(a,b,c) {
    for (const [x,z,h=0,metal=0] of [a,b,c]) vertices.push(x,z,h,metal);
  }
  function quad(a,b,c,d) {
    triangle(a,b,c);
    triangle(c,d,a);
  }
  function block(x,z,w,d,base,top) {
    const front = z, back = z-d, left = x-w/2, right = x+w/2;
    const a=[left,front,top], b=[right,front,top], c=[right,back,top], e=[left,back,top];
    quad(a,b,c,e);
    quad(a,b,[right,front,base],[left,front,base]);
    quad(b,c,[right,back,base],[right,front,base]);
    quad(e,a,[left,front,base],[left,back,base]);
  }
  function steps(x,z,w,count,tread,rise) {
    for (let i=0;i<count;i++) block(x,z-i*tread,w,tread,i*rise,(i+1)*rise);
  }

  // Turn a profile around a vertical axis. Radius and height vary independently
  // to form drum walls, copper lips, pointed turret caps and glass cupolas.
  function lathe(x,z,ratio,profile) {
    const sides=32;
    function rim([r,h,polish=0]) {
      return Array.from({length:sides},(_,i)=>{
        const angle=2*Math.PI*i/sides;
        return [x+r*Math.cos(angle),z+r*ratio*Math.sin(angle),h,polish];
      });
    }
    let lower=rim(profile[0]);
    for (const section of profile.slice(1)) {
      const upper=rim(section);
      for(let i=0;i<sides;i++) {
        const j=(i+1)%sides;
        quad(lower[i],lower[j],upper[j],upper[i]);
      }
      lower=upper;
    }
  }
  function dome(x,z,radius,wall,rise) {
    const profile = [[radius*.93,0],[radius*.93,wall-14],[radius,wall-11,.4],[radius,wall,.7]];
    for (let i=0;i<=14;i++) {
      const angle=i*Math.PI/28;
      profile.push([radius*.96*Math.cos(angle),wall+rise*Math.sin(angle),1]);
    }
    lathe(x,z,.28,profile);
  }
  function turret(x,z) {
    lathe(x,z,.29,[[28,0],[28,178],[34,183],[34,193],[30,194],[30,216],
      [39,218,.7],[29,231],[16,254],[4,299,.65],[2,323,.85],[0,325]]);
  }

  // A vaulted passage with a real opening through the wall and a pitched gable.
  function arch(x,z,span,shoulder,rise,thickness,depth) {
    for(const side of [-1,1]) {
      block(x+side*(span+thickness/2),z,thickness,depth,0,shoulder);
      const foot=[x+side*(span+thickness),z,shoulder];
      const peak=[x,z,shoulder+rise+thickness*1.6];
      let previous=[x+side*span,z,shoulder];
      for(let i=1;i<=12;i++) {
        const t=i*Math.PI/24;
        const next=[x+side*span*Math.cos(t),z,shoulder+rise*Math.sin(t)];
        triangle(foot,previous,next);
        quad(previous,next,[next[0],z-depth,next[2]],[previous[0],z-depth,previous[2]]);
        previous=next;
      }
      triangle(foot,previous,peak);
      quad(foot,peak,[x,z-depth,peak[2]],[foot[0],z-depth,shoulder]);
    }
  }

  // Curved, swept eaves. Each roof has a ridge, front and rear gables,
  // eight courses of tiles on each pitch and separate column supports.
  function pavilion(x,z,half,depth,wall,rise,offset) {
    for(const side of [-1,1]){
      for(const scale of [.42,.81]){
        const px=x+side*half*scale;
        block(px,z,half*.082,depth*.22,0,wall);
        block(px,z+3,half*.12,depth*.25,0,20);
      }
      function tile(t,back) {
        const edge=half*(1-t);
        const lift=rise*(t*t+.22*Math.pow(1-t,5));
        return [x+side*edge+offset*back,z-depth*back,wall+lift,t===1 ? .6 : 0];
      }
      const centre=[x,z,wall];
      for(let i=0;i<8;i++) {
        const t=i/8, u=(i+1)/8;
        quad(tile(t,0),tile(t,1),tile(u,1),tile(u,0));
        triangle(centre,tile(t,0),tile(u,0));
      }
    }
  }

  function bridge(x,z,half) {
    // The stone span over the stream has a curved deck and open soffit.
    function edge(t,level,back) {
      return [x+half*t,z-28*back,level*(1-t*t)+15];
    }
    for(let i=0;i<20;i++){
      const a=i/10-1, b=(i+1)/10-1;
      quad(edge(a,30,0),edge(b,30,0),edge(b,45,0),edge(a,45,0));
      quad(edge(a,45,0),edge(b,45,0),edge(b,45,1),edge(a,45,1));
    }
  }

  quad([0,0],[width,0],[width,height],[0,height]);
  if (portrait && !field) {
    arch(465,482,55,79,65,29,27);
    turret(345,490);
    turret(578,490);
    steps(465,577,87,14,4,2.5);
    steps(465,682,57,12,5,3);
    pavilion(221,736,122,29,109,45,-51);
    lathe(226,737,.24,[[26,70,.7],[18,86,.65],[15,110,.5],[0,117,.7]]);
    steps(246,779,76,7,3,3);
    pavilion(742,727,102,24,108,93,16);
    arch(740,736,28,67,26,13,14);
    steps(717,775,58,7,3,2);
    bridge(470,765,98);
    pavilion(215,1270,141,40,118,63,-55);
    steps(252,1332,89,7,5,4);
    dome(784,1227,139,123,91);
    arch(779,1269,49,79,40,13,15);
    steps(709,1332,99,7,5,4);
    bridge(478,1368,105);
  } else if (field) {
    if (portrait) {
      pavilion(194,544,199,34,142,102,-18);
      dome(770,496,181,121,114);
      dome(170,1153,161,128,97);
      pavilion(795,1204,203,42,166,111,19);
      for(const [x,z] of [[389,652],[561,652],[286,689],[660,689],[181,774],
        [765,774],[173,882],[773,882],[349,978],[594,978]]) {
        block(x,z,26,12,0,43);
        block(x,z,34,13,43,50);
      }
    } else {
      pavilion(310,343,232,49,149,96,-31);
      dome(1236,284,234,146,130);
      dome(283,742,224,145,110);
      pavilion(1264,790,227,59,193,118,26);
    }
    const gates = portrait ? [[286,568],[667,568],[279,1207],[690,1217]]
                           : [[439,355],[1104,355],[439,795],[1104,795]];
    for(const [x,z] of gates) {
      arch(x,z,22,53,22,12,17);
      pavilion(x,z,70,20,76,39,8);
      steps(x,z+27,91,4,4,3);
    }
    // The brass armillary above the cartographer's desk.
    const [x,z,r] = portrait ? [718,503,71] : [1176,264,82];
    lathe(x,z,.45,Array.from({length:25},(_,i)=>{
      const a=i*Math.PI/24;
      return [r*Math.sin(a),110-r*.95*Math.cos(a),.85];
    }));
  } else {
    // Upper terrace, from the bell hall across the gate to the stacks.
    pavilion(405,351,153,32,125,61,-69);
    lathe(406,354,.24,[[31,88,.8],[28,95,.8],[21,107,.65],[18,133,.5],[0,141,.7]]);
    steps(416,388,96,7,3,2.5);
    arch(844,345,55,79,65,29,27);
    turret(718,342);
    turret(967,342);
    block(1287,338,222,43,0,120);
    pavilion(1286,341,130,22,124,131,24);
    arch(1288,358,31,75,31,15,13);
    block(1383,303,23,11,115,202);
    steps(1279,390,100,7,3,2);
    bridge(844,477,78);
    pavilion(361,657,188,51,156,94,-94);
    steps(403,715,122,7,4,4);
    dome(1433,606,186,160,113);
    arch(1435,659,70,97,57,19,20);
    steps(1344,715,122,7,4,4);
    steps(830,947,344,10,8,5);
    for(const [x,z,scale] of [[636,783,1],[1008,783,1],[599,693,.69],[1086,693,.69],
      [768,461,.5],[911,461,.5],[351,365,.5],[475,365,.5]]) {
      block(x,z,16*scale,12*scale,0,44*scale);
      lathe(x,z,.35,[[22,10],[24,49,.6],[34,53,.8],[5,72],[0,82]].map(([r,h,m])=>[r*scale,h*scale,m]));
    }
  }
  return {width,height,vertices:new Float32Array(vertices)};
}

function academyModel(canvas) {
  const gl=canvas.getContext('webgl',{alpha:true,antialias:true});
  const fallback={setScene(){},draw(){}};
  if(!gl) return fallback;
  const uvPrecision=gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER,gl.HIGH_FLOAT)?.precision ? 'highp' : 'mediump';
  const vertexSource=`
    attribute vec4 position;
    uniform vec2 size;
    uniform vec2 turn;
    varying ${uvPrecision} vec2 uv;
    varying mediump float glint;
    void main(){
      // Inverse of the initial 30 degree orthographic camera. Heights in
      // the art are foreshortened by cos(30), ground distances by sin(30).
      uv=vec2(position.x,position.y-position.z)/size;
      float angle=turn.x+.3*turn.y;
      float sheen=pow(max(0.,cos(uv.x*42.+uv.y*7.+angle*1.7)),12.);
      glint=position.w*sheen*abs(angle);
      vec2 origin=size*vec2(.5,.61);
      vec3 world=vec3(position.x-origin.x,position.z/.8660254,(position.y-origin.y)*2.);
      float yaw=.009*turn.x*min(1.,size.x/size.y);
      float elevation=.52359878+.006*turn.y;
      float east=world.x*cos(yaw)-world.z*sin(yaw);
      float south=world.x*sin(yaw)+world.z*cos(yaw);
      float down=south*sin(elevation)-world.y*cos(elevation);
      float depth=south*cos(elevation)+world.y*sin(elevation);
      vec2 screen=(origin+vec2(east,down))/size;
      gl_Position=vec4(screen*vec2(2.,-2.)+vec2(-1.,1.),-depth/(size.y*3.),1.);
    }`;
  const fragmentSource=`
    precision mediump float;
    varying ${uvPrecision} vec2 uv;
    varying mediump float glint;
    uniform sampler2D plate;
    void main(){
      vec3 paint=texture2D(plate,uv).rgb;
      gl_FragColor=vec4(paint+vec3(.095,.072,.032)*glint,1.);
    }`;
  let image, field, mesh, camera, program;
  let yaw=0,pitch=0;
  function setup(){
    program=gl.createProgram();
    for(const [type,source] of [[gl.VERTEX_SHADER,vertexSource],[gl.FRAGMENT_SHADER,fragmentSource]]) {
      const shader=gl.createShader(type);
      gl.shaderSource(shader,source);
      gl.compileShader(shader);
      gl.attachShader(program,shader);
      gl.deleteShader(shader);
    }
    gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS)) return false;
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
    const position=gl.getAttribLocation(program,'position');
    gl.enableVertexAttribArray(position);
    gl.vertexAttribPointer(position,4,gl.FLOAT,false,0,0);
    camera=gl.getUniformLocation(program,'turn');
    gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
    for(const axis of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D,axis,gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
    gl.enable(gl.DEPTH_TEST);
    return true;
  }
  function draw(x=0,y=0) {
    yaw=x;
    pitch=y;
    if(!mesh || gl.isContextLost() || !canvas.clientWidth || !canvas.clientHeight) return;
    const scale=Math.min(window.devicePixelRatio||1,2,2048/canvas.clientWidth,1600/canvas.clientHeight);
    const w=Math.round(canvas.clientWidth*scale), h=Math.round(canvas.clientHeight*scale);
    if(canvas.width!==w || canvas.height!==h) {canvas.width=w;canvas.height=h;}
    gl.viewport(0,0,w,h);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniform2f(camera,x,y);
    gl.drawArrays(gl.TRIANGLES,0,mesh.vertices.length/4);
  }
  function setScene(source,workshops) {
    image=source;
    field=workshops;
    if(gl.isContextLost()) return;
    mesh=academyGeometry(field,image.naturalWidth<image.naturalHeight);
    gl.bufferData(gl.ARRAY_BUFFER,mesh.vertices,gl.STATIC_DRAW);
    gl.uniform2f(gl.getUniformLocation(program,'size'),mesh.width,mesh.height);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image);
    draw(yaw,pitch);
  }
  if(!setup()) return fallback;
  canvas.addEventListener('webglcontextlost',event=>{
    event.preventDefault();
    canvas.style.visibility='hidden';
  });
  canvas.addEventListener('webglcontextrestored',()=>{
    if(setup() && image) {
      setScene(image,field);
      canvas.style.visibility='';
    }
  });
  // Match the ground plane of the vertex shader in the water layer. With
  // the bitmap fallback there is no camera projection to apply.
  function projectGround(ctx) {
    if(!mesh || gl.isContextLost()) return;
    const {width,height}=mesh;
    const angle=.009*yaw*Math.min(1,width/height);
    const s=Math.sin(angle), c=Math.cos(angle), slope=Math.sin(Math.PI/6+.006*pitch);
    ctx.translate(width*.5,height*.61);
    ctx.transform(c,s*slope,-2*s,2*c*slope,0,0);
    ctx.translate(-width*.5,-height*.61);
  }
  return {setScene,draw,projectGround};
}
