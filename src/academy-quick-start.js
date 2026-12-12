/* Keep the existing settings and single Start button. Only change their order
   in Quick Recall; startRound and the selected options remain authoritative. */
(function quickRecallSetup() {
  const panel=document.getElementById('setup-panel'), start=document.getElementById('start');
  const bottom=panel?.querySelector('.setup-bottom');
  if(!panel||!start||!bottom)return;
  const originalLabel=start.innerHTML;
  const controls=Array.from(panel.children).filter(child=>child!==bottom);
  const top=document.createElement('div');
  top.className='quick-start-card';top.hidden=true;
  top.innerHTML='<div class="quick-start-intro"><p class="quick-start-kicker">Panther Academy · Tournament Hall</p><h2>Quick Recall</h2><p class="quick-start-summary"></p><p class="quick-start-issue" hidden></p></div>';
  const summary=top.querySelector('.quick-start-summary'),issue=top.querySelector('.quick-start-issue');
  const settings=document.createElement('details');
  settings.className='quick-start-settings';settings.hidden=true;
  const heading=document.createElement('summary');heading.textContent='Customize round';
  settings.append(heading);panel.prepend(top);bottom.before(settings);
  let simplified=false;
  function sync() {
    const quick=panel.getAttribute('aria-labelledby')==='mode-quick'&&!panel.hidden;
    if(quick&&!simplified) {
      top.append(start);
      settings.append(...controls,bottom);
      top.hidden=false;settings.hidden=false;simplified=true;
    } else if(!quick&&simplified) {
      settings.before(...controls);
      settings.after(bottom);bottom.append(start);start.innerHTML=originalLabel;
      top.hidden=true;settings.hidden=true;simplified=false;
    }
    if(!quick)return;
    const length=document.getElementById('round-length').value;
    const availableText=document.getElementById('available-count').textContent;
    const eligible=Number(availableText.match(/^\d+/)?.[0]||0);
    const seating=document.getElementById('seating').value;
    const subject=document.getElementById('subject-focus');
    const subjectText=subject.value==='all'?'Mixed subjects':subject.value==='custom'?'Selected subjects':subject.selectedOptions[0].textContent;
    const timing=document.getElementById('clock').value;
    const description=[{solo:'Solo',duel:'Two players',teams:'Two teams'}[seating],subjectText,Number(timing)>0?timing+'s response clock':'Clock off'].join(' · ');
    if(summary.textContent!==description)summary.textContent=description;
    const count=length==='all'?null:Math.min(Number(length),eligible);
    const label=count>0?'Start '+count+'-question round':'Start round';
    if(start.textContent!==label)start.textContent=label;
    const message=document.getElementById('setup-error').textContent;
    const problem=message.replace('source above','source under Customize round').replace('subject above','subject under Customize round');
    if(issue.textContent!==problem)issue.textContent=problem;
    issue.hidden=!problem;
    if(start.disabled&&document.activeElement===start)heading.focus();
  }
  const observer=new MutationObserver(sync);
  observer.observe(panel,{attributes:true,attributeFilter:['aria-labelledby','hidden']});
  observer.observe(start,{attributes:true,attributeFilter:['disabled']});
  for(const id of ['available-count','setup-error'])observer.observe(document.getElementById(id),{childList:true});
  panel.addEventListener('change',sync);
  sync();
})();
