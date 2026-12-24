// One pantry for the pier, the market and the house.
const Lakeside=(()=>{
  const wallet=RallyWallet;
  const svg=(body,view='0 0 100 100')=>`<svg aria-hidden="true" viewBox="${view}" stroke-linejoin="round" stroke-linecap="round">${body}</svg>`;
  const stall=svg(`<g stroke="#643644" stroke-width="4">
    <path fill="#bd6a36" d="M14 29h11v59H14zM95 29h11v59H95z"/>
    <path fill="#fec16b" d="M7 65h106v28H7z"/><path fill="#a84e32" d="M2 63h116v9H2z"/>
    <path fill="#fff3c2" d="M3 30 17 4h86l14 26v10Q106 50 94 40Q83 50 71 40Q60 50 49 40Q37 50 26 40Q14 50 3 40Z"/>
    <path fill="#e94c58" stroke="none" d="M6 30 19 6h15l-9 24v9q-9 8-19 0ZM50 30 52 6h16l2 24v9q-10 8-20 0ZM95 30 86 6h15l13 24v9q-9 8-19 0Z"/>
    ${Array.from({length:6},(_,i)=>`<circle cx="${20+i*16}" cy="57" r="8" stroke-width="2" fill="${['#ff685e','#ffc94e','#9ed752'][i%3]}"/>`).join('')}</g>`,'0 0 120 96');
  const fridgeButton=`<button data-act="fridge" aria-label="Open fridge">${svg(`
    <rect x="8" y="5" width="78" height="122" rx="14" fill="#26616b" stroke="#512633" stroke-width="4"/>
    <rect x="6" y="3" width="71" height="119" rx="12" fill="#68d1c6" stroke="#542b3c" stroke-width="3"/>
    <path d="M8 46H76M19 22v13M19 57v25" stroke="#552945" stroke-width="6"/>
    <path d="M9 44h66M19 20v13M19 55v25" stroke="#ffe3a4" stroke-width="4"/>
    <path d="m47 13 4 9 10 2-8 6 2 9-8-5-9 5 2-9-7-6 10-2Z" fill="#fff8b5"/>
    <path d="M14 15Q14 9 26 9H63" stroke="#deffff" stroke-width="4" fill="none"/>`,'0 0 92 131')}<span>Fridge</span></button>`;
  const fruit={
    apple:'<path fill="#f44955" d="M50 31C2 6 10 78 34 88Q47 93 51 87C78 101 97 43 77 29Q65 21 50 31Z"/>',
    pear:'<path fill="#edc546" d="M39 27Q52 11 61 31C65 52 87 53 78 76Q69 97 38 89Q7 81 27 53Z"/>',
    berries:'<g fill="#6859ce"><circle cx="50" cy="65" r="24"/><circle cx="33" cy="44" r="20"/><circle cx="65" cy="43" r="20"/></g><path stroke="#c5e6ff" d="M61 40l9 6m-9 0 9-6M45 68l8 6m-8 0 8-6"/>',
    milk:'<path fill="#fff9ec" d="M36 14h28v20l10 13v41H26V47l10-13Z"/><path fill="#73d9ee" d="M26 51h48v25H26zM32 10h36v11H32z"/><path fill="#fff" d="M50 55Q33 71 50 72Q67 71 50 55Z"/>',
    bread:'<path fill="#d98131" d="M12 70Q6 37 44 26Q86 16 91 52Q95 81 35 83Q16 82 12 70Z"/><path fill="none" stroke="#ffd889" stroke-width="7" d="M26 44l8 19M43 35l9 19M61 31l9 15"/>',
    cake:'<path fill="#ffb046" d="M12 53 61 31 89 42V77L12 86Z"/><path fill="#ffedf0" d="M12 51 61 26 89 41V51L12 62ZM12 68l77-10v9L12 77Z"/><path fill="#ed395b" d="M46 27q9-20 24-6 4 8-11 19Z"/>'
  };
  function icon(id){
    const hue={sunfin:'#ffab33',trout:'#f37ba6',sapphire:'#57ceef'}[id];
    if(hue)return svg(`<g stroke="#23294f" stroke-width="3">
      <path fill="${hue}" d="M30 52 5 29Q12 50 5 74ZM33 36Q35 21 64 21L70 40M38 63Q48 81 60 75L67 60"/>
      <path fill="${hue}" d="M21 52Q49 8 87 41Q103 56 80 68Q51 83 21 52Z"/>
      <path fill="#fff1ad" stroke="none" d="M32 59Q65 70 90 56Q75 84 32 59"/>
      <path fill="#fff3ae" d="M55 52 38 48Q38 65 55 52Z"/>
      <circle cx="73" cy="47" r="8" fill="#fff"/><circle cx="75" cy="47" r="3"/>
      <path fill="none" d="M79 58q4 5 9 0"/><path stroke="white" d="M42 40l4-2m5 5 4-2m0-6 4-1"/></g>`);
    return svg(`<g stroke="#512d44" stroke-width="3">${fruit[id]}
      ${['apple','pear','berries'].includes(id)?'<path d="M50 28Q51 19 43 9" fill="none" stroke-width="5"/><path d="M50 21Q55 2 78 8Q72 27 50 21Z" fill="#69b74e"/>':''}
      </g>`);
  }
  function windowFor(opener,after){
    const d=document.createElement('dialog'),owner=RallyLearning.activeProfile().id;
    d.className='lake-panel';d.setAttribute('aria-labelledby','lake-title');
    document.body.append(d);
    d.onkeydown=e=>{e.stopPropagation();if(e.repeat&&['Enter',' '].includes(e.key))e.preventDefault();};
    d.onclose=()=>{d.remove();after?.();if(opener.isConnected)opener.focus({preventScroll:true});};
    return {d,active(){
      if(owner!==RallyLearning.activeProfile().id){d.close();return false;}
      return d.open;
    }};
  }
  function open(opener,mode,after){
    const {d,active}=windowFor(opener,after);
    const shop=mode==='store';
    let selected=null,balance;
    function render(message=''){
      const data=wallet.init(),items=wallet.food.filter(f=>shop?f.price:data.fridge[f.id]);
      balance=data.coins;
      d.innerHTML=`<div class="lake-head"><button data-close>‹ Back</button><h2 id="lake-title">${shop?'Honeydew Grocer':'My fridge'}</h2><b>${AcademyStore.coin} ${balance}</b></div>
        <div class="lake-intro">${shop?stall:''}<span>${shop?'Pick a treat to send to your fridge.':'Groceries and catches stay fresh here. Pick one to serve.'}</span></div>
        <div class="lake-shelves">${items.map(f=>`<button data-food="${f.id}" aria-pressed="${selected===f}">${icon(f.id)}<strong>${f.name}</strong>
          <small>${shop?AcademyStore.coin+' '+f.price+' · ':''}${data.fridge[f.id]||0} in fridge</small></button>`).join('')||'<p>Nothing here yet. Fish at the village pier or visit the food store in Starlight Market.</p>'}</div>
        <div class="lake-actions"><output aria-live="polite">${message||(selected?shop?(balance>=selected.price?`${balance} − ${selected.price} = ${balance-selected.price} coins left`:`Save ${selected.price-balance} more coins.`):'Serve one '+selected.name+'?':'')}</output>
        ${selected?`<button data-cancel>Cancel</button><button data-confirm-food ${shop&&balance<selected.price?'disabled':''}>${shop?'Buy for '+selected.price:'Serve one'}</button>`:''}</div>
        ${wallet.session?'<small>Saving is unavailable. Changes last for this visit.</small>':''}`;
    }
    d.onclick=e=>{
      const b=e.target.closest('button');if(!b||!active())return;
      if(b.hasAttribute('data-close')){d.close();return;}
      if(b.dataset.food){
        selected=wallet.food.find(f=>f.id===b.dataset.food);render();
        d.querySelector('[data-cancel]').focus();return;
      }
      const choice=selected;selected=null;
      if(!choice)return;
      let note='';
      if(b.hasAttribute('data-confirm-food')){
        b.disabled=true;
        const ok=shop?wallet.stockFood(choice.id,balance):wallet.serveFood(choice.id);
        note=ok?choice.name+(shop?' added to your fridge!':choice.price?' served. Yum!':' grilled and served!'):'Things changed. Please check again.';
      }
      render(note);
      (d.querySelector('[data-food="'+choice.id+'"]')||d.querySelector('[data-close]')).focus({preventScroll:true});
    };
    render();d.showModal();
  }
  function fish(opener,after){
    const {d,active}=windowFor(opener,after);
    const reduced=matchMedia('(prefers-reduced-motion: reduce)');
    const species=wallet.food.filter(f=>!f.price);
    let phase='ready',target,landed=0,pulls=0,timer,frame,start,position;
    d.classList.add('lake-game');
    d.innerHTML=`<div class="lake-head"><button data-close>‹ Pier</button><h2 id="lake-title">Lily Lake</h2><b data-count>0 caught</b></div>
      <div class="lake-water">
        ${svg(`<circle cx="670" cy="62" r="42" fill="#fff7b9"/>
          <path d="M0 160V93L130 18 220 90 360 0 501 106 564 46 705 110 810 39 900 83V160Z" fill="#9584bb"/>
          <path d="M0 146V88Q100 58 280 113T600 112T900 93V149Z" fill="#508c8a"/>
          ${Array.from({length:36},(_,i)=>`<path transform="translate(${i*26} 150) scale(${.3+(i*19%57)/100})" fill="#266365" d="M-32 0 0-92 32 0Z"/>`).join('')}
          <path fill="#89f0eb" d="M0 146H900V152H0Z"/>
          ${Array.from({length:42},(_,i)=>`<path stroke="#dcffff" stroke-width="3" opacity=".65" d="M${i*191%888} ${156+i*23%65}h${12+i%32}"/>`).join('')}
          <path stroke="#693844" stroke-width="20" d="M36 190V289M191 190V289M0 205H226"/>
          <path stroke="#edab62" stroke-width="10" d="M0 196H226"/>
          <path d="M160 149Q263 27 402 71" fill="none" stroke="#52284a" stroke-width="8"/>
          <path d="M160 147Q263 25 402 69" fill="none" stroke="#ffd277" stroke-width="3"/>
          <g class="lake-line"><path d="M402 70Q489 92 570 178V395" stroke="white" stroke-width="2" fill="none"/>
          <circle cx="570" cy="179" r="13" fill="#ff5355" stroke="white" stroke-width="4"/></g>
          ${Array.from({length:30},(_,i)=>`<path stroke="#1e887f" fill="none" stroke-width="9" d="M${i*117%905} 460q-17 -26 3 -${21+i*37%47}"/>`).join('')}`,'0 0 900 450')}
        <div class="lake-angler"><svg viewBox="-35 0 390 425">${renderGameHero(avatarLook,{idPrefix:'lake-hero',pose:'idle',wear:wallet.current.wear})}</svg></div>
        <span class="lake-hook"></span>
        ${species.map((f,i)=>`<button data-cast="${i}" aria-label="Cast for ${f.name}" style="left:${23+i*28}%;top:${[62,72,56][i]}%">${icon(f.id)}</button>`).join('')}
      </div>
      <div class="lake-meter" hidden><span></span><i></i></div>
      <div class="lake-actions"><output aria-live="polite">Tap a fish to cast, then wait for a bite.</output><button data-reel>Cast line</button></div>
      ${wallet.session?'<small>Catches last for this visit only.</small>':''}`;
    const reel=d.querySelector('[data-reel]'),hint=d.querySelector('output'),meter=d.querySelector('.lake-meter');
    const hook=d.querySelector('.lake-hook'),spots=[...d.querySelectorAll('[data-cast]')];
    function idle(message){
      clearTimeout(timer);cancelAnimationFrame(frame);
      phase='ready';meter.hidden=true;hook.innerHTML='';d.dataset.phase=phase;
      spots.forEach(b=>{b.disabled=false;b.hidden=false;});
      reel.textContent='Cast again';hint.textContent=message;
    }
    function cast(i){
      target=species[i];pulls=0;
      phase='waiting';d.dataset.phase=phase;
      spots.forEach((b,n)=>{b.disabled=true;b.hidden=n===i;});
      hook.innerHTML=icon(target.id);hook.style.left=spots[i].style.left;hook.style.top=spots[i].style.top;
      const x=9*parseFloat(hook.style.left);
      const line=d.querySelector('.lake-line path');
      line.setAttribute('d',`M402 70Q${x} 76 ${x} 179V${4.5*parseFloat(hook.style.top)+25}`);
      d.querySelector('.lake-line circle').setAttribute('cx',x);
      reel.textContent='Pull line';hint.textContent='Wait for the '+target.name+' to bite…';
      reel.focus({preventScroll:true});
      timer=setTimeout(()=>{
        if(!active())return;
        phase='bite';d.dataset.phase=phase;
        hint.textContent='A bite! Hook the fish!';reel.textContent='Hook!';
      },950+Math.random()*1800);
    }
    function tick(now){
      if(phase!=='reel')return;
      position=reduced.matches?50:50-47*Math.cos((now-start)/690);
      meter.querySelector('i').style.left=position+'%';
      if(!reduced.matches)frame=requestAnimationFrame(tick);
    }
    function pull(){
      if(phase==='ready'){cast(Math.floor(Math.random()*species.length));return;}
      if(phase==='waiting'){idle('Too soon! Wait until you see “Hook!”');return;}
      if(phase==='bite'){
        phase='reel';d.dataset.phase=phase;meter.hidden=false;
        start=performance.now();tick(start);
        hint.textContent='Reel twice in the green zone.';reel.textContent='Reel 0 / 2';return;
      }
      if(position<27||position>73){
        hint.textContent='Almost! Wait for the marker to reach green.';return;
      }
      if(++pulls===1){
        hook.style.top='46%';
        const line=d.querySelector('.lake-line path');
        line.setAttribute('d',line.getAttribute('d').split('V')[0]+'V230');
        reel.textContent='Reel 1 / 2';hint.textContent='One more pull!';
        start=performance.now();cancelAnimationFrame(frame);tick(start);return;
      }
      if(wallet.stockFood(target.id)){
        d.querySelector('[data-count]').textContent=++landed+' caught';
        idle(target.name+' caught! Sent to your fridge.');
      }else idle('Your fridge is full.');
    }
    d.onclick=e=>{
      const b=e.target.closest('button');
      if(!b||!active())return;
      if(b.hasAttribute('data-close'))d.close();
      else if(b===reel)pull();
      else if(phase==='ready'&&b.dataset.cast!=null)cast(+b.dataset.cast);
    };
    d.addEventListener('close',()=>{clearTimeout(timer);cancelAnimationFrame(frame);},{once:true});
    d.showModal();
  }
  return {stall,fridgeButton,open,fish};
})();
