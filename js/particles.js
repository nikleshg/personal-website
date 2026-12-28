// A few thousand points that rearrange into each project. Drawn with a plain 2D
// canvas, so it works even when a browser has 3D graphics turned off.
(() => {
  const canvas = document.getElementById("field"), g = canvas.getContext("2d");
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const small = matchMedia("(max-width: 56rem)");
  const N = small.matches ? 1600 : 3600;
  const TAU = Math.PI * 2;
  let seed = 11;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const between = (a, b) => a + rnd() * (b - a);

  // Each shape is N points as [x, y, z, highlighted], roughly within -1..1.
  const build = fn => Array.from({ length: N }, (_, i) => fn(i, i / N));
  const onBox = (cx, cy, cz, w, h, d, hot) => {
    // points along the edges and faces of a box
    const p = [between(-.5, .5), between(-.5, .5), between(-.5, .5)];
    const face = Math.floor(rnd() * 3);
    p[face] = rnd() < .5 ? -.5 : .5;
    if (rnd() < .6) p[(face + 1) % 3] = rnd() < .5 ? -.5 : .5;
    return [cx + p[0] * w, cy + p[1] * h, cz + p[2] * d, hot];
  };

  const sphere = build((i) => {
    const y = 1 - 2 * (i + .5) / N, r = Math.sqrt(1 - y * y), a = i * 2.39996;
    return [Math.cos(a) * r, y, Math.sin(a) * r, i % 17 === 0];
  });
  const sheets = build(i => {
    const s = i % 5, x = between(-.6, .6), z = (s - 2) * .26, lift = (s - 2) * .1;
    const edge = rnd() < .35;
    let y = between(-.8, .8), px = x;
    if (edge) { if (rnd() < .5) px = rnd() < .5 ? -.6 : .6; else y = rnd() < .5 ? -.8 : .8; }
    else { const row = Math.floor(rnd() * 9); y = .55 - row * .14; px = between(-.45, row % 3 === 2 ? .1 : .45); }
    return [px + lift, y + lift, z, s === 4 && !edge];
  });
  const film = build(i => {
    // a twisting strip of film with frames and sprocket holes
    const t = rnd(), a = t * TAU, twist = a * 1.5, r = .92;
    let v = between(-.32, .32);
    const k = rnd();
    if (k < .25) v = rnd() < .5 ? -.32 : .32;
    else if (k < .4) v = (rnd() < .5 ? -1 : 1) * .25;
    const frame = Math.floor(t * 14) % 2 === 0;
    const rr = r + Math.cos(twist) * v;
    return [Math.cos(a) * rr, Math.sin(twist) * v + Math.sin(a * 2) * .12, Math.sin(a) * rr, frame && Math.abs(v) < .2];
  });
  const candles = (() => {
    const bars = Array.from({ length: 11 }, (_, i) => ({ x: -1 + i * .2, y: -.45 + i * .08 + Math.sin(i * 1.7) * .28, h: .22 + Math.abs(Math.sin(i * 2.3)) * .34 }));
    return build(i => {
      const b = bars[i % 11], hot = i % 11 % 3 === 0;
      if (rnd() < .18) return [b.x, b.y + between(-b.h, b.h), 0, hot];
      return onBox(b.x, b.y, 0, .11, b.h, .11, hot);
    });
  })();
  const surface = build(() => {
    let x = between(-1.15, 1.15), z = between(-.9, .9);
    if (rnd() < .7) { if (rnd() < .5) x = Math.round(x * 7) / 7; else z = Math.round(z * 7) / 7; }
    const y = Math.sin(x * 2.6) * .3 + Math.cos(z * 3.1 + x) * .28;
    return [x, y, z, y > .32];
  });
  const sketch = build(() => {
    // a browser window drawn as a wireframe
    const rects = [[0, 0, 2.2, 1.5, 0], [0, .57, 2.2, .02, 0], [-.55, .2, .9, .45, .22], [.55, .2, .9, .45, .22], [0, -.42, 2, .48, .1], [-.85, -.42, .2, .2, .35]];
    const k = rnd();
    if (k < .04) return [-.98 + Math.floor(rnd() * 3) * .11 + between(-.02, .02), .66 + between(-.02, .02), 0, true];
    const n = rnd() < .3 ? 0 : 1 + Math.floor(rnd() * 5), [cx, cy, w, h, z] = rects[n];
    let x = between(-.5, .5) * w, y = between(-.5, .5) * h;
    if (rnd() < .5) x = (rnd() < .5 ? -.5 : .5) * w; else y = (rnd() < .5 ? -.5 : .5) * h;
    return [cx + x, cy + y, z, n > 1 && n < 4];
  });
  const network = (() => {
    const layers = [5, 8, 8, 6], nodes = layers.map((count, l) => Array.from({ length: count }, (_, i) =>
      [-1.1 + l * .733, (i - (count - 1) / 2) * .24, Math.sin(i * 2.1 + l) * .3]));
    return build(() => {
      if (rnd() < .42) {
        const l = Math.floor(rnd() * 4), n = nodes[l][Math.floor(rnd() * layers[l])];
        const a = rnd() * TAU, u = between(-1, 1), r = .065 * Math.sqrt(1 - u * u);
        return [n[0] + Math.cos(a) * r, n[1] + u * .065, n[2] + Math.sin(a) * r, l === 3];
      }
      const l = Math.floor(rnd() * 3), a = nodes[l][Math.floor(rnd() * layers[l])], b = nodes[l + 1][Math.floor(rnd() * layers[l + 1])], t = rnd();
      return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t, false];
    });
  })();
  // initials, sampled from text drawn off screen
  function initials() {
    const c = document.createElement("canvas"), x = c.getContext("2d");
    c.width = 300; c.height = 170;
    x.font = "600 170px Type, system-ui, sans-serif";
    x.textAlign = "center"; x.textBaseline = "middle";
    x.fillText(window.SITE.name.split(" ").map(w => w[0]).join(""), 150, 90);
    const data = x.getImageData(0, 0, 300, 170).data, filled = [];
    for (let py = 0; py < 170; py += 2) for (let px = 0; px < 300; px += 2) if (data[(py * 300 + px) * 4 + 3] > 128) filled.push([px, py]);
    return build(i => {
      const [px, py] = filled.length ? filled[Math.floor(rnd() * filled.length)] : [150, 85];
      return [(px - 150) / 125, (85 - py) / 125, between(-.08, .08), i % 13 === 0];
    });
  }
  const shapes = [sphere, sheets, film, candles, surface, sketch, network, sphere];
  document.fonts.load("600 100px Type").finally(() => shapes[7] = initials());

  // points start scattered and gather on load
  const pts = sphere.map(() => ({ x: between(-4, 4), y: between(-3, 3), z: between(-3, 3), ease: between(2, 6) }));

  let w = 0, h = 0, dpr = 1, shape = 0, spin = 0, velocity = 0, dragging = null;
  const pointer = { x: -999, y: -999 };
  function resize() {
    dpr = Math.min(devicePixelRatio || 1, 2);
    w = innerWidth; h = innerHeight;
    canvas.width = w * dpr; canvas.height = h * dpr;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    pick();
  }
  const screens = [...document.querySelectorAll("[data-shape]")];
  const rail = document.getElementById("rail"), dots = [...rail.children];
  function pick() {
    // whichever screen covers the middle of the window decides the shape
    const mid = innerHeight / 2;
    const on = screens.find(s => { const r = s.getBoundingClientRect(); return r.top <= mid && r.bottom >= mid; });
    if (on) shape = +on.dataset.shape;
    const chapter = !!on && on.classList.contains("chapter");
    rail.classList.toggle("on", chapter);
    dots.forEach((d, i) => d.classList.toggle("on", chapter && i === shape - 1));
  }
  addEventListener("resize", resize);
  addEventListener("scroll", pick, { passive: true });
  addEventListener("pointermove", e => {
    pointer.x = e.clientX; pointer.y = e.clientY;
    if (dragging !== null) { velocity = (e.clientX - dragging) * .006; spin += velocity; dragging = e.clientX; }
  }, { passive: true });
  addEventListener("pointerdown", e => { if (e.pointerType === "mouse" && !e.target.closest("a, button, dialog, input, p, h1, h2")) { dragging = e.clientX; e.preventDefault(); } });
  addEventListener("pointerup", () => dragging = null);
  document.addEventListener("pointerleave", () => pointer.x = pointer.y = -999);

  // flat shapes only sway, round ones keep turning
  const turns = [true, false, true, false, false, false, false, false];
  let last = performance.now(), time = 0;
  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(.05, (now - last) / 1000); last = now;
    if (!calm) time += dt;
    g.clearRect(0, 0, w, h);
    // hidden behind the text sheet: nothing to draw
    const sheet = document.querySelector(".sheet").getBoundingClientRect();
    if (sheet.top <= 0 && sheet.bottom >= h) return;

    if (dragging === null) { spin += velocity; velocity *= .93; }
    const goal = turns[shape] ? time * .18 : Math.sin(time * .5) * .35;
    if (dragging === null && Math.abs(velocity) < .001) spin += (goal + Math.round((spin - goal) / TAU) * TAU - spin) * Math.min(1, dt * 1.5);
    const cos = Math.cos(spin), sin = Math.sin(spin), tilt = .28, ct = Math.cos(tilt), st = Math.sin(tilt);
    const narrow = small.matches;
    const cx = narrow ? w / 2 : w * .71, cy = narrow ? h * .29 : h * .52;
    const size = narrow ? Math.min(w * .36, h * .19) : Math.min(w * .175, h * .33);

    const to = shapes[shape], layers = [[], [], [], []];
    for (let i = 0; i < N; i++) {
      const p = pts[i], t = to[i], k = calm ? 1 : Math.min(1, dt * p.ease);
      p.x += (t[0] - p.x) * k; p.y += (t[1] - p.y) * k; p.z += (t[2] - p.z) * k;
      const x = p.x * cos - p.z * sin, z0 = p.x * sin + p.z * cos;
      const y = p.y * ct - z0 * st, z = p.y * st + z0 * ct;
      const s = 3.6 / (3.6 + z);
      let sx = cx + x * size * s, sy = cy - y * size * s;
      const dx = sx - pointer.x, dy = sy - pointer.y, d2 = dx * dx + dy * dy;
      if (d2 < 8100 && d2 > 0) { const d = Math.sqrt(d2), push = (1 - d / 90) * 34; sx += dx / d * push; sy += dy / d * push; }
      layers[t[3] ? (z < 0 ? 0 : 1) : (z < 0 ? 2 : 3)].push(sx, sy, s);
    }
    ["rgba(124,156,255,1)", "rgba(124,156,255,.55)", "rgba(238,240,244,.85)", "rgba(238,240,244,.33)"].forEach((color, n) => {
      g.fillStyle = color;
      const list = layers[n];
      for (let i = 0; i < list.length; i += 3) { const r = list[i + 2] * (narrow ? 1.5 : 1.9); g.fillRect(list[i], list[i + 1], r, r); }
    });
  }
  resize();
  // let the text appear first, then start the animation
  setTimeout(() => requestAnimationFrame(now => { last = now; frame(now); }), 200);
})();
