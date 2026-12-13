// Coordinates are in world units, east, south and elevation. Each path ends
// at a front door. The camera, bridges and traveler share these same samples.
function questGeography(T,portrait) {
  const positions=portrait ? [
    [-12,52,2.4,15,16],[-6,30,3,14,14],[14,22,1.2,11,11],
    [13,1,4.6,13,12],[-11,8,5.1,14,13],[-16,-12,3.4,11,11],
    [4,-17,3.8,12,11],[15,-33,1.2,10,11],[-13,-36,8.1,11,10],[0,-56,6.4,14,13]
  ] : [
    [-30,23,2.4,18,16],[-4,18,3,16,14],[25,23,1.2,13,12],
    [40,2,4.6,14,13],[27,-19,5.1,15,13],[6,-6,3.4,13,13],
    [-17,-5,3.8,14,12],[-41,-10,1.2,12,11],[-26,-27,8.1,11,10],[0,-33,6.4,14,13]
  ];
  const bends=portrait ? [
    [[0,64],[-7,62]], [[-5,54],[0,47],[-2,41]],
    [[2,36],[8,31]],[[19,22],[21,14],[18,9]],
    [[5,7],[0,12]], [[-18,10],[-21,4],[-21,-3]],
    [[-10,-5],[-4,-7]], [[10,-13],[16,-19],[18,-24]],
    [[8,-25],[0,-24]], [[-5,-34],[-3,-42],[3,-46]]
  ] : [
    [[-39,32],[-35,29]], [[-22,29],[-17,26],[-13,23]],
    [[4,26],[10,31],[17,32]], [[34,27],[39,22],[43,14]],
    [[35,4],[33,-2],[34,-9]], [[19,-12],[14,-6],[12,-2]],
    [[0,1],[-7,4]], [[-25,1],[-31,0]], [[-46,-10],[-43,-17],[-36,-22]],
    [[-18,-20],[-12,-23],[-7,-27]]
  ];
  const grass=['#9abe53','#38996d','#91b761','#92aa80','#afc771','#8177b4','#c89e57','#4bada5','#8ed793','#7570a3'];
  const kinds=['oak','willow','pine','pine','cherry','pine','autumn','willow','cherry','pine'];
  const sites=positions.map(([x,z,y,w,d],i)=>({
    x,y,z,w,d,i,grass:grass[i],kind:kinds[i],door:new T.Vector3(x,y+.19,z+(i===9?7:5.4))
  }));
  const start=portrait ? new T.Vector3(5,2.3,65) : new T.Vector3(-42,2.55,35);
  // The terrain has a flat floor at the hall and an undulating meadow around it.
  const clamp=t=>Math.max(0,Math.min(1,t));
  function smooth(t) {t=clamp(t);return t*t*(3-2*t)}
  function radius(s,x,z) {
    const u=(x-s.x)/s.w,v=(z-s.z)/s.d;
    const a=Math.atan2(v,u)+s.i*1.68;
    return Math.hypot(u,v)/(1+.075*Math.sin(4*a)+.065*Math.sin(7*a+1)+.04*Math.cos(11*a));
  }
  // Carve tributaries into every overlapping shelf before building the
  // bridges. Keep the same waterline where the rivers meet the bay.
  const rivers=portrait?[
    {from:43,to:84,axis:z=>-3+2.1*Math.sin(z*.34)+.64*Math.sin(z*.8)}
  ]:[
    {from:4,to:55,axis:z=>-39+1.8*Math.sin((z-28)*.39)+1.25*Math.sin((z-28)*.68)},
    {from:-52,to:-12,axis:z=>45+2.3*Math.sin(z*.33)+1.3*Math.sin(z*.61)}
  ];
  function riverDistance(x,z){
    let nearest=Infinity;
    for(const river of rivers){
      if(z>=river.from&&z<=river.to)nearest=Math.min(nearest,Math.abs(x-river.axis(z)));
    }
    return nearest;
  }
  function height(s,x,z,r=radius(s,x,z)) {
    const wave=Math.sin(x*.41+z*.26)*.57+Math.sin(z*.72)*.34+Math.cos(x*.17-z*.33)*.44;
    const shelf=s.i===8 ? 1-smooth((r-.73)*3.7)*.3 : 1-smooth((r-.61)*2.5);
    const ground=s.y*shelf+smooth((r-.4)*3.5)*wave-(s.i===8?0:smooth((r-.86)*6)*1.1);
    const shore=riverDistance(x,z);
    if(s.i===8||shore>=4)return ground;
    return Math.min(ground,-.72+smooth((shore-.62)/3.38)*(ground+.72));
  }
  const count=60;
  const tracks=sites.map((site,i)=>{
    const a=i?sites[i-1].door:start,b=site.door;
    const spline=new T.CatmullRomCurve3([a,...bends[i].map(([x,z])=>new T.Vector3(x,0,z)),b]);
    const route=spline.getSpacedPoints(count);
    route.forEach((p,j)=>{
      const t=j/count;
      const rise=smooth((t-.17)/.66);
      p.y=a.y+(b.y-a.y)*rise+Math.sin(Math.PI*t)*(i===0?.5:1.12);
      for(const s of sites) {
        const r=radius(s,p.x,p.z);
        if(r<1) p.y=Math.max(p.y,height(s,p.x,p.z,r)+.16);
      }
    });
    return route;
  });
  function sample(i,t) {
    const k=clamp(t)*count,j=Math.min(Math.floor(k),count-1);
    return tracks[i][j].clone().lerp(tracks[i][j+1],k-j);
  }
  function nearRoad(x,z,gap) {
    return tracks.some(points=>points.some((p,k)=>k%3===0&&(p.x-x)**2+(p.z-z)**2<gap*gap));
  }
  return {sites,tracks,sample,nearRoad,height,radius,start,portrait,riverDistance};
}
