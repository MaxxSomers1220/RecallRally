// Academy water, in native art coordinates. Only the channels are rasterized.
// The same surface model runs with the 3D camera and on canvas-only devices.
function academyWater() {
  const clamp = v => Math.min(1,Math.max(0,v));
  const tau = Math.PI*2;
  const pad = 6;
  let seed = 481516;
  function random() {
    seed = (Math.imul(seed,1664525)+1013904223)>>>0;
    return seed/4294967296;
  }

  // A tile of periodic wave slopes. Each component contributes both partial
  // derivatives of a height wave, in proportion to its propagation direction.
  // Moving two such spectra at different velocities gives crossing wave trains.
  const slopeX = new Float32Array(65536), slopeY = new Float32Array(65536);
  const turbulence = new Float32Array(65536);
  const index = (x,y) => ((y&255)<<8)+(x&255);
  function periodic(tile,x,y,mask) {
    const i=Math.floor(x), j=Math.floor(y), u=x-i, v=y-j;
    const left=i&mask, right=(i+1)&mask, top=(j&mask)<<8, bottom=((j+1)&mask)<<8;
    return (tile[top+left]*(1-u)+tile[top+right]*u)*(1-v)
          +(tile[bottom+left]*(1-u)+tile[bottom+right]*u)*v;
  }
  function sample(tile,x,y) {
    return periodic(tile,x,y,255);
  }
  function spectrum() {
    const cos=new Float32Array(256);
    for(let i=0;i<256;i++) cos[i]=Math.cos(i*tau/256);
    for(let i=0;i<28;i++) {
      const angle=(random()-.5)*2.6, frequency=4*Math.pow(8,i/28);
      const dx=Math.round(frequency*Math.sin(angle)), dy=Math.round(frequency*Math.cos(angle));
      const weight=.24/(frequency*Math.sqrt(1+i*.085));
      const phase=Math.floor(random()*256);
      for(let y=0,k=0;y<256;y++){
        let a=phase+dy*y;
        for(let x=0;x<256;x++,k++,a+=dx) {
          const slope=cos[a&255]*weight;
          slopeX[k]+=dx*slope;
          slopeY[k]+=dy*slope;
        }
      }
    }
    // Project refracted rays onto a shallow bed. Concentrated rays form
    // narrow caustics, while diverging rays leave darker gaps.
    const caustic=new Float32Array(65536);
    for(let y=0;y<512;y++) for(let x=0;x<512;x++){
      const u=x*.5, v=y*.5;
      const a=u-5.5*sample(slopeX,u,v), b=v-5.5*sample(slopeY,u,v);
      const l=Math.floor(a), t=Math.floor(b), fx=a-l, fy=b-t;
      caustic[index(l,t)]+=.25*(1-fx)*(1-fy);
      caustic[index(l+1,t)]+=.25*fx*(1-fy);
      caustic[index(l,t+1)]+=.25*(1-fx)*fy;
      caustic[index(l+1,t+1)]+=.25*fx*fy;
    }
    const values=Float32Array.from({length:65536},()=>random()*2-1);
    for(let y=0,k=0;y<256;y++) for(let x=0;x<256;x++,k++) {
      turbulence[k]=periodic(values,x*.125,y*.125,31)*.82+
        periodic(values,x*.25,y*.25,63)*.52+periodic(values,x*.5,y*.5,127)*.32+values[k]*.17;
      caustic[k]=Math.min(2.5,caustic[k])-.83;
    }
    return caustic;
  }
  const caustic=spectrum();

  function surface(w,h) {
    const canvas=document.createElement('canvas');
    canvas.width=w;
    canvas.height=h;
    return canvas.getContext('2d',{willReadFrequently:true});
  }

  // Geometry is prepared once per painting, never read back during a frame.
  // The atlas keeps the cost proportional to river area, not screen size.
  function prepare(scene,image) {
    const patches=[];
    let w=0,h=0;
    for(const falling of [false,true]) {
      for(const rows of falling?scene.drops:scene.currents) {
        const x=Math.min(...rows.map(row=>row[1]))-pad;
        const y=rows[0][0];
        const span=Math.max(...rows.map(row=>row[2]))-x+pad;
        const depth=rows.at(-1)[0]-y;
        patches.push({x,y,span,depth,rows,falling});
        w=Math.max(w,span);
      }
    }
    // Pack the small side channels next to one another. A single wide
    // pond should not force a full pond-width upload for every waterfall.
    let column=w, shelf=0;
    for(const patch of [...patches].sort((a,b)=>b.depth-a.depth)) {
      if(column+patch.span>w) {
        column=0;
        shelf=h;
        h+=patch.depth+pad*2;
      }
      patch.column=column;
      patch.offset=shelf+pad;
      column+=patch.span;
    }
    const brush=surface(w,h);
    const artWidth=image.naturalWidth, artHeight=image.naturalHeight;
    for(const {x,y,span,depth,column,offset} of patches) {
      brush.drawImage(image,x,y-pad,span,depth+2*pad,column,offset-pad,span,depth+2*pad);
      if(y+depth+pad>artHeight) {
        brush.drawImage(image,x,artHeight-1,span,1,column,offset+artHeight-y,span,y+depth+pad-artHeight);
      }
    }
    const base=brush.getImageData(0,0,w,h).data, out=brush.createImageData(w,h);
    // Prefilter the opposite bank for reflection. The moving surface normals
    // select different parts of the sky, foliage, stone and sunlit arcades.
    const ew=Math.ceil(artWidth/4), eh=Math.ceil(artHeight/4);
    const sky=surface(ew,eh);
    sky.imageSmoothingQuality='high';
    sky.filter='blur(1px)';
    sky.drawImage(image,0,0,ew,eh);
    const env=sky.getImageData(0,0,ew,eh).data;
    const drops=patches.filter(p=>p.falling);
    const stride=w*4;
    for(const patch of patches){
      const {x,y,depth,rows,falling,column,offset}=patch;
      const sources=falling ? [] : drops.filter(drop=>{
        const [foot,l,r]=drop.rows.at(-1);
        if(Math.abs(foot-y)>13 || l>=rows[0][2] || r<=rows[0][1]) return false;
        drop.lands=true;
        return true;
      });
      // A separate time-of-flight map for each lip accounts for the
      // shallow approach, acceleration over the edge and lateral drift.
      const lip=rows[0][2]-rows[0][1];
      const speed=clamp(depth/85);
      const g=240+360*speed, v0=12+14*speed;
      const flight=(Math.sqrt(v0*v0+2*g*depth)-v0)/g;
      const capacity=rows.slice(1).reduce((n,[end,l,r],j)=>{
        const [start,a,b]=rows[j];
        return n+Math.ceil((end-start)*(r-l+b-a)*.5)+Math.abs(r-l-b+a)+end-start;
      },0);
      const pixels=new Float32Array(capacity*(falling?6:10));
      let n=0, length=0, axis=rows[0][1]+lip*.5;
      for(let j=1;j<rows.length;j++){
        const [start,l,r]=rows[j-1], [end,l2,r2]=rows[j];
        const bend=(l2+r2-l-r)*.5/(end-start);
        const ds=Math.hypot(1,.4*bend);
        for(let py=start;py<end;py++,length+=ds) {
          const t=(py-start)/(end-start), left=l+(l2-l)*t, right=r+(r2-r)*t;
          const v=py-y, hFraction=(v+.5)/depth;
          const travel=(Math.sqrt(v0*v0+2*g*(v+.5))-v0)/g;
          // Keep the jet's momentum where a foreground rock hides one
          // bank. The visible silhouette can narrow much faster than water.
          const width=right-left;
          if(width>=lip*.88) axis=(left+right)*.5;
          const spread=Math.max(.94,width/lip);
          for(let px=Math.ceil(left);px<right;px++){
            const k=((v+offset)*w+column+px-x)*4;
            const red=base[k], green=base[k+1], blue=base[k+2];
            // Protect the warm stone, petals and lily pads. Let whitewater
            // through, but exclude the pink highlights along the banks.
            const wet=clamp((blue-red+5)/22)*clamp((blue-green+16)/16);
            const foam=clamp((Math.min(red,green,blue)-181)/60);
            const edge=clamp(Math.min(px-left,right-px,v+.5,depth-v-.5)/2.4);
            const mask=Math.max(wet,foam)*edge;
            if(!mask) continue;
            const fade=falling && !patch.lands ? clamp((depth-v)/(depth*.16)) : 1;
            out.data[k+3]=mask*255*fade;
            const u=(px-left)/(right-left);
            pixels[n++]=k;
            if(falling) {
              // Low-frequency transmission colour under the moving sheet.
              // Average across the painted white threads to free them from
              // their original positions, retaining local shadow and tint.
              let value=0;
              for(let a=-2;a<=2;a++) for(let b=-2;b<=2;b++){
                value+=base[k+stride*a*2+b*8+1];
              }
              pixels[n++]=rows[0][1]+(px-axis)/spread;
              pixels[n++]=travel;
              pixels[n++]=hFraction;
              pixels[n++]=value/(25*255);
              pixels[n++]=clamp(Math.min(u,1-u)*9);
            } else {
              let sine=0,cosine=0,churn=0;
              for(const source of sources){
                const [foot,a,b]=source.rows.at(-1);
                const center=(a+b)*.5;
                const radius=Math.hypot((px-center)*.39,py-foot);
                const phase=radius*.55+center*.17;
                const amplitude=Math.min(1,(b-a)/40)/(1+radius*.044);
                sine+=Math.sin(phase)*amplitude;
                cosine+=Math.cos(phase)*amplitude;
                churn+=clamp(1-radius/((b-a)*.26+8));
              }
              pixels[n++]=px;
              pixels[n++]=py;
              pixels[n++]=sine;
              pixels[n++]=cosine;
              pixels[n++]=churn;
              pixels[n++]=length;
              pixels[n++]=(u-.5)*Math.min(162,right-left);
              pixels[n++]=clamp((py-y)/35);
              pixels[n++]=clamp((blue-red)/110)*clamp((green-30)/120);
            }
          }
        }
      }
      patch.pixels=pixels.subarray(0,n);
      patch.flight=flight;
    }
    return {brush,patches,base,out,stride,artWidth,artHeight,env,ew,eh,
      spacing:1, frames:0, cost:0};
  }

  // A waterfall is a bundle of translucent ropes. Sample noise in time of
  // release, not screen y: a crest keeps its identity from lip to landing.
  function curtain(water,patch,time) {
    const {pixels,lands,flight}=patch;
    const data=water.out.data;
    for(let i=0;i<pixels.length;i+=6) {
      const k=pixels[i],x=pixels[i+1],age=pixels[i+2],v=pixels[i+3];
      const value=pixels[i+4], inside=pixels[i+5];
      const release=age-time;
      const surge=sample(turbulence,x*.68,release*28);
      const meander=sample(turbulence,x*.45+21,release*17+48);
      const u=x+1.8*surge+.9*meander+v*1.45*sample(turbulence,x,release*44);
      const vein=sample(turbulence,u*2.2,release*51);
      const filament=sample(turbulence,u*4.1,release*80);
      const fine=sample(turbulence,u*6.7+34,release*118+v*v*35);
      // Reflect sky at the rounded lip. Below it, alternate transparent
      // shafts and bright rough faces. Entrained air whitens the tail.
      const lip=clamp(1-Math.abs(v-.085+surge*.04)*9);
      const bottom=lands ? clamp((age-flight+.115)*8.7+fine*.19) : v*v*.73;
      const aeration=clamp(.135+surge*.44+vein*.68+filament*.39+fine*(.14+.18*v)
        +lip*.47+bottom*(.58+fine*.28));
      const rim=clamp(1-Math.abs(vein+surge*.48-.42)*4.2);
      const glint=rim*rim*clamp(filament*1.1+.25);
      const froth=clamp(aeration*.93+glint*.47);
      const shadow=clamp(value*.91+surge*.17+filament*.08-.1);
      const transmission=1-froth;
      const white=246*froth;
      const coverage=.78+inside*.19;
      data[k]=water.base[k]*(1-coverage)+coverage*((4+78*shadow)*transmission+white);
      data[k+1]=water.base[k+1]*(1-coverage)+coverage*((46+176*shadow)*transmission+white*1.045);
      data[k+2]=water.base[k+2]*(1-coverage)+coverage*((93+140*shadow)*transmission+white*1.08);
    }
  }

  function current(water,patch,time) {
    const {stride,base,out,env,ew,eh,spacing}=water;
    const {pixels,y,depth}=patch;
    const data=out.data;
    const sin=Math.sin(time*5.65),cos=Math.cos(time*5.65);
    const flow=depth>100 ? 1 : 1.6;
    let gap=1;
    for(let i=0;i<pixels.length;i+=gap*10) {
      const k=pixels[i],x=pixels[i+1],py=pixels[i+2],churn=pixels[i+5];
      const down=pixels[i+6],across=pixels[i+7], open=pixels[i+8], clear=pixels[i+9];
      // Wind runs obliquely over the bank-guided current. Flatten apparent
      // wavelengths in the view direction for the elevated camera.
      const a=x*.69+time*3.8, b=py*1.61-time*14;
      const u=across*.9+time*1.7, v=down*2.18-time*32*flow;
      const rings=pixels[i+3]*cos-pixels[i+4]*sin;
      const sx=sample(slopeX,a,b)*.65+sample(slopeX,u,v)*.48;
      const sy=sample(slopeY,a,b)*.68+sample(slopeY,u,v)*.47+rings*.49;
      const sparkle=sample(turbulence,x*1.18,py*3.4-time*29);
      const tilt=sy+.14*sparkle;
      // The refracted bed and reflection move in opposite directions.
      // Clamp displacement to the padded sample border, including choppy wakes.
      const dx=Math.max(-4.99,Math.min(4.99,sx*3.7));
      const dy=Math.max(-4.99,Math.min(4.99,sy*4.5));
      const ix=Math.floor(dx), iy=Math.floor(dy);
      const bed=k+ix*4+iy*stride, fx=dx-ix, fy=dy-iy;
      const ex=Math.min(ew-1,Math.max(0,Math.round((x-46*sx)*.25)));
      const ey=Math.min(eh-1,Math.max(0,Math.round((y-(py-y)*.83-82*sy)*.25)));
      const mirror=(ey*ew+ex)*4;
      const facing=clamp(.53-tilt*.49);
      const grazing=1-facing;
      const fresnel=.065+.57*grazing*grazing*grazing*grazing*grazing;
      const transmission=1-fresnel;
      const caustics=sample(caustic,x*.72+time*2.5+sy*3,py*1.47-time*5.5+sx*4);
      const irradiance=.91+.15*sy+caustics*.24*clear;
      const sun=clamp(1-((sx-.09)*(sx-.09)*9+(tilt-.66)*(tilt-.66)*21));
      const specular=sun*sun*clamp(.55+sparkle*.91);
      const crest=clamp((tilt-.44)*1.55);
      // The bubbles carried out of the impact zone outlive the splash.
      // Break the wave fronts into individual drifting rafts of foam.
      const lace=clamp((rings+.29*sparkle+.19*sy-.32)*2.3);
      let air=crest*crest*.24+lace*.66;
      if(churn>0) {
        const bubbles=sample(turbulence,x*1.7+sy*4,py*2.6-time*45);
        air+=churn*clamp(.7+bubbles+sy*.39);
      }
      air=clamp(air);
      const under=(1-air)*transmission*irradiance;
      const above=(1-air)*fresnel;
      // Clear blue skylight, warm sun glints and soft white entrained foam.
      for(let c=0;c<3;c++) {
        const j=bed+c;
        const top=base[j]*(1-fx)+base[j+4]*fx;
        const bottom=base[j+stride]*(1-fx)+base[j+stride+4]*fx;
        const refracted=top+(bottom-top)*fy;
        const reflect=env[mirror+c]*(.65-.22*open)+(c===0?77:c===1?123:156)*(.55+.36*open);
        data[k+c]=under*refracted+above*reflect+air*(c===0?219:248)+
          specular*(c===2?124:185)+clear*(c===0?0:11);
      }
      // On slower devices interpolate along wave crests, never across a
      // shoreline or lily pad. Every pixel keeps its original coverage.
      if(gap>1) {
        const prev=k-gap*4;
        for(let j=1;j<gap;j++) {
          const t=j/gap;
          for(let c=0;c<3;c++) data[prev+j*4+c]=data[prev+c]*(1-t)+data[k+c]*t;
        }
      }
      const next=i+spacing*10;
      gap=spacing>1 && pixels[next+1]===x+spacing && pixels[next+2]===py ? spacing : 1;
    }
  }

  function spray(ctx,patch,time,mist) {
    const [foot,left,right]=patch.rows.at(-1);
    const width=right-left, size=Math.min(width,patch.depth);
    if(!patch.lands) {
      // The bottom of these falls disappears behind the painted banks.
      // Let vapour drift up through the opening without drawing a splash.
      if(patch.depth<50) return;
      for(let i=0;i<7;i++) {
        const t=(time*.6+i*.618)%1;
        const x=left+width*(.5+Math.sin(i*13.7+t)*.36);
        mist(x,foot-size*.35*t,size*(.25+.33*t),.22*Math.sin(t*Math.PI));
      }
      return;
    }
    for(let i=0;i<width*.72;i++){
      const cycle=time*(1.64+.52*Math.sin(i*7.9))+i*.618+left;
      const t=cycle-Math.floor(cycle);
      const n=sample(turbulence,17*i,9*Math.floor(cycle));
      const drift=Math.sin(i*16.2)*(.34+.37*t)+n*.13;
      const x=(left+right)*.5+drift*width;
      const lift=size*(.23+.14*n)*4*t*(1-t);
      if(i%4===0) mist(x,foot-size*t*.28,size*(.16+.25*t),.23*Math.sin(Math.PI*t));
      ctx.globalAlpha=.87*(1-t*t);
      ctx.fillStyle='#e5fcff';
      ctx.beginPath();
      ctx.ellipse(x,foot-lift,Math.min(1.32,size*.037)*(1-t*.6),
        Math.min(1.7,size*.048)*(1-t*.67),0,0,tau);
      ctx.fill();
    }
  }

  function draw(ctx,water,time,mist) {
    const start=performance.now();
    for(const patch of water.patches) {
      if(patch.falling) curtain(water,patch,time);
      else current(water,patch,time);
    }
    water.brush.putImageData(water.out,0,0);
    ctx.globalAlpha=1;
    for(const {x,y,span,depth,column,offset} of water.patches){
      ctx.drawImage(water.brush.canvas,column,offset,span,depth,x,y,span,depth);
    }
    for(const patch of water.patches) if(patch.falling) spray(ctx,patch,time,mist);
    // Leave time for the camera and hero in the 33 ms effect frame.
    // Use sustained timings and hysteresis to avoid switching on a hiccup.
    water.cost+=Math.min(50,performance.now()-start);
    if(++water.frames===24) {
      const ms=water.cost/water.frames;
      if(ms>16 && water.spacing<3) water.spacing++;
      else if(ms<7 && water.spacing>1) water.spacing--;
      water.cost=water.frames=0;
    }
  }
  return {prepare,draw};
}
