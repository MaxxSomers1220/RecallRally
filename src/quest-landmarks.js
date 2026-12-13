// The ten stops on the trail to Rigby. Dimensions are local to each island,
// with the foot of each landmark at y = 0 and the entrance facing +z.
function buildQuestLandmark(T, index) {
  const root = new T.Group();
  const ink=0x32264a, wood=0x7f422a, oak=0xb46235, slate=0x405070, gold=0xf6b537,
        brass=0xb96927, cream=0xffe7b0, ivory=0xfff4d8, jade=0x147264, mint=0x69bd5f,
        red=0xd53f31, teal=0x117e95, blue=0x304b9e, pink=0xeb537e, plum=0x5b308c,
        light=0xffdf76, ice=0x75f8ff, lilac=0xedafff;
  const materials = new Map();
  function mesh(geometry,x,y,z,color) {
    if (!materials.has(color)) {
      const Material=[light,ice,lilac].includes(color) ? T.MeshBasicMaterial : T.MeshStandardMaterial;
      materials.set(color,new Material({color}));
    }
    const m = new T.Mesh(geometry,materials.get(color));
    m.position.set(x,y,z);
    root.add(m);
    return m;
  }
  const box=(x,y,z,w,h,d,c)=>mesh(new T.BoxGeometry(w,h,d),x,y,z,c);
  const drum=(x,y,z,r,h,c,top=r,n=12)=>mesh(new T.CylinderGeometry(top,r,h,n),x,y+h/2,z,c);
  function oval(x,y,z,w,h,d,c,n=10) {
    const m=mesh(new T.SphereGeometry(1,n,6),x,y,z,c);
    m.scale.set(w,h,d);
    return m;
  }
  function stone(x,y,z,w,h,d,c) {
    const m=mesh(new T.IcosahedronGeometry(1),x,y,z,c);
    m.scale.set(w,h,d);
    return m;
  }
  function rod(a,b,r,c,tip=r,n=7) {
    const axis=new T.Vector3().subVectors(b,a);
    const m=drum(0,0,0,r,axis.length(),c,tip,n);
    m.position.lerpVectors(a,b,.5);
    m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),axis.normalize());
    return m;
  }
  const v=(x,y,z)=>new T.Vector3(x,y,z);
  function stack(x,y,z,sections,n) {
    for(const [base,top,h,c] of sections) {
      drum(x,y,z,base,h,c,top,n);
      y+=h;
    }
  }
  function relief(x,y,z,points,depth,color,bevel=0) {
    const shape=new T.Shape();
    shape.moveTo(...points[0]);
    for(const p of points.slice(1)) shape.lineTo(...p);
    shape.closePath();
    return mesh(new T.ExtrudeGeometry(shape,{depth,bevelEnabled:!!bevel,
      bevelThickness:bevel,bevelSize:bevel,bevelSegments:1}),x,y,z,color);
  }
  const sides=[-1,1], tau=Math.PI*2;
  function around(count,fn) {
    for(let i=0;i<count;i++) fn(Math.sin(tau*i/count),Math.cos(tau*i/count),i);
  }

  // Deep arches with raised frames and mullions, also used for the portals.
  function arch(x,y,z,w,h,fill,frame=gold,angle=0) {
    const sin=Math.sin(angle),cos=Math.cos(angle);
    for(const inset of [0,w*.12]) {
      const r=w/2-inset, curve=[[-r,0],[r,0]];
      for(let i=0;i<=8;i++) curve.push([r*Math.cos(i*Math.PI/8),h-w*.52+r*Math.sin(i*Math.PI/8)]);
      const distance=inset ? .09 : -.04;
      relief(x+sin*distance,y,z+cos*distance,curve,.14,inset ? fill : frame).rotation.y=angle;
    }
    box(x+sin*.25,y+h*.43,z+cos*.25,w*.065,h*.85,.07,frame).rotation.y=angle;
    box(x+sin*.25,y+h*.59,z+cos*.25,w*.8,h*.045,.07,frame).rotation.y=angle;
  }
  function windows(x,y,z,r,w,h,fill=light,frame=gold) {
    for(const angle of [-1.06,0,1.06])
      arch(x+r*Math.sin(angle),y,z+r*Math.cos(angle),w,h,fill,frame,angle);
  }
  function stairs(x,z,w,c=cream,height=.72) {
    for(let i=0;i<4;i++) {
      const h=height*(1-i*.245);
      box(x,h*.5,z+i*.39,w+i*.16,h,.54,c);
    }
  }
  function flag(x,y,z,c) {
    drum(x,y,z,.055,1.48,brass);
    relief(x,y+1.36,z,[[0,0],[1.29,-.21],[.92,-.41],[1.28,-.7],[0,-.54]],.06,c);
    oval(x,y+1.49,z,.12,.15,.12,gold,6);
  }
  function book(x,y,z,s) {
    for(const side of sides) {
      for(const [offset,c] of [[0,red],[.14,cream]]) {
        const page=box(x+side*s*.48,y+s*offset,z,s*(offset ? .93 : 1.06),s*.14,s*1.37,c);
        page.rotation.set(.64,0,side*.24);
      }
      for (const d of [-.3,0,.3]) {
        const line=box(x+side*s*.48,y+s*(.27-d*.6),z+s*(.1+d*.8),s*.52,.04,s*.07,brass);
        line.rotation.set(.64,0,side*.24);
      }
    }
  }

  // A common architectural language for the two royal houses.
  function tower(x,z,r,h,roof,wall,tiles,glass) {
    stack(x,0,z,[[r*1.16,r,.66,slate],[r,r,h-1,wall],[r,r*1.15,.2,brass],[r*1.15,r*1.15,.14,gold],
      [r*1.31,r*.88,roof*.18,tiles],[r*.91,r*.88,.1,gold],[r*.88,r*.48,roof*.39,tiles],
      [r*.51,r*.46,.1,gold],[r*.46,.06,roof*.43,tiles]]);
    windows(x,h-r*1.92,z,r*.965,r*.71,r*1.37,glass,glass===light ? brass : gold);
    oval(x,h+roof+.24,z,r*.16,r*.22,r*.16,gold,8);
  }

  if (index===0) {
    // Mosswood Meadows — a fly agaric cap over a half-timbered round hall.
    stack(0,0,0,[[3.67,3.5,.53,jade],[3.25,3.13,.32,wood],[3.03,2.94,2.95,cream],
      [3.23,3.37,.24,wood],[3.36,4.19,.34,0xf7bd74],[4.19,4.13,.21,ivory],
      [4.13,3.72,.58,red],[3.72,2.53,1.33,0xe4412b],[2.53,1.08,.71,0xf0512d],[1.08,.12,.19,red]],20);
    around(10,(a,b,i)=>{
      if(i) drum(a*3,.77,b*3,.16,3.19,wood,.22,7);
      const r=i%2?2.3:3.63, y=i%2?6.52:5.27;
      const spot=oval(a*r,y,b*r,.53,.14,.45,ivory);
      spot.quaternion.setFromUnitVectors(v(0,1,0),v(a,.94,b).normalize());
    });
    for(const side of sides) {
      const a=side*.97;
      arch(Math.sin(a)*3,1.35,Math.cos(a)*3,1.2,1.84,light,wood,a);
      oval(side*2.5,.72,2.22,1,.87,.78,0x558f34);
      oval(side*1.98,.43,2.82,.73,.53,.69,mint);
      for(let i=0;i<5;i++) {
        const a=i*tau/5;
        oval(side*2.41+.27*Math.sin(a),1.31+.27*Math.cos(a),2.94,.22,.22,.18,ivory,6);
      }
      oval(side*2.41,1.31,3.06,.21,.21,.12,gold);
      for(let i=0;i<3;i++) {
        const x=side*(2.7+i*.54),z=2.56-i*.67,h=.9+(i%2)*.63;
        drum(x,0,z,.19,h,ivory,.12,7);
        oval(x,h,z,.47,.35,.47,i%2?red:gold);
      }
      oval(side*.78,7.22,0,1.26,.4,.56,side===1?mint:jade).rotation.z=side*.61;
    }
    rod(v(0,6.78,0),v(-.32,8.25,-.19),.29,wood,.16);
    arch(0,.6,3.04,2.12,2.96,jade,wood);
    oval(.42,1.62,3.33,.17,.17,.17,gold);
    stairs(0,3.41,1.93);
  } else if (index===1) {
    // Firefly Forest — an owl's observatory in a forked ancient tree.
    stack(0,0,0,[[2.05,1.29,1.26,wood],[1.29,1.08,2.59,oak],[1.08,2.59,.95,wood],
      [2.82,2.82,.28,gold],[2.53,2.48,2.95,wood],[2.78,3.04,.3,brass],
      [3.04,1.72,.85,jade],[1.88,.25,1.28,0x278c73]]);
    around(7,(a,b,i)=>{
      if(i) rod(v(a*2.97,.13,b*2.97),v(a*.95,2.1,b*.95),.34,wood,.64);
    });
    around(8,(a,b)=>{
      rod(v(a*3.04,8.37,b*3.04),v(a*1.72,9.21,b*1.72),.056,brass);
      rod(v(a*1.87,9.21,b*1.87),v(0,10.67,0),.066,gold,.04);
    });
    arch(0,.34,1.52,1.63,2.51,light,wood);
    stairs(0,1.98,1.56,oak);
    for(const side of sides) {
      rod(v(side*.68,1.16,-.38),v(side*3.42,5.01,-.14),.82,wood,.46);
      rod(v(side*2.57,3.89,0),v(side*4.9,5.04,.58),.5,oak,.2);
      for(const [x,y,z,r,c] of [[3.16,6.78,-1.3,2.13,jade],[4.12,5.65,-.19,1.65,0x348853],[4.58,5.48,.42,1.15,mint]])
        oval(side*x,y,z,r,r*.78,r,c);
      const x=side*4.34;
      drum(x,3.95,1,.05,1.64,wood);
      stack(x,2.29,1,[[.06,.36,.28,brass],[.36,.53,.81,light],[.62,.08,.52,gold]],7);
      rod(v(side*1.31,7.27,1.65),v(side*2.28,9.84,2.08),.82,0x206c63,.04);
      // Concentric eye windows and carved, feathered brows.
      for(const [r,z,c] of [[1.24,2.15,brass],[1.07,2.33,light],[.61,2.6,ink],[.2,2.79,ivory]])
        oval(side*1.09+(r===.2?.11:0),6.6+(r===.2?.18:0),z,r,r,.23,c,14);
      oval(side*1.12,7.63,2.42,1.34,.31,.37,0x45ad89).rotation.z=side*.32;
    }
    relief(0,6.29,2.59,[[-.5,0],[0,-.94],[.5,0],[0,.28]],.4,gold,.05);
    oval(0,10.66,0,.3,.47,.3,light);
  } else if (index===2) {
    // Compass Coast — a striped lighthouse and a little gaff-rigged cutter.
    const x=-1.31;
    stack(x,0,0,[[2.63,2.32,.74,slate],[2.17,2.03,1.67,ivory],[2.03,1.86,1.61,red],
      [1.86,1.7,1.61,ivory],[1.7,1.54,1.61,red],[1.54,1.94,.35,ink],[1.96,1.96,.17,gold],
      [1.21,1.21,1.85,light],[1.71,1.71,.19,ink],[1.72,.11,1.32,teal]],16);
    around(10,(a,b)=>{
      drum(x+1.18*a,7.73,1.18*b,.076,1.88,ink,.076,6);
      drum(x+1.86*a,7.74,1.86*b,.05,.64,ink,.05,6);
      rod(v(x+1.65*a,9.86,1.65*b),v(x,11.21,0),.065,gold);
    });
    mesh(new T.TorusGeometry(1.86,.063,5,20),x,8.36,0,ink).rotation.x=Math.PI/2;
    flag(x,10.93,0,red);
    arch(x,.6,2.08,1.38,2.13,teal,wood);
    stairs(x,2.48,1.51);
    for(const y of [3.48,5.65]) arch(x,y,2.14-.095*y,.73,1.25,light,ink);
    for(const [u,h,z] of [[-3.42,1.13,1.55],[-4.11,.73,.25],[.57,.74,1.89]])
      stone(u,.21,z,1.34,h,1,slate);
    relief(3,.12,.18,[[-2.17,1],[-1.44,0],[1.23,0],[2.39,1]],1.66,wood,.12);
    box(3,1.16,1,4.54,.19,1.91,gold);
    drum(3,1.19,1,.1,4.92,wood);
    relief(3,1.55,1.1,[[-.13,0],[-2.07,.21],[-.13,4.09]],.16,ivory,.04);
    relief(3,1.55,1.1,[[.16,0],[2.09,.15],[.16,3.31]],.16,0xffb640,.04);
    flag(3,5.48,1,red);
    for(let i=0;i<3;i++) oval(2+i,.76,1.99,.18,.18,.08,ice);
  } else if (index===3) {
    // Storybook Peaks — a mountain scriptorium watched over by Quill.
    for(const [x,y,z,r] of [[-3,9.6,-1.37,2.47],[-.56,11.37,-2.3,2.74],[3.08,7.6,-1.61,2.37]]) {
      stack(x,0,z,[[r,r*.33,y*.67,0x69638a],[r*.34,0,y*.33,ivory]],6);
    }
    box(-.79,2.01,.72,5.04,4.02,3.84,cream);
    for(const i of [-3.18,-1.93,.36,1.6]) box(i,2,2.69,.24,4,.21,wood);
    for(const x of [-2.55,.99]) arch(x,1.38,2.65,.93,1.86,light,wood);
    arch(-.79,.67,2.67,1.83,2.39,red,wood);
    stairs(-.79,3.13,1.89);
    for(const [y,r,h,col] of [[3.76,3.94,.22,gold],[3.97,3.98,1.86,0xb62037],[5.38,2.01,.21,gold],[5.55,2.11,1.16,red]]) {
      const roof=drum(-.79,y,.58,r,h,col,h<1?r:r*.4,4);
      roof.rotation.y=Math.PI/4;
      roof.scale.x=1.16;
    }
    for(const s of sides) {
      rod(v(-.79+s*3.1,4.07,3.35),v(-.79+s*1.34,5.83,1.68),.11,gold);
      rod(v(-.79+s*1.6,5.66,2.11),v(-.79+s*.63,6.91,1.19),.1,gold);
      oval(-.79+s*2.91,4.1,3.35,.19,.31,.19,light);
    }
    book(-.79,4.73,3.44,1.17);
    const scales=0x397576;
    const neck=[[3.48,.22,2.12],[3.93,2.13,1.05],[3.63,4.11,-.06],[3.04,5.79,.38],[2.48,7.21,1.5]];
    for(let i=1;i<neck.length;i++) {
      rod(v(...neck[i-1]),v(...neck[i]),1.06,scales,.94);
      oval(...neck[i],1.04,1.03,1.03,scales);
      for(const t of [.3,.77]) {
        const p=v(...neck[i-1]).lerp(v(...neck[i]),t);
        oval(p.x-.11,p.y,p.z+.89,.67,.54,.24,0x89c78d);
      }
      if(i<4) rod(v(...neck[i]),v(neck[i][0]+1.4,neck[i][1]+.7,neck[i][2]),.56,0x199789,.03);
    }
    relief(3,5,-.24,[[0,0],[1.01,2.32],[2.39,2.94],[2,1.02],[2.51,.31],[1.23,.36],[.71,-.49]],.31,0x18a89b,.09);
    oval(2.33,7.45,1.65,1.63,1.56,1.41,0x20a894,14);
    for(const s of sides) {
      const x=2.33+s*.77;
      rod(v(x,8.23,1.67),v(x+s*.65,9.96,1),.42,gold,.03);
      oval(x,7.6,2.8,.4,.49,.25,light);
      oval(x,7.54,3.01,.19,.31,.12,ink);
      oval(x-.04,7.71,3.11,.071,.086,.07,ivory,6);
      oval(x,8.08,2.72,.51,.13,.24,jade).rotation.z=-s*.28;
    }
    oval(2.33,6.95,3.16,1.18,.69,.89,0x76ce99);
    for(const s of sides) oval(2.33+s*.53,7.24,3.85,.14,.12,.16,ink);
  } else if (index===4) {
    // Cloudsong Castle — porcelain turrets with alternating silk pennants.
    drum(0,0,0,4.39,.62,0x93b8d1,4.2,16);
    tower(0,-1.22,1.87,7.17,3.91,ivory,blue,light);
    flag(0,11.23,-1.22,pink);
    for(const s of sides) {
      tower(s*2.64,-1.61,1.26,5.66,3.16,cream,0x327fd0,light);
      tower(s*3.74,.69,1.05,3.65,2.52,ivory,blue,light);
      tower(s*1.99,2.03,1.11,4.66,2.71,ivory,0x218cc0,light);
      flag(s*1.99,7.46,2.03,pink);
    }
    box(0,2.29,.71,4.38,4.38,4.04,cream);
    box(0,4.52,.71,4.43,.24,4.17,gold);
    for(let i=-3;i<=3;i++) box(i*.62,4.85,2.67,.41,.63,.49,ivory);
    arch(0,.86,2.73,2.31,3.32,blue,brass);
    box(0,.47,3.37,2.42,.94,1.32,ivory);
    stairs(0,4.19,2.36,cream,.94);
    oval(0,4.16,2.92,.46,.46,.19,gold);
    oval(0,4.16,3.1,.26,.26,.12,pink);
  } else if (index===5) {
    // Crystal Caverns — a deep violet geode split open by giant prisms.
    function crystal(x,y,z,r,h,lean,c) {
      const p=v(x,y,z),d=v(lean,1,0).normalize().multiplyScalar(h);
      const shoulder=p.clone().addScaledVector(d,.73);
      rod(p,shoulder,r*.69,c,r,6);
      rod(shoulder,p.add(d),r,c,.01,6);
    }
    stone(0,2.65,-1.13,5.28,4.19,3.64,0x493771);
    arch(0,.55,2.81,3.96,4.66,ink,0x8954cc);
    for(const s of sides) {
      for(let i=0;i<4;i++) {
        const a=i*.42;
        const rock=stone(s*2.85*Math.cos(a),1.26+4.87*Math.sin(a),2.11,1.32,1.52,1.33,i%2?0x62408d:0x443770);
        rock.rotation.z=-s*a;
      }
      crystal(s*2.49,1.65,.04,1.03,7.62,s*.31,s===1?0x339dff:0x37edeb);
      crystal(s*2.93,.04,2.79,.92,5.91,s*.41,0x9057ec);
      crystal(s*2.68,.07,3.38,.78,3.89,s*.27,0x19d7db);
      crystal(s*2.17,.04,3.64,.45,2.41,s*.03,lilac);
    }
    crystal(0,3.84,-.58,1.58,7.34,.07,0xac64ea);
    crystal(-1.28,3.43,-.19,1.18,6.1,-.29,0x5374ee);
    relief(0,2.9,3.15,[[-.91,0],[0,-1.39],[.91,0],[0,1.39]],.2,ice,.1);
    relief(0,2.9,3.5,[[-.49,0],[0,-.81],[.49,0],[0,.81]],.1,plum);
    stairs(0,3.11,2.61,0xbcb6ec);
  } else if (index===6) {
    // Clockwork City — an enamel dial and two great brass gears.
    function wheel(x,y,z,r,teeth) {
      mesh(new T.TorusGeometry(r,r*.19,7,24),x,y,z,gold);
      oval(x,y,z,.34*r,.34*r,.19*r,brass);
      around(teeth,(a,b,i)=>{
        box(x+a*r*1.21,y+b*r*1.21,z,r*.32,r*.42,r*.28,gold).rotation.z=-i*tau/teeth;
        if(i%2===0) box(x+a*r*.54,y+b*r*.54,z,r*.18,r*.86,r*.17,gold).rotation.z=-i*tau/teeth;
      });
    }
    box(0,4.22,0,3.88,8.44,3.87,oak);
    for(const s of sides) {
      box(s*1.76,4.13,1.99,.31,8.25,.27,brass);
      const h=s<0?4.86:3.67;
      tower(s*3.07,-.18,1.64,h,2,wood,0x219689,light);
      stack(s*2.65,0,-1.82,[[.55,.4,7.86,brass],[.66,.66,.34,gold]],9);
    }
    box(0,8.33,0,4.49,.46,4.49,gold);
    drum(0,8.58,0,3.21,2.08,teal,1.1,4).rotation.y=Math.PI/4;
    for(const s of sides) for(const t of sides)
      rod(v(s*2.23,8.59,t*2.23),v(s*.77,10.72,t*.77),.095,gold);
    stack(0,10.58,0,[[.82,.66,.31,gold],[.73,.59,.64,light],[.91,.05,1.05,teal]],8);
    for(const [r,z,c] of [[2.06,2.11,ink],[1.91,2.32,gold],[1.63,2.46,ivory]]) {
      const face=drum(0,6.39,z,r,.21,c,r,32);
      face.rotation.x=Math.PI/2;
    }
    around(12,(a,b,i)=>box(a*1.35,6.49+b*1.35,2.61,.11,.3,.09,wood).rotation.z=-i*tau/12);
    for(const [x,y] of [[-.86,7.1],[.65,7.53]]) rod(v(0,6.49,2.71),v(x,y,2.71),.089,ink);
    oval(0,6.49,2.78,.2,.2,.14,red);
    arch(0,.6,2,1.94,3.4,teal);
    stairs(0,2.44,1.9);
    wheel(-2.87,2.82,2.29,1.62,12);
    wheel(2.72,1.91,2.28,1.28,10);
  } else if (index===7) {
    // Sunken Library — a ribbed sea-glass bubble above a coral colonnade.
    stack(0,0,0,[[4.24,4.08,.43,teal],[4.08,4.08,.33,cream],[2.83,2.83,3.29,0x195b86],
      [3.82,3.92,.28,gold],[3.92,3.81,.45,ivory],[3.81,3.88,.17,gold]],20);
    around(12,(a,b,i)=>{
      if(i) stack(3.48*a,.72,3.48*b,[[.45,.34,.37,cream],[.29,.24,2.69,ivory],[.28,.46,.34,cream]],8);
    });
    arch(0,.77,2.87,2.34,3.25,ice,brass);
    stairs(0,4.19,2.47,cream,.77);
    oval(0,4.68,0,3.53,3.53,3.53,0x12baca,24);
    for(let i=0;i<5;i++) {
      const rib=mesh(new T.TorusGeometry(3.55,.066,5,20,Math.PI),0,4.68,0,gold);
      rib.rotation.y=Math.PI*i/5;
    }
    stack(0,8.1,0,[[.85,.61,.28,gold],[.6,.21,.32,brass]]);
    oval(0,9,0,.5,.59,.5,ice);
    book(0,4.62,3.89,1.31);
    for(const s of sides) {
      const x=s*4.05;
      rod(v(x,.09,1.51),v(x+s*.47,2.89,1.37),.25,pink,.11);
      for(let i=0;i<3;i++) {
        const side=i%2===0?s:-s;
        rod(v(x+s*.21,.57+i*.52,1.58),v(x+side*.98,1.33+i*.61,1.52),.18,pink,.11);
      }
      for(const [x,y,z,r] of [[4.19,3.72,1.18,.39],[4.88,4.61,.95,.21],[4.03,5.68,.44,.56]]) {
        oval(s*x,y,z,r,r,r,0x69dcea);
        oval(s*x-r*.37,y+r*.55,z+r*.64,r*.27,r*.27,r*.27,ice,6);
      }
    }
  } else if (index===8) {
    // Skygarden Isles — cascading vines and a pink lotus in full bloom.
    stack(0,0,0,[[4.51,4.31,.41,cream],[4.34,4.47,.38,mint],[2.51,2.21,3.46,jade],
      [3.08,4.14,.54,cream],[4.19,4.19,.22,gold],[4.31,4.18,.49,mint],[3.64,3.01,.73,jade]],16);
    arch(0,.63,2.56,2.14,3.38,light);
    stairs(0,4.43,2.11,cream,.79);
    around(10,(a,b,i)=>{
      if(i) {
        stack(3.36*a,.69,3.36*b,[[.54,.32,.68,gold],[.31,.24,2.58,ivory],[.29,.59,.66,cream]],8);
        oval(a*4.07,4.49,b*4.07,.62,.79,.62,jade);
        for(let j=0;j<3;j++)
          oval(a*4.31,4.19-j*.42,b*4.31,.51-j*.11,.51,b<0?.39:.51,j===0?mint:pink,7);
      }
      const petal=oval(1.85*a,6.93,1.85*b,.86,2.41,.83,i%2?0xff729c:0xd33969,10);
      petal.quaternion.setFromUnitVectors(v(0,1,0),v(a*.88,1,b*.88).normalize());
      const leaf=oval(2.72*a,5.96,2.72*b,.84,1.93,.74,0x57bb49,9);
      leaf.quaternion.setFromUnitVectors(v(0,1,0),v(a,.25,b).normalize());
    });
    oval(0,8.43,0,1.47,1.43,1.47,gold,16);
    oval(0,9.28,0,.86,1.36,.86,light);
    for(const s of sides) {
      oval(3.68*s,1.08,1.87,1.18,.84,1.05,mint);
      for(let i=0;i<4;i++) oval((3.06+i*.42)*s,1.78+.21*Math.sin(i),2.37,.35,.42,.35,i%2?pink:gold);
    }
  } else if (index===9) {
    // Moonstone Citadel — stepped moonlit terraces and seven purple spires.
    const violet=0x48267e, indigo=0x241d54, amethyst=0x9460d3;
    stack(0,0,0,[[6.89,6.39,.68,indigo],[6.39,6.39,.24,gold],[6.39,6.04,.57,violet]],20);
    tower(0,-1.56,2.93,8.51,4.86,amethyst,indigo,lilac);
    for(const s of sides) {
      tower(s*3.66,-2.48,2.02,6.99,5.57,violet,plum,ice);
      tower(s*5.21,.88,1.71,5.24,3.69,amethyst,indigo,lilac);
      tower(s*3.29,3.34,1.46,4.52,3.18,violet,plum,ice);
      const x=s*5.21;
      rod(v(x,8.98,.88),v(x,10.1,.88),.21,gold,0);
    }
    box(0,3.18,2,5.39,5.97,4.51,violet);
    for(const [y,w,h,c] of [[6.19,5.94,.28,gold],[6.42,5.77,.26,indigo],[6.69,5.53,.26,amethyst]])
      box(0,y,2,w,h,4.81,c);
    arch(0,1.47,4.31,3.59,4.17,lilac,gold);
    stairs(0,6.11,3.47,0xc2acf4,1.53);
    for (const a of [-.61,0,.61]) {
      arch(2.89*Math.sin(a),6.18,2.89*Math.cos(a)-1.56,.83,1.95,ice,gold,a);
    }
    for(const s of sides) {
      const x=s*2.01;
      box(x,3.54,4.51,.32,5.17,.39,indigo);
      drum(x,6.78,4.18,.58,2.11,plum,0,7);
      oval(x,8.82,4.18,.19,.26,.19,gold);
    }
    const moon=[];
    for(let i=0;i<=28;i++) {
      const a=1.04+i*(tau-2.08)/28;
      moon.push([1.64*Math.cos(a),1.64*Math.sin(a)]);
    }
    for(let i=1;i<24;i++) {
      const a=-1.69-i*(tau-3.38)/24;
      moon.push([1+1.42*Math.cos(a),1.42*Math.sin(a)]);
    }
    relief(0,15.41,-1.68,moon,.47,gold,.08).rotation.z=-.41;
    relief(.38,15.6,-1.42,[[0,.78],[.14,.16],[.61,0],[.14,-.16],[0,-.78],[-.14,-.16],[-.61,0],[-.14,.16]],.22,light,.04);
    relief(0,6.34,4.54,[[0,1.29],[.91,0],[0,-1.29],[-.91,0]],.27,gold,.08);
    relief(0,6.34,4.91,[[0,.87],[.54,0],[0,-.87],[-.54,0]],.1,ice);
  }
  return root;
}
