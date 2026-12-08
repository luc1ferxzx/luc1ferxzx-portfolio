// Hero effects (pixel avatar, ASCII sparkles, name decode) and the command line.
(() => {
  const $ = (id) => document.getElementById(id);
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Pixel avatar, 12 x 18: curly black hair, glasses, black suit, white shirt, dark tie.
  const COLORS = { h: '#111', s: '#d9a27f', g: '#55585e', l: '#e4ecf1', m: '#b97a6c', k: '#17181b', w: '#fff', t: '#3d3f45', p: '#1d1e21', f: '#000' };
  const PIXELS = [
    '.h.hh.hh.h..',
    'hhhhhhhhhhh.',
    'hhhhhhhhhhhh',
    'hhhhhhhhhhhh',
    '.hhsshsshhh.',
    '.hgllggllgh.',
    '..ssssssss..',
    '..sssmmsss..',
    '...sshhss...',
    '..kkwwwwkk..',
    '.kkkwttwkkk.',
    'kkkkwttwkkkk',
    'kkkkkttkkkkk',
    'kkkkkttkkkkk',
    'skkkkkkkkkks',
    '..kkkkkkkk..',
    '..ppp..ppp..',
    '.ffff..ffff.',
  ];
  const avatar = $('avatar');
  const NS = 'http://www.w3.org/2000/svg';
  PIXELS.forEach((row, y) => [...row].forEach((c, x) => {
    if (c === '.') return;
    const rect = document.createElementNS(NS, 'rect');
    Object.entries({ x, y, width: 1.02, height: 1.02, fill: COLORS[c] }).forEach(([k, v]) => rect.setAttribute(k, v));
    if (c === 'l') rect.classList.add('lens');
    avatar.appendChild(rect);
  }));

  // ASCII four-point sparkles, built from a fixed seed so they look the same every visit.
  let seed = 7;
  const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const RAMP = ' .\'`:-=+*#%@';
  function sparkle(n) {
    const lines = [];
    for (let y = -n; y <= n; y += 1) {
      let line = '';
      for (let x = -2 * n; x <= 2 * n; x += 1) {
        const ax = Math.abs(x) / 2, ay = Math.abs(y);
        let v = 1 - Math.max(ax, ay) / n - Math.min(ax, ay) * 0.42;
        if (rand() < 0.18) v -= 0.25;
        line += v <= 0 ? ' ' : RAMP[Math.min(RAMP.length - 1, Math.ceil(v * (RAMP.length - 1)))];
      }
      lines.push(line.replace(/\s+$/, ''));
    }
    return lines.join('\n');
  }
  document.querySelector('.ascii.a1').textContent = sparkle(11);
  document.querySelector('.ascii.a2').textContent = sparkle(7);

  // The name decodes from random characters, left to right.
  if (!calm) {
    const GLYPHS = '$@#%&*+=?!/<>01';
    document.querySelectorAll('.name .word').forEach((word, w) => {
      const text = word.dataset.text;
      word.style.width = `${word.offsetWidth}px`; // keep the layout still while glyphs change
      const start = performance.now() + w * 180;
      const tick = (now) => {
        const done = Math.floor(Math.max(0, now - start) / 70);
        word.textContent = [...text].map((ch, i) => (i < done ? ch : GLYPHS[Math.floor(Math.random() * GLYPHS.length)])).join('');
        if (done < text.length) requestAnimationFrame(tick);
        else word.style.width = '';
      };
      requestAnimationFrame(tick);
    });
  }

  // Command line.
  const input = $('termInput'), out = $('termOut');
  const say = (text) => { out.textContent = text; };
  const ROUTES = { about: 'about', work: 'work', experience: 'experience', exp: 'experience', certs: 'certs',
    certifications: 'certs', code: 'code', github: 'code', contact: 'contact', photo: 'photo', logos: 'logos',
    '3d': 'threed', shirts: 'shirts', tshirts: 'shirts', video: 'video', videos: 'video' };
  const KEYS = ['about', 'work', 'experience', 'certs', 'code', 'contact'];
  KEYS.forEach((k, i) => { ROUTES[i + 1] = k; });
  // Single-key shortcuts can be switched off (WCAG 2.1.4).
  let keysOn = localStorage.getItem('kalix-keys') !== 'off';
  const setKeys = (on) => { keysOn = on; localStorage.setItem('kalix-keys', on ? 'on' : 'off'); say(`Keyboard shortcuts ${on ? 'on' : 'off'}.`); };
  const COMMANDS = {
    help: () => say('about · work · experience · certs · code · contact · photo · video · whoami · city · clear · keys off'),
    whoami: () => say('Kyle Peralta: full-stack developer, AI builder, Power Platform dev @ 365 Easy. Cebu, PH.'),
    city: () => { window.kalix.close(); say('Back to the city.'); },
    home: () => COMMANDS.city(),
    exit: () => COMMANDS.city(),
    clear: () => say(''),
    'keys off': () => setKeys(false),
    'keys on': () => setKeys(true),
    'sudo hire kyle': () => { window.kalix.go('#contact'); say('Permission granted. Opening contact…'); },
  };

  $('termForm').addEventListener('submit', (event) => {
    event.preventDefault();
    const cmd = input.value.trim().toLowerCase().replace(/^(cd|open|cat)\s+/, '');
    input.value = '';
    if (!cmd) return;
    if (Object.hasOwn(ROUTES, cmd)) { window.kalix.go(`#${ROUTES[cmd]}`); say(`Opening ${ROUTES[cmd]}…`); }
    else if (Object.hasOwn(COMMANDS, cmd)) COMMANDS[cmd]();
    else say(`command not found: ${cmd}. Type help.`);
  });

  window.addEventListener('keydown', (event) => {
    if (!keysOn || event.ctrlKey || event.metaKey || event.altKey || $('preview').open) return;
    if (event.target.closest?.('input, textarea, select, [contenteditable]')) return;
    if (event.key === '/' && input.offsetParent) { event.preventDefault(); input.focus(); return; }
    const n = Number(event.key);
    if (n >= 1 && n <= KEYS.length) window.kalix.go(`#${KEYS[n - 1]}`);
  });

  const began = Date.now();
  const pad = (n) => String(n).padStart(2, '0');
  setInterval(() => {
    const s = Math.floor((Date.now() - began) / 1000);
    $('uptime').textContent = `${pad(Math.floor(s / 3600))}:${pad(Math.floor(s / 60) % 60)}:${pad(s % 60)}`;
  }, 1000);
})();
