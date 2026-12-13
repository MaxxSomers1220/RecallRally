// Both doors use the original deck, grading and round controls.
(function practiceDoors(){
  const panel = $('setup-panel'), start = $('start');
  const slot = document.createComment('practice settings');
  panel.before(slot);
  const options = document.createElement('button');
  options.id = 'round-options';
  options.className = 'smallbtn';
  options.textContent = 'Round options';
  options.setAttribute('aria-haspopup','dialog');
  $('sound-toggle').before(options);

  const menu = document.createElement('dialog');
  menu.id = 'practice-options';
  menu.setAttribute('aria-labelledby','practice-heading');
  menu.innerHTML = '<header><h2 id="practice-heading"></h2><button class="smallbtn" id="practice-close">Cancel</button></header>';
  document.body.append(menu);
  const more = document.createElement('details');
  more.innerHTML = '<summary>Question sources &amp; sound</summary>';
  panel.querySelector('.setup-bottom').before(more);
  more.append(panel.querySelector('.question-sources'),panel.querySelector('.sound-master-field'));
  panel.querySelector('.round-options-heading').textContent = 'Round settings';
  panel.querySelector('.section-heading .label').textContent = 'Subjects';
  $('source-heading').textContent = 'Question sources';

  let resume, snapshot;
  function openMenu(){
    resume = game && !game.paused && game.phase !== 'result';
    if(resume) togglePause();
    snapshot = Array.from(panel.querySelectorAll('input,select'), el =>
      [el,el.value,el.checked]);
    menu.dataset.room = mode;
    $('practice-heading').textContent = mode === 'quick' ? 'Quick Recall' : 'Written Practice';
    $('practice-close').textContent = game ? 'Cancel' : 'Main menu';
    start.textContent = game ? 'Restart round' : 'Start round';
    more.open = start.disabled;
    menu.append(panel);
    menu.showModal();
    menu.scrollTop = 0;
  }
  function closeMenu(restart){
    menu.close();
    slot.after(panel);
    if(restart) return startRound();
    for(const [el,value,checked] of snapshot){
      el.value = value;
      if(el.type === 'checkbox') el.checked = checked;
    }
    if(soundOn !== ($('sound-setting').value === 'on')) setSoundPreference(!soundOn);
    setup();
    if(!game) return goHome();
    if(resume && game.paused && !document.hidden) togglePause();
    ($('typed-answer') || $('question-text')).focus({preventScroll:true});
  }
  options.onclick = openMenu;
  $('practice-close').onclick = () => closeMenu(false);
  menu.oncancel = e => { e.preventDefault(); closeMenu(false); };
  start.onclick = () => menu.open ? closeMenu(true) : startRound();
  for(const room of ['quick','written']){
    const door = $('mode-'+room);
    door.setAttribute('aria-controls','game-view');
    door.onclick = () => {
      selectMode(room);
      if(start.disabled) openMenu();
      else startRound();
    };
  }
})();
