function bindWorkshopButtons(container) {
  const modes = {
    math: ['Math Workshop', workshopMath],
    routes: ['Explorer Routes Map', workshopRoutes],
    plant: ['Plant Anatomy Explorer', workshopPlant],
    cell: ['Cell Explorer', workshopCell]
  };
  for (const opener of container.querySelectorAll('button[data-workshop]')) {
    const mode = modes[opener.dataset.workshop];
    if (!Array.isArray(mode)) continue;
    const key = opener.dataset.workshop;
    const art = document.createElement('span');
    art.className = 'workshop-card-art';
    art.setAttribute('aria-hidden', 'true');
    const img = document.createElement('img');
    img.src = HOME_HUB_ART['workshop-' + key];
    img.alt = '';
    img.width = 600;
    img.height = 400;
    img.loading = 'lazy';
    img.decoding = 'async';
    art.append(img);
    const title = document.createElement('strong');
    title.textContent = mode[0];
    const sub = document.createElement('small');
    sub.textContent = {math: '50 problems • illustrated solutions', routes: '8 voyages • 9 space missions',
      plant: 'Flower & tree • 14 structures', cell: 'Plant & animal • 8 cell parts'}[key];
    opener.replaceChildren(art, title, sub);
    opener.onclick = () => openFieldWorkshop(opener, ...mode);
  }

}

function openFieldWorkshop(opener, title, render, chapter=opener.dataset.workshop) {
    const dialog = document.createElement('dialog');
    dialog.className = 'rally-workshop';
    dialog.dataset.chapter = chapter;
    dialog.style.setProperty('--chapter-art', 'url("' + HOME_HUB_ART['workshop-' + chapter] + '")');
    supportFieldDialog(dialog);
    dialog.setAttribute('aria-labelledby', 'workshop-title');
    dialog.innerHTML = '<header class="workshop-head"><div><span class="workshop-kicker">Panther Academy · Field workshop</span><h2 id="workshop-title" tabindex="-1"></h2></div><button type="button" class="secondary">Close</button></header><div class="workshop-page"></div>';
    const heading = dialog.querySelector('h2');
    heading.textContent = title;
    dialog.querySelector('button').onclick = () => dialog.close();
    dialog.addEventListener('keydown', event => event.stopPropagation());
    document.body.append(dialog);
    const cleanup = render(dialog.querySelector('.workshop-page'));
    dialog.addEventListener('close', () => {
      if (typeof cleanup === 'function') cleanup();
      dialog.remove();
      opener.focus({preventScroll: true});
    }, {once: true});
    dialog.showModal();
    heading.focus();
    return dialog;
}
// Older WebViews implement dialog as an ordinary element. Keep the same close
// event and open property that Science Lab uses to maintain its visit state.
function supportFieldDialog(dialog) {
  if (typeof dialog.showModal === 'function' && typeof dialog.close === 'function') return;
  dialog.classList.add('field-dialog-fallback');
  dialog.setAttribute('role', 'dialog');
  dialog.setAttribute('aria-modal', 'true');
  if (!('open' in dialog)) Object.defineProperty(dialog, 'open', {
    get() { return dialog.hasAttribute('open'); }
  });
  dialog.showModal = () => dialog.setAttribute('open', '');
  dialog.close = () => {
    dialog.removeAttribute('open');
    dialog.dispatchEvent(new Event('close'));
  };
  dialog.addEventListener('keydown', event => {
    if (event.key === 'Escape') { event.preventDefault(); dialog.close(); }
    if (event.key !== 'Tab') return;
    const controls = Array.from(dialog.querySelectorAll('button:not(:disabled), input, select, textarea, a[href], summary, [tabindex="0"]'))
      .filter(el => el.getClientRects().length);
    const first = controls[0], last = controls[controls.length - 1];
    if (event.shiftKey && (document.activeElement === first || !controls.includes(document.activeElement))) {
      event.preventDefault(); last?.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault(); first?.focus();
    }
  });
}
supportFieldDialog(document.getElementById('science-lab'));
const homeWorkshopContainer = document.getElementById('home-view');
const homeWorkshopShelf = homeWorkshopContainer.querySelector('.workshop-launchers');
// Give all four chapters a front-door card, while keeping Life Science entry points.
for (const key of ['plant', 'cell']) {
  if (homeWorkshopShelf.querySelector('[data-workshop="' + key + '"]')) continue;
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'secondary';
  button.dataset.workshop = key;
  homeWorkshopShelf.append(button);
}
bindWorkshopButtons(homeWorkshopContainer);
