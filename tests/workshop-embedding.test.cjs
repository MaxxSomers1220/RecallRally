'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.join(__dirname,'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const source=['math','routes','plant','cell','launchers'].map(n=>read('src/workshop-'+n+'.js').trim()).join('\n');
for(const file of ['index.html','Ellery_Recall_Rally_Librarian_v4.html']){
 const html=read(file);
 assert.equal(html.split('/* FIELD_WORKSHOPS_START */').length,2);
 assert(html.includes('/* FIELD_WORKSHOPS_START */\n'+source+'\n/* FIELD_WORKSHOPS_END */'));
 assert(html.includes('<style id="field-workshop-styles">\n'+read('src/workshops.css').trim()+'\n</style>'));
 for(const mode of ['math','routes','plant','cell'])assert.equal(html.split('data-workshop="'+mode+'"').length,2);
 assert(html.includes("bindWorkshopButtons(homeWorkshopContainer)"));
 assert(html.includes("bindWorkshopButtons($('science-lab'))"));
}
const routes=read('src/workshop-routes.js').replace('  const reduced =','  return [voyages,space];\n  const reduced =');
const [sea,space]=vm.runInNewContext(routes+'\nworkshopRoutes(null)');
for(const [rows,count,stops] of [[sea,8,43],[space,5,21]]){
 assert.equal(rows.length,count);
 assert.equal(rows.reduce((n,row)=>n+row.stops.length,0),stops);
 assert.equal(new Set(rows.map(row=>row.name)).size,count);
 assert(rows.every(row=>row.years&&row.patron&&row.stops.every(s=>s[0]&&Number.isFinite(s[1])&&Number.isFinite(s[2])&&s[3]&&s[4])));
}
assert([...sea,...space].filter(row=>row.source?.[1]?.startsWith('https://')).length>=12);
console.log('Workshop source embedded in both builds; 8 sea voyages and 5 space missions verified.');
const routes3d=read('src/workshop-routes.js'),cell3d=read('src/workshop-cell.js');
assert.equal(space.filter(row=>row.has3d).length,1,'Only the reviewed Apollo 8 model has a 3D view');
assert.equal(space.find(row=>row.has3d)?.name,'Apollo 8');
for(const flag of ['data-apollo-view="flat"','data-apollo-view="3d"','data-apollo-turn="reset"','dataset.apolloMilestone']){
  assert(routes3d.includes(flag),'Apollo 8 viewer has '+flag);
}
for(const flag of ['data-ce-view="flat"','data-ce-view="cutaway"','data-ce3d-peel','data-ce3d-kind="animal"']){
  assert(cell3d.includes(flag),'Cell cutaway has '+flag);
}
console.log('Optional Apollo 8 and cell views preserve their flat study paths');
