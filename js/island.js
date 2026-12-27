// The 3D island: built entirely from code, no model files.
(() => {
  const { $, icon, beep, calm } = window.UI;
  const S = window.SITE;
  const canvas = $("#island"), hero = $(".hero"), panel = $("#panel"), pinsEl = $("#pins");
  const spots = [[-5.2, -3.6], [0.2, -5.6], [5.4, -3.2], [-5.4, 3.4], [0.4, 5.4], [5.2, 3.6]];
  let active = -1, target = null, goDrop = null, walking = false;

  const pins = S.hobbies.slice(0, 6).map((h, i) => {
    const b = document.createElement("button");
    b.className = "pin";
    b.style.setProperty("--c", h.color);
    b.textContent = h.place;
    b.onclick = () => open(i);
    pinsEl.append(b);
    return b;
  });

  function open(i) {
    const h = S.hobbies[i];
    active = i;
    pins.forEach((p, j) => p.classList.toggle("on", i === j));
    panel.style.setProperty("--c", h.color);
    $(".badge", panel).innerHTML = icon(h.icon);
    $("h2", panel).textContent = h.place;
    $("h3", panel).textContent = h.hobby;
    $("p", panel).textContent = h.blurb;
    panel.hidden = false;
    window.dispatchEvent(new CustomEvent("xp", { detail: `visit:${i}` }));
    $(".hint").hidden = true;
    // turn the island so the chosen spot faces the camera
    if (!walking) target = Math.atan2(-spots[i][0], spots[i][1]);
    beep(220, .25, "sawtooth", 3);
  }
  function close() { panel.hidden = true; active = -1; pins.forEach(p => p.classList.remove("on")); }
  $(".close", panel).onclick = close;
  addEventListener("keydown", e => e.key === "Escape" && close());
  $("#drop").onclick = () => {
    let i; do { i = Math.floor(Math.random() * pins.length); } while (i === active);
    close();
    if (goDrop) goDrop(i); else open(i);
  };

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  } catch (e) {
    hero.classList.add("no-webgl");
    $(".hint").textContent = "Tap a place to visit it.";
    $("#walk").hidden = true;
    window.ISLAND = { unlock() {}, explore() {}, visit: open };
    return;
  }
  const cosmetics = {};
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(36, 1, .1, 200);
  scene.add(new THREE.HemisphereLight(0xdff5ff, 0x4a7a3a, .75));
  const sun = new THREE.DirectionalLight(0xfff0d0, .85);
  sun.position.set(9, 16, 8);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -13, right: 13, top: 13, bottom: -13 });
  scene.add(sun);

  const island = new THREE.Group();
  scene.add(island);
  const mats = {};
  const mat = c => mats[c] || (mats[c] = new THREE.MeshLambertMaterial({ color: c, flatShading: true }));
  function add(geo, color, x, y, z, parent = island) {
    const m = new THREE.Mesh(geo, mat(color));
    m.position.set(x, y, z);
    m.castShadow = m.receiveShadow = true;
    parent.add(m);
    return m;
  }
  const box = (w, h, d, c, x, y, z, p) => add(new THREE.BoxGeometry(w, h, d), c, x, y, z, p);
  const cyl = (a, b, h, n, c, x, y, z, p) => add(new THREE.CylinderGeometry(a, b, h, n), c, x, y, z, p);
  const cone = (r, h, n, c, x, y, z, p) => add(new THREE.ConeGeometry(r, h, n), c, x, y, z, p);
  const ball = (r, c, x, y, z, p) => add(new THREE.IcosahedronGeometry(r, 0), c, x, y, z, p);

  // ground, beach and dirt roads to every named place
  cyl(9.2, 7.2, 1.6, 11, 0x9a6a3f, 0, -1.2, 0);
  cyl(9.6, 9.3, .4, 11, 0xf2d98b, 0, -.4, 0);
  cyl(8.9, 9.1, .5, 11, 0x63c24c, 0, -.1, 0);
  cyl(1.1, 1.1, .06, 9, 0xdcb267, 0, .17, 0);
  spots.forEach(([x, z]) => {
    box(.65, .06, Math.hypot(x, z), 0xdcb267, x / 2, .16, z / 2).rotation.y = Math.atan2(x, z);
  });

  function tree(x, z, s = 1, c = 0x2e8b3d, p) {
    cyl(.12 * s, .17 * s, .6 * s, 5, 0x6e4322, x, .4 * s, z, p);
    cone(.65 * s, .95 * s, 7, c, x, 1.05 * s, z, p);
    cone(.48 * s, .8 * s, 7, c, x, 1.55 * s, z, p);
  }
  function tower(x, z, roof) {
    cyl(.75, .95, 2, 8, 0xd8d2c4, x, 1.1, z);
    cyl(1.05, .85, .4, 8, 0xbdb6a8, x, 2.25, z);
    cone(.95, 1.2, 8, roof, x, 3.05, z);
    box(.06, .7, .06, 0x14213d, x, 3.9, z);
    box(.55, .32, .05, 0xffc31f, x + .3, 4.05, z);
    box(.45, .7, .1, 0x6e4322, x, .55, z + .9);
  }

  const bobbers = [];
  const builders = [
    (x, z) => { // Sweat Springs: giant arcade cabinet and a pool
      cyl(1.5, 1.5, .1, 9, 0x57d6ff, x + .2, .2, z + .3);
      box(1.3, 2.1, 1, 0x8b4fe0, x, 1.2, z - .3);
      box(1, .75, .1, 0x14213d, x, 1.65, z + .22);
      box(.7, .45, .05, 0x6cffb0, x, 1.65, z + .29);
      box(1.3, .2, .5, 0xffc31f, x, 1, z + .35);
      [-.3, .1, .4].forEach(dx => ball(.11, 0xff5a5a, x + dx, 1.16, z + .42));
    },
    (x, z) => { // Bounce Courts
      box(3, .12, 2.2, 0xe8804a, x, .2, z);
      box(.07, .14, 2.2, 0xffffff, x, .22, z);
      [-1.35, 1.35].forEach(dx => { box(.1, 1.6, .1, 0x555f73, x + dx, 1, z); box(.08, .6, .8, 0xffffff, x + dx, 1.8, z); });
      bobbers.push({ m: ball(.3, 0xff8c1a, x + .5, .8, z + .2), y: .55, amp: 1.1, speed: 3.2, hop: true });
    },
    (x, z) => { // Echo Grove
      [[-1, -.6, 1.2], [1.1, -.4, 1], [-.5, 1, .8], [1, 1, 1.1], [0, -1.3, .9]].forEach(([dx, dz, s]) => tree(x + dx, z + dz, s, 0x0f9d8a));
      cyl(.7, .8, .3, 8, 0x8c5a2b, x, .3, z);
      [-.3, .3].forEach((dx, i) => bobbers.push({ m: ball(.16, 0xffe066, x + dx, 1.6, z), y: 1.6, amp: .35, speed: 2 + i }));
    },
    (x, z) => { // Snapshot Peak
      cone(1.9, 3.2, 6, 0x8d97a8, x, 1.6, z);
      cone(.72, 1.2, 6, 0xffffff, x, 2.65, z);
      cone(1.1, 1.8, 5, 0x7b8598, x + 1.2, .9, z + .5);
      tree(x - 1.5, z + .8, .7);
    },
    (x, z) => { // Tinker Tower
      tower(x, z, 0x2a6fdb);
      [[1.3, .5], [1.6, -.3]].forEach(([dx, dz]) => box(.55, .55, .55, 0xd98c00, x + dx, .42, z + dz));
      const gear = add(new THREE.TorusGeometry(.5, .17, 4, 8), 0xffc31f, x - 1.4, 1.1, z + .2);
      bobbers.push({ m: gear, spin: 1.2 });
    },
    (x, z) => { // Mystery Mesa
      cyl(1.3, 1.8, 1.3, 7, 0xc46a3a, x, .75, z);
      cyl(1.35, 1.35, .2, 7, 0xe39a55, x, 1.45, z);
      bobbers.push({ m: ball(.55, 0xff4fa3, x, 2.7, z), y: 2.7, amp: .25, speed: 1.6, spin: 1 });
    }
  ];
  builders.forEach((f, i) => f(...spots[i]));
  // player-built wooden walls and ramps, plus golden chests
  [[-7, -.6, .3], [7, 1, -2.6], [2.6, .2, 1.2]].forEach(([x, z, turn]) => {
    const g = new THREE.Group();
    g.position.set(x, 0, z); g.rotation.y = turn; island.add(g);
    box(1.5, 1.5, .14, 0xb5793f, 0, .9, -.75, g);
    box(.14, 1.5, 1.5, 0xc98b4d, -.75, .9, 0, g);
    box(1.4, .12, 2.1, 0xd9a066, 0, .9, 0, g).rotation.x = .78;
  });
  [[-2.2, -1.4], [1.6, 2.4], [-1.2, 2.2]].forEach(([x, z]) => {
    box(.65, .4, .45, 0xf7b51f, x, .42, z);
    box(.7, .14, .5, 0x7a4a1e, x, .68, z);
  });

  // scattered trees and rocks (seeded, so the island looks the same every visit)
  let seed = 7;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0, placed = 0; i < 400 && placed < 38; i++) {
    const a = rand() * 6.283, r = 2 + rand() * 6, x = Math.cos(a) * r, z = Math.sin(a) * r;
    if (r < 2.4 || spots.some(([sx, sz]) => Math.hypot(x - sx, z - sz) < 2.3) || spots.some(([sx, sz]) => Math.abs(x * sz - z * sx) / Math.hypot(sx, sz) < .65 && x * sx + z * sz > 0)) continue;
    placed++;
    if (rand() < .72) tree(x, z, .45 + rand() * .4, rand() < .5 ? 0x2e8b3d : 0x3da04a);
    else ball(.2 + rand() * .25, 0x9aa3b2, x, .25, z);
  }

  // sea, clouds, storm wall
  const sea = add(new THREE.CircleGeometry(60, 40), 0x1ca7d0, 0, -1.3, 0, scene);
  sea.rotation.x = -Math.PI / 2; sea.castShadow = false;
  const foam = add(new THREE.RingGeometry(9.7, 10.3, 11), 0xd8fbff, 0, -1.25, 0);
  foam.rotation.x = -Math.PI / 2; foam.rotation.z = Math.PI / 2;
  const clouds = [[-13, 4, -8], [12, 6, -11], [15, 3, 5], [-15, 5, 7]].map(([x, y, z]) => {
    const g = new THREE.Group();
    [[0, 0, 0, 1.3], [1.2, -.2, .2, .9], [-1.2, -.2, 0, 1]].forEach(([dx, dy, dz, r]) => ball(r, 0xffffff, dx, dy, dz, g).castShadow = false);
    g.position.set(x, y, z); scene.add(g); return g;
  });
  const storm = new THREE.Mesh(new THREE.CylinderGeometry(14, 14, 5, 48, 1, true),
    new THREE.MeshBasicMaterial({ color: 0x9a4dff, transparent: true, opacity: .16, side: THREE.BackSide, depthWrite: false }));
  storm.position.y = .8; scene.add(storm);

  // the battle bus: a blue bus hanging from a balloon
  const bus = new THREE.Group();
  box(2.2, .95, 1, 0x1b8cff, 0, -.9, 0, bus);
  box(2.24, .32, 1.04, 0xbdf0ff, 0, -.72, 0, bus);
  box(2.3, .12, 1.08, 0xf7e52b, 0, -.38, 0, bus);
  [[-.7, .52], [.7, .52], [-.7, -.52], [.7, -.52]].forEach(([x, z]) => cyl(.24, .24, .16, 10, 0x14213d, x, -1.4, z, bus).rotation.x = Math.PI / 2);
  ball(1.05, 0xf7e52b, 0, 1.35, 0, bus).scale.set(1.15, 1, 1.15);
  [-.7, .7].forEach(x => box(.05, 1, .05, 0x14213d, x, .15, 0, bus));
  scene.add(bus);

  // the skydiver used by "Drop somewhere random"
  const diver = new THREE.Group();
  box(.35, .55, .25, 0xff5a3c, 0, 0, 0, diver);
  ball(.22, 0xffd2a6, 0, .45, 0, diver);
  const chute = add(new THREE.SphereGeometry(.9, 10, 5, 0, Math.PI * 2, 0, Math.PI / 2), 0x8b4fe0, 0, 1.3, 0, diver);
  diver.visible = false; island.add(diver);
  let fall = null;
  goDrop = i => {
    target = Math.atan2(-spots[i][0], spots[i][1]);
    if (calm) return open(i);
    fall = { i, t: 0 };
    diver.visible = true;
    beep(900, 1, "sine", .25);
  };

  // the player you control in "explore on foot" mode
  const hero3d = new THREE.Group();
  const skin = new THREE.MeshLambertMaterial({ color: 0x1b8cff, flatShading: true });
  const torso = box(.42, .5, .3, 0x1b8cff, 0, .7, 0, hero3d);
  torso.material = skin;
  ball(.25, 0xffd2a6, 0, 1.18, 0, hero3d);
  box(.5, .14, .5, 0xf7e52b, 0, 1.36, 0, hero3d);
  box(.3, .34, .16, 0x14213d, 0, .74, -.22, hero3d);
  const legs = [-.12, .12].map(x => box(.16, .42, .18, 0x14213d, x, .24, 0, hero3d));
  hero3d.visible = false;
  island.add(hero3d);

  const held = new Set(), keys = { w: "u", arrowup: "u", s: "d", arrowdown: "d", a: "l", arrowleft: "l", d: "r", arrowright: "r" };
  const walkBtn = $("#walk"), leave = $("#leave");
  let steer = null, near = -1;
  function explore(on) {
    walking = on;
    close();
    held.clear(); steer = null; near = -1; fall = null; diver.visible = false;
    hero3d.visible = on;
    hero3d.position.set(0, .15, 0);
    leave.hidden = !on;
    hero.classList.toggle("walking", on);
    $(".hint").hidden = false;
    $(".hint").textContent = on ? "Move with WASD, arrows, or hold and drag. Walk up to a flag." : "Drag to spin the island. Tap a flag to visit.";
    canvas.style.touchAction = on ? "none" : "";
    target = on ? 0 : null;
    resize();
    if (on) window.dispatchEvent(new CustomEvent("xp", { detail: "explore" }));
  }
  walkBtn.onclick = () => explore(true);
  leave.onclick = () => explore(false);
  addEventListener("keydown", e => {
    if (!walking || !visible || e.metaKey || e.ctrlKey || $("#console").open) return;
    if (e.key === "Escape") return explore(false);
    const k = keys[e.key.toLowerCase()];
    if (k) { held.add(k); e.preventDefault(); }
  });
  addEventListener("keyup", e => held.delete(keys[e.key.toLowerCase()]));
  addEventListener("blur", () => held.clear());

  function walk(dt) {
    let dx = held.has("r") - held.has("l"), dz = held.has("d") - held.has("u");
    if (steer) { dx = steer.x; dz = steer.y; }
    const len = Math.hypot(dx, dz), p = hero3d.position;
    if (len) {
      let x = p.x + dx / len * 4.2 * dt, z = p.z + dz / len * 4.2 * dt;
      // stay on the island and out of the landmarks
      const r = Math.hypot(x, z);
      if (r > 8.3) { x *= 8.3 / r; z *= 8.3 / r; }
      spots.forEach(([sx, sz]) => {
        const d = Math.hypot(x - sx, z - sz);
        if (d < 1.5) { x = sx + (x - sx) / d * 1.5; z = sz + (z - sz) / d * 1.5; }
      });
      p.x = x; p.z = z;
      hero3d.rotation.y = Math.atan2(dx, dz);
    }
    legs.forEach((leg, i) => leg.rotation.x = len ? Math.sin(time * 12 + i * Math.PI) * .7 : 0);
    const found = spots.findIndex(([sx, sz]) => Math.hypot(p.x - sx, p.z - sz) < 2.3);
    if (found !== near) { near = found; if (found >= 0) open(found); else close(); }
  }

  // drag to spin, or to steer while exploring
  let drag = null;
  const steerFrom = e => {
    const r = canvas.getBoundingClientRect();
    const x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2;
    steer = Math.hypot(x, y) > 25 ? { x, y } : null;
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

  cosmetics.outfit = () => skin.color.set(0x8b3fd1);
  cosmetics.glider = () => { chute.material = mat(0xff4fa3); };
  cosmetics.bus = () => bus.children[0].material = mat(0xffb000);
  cosmetics.gold = () => skin.color.set(0xffc400);
  cosmetics.sunset = () => { storm.material.color.set(0xff7a3d); sun.color.set(0xffb070); sea.material = mat(0x6a4bb0); };

  let w = 0, h = 0;
  function resize() {
    w = hero.clientWidth; h = hero.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    const narrow = w < 830;
    if (walking) { camera.clearViewOffset(); camera.updateProjectionMatrix(); return; }
    const dist = narrow ? Math.max(33, 28 / camera.aspect) : Math.max(33, 52 / camera.aspect);
    camera.position.set(0, dist * .66, dist * .76);
    camera.lookAt(0, 0, 0);
    // shift the picture so the headline has its own space
    camera.setViewOffset(w, h, narrow ? 0 : -w * .2, narrow ? -h * .2 : -h * .03, w, h);
    camera.updateProjectionMatrix();
  }
  new ResizeObserver(resize).observe(hero);
  resize();

  const v = new THREE.Vector3();
  let visible = true, last = performance.now(), time = 0;
  new IntersectionObserver(es => visible = es[0].isIntersecting).observe(hero);
  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(.05, (now - last) / 1000); last = now;
    if (!visible) return;
    if (!calm) time += dt;
    if (target !== null && !drag) {
      const d = Math.atan2(Math.sin(target - island.rotation.y), Math.cos(target - island.rotation.y));
      island.rotation.y += d * (calm ? 1 : Math.min(1, dt * 4));
    } else if (!drag && active < 0 && !calm && !walking) island.rotation.y += dt * .06;
    if (walking) {
      walk(dt);
      const p = hero3d.position, far = camera.aspect < 1 ? 19 : 14;
      v.set(p.x, far * .7, p.z + far * .75);
      camera.position.lerp(v, calm ? 1 : Math.min(1, dt * 4));
      camera.lookAt(camera.position.x, 0, camera.position.z - far * .75);
    }
    bobbers.forEach(b => {
      if (calm) return;
      if (b.amp) b.m.position.y = b.y + (b.hop ? Math.abs(Math.sin(time * b.speed)) : Math.sin(time * b.speed)) * b.amp;
      if (b.spin) b.m.rotation.y += dt * b.spin;
    });
    clouds.forEach((c, i) => c.position.x += calm ? 0 : Math.sin(time * .1 + i) * dt * .4);
    bus.position.set(Math.cos(time * .25) * 8, 5.5 + Math.sin(time) * .2, Math.sin(time * .25) * 8);
    bus.rotation.y = -time * .25 - Math.PI / 2;
    storm.material.opacity = .15 + Math.sin(time * 1.5) * .04;
    if (fall) {
      fall.t += dt / 1.6;
      const [x, z] = spots[fall.i], t = Math.min(1, fall.t);
      diver.position.set(x, 10 - 8 * t, z + .5);
      diver.rotation.z = Math.sin(time * 6) * .15;
      chute.scale.setScalar(Math.min(1, t * 3));
      if (t === 1) { diver.visible = false; open(fall.i); fall = null; }
    }
    island.updateMatrixWorld();
    pins.forEach((p, i) => {
      v.set(spots[i][0], i === 3 ? 4 : i === 4 ? 4.6 : 3.2, spots[i][1]).applyMatrix4(island.matrixWorld).project(camera);
      p.style.transform = `translate(${(v.x + 1) / 2 * w}px, ${(1 - v.y) / 2 * h - 14}px)`;
    });
    renderer.render(scene, camera);
  }
  window.ISLAND = { unlock: id => cosmetics[id]?.(), explore, visit: open };
  requestAnimationFrame(frame);
})();
