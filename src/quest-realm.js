// Render many small sculpted details together. Bake local transforms, vertex
// tints and material colors once. Only the lifting spans need separate batches.
function questRealm(T,geo) {
  const scene=new T.Scene();
  const {sites,tracks,sample,portrait}=geo;
  let seed=90417;
  function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
  const grove=questGroves(T);
  const sun=new T.DirectionalLight(0xffe2ac,2.25);
  const fill=new T.HemisphereLight(0xfffaff,0xa096cc,2.05);
  scene.add(sun,fill,sun.target);
  sun.castShadow=true;
  sun.shadow.mapSize.set(2048,2048);
  Object.assign(sun.shadow.camera,{left:-78,right:78,top:81,bottom:-81,near:1,far:250});
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.normalBias=.055;
  sun.shadow.bias=-.00022;
  sun.shadow.radius=2;
  sun.position.set(-55,93,50);
  const clay=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
  const luminous=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
  const scenery=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
  let group=new T.Group();
  const point=new T.Vector3(),normal=new T.Vector3(),nmat=new T.Matrix3();
  const tint=new T.Color(),tone=new T.Color();
  function batch(source,material=clay) {
    source.updateMatrixWorld(true);
    const solid={points:[],colors:[],normals:[],indices:[]};
    const bright={points:[],colors:[],normals:[],indices:[]};
    source.traverse(node=>{
      if(!node.isMesh)return;
      const {position,normal:directions,color}=node.geometry.attributes;
      const paint=Array.isArray(node.material)?node.material[0]:node.material;
      const data=paint.isMeshBasicMaterial?bright:solid;
      const start=data.points.length/3;
      nmat.getNormalMatrix(node.matrixWorld);
      for(let k=0;k<position.count;k++){
        point.fromBufferAttribute(position,k).applyMatrix4(node.matrixWorld);
        if(directions)normal.fromBufferAttribute(directions,k).applyNormalMatrix(nmat);
        else normal.set(0,1,0);
        tone.copy(paint.color||white);
        if(color)tone.multiply(tint.fromBufferAttribute(color,k));

        data.points.push(point.x,point.y,point.z);
        data.normals.push(normal.x,normal.y,normal.z);
        data.colors.push(tone.r,tone.g,tone.b);
      }
      const index=node.geometry.index;
      for(let k=0;k<(index?index.count:position.count);k++)data.indices.push(start+(index?index.getX(k):k));
    });
    const holder=new T.Group();
    for(const data of [solid,bright]) {
      if(!data.points.length)continue;
      const geometry=new T.BufferGeometry();
      geometry.setAttribute('position',new T.Float32BufferAttribute(data.points,3));
      geometry.setAttribute('normal',new T.Float32BufferAttribute(data.normals,3));
      geometry.setAttribute('color',new T.Float32BufferAttribute(data.colors,3));
      geometry.setIndex(data.indices);
      const mesh=new T.Mesh(geometry,data===bright?luminous:material);
      mesh.receiveShadow=material===clay;
      mesh.castShadow=data===solid&&material===clay;
      holder.add(mesh);
    }
    scene.add(holder);
    return holder;
  }
  const boxShape=new T.BoxGeometry(1,1,1), post=new T.CylinderGeometry(.5,.5,1,8);
  const facets=new T.IcosahedronGeometry(.5,0);
  const paints=new Map();
  function shape(geometry,x,y,z,w,h,d,color,yaw=0,glow=false) {
    const key=color+':'+glow;
    if(!paints.has(key))paints.set(key,glow?new T.MeshBasicMaterial({color}):new T.MeshLambertMaterial({color}));
    const o=new T.Mesh(geometry,paints.get(key));
    o.scale.set(w,h,d);o.rotation.y=yaw;
    return put(o,x,y,z);
  }
  function put(o,x,y,z,scale=1){
    o.position.set(x,y,z);
    o.scale.multiplyScalar(scale);
    group.add(o);return o;
  }
  function surface(vertices,colors,triangles,material) {
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
    g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    g.setIndex(triangles);g.computeVertexNormals();
    const m=new T.Mesh(g,material);
    m.receiveShadow=true;m.castShadow=material===clay;
    scene.add(m);return m;
  }
  // Small ridges contain the valley. The outer ridges pick up more sky haze.
  for(let layer=0;layer<3;layer++){
    for(let j=-8;j<=8;j++){
      const x=j*(portrait?8:12)+rand()*6,z=(portrait?-68:-46)-layer*7-rand()*4;
      const scale=.72+rand()*.96;
      const mountain=put(grove.peak(j+layer*25+101),x,-4-layer*4,z,scale);
      mountain.scale.x*=1.4;mountain.rotation.y=rand()*6;
    }
  }
  for(let side of [-1,1])for(let j=0;j<11;j++){
    const z=(portrait?-57:-36)+j*(portrait?13:9);
    const x=(portrait?33:64)+rand()*6;
    put(grove.peak(445+j),x*side,-5,z,1+rand()*.8);
  }
  batch(group,scenery);group=new T.Group();

  // Sculpt shelves, pebble beaches, overhanging cliffs and floating islands.
  const lights=[],falls=[],islands=[];
  function island(s,small=false) {
    const {x,y,z,i,w,d}=s;
    const floating=i===8;
    const riverside=geo.riverDistance(x,z)<w+6;
    const steps=riverside?112:small?23:74, rings=riverside?25:small?8:18;
    const vertices=[x,y,z], colors=[], triangles=[];
    const base=new T.Color(s.grass),cliff=new T.Color(i===9?'#574d82':i===5?'#645480':'#916d6c');
    const border=new T.Color(i===2||i===7?'#ffdd90':i===5||i===9?'#a5a4d5':'#cfcd79');
    colors.push(base.r,base.g,base.b);
    for(let j=1;j<=rings;j++){
      const r=j/rings;
      for(let k=0;k<steps;k++){
        const a=k*Math.PI*2/steps;
        const dx=w*Math.cos(a),dz=d*Math.sin(a);
        const distance=r/geo.radius(s,x+dx,z+dz);
        const px=x+distance*dx,pz=z+distance*dz,py=geo.height(s,px,pz,r);
        const shade=.97+.1*Math.cos(.65*px-.27*pz)+.05*Math.sin(1.38*pz+.62*px)+rand()*.17;
        tone.copy(base).lerp(border,Math.min(1,Math.max(0,(r-.68)*3.7))).multiplyScalar(shade);
        if(!floating&&r>.69&&s.y>2.7)tone.lerp(cliff,Math.min(1,(r-.69)*7));
        if(py<.48)tone.lerp(border,.64);
        if(!floating&&geo.riverDistance(px,pz)<2.35)tone.set('#edcc80').multiplyScalar(shade);
        vertices.push(px,py,pz);colors.push(tone.r,tone.g,tone.b);
        const a1=1+(j-1)*steps+k,b=1+(j-1)*steps+(k+1)%steps;
        if(j===1)triangles.push(0,b,a1);
        else triangles.push(a1-steps,b,a1,b,a1-steps,b-steps);
      }
    }
    if(floating) {
      for(let j=0;j<3;j++)for(let k=0;k<steps;k++){
        const prev=1+(rings-1)*steps+k;
        const shrink=[.87,.43,.04][j];
        vertices.push(x+(vertices[prev*3]-x)*shrink,y-w*([.32,.53,.66][j]+rand()*.11),z+(vertices[prev*3+2]-z)*shrink);
        tone.set(j===0?'#696287':'#463c69').multiplyScalar(.7+rand()*.55);colors.push(tone.r,tone.g,tone.b);
        const a=1+(rings+j)*steps+k,b=1+(rings+j)*steps+(k+1)%steps;
        triangles.push(a-steps,b,a,b,a-steps,b-steps);
      }
    }
    surface(vertices,colors,triangles,clay);
    islands.push(s);
  }
  for(const s of sites)island(s);
  const little=(x,z,y,r,i,grass)=>({x,z,y,w:r,d:r*.87,i,grass});
  // Foreground banks lead the eye from the hero's trail into the wider valley.
  const banks=portrait?[[-4,65,2.3,15],[23,60,2,12],[-25,36,2,9],[23,-7,2,10],[-29,-50,4,8]]:
    [[-12,12,1.5,13],[47,-19,2.2,14],[38,-31,3.4,15],[-46,31,2.4,17],[-21,40,2,12],[3,45,1.7,13],[23,44,2.8,14],[45,33,2,13],[55,-21,2,10],[-51,17,2,13],[-40,-33,2.8,13],[-29,8,1.5,9],[13,-37,3,15],[-12,-41,2.4,10]];
  for(const [x,z,y,r] of banks)island(little(x,z,y,r,0,'#76b65b'),true);
  const cloud=sites[8];
  for(const [dx,dz,y,r] of [[-9,-8,11,3.2],[8,-9,10,3.4],[11,3,7,2.2]]){
    const x=cloud.x+dx,z=cloud.z+dz;
    if(geo.nearRoad(x,z,3))continue;
    island(little(x,z,y,r,8,'#81d69f'),true);
    put(grove.tree('cherry',r*100|0),x,y,z,.74);
  }
  for(const s of sites){
    const hall=buildQuestLandmark(T,s.i);
    put(hall,s.x,s.y+.12,s.z);
    const r=s.i===9?7.8:5.6;
    shape(post,s.x,s.y-.13,s.z,2*r,.49,2*r,'#b58a6a');
    shape(post,s.x,s.y+.08,s.z,2*r-.2,.11,2*r-.2,'#e5c799');
    if(s.i===3||s.i===5||s.i===9)for(let j=0;j<5;j++) {
      const x=s.x+(j-2)*4.5,z=s.z-7-rand()*2;
      if(!geo.nearRoad(x,z,4))put(grove.peak(180+j),x,-.6,z,.55+rand()*(s.i===3?1.25:.6));
    }
  }
  batch(group);group=new T.Group();
  const patches=[];
  for(const s of islands) {
    if(s.w<6)continue;
    const main=sites.includes(s);
    const occupied=[];
    const roadMargin=2.25;
    for(let j=0;j<88;j++) {
      const p=rand()*Math.PI*2,r=rand()*.49+.37;
      const x=s.x+Math.cos(p)*s.w*r,z=s.z+Math.sin(p)*s.d*r;
      const h=geo.height(s,x,z);
      if(h<.36||geo.nearRoad(x,z,roadMargin))continue;
      if(main&&(Math.hypot(x-s.x,z-s.z)<(s.i===9?8.6:6.05) || z>s.z&&Math.abs(x-s.x)<4.9))continue;
      if(occupied.some(([a,b])=>(a-x)**2+(b-z)**2<4.2))continue;
      occupied.push([x,z]);
      const id=Math.floor(rand()*9000);
      if(rand()<.26||s.i===5&&rand()<.48) {
        put(grove.rock(id),x,h-.39,z,.56+rand()*1.23);
      }else{
        const kind=rand()>.21?s.kind||'oak':(s.i%2?'pine':'cherry');
        const tree=put(grove.tree(kind,id),x,h-.35,z,(.48+rand()*.65)*(s.i===1?1.12:1));
        tree.rotation.y=rand()*6.28;
        patches.push([x,h,z]);
      }
      if(occupied.length>(s.i===1?26:main?14:11))break;
    }
    for(let j=0;j<16;j++){
      const p=rand()*Math.PI*2,r=rand()*.34+.4;
      const x=s.x+Math.cos(p)*s.w*r,z=s.z+Math.sin(p)*s.d*r,h=geo.height(s,x,z);
      if(h>.4&&!geo.nearRoad(x,z,1))put(grove.bloom(j+17*s.i),x,h-.05,z,.65+rand()*.68);
    }
  }
  // Soft contact washes under the canopies, including on software rendering.
  for(const [x,y,z] of patches)shape(post,x,y+.01,z,1.6,.08,1.34,'#447d50');
  batch(group);group=new T.Group();
  const sea=[],seaColors=[],seaTriangles=[],ripplesOnWater=[];
  const shores=islands.filter(s=>s.i!==8);
  const current=new T.Color('#148eb0');
  const sw=portrait?65:100,sd=portrait?104:83,nx=portrait?75:132,nz=portrait?150:110;
  const waterColor=new T.Color('#4cdbcc');
  for(let v=0;v<=nz;v++)for(let u=0;u<=nx;u++){
    const x=(u/nx*2-1)*sw,z=v/nz*(sd+(portrait?72:54))-(portrait?72:54);
    const proximity=Math.min(...shores.map(s=>Math.max(0,geo.radius(s,x,z)-.88)*s.w));
    const ripples=.09*Math.sin(x*.92+z*1.6)+.09*Math.sin(z*3-x*.2);
    sea.push(x,-.07+ripples*.2,z);
    tone.set('#147999').lerp(waterColor,Math.exp(-.28*proximity)).multiplyScalar(1+ripples);
    const channel=geo.riverDistance(x,z);
    if(channel<2.2)tone.lerp(current,(1-channel/2.2)*.86);
    if((u+v*3)%5===0&&rand()<.54&&Math.abs(x)<(portrait?27:56)&&z>(portrait?-52:-36)&&z<(portrait?70:58)&&
       !geo.nearRoad(x,z,2.2)&&!shores.some(s=>geo.radius(s,x,z)<1.04&&geo.height(s,x,z)>-.18)){
      ripplesOnWater.push({x,z,phase:rand()*6.28});
    }
    seaColors.push(tone.r,tone.g,tone.b);
    const n=v*(nx+1)+u;
    if(u&&v)seaTriangles.push(n-nx-2,n-1,n,n,n-nx-1,n-nx-2);
  }
  const waterMat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
  // Moving, broken reflections use terrain coordinates, preserving direction
  // and scale as the camera turns.
  const tide={value:0};
  waterMat.onBeforeCompile=shader=>{
    shader.uniforms.travelTime=tide;
    shader.vertexShader='varying vec2 river;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nriver=position.xz;');
    shader.fragmentShader='uniform float travelTime; varying vec2 river;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
       #include <color_fragment>
       vec2 p=river+sin(river.yx*0.78+travelTime*0.65)*.53;
       float crest=sin(p.y*5.2+p.x*.35+sin(p.x*1.2+travelTime)+travelTime*1.8);
       float ray=sin(p.x*2.7+p.y*1.7+travelTime+sin(p.y*1.6));
       diffuseColor.rgb+=vec3(.2,.31,.32)*smoothstep(1.59,1.99,crest+ray);
    `);
  };
  surface(sea,seaColors,seaTriangles,waterMat);
  // Follow the scalloped rim, then arc out over the water between the two
  // bridges. Keep the same curves for the moving glints in both renderers.
  const sheets=[],blues=[],faces=[];
  const whitewater=new T.Color('#efffff');
  for(const [angle,spread,reach] of [[1.59,.084,1.24],[1.85,.11,1.35]]) {
    const streams=[];
    for(let k=0;k<=8;k++){
      const u=(k-4)/4,a=angle+spread*u;
      const dx=Math.cos(a)*cloud.w,dz=Math.sin(a)*cloud.d;
      const shore=1/geo.radius(cloud,cloud.x+dx,cloud.z+dz);
      const lip=geo.height(cloud,cloud.x+dx*shore,cloud.z+dz*shore)+.16;
      function stream(t) {
        const r=t<0?1+t:1+reach*t/10;
        const x=cloud.x+dx*shore*r+u*.36*Math.sin(Math.PI*Math.max(0,t));
        const z=cloud.z+dz*shore*r;
        const y=t<0?geo.height(cloud,x,z,r)+.16:lip*(1-t*t);
        return {x,y,z};
      }
      streams.push(stream);
    }
    falls.push(streams);
    for(let row=-3;row<=12;row++){
      const t=row/(row<0?18:12);
      streams.forEach((stream,k)=>{
        const {x,y,z}=stream(t);
        const n=sheets.length/3;
        sheets.push(x,y,z);
        tone.set(k===0||k===8?'#adfaff':k%3?'#319fcf':'#64eaf4');
        tone.lerp(whitewater,.44*Math.exp(-45*t*t)+.78*Math.max(0,t)**5);
        blues.push(tone.r,tone.g,tone.b);
        if(k&&row>-3)faces.push(n-10,n-1,n,n-10,n,n-9);
        if(row===12){
          shape(facets,x,.03,z,1.6,.23,1.75,'#74eef6',0,true);
          shape(facets,x,.22,z+.21*Math.sin(k*3.7),1.05,.8+.35*Math.cos(k*4),1,'#e5ffff',0,true);
        }
      });
    }
  }
  surface(sheets,blues,faces,luminous);
  batch(group);group=new T.Group();
  const bridges=[],gates=[];
  function lantern(x,y,z) {
    shape(post,x,y+.67,z,.24,1.68,.24,'#794e40');
    shape(post,x,y+.28,z,.46,.55,.46,'#b8916a');
    shape(post,x,y+1.35,z,.57,.13,.57,'#754547');
    shape(post,x,y+1.65,z,.43,.6,.43,'#fff198',0,true);
    shape(facets,x,y+1.98,z,.86,.44,.86,'#915c3d');
    lights.push(new T.Vector3(x,y+1.68,z));
  }
  // Each span is independent of its two banks. Inaccessible spans sink
  // below the waterline and their remaining approach ends at a rune gate.
  for(let i=0;i<tracks.length;i++) {
    const road=tracks[i];
    const stretch=road.slice(1).reduce((v,p,k)=>v+p.distanceTo(road[k]),0);
    const steps=Math.round(stretch/.8);
    const middle=new T.Group(),bank=group;
    for(let j=0;j<steps;j++) {
      const t=(j+.5)/steps,p=sample(i,j/steps),q=sample(i,(j+1)/steps);
      const x=(p.x+q.x)/2,z=(p.z+q.z)/2,y=(p.y+q.y)/2;
      const yaw=Math.atan2(q.x-p.x,q.z-p.z);
      const dx=Math.cos(yaw),dz=-Math.sin(yaw);
      const crossing=i===0?geo.riverDistance(x,z)<2.75:t>.27&&t<.72;
      const stair=Math.abs(p.y-q.y)>.075;
      const length=p.distanceTo(q);
      group=(i>0&&crossing&&t>.36&&t<.634)?middle:bank;
      const plank=crossing&&(i<=2||i===7||i===8);
      const paint=plank?['#d58647','#d69755','#edb369']:['#ffd494','#e2b473','#e6ba7e'];
      shape(boxShape,x,y-.24,z,2.45,.46,length+.26,paint[j%3],yaw);
      if(crossing)shape(boxShape,x,y-.66,z,2.62,.55,length+.35,plank?'#743f2b':'#826774',yaw);
      if(stair||crossing)shape(boxShape,x,y,z,2.45,.06,.07,'#f9dfa0',yaw);
      for(const side of [-1,1]){
        const nx=x+side*dx*1.25,nz=z+side*dz*1.25;
        shape(boxShape,nx,y-.08,nz,.22,.33,length+.19,crossing?'#edb35c':'#bb8754',yaw);
        if(crossing){
          shape(boxShape,nx,y+.61,nz,.14,.16,length+.2,'#965e43',yaw);
          if(j%3===0) {
            shape(boxShape,nx,y+.36,nz,.28,.94,.28,'#79514b',yaw);
            shape(facets,nx,y+.89,nz,.49,.51,.49,'#f7ba54');
            if(i<8)shape(post,nx*.6+x*.4,y/2-.78,nz*.6+z*.4,.51,y,.51,'#997771');
          }
        }
        if(j===Math.floor(steps*.24)||j===Math.floor(steps*.75))lantern(nx,y,nz);
      }
    }
    group=bank;
    if(i>0) {
      bridges[i]=batch(middle);
      group=new T.Group();
      const p=sample(i,.33),q=sample(i,.35);
      const angle=Math.atan2(q.x-p.x,q.z-p.z);
      for(const side of [-1,1]) {
        const x=p.x+side*Math.cos(angle)*1.24,z=p.z-side*Math.sin(angle)*1.24;
        shape(facets,x,p.y+.98,z,.74,3.78,.76,'#9d78df');
        shape(facets,x,p.y+2.74,z,.55,1,.54,'#d6fbff',0,true);
      }
      shape(new T.TorusGeometry(1.41,.1,6,22),p.x,p.y+1.45,p.z,1,1,1,'#dcacff',angle,true);
      const seal=shape(facets,p.x,p.y+1.45,p.z,1.36,2,.62,'#7131bd',angle);
      seal.rotation.x=.12;
      shape(facets,p.x,p.y+1.45,p.z,.54,1.51,.76,'#fff7cc',angle,true);
      gates[i]=batch(group);
      group=bank;
    }
  }
  batch(group);
  // Set the drawbridge and ward before display, including after restoring a save.
  function progress(earned,opening=-1,fraction=1) {
    for(let i=1;i<sites.length;i++){
      const t=i===opening?fraction:i<=earned?1:0;
      bridges[i].visible=t>0;
      bridges[i].position.y=-8*(1-t)*(1-t);
      gates[i].visible=t<.86;
      gates[i].position.y=-6*t*t;
    }
  }
  function dispose() {
    scene.traverse(o=>o.geometry?.dispose());
    for(const m of [clay,luminous,scenery,waterMat])m.dispose();
    sun.shadow.dispose();
  }
  return {scene,sun,tide,lights,falls,ripplesOnWater,progress,dispose};
}
