/* Panther Academy presentation only: no input, clock, scoring, or storage hooks. */
(function academyPracticeRooms() {
  function install() {
    const view = document.getElementById('game-view');
    const modeLabel = document.getElementById('game-mode-label');
    const feedback = document.getElementById('feedback');
    if (!view || !modeLabel || !feedback || view.dataset.academyReady) return;
    view.dataset.academyReady = 'true';
    const crest = document.createElement('span');
    crest.className = 'academy-round-crest';
    crest.setAttribute('aria-hidden', 'true');
    crest.innerHTML = '<svg viewBox="0 0 48 48" fill="none" focusable="false"><path d="M24 3 41 11v12c0 9-5 15-17 22C12 38 7 32 7 23V11L24 3Z" stroke="currentColor" stroke-width="1.5"/><g class="academy-crest-spark" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m24 10 2.7 8.2 8.3 2.7-8.3 2.7-2.7 8.3-2.7-8.3-8.3-2.7 8.3-2.7 2.7-8.2Z"/><path d="M17 35h14M14 15l-2-2m22 2 2-2"/></g><g class="academy-crest-book" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M24 17c-4-3.8-8-4.5-13-2.3v16c5-2.2 9-1.5 13 2.3 4-3.8 8-4.5 13-2.3v-16c-5-2.2-9-1.5-13 2.3Zm0 0v16"/><path d="M14 20c2-.5 4-.3 6 1m-6 3c2-.5 4-.3 6 1m14-5c-2-.5-4-.3-6 1m6 3c-2-.5-4-.3-6 1"/></g></svg>';
    const plaque = document.createElement('p');
    plaque.className = 'academy-room-plaque';
    plaque.textContent = 'Panther Academy';
    const header = modeLabel.parentElement;
    header.classList.add('academy-practice-title');
    header.prepend(plaque);
    header.prepend(crest);
    function sync() {
      const room = !view.hidden && typeof game !== 'undefined'
        && (game?.mode === 'quick' || game?.mode === 'written') ? game.mode : '';
      if (room) {
        view.dataset.academyRoom = room;
        document.body.style.setProperty("--room-art",'url("'+HOME_HUB_ART[room]+'")');
        document.body.dataset.academyPractice = room;
        const label = room === 'quick' ? 'Tournament Hall' : 'Scribe’s Desk';
        if (plaque.textContent !== label) plaque.textContent = label;
      } else {
        delete view.dataset.academyRoom;
        document.body.style.removeProperty("--room-art");
        delete document.body.dataset.academyPractice;
      }
      // Observe the original review panel, not buttons or grading. Keep its
      // state scoped to Written Practice so Quick Recall's review is untouched.
      if (room === 'written' && feedback.firstElementChild) view.dataset.academyReview = 'true';
      else delete view.dataset.academyReview;
    }
    // Keep feedback and its next action together on short screens. Long
    // explanations start at the answer so no text is skipped.
    function revealReview(){
      if (view.hidden) return;
      if (!feedback.firstElementChild) {
        if (view.getBoundingClientRect().top < 0) view.scrollIntoView({block:'start'});
        return;
      }
      const action = document.getElementById('bottom-action');
      const bottom = action.getBoundingClientRect().bottom;
      if (bottom + 14 > innerHeight) {
        const tall = bottom - feedback.getBoundingClientRect().top > innerHeight - 28;
        (tall ? feedback : action).scrollIntoView({block:tall ? 'start' : 'end'});
      }
    }
    new MutationObserver(revealReview).observe(feedback,{childList:true});
    const observer = new MutationObserver(sync);
    observer.observe(view,{attributes:true,attributeFilter:['hidden']});
    observer.observe(modeLabel,{childList:true});
    observer.observe(feedback,{childList:true});
    sync();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded',install,{once:true});
  else install();
})();
