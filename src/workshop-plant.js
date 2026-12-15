function workshopPlant(root) {
  const plates = {
    flower: {
      title: 'Flower cutaway',
      caption: 'A lengthwise slice shows the parts inside a flower.',
      parts: [
        ['Petal', 'A petal can attract pollinators with its color, scent, or shape.', 'wide pink blade', 43, 50, 138, 100],
        ['Anther', 'The anther makes pollen grains. It sits at the tip of a filament.', 'golden oval', 42, 113, 162, 114],
        ['Filament', 'This slender stalk holds the anther where pollen can be picked up.', 'thin stalk beneath a golden oval', 43, 175, 177, 155],
        ['Sepal', 'Sepals protect the developing flower while it is still a bud.', 'green pointed blade at the flower base', 44, 238, 155, 225],
        ['Stigma', 'The stigma receives pollen. Its surface can be sticky or feathery.', 'rounded tip in the center', 365, 48, 207, 83],
        ['Style', 'The style connects the stigma to the ovary. A pollen tube can grow through it.', 'long neck in the center', 365, 124, 205, 145],
        ['Ovary', 'The ovary holds ovules. After fertilization, ovules can become seeds and the ovary can grow into a fruit.', 'cut-open swelling containing small ovals', 365, 213, 216, 211]
      ]
    },
    tree: {
      title: 'Tree and trunk slice',
      caption: 'The enlarged circle shows a slice across a woody trunk.',
      parts: [
        ['Leaves', 'Leaves use sunlight, water, and carbon dioxide to make sugar for the tree.', 'green blades in the crown', 32, 45, 105, 78],
        ['Branches', 'Branches support leaves and carry water and sugars between the leaves and the trunk.', 'fork below the crown', 32, 117, 103, 145],
        ['Trunk', 'The trunk supports the tree. Tubes in it carry water from the roots and sugars from the leaves.', 'upright stem', 31, 178, 126, 193],
        ['Roots', 'Roots anchor the tree and take in water and minerals from the soil.', 'spreading underground strands', 32, 254, 105, 246],
        ['Bark', 'Outer bark forms a protective covering. Inner bark carries sugars to other parts of the tree.', 'rough outer edge of the slice', 373, 58, 345, 113],
        ['Cambium', 'This thin layer of growing cells makes new wood on the inside and new inner bark on the outside.', 'thin green band just inside the bark', 376, 198, 338, 166],
        ['Growth rings', 'Bands of wood show changes in growth. In many trees, one light-and-dark pair forms in a year.', 'bands inside the wood', 321, 248, 291, 168]
      ]
    }
  };
  const prompts = [
    ['flower', 'Which part makes pollen grains?', 1],
    ['flower', 'Which part holds the ovules?', 6],
    ['tree', 'Which thin layer makes new wood and inner bark?', 5],
    ['tree', 'Which part takes in water from the soil?', 3]
  ];
  let plate = 'flower', selected = 0, question = -1, answered = false;
  const marked = (index, art) => '<g data-tissue="'+index+'">'+art+'</g>';
  // Original botanical vectors. All numbers and descriptions stay in the interface rather than in the artwork.
  const plateDefs = `<defs>
    <linearGradient id="plant-paper" x2="0" y2="1"><stop stop-color="#fff9e7"/><stop offset=".55" stop-color="#f8ebcc"/><stop offset="1" stop-color="#f3dfb4"/></linearGradient>
    <radialGradient id="plant-petal" cx=".55" cy=".9" r="1"><stop stop-color="#a93160"/><stop offset=".46" stop-color="#d77596"/><stop offset=".82" stop-color="#f7b9bf"/><stop offset="1" stop-color="#ffe1ca"/></radialGradient>
    <linearGradient id="plant-sepal"><stop stop-color="#405d41"/><stop offset=".55" stop-color="#75965c"/><stop offset="1" stop-color="#b1bc6d"/></linearGradient>
    <linearGradient id="plant-stalk"><stop stop-color="#4a6a44"/><stop offset=".47" stop-color="#b4bd79"/><stop offset="1" stop-color="#4c6546"/></linearGradient>
    <linearGradient id="plant-gold" x2=".9" y2=".8"><stop stop-color="#fff5b6"/><stop offset=".35" stop-color="#e9b849"/><stop offset="1" stop-color="#a9652c"/></linearGradient>
    <radialGradient id="plant-ovary"><stop stop-color="#fff1b8"/><stop offset="1" stop-color="#d8ae66"/></radialGradient>
    <linearGradient id="plant-wood"><stop stop-color="#523a2f"/><stop offset=".32" stop-color="#78543c"/><stop offset=".62" stop-color="#b47e51"/><stop offset="1" stop-color="#6f4b36"/></linearGradient>
    <radialGradient id="plant-endgrain" cx=".4" cy=".4" r=".72"><stop stop-color="#f8db9a"/><stop offset=".55" stop-color="#e5b573"/><stop offset="1" stop-color="#d1985d"/></radialGradient>
    <pattern id="plant-guides" width="12" height="12" patternUnits="userSpaceOnUse"><path d="M12 0H0V12" fill="none" stroke="#a58b60" stroke-opacity=".22" stroke-width=".65"/></pattern>
    <pattern id="plant-pollen" width="5" height="5" patternUnits="userSpaceOnUse"><circle cx="1" cy="1.5" r=".6" fill="#834c2b"/><circle cx="3.6" cy="3.5" r=".5" fill="#fff3ae"/></pattern>
    <pattern id="plant-soil" width="11" height="8" patternUnits="userSpaceOnUse"><path d="m1 3 2 -.5m4 4 2 .4" stroke="#a2845f" stroke-opacity=".48" stroke-width=".75"/></pattern>
  </defs>`;
  function flower() {
    const petal = (d, veins) => `<path d="${d}" fill="url(#plant-petal)" stroke="#803a53" stroke-width="1.5"/><path d="${veins}" fill="none" stroke="#853c5a" stroke-opacity=".41" stroke-width=".75"/>`;
    const anther = (x,y,angle) => `<g transform="translate(${x} ${y}) rotate(${angle})"><path d="M0-15C9-20 13-10 10 2Q13 14 5 18Q0 20-1 15Q-9 19-10 6Q-13-7-7-14Q-3-18 0-15Z" fill="url(#plant-gold)" stroke="#805128" stroke-width="1.2"/><path d="M0-15C9-20 13-10 10 2Q13 14 5 18Q0 20-1 15Q-9 19-10 6Q-13-7-7-14Q-3-18 0-15Z" class="plant-anther-pollen" fill="url(#plant-pollen)" opacity=".65"/><path class="plant-anther-seam" d="M0-13Q-3 0-1 15" fill="none" stroke="#8a562d" stroke-width=".8"/></g>`;
    return `<ellipse cx="204" cy="269" rx="57" ry="7" fill="#9e7259" opacity=".15"/><path fill="url(#plant-stalk)" stroke="#375939" stroke-width="1.3" d="M194 223Q200 245 196 269Q201 274 210 270Q210 245 214 220Z"/><path d="M203 235Q206 253 201 269" stroke="#f4dd9a" stroke-opacity=".63" fill="none"/>` +
      marked(0, petal('M200 219C137 198 102 158 99 114C97 85 104 72 121 70C144 64 157 85 167 108C181 143 189 193 200 219Z','M121 78Q123 153 192 209M105 89Q115 136 139 154M143 85Q141 124 154 157M109 120Q114 145 135 165M156 108Q158 143 176 177M123 151Q139 183 184 206')+
      petal('M209 216C219 177 219 132 240 95C252 70 270 59 286 73C312 91 291 142 271 169C254 191 225 207 209 216Z','M280 76Q275 154 213 208M289 90Q281 141 260 163M271 72Q258 99 253 129M297 112Q290 144 266 163M251 108Q239 133 236 165M274 145Q254 182 226 200')+
      petal('M198 216C141 219 92 187 79 154C67 128 89 122 102 130C134 137 160 173 198 216Z','M83 142Q112 181 192 212M89 132Q114 141 138 173M94 164Q126 195 173 207M122 157Q145 170 170 197')+
      petal('M210 217C234 188 268 129 306 127C329 130 325 150 314 170C293 199 247 220 210 217Z','M313 136Q293 175 219 211M316 148Q297 178 265 188M294 137Q273 155 264 172M303 175Q283 200 243 210M275 158Q251 178 238 197'))+
      marked(3,`<path fill="url(#plant-sepal)" stroke="#38583f" stroke-width="1.5" d="M204 235Q155 242 129 210Q169 213 190 222Q226 221 274 197Q263 227 215 235Z"/><path d="M137 214Q164 226 194 229M262 207Q239 225 210 231M153 220l13-1m4 8 16-1m62-11-16 11" fill="none" stroke="#ced299" stroke-opacity=".75" stroke-width=".8"/>`)+
      marked(2,`<path d="M199 209Q174 164 166 116M211 209Q233 162 244 120" stroke="#856039" stroke-width="5.6" stroke-linecap="round" fill="none"/><path d="M198 207Q173 163 165 121M210 207Q233 159 242 123" stroke="#fff29a" stroke-opacity=".78" stroke-width="2.1" fill="none"/>`)+
      marked(1,anther(166,116,-18)+anther(244,120,20))+
      marked(5,`<path d="M198 189Q201 140 199 89Q204 83 209 89Q209 139 213 188Z" fill="url(#plant-stalk)" stroke="#63754a" stroke-width="1.4"/><path d="M204 92Q207 136 205 189" stroke="#f8e29a" stroke-width="1" stroke-dasharray="1.5 1" fill="none"/>`)+
      marked(4,`<path d="M190 86C181 79 184 71 194 72Q202 63 207 72Q218 67 222 77Q224 87 211 91Q199 94 190 86Z" fill="url(#plant-sepal)" stroke="#4a6940" stroke-width="1.5"/><path d="M189 78q6-2 10 1m-1-7 4 5m5 1q6-3 11 1" stroke="#f5dc91" stroke-width="1.2" fill="none"/><g fill="#e6b644" stroke="#85552c" stroke-width=".25"><circle cx="196" cy="77" r="1.3"/><circle cx="204" cy="76" r="1.5"/><circle cx="214" cy="78" r="1.1"/><circle cx="208" cy="82" r="1.2"/></g>`)+
      marked(6,`<path d="M198 177Q205 172 213 178C217 190 233 195 232 213C231 241 182 242 179 215Q177 196 198 177Z" fill="url(#plant-sepal)" stroke="#4e6846" stroke-width="2.3"/><path d="M202 183Q222 194 224 208Q225 226 204 230Q184 226 186 210Q187 196 202 183Z" fill="url(#plant-ovary)" stroke="#ac8150" stroke-width=".9"/><path d="M203 185Q207 204 203 229M187 211Q201 212 221 203" fill="none" stroke="#a87a51" stroke-width="1"/><g class="plant-ovules" fill="#ddb76d" stroke="#986647" stroke-width=".8"><ellipse cx="195" cy="206" rx="4" ry="5" transform="rotate(-24 195 206)"/><ellipse cx="214" cy="199" rx="4" ry="5" transform="rotate(25 214 199)"/><ellipse cx="214" cy="216" rx="4" ry="5.4"/><ellipse cx="195" cy="218" rx="3.6" ry="4.4"/></g><path class="plant-ovule-glints" d="M194 205v1.3m20-8.5v1.3m0 15.7v1.6m-19 .6v1.4" fill="none" stroke="#fff0aa" stroke-linecap="round" stroke-width="1.35"/><path d="M189 208Q191 203 194 199M213 225Q217 224 219 220" fill="none" stroke="#fff5c4" stroke-width="1"/>`);
  }
  function tree() {
    const leaf = (x,y,a,s,k) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${s})"><path d="M-13 2Q-8-9-2-7L1-9L6-6L14-4Q12 2 7 5L4 8L0 6Q-8 9-13 2Z" fill="${['#668154','#7c9958','#96ab63','#4f704f','#b0b970'][k]}" stroke="#48684a" stroke-width=".65"/><path d="M-13 3Q-4 1 10-4M-7 2-3-4m2 5 4 4m-2-5 5-4m-12 6 5 2" fill="none" stroke="#e1d89a" stroke-opacity=".72" stroke-width=".7"/></g>`;
    const canopy = [[99,58],[121,53],[141,54],[160,64],[175,78],[184,91],[171,112],[150,118],[131,116],[109,111],[88,118],[73,107],[70,89],[80,73],[97,82],[117,76],[139,77],[158,92],[130,94],[108,98],[93,95],[126,62],[146,101],[84,92],[105,72],[152,70],[178,101],[115,88],[157,108],[103,111],[135,107],[166,82],[89,69],[109,61],[144,62]].map(([x,y],i)=>leaf(x,y,(i*37)%165-80,.72+(i%5)*.085,i%5)).join('');
    // Irregular growth around an off-center pith; one pale band and one dark band are shown together.
    const ring = (r,phase) => Array.from({length:33},(_,i)=>{const a=i*Math.PI/16, q=1+.055*Math.sin(a*3+phase)+.025*Math.cos(a*7),x=279+r*q*Math.cos(a),y=141+.92*r*q*Math.sin(a);return (i?'L':'M')+x.toFixed(1)+' '+y.toFixed(1);}).join(' ')+'Z';
    const rings = [53,47,40,33,26,20,14,8,3].map((r,i)=>`<path class="plant-year-ring${i===2||i===3?' plant-year-pair':''}" d="${ring(r,i*.4)}" fill="none" stroke="${i%2?'#9a603d':'#a56e44'}" stroke-opacity=".74" stroke-width="${i%3===0?2.15:1.05}"/>`).join('');
    const rays = Array.from({length:14},(_,i)=>{const a=i*6.283/14+.12;return `<path d="M${279+9*Math.cos(a)} ${141+9*Math.sin(a)}L${279+(48+i%3*3)*Math.cos(a)} ${141+(43+i%5*2)*Math.sin(a)}"/>`;}).join('');
    const bark = Array.from({length:29},(_,i)=>{const a=i*Math.PI*2/29, c=Math.cos(a), s=Math.sin(a);return `<path d="M${284+67*c} ${139+63*s}q${5*s} ${-4*c} ${-6*c} ${-5*s}" stroke="${i%2?'#bc8855':'#522f25'}" stroke-opacity=".8" stroke-width="${i%3===0?1.8:1}"/>`;}).join('');
    return `<path d="M52 230Q100 221 137 228T207 227L212 267H56Z" fill="url(#plant-soil)" opacity=".9"/><path d="M55 230Q103 222 140 228T204 227M59 230l5-4m1 4 8-5m117 3 4-6m1 6 8-4" fill="none" stroke="#a1895a" stroke-width="1.4"/>`+
      marked(3,`<g fill="none" stroke="#7f553b" stroke-linecap="round"><path d="M128 222Q120 238 108 244T85 253M126 229Q133 245 121 263M133 226Q150 245 181 250" stroke-width="8"/><path d="M96 249L75 245M108 244L100 258M154 242L164 259M124 249L135 265M175 249l19-5m-28 12 1 8m-64-9-8 7M125 260l-11 7" stroke-width="2"/><path d="M129 228Q123 240 92 252M133 231Q148 243 174 248" stroke="#d3a06f" stroke-width="1.1"/></g>`)+
      marked(2,`<path d="M109 230Q121 213 119 169L135 165Q131 213 145 231Q129 225 109 230Z" fill="url(#plant-wood)" stroke="#62432f" stroke-width="1.8"/><path d="M123 181q1 31-5 44m10-46q-2 30 1 45m3-26q0 13 5 25m-10-33q-5 9-4 15" fill="none" stroke="#3b2c23" stroke-opacity=".65" stroke-width=".85"/><path d="M128 174q-1 26 2 47" stroke="#e2b076" stroke-opacity=".53" fill="none"/>`)+
      marked(1,`<g fill="none" stroke-linecap="round"><path d="M126 177Q119 153 89 132L76 105M127 177Q150 148 165 119L178 99M126 163Q134 127 130 77" stroke="#775037" stroke-width="7.7"/><path d="M100 140L102 91M151 141L153 96M129 115L112 84M110 149l-20-13m61 5 15-9m-35-18 13-26m-44 29L84 97" stroke="#866145" stroke-width="2.8"/><path d="M89 132q23 13 37 43q22-25 39-55m-32-42q4 51-6 82" stroke="#c69b66" stroke-width="1"/></g>`)+
      marked(0,canopy)+
      `<path d="M140 191L221 159M139 205L222 176" stroke="#a38254" stroke-dasharray="3 3" fill="none"/><ellipse cx="286" cy="197" rx="71" ry="11" fill="#8f6343" opacity=".19"/>`+
      marked(4,`<path d="M286 72Q317 73 338 95L346 104Q364 132 351 163L345 179Q322 203 293 204L280 205Q246 203 229 182L220 171Q204 142 216 114L224 98Q249 70 278 74Z" fill="url(#plant-wood)" stroke="#5d4030" stroke-width="2.5"/>${bark}`)+
      marked(5,`<ellipse cx="284" cy="139" rx="63" ry="58.5" fill="#9cb36a" stroke="#426c51" stroke-width="1.2"/><ellipse class="plant-cambium-band" cx="284" cy="139" rx="60.5" ry="56.5" fill="none" stroke="#d6d895" stroke-width="1.3"/>`)+
      marked(6,`<ellipse cx="284" cy="139" rx="57.5" ry="54" fill="url(#plant-endgrain)" stroke="#93613f" stroke-width=".8"/>${rings}<g fill="none" stroke="#a66f49" stroke-width=".8" opacity=".32">${rays}</g><circle cx="279" cy="141" r="2.1" fill="#81593f"/>`);
  }
  root.innerHTML = `<style>
    .plant-station{color:#243c39;background:radial-gradient(ellipse at top left,#f8fafd,#e9ebee 75%);border:2px solid #929497;border-radius:16px;padding:clamp(10px,2vw,24px);text-align:left}.plant-kicker{font-size:11px;font-weight:750;letter-spacing:.13em;text-transform:uppercase;color:#53614a!important}.plant-station h3{margin-top:.08em!important}
    .plant-station h3,.plant-station h4{font-family:Georgia,serif;color:#284a40;margin:.4em 0}
    .plant-station h3{font-size:clamp(23px,3vw,33px)}.plant-station p{color:#364944;margin:.4em 0}
    .plant-station button{color:#25473b;background:#f8fafd;border:1px solid #7b7d80;border-radius:9px;min-height:44px;min-width:44px;font:inherit;padding:5px 10px;cursor:pointer}
    .plant-station button[aria-pressed=true]{color:white;background:#355c4d}
    .plant-station button:focus-visible{outline:3px solid #674baa;outline-offset:2px}
    .plant-tabs,.plant-options{display:flex;flex-wrap:wrap;gap:6px;margin:10px 0}
    .plant-layout{display:grid;grid-template-columns:minmax(0,1.4fr) minmax(180px,1fr);gap:14px;align-items:center}
    .plant-layout figure{margin:0}.plant-layout svg{width:100%;height:auto;display:block}
    .plant-layout figcaption{font:italic 14px/1.3 Georgia,serif;color:#555a46;padding:5px 4px}.plant-layout svg{background:#f3f5f8;border-radius:13px;box-shadow:0 5px 12px #484a4d25}
    .plant-info{border-left:3px solid #909295;padding:8px 10px 9px 12px;background:#f9fbfe;border-radius:0 8px 8px 0}.plant-info strong{font-size:1.12em;color:#304d3e}
    .plant-station [data-tissue],.plant-station [data-pin]{cursor:pointer}
    .plant-station [data-pin] text{pointer-events:none}
    .plant-station [data-tissue].chosen{filter:drop-shadow(0 0 1px #fff) drop-shadow(0 0 2px #623a82)}.plant-station .plant-pin-outline{fill:none;stroke:#ebd6a0;stroke-width:1.5}.plant-station .chosen .plant-pin-outline{stroke:#fffaf0;stroke-width:2.8;stroke-dasharray:16 3;filter:drop-shadow(0 0 1.2px #4e2b6b)}.plant-station .chosen .plant-pin-disc{fill:#552d70}.plant-station [data-tissue] path,.plant-station [data-tissue] ellipse{pointer-events:visiblePainted}
    @media(max-width:700px){.plant-layout{grid-template-columns:1fr}}
    /* Conservatory glazing serves as the room; the selected botanical specimen stays on a plain light plate. */
    .plant-station{--leaf-gold:#f2c981;position:relative;isolation:isolate;overflow:hidden;color:#fcf2dc;border:1px solid #80936c;background:linear-gradient(135deg,#244839dd,#153329ed 61%,#101f23),var(--chapter-art,none) center/cover;box-shadow:inset 0 0 0 3px #63876638,0 6px 14px #121f2452}
    .plant-station::before{content:'';position:absolute;inset:0 0 auto;height:10rem;z-index:-1;pointer-events:none;background:repeating-linear-gradient(90deg,#0a242820 0 2px,transparent 2px 10.9%,#a0b47738 10.9% 11.3%),radial-gradient(ellipse at 78% -34%,#d1d98389 0%,#adc37539 38%,transparent 71%);mask-image:linear-gradient(black,transparent)}
    .plant-station .plant-kicker{color:#f4db9c!important;letter-spacing:.13em}
    .plant-station h3,.plant-station h4,.plant-station p{color:#faf2da}
    .plant-station button{border-color:#9aa87d;color:#eff4db;background:linear-gradient(#36574d,#26453b);box-shadow:0 2px 0 #102b24}
    .plant-station button[aria-pressed=true],.plant-station [data-next]{color:#17352b;background:linear-gradient(#f6e6a9,#dfcc8a);border-color:#c9cbce;box-shadow:0 2px 0 #5a5c5f}
    .plant-station button:focus-visible{outline-color:#ffe098}
    .plant-tabs{border-bottom:1px solid #b3c29371;padding-bottom:.65rem;margin:.5rem 0 .8rem}
    .plant-layout{align-items:start;gap:clamp(10px,2vw,18px)}
    .plant-layout figure{min-width:0;border:1px solid #839974;border-radius:13px;background:linear-gradient(148deg,#7692723b,#102b29);box-shadow:0 5px 0 #102422;padding:8px}
    .plant-layout .plant-plate-mark{padding:0 .3rem .5rem;display:flex;justify-content:space-between;gap:8px;color:#d9e4bc;letter-spacing:.1em;text-transform:uppercase;font-size:.66rem;font-weight:850}
    .plant-layout .plant-plate-mark span:last-child{white-space:nowrap}
    .plant-layout svg{border-radius:9px;border:1px solid #a6a8ab;box-shadow:0 0 15px #e1c97825}
    .plant-layout figcaption{color:#e7ecd5;padding:.55rem .35rem .2rem;font:.82rem/1.35 system-ui,sans-serif}
    .plant-layout .plant-field-key{min-width:0}
    .plant-layout .plant-info{border:1px solid #a9abae;border-inline-start:4px solid #a3a5a8;border-radius:10px;background:linear-gradient(148deg,#f8fafd,#e2e4e7);padding:10px 12px;color:#263f35;box-shadow:0 4px 10px #11201c66;font-size:.94rem}
    .plant-layout .plant-info strong{color:#263c31;font-family:Georgia,serif}
    .plant-layout .plant-info p{color:#263f35}
    .plant-station [data-tissue].chosen{filter:drop-shadow(0 0 1.4px #f7e1a3) drop-shadow(0 0 3px #76468f) drop-shadow(0 0 4px #fff8dc)}
    /* Select the tissue, not the pin: make the teaching detail visibly stronger. */
    .plant-station svg[data-plant-explore=true] [data-tissue]:not(.chosen){opacity:.83}
    .plant-station .plant-ovule-glints{opacity:0;pointer-events:none}
    .plant-station svg[data-plant-explore=true] .chosen .plant-anther-pollen{opacity:1}
    .plant-station svg[data-plant-explore=true] .chosen .plant-anther-seam{stroke:#72402c;stroke-width:1.2}
    .plant-station svg[data-plant-explore=true] .chosen .plant-ovules{fill:#ffdf89;stroke:#86384c;stroke-width:1.2}
    .plant-station svg[data-plant-explore=true] .chosen .plant-ovule-glints{opacity:1}
    .plant-station svg[data-plant-explore=true] .chosen .plant-cambium-band{stroke:#e7f593;stroke-width:2.1}
    .plant-station svg[data-plant-explore=true] .chosen .plant-year-pair{stroke:#794346;stroke-opacity:1;stroke-width:2}
    @media(max-width:700px){.plant-tabs{margin-bottom:.55rem}.plant-station .plant-layout figure{padding:5px}}
    </style><section class="plant-station"><p class="plant-kicker">Panther Academy · Glasshouse conservatory</p><h3>Plant Anatomy Explorer</h3><div class="plant-tabs"></div><div class="plant-layout"><figure><div class="plant-plate-mark" aria-hidden="true"><span>Conservatory collection</span><span>Field plate</span></div><svg viewBox="0 0 408 282" role="img"></svg><figcaption></figcaption></figure><div class="plant-field-key"><h4 class="plant-task"></h4><div class="plant-info" aria-live="polite"></div><div class="plant-options"></div></div></div></section>`;
  const section = root.querySelector('.plant-station');
  const find = selector => section.querySelector(selector);
  function render() {
    const model = plates[plate], quiz = question >= 0;
    find('.plant-tabs').innerHTML = Object.entries(plates).map(([id, item]) =>
      '<button type="button" data-plate="'+id+'" aria-pressed="'+(!quiz && plate===id)+'">'+item.title+'</button>').join('')+
      '<button type="button" data-start-quiz aria-pressed="'+quiz+'">No-label quiz</button>';
    find('.plant-task').textContent = quiz ? 'Question '+(question+1)+' of '+prompts.length+' · '+prompts[question][1] : 'Choose a part';
    const svg = find('svg');
    svg.setAttribute('data-plant-explore',String(!quiz));
    svg.setAttribute('aria-label', model.title+' with numbered structures. Use the matching buttons to explore.');
    svg.innerHTML = plateDefs+'<rect x="1" y="1" width="406" height="278" rx="15" fill="url(#plant-paper)" stroke="#bba574"/><rect x="10" y="10" width="388" height="260" rx="9" fill="url(#plant-guides)" stroke="#ccb07a" stroke-width=".6"/><path d="M14 25V14H25M383 14h11v11M14 255v11h11m358 0h11v-11" fill="none" stroke="#a38655" stroke-width="1.2"/>'+
      (plate==='flower' ? flower() : tree())+
      model.parts.map(([, , , x,y,tx,ty],i)=>'<g data-pin="'+i+'" aria-hidden="true"><path d="M'+x+' '+y+' L'+tx+' '+ty+'" fill="none" stroke="#685d46" stroke-width="1.2"/><circle cx="'+tx+'" cy="'+ty+'" r="2" fill="#493f36"/><circle cx="'+x+'" cy="'+y+'" r="21" fill="#000" fill-opacity="0" pointer-events="all"/><circle cx="'+x+'" cy="'+y+'" r="12" fill="#31564a" class="plant-pin-disc"/><circle cx="'+x+'" cy="'+y+'" r="12.8" fill="none" stroke="#ebd6a0" stroke-width="1.5" class="plant-pin-outline"/><text x="'+x+'" y="'+(y+4.5)+'" text-anchor="middle" fill="white" font-family="sans-serif" font-size="13" font-weight="bold">'+(i+1)+'</text></g>').join('');
    find('figcaption').textContent = model.caption;
    find('.plant-options').innerHTML = model.parts.map(([name,,hint], i)=>'<button type="button" data-part="'+i+'" aria-label="Part '+(i+1)+', '+(quiz?hint:name)+'">'+(i+1)+(quiz?'':' · '+name)+'</button>').join('');
    find('.plant-info').textContent = quiz ? 'Choose a numbered part on the diagram or in the field key.' : '';
    if (!quiz) explain(selected);
  }
  function explain(index) {
    const quiz = question >= 0, [label,job] = plates[plate].parts[index];
    section.querySelectorAll('[data-tissue],[data-pin]').forEach(node=>node.classList.toggle('chosen',Number(node.dataset.tissue ?? node.dataset.pin)===index));
    section.querySelectorAll('[data-part]').forEach(button=>button.setAttribute('aria-pressed',String(Number(button.dataset.part)===index)));
    if (quiz && index !== prompts[question][2]) {
      find('.plant-info').textContent = 'Look again. Part '+(index+1)+' has a different job. Try another number.';
      return;
    }
    selected=index;
    if(quiz&&!answered&&typeof RallyWallet!=='undefined')RallyWallet.answer();
    answered=quiz;
    find('.plant-info').innerHTML = '<strong>'+(quiz?'Correct! ':'')+label+'</strong><p>'+job+'</p>'+
      (quiz?'<button type="button" data-next>'+ (question+1===prompts.length?'Finish quiz':'Next question')+'</button>':'');
    if (quiz) find('[data-next]').focus();
  }
  function onClick(event) {
    const button=event.target.closest('button,[data-pin],[data-tissue]');
    if (!button || !section.contains(button)) return;
    if (button.hasAttribute('data-plate')) {
      plate=button.dataset.plate; question=-1; selected=0; answered=false; render(); find('[data-plate="'+plate+'"]').focus();
    } else if (button.hasAttribute('data-start-quiz') || button.hasAttribute('data-next')) {
      question=button.hasAttribute('data-start-quiz')?0:question+1;
      if(question===prompts.length) {
        if(typeof RallyWallet!=='undefined')RallyWallet.round();
        question=-1; selected=0; answered=false; render();
        find('.plant-info').textContent='Field quiz complete! You identified all four structures.';
        find('[data-start-quiz]').focus(); return;
      }
      plate=prompts[question][0]; answered=false; render(); find('[data-part]').focus();
    } else if (!answered) explain(Number(button.dataset.pin ?? button.dataset.part ?? button.dataset.tissue));
  }
  section.addEventListener('click',onClick);
  render();
  return ()=>section.removeEventListener('click',onClick);
}
// Original schematic illustrations. Positions and sizes are simplified for comparison.
