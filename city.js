// Draws the isometric city. World coordinates: u runs down-right, v down-left, z up.
(() => {
  const NS = 'http://www.w3.org/2000/svg';
  const T = 32;
  const STEP = 4.8;
  const svg = document.getElementById('city');
  const pins = document.getElementById('pins');
  const stage = svg.parentElement;

  const iso = (u, v, z = 0) => [(u - v) * T, (u + v) * T / 2 - z];
  const pts = (list) => list.map((p) => iso(...p).map((n) => n.toFixed(1)).join(',')).join(' ');

  const el = (parent, tag, attrs = {}) => {
    const node = document.createElementNS(NS, tag);
    for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
    parent.appendChild(node);
    return node;
  };
  const poly = (g, points, cls) => el(g, 'polygon', { points: pts(points), class: cls });
  const line = (g, a, b, cls = 'line') => el(g, 'polyline', { points: pts([a, b]), class: cls });

  // A box with its top, left (front-left) and right (front-right) faces.
  function box(g, u, v, w, d, h, { z = 0, windows = true, top = 'top' } = {}) {
    const u2 = u + w, v2 = v + d, z2 = z + h;
    poly(g, [[u, v2, z], [u2, v2, z], [u2, v2, z2], [u, v2, z2]], 'left');
    poly(g, [[u2, v, z], [u2, v2, z], [u2, v2, z2], [u2, v, z2]], 'right');
    poly(g, [[u, v, z2], [u2, v, z2], [u2, v2, z2], [u, v2, z2]], top);
    if (!windows) return;
    for (let y = z + 10; y < z2 - 6; y += 11) {
      line(g, [u + 0.15, v2, y], [u2 - 0.15, v2, y], 'window');
      line(g, [u2, v + 0.15, y], [u2, v2 - 0.15, y], 'window');
    }
  }

  function house(g, u, v, w = 1, d = 0.8) {
    box(g, u, v, w, d, 14, { windows: false });
    const mid = v + d / 2;
    poly(g, [[u, v, 14], [u + w, v, 14], [u + w, mid, 26], [u, mid, 26]], 'roof-back');
    poly(g, [[u, v + d, 14], [u + w, v + d, 14], [u + w, mid, 26], [u, mid, 26]], 'roof');
    poly(g, [[u + w, v, 14], [u + w, v + d, 14], [u + w, mid, 26]], 'right');
  }

  function tree(g, u, v) {
    const [x, y] = iso(u, v);
    el(g, 'line', { x1: x, y1: y, x2: x, y2: y - 8, class: 'line' });
    el(g, 'ellipse', { cx: x, cy: y - 14, rx: 6, ry: 9, class: 'tree' });
  }

  // A stack of ellipses for round buildings.
  function drum(g, u, v, r, h, { dome = false } = {}) {
    const [x, y] = iso(u, v);
    const rx = r * T, ry = rx / 2;
    el(g, 'path', { d: `M${x - rx} ${y - h}V${y}A${rx} ${ry} 0 0 0 ${x + rx} ${y}V${y - h}Z`, class: 'left' });
    for (let k = 10; k < h - 4; k += 10) {
      el(g, 'path', { d: `M${x - rx} ${y - k}A${rx} ${ry} 0 0 0 ${x + rx} ${y - k}`, class: 'window' });
    }
    el(g, 'ellipse', { cx: x, cy: y - h, rx, ry, class: 'top' });
    if (dome) el(g, 'path', { d: `M${x - rx * 0.7} ${y - h}A${rx * 0.7} ${rx * 0.7} 0 0 1 ${x + rx * 0.7} ${y - h}Z`, class: 'accent' });
  }

  /* Landmarks: route, label, pin color, icon path (24x24), block position, pin height, draw. */
  const landmarks = [
    {
      route: 'code', label: 'Server Building', color: '#0f766e', cell: [-2, -1], height: 120,
      icon: 'M8 7l-5 5 5 5M16 7l5 5-5 5',
      draw(g) { drum(g, 0, 0, 1.3, 90); box(g, -0.5, -0.5, 1, 1, 10, { z: 90, windows: false, top: 'accent' }); },
    },
    {
      route: 'experience', label: 'Office Tower', color: '#1d4ed8', cell: [0, -2], height: 215,
      icon: 'M4 8h16v12H4zM9 8V5h6v3',
      draw(g) {
        box(g, -1.4, -1.4, 2.8, 2.8, 80);
        box(g, -1, -1, 2, 2, 70, { z: 80 });
        box(g, -0.6, -0.6, 1.2, 1.2, 30, { z: 150, windows: false, top: 'accent' });
        line(g, [0, 0, 180], [0, 0, 210]);
      },
    },
    {
      route: 'certs', label: 'Trophy Hall', color: '#b45309', cell: [1, -2], height: 100,
      icon: 'M7 4h10v5a5 5 0 0 1-10 0zM12 14v4M8 20h8M7 6H4v1a3 3 0 0 0 3 3M17 6h3v1a3 3 0 0 1-3 3',
      draw(g) {
        box(g, -1.6, -1.3, 3.2, 2.6, 8, { windows: false });
        box(g, -1.3, -1, 2.6, 1.8, 42, { z: 8, windows: false });
        for (let u = -1.2; u <= 1.2; u += 0.6) line(g, [u, 1.1, 8], [u, 1.1, 50], 'column');
        box(g, -1.5, -1.2, 3, 2.5, 8, { z: 50, windows: false, top: 'accent' });
      },
    },
    {
      route: 'photo', label: 'Design Studio', color: '#be185d', cell: [-2, 1], height: 100,
      icon: 'M4 20l4-1L19 8l-3-3L5 16zM14 7l3 3',
      draw(g) {
        box(g, -1.5, -1.2, 3, 2.4, 46);
        box(g, -1.1, -0.8, 1.2, 1.2, 18, { z: 46, windows: false, top: 'accent' });
        drum(g, 0.8, 0.2, 0.45, 62);
      },
    },
    {
      route: 'video', label: 'Cinema', color: '#7e22ce', cell: [-1, 2], height: 100,
      icon: 'M4 6h16v12H4zM10 9l5 3-5 3z',
      draw(g) {
        box(g, -1.6, -1.2, 3.2, 2.4, 56, { windows: false });
        poly(g, [[-1.3, 1.2, 22], [1.3, 1.2, 22], [1.3, 1.2, 48], [-1.3, 1.2, 48]], 'accent');
        box(g, -0.7, 1.2, 1.4, 0.4, 6, { z: 14, windows: false });
      },
    },
    {
      route: 'contact', label: 'Post Office', color: '#c2410c', cell: [2, -1], height: 90,
      icon: 'M3 6h18v12H3zM3 7l9 7 9-7',
      draw(g) {
        box(g, -1.4, -1.1, 2.8, 2.2, 40);
        box(g, -1.5, -1.2, 3, 2.4, 7, { z: 40, windows: false, top: 'accent' });
        line(g, [1, -0.8, 47], [1, -0.8, 80]);
        poly(g, [[1, -0.8, 80], [1.7, -0.8, 74], [1, -0.8, 68]], 'accent');
      },
    },
    {
      route: 'about', label: 'Town Hall', color: '#111827', cell: [2, 2], height: 20,
      icon: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM5 21a7 7 0 0 1 14 0',
      draw(g) {
        box(g, -1.7, -1.1, 3.4, 2.2, 40);
        box(g, -0.7, -0.7, 1.4, 1.4, 36, { z: 40 });
        drum(g, 0, 0, 0.55, 90, { dome: true });
      },
    },
  ];

  // Filler blocks, chosen by position so the city looks the same on every visit.
  const fillers = {
    houses(g) {
      for (const [u, v] of [[-1.5, -1.4], [0.3, -1.4], [-1.5, 0], [0.3, 0.2]]) house(g, u, v);
      tree(g, -0.2, 1.4); tree(g, 1.5, -0.2);
    },
    offices(g) {
      box(g, -1.5, -1.5, 1.4, 1.4, 62);
      box(g, 0.2, -1.2, 1.3, 2.7, 40);
      box(g, -1.5, 0.3, 1.4, 1.2, 50);
    },
    tall(g) {
      box(g, -1.1, -1.1, 1.8, 1.8, 100);
      box(g, -0.7, -0.7, 1, 1, 24, { z: 100 });
      box(g, 0.9, 0.6, 0.8, 0.9, 34);
    },
    park(g) {
      poly(g, [[-1.4, -1.4], [1.4, -1.4], [1.4, 1.4], [-1.4, 1.4]], 'lawn');
      for (const [u, v] of [[-1, -1], [0.1, -1.2], [1.1, -0.8], [-1.1, 0.4], [0, 0], [1, 0.9], [-0.4, 1.2]]) tree(g, u, v);
    },
  };

  const ground = el(svg, 'g');
  poly(ground, [[-12, -12], [12, -12], [12, 12], [-12, 12]], 'ground');
  for (let k = -2.5; k <= 2.5; k += 1) {
    const c = k * STEP;
    line(ground, [c, -12], [c, 12], 'road');
    line(ground, [-12, c], [12, c], 'road');
  }
  // Farm fields and trees outside the city.
  for (const [u, v] of [[-16, -9], [-9, -16], [16, 8], [8, 16]]) {
    poly(ground, [[u - 2.5, v - 2], [u + 2.5, v - 2], [u + 2.5, v + 2], [u - 2.5, v + 2]], 'lawn');
    for (let i = -1.5; i <= 1.5; i += 0.5) line(ground, [u - 2.5, v + i], [u + 2.5, v + i], 'window');
  }
  for (let i = 0; i < 26; i += 1) {
    const t = -12 + i * 0.95;
    tree(ground, t, 13.4 + (i % 3) * 0.5);
    tree(ground, 13.4 + (i % 4) * 0.4, t);
    if (i % 2) { tree(ground, -13.5, t); tree(ground, t, -13.5); }
  }

  // Cars go under the buildings, so nearer buildings hide them correctly.
  [[0.5, true, 22, 0], [-1.5, false, 27, -9], [1.5, true, 31, -17], [-0.5, false, 24, -4]].forEach(([k, alongU, secs, delay]) => {
    const c = k * STEP;
    const car = el(ground, 'g', { class: 'car' });
    if (alongU) box(car, -0.35, c - 0.18, 0.7, 0.36, 9, { windows: false, top: 'car-top' });
    else box(car, c - 0.18, -0.35, 0.36, 0.7, 9, { windows: false, top: 'car-top' });
    const from = alongU ? iso(-11.5, 0) : iso(0, -11.5);
    const to = alongU ? iso(11.5, 0) : iso(0, 11.5);
    car.style.cssText = `--fx:${from[0]}px;--fy:${from[1]}px;--tx:${to[0]}px;--ty:${to[1]}px;animation-duration:${secs}s;animation-delay:${delay}s`;
  });

  const kinds = Object.keys(fillers);
  const blocks = [];
  for (let i = -2; i <= 2; i += 1) for (let j = -2; j <= 2; j += 1) blocks.push([i, j]);
  blocks.sort((a, b) => (a[0] + a[1]) - (b[0] + b[1]));

  for (const [i, j] of blocks) {
    const u = i * STEP, v = j * STEP;
    const [x, y] = iso(u, v);
    const outer = el(svg, 'g', { transform: `translate(${x} ${y})` });
    const mark = landmarks.find((m) => m.cell[0] === i && m.cell[1] === j);
    if (mark) {
      const g = el(outer, 'g', { class: 'landmark', 'data-open': mark.route });
      g.style.setProperty('--accent', mark.color);
      mark.draw(g);
      continue;
    }
    const middle = Math.abs(i) <= 1 && Math.abs(j) <= 1;
    const pick = middle ? ['offices', 'park', 'houses'][(i + j + 6) % 3] : kinds[(i * 3 + j * 5 + 20) % kinds.length];
    fillers[pick](el(outer, 'g'));
  }

  // Windmill, balloon and clouds.
  const mill = el(svg, 'g', { transform: 'translate(560 -300)', class: 'decor' });
  el(mill, 'path', { d: 'M-7 70L-3 0H3L7 70Z', class: 'left' });
  const blades = el(mill, 'g', { class: 'blades' });
  for (const a of [0, 120, 240]) el(blades, 'path', { d: 'M0 0L-4 -48L4 -46Z', class: 'top', transform: `rotate(${a})` });

  const balloon = el(el(svg, 'g', { transform: 'translate(-580 -290)', class: 'decor' }), 'g', { class: 'balloon' });
  el(balloon, 'ellipse', { cx: 0, cy: 0, rx: 24, ry: 28, class: 'top' });
  el(balloon, 'path', { d: 'M-14 22L-6 46M14 22L6 46', class: 'line' });
  el(balloon, 'rect', { x: -8, y: 46, width: 16, height: 11, class: 'right' });

  [[-330, 60], [-390, 0], [-250, 85]].forEach(([y, delay], n) => {
    const cloud = el(el(svg, 'g', { transform: `translate(0 ${y})`, class: 'decor' }), 'g', { class: 'cloud' });
    cloud.style.animationDelay = `-${delay + n * 20}s`;
    el(cloud, 'path', { d: 'M0 0a18 18 0 0 1 28-14a24 24 0 0 1 44 6a14 14 0 0 1 6 28H8A12 12 0 0 1 0 0Z', class: 'cloud-shape' });
  });

  // Pins are HTML links so they keep a readable size and work with the keyboard.
  for (const m of landmarks) {
    const a = document.createElement('a');
    a.className = 'pin';
    a.href = `#${m.route}`;
    a.dataset.open = m.route;
    a.style.setProperty('--accent', m.color);
    a.innerHTML = `<span class="dot"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${m.icon}"/></svg></span><span class="label">${m.label}</span>`;
    pins.appendChild(a);
    m.pin = a;

    const building = svg.querySelector(`.landmark[data-open="${m.route}"]`);
    const hot = (on) => { building.classList.toggle('hot', on); a.classList.toggle('hot', on); };
    for (const node of [a, building]) {
      node.addEventListener('pointerenter', () => hot(true));
      node.addEventListener('pointerleave', () => hot(false));
    }
    a.addEventListener('focus', () => { if (a.matches(':focus-visible')) hot(true); });
    a.addEventListener('blur', () => { if (!a.matches(':hover')) hot(false); });
    building.addEventListener('click', () => a.click());
  }

  // Phones crop the countryside so the buildings stay as large as possible.
  const narrow = window.matchMedia('(max-width: 700px)');
  function frame() {
    const [x, y, w, h] = narrow.matches ? [-600, -450, 1200, 840] : [-700, -450, 1400, 860];
    svg.setAttribute('viewBox', `${x} ${y} ${w} ${h}`);
    stage.style.setProperty('--ratio', w / h);
    for (const m of landmarks) {
      const [px, py] = iso(m.cell[0] * STEP, m.cell[1] * STEP, m.height);
      m.pin.style.left = `${((px - x) / w) * 100}%`;
      m.pin.style.top = `${((py - y) / h) * 100}%`;
    }
  }
  narrow.addEventListener('change', frame);
  frame();
})();
