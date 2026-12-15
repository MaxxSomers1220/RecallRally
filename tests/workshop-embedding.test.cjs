'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.join(__dirname,'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const source=['math','spaceflight','routes','plant','cell','launchers'].map(n=>read('src/workshop-'+n+'.js').trim()).join('\n');
for(const file of ['index.html','Ellery_Recall_Rally_Librarian_v4.html']){
 const html=read(file);
 assert.equal(html.split('/* FIELD_WORKSHOPS_START */').length,2);
 assert(html.includes('/* FIELD_WORKSHOPS_START */\n'+source+'\n/* FIELD_WORKSHOPS_END */'));
 assert(html.includes('<style id="field-workshop-styles">\n'+read('src/workshops.css').trim()+'\n</style>'));
 for(const mode of ['math','routes','plant','cell'])assert.equal(html.split('data-workshop="'+mode+'"').length,2);
 assert(html.includes("bindWorkshopButtons(homeWorkshopContainer)"));
 assert(html.includes("bindWorkshopButtons($('science-lab'))"));
}
const routes=read('src/workshop-routes.js').replace('  const reduced =','  return [voyages,space,space.map(flightPlan)];\n  const reduced =');
const [sea,space,plans]=vm.runInNewContext(routes+'\nworkshopRoutes(null)');
for(const [rows,count,stops] of [[sea,8,43],[space,9,38]]){
 assert.equal(rows.length,count);
 assert.equal(rows.reduce((n,row)=>n+row.stops.length,0),stops);
 assert.equal(new Set(rows.map(row=>row.name)).size,count);
 assert(rows.every(row=>row.years&&row.patron&&row.stops.every(s=>s[0]&&Number.isFinite(s[1])&&Number.isFinite(s[2])&&s[3]&&s[4])));
}
assert([...sea,...space].filter(row=>row.source?.[1]?.startsWith('https://')).length>=12);
console.log('Workshop source embedded in both builds; 8 sea voyages and 9 space missions verified.');
const routes3d=read('src/workshop-routes.js'),cell3d=read('src/workshop-cell.js');
assert(space.every(row=>row.has3d),'Each space mission has a 3D view');
for(const [i,plan] of plans.entries()){
 assert.equal(plan.poses.length,space[i].stops.length);
 assert.equal(plan.stops.length,space[i].stops.length);
 assert(plan.stops.every(pt=>pt.length===3&&pt.every(Number.isFinite)));
 assert(plan.poses.every(p=>p.length===6&&p.every(Number.isFinite)&&p[2]>0));
 assert(plan.bodies.length&&plan.legs.length);
}
for(const flag of ['data-apollo-view="flat"','data-apollo-view="3d"','data-apollo-turn="reset"','dataset.apolloMilestone']){
  assert(routes3d.includes(flag),'Apollo 8 viewer has '+flag);
}
for(const flag of ['data-ce-view="flat"','data-ce-view="cutaway"','data-ce3d-peel','data-ce3d-kind="animal"']){
  assert(cell3d.includes(flag),'Cell cutaway has '+flag);
}
console.log('All nine 3D missions and cell models preserve their flat study paths');

const seaGeometry=routes3d.replace('  const allSea =','  return {courses,tracks,orbitAt,lunarRoute,geoVector,seaProject,sampleSeaLeg,seaTracks,shipModel,seaColors};\n  const allSea =');
const mockRouteRoot={querySelector(){return {};}};
const geo=vm.runInNewContext(seaGeometry+'\nworkshopRoutes(root)',{root:mockRouteRoot,matchMedia:()=>({matches:false})});
const near=(got,want)=>assert.ok(Math.abs(got-want)<.000001,'expected '+got+' ≈ '+want);
const center=geo.seaProject(geo.geoVector(-30,22),-30,22);
near(center[0],0);near(center[1],0);near(center[2],1);
const far=geo.seaProject(geo.geoVector(150,-22),-30,22);
near(far[2],-1);
const seam=geo.sampleSeaLeg([[179,0],[-179,0]]);
assert.ok(seam.length<5,'dateline uses short wrapped arc, not the long way around');
for(const p of seam){near(Math.hypot(...p),1);assert.ok(p[2]<-.999);}
assert(geo.sampleSeaLeg([[178,0],null,[-178,0]]).includes(null),'author-specified path breaks are kept');
assert.equal(new Set(geo.seaColors).size,8);
assert.equal(geo.seaTracks.length,8);
geo.seaTracks.forEach((legs,index)=>{
  assert.equal(legs.length,sea[index].stops.length-1);
  const course=geo.courses[index];
  assert.equal(course.ports.length,legs.length+1);
  assert.equal(course.ports[0],0);
  assert(course.ports.every((km,i)=>!i||km>course.ports[i-1]));
  assert(course.km>1000&&course.km<90000);
  assert.equal(course.nodes.at(-1).km,course.km);
  legs.forEach(leg=>assert(leg.filter(Boolean).every(p=>p.every(Number.isFinite))));
});
for(const hook of ['data-sea-view="globe"','data-sea-view="flat"','data-sea-voyage','data-sea-turn="reset"','choices = {sea:-1']){
  assert(routes3d.includes(hook),hook);
}
console.log('Sea globe: orthographic coordinates, horizon, dateline, all eight unique route tracks and controls verified.');

// Near perihelion at J2000, Earth is just under 1 AU from the Sun.
assert(Math.abs(Math.hypot(...geo.orbitAt(3,0).point)-.9833)<.0001);
for(const [offset,expected] of [7.13,2.17,4.23,3.82,6.82].entries()){
 const data=geo.tracks[4+offset];
 assert.equal(data[0][4],0);
 for(let i=1;i<data.length;i++){
  assert(data[i].every(Number.isFinite));
  assert(data[i][0]>data[i-1][0] && data[i][4]>data[i-1][4]);
 }
 const final=data.at(-1);
 assert(Math.abs(final[4]/1e9-expected)<.01);
 // Endpoints of these encounter tracks should be near the host planet.
 const planet=[8,6,5,6][offset];
 if(planet){
  const xyz=geo.orbitAt(planet,final[0]).point;
  assert(Math.hypot(...xyz.map((v,i)=>v-final[1+i]))<.1);
 }
}
console.log('Solar Atlas orbital elements, encounter positions and five probe distances verified.');

for(const i of [2,3]){
 const route=geo.lunarRoute(plans[i]);
 const stops=plans[i].stops;
 assert.equal(route[0][0],stops[0]);
 assert.equal(route.at(-1)[3],stops.at(-1));
 for(let j=1;j<route.length;j++)assert.equal(route[j-1][3],route[j][0]);
 if(i===3)assert.equal(route.filter(leg=>leg[3]===stops[2]).length,1);
}
console.log('Apollo routes are continuous with one Eagle landing.');
