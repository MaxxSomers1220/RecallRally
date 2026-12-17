// The final duel has already saved its seal and coins. This scene owns only
// its playback clock. Seeking, pausing and replaying never advance a duel.
const RigbyFilm=(()=>{
  const duration=12.6,tau=2*Math.PI;
  const clamp=x=>Math.max(0,Math.min(1,x));
  const mix=(a,b,t)=>a+(b-a)*t;
  const ramp=(t,a,b)=>clamp((t-a)/(b-a));
  const ease=(t,a,b)=>{const p=ramp(t,a,b);return p*p*(3-2*p);};
  const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
  const move=(x,y,s=1)=>`translate(${x} ${y}) scale(${s})`;
  const place=(el,x)=>el.setAttribute('transform',x);
  const fade=(el,x)=>el.setAttribute('opacity',clamp(x));
  const light=(x,y,r)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="url(#rf-light)"/>`;
  const glint='<path d="M0-12Q1-1 8 0Q1 1 0 12Q-1 1-8 0Q-1-1 0-12" fill="#fff8c7"/>';
  const key=`<g stroke="#7c441d" stroke-width="2" fill="url(#rf-gold)" stroke-linejoin="round">
    <path d="M-4 8V44H12V39H6V35H14V29H4V8Z"/>
    <circle r="13"/><circle r="7" fill="#503868"/><path d="M0-6L4 0 0 6-4 0Z" fill="#8affff"/></g>`;

  // Hand-drawn Airedale in profile. The shoulders, hips, paws, jaw, ears
  // and tail have separate pivots so the feet can plant during a gallop.
  function leg(i){
    const far=i<2;
    return `<g data-leg="${i}" stroke="#281c22" stroke-linecap="round" stroke-linejoin="round">
      <path stroke-width="2.1" fill="${far?'#aa5426':'#f3a64a'}"/>
      <path stroke-width="2.2" fill="${far?'#914620':'url(#rf-fur)'}"/>
      <g stroke-width="1.9">
        <path d="M-6-6 Q-14-6-15 1Q-17 6-12 7L5 7Q11 6 7-6" fill="${far?'#bd692c':'#efa449'}"/>
        <path d="M-9 6Q-10 3-7 1M-3 7Q-4 4-1 2" fill="none" stroke-width="1.25"/>
      </g></g>`;
  }
  const dog=()=>`<g id="rf-dog" stroke-linejoin="round" stroke-linecap="round">
    ${leg(0)}${leg(1)}
    <g id="rf-body" stroke="#261c23" stroke-width="2.5">
      <g transform="translate(57 -13)"><g id="rf-tail">
        <path d="M-9 6Q24-1 21-46Q21-55 27-48L32-38 35-44Q45-19 32-5L39-8Q32 10 16 11L21 15Q-5 21-9 6Z" fill="#da8634"/>
        <path d="M-8 5 Q24-6 21-46Q31-28 26-14L30-18Q29-4 20 2L24 1Q11 14-8 13" fill="#30272a" stroke="none"/>
        <path d="M25-48L31-36 34-40 35-27 30-33 30-28Z" fill="#ffd080" stroke="none"/>
      </g></g>
      <path fill="url(#rf-fur)" d="M-76-48Q-58-56-39-38Q-26-29 7-28C37-28 61-37 70-9Q75 14 56 27L58 18Q44 21 37 8Q17 14-12 22L-9 28-25 24-25 30Q-48 40-61 21L-64 27Q-76 17-74 7L-80 13Q-84-10-76-48Z"/>
      <path fill="url(#rf-saddle)" stroke="none" d="M-70-44Q-48-46-39-37Q-27-28 10-27C34-27 61-36 69-8L62-15 64-3 51-12Q50-1 33 8L35-1 20 9 22 3Q6 16-19 15L-14 10-37 16-35 2-50 8-47-16Z"/>
      <path fill="#635461" stroke="none" opacity=".66" d="M-42-34Q-21-23 9-25Q37-27 46-24L30-21 36-19Q2-21-13-14L-9-19-28-17-23-23Z"/>
      <path fill="#ffca72" stroke="none" d="M-73-28L-62-17-56-24-57 0-46-5-55 16-59 10-63 16-66-3-71 2Z"/>
    </g>
    ${leg(2)}${leg(3)}
    <g id="rf-neck" stroke="#241b23" stroke-width="2.3">
      <path d="M-80-24L-69-47-38-38-34-23Q-40-6-70 2Z" fill="#35292b"/>
      <path d="M-77-23Q-53-17-38-42L-32-31Q-42-9-74-12Z" fill="#2e8888"/>
      <path d="M-72-20Q-50-16-36-36" fill="none" stroke="#a5f5e4" stroke-width="1.4"/>
      <g transform="translate(-68 -12)">
        <circle r="7" fill="url(#rf-gold)"/><g id="rf-tag">${key}</g>
      </g>
      <g transform="translate(-65 -48)"><g id="rf-head">
        <path id="rf-far-ear" d="M-14-26Q-43-42-47-30L-40-6Q-35-4-26-14Z" fill="#38292a"/>
        <path d="M-29-19Q-22-39 3-33L-2-39Q18-35 27-20L27-26Q36-14 34 4L40 1Q36 16 28 19L34 22Q23 34 2 30L-18 21-35 5Z" fill="url(#rf-saddle)"/>
        <path fill="url(#rf-fur)" stroke="none" d="M-28-18Q-15-30-3-28L-7-23 5-27Q7-16 16-13L12-9 18-5 12 9 17 12Q15 26-4 30L-31 16-36 3Z"/>
        <path d="M-19 3Q-8 4-1 18Q-11 32-32 24L-41 12Z" fill="#48212a"/>
        <g id="rf-jaw">
          <path d="M-42 18Q-24 26-7 11Q-5 24-18 30L-16 35-27 32-32 38-37 30-45 31Z" fill="#e99b42"/>
          <path id="rf-tongue" d="M-21 16Q-29 21-32 31C-36 44-50 40-46 29Q-43 23-38 19Z" fill="#ff8293"/>
        </g>
        <path d="M-29-12Q-20-16-14-7L-19 4-34 7Z" fill="#43242b" stroke="none"/>
        <g id="rf-eyes" stroke-width="1.6">
          <ellipse cx="-24" cy="-1" rx="5" ry="7" fill="#fff5da"/>
          <ellipse cx="-6" cy="-2" rx="9" ry="11" fill="#fff5da"/>
          <ellipse cx="-26" cy="-1" rx="3.6" ry="6" fill="#341c19"/>
          <ellipse cx="-9" cy="-2" rx="6" ry="8" fill="#482525"/>
          <circle cx="-10" cy="-3" r="4" fill="#191928"/>
          <path d="M-14 3Q-10 7-6 3" fill="none" stroke="#bb7933"/>
          <g fill="white" stroke="none"><circle cx="-9" cy="-6" r="2.9"/><circle cx="-26" cy="-4" r="1.7"/></g>
        </g>
        <path fill="#ffe0a0" stroke="none" d="M-34-5Q-32-18-22-18L-25-15-19-16-22-11Q-29-12-34-5ZM-16-10Q-7-25 7-14L2-14 8-10 3-10 7-6Q-5-16-16-10Z"/>
        <path fill="url(#rf-beard)" d="M-30 2Q-16-2-6 8L-10 8 3 15-5 15Q-7 23-18 27L-15 22-27 27-23 21-33 24-36 18-47 26-47 21-54 24Q-58 9-47 5Z"/>
        <path d="M-40 10Q-40 18-33 17Q-26 17-23 14" fill="none" stroke-width="1.9"/>
        <path d="M-54 4Q-47-3-35 1Q-28 4-36 11Q-42 16-49 11Z" fill="#201c26"/>
        <path d="M-50 5Q-45 2-40 4" stroke="#91808b" fill="none" stroke-width="2.6"/>
        <path d="M-19 9l3 2m-8-4 1 1m-5 3 1 1" fill="none" stroke="#9b5730" stroke-width="1.2"/>
        <g transform="translate(16 -26)"><g id="rf-ear">
          <path d="M-4 6Q-2-8 10-7L37 9Q43 15 34 23L17 34Q11 37 8 26Z" fill="#34262a"/>
          <path d="M2-3Q6 0 13 25L18 31Q12 36 10 27L0 3Z" fill="#e38c37" stroke="none"/>
          <path d="M12-3L35 10Q40 14 34 19L28 22Q35 10 12-3" fill="#ffa551" stroke="none"/>
        </g></g>
      </g></g>
    </g>
  </g>`;


  function gate(){
    // Two rails and a gilded portcullis slide up into the stone arch.
    return `<g clip-path="url(#rf-arch)">
      <g id="rf-bars" stroke-linejoin="round">
        <path d="M410 95H790V510H410Z" fill="#5363d4" opacity=".14"/>
        ${repeat(8,i=>`<g transform="translate(${439+46*i})">
          <path d="M-7 90H7V454L15 472 0 505-15 472-7 454Z" stroke="#10142e" stroke-width="3" fill="url(#rf-steel)"/>
          <path d="M-3 120V456" stroke="#acbfe6" stroke-width="2"/>
          <path d="M0 454L8 472 0 489-8 472Z" fill="url(#rf-gold)"/>
          <path d="M0 279Q4 252 23 234Q42 252 46 279" stroke="#887f9a" stroke-width="6" fill="none"/>
        </g>`)}
        <path d="M418 277H780V297H418ZM418 434H780V453H418Z" fill="url(#rf-steel)" stroke="#e4c688" stroke-width="3"/>
        ${repeat(8,i=>`<circle cx="${439+46*i}" cy="444" r="5" fill="#f9cd80"/>`)}
        <g transform="translate(600 287)">
          <path d="M-94 0Q-52-12-38-38Q-6-51 0-75Q6-51 38-38Q52-12 94 0Q52 12 38 38Q6 51 0 75Q-6 51-38 38Q-52 12-94 0Z" fill="#202344" stroke="url(#rf-gold)" stroke-width="5"/>
          <circle r="41" fill="url(#rf-steel)" stroke="#ffe59d" stroke-width="4"/>
          <circle r="32" fill="#674986" stroke="#ffc55d" stroke-dasharray="3 4" stroke-width="4"/>
          <path d="M-5 1a11 11 0 1 1 10 0L10 19H-10Z" fill="#1a1230" stroke="#edcf97" stroke-width="2"/>
        </g>
      </g>
    </g>
    ${repeat(10,i=>{
      const a=Math.PI*(1+i/9),x=600+207*Math.cos(a),y=267+175*Math.sin(a);
      return `<g class="rescue-sigil rune-earned" transform="translate(${x} ${y})">${light(0,0,43)}
        <circle r="17" stroke="#613e47" stroke-width="3" fill="url(#rf-gold)"/>
        <circle r="13" fill="#633c42"/>
        <path d="M-8 0-2 6 8-6" fill="none" stroke="#ffe89b" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></g>`;
    })}
    <g id="rf-key">${light(0,4,58)}${key}</g>
    <g id="rf-burst">${light(600,285,270)}
      ${repeat(18,i=>`<path transform="translate(600 285) rotate(${i*20})" d="M-6 0L0 ${75+65*(i%3)} 6 0Z" fill="#fff2bb" opacity=".58"/>`)}</g>`;
  }

  function markup(){
    // Mirror the saved hero to put their empty hand on Rigby's side.
    // The film drives the joints instead of the ambient HeroMotion clock.
    const hero=renderGameHero(avatarLook,{idPrefix:'rf-friend',pose:'victory'})
      .replace('hero-motion-rig','rf-performer').replace(/<text[\s\S]*?<\/text>/g,'');
    return `<dialog id="rigby-cinema" class="rigby-cutaway" aria-label="Rigby’s escape">
      <div class="rf-player">
        <div class="rf-scene illustrated-rescue" data-rescue-stage="10">
          <svg viewBox="0 0 1200 700" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="A golden key unlocks the Moonstone gate. Rigby runs away from the Keeper and leaps up to greet ${esc(heroName)}.">
            <defs>
              <linearGradient id="rf-fur" x2=".3" y2="1"><stop stop-color="#ac542d"/><stop offset=".52" stop-color="#e58837"/><stop offset="1" stop-color="#ffbf62"/></linearGradient>
              <linearGradient id="rf-saddle" x2=".2" y2="1"><stop stop-color="#473b48"/><stop offset="1" stop-color="#1e1721"/></linearGradient>
              <linearGradient id="rf-beard" x2="0" y2="1"><stop stop-color="#ffe2a0"/><stop offset=".6" stop-color="#f6b65c"/><stop offset="1" stop-color="#d87a39"/></linearGradient>
              <linearGradient id="rf-steel"><stop stop-color="#181930"/><stop offset=".4" stop-color="#54537a"/><stop offset="1" stop-color="#222443"/></linearGradient>
              <linearGradient id="rf-gold" x2=".2" y2="1"><stop stop-color="#ffffcd"/><stop offset=".34" stop-color="#ffc663"/><stop offset=".67" stop-color="#e79231"/><stop offset="1" stop-color="#fff7bf"/></linearGradient>
              <linearGradient id="rf-day" x2=".78" y2=".6"><stop stop-color="#ffecd2"/><stop offset=".55" stop-color="#ffb86c" stop-opacity=".64"/><stop offset="1" stop-color="#fc819b" stop-opacity=".13"/></linearGradient>
              <radialGradient id="rf-light"><stop stop-color="#fffde4"/><stop offset=".23" stop-color="#ffdf62" stop-opacity=".82"/><stop offset="1" stop-color="#ffad37" stop-opacity="0"/></radialGradient>
              <radialGradient id="rf-edge"><stop offset=".54" stop-color="#111733" stop-opacity="0"/><stop offset="1" stop-color="#100c30" stop-opacity=".68"/></radialGradient>
              <radialGradient id="rf-shadow"><stop stop-color="#110d26" stop-opacity=".85"/><stop offset="1" stop-color="#140d29" stop-opacity="0"/></radialGradient>
              <clipPath id="rf-arch"><path d="M424 512V281A176 161 0 0 1 776 281V512Z"/></clipPath>
              <g id="rf-spark">${light(0,0,22)}${glint}</g>
              <g id="rf-lantern">
                <path fill="url(#rf-steel)" stroke="#121b3a" stroke-width="8" d="M-26 0V-156H-44V-175H44V-156H26V0"/>
                ${light(0,-210,140)}<path fill="#ffe593" stroke="#3e2943" stroke-width="6" d="M-16-174L-32-236H32L16-174Z"/>
                <path d="M-42-236L0-284L42-236Z" fill="url(#rf-steel)" stroke="#c58c42" stroke-width="4"/>
              </g>
            </defs>
            <g id="rf-camera">
              <image id="rf-court" href="${ADVENTURE_ART.rescue}" width="1200" height="700"/>
              <g id="rf-road">
                <image id="rf-sky" href="${ADVENTURE_ART.moonstone}" width="1920" height="800" y="-36"/>
                <path d="M0 537H1200V700H0Z" fill="#35346c" opacity=".35"/>
                <g id="rf-paving" fill="none" stroke="#e9ceff" opacity=".35" stroke-width="3">
                  <path d="M-300 536H1500M-300 648H1500"/>
                  ${repeat(9,i=>`<path d="M${i*210-330} 537l-95 110"/>`)}
                </g>
              </g>
              <rect id="rf-sunrise" fill="url(#rf-day)" width="1200" height="700"/>
              <g id="rf-keeper"><ellipse cy="-1" rx="159" ry="28" fill="url(#rf-shadow)"/>
                ${moonstoneKeeperSprite('rf-villain',{x:-158,y:-435,w:316,h:435,keys:0})}</g>
              <g id="rf-hero" class="rescue-custom-hero">${hero}</g>
              <ellipse id="rf-contact" fill="url(#rf-shadow)" rx="121" ry="18"/>
              <g id="rf-dust">${repeat(12,()=>'<circle fill="#ffe9bf"/>')}</g>
              ${dog()}
              <g id="rf-gate">${gate()}</g>
              <g id="rf-lamps">${repeat(2,i=>`<use href="#rf-lantern" x="${i*1800}" y="825"/>`)}</g>
              <g id="rf-love">${repeat(3,()=>'<path fill="#ff6588" stroke="#ffe7be" stroke-width="3" d="M0 24C-56-11-14-39 0-15C14-39 56-11 0 24Z"/>')}</g>
            </g>
            <rect width="1200" height="700" fill="url(#rf-edge)" opacity=".73"/>
            <g id="rf-motes">${repeat(33,()=>'<use href="#rf-spark"/>')}</g>
          </svg>
        </div>
        <div class="rf-caption" role="status"></div>
        <div class="rf-controls">
          <button type="button" data-rf-pause>Pause</button>
          <input type="range" min="0" max="${duration}" step=".05" value="0" aria-label="Rescue film position">
          <button type="button" id="rigby-skip">Skip film ›</button>
        </div>
      </div>
    </dialog>`;
  }


  function animator(dialog){
    const get=name=>dialog.querySelector('#rf-'+name);
    const legs=[...dialog.querySelectorAll('[data-leg]')];
    const joints=Object.fromEntries([...get('hero').querySelectorAll('[data-hj]')].map(el=>[el.dataset.hj,el]));
    function tilt(name,angle){
      const el=joints[name];
      if(el)place(el,`rotate(${angle} ${el.dataset.pivot})`);
    }
    const dog=get('dog'),head=get('head'),tail=get('tail'),ear=get('ear'),tag=get('tag');
    const eyes=get('eyes'),jaw=get('jaw'),tongue=get('tongue'),body=get('body'),neck=get('neck');
    const contact=get('contact'),dust=get('dust').children,motes=get('motes').children;
    const gateArt=get('gate'),bars=get('bars'),gold=get('key'),burst=get('burst');
    const camera=get('camera'),court=get('court'),keeper=get('keeper'),hero=get('hero');
    const gaze=hero.querySelectorAll('[data-hero-gaze]');
    const road=get('road'),sky=get('sky'),paving=get('paving'),lamps=get('lamps');
    const dawn=get('sunrise'),hearts=get('love').children;
    const caption=dialog.querySelector('.rf-caption');
    // The paw moves backwards relative to the shoulders during ground
    // contact, then lifts and folds underneath before reaching forward.
    // Build each tapered limb along the line between two joints. Its
    // width stays constant even when a leg tucks up for the leap.
    function bone(path,ax,ay,bx,by,r,w){
      const angle=Math.atan2(ay-by,ax-bx)*180/Math.PI+90;
      const length=Math.hypot(ax-bx,ay-by),mid=length*.54;
      place(path,move(ax,ay)+' rotate('+angle+')');
      path.setAttribute('d',`M${-r} 0Q${-r-1} ${mid} ${-w} ${length}
        Q0 ${length+w*1.32} ${w} ${length}
        L${r} ${mid}l3 3L${r} 0Q0 ${-r*1.05} ${-r} 0`);
    }
    function stride(i,cycle,run,h,spring,angle){
      const front=i%2===1,near=i>=2;
      const root=(front?-44:45)+(near?0:-7);
      const phase=(cycle+(near?0:.13)+(front?0:.52))%1;
      const air=ramp(phase,.31,1),lift=Math.sin(Math.PI*air);
      const reach=phase<.31?mix(-47,47,phase/.31):47*Math.cos(Math.PI*air);
      const x=(near?1:-1)*12*(1-run)+run*reach-spring*(front?48:1);
      const y=h-7-run*lift*(front?33:29)-spring*(front?51:0);
      const start=root*Math.sin(angle);
      const bend=(front?1:-1)*(front?9:16)*(1+lift*run*.65);
      const kx=x*.45+bend,ky=mix(start,y,.53)+5*spring;
      const el=legs[i];
      place(el,'translate('+root+' 0)');
      bone(el.children[0],kx,ky,x,y-3,10,7);
      bone(el.children[1],root*(Math.cos(angle)-1),start,kx,ky,front?14:17,10);
      place(el.lastElementChild,move(x,y)+' rotate('+(-31*lift*run+spring*22)+')');
    }
    function runDog(t,x,ground,size,run,cycle,spring,leap,crouch){
      const strideAngle=cycle*tau,beat=Math.sin(strideAngle),gather=Math.cos(strideAngle*2);
      const h=77+run*(5*gather-3*beat)-crouch*19+Math.sin(t*3)*1.6;
      const look=ease(t,8.55,9.55),nuzzle=look*Math.sin((t-9)*5);
      const pitch=run*4*beat+spring*17-crouch*6;
      place(contact,move(x,ground-3,size));fade(contact,.94-.004*leap);
      place(dog,move(x,ground-leap-size*h,size));
      for(let i=0;i<4;i++)stride(i,cycle,run,h,spring,pitch*Math.PI/180);
      place(body,'rotate('+pitch+')');
      place(neck,'rotate('+pitch+')');
      place(head,'rotate('+(8*run*beat+9*Math.sin(t*3.5)*(1-run)+20*look+4*nuzzle+12*ease(t,1,1.9)*(1-ease(t,2,2.6)))+')');
      place(ear,'rotate('+(-run*(33+21*beat)+7*Math.sin(t*4))+')');
      place(tail,'rotate('+(run*28+Math.sin(t*8+Math.max(0,t-3)*9)*(look*16+12))+')');
      const blink=Math.max(0,Math.cos(5*t))**120;
      place(eyes,'scale(1 '+(1-.91*Math.max(blink,look*clamp(.8+nuzzle)))+')');
      const grin=ease(t,2.15,2.9);
      place(jaw,'rotate('+(-grin*(12+run*5*beat))+' -10 15)');
      fade(tongue,grin);place(tongue,'rotate('+(-18*beat*run)+' -33 22)');
      const charm=ease(t,3,3.38);
      place(tag,'rotate('+(-26*run+14*Math.sin(10*t))+') scale('+.54*charm+')');
      for(let i=0;i<dust.length;i++){
        const p=(cycle*2+i/dust.length)%1;
        const dot=dust[i];
        place(dot,move(x+(20+185*p)*size,ground-(6+(13+i%4*11)*p)*size));
        dot.setAttribute('r',size*(2+i%4+p*6));fade(dot,.6*(1-p)*run);
      }
    }

    // A close shot at the gate, a lateral tracking shot, and a slower
    // push in on the reunion. All distances are in the 1200 × 700 stage.
    return function frame(t){
      const opening=t<4.25,tracking=t>=4.25&&t<7.55,home=t>=7.55;
      const shot=opening?'gate':tracking?'run':'home';
      if(dialog.dataset.shot!==shot){
        dialog.dataset.shot=shot;
        for(const el of [keeper,gateArt])el.style.display=opening?'':'none';
        for(const el of [lamps,paving])el.style.display=tracking?'':'none';
        road.style.display=opening?'none':'';
        court.style.display=opening?'':'none';
        hero.style.display=hearts[0].parentNode.style.display=home?'':'none';
      }
      let run=1,cycle=0,x,y,size,leap=0,spring=0,crouch=0,zoom=1;
      if(opening){
        const free=ease(t,2.24,3.2),bolt=ramp(t,3.33,4.25);
        const unlock=ease(t,.66,1.86),turn=ease(t,1.86,2.22);
        const carry=ease(t,2.5,3.12);
        zoom=1+.16*ease(t,0,2.12)-.16*free;
        const flinch=ease(t,2.12,2.85);
        place(keeper,move(949+flinch*74,498,1-flinch*.09)+' rotate('+(flinch*9-1.4*Math.sin(t*3))+')');
        place(bars,'translate(0 '+(-430*free)+')');
        fade(burst,Math.sin(Math.PI*ramp(t,2.03,2.79)));
        const kx=mix(842,600,unlock)-72*carry;
        const ky=mix(164,279,unlock)-94*Math.sin(Math.PI*unlock)+110*carry;
        place(gold,move(kx,ky,1.42-.76*carry)+' rotate('+(-24+24*unlock+90*turn-83*carry)+')');
        fade(gold,1-ease(t,3,3.18));
        run=ease(t,3.26,3.65);cycle=bolt*2.25;
        crouch=Math.sin(Math.PI*ramp(t,3.02,3.51));
        leap=84*Math.sin(Math.PI*ramp(t,3.37,3.95));
        x=596+12*crouch-680*bolt**1.64;
        y=480+112*ease(t,3.38,4.1);size=1.11+.67*bolt;
      }else if(tracking){
        const u=t-4.25,progress=u/3.3;
        cycle=2.25+u*2.7;
        x=800-230*ease(u,0,1.18)-655*ease(u,2.13,3.43);
        y=568;size=2.28;
        place(sky,'translate('+(-716+708*progress)+' 0)');
        place(paving,'translate('+(u*1810%210)+' 0)');
        place(lamps,'translate('+(-1800+((u*1860+1000)%1800))+' 0)');
      }else{
        const u=t-7.55,arrival=ramp(u,0,1.63);
        const pet=ease(u,1.42,2.14),stroke=pet*Math.sin((u-2)*5.6);
        // Momentum carries the front paws up, then back onto the paving.
        spring=Math.sin(Math.PI*ramp(u,1.18,2.29));
        leap=48*Math.sin(Math.PI*ramp(u,1.05,1.8));
        x=712+690*(1-arrival)**1.65-64*spring-35*pet;
        y=587;size=1.54;cycle=11.16+arrival*3.4;
        run=1-ease(u,.72,1.54);zoom=1+.25*ease(u,.18,4.8);
        place(sky,'translate(0 0)');
        place(hero,'translate(368 583) scale(-1.18 1.18) translate(-160 -396)');
        for(const iris of gaze)place(iris,move(-8+1.8*arrival,2+2.5*arrival-2*spring));
        for(const name of ['torso','torso-back'])tilt(name,-8*pet-2*stroke);
        tilt('head',-4-5*pet+2*stroke);
        tilt('left-shoulder',36-44*ease(u,0,1.7)+stroke*6);
        tilt('left-elbow',28-11*pet+stroke*9);
        tilt('left-wrist',-9+stroke*8);
        tilt('right-shoulder',-4+5*pet);
        tilt('cape',4*Math.sin(t*2.8));
        for(let i=0;i<hearts.length;i++){
          const f=ramp(u,1.7+i*.46,3.44+i*.64);
          const px=562+Math.sin(5*f+i)*32+i*42;
          place(hearts[i],move(px,280-f*174,(.68+i*.23)*Math.sin(f*Math.PI))+' rotate('+(12-26*f)+')');
        }
      }
      place(camera,'translate(600 350) scale('+zoom+') translate('+ (home?-554:-600)+' -350)');
      fade(dawn,.18*ease(t,2.25,3.65)+.31*ease(t,6,9.4));
      runDog(t,x,y,size,run,cycle,spring,leap,crouch);
      for(let i=0;i<motes.length;i++){
        const f=(t*.3+i*.37)%1;
        const px=(i*213.8+t*(tracking?264:14))%1220;
        const py=((i*119.4)+730-240*f)%720;
        const scale=Math.sin(Math.PI*f)*(.22+i%5*.14);
        place(motes[i],move(px,py,scale));
      }
      const line=t<2.17?'The Keeper’s last key…':t<4.25?'Click! The gate is open!':
        t<7.55?'Run, Rigby, run!':t<9.6?'“Rigby!” calls '+heroName+'.':'Together again.';
      if(caption.textContent!==line)caption.textContent=line;
    };
  }


  // Soft pawfalls and the latch use the game's existing effects mixer.
  function sound(hz,length,level){
    if(!soundOn||!fxBus||audioContext?.state!=='running')return;
    const osc=audioContext.createOscillator(),gain=audioContext.createGain(),now=audioContext.currentTime;
    osc.type='triangle';
    osc.frequency.setValueAtTime(hz,now);
    if(hz<220)osc.frequency.exponentialRampToValueAtTime(46,now+length);
    gain.gain.setValueAtTime(0,now);
    gain.gain.linearRampToValueAtTime(level,now+.008);
    gain.gain.exponentialRampToValueAtTime(.0001,now+length);
    osc.connect(gain);gain.connect(fxBus);osc.start();osc.stop(now+length);
  }
  const cues=[[1.87,1250,.13,.024],[2.15,885,.42,.033],[2.24,1320,.46,.024],[2.4,1760,.5,.018],
    [3.41,118,.15,.035],[3.95,156,.15,.041],
    ...Array.from({length:12},(_,i)=>[4.32+i/2.7,132+i%3*14,.095,.028]),
    [9.25,660,.55,.024],[9.5,880,.48,.024],[9.74,1108,.85,.016]];

  function play(dialog,finish){
    const frame=animator(dialog),motion=window.matchMedia('(prefers-reduced-motion: reduce)');
    const pause=dialog.querySelector('[data-rf-pause]'),slider=dialog.querySelector('input');
    let at=0,previous=null,request,paused=false;
    // Reduced motion uses three held illustrations instead of tracking shots.
    // Playback can also be scrubbed manually, with no repeated sound cues.
    function paint(){
      frame(motion.matches?(at<4.25?1.5:at<7.55?5.3:10.1):at);
      slider.value=at;
    }
    function end(){
      cancelAnimationFrame(request);
      if(!dialog.open)return;
      dialog.close();
      finish();
    }
    function tick(now){
      if(!dialog.isConnected||!dialog.open||paused)return;
      const last=at;
      if(previous!==null&&!document.hidden)at+=Math.min(.1,(now-previous)/1000)*(motion.matches?1.75:1);
      previous=now;
      if(at>=duration)return end();
      for(const [start,hz,length,level] of cues)if(last<start&&at>=start)sound(hz,length,level);
      paint();request=requestAnimationFrame(tick);
    }
    function setPaused(value){
      paused=value;dialog.toggleAttribute('data-paused',value);
      pause.textContent=value?'Play':'Pause';
      cancelAnimationFrame(request);
      previous=null;
      if(!value)request=requestAnimationFrame(tick);
      syncAdventureMusic();
    }
    slider.oninput=()=>{at=slider.valueAsNumber;previous=null;paint();};
    pause.onclick=()=>setPaused(!paused);
    dialog.onkeydown=e=>{
      if(e.code==='Space'&&e.target.tagName!=='BUTTON'){e.preventDefault();if(!e.repeat)setPaused(!paused);}
    };
    dialog.oncancel=e=>{e.preventDefault();end();};
    dialog.querySelector('#rigby-skip').onclick=end;
    dialog.showModal();
    paint();pause.focus({preventScroll:true});
    request=requestAnimationFrame(tick);
  }
  return {markup,play};
})();
