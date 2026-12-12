function workshopCell(root) {
  const parts = [
    ['Nucleus', 'Holds most of the cell’s DNA. These instructions help the cell grow and do its work.'],
    ['Cell membrane', 'A thin boundary that controls what enters and leaves the cell. In a plant cell it sits just inside the wall.'],
    ['Cytoplasm', 'The material between the membrane and nucleus. Its jelly-like fluid surrounds the cell parts, and many chemical changes happen here.'],
    ['Mitochondria', 'Release usable energy from food. Both plant and animal cells need them.'],
    ['Ribosomes', 'Tiny structures that build proteins. The dots here are enlarged so you can find them.'],
    ['Vacuoles', 'Compartments that store materials. A plant’s large central vacuole holds water and helps the cell stay firm. Animal cells can have smaller vacuoles.'],
    ['Cell wall', 'A sturdy layer outside the plant cell membrane. It supports and protects the cell.'],
    ['Chloroplasts', 'Green chloroplasts use light to help make sugar from water and carbon dioxide. Flat membranes inside (thylakoids) form stacks called grana.']
  ];
  const quickJobs = [
    'Holds most of the cell’s DNA.',
    'Controls what enters or leaves.',
    'Jelly-like material around the parts.',
    'Release usable energy from food.',
    'Build proteins.',
    'Store water and other materials.',
    'Supports and protects plant cells.',
    'Use light to help make sugar.'
  ];
  const quiz = [
    [7, 'Find a structure that uses light to help a leaf make sugar.'],
    [0, 'Find the part that holds most of the cell’s DNA.'],
    [1, 'Find the thin boundary that controls what enters and leaves either cell.'],
    [5, 'Find a compartment that stores water.'],
    [4, 'Find the tiny structures that build proteins.']
  ];
  let question = -1, selected = 0, solved = false, activeInline = null;
  // Lightweight offline mesh stage. Geometry is transformed in three axes and
  // projected to a 2D canvas; there is no WebGL, asset fetch, idle loop or grading.
  let shown3d=false, species='plant', peeled=false, yaw=-.36, pitch=.27, drag3d=null, paintFrame=0;
  let sceneData=null, sceneKey='';
  const stageW=720, stageH=326, TAU=Math.PI*2;
  const faceted=(scale,at,tint,{kind='main',shape=1,from=0,to=Math.PI,rings=12,sides=28,texture='',both=false}={})=>{
    const pow=v=>Math.sign(v)*Math.pow(Math.abs(v),shape);
    const points=Array.from({length:rings+1},(_,j)=>Array.from({length:sides},(_,i)=>{
      const phi=from+(to-from)*j/rings,t=TAU*i/sides;
      const ripple=texture==='animal'?1+.024*Math.cos(t*3+phi)*Math.sin(phi)**2:1;
      return [at[0]+scale[0]*pow(Math.sin(phi)*Math.cos(t))*ripple,
              at[1]+scale[1]*pow(Math.sin(phi)*Math.sin(t))*ripple,
              at[2]+scale[2]*pow(Math.cos(phi))];
    })).flat();
    const panels=[];
    for(let j=0;j<rings;j++) for(let i=0;i<sides;i++){
      const next=(i+1)%sides;
      panels.push([[j*sides+i,j*sides+next,(j+1)*sides+next,(j+1)*sides+i],texture==='ribs'&&i%5===0||texture==='bands'&&j%3===1]);
    }
    return {points,panels,at,tint,kind,both};
  };
  function meshScene(plant,open) {
    const shape=plant?.43:1;
    const size=plant?[131,82,71]:[129,79,78];
    const skin=plant?[72,175,138]:[213,130,171];
    if(!open) return [faceted(size,[0,0,0],skin,{shape,texture:plant?'ribs':'animal',rings:20,sides:40})];
    const inner=plant?[118,70,62]:[121,72,69], base=plant?[54,122,112]:[144,84,123];
    const stage=[
      faceted(size,[0,0,0],skin,{shape,from:Math.PI/2,both:true,texture:plant?'ribs':'animal'}),
      faceted(inner,[0,0,0],base,{shape,from:Math.PI/2,both:true}),
      faceted(size,[0,0,0],skin,{shape,to:Math.PI/2,kind:'lid',both:true,texture:plant?'ribs':'animal'})
    ];
    const seal=(scale,color,kind)=>{
      const p=Array.from({length:40},(_,i)=>{
        const t=TAU*i/40,c=Math.cos(t),s=Math.sin(t);
        return [scale[0]*Math.sign(c)*Math.abs(c)**shape,scale[1]*Math.sign(s)*Math.abs(s)**shape,1.8];
      });
      const ri=plant?.89:.955;
      for(let i=0;i<p.length;i++){
        const a=p[i],b=p[(i+1)%p.length];
        const pt=[a,b,[b[0]*ri,b[1]*ri,4.2],[a[0]*ri,a[1]*ri,4.2]];
        stage.push({points:pt,panels:[[[0,1,2,3],i%4===0]],at:[0,0,-1],tint:color,kind,both:true});
      }
      return p;
    };
    const boundary=seal(size,plant?[199,236,157]:[250,186,202],'main');
    seal(size,plant?[162,224,133]:[247,171,195],'lid');
    seal(plant?[116,69,62]:[120,71,68],plant?[101,230,182]:[196,167,221],'main');
    stage.push({points:boundary.map(([x,y])=>[x*.915,y*.90,0]),
      panels:[[boundary.map((_,i)=>i),false]],at:[0,0,-1],tint:plant?[43,122,111]:[148,97,128],kind:'main',both:true});
    const shapeAt=(at,dims,color,texture='',detail=10)=>stage.push(faceted(dims,at,color,{texture,rings:detail,sides:detail+8}));
    const nucleus=plant?[-57,-10,29]:[-15,11,32];
    shapeAt(nucleus,plant?[27,24,23]:[34,29,29],[171,126,230],'bands',13);
    shapeAt([nucleus[0]+4,nucleus[1]+3,nucleus[2]+(plant?20:24)],[10,9,8],[110,72,165],'',8);
    if(plant) shapeAt([32,6,19],[54,42,30],[96,205,217],'',15);
    else [[64,29,20],[-67,-27,23],[50,-26,18]].forEach(([x,y,z],i)=>shapeAt([x,y,z],[13+i,9+i,7],[105,194,213],'',8));
    for(const [x,y,z] of (plant?[[-71,39,22],[83,-33,19],[-5,-43,24]]:[[67,-5,22],[-54,34,23],[7,-38,24]])){
      shapeAt([x,y,z],[18,10,9],[243,158,102],'ribs',9);
      for(let d=-2;d<=2;d++) shapeAt([x+d*5,y+(d%2)*1.6,z+7.5-Math.abs(d)], [1.2,4.1,1.1],[160,70,85],'',4);
    }
    if(plant) for(const [x,y,z] of [[7,43,25],[91,26,17],[-43,-44,19]]){
      shapeAt([x,y,z],[20,11,10],[126,206,87],'ribs',9);
      for(let d=-2;d<=2;d++) shapeAt([x+d*5,y,z+8.5-Math.abs(d)],[1.2,4.5,1.3],[49,135,94],'',4);
    }
    for(const [cx,cy] of (plant?[[-35,35],[69,43],[-88,-21]]:[[38,36],[-82,6],[30,-36]])){
      for(const [dx,dy,z] of [[0,0,24],[7,4,24],[-3,6,26],[7,-6,22],[12,0,25],[-10,-2,22]]){
        shapeAt([cx+dx,cy+dy,z],[2.7,2.7,2.7],plant?[241,212,159]:[96,49,113],'',4);
      }
    }
    return stage;
  }
  function paint3d() {
    const canvas=root.querySelector('.ce3d-space');
    if(!shown3d||!canvas||typeof canvas.getContext!=='function')return;
    const ctx=canvas.getContext('2d');
    if(!ctx)return;
    const size=canvas.getBoundingClientRect();
    if(!size.width||!size.height)return;
    const dpr=Math.min(2,window.devicePixelRatio||1);
    const wh=[Math.ceil(size.width*dpr),Math.ceil(size.height*dpr)];
    if(canvas.width!==wh[0]||canvas.height!==wh[1]){canvas.width=wh[0];canvas.height=wh[1];}
    ctx.setTransform(canvas.width/stageW,0,0,canvas.height/stageH,0,0);
    ctx.clearRect(0,0,stageW,stageH);
    const plant=species==='plant',key=species+String(peeled);
    if(sceneKey!==key){sceneData=meshScene(plant,peeled);sceneKey=key;}
    const trim=plant?'rgba(140,238,187,':'rgba(255,179,227,';
    const origin=peeled?276:360, scale=peeled?1.18:1.34, y0=160;
    const cos=Math.cos(yaw),sin=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch);
    const lidAngle=yaw*.40+.55, lc=Math.cos(lidAngle), ls=Math.sin(lidAngle), lp=Math.cos(pitch+.36), lsp=Math.sin(pitch+.36);
    const shiftX=186;
    const transform=([x,y,z],lid)=>{
      const xx=x*(lid?lc:cos)+z*(lid?ls:sin);
      const zz=z*(lid?lc:cos)-x*(lid?ls:sin);
      const yy=y*(lid?lp:cp)-zz*(lid?lsp:sp);
      const depth=zz*(lid?lp:cp)+y*(lid?lsp:sp);
      return [xx*(lid?.66:1)+(lid?shiftX:0),yy*(lid?.66:1)+(lid?46:0),depth*(lid?.66:1)+(lid?-22:0)];
    };
    function project([x,y,z]) {const k=470/(470-z);return [origin+x*k*scale,y0-y*k*scale];}
    const pool=ctx.createRadialGradient(origin,255,10,origin,255,195);
    pool.addColorStop(0,trim+'.28)');pool.addColorStop(.56,trim+'.10)');pool.addColorStop(1,trim+'0)');
    ctx.save();ctx.translate(0,163);ctx.scale(1,.36);ctx.fillStyle=pool;ctx.fillRect(0,59,stageW,400);ctx.restore();
    ctx.strokeStyle=trim+'.32)';ctx.lineWidth=1;ctx.setLineDash([2,6]);
    ctx.beginPath();ctx.ellipse(origin,271,164,30,0,0,TAU);ctx.stroke();ctx.setLineDash([]);
    ctx.strokeStyle=trim+'.45)';ctx.beginPath();ctx.moveTo(origin-180,271);ctx.lineTo(origin-155,271);ctx.moveTo(origin+155,271);ctx.lineTo(origin+180,271);ctx.stroke();
    if(peeled){
      ctx.strokeStyle=trim+'.36)';ctx.setLineDash([4,5]);ctx.beginPath();ctx.moveTo(423,190);ctx.quadraticCurveTo(464,190,479,141);ctx.stroke();ctx.setLineDash([]);
    }
    const jobs=[];
    for(const mesh of sceneData){
      const lid=mesh.kind==='lid',vertices=mesh.points.map(p=>transform(p,lid)),center=transform(mesh.at,lid),screen=vertices.map(project);
      for(const [ids,marked] of mesh.panels){
        const a=vertices[ids[0]],b=vertices[ids[1]],c=vertices[ids[2]],d=vertices[ids[ids.length-1]];
        const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=d[0]-a[0],vy=d[1]-a[1],vz=d[2]-a[2];
        let nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;
        let len=Math.hypot(nx,ny,nz);
        if(len<.001){const cx=c[0]-a[0],cy=c[1]-a[1],cz=c[2]-a[2];nx=cy*vz-cz*vy;ny=cz*vx-cx*vz;nz=cx*vy-cy*vx;len=Math.hypot(nx,ny,nz);}
        if(len<.001)continue;
        const mx=(a[0]+b[0]+c[0]+d[0])/4,my=(a[1]+b[1]+c[1]+d[1])/4,mz=(a[2]+b[2]+c[2]+d[2])/4;
        if(nx*(mx-center[0])+ny*(my-center[1])+nz*(mz-center[2])<0){nx=-nx;ny=-ny;nz=-nz;}
        if(nz<0&&!mesh.both)continue;
        if(nz<0){nx=-nx;ny=-ny;nz=-nz;}
        const lamp=Math.max(0,(-.40*nx+.57*ny+.72*nz)/len);
        const sheen=Math.pow(lamp,8)*32, k=(.58+lamp*.50)*(marked?.89:1);
        const rgb=mesh.tint.map(c=>Math.max(0,Math.min(255,Math.round(c*k+sheen))));
        jobs.push({z:ids.reduce((n,i)=>n+vertices[i][2],0)/ids.length,p:ids.map(i=>screen[i]),paint:'rgb('+rgb.join(',')+')'});
      }
    }
    jobs.sort((a,b)=>a.z-b.z);
    ctx.lineJoin='round';ctx.lineWidth=.75;
    for(const {p,paint} of jobs){
      ctx.beginPath();ctx.moveTo(...p[0]);for(let i=1;i<p.length;i++)ctx.lineTo(...p[i]);
      ctx.closePath();ctx.fillStyle=paint;ctx.strokeStyle=paint;ctx.fill();ctx.stroke();
    }
    // A caption outside the canvas repeats the scene description in plain text.
    if(peeled){
      ctx.fillStyle='#eee2ff';ctx.font='700 12px system-ui, sans-serif';ctx.textAlign='center';
      ctx.fillText(plant?'CELL WALL + MEMBRANE':'CELL MEMBRANE',510,265);
    }
  }
  function sceneHelp() {
    const info=root.querySelector('[data-ce3d-summary]');
    const state=root.querySelector('[data-ce3d-viewstate]');
    const canvas=root.querySelector('.ce3d-space');
    const peel=root.querySelector('[data-ce3d-peel]');
    if(!info||!canvas||!peel)return;
    const plant=species==='plant';
    const name=plant?'Plant cell':'Animal cell';
    const stateName=peeled?'Layer peeled back':'Intact exterior';
    state.textContent=stateName;
    const description=plant?(peeled?'The wall and membrane are moved aside. Look for the large blue central vacuole and green chloroplasts.':'The rigid cell wall gives this leaf cell a boxier shape. Its membrane sits just inside the wall.'):(peeled?'The membrane is moved aside. Spot the purple nucleus and smaller blue vacuoles. Animal cells have no cell wall or chloroplasts.':'A flexible cell membrane forms the rounder outline. Unlike a plant cell, an animal cell has no cell wall.');
    info.textContent=description;
    canvas.setAttribute('aria-label',name+' 3D model. '+stateName+'. '+description);
    peel.setAttribute('aria-pressed',String(peeled));
    peel.textContent=peeled?'Replace outer layer':'Peel back outer layer';
    root.querySelectorAll('[data-ce3d-kind]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.ce3dKind===species)));
  }
  function schedule3d(){
    if(!paintFrame)paintFrame=requestAnimationFrame(()=>{paintFrame=0;paint3d();});
  }
  function stop3d(){
    if(paintFrame){cancelAnimationFrame(paintFrame);paintFrame=0;}
    drag3d=null;
  }
  let sizeObserver=null;
  function showCe3d(on){
    shown3d=on;
    root.querySelector('.ce-flat').hidden=on;
    root.querySelector('.ce-intro').textContent=on?'Compare the outside shapes, then peel back a layer to look inside.':'Compare a leaf cell and an animal cell. Choose a numbered part to see its job.';
    root.querySelector('.ce-three').hidden=!on;
    root.querySelectorAll('[data-ce-view]').forEach(b=>b.setAttribute('aria-pressed',String((b.dataset.ceView==='cutaway')===on)));
    if(on){
      sceneHelp();schedule3d();
      if(!sizeObserver&&typeof ResizeObserver==='function'){
        sizeObserver=new ResizeObserver(()=>{if(shown3d)schedule3d();});
        sizeObserver.observe(root.querySelector('.ce3d-space'));
      }
    } else {stop3d();if(sizeObserver){sizeObserver.disconnect();sizeObserver=null;}}
  }
  function turn3d(dx,dy){
    yaw+=dx;
    yaw=Math.atan2(Math.sin(yaw),Math.cos(yaw));
    pitch=Math.max(-1.08,Math.min(1.08,pitch+dy));
    schedule3d();
  }
  function dragStart(e) {
    if(!shown3d||!e.target.matches('.ce3d-space')||(e.pointerType==='mouse'&&e.button!==0))return;
    e.target.setPointerCapture(e.pointerId);
    drag3d={id:e.pointerId,x:e.clientX,y:e.clientY};
  }
  function dragMove(e){
    if(!drag3d||drag3d.id!==e.pointerId)return;
    turn3d((e.clientX-drag3d.x)*.012,e.pointerType==='touch'?0:(e.clientY-drag3d.y)*.009);
    drag3d.x=e.clientX;drag3d.y=e.clientY;
  }
  function dragEnd(e){if(drag3d?.id===e.pointerId)drag3d=null;}
  // Original schematic micrographs, drawn as selectable layers. Marker numbers are not baked into artwork.
  function diagram(plant) {
    const id=plant?'ce-leaf-':'ce-animal-';
    const paint=name=>'url(#'+id+name+')';
    const body=plant?'M55 43Q59 32 77 33L245 30Q268 31 274 50L286 163Q290 184 266 190L67 196Q46 195 42 174L47 63Q47 48 55 43Z':'M47 95C53 61 88 42 129 47C163 52 180 29 216 45C266 65 287 109 275 147C260 186 219 206 173 195C133 184 97 211 61 184C35 161 29 120 47 95Z';
    const wall='M46 36Q57 24 77 25L244 22Q276 22 283 48L295 161Q302 191 268 199L66 205Q38 202 34 177L39 62Q39 46 46 36Z';
    const defs=`<defs>
      <linearGradient id="${id}paper" x2="0" y2="1"><stop stop-color="${plant?'#f2f5e2':'#eef4f7'}"/><stop offset="1" stop-color="${plant?'#e5ebcb':'#e0e8ee'}"/></linearGradient>
      <radialGradient id="${id}cyto" cx=".43" cy=".42" r=".76"><stop stop-color="${plant?'#eff3b8':'#ffeecd'}"/><stop offset=".7" stop-color="${plant?'#d3e1a0':'#eacce0'}"/><stop offset="1" stop-color="${plant?'#aec483':'#d3aebe'}"/></radialGradient>
      <linearGradient id="${id}rim"><stop stop-color="#315848"/><stop offset=".4" stop-color="#719e61"/><stop offset=".65" stop-color="#adc791"/><stop offset="1" stop-color="#4f7858"/></linearGradient>
      <radialGradient id="${id}nucleus" cx=".38" cy=".3" r=".7"><stop stop-color="#efd4ff"/><stop offset=".58" stop-color="#ae83cf"/><stop offset="1" stop-color="#79569f"/></radialGradient>
      <radialGradient id="${id}nucleolus" cx=".32" cy=".25"><stop stop-color="#c79ae2"/><stop offset="1" stop-color="#634784"/></radialGradient>
      <linearGradient id="${id}mito" x2=".7" y2="1"><stop stop-color="#ffdf9e"/><stop offset=".47" stop-color="#e8a46c"/><stop offset="1" stop-color="#c27054"/></linearGradient>
      <linearGradient id="${id}chl" x2=".78" y2="1"><stop stop-color="#d4e78c"/><stop offset=".36" stop-color="#97c96b"/><stop offset="1" stop-color="#4e8f57"/></linearGradient>
      <radialGradient id="${id}vac" cx=".33" cy=".29" r=".76"><stop stop-color="#e1faf4"/><stop offset=".66" stop-color="#91d5db"/><stop offset="1" stop-color="#5aa2b9"/></radialGradient>
      <pattern id="${id}fiber" width="7" height="7" patternUnits="userSpaceOnUse"><path d="M-2 6 6-2M1 10 10 1" stroke="#e2edba" stroke-width=".6" stroke-opacity=".7"/></pattern>
      <pattern id="${id}grid" width="10" height="10" patternUnits="userSpaceOnUse"><path d="M10 0H0V10" fill="none" stroke="#617b6c" stroke-width=".45" stroke-opacity=".3"/></pattern>
      <clipPath id="${id}clip"><path d="${body}"/></clipPath>
    </defs>`;
    const marker=(i,x,y,tx,ty)=>`<g class="ce-marker" aria-hidden="true"><path d="M${x} ${y}L${tx} ${ty}" fill="none" stroke="#365367" stroke-width="1.3"/><circle cx="${tx}" cy="${ty}" r="1.7" fill="#304b5e"/><g transform="translate(${x} ${y})"><circle r="20" fill="#000" fill-opacity="0" pointer-events="all"/><circle class="ce-badge" r="11" fill="#274856" stroke="#fff1c7" stroke-width="1.7"/><text y="4" text-anchor="middle" fill="#fffdf4" font-size="13" font-weight="bold">${i+1}</text><circle class="ce-marker-outer" r="14.5" fill="none"/></g></g>`;
    const group=(i,art)=>`<g data-cell-part="${i}" class="ce-art" aria-hidden="true">${art}</g>`;
    const pin=(i,x,y,tx,ty)=>`<g data-cell-part="${i}" class="ce-part ce-pin" role="button" tabindex="0" aria-label="${plant?'Plant':'Animal'} cell, ${question<0?parts[i][0]:'part '+(i+1)}">${marker(i,x,y,tx,ty)}</g>`;
    const cytoMarks = Array.from({length:54},(_,i)=>{const x=43+((i*89+23)%242),y=43+((i*51+43)%153);return `<path d="M${x} ${y}q${i%2?3:-3} ${i%3-1} ${i%3===1?5:-4} 1" stroke="${i%2?'#fff3d2':'#777373'}" stroke-opacity="${i%2?.55:.22}" stroke-width="${i%3===0?1.15:.65}"/>`;}).join('');
    const membrane=`<path d="${body}" fill="none" stroke="#2b697a" stroke-width="4.8"/><path d="${body}" fill="none" stroke="#8dd1cf" stroke-width="2" stroke-dasharray="1 1.85"/>`;
    const wallArt=`<path d="${wall} ${body}" fill-rule="evenodd" fill="${paint('rim')}" stroke="#41654f" stroke-width="1.2"/><path d="${wall} ${body}" fill-rule="evenodd" fill="${paint('fiber')}"/>`;
    const nucleus=(x,y)=>`<g transform="translate(${x} ${y})"><path d="M-26 5C-31-10-15-26 4-24C20-24 31-12 30 2C29 18 15 26 1 25C-11 24-23 18-26 5Z" fill="${paint('nucleus')}" stroke="#684c87" stroke-width="2.2"/><path d="M-23 5C-27-9-14-22 4-21C18-21 28-11 27 2C27 16 14 23 0 22C-11 22-21 15-23 5Z" fill="none" stroke="#d1aee3" stroke-width="1.15" stroke-dasharray="3 1.1"/><path d="M-16 2q5-8 11-4m-9 12q7-3 10 3m1-28q5 2 11 0m8 3q3 5 1 9m1 5q6 2 1 12M-15-10l4-3m16 30 6-4" fill="none" stroke="#735491" opacity=".7" stroke-width="1.1"/><ellipse class="ce-nucleolus" cx="4" cy="1" rx="9.3" ry="7.5" fill="${paint('nucleolus')}" stroke="#664584" stroke-width=".8"/><ellipse cx="1" cy="-2" rx="2.5" ry="1.2" fill="#efccf8" opacity=".58"/><path d="M-15-16q9-5 16-4" fill="none" stroke="#fff0fb" stroke-opacity=".72" stroke-width="1.3"/></g>`;
    const mito=(x,y,a,s=1)=>`<g transform="translate(${x} ${y}) rotate(${a}) scale(${s})"><path d="M-23 0C-23-8-15-12-7-10C5-7 10-12 19-8C31-4 27 6 20 9C10 14 5 6-5 8C-13 11-22 8-23 0Z" fill="${paint('mito')}" stroke="#955341" stroke-width="1.7"/><path d="M-19 0C-19-7-11-9-6-6C1-3 8-9 17-5C26-4 24 4 20 6C12 9 6 3-4 5C-10 8-18 6-19 0Z" fill="none" stroke="#f8d397" stroke-width="1.15"/><path class="ce-cristae" d="M-16 2q4-10 7-2t6 0t7 0t7 0t6 1t5-2" fill="none" stroke="#9b5144" stroke-width="1.65" stroke-linecap="round"/></g>`;
    // The flattened disks in each granum are thylakoids. Connecting
    // membranes run through the lighter stroma rather than floating as loose dots.
    const granum=(x,y,discs)=>'<g class="ce-granum" transform="translate('+x+' '+y+')">'+
      Array.from({length:discs},(_,i)=>'<ellipse cx="0" cy="'+(-1.67*i)+'" rx="3.8" ry="1.52"/>').join('')+'</g>';
    const chloro=(x,y,a,s=1)=>`<g transform="translate(${x} ${y}) rotate(${a}) scale(${s})"><ellipse rx="23" ry="11" fill="${paint('chl')}" stroke="#3b7857" stroke-width="1.8"/><ellipse rx="20.5" ry="8.5" fill="none" stroke="#ddeb9a" stroke-width=".9"/><path class="ce-lamellae" d="M-17 3Q-9 5-5 2T3 1T11 3L17 0M-8 0Q-3-5 4-3T13-1" fill="none" stroke="#347851" stroke-width="1.05"/><g class="ce-thylakoids" fill="#43764a" stroke="#d8eba8" stroke-width=".52">${granum(-12,2,3)+granum(-2,4,4)+granum(8,1,3)+granum(15,4,2)}</g></g>`;
    const dots=(x,y)=>[[0,0],[6,-2],[11,2],[17,-3],[23,1],[4,5],[10,7],[18,5],[26,6],[15,11],[24,12]].map(([a,b],i)=>`<circle cx="${x+a}" cy="${y+b}" r="${1.38+i%3*.23}" fill="${i%2?'#65476d':'#745274'}" stroke="#f6dddc" stroke-width=".32"/>`).join('');
    const vac=(x,y,rx,ry)=>`<g><ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${paint('vac')}" stroke="#4a849c" stroke-width="1.7"/><path d="M${x-rx*.61} ${y-1}q${rx*.24} ${-ry*.65} ${rx*.78} ${-ry*.64}" fill="none" stroke="#e3fbf6" stroke-width="1.6" stroke-linecap="round"/></g>`;
    const largeVac=`<path d="M112 70Q131 58 154 63C181 68 216 61 237 77C250 88 253 113 241 131C226 153 192 164 158 159C128 155 107 167 93 144C87 134 89 122 96 113C104 104 97 84 112 70Z" fill="${paint('vac')}" stroke="#3e8d9e" stroke-width="2.5"/><path d="M118 73Q135 65 153 69C178 74 214 66 233 81C245 91 246 113 234 129C220 147 190 157 162 152C134 148 112 157 100 140" fill="none" stroke="#c0efed" opacity=".75" stroke-width="1.5"/><path d="M114 95q1-13 15-18m76 67q13-4 21-11" fill="none" stroke="#f0ffff" stroke-opacity=".8" stroke-width="2.6" stroke-linecap="round"/><g fill="none" stroke="#d9f7f5" opacity=".8"><circle cx="203" cy="96" r="3"/><circle cx="194" cy="100" r="1.7"/><circle cx="213" cy="91" r="1.4"/></g>`;
    const captions=plant?['Leaf cell','Rigid wall · large central vacuole']:['Animal cell','Flexible outer membrane'];
    const pointData=plant?[[0,107,209,74,140],[1,262,17,262,34],[2,59,63,67,77],[3,187,191,183,168],[4,245,202,248,173],[5,177,106,177,106],[6,23,128,39,124],[7,128,33,128,51]]:[[0,152,122,144,111],[1,258,27,244,62],[2,30,106,62,95],[3,165,201,165,170],[4,197,52,194,73],[5,251,105,233,97]];
    return `<figure class="ce-figure ${plant?'ce-leaf-figure':'ce-animal-figure'}"><figcaption>${captions[0]}</figcaption><p class="ce-figure-note">${question<0?captions[1]:'Select a numbered feature'}</p><div class="ce-optic"><svg viewBox="0 0 320 230" aria-label="${plant?'Plant':'Animal'} cell model">${defs}<rect x="1" y="1" width="318" height="228" rx="11" fill="${paint('paper')}" stroke="#b4c2b4"/><rect x="9" y="9" width="302" height="212" rx="7" fill="${paint('grid')}" stroke="#829e8b" stroke-width=".5"/><path d="M15 25V15H25M295 15h10v10M15 205v10h10m270 0h10v-10" fill="none" stroke="#829e8b" stroke-width="1"/>
      <ellipse cx="160" cy="193" rx="125" ry="16" fill="#61766a" opacity=".15"/>
      ${plant?group(6,wallArt):''}
      ${group(2,`<path d="${body}" fill="${paint('cyto')}"/><g clip-path="url(#${id}clip)" fill="none">${cytoMarks}</g>`)}
      ${group(1,membrane)}
      ${group(5,plant?largeVac:vac(231,96,15,12)+vac(81,112,12,9))}
      ${group(0,plant?nucleus(74,132):nucleus(145,108))}
      ${group(3,plant?mito(178,174,-12,.86)+mito(260,67,75,.63):mito(166,170,-7)+mito(71,146,79,.72)+mito(221,147,-22,.69))}
      ${group(4,plant?dots(235,169):dots(179,72))}
      ${plant?group(7,chloro(126,49,4,.89)+chloro(267,132,77,.87)+chloro(96,172,-8,.9)):''}
      ${pointData.map(p=>pin(...p)).join('')}</svg></div>${question<0?'<p class="ce-inline" data-ce-inline aria-hidden="true"><strong>Quick look</strong><span>Tap a numbered part.</span></p>':''}</figure>`;
  }
  function render() {
    activeInline=null;
    const studying = question < 0;
    const threeRoom='<div class="ce-viewbar" role="group" aria-label="Cell view"><button type="button" aria-pressed="true" data-ce-view="flat">2D labeled diagrams</button><button type="button" aria-pressed="false" data-ce-view="cutaway">3D cutaway</button></div>';
    const cutaway='<div class="ce-three" hidden><div><div class="ce3d-species" role="group" aria-label="Choose a 3D specimen"><button type="button" data-ce3d-kind="plant" aria-pressed="true">Plant cell</button><button type="button" data-ce3d-kind="animal" aria-pressed="false">Animal cell</button></div><figure class="ce3d-stage" style="margin:0"><div class="ce3d-top"><span>Panther Academy · Depth stage</span><b data-ce3d-viewstate>Intact exterior</b></div><div class="ce3d-glass"><canvas width="720" height="326" class="ce3d-space" tabindex="0" aria-label="3D cell model. Use the direction buttons or keyboard arrows to rotate.">Interactive model unavailable. Use 2D labeled diagrams to explore cell parts.</canvas></div><figcaption class="ce3d-caption">Drag to turn, or use the turn buttons. On a keyboard, focus the model and use the arrow keys.</figcaption></figure><div class="ce3d-tools" role="group" aria-label="Rotate or open the specimen"><button type="button" data-ce3d-turn="-1">← Turn left</button><button type="button" data-ce3d-turn="1">Turn right →</button><button type="button" data-ce3d-reset>Reset view</button><button type="button" data-ce3d-peel aria-pressed="false">Peel back outer layer</button></div></div><aside class="ce3d-readout"><h4>What am I seeing?</h4><p data-ce3d-summary aria-live="polite"></p><p><small>Learning model; colors and sizes are simplified. Open the 2D diagrams for names and jobs of all the parts.</small></p></aside></div>';
    root.innerHTML = `<style>
      .ce{color:#233d4b;background:radial-gradient(ellipse at top left,#f7f9f0,#e5ede9);border:2px solid #859b85;border-radius:18px;padding:clamp(12px,3vw,26px);max-width:1000px;margin:auto}
      .ce button{min-height:44px;border:1px solid #8b9e88;border-radius:9px;background:#fbfdff;color:#273f4b;padding:7px 11px;font:inherit;cursor:pointer}
      .ce button[aria-pressed=true]{background:#214f59;color:#fffdf4}.ce :focus-visible{outline:3px solid #8d6217;outline-offset:2px}
      .ce h3,.ce p,.ce figcaption{color:#233d4b;margin:0 0 7px}.ce h3,.ce figcaption{font-family:Georgia,serif}
      .ce h3{font-size:clamp(23px,3vw,33px)}.ce .ce-kicker{margin-bottom:0;letter-spacing:.13em;text-transform:uppercase;font-weight:750;font-size:11px;color:#45645e}
      .ce-models{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,248px),1fr));gap:10px;margin:12px 0}
      .ce figure{border:1px solid #acbaaa;border-radius:13px;background:#fafcf4;margin:0;padding:8px 8px 9px;box-shadow:0 4px 12px #38514914}
      .ce figure.ce-animal-figure{background:#f4f8fb;border-color:#adbfcb}
      .ce figcaption{text-align:center;font-weight:bold;font-size:1.08em;margin-bottom:0}.ce .ce-figure-note{margin-bottom:5px;text-align:center;font-size:.78rem;color:#3d5960}
      .ce svg{display:block;width:100%;height:auto;max-height:285px}.ce-part,.ce-art{cursor:pointer}.ce-marker text{pointer-events:none}
      .ce-art[aria-pressed=true]{filter:drop-shadow(0 0 1.4px #592e60) drop-shadow(0 0 2px #fff0bd)}
      .ce-pin[aria-pressed=true] .ce-badge{fill:#633b71}.ce-pin[aria-pressed=true] .ce-marker-outer,.ce-pin:focus .ce-marker-outer{stroke:#633b71;stroke-width:2.4;stroke-dasharray:4 1.5}
      .ce-pin[aria-pressed=true] .ce-marker>path{stroke:#633b71;stroke-width:2}
      .ce-picks{display:flex;flex-wrap:wrap;gap:6px}.ce-detail{border-left:4px solid #497a72;padding:8px 12px;background:#f7faf0;border-radius:0 7px 7px 0;margin:10px 0}.ce button[hidden]{display:none}
      .ce-art[aria-hidden=true]{outline:none}
      /* The academy comparison microscope: machined rims, optical plates and an independent live readout. */
      .ce{--lens-light:#b8cfff;--instrument-edge:#7d709d;position:relative;color:#f8f2ff;background:radial-gradient(ellipse at 34% -20%,#584d7e 0%,#25233d 48%,#191b2d 100%);border-color:#81739a;box-shadow:inset 0 1px #cbb7eb35,0 8px 19px #10101b30;text-align:left}
      .ce h3,.ce p,.ce figcaption,.ce .ce-kicker{color:inherit}
      .ce .ce-kicker{color:#d2c4ef;letter-spacing:.16em;font-size:.67rem}
      .ce-intake{display:flex;justify-content:space-between;align-items:end;gap:10px 16px;flex-wrap:wrap;margin-bottom:.8rem}
      .ce-intake p{margin:.24rem 0 0}
      .ce-intake p:not(.ce-kicker){font-size:.92rem;color:#f2ecfb}
      .ce-microscope{display:grid;grid-template-columns:minmax(0,1fr) minmax(190px,.55fr);gap:10px;align-items:start}
      .ce-deck{min-width:0;border-radius:14px;padding:10px;background:linear-gradient(155deg,#413a55,#1b192c 72%);border:1px solid var(--instrument-edge);box-shadow:inset 0 0 0 3px #161929,0 4px 0 #141422}
      .ce-engraving{display:flex;justify-content:space-between;align-items:center;gap:.75rem;margin:.2rem 0 .5rem;padding:0 .3rem;color:#ede4fc;font-size:.65rem;font-weight:800;letter-spacing:.1em;text-transform:uppercase}
      .ce-engraving span:last-child{white-space:nowrap;color:#c9daff}
      .ce-engraving span:last-child::before{content:'';display:inline-block;vertical-align:.08em;width:.48em;height:.48em;margin-right:.38em;border-radius:50%;background:var(--lens-light);box-shadow:0 0 7px #a5aaff}
      .ce-models{grid-template-columns:repeat(2,minmax(0,1fr));margin:0;gap:7px}
      .ce figure.ce-figure{border-radius:13px;margin:0;padding:7px;border:1px solid #847387;background:linear-gradient(140deg,#393447,#272635 60%,#454055);box-shadow:inset 0 0 0 2px #151728,0 3px 0 #151522;min-width:0}
      .ce .ce-figure figcaption{color:#fff1d3}
      .ce .ce-figure .ce-figure-note{color:#ebe4f4;min-height:1.15em}
      .ce .ce-optic{border-radius:17px;background:linear-gradient(130deg,#cab68d,#4d3d61 24%,#93809f 57%,#3b3148);border:1px solid #877b97;padding:5px;box-shadow:inset 0 0 0 2px #312537,0 0 15px #b8b7fa32}
      .ce .ce-optic svg{border-radius:12px;background:#d9eedb}
      .ce .ce-readout{display:grid;gap:.52rem;padding:9px 0 0;min-width:0}
      .ce .ce-detail{margin:0;min-height:104px;border:1px solid #bca1d5;border-inline-start:4px solid #e5c0ff;border-radius:11px;padding:12px;background:linear-gradient(145deg,#fbf2ff,#e9e4f5);color:#251c39;box-shadow:0 4px 12px #14111e60;font-size:.94rem;line-height:1.48}
      .ce .ce-detail::before{content:'SPECIMEN READOUT';display:block;font-size:.65rem;letter-spacing:.12em;font-weight:850;color:#553973;margin-bottom:.37em}
      .ce .ce-detail[data-ce-active=true]{border-inline-start-color:#8151b5;box-shadow:0 0 16px #bc9ce030,0 4px 12px #14111e40}
      .ce .ce-picks{border-top:1px solid #9080ae88;padding-top:.75rem;margin-top:.9rem;gap:6px}
      .ce button{min-width:44px;border-color:#ab99bd;background:#342c4a;color:#fff6e7;box-shadow:0 2px 0 #141422}
      .ce button[aria-pressed=true],.ce button[data-ce-next]:not([hidden]){background:#e6cbf8;color:#261b38;border-color:#e6cbf8}
      .ce :focus-visible{outline-color:#ffe2a7}
      .ce-art[aria-pressed=true]{filter:drop-shadow(0 0 1.4px #492461) drop-shadow(0 0 3px #fff2c4) drop-shadow(0 0 5px #aa75e8)}
      .ce-pin[aria-pressed=true] .ce-badge{fill:#683c84;stroke:#fff4d7;stroke-width:2.4}
      .ce-pin[aria-pressed=true] .ce-marker-outer,.ce-pin:focus .ce-marker-outer{stroke:#754395;stroke-width:2.6}
      .ce .ce-pin:focus{outline:none}.ce .ce-pin:focus-visible .ce-marker-outer{stroke:#47295f;stroke-dasharray:none;stroke-width:3.1;filter:drop-shadow(0 0 1px #fff6be)}
      .ce .ce-foot{padding-top:.5rem;color:#ddd4e8;font-size:.85rem}
      /* Keep all numbered pins at full contrast; only unselected tissue recedes. */
      .ce-study svg:has(.ce-art[aria-pressed=true]) .ce-art[aria-pressed=false]{opacity:.78}
      .ce-study .ce-art[aria-pressed=true] .ce-thylakoids{fill:#2c653c;stroke:#fff5a8;stroke-width:.84}
      .ce-study .ce-art[aria-pressed=true] .ce-lamellae{stroke:#e0efa0;stroke-width:1.25}
      .ce-study .ce-art[aria-pressed=true] .ce-cristae{stroke:#75283f;stroke-width:2}
      .ce-study .ce-art[aria-pressed=true] .ce-nucleolus{stroke:#ffe8b5;stroke-width:1.45}
      .ce .ce-inline{display:none}
      @media(max-width:500px){
        .ce .ce-inline{display:flex;flex-direction:column;justify-content:center;min-height:5em;margin:6px 0 0;padding:5px 8px;border-radius:8px;border:1px solid #867395;background:#332b46;color:#f0e7f7;font-size:.77rem;line-height:1.26;overflow-wrap:anywhere}
        .ce .ce-inline strong{display:block;color:#ead7ff}
        .ce .ce-inline.is-filled{border-color:#dbaef8;background:#e9d9f6;color:#2c2140}
        .ce .ce-inline.is-filled strong{color:#432864}
        .ce .ce-flat.ce-study .ce-detail{min-height:10.5em}
      }
      @media(max-width:855px){.ce-microscope{grid-template-columns:minmax(0,1fr)}.ce .ce-readout{padding-top:0}.ce .ce-detail{min-height:0}}
      @media(max-width:500px){.ce-models{grid-template-columns:minmax(0,1fr)}.ce .ce-optic svg{max-height:260px}.ce .ce-figure .ce-figure-note{min-height:0}}
      .ce-flat[hidden],.ce-three[hidden]{display:none!important}
      .ce-viewbar{display:flex;flex-wrap:wrap;gap:6px;margin:.1rem 0 .75rem}
      .ce-viewbar button{font-weight:750}
      .ce-three{display:grid;grid-template-columns:minmax(0,1fr) minmax(182px,.38fr);gap:.7rem;align-items:start}
      .ce .ce3d-stage{background:linear-gradient(145deg,#343447,#211e34 58%,#272b3c);border:1px solid #837a9d;border-radius:14px;padding:8px;min-width:0;box-shadow:inset 0 0 0 2px #17182a,0 4px 0 #131421}
      .ce3d-top{display:flex;justify-content:space-between;flex-wrap:wrap;gap:.3rem .65rem;margin:.15rem .3rem .5rem;color:#e9d9ff;font-size:.67rem;font-weight:850;letter-spacing:.12em;text-transform:uppercase}
      .ce3d-top b{color:#bfe8dd}
      .ce3d-glass{overflow:hidden;position:relative;border:1px solid #7b7da8;border-radius:9px;background:radial-gradient(ellipse at 36% 44%,#414469aa,transparent 69%),linear-gradient(#17172a,#101627);box-shadow:inset 0 0 12px #0a0d1d,0 0 12px #8a88eb22}
      .ce3d-glass::before{content:'';position:absolute;inset:0;pointer-events:none;background-image:linear-gradient(#a5afe315 1px,transparent 1px),linear-gradient(90deg,#a5afe315 1px,transparent 1px);background-size:22px 22px}
      .ce .ce3d-space{display:block;position:relative;width:100%;height:auto;aspect-ratio:720 / 326;cursor:grab;touch-action:pan-y}
      .ce .ce3d-space:active{cursor:grabbing}
      .ce .ce3d-space:focus-visible{outline-offset:-5px}
      .ce .ce3d-caption{padding:.5rem .3rem .1rem;color:#efe6f7;font:400 .8rem/1.38 system-ui,sans-serif;text-align:left}
      .ce3d-readout{padding:10px;border-radius:11px;background:linear-gradient(135deg,#faf2ff,#e8e6f8);color:#271b3d;border:1px solid #c1acd6;box-shadow:0 3px 0 #151422;min-width:0}
      .ce3d-readout h4{margin:.02em 0 .36em;font-family:Georgia,serif;font-size:1.12rem;color:#322149}
      .ce .ce3d-readout p{color:#302542;line-height:1.45;font-size:.91rem}
      .ce3d-tools{display:flex;gap:6px;flex-wrap:wrap;margin:.7rem 0 .15rem}
      .ce3d-tools button,.ce3d-species button{font-size:.86rem}
      .ce3d-species{display:flex;gap:6px;flex-wrap:wrap;margin:.2rem 0 .7rem}
      .ce [data-ce3d-peel]{background:#e2caf7;border-color:#e2caf7;color:#281c3a;font-weight:800}
      .ce [data-ce3d-peel][aria-pressed=true]{border-color:#b295d3;background:#342a4b;color:#f9ecff}
      @media(max-width:855px){.ce-three{grid-template-columns:minmax(0,1fr)}}
      @media(max-width:500px){.ce3d-top{font-size:.6rem;letter-spacing:.09em}.ce3d-tools{gap:5px}.ce3d-readout{padding:8px}}
      </style>`+
      '<section class="ce" aria-label="Cell explorer"><div class="ce-intake"><div><p class="ce-kicker">Panther Academy · Optical Laboratory</p><h3>Comparison microscope</h3><p class="ce-intro">'+(studying?'Compare a leaf cell and an animal cell. Choose a numbered part to see its job.':'Question '+(question+1)+' of '+quiz.length+' · '+quiz[question][1])+'</p></div><button type="button" data-ce-toggle>'+(studying?'Try the no-label quiz':'Return to explore')+'</button></div>'+(studying?threeRoom:'')+'<div class="ce-flat'+(studying?' ce-study':'')+'"><div class="ce-microscope"><div class="ce-deck"><div class="ce-engraving" aria-hidden="true"><span>Dual specimen deck</span><span>Optics ready</span></div><div class="ce-models">'+diagram(true)+diagram(false)+'</div></div><div class="ce-readout"><div class="ce-detail" role="status" aria-atomic="true"></div><button type="button" data-ce-next hidden></button></div></div><div class="ce-picks" aria-label="Cell parts">'+parts.map(([name],i)=>'<button type="button" data-cell-part="'+i+'">'+(studying?(i+1)+' · '+name:'Part '+(i+1))+'</button>').join('')+'</div></div>'+(studying?cutaway:'')+'<p class="ce-foot"><small>Schematic models · colors and sizes are simplified.</small></p></section>';
    feedback(studying?parts[selected].join(' · '):'Choose a numbered part.');
  }
  function feedback(message) {
    const detail=root.querySelector('.ce-detail');
    detail.textContent=message;
    detail.setAttribute('data-ce-active',String(selected>=0));
    root.querySelectorAll('[data-cell-part]').forEach(el=>el.setAttribute('aria-pressed',String(Number(el.dataset.cellPart)===selected)));
  }
  // This brief visual copy stays with the figure on phones. Only the full
  // explanation is a live region, so a selection is not announced twice.
  function updateInline(target){
    const copy=target.closest('.ce-figure')?.querySelector?.('[data-ce-inline]');
    if(activeInline&&activeInline!==copy){
      activeInline.firstElementChild.textContent='Quick look';
      activeInline.lastElementChild.textContent='Tap a numbered part.';
      activeInline.classList.remove('is-filled');
    }
    activeInline=copy;
    if(copy){
      copy.firstElementChild.textContent=parts[selected][0];
      copy.lastElementChild.textContent=quickJobs[selected];
      copy.classList.add('is-filled');
    }
  }
  function click(event) {
    const toggle=event.target.closest('[data-ce-toggle]'), next=event.target.closest('[data-ce-next]');
    if(toggle || next){
      if(shown3d)showCe3d(false);
      question=toggle?(question<0?0:-1):(question+1===quiz.length?-1:question+1);
      selected=question<0?0:-1; solved=false; render();
      root.querySelector(question<0?'[data-ce-toggle]':'.ce-picks button').focus(); return;
    }
    const view=event.target.closest('[data-ce-view]');
    if(view){if(question<0)showCe3d(view.dataset.ceView==='cutaway');return;}
    if(shown3d){
      const kind=event.target.closest('[data-ce3d-kind]'),turn=event.target.closest('[data-ce3d-turn]');
      if(kind){species=kind.dataset.ce3dKind;sceneHelp();schedule3d();}
      else if(turn)turn3d(Number(turn.dataset.ce3dTurn)*.32,0);
      else if(event.target.closest('[data-ce3d-reset]')){yaw=-.36;pitch=.27;schedule3d();}
      else if(event.target.closest('[data-ce3d-peel]')){
        peeled=!peeled;
        if(peeled){yaw=Math.max(-.55,Math.min(.55,yaw));pitch=Math.max(-.3,Math.min(.35,pitch));}
        sceneHelp();schedule3d();
      }
      return;
    }
    const target=event.target.closest('[data-cell-part]');
    if(!target || solved)return;
    selected=Number(target.dataset.cellPart);
    if(question<0){updateInline(target);feedback(parts[selected].join(' · '));return;}
    solved=selected===quiz[question][0];
    feedback(solved?'Correct! '+parts[selected].join(' · '):'Try again. '+quiz[question][1]);
    if(solved){const advance=root.querySelector('[data-ce-next]');advance.hidden=false;advance.textContent=question===quiz.length-1?'Finish quiz':'Next question';advance.focus();}
  }
  function key(event){
    if(shown3d&&event.target.matches('.ce3d-space')){
      const directions={ArrowLeft:[-.22,0],ArrowRight:[.22,0],ArrowUp:[0,.15],ArrowDown:[0,-.15]};
      if(directions[event.key]){event.preventDefault();turn3d(...directions[event.key]);}
      return;
    }
    if(event.target.matches('g.ce-pin[data-cell-part]') && (event.key==='Enter'||event.key===' ')){event.preventDefault();click(event);}
  }
  const input=[['click',click],['keydown',key],['pointerdown',dragStart],['pointermove',dragMove],
               ['pointerup',dragEnd],['pointercancel',dragEnd],['lostpointercapture',dragEnd]];
  for(const [event,listener] of input)root.addEventListener(event,listener);
  render();
  return ()=>{for(const [event,listener] of input)root.removeEventListener(event,listener);stop3d();if(sizeObserver)sizeObserver.disconnect();};
}
// Explorations are visit-local and independent of quiz, profile and badge saves.
