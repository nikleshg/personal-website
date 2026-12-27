// A white scale model built from code. Each object stands for one project.
(() => {
  const S = window.SITE;
  const $ = s => document.querySelector(s);
  const canvas = $("#model"), stage = $(".stage"), caption = $("#caption"), walkBtn = $("#walk");
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const spots = [[-4.6, -3], [0, -5.4], [4.6, -3], [-4.6, 3], [0, 5], [4.6, 3]];
  const intro = caption.textContent;
  let active = -1, target = null, walking = false;

  const featured = S.projects.slice(0, 6);
  const pins = featured.map((p, i) => {
    const b = document.createElement("button");
    b.className = "pin";
    b.textContent = p.short;
    b.onclick = () => select(i);
    $("#pins").append(b);
    return b;
  });

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  } catch (e) {
    // no 3D available: show a still picture of the model instead
    $("#still").hidden = false;
    canvas.hidden = $("#pins").hidden = walkBtn.hidden = true;
    caption.textContent = "A still of the 3D model. Your browser has 3D graphics turned off.";
    window.MODEL = null;
    return;
  }
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 100);
  const eye = new THREE.Vector3(0, 17, 20);
  scene.add(new THREE.HemisphereLight(0xffffff, 0xb9b9b4, .78));
  const sun = new THREE.DirectionalLight(0xffffff, .42);
  sun.position.set(8, 15, 6);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -12, right: 12, top: 12, bottom: -12 });
  scene.add(sun);

  const island = new THREE.Group();
  scene.add(island);
  const material = c => new THREE.MeshLambertMaterial({ color: c });
  const white = material(0xf1f1ee), shade = material(0xd8d8d3), path = material(0xd2d2cd), stone = material(0xb4b4ae);
  function add(geo, x, y, z, parent = island, mat = white) {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.castShadow = m.receiveShadow = true;
    parent.add(m);
    return m;
  }
  const box = (w, h, d, ...rest) => add(new THREE.BoxGeometry(w, h, d), ...rest);
  const cyl = (a, b, h, ...rest) => add(new THREE.CylinderGeometry(a, b, h, 48), ...rest);
  const ball = (r, ...rest) => add(new THREE.SphereGeometry(r, 32, 20), ...rest);

  cyl(8, 8, .7, 0, -.35, 0);
  spots.forEach(([x, z]) => box(.12, .03, Math.hypot(x, z), x / 2, .02, z / 2, island, path).rotation.y = Math.atan2(x, z));
  cyl(.5, .5, .08, 0, .04, 0, island, shade);

  // one object per project, each in its own group so it can be highlighted
  const shapes = [
    g => { [0, 1, 2, 3].forEach(i => box(1.3, .1, 1.7, 0, .1 + i * .2, 0, g).rotation.y = (i - 1.5) * .16); },
    g => { box(1.6, 1, .9, 0, .55, 0, g); cyl(.34, .34, .5, 0, .55, .65, g).rotation.x = Math.PI / 2; box(.45, .25, .45, -.4, 1.18, 0, g); },
    g => { [.4, .9, 1.5, 1.1, 1.9].forEach((h, i) => box(.28, h, .28, (i - 2) * .42, h / 2, 0, g)); },
    g => { cyl(.08, .08, 1.2, 0, .6, 0, g); ball(.55, 0, 1.6, 0, g); ball(.4, .6, 1.45, 0, g); ball(.38, -.6, 1.45, 0, g); },
    g => { box(1.7, 1.2, .2, 0, 1.25, 0, g); box(.2, .6, .2, 0, .35, 0, g); box(1, .1, .6, 0, .05, 0, g); },
    g => { box(.9, .9, .9, -.5, .45, 0, g); box(.9, .9, .9, .55, .45, .1, g).rotation.y = .5; box(.7, .7, .7, 0, 1.25, 0, g).rotation.y = .25; }
  ];
  const objects = shapes.map((draw, i) => {
    const g = new THREE.Group();
    g.position.set(spots[i][0], 0, spots[i][1]);
    draw(g);
    g.children.forEach(m => m.material = stone);
    island.add(g);
    return g;
  });
  [[-6.6, 0], [-2.4, -2.2], [2.5, -1.4], [6.5, .2], [-2.2, 2.6], [2.3, 2.3], [-2.6, -6], [2.7, 6.1], [-6, -3.4], [6.2, 3.8]].forEach(([x, z], i) => {
    const h = .7 + (i % 3) * .25;
    cyl(0, .35, h, x, h / 2, z);
  });

  const blue = material(0x2f46d8);
  const walker = new THREE.Group();
  cyl(.22, .26, .6, 0, .32, 0, walker, blue);
  ball(.24, 0, .86, 0, walker, blue);
  walker.visible = false;
  island.add(walker);

  function highlight(i) {
    objects.forEach((g, j) => g.children.forEach(m => m.material = i === j ? blue : stone));
    pins.forEach((p, j) => p.classList.toggle("on", i === j));
  }
  function select(i) {
    active = i;
    highlight(i);
    const project = featured[i], name = document.createElement("strong"), more = document.createElement("a");
    name.textContent = project.title + ". ";
    more.href = "#work";
    more.textContent = "Details";
    more.onclick = () => {
      $("#filters button").click();
      $("#projects").children[i].open = true;
    };
    caption.replaceChildren(name, project.line + ". ", more);
    // turn the model so the chosen object faces the viewer
    if (!walking) target = Math.atan2(-spots[i][0], spots[i][1]);
  }
  function clear() { active = -1; highlight(-1); caption.textContent = walking ? "Move with WASD or the arrows, or hold and drag. Escape to stop." : intro; }

  const held = new Set();
  const keys = { w: "u", arrowup: "u", s: "d", arrowdown: "d", a: "l", arrowleft: "l", d: "r", arrowright: "r" };
  let steer = null, drag = null, near = -1, visible = true;
  function setWalking(on) {
    walking = on;
    held.clear(); steer = null; near = -1;
    walker.visible = on;
    walker.position.set(0, 0, 0);
    target = on ? 0 : null;
    canvas.style.touchAction = on ? "none" : "";
    walkBtn.textContent = on ? "Stop walking" : "Walk around";
    walkBtn.setAttribute("aria-pressed", on);
    clear();
  }
  walkBtn.onclick = () => { setWalking(!walking); walkBtn.blur(); };
  addEventListener("keydown", e => {
    if (e.key === "Escape") return walking ? setWalking(false) : clear();
    if (!walking || !visible || e.metaKey || e.ctrlKey || $("#console").open) return;
    const k = keys[e.key.toLowerCase()];
    if (k) { held.add(k); e.preventDefault(); }
  });
  addEventListener("keyup", e => held.delete(keys[e.key.toLowerCase()]));
  addEventListener("blur", () => held.clear());

  const steerFrom = e => {
    const r = canvas.getBoundingClientRect();
    const x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2;
    steer = Math.hypot(x, y) > 20 ? { x, y } : null;
  };
  canvas.addEventListener("pointerdown", e => {
    canvas.setPointerCapture(e.pointerId);
    drag = { x: e.clientX, r: island.rotation.y };
    if (walking) steerFrom(e); else target = null;
  });
  canvas.addEventListener("pointermove", e => {
    if (!drag) return;
    if (walking) steerFrom(e); else island.rotation.y = drag.r + (e.clientX - drag.x) * .008;
  });
  ["pointerup", "pointercancel", "lostpointercapture"].forEach(n => canvas.addEventListener(n, () => { drag = null; steer = null; }));

  function walk(dt) {
    let dx = held.has("r") - held.has("l"), dz = held.has("d") - held.has("u");
    if (steer) { dx = steer.x; dz = steer.y; }
    const len = Math.hypot(dx, dz), p = walker.position;
    if (len) {
      let x = p.x + dx / len * 4 * dt, z = p.z + dz / len * 4 * dt;
      const r = Math.hypot(x, z);
      if (r > 7.6) { x *= 7.6 / r; z *= 7.6 / r; }
      spots.forEach(([sx, sz]) => {
        const d = Math.hypot(x - sx, z - sz);
        if (d < 1.3) { x = sx + (x - sx) / d * 1.3; z = sz + (z - sz) / d * 1.3; }
      });
      p.x = x; p.z = z;
    }
    const found = spots.findIndex(([sx, sz]) => Math.hypot(p.x - sx, p.z - sz) < 2);
    if (found !== near) { near = found; if (found >= 0) select(found); else clear(); }
  }

  let w = 0, h = 0;
  function resize() {
    w = stage.clientWidth; h = stage.clientHeight;
    renderer.setSize(w, h, false);
    const half = Math.max(7, 9 * h / w);
    Object.assign(camera, { left: -half * w / h, right: half * w / h, top: half, bottom: -half });
    camera.updateProjectionMatrix();
  }
  new ResizeObserver(resize).observe(stage);
  new IntersectionObserver(es => visible = es[0].isIntersecting).observe(stage);
  resize();

  const look = new THREE.Vector3(), goal = new THREE.Vector3(), v = new THREE.Vector3();
  let last = performance.now();
  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(.05, (now - last) / 1000); last = now;
    if (!visible) return;
    if (walking) walk(dt);
    if (target !== null && !drag) {
      const d = Math.atan2(Math.sin(target - island.rotation.y), Math.cos(target - island.rotation.y));
      island.rotation.y += d * (calm ? 1 : Math.min(1, dt * 4));
    } else if (!drag && active < 0 && !calm && !walking) island.rotation.y += dt * .05;
    // follow the walker, or look at the middle of the model
    const ease = calm ? 1 : Math.min(1, dt * 4);
    island.updateMatrixWorld();
    if (walking) walker.getWorldPosition(goal); else goal.set(0, 0, 0);
    look.lerp(goal, ease);
    camera.zoom += ((walking ? 1.8 : 1) - camera.zoom) * ease;
    camera.updateProjectionMatrix();
    camera.position.copy(look).add(eye);
    camera.lookAt(look);
    pins.forEach((p, i) => {
      v.set(spots[i][0], 2.9, spots[i][1]).applyMatrix4(island.matrixWorld).project(camera);
      p.hidden = Math.abs(v.x) > .95 || Math.abs(v.y) > .95;
      p.style.transform = `translate(${(v.x + 1) / 2 * w}px, ${(1 - v.y) / 2 * h}px)`;
    });
    renderer.render(scene, camera);
  }
  requestAnimationFrame(frame);
  window.MODEL = { select, walk: setWalking };
})();
