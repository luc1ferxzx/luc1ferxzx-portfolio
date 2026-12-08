// Panels, tabs, addresses and the media preview.
(() => {
  const $ = (id) => document.getElementById(id);
  const panel = $('panel'), scrim = $('scrim'), body = $('panelBody'), title = $('panelTitle');
  const tabs = $('tabs'), preview = $('preview'), previewBody = $('previewBody'), world = $('world');

  const TABS = [['photo', 'Photo'], ['logos', 'Logos'], ['threed', '3D'], ['shirts', 'T-Shirts'], ['video', 'Video']];
  const TITLES = { about: 'Town Hall · About', work: 'Work', experience: 'Office Tower · Experience',
    certs: 'Trophy Hall · Certs', code: 'Server Building · Code', contact: 'Post Office · Contact' };
  const WORK_TITLES = { photo: 'Design Studio · Work', video: 'Cinema · Work' };
  // Section links from the old page keep working.
  const ALIASES = { certifications: 'certs', projects: 'work', githubProfile: 'code', photoEditing: 'photo',
    videoEditing: 'video', threeDEditing: 'threed', tshirtDesigns: 'shirts' };
  let returnFocus = null;
  let shown;

  // Address -> { panel, tab }. Anything unknown means the city.
  function parse(hash) {
    const raw = hash.replace(/^#/, '');
    const name = ALIASES[raw] || raw;
    if (TABS.some(([id]) => id === name)) return { panel: 'work', tab: name };
    if (name === 'work') return { panel: 'work', tab: 'photo' };
    return Object.hasOwn(TITLES, name) ? { panel: name } : null;
  }

  function stopVideos(root) {
    for (const video of root.querySelectorAll('video')) video.pause();
  }

  function fill(template) {
    stopVideos(body);
    body.replaceChildren($(`tpl-${template}`).content.cloneNode(true));
    body.scrollTop = 0;
    for (const video of body.querySelectorAll('video')) {
      const card = video.closest('.card');
      const failed = () => { card.querySelector('.fallback').hidden = false; card.querySelector('.enlarge').hidden = true; };
      video.addEventListener('error', failed, true); // errors from <source> do not bubble
    }
  }

  function render() {
    if (location.hash === shown) return; // Back/Forward fire both popstate and hashchange
    shown = location.hash;
    const route = parse(location.hash);
    if (preview.open) preview.close();

    if (!route) {
      if (panel.hidden) return;
      stopVideos(body);
      body.replaceChildren();
      panel.hidden = scrim.hidden = true;
      world.inert = false;
      document.body.classList.remove('open');
      if (returnFocus?.isConnected) returnFocus.focus();
      return;
    }

    const wasClosed = panel.hidden;
    if (wasClosed) returnFocus = document.activeElement;
    panel.hidden = scrim.hidden = false;
    world.inert = true;
    document.body.classList.add('open');
    title.textContent = (route.tab && WORK_TITLES[route.tab]) || TITLES[route.panel];
    tabs.hidden = route.panel !== 'work';
    for (const tab of tabs.children) tab.setAttribute('aria-selected', String(tab.dataset.tab === route.tab));
    fill(route.tab || route.panel);
    // Keep focus on a tab the visitor just chose.
    if (wasClosed || tabs.hidden || document.activeElement?.dataset.tab !== route.tab) title.focus({ preventScroll: true });
  }

  // Opening from the city adds one history step; moving between panels replaces it,
  // so Back always returns to the city.
  function go(hash) {
    shown = undefined;
    if (parse(location.hash)) history.replaceState(history.state, '', hash);
    else history.pushState({ fromCity: true }, '', hash);
    shown = undefined;
    render();
  }

  function close() {
    if (history.state?.fromCity) history.back();
    else {
      history.replaceState(null, '', location.pathname + location.search);
      shown = undefined;
      render();
    }
  }

  for (const [id, label] of TABS) {
    const button = document.createElement('button');
    button.type = 'button';
    button.role = 'tab';
    button.dataset.tab = id;
    button.textContent = label;
    button.addEventListener('click', () => go(`#${id}`));
    tabs.appendChild(button);
  }

  document.addEventListener('click', (event) => {
    const link = event.target.closest('a[href^="#"]');
    if (!link || !(link.hasAttribute('data-home') || parse(link.getAttribute('href'))) || event.ctrlKey || event.metaKey || event.shiftKey) return;
    event.preventDefault();
    if (link.hasAttribute('data-home')) { if (!panel.hidden) close(); else window.scrollTo(0, 0); }
    else go(link.getAttribute('href'));
  });

  function enlarge(card) {
    const img = card.querySelector('img');
    let node;
    if (img) {
      node = document.createElement('img');
      node.src = img.src;
      node.alt = img.alt;
    } else {
      const video = card.querySelector('video');
      video.pause();
      node = document.createElement('video');
      node.controls = true;
      node.playsInline = true;
      node.autoplay = true;
      node.src = video.querySelector('source').getAttribute('src').split('#')[0];
    }
    previewBody.replaceChildren(node);
    preview.showModal();
  }

  body.addEventListener('click', (event) => {
    const trigger = event.target.closest('button.media, button.enlarge');
    if (trigger) enlarge(trigger.closest('.card'));
  });

  $('panelClose').addEventListener('click', close);
  scrim.addEventListener('click', close);
  $('previewClose').addEventListener('click', () => preview.close());
  preview.addEventListener('click', (event) => { if (event.target === preview) preview.close(); });
  preview.addEventListener('close', () => { stopVideos(previewBody); previewBody.replaceChildren(); });
  window.addEventListener('keydown', (event) => {
    // With a preview open, Escape belongs to the preview alone.
    if (event.key === 'Escape' && !preview.open && !panel.hidden) close();
  });
  window.addEventListener('popstate', render);
  window.addEventListener('hashchange', render);

  window.kalix = { go, close };
  render();
})();
