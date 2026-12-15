// Composable, native-coordinate illustration. All colors and equipment use existing IDs.
function heroLightTint(color,light,amount) {
 // A restrained colored light, not a different saved costume color.
 const from=color.slice(1),to=light.slice(1);
 return '#'+[0,2,4].map(i=>Math.round(parseInt(from.slice(i,i+2),16)*(1-amount)+parseInt(to.slice(i,i+2),16)*amount).toString(16).padStart(2,'0')).join('');
}
function heroAtelierDefs(l,id){
 const c=heroOptionColor('skin',l.skin),t=pantherTone;
 const grad=(name,stops)=>'<radialGradient id="'+id+'-'+name+'" cx=".32" cy=".25" r=".78">'+stops.map(([o,f,a])=>'<stop offset="'+o+'" stop-color="'+f+'" stop-opacity="'+(a??1)+'"/>').join('')+'</radialGradient>';
 let art=grad('portrait',[[0,heroLightTint(c,'#fff0d9',.25)],[.32,t(c,.09)],[.64,c],[1,heroLightTint(t(c,-.26),'#312d53',.14)]])+
  grad('cheeklight',[[0,t(c,.4),.33],[.48,t(c,.18),.24],[1,c,0]])+
  grad('warmth',[[0,heroLightTint(c,'#c77773',.24),.36],[1,c,0]]);
 art+='<linearGradient id="'+id+'-skin-rim" x1="0" y1="0" x2="1" y2=".86"><stop stop-color="'+t(c,.48)+'" stop-opacity=".7"/><stop offset=".38" stop-color="'+c+'" stop-opacity="0"/><stop offset=".78" stop-color="'+c+'" stop-opacity="0"/><stop offset="1" stop-color="'+heroLightTint(c,'#b1cdfc',.29)+'" stop-opacity=".52"/></linearGradient>';
 for(const name of ['velvet','silk','leather','metal'])if(HERO_ATELIER_ART[name])art+='<pattern id="'+id+'-paint-'+name+'" patternUnits="userSpaceOnUse" width="'+(name==='silk'?120:90)+'" height="'+(name==='silk'?190:110)+'"><image href="'+HERO_ATELIER_ART[name]+'" width="'+(name==='silk'?120:90)+'" height="'+(name==='silk'?190:110)+'" preserveAspectRatio="none"/></pattern>';
 return '<defs>'+art+'</defs>';
}
function heroAtelierSurface(d,fill,id){
 const key=fill==='url(#'+id+'-steel)'?'metal':fill==='url(#'+id+'-boot)'?'leather':
  ['hood','cape'].some(k=>fill==='url(#'+id+'-'+k+')')?'velvet':
  ['cloth','silk','ruffle','petal','underskirt'].some(k=>fill==='url(#'+id+'-'+k+')')?'silk':null;
 return key&&HERO_ATELIER_ART[key]?'<path class="hero-atelier-paint" d="'+d+'" fill="url(#'+id+'-paint-'+key+')" opacity="'+(key==='velvet'?.17:key==='silk'?.085:key==='metal'?.17:.17)+'" style="mix-blend-mode:multiply" stroke="none"/>':'';
}
function heroPortraitDetail(l,id,shape){
 const c=heroOptionColor('skin',l.skin),h=heroOptionColor('hairColor',l.hairColor),t=pantherTone;
 const p=(d,f,s='none',w=1,extra='')=>'<path d="'+d+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+w+'" stroke-linecap="round" '+extra+'/>';
 return '<g class="hero-face-planes hero-portrait-paint"><defs><clipPath id="'+id+'-portrait-clip"><path d="'+shape+'"/></clipPath></defs><g clip-path="url(#'+id+'-portrait-clip)">'+p(shape,'url(#'+id+'-portrait)')+'<ellipse cx="140" cy="145" rx="18" ry="12" fill="url(#'+id+'-cheeklight)"/><ellipse cx="184" cy="144" rx="16" ry="12" fill="url(#'+id+'-warmth)"/>'+p(shape,'none','url(#'+id+'-skin-rim)',3.1)+p('M120 118Q122 145 137 156Q130 141 134 127Z',t(c,-.18),'none',0,'opacity=".16"')+p('M192 113Q202 139 178 163L184 146Z',heroLightTint(t(c,-.25),'#59517b',.18),'none',0,'opacity=".21"')+p('M155 127Q152 140 153 144Q160 150 167 144L163 139 161 128Z',t(c,-.1))+p('M157 129Q154 140 156 142L160 143', 'none',t(c,.4),1.8)+p('M153 146Q157 148 160 146M164 145l3-1','none',t(c,-.35),.8)+p('M147 169Q160 174 175 164','none',t(c,.26),1.3)+p('M131 95Q143 83 158 85','none',t(c,.29),1.1,'opacity=".46"')+p('M128 149Q134 148 141 151M176 149l9-3','none',t(c,.44),1.2)+'</g></g>';
}
function heroIrisDetail(id){
 let a='';for(let n=0;n<18;n++){const t=n*Math.PI/9;a+='<path d="M'+(2+Math.cos(t)*5.4).toFixed(2)+' '+(1+Math.sin(t)*7.8).toFixed(2)+'L'+(2+Math.cos(t)*7.3).toFixed(2)+' '+(1+Math.sin(t)*9.4).toFixed(2)+'" stroke="url(#'+id+'-thread)" opacity=".35" stroke-width=".5"/>';}
 return a;
}
function heroEquipmentDetail(l,id){
 const g='url(#'+id+'-gold)',p=(d,c,w)=>'<path d="'+d+'" fill="none" stroke="'+c+'" stroke-width="'+w+'" stroke-linecap="round"/>';
 return '<g class="hero-tool-metalwork">'+p('M263 141 271 145M263 147 271 151M263 153 271 157M263 159 271 163M263 165 271 169M263 171 271 175M263 177 271 181',g,1.4)+p('M265 115v19M265 191v20','#fff0ca',.9)+'<circle cx="267" cy="128" r="2.4" fill="'+g+'" stroke="#76532e" stroke-width=".6"/></g>';
}
// One copy of each selectable source layer; clipped uses share original IDs/gradients.
function heroView(side,fairy,part){
 const near=side==='left';
 if(part==='body')return fairy?'matrix(.965 -.075 .024 1 -.992 12)':'matrix(.958 -.115 .044 1 -5.512 18.4)';
 // Keep hips in place; compress and lift only the far foot along the floor plane.
 return near?(fairy?'matrix(.83 0 .015 1.008 19.675 -2.2)':'matrix(.84 0 .014 1.018 18.55 -4.95)'):
  (fairy?'matrix(.81 0 .001 .88 33.925 33)':'matrix(.83 0 -.046 .904 43.25 26.4)');
}
function heroComposeRig(l,o,L){
 const id=o.id,pose=o.pose,defs=[],sources=new Map(),use=(art,name,shape)=>{let sid=sources.get(art);const cid=id+'-cut-'+name;if(!sid){sid=id+'-piece-'+sources.size;sources.set(art,sid);defs.push('<g id="'+sid+'">'+art+'</g>');}if(shape)defs.push('<clipPath id="'+cid+'"><path d="'+shape+'"/></clipPath>');return '<g'+(shape?' clip-path="url(#'+cid+')"':'')+'><use href="#'+sid+'"/></g>';};
 const joint=(name,p,art,angle=0)=>'<g data-hj="'+name+'" data-pivot="'+p+'" transform="rotate('+angle+' '+p.join(' ')+')">'+art+'</g>';
 const limb=(side,art,hand,prop)=>{const left=side==='left',s=left?[116,203]:[207,203],e=left?[89,228]:[239,204],w=left?[61,238]:[260,168];
  const upper=left?'M74 175H160V214L96 237 73 226Z':'M160 175H239L248 209 223 246H160Z',lower=left?'M-15 208H83L103 232 79 269H-15Z':'M225 140H310V211L247 224 228 211Z';
  const glove=use(L.gloves,side+'-glove',left?'M-20 210H90V275H-20Z':'M225 140H300V215H225Z');
  const ready=pose==='idle'?(left?[-18,-28,5]:[7,-12,0]):pose==='cast'?(left?[32,14,-8]:[0,0,0]):pose==='victory'?(left?[45,30,-6]:[-10,7,0]):(left?[-20,-45,8]:[7,12,0]);
  const wrist=joint(side+'-wrist',w,prop+hand+glove,ready[2]);
  const fore=joint(side+'-elbow',e,use(art,side+'-fore',lower)+wrist,ready[1]);
  return joint(side+'-shoulder',s,use(art,side+'-upper',upper)+fore,ready[0]);
 };
 const legs=L.legs.replace(/<defs>[\s\S]*?<\/defs>/g,m=>{defs.push(m);return ''}),legArt=[];
 for(const side of ['left','right']){const left=side==='left',x=left?-20:160,end=left?160:330,hip=left?[140,275]:[180,275],knee=left?[121,313]:[200,313],ankle=left?[94,355]:[223,355],shape=(y,h)=>'M'+x+' '+y+'H'+end+'V'+h+'H'+x+'Z';
  const foot=joint(side+'-ankle',ankle,use(legs,side+'-foot',shape(353,420)));
  const shin=joint(side+'-knee',knee,use(legs,side+'-shin',shape(308,359))+foot);
  legArt.push('<g data-hero-depth="'+(left?'near':'far')+'" transform="'+heroView(side,o.fairy,'leg')+'">'+joint(side+'-hip',hip,use(legs,side+'-thigh',shape(249,318))+shin)+'</g>');
 }
 const head=joint('head',[160,181],L.head+joint('hair',[160,142],L.frontLocks)+L.flowers+(l.gear?.hat||''));
 const armArt='<g class="hero-sleeves">'+limb('left',L.arms+L.sleeves+L.shoulders,L.leftHand,L.magicAccents)+limb('right',L.arms+L.sleeves+L.shoulders,L.rightHand,l.gear?.wand||L.weapon)+'</g>';
 const torso=L.torso+L.outfit+L.fabricDepth+L.pattern+L.tailoring+L.belt+L.accessory+L.neck+L.collar+L.brooch+(l.gear?.trim||'');
 const back=joint('torso-back',[160,278],L.wings+joint('cape',[157,190],L.cape)+joint('hair-back',[160,180],L.hairBack));
 const upper=joint('torso',[160,278],joint('skirt',[160,260],L.skirt)+torso+armArt+head);
 const body=art=>'<g class="hero-perspective" transform="'+heroView(null,o.fairy,'body')+'">'+art+'</g>';
 const ground='<g class="hero-contact-shadow" fill="#14263d"><ellipse cx="160" cy="396" rx="88" ry="9" opacity=".13" transform="rotate(-5 160 396)"/><ellipse cx="'+(o.fairy?94:91)+'" cy="403" rx="22" ry="3.5" opacity=".34"/><ellipse cx="230" cy="'+(o.fairy?386:390)+'" rx="21" ry="3" opacity=".24"/></g>';
 return '<g class="panther-hero storybook-hero hero-motion-rig '+(o.fairy?'fairy-hero ':'')+'panther-pose-'+pose+'" data-hero-finish="ink-and-petal" data-hero-art-direction="'+(o.fairy?'paper-bloom':'ink-lantern')+'" data-hero-style="'+(o.fairy?'fairy':'panther')+'" data-hero-face="'+l.face+'" data-hero-hair="'+l.hairStyle+'" data-hero-outfit="'+l.outfit+'" data-hero-staff="'+l.staff+'" data-hero-wings="'+l.wings+'" data-hero-shoes="'+l.shoes+'" data-hero-magic="'+l.magicColor+'" data-hero-pose="'+pose+'" data-hero-rig-id="'+id+'" data-hero-signature="'+Object.values(l).join('-')+'" style="--hero-magic:'+heroMagicColor(l)+'">'+L.defs+heroAtelierDefs(l,id)+'<defs>'+defs.join('')+'</defs>'+ground+body(back)+'<g class="hero-legs" data-shoes="'+l.shoes+'">'+legArt.reverse().join('')+'</g>'+body(upper)+L.label+'</g>';
}
