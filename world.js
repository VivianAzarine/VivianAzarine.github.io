// The 3D journey. One white world, two miniature scenes, one camera moved by scroll.
{
  const T = window.THREE, canvas = $('scene');
  let gl = null;
  try { gl = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' }); } catch { /* the page still reads without 3D */ }

  const scene = T && new T.Scene();
  const GAP = 90;                                   // distance between scenes
  const rand = ((s) => () => ((s = (s * 16807) % 2147483647) / 2147483647))(41);

  if (gl) {
    gl.setPixelRatio(Math.min(devicePixelRatio, 1.75));
    gl.shadowMap.enabled = true; gl.shadowMap.type = T.PCFSoftShadowMap;
    build();
  } else {
    canvas.hidden = true;
    const flat = () => { paint(progress()); stretch(performance.now() / 1000); requestAnimationFrame(flat); };
    flat();
  }

  function build() {
    const cam = new T.PerspectiveCamera(32, 1, 0.5, 260);
    const sky = new T.HemisphereLight('#ffffff', '#b9bfb8', 1.9);
    const sun = new T.DirectionalLight('#fff6ea', 1.9);
    sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03; sun.shadow.radius = 5;
    Object.assign(sun.shadow.camera, { left: -19, right: 19, top: 19, bottom: -19, near: 1, far: 90 });
    scene.add(sky, sun, sun.target);

    const clay = (c = '#ffffff', o = {}) => new T.MeshStandardMaterial({ color: c, roughness: 0.85, metalness: 0, ...o });
    const mesh = (g, m, x = 0, y = 0, z = 0) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; return o; };
    const box = (w, h, d) => new T.BoxGeometry(w, h, d);
    const group = (n) => { const g = new T.Group(); g.position.x = n * GAP; scene.add(g); return g; };
    const M = new T.Matrix4(), Q = new T.Quaternion(), V = new T.Vector3(), S = new T.Vector3(), E = new T.Euler(), C = new T.Color();

    /* ===== Scene A: Riau as an architect's model ===== */
    const A = group(0);
    const sea = mesh(box(27.4, 0.5, 23.8), clay('#2c5560'), 0, -0.95, 0); sea.castShadow = false; A.add(sea);
    const landMat = clay('#ffffff'), farMat = clay('#d5d9d2');
    for (const { id, p } of RIAU.land) {
      const s = new T.Shape();
      for (let i = 0; i < p.length; i += 2) i ? s.lineTo(p[i], p[i + 1]) : s.moveTo(p[0], p[1]);
      const g = new T.ExtrudeGeometry(s, { depth: 0.7, bevelEnabled: false }); g.rotateX(-Math.PI / 2);
      A.add(mesh(g, id === 'I' ? landMat : farMat, 0, -0.7, 0));
    }
    const treeG = new T.ConeGeometry(0.15, 0.5, 5); treeG.translate(0, 0.25, 0);
    const trees = new T.InstancedMesh(treeG, clay('#8ea59a'), RIAU.trees.length); trees.castShadow = true;
    RIAU.trees.forEach(([x, y], i) => trees.setMatrixAt(i, M.compose(V.set(x, 0, -y), Q.identity(), S.setScalar(0.6 + rand() * 0.9))));
    A.add(trees);
    const colG = box(RIAU.cell * 0.72, 1, RIAU.cell * 0.72); colG.translate(0, 0.5, 0);
    const cols = new T.InstancedMesh(colG, clay('#ffffff', { roughness: 0.6 }), RIAU.cells.length); cols.castShadow = cols.receiveShadow = true;
    const cells = RIAU.cells.map(([x, y, n, hi], i) => {
      const heat = hi / n;
      cols.setColorAt(i, C.set('#dfe2dc').lerp(new T.Color('#a8442a'), clamp(heat * 1.7)));
      return { x, z: -y, h: 0.12 + Math.sqrt(n) * 0.42, up: 0, born: 0.2 + Math.hypot(x, y) * 0.07 + rand() * 0.3 };
    });
    cols.frustumCulled = false; A.add(cols);
    const pinMat = clay('#172124'), hotMat = clay('#b84a2c', { emissive: '#b84a2c', emissiveIntensity: 0.35 });
    const pins = PINS.map((q) => {
      const g = new T.Group(); g.position.set(q.x, 0, -q.y);
      const pole = mesh(new T.CylinderGeometry(0.035, 0.035, 2.2, 6), pinMat, 0, 1.1, 0), head = mesh(new T.SphereGeometry(0.2, 20, 14), pinMat, 0, 2.3, 0);
      g.add(pole, head); g.userData = { head, s: 1 }; A.add(g); return g;
    });
    const ring = new T.Mesh(new T.RingGeometry(0.42, 0.52, 48), new T.MeshBasicMaterial({ color: '#a8442a', transparent: true, depthWrite: false })); ring.rotation.x = -Math.PI / 2; ring.position.y = 0.05; A.add(ring);

    /* ===== Scene B: a sieve for 232 regions ===== */
    const B = group(1);
    const sieve = new T.Group(); B.add(sieve);
    const wire = clay('#ffffff'), N = 232, COLS = 20, STEP = 1.2, KEEP = [63, 130, 177];
    for (let i = 0; i <= COLS; i++) sieve.add(mesh(box(0.07, 0.07, 14.6), wire, (i - COLS / 2) * STEP, -0.04, 0));
    for (let i = 0; i <= 12; i++) sieve.add(mesh(box(24.2, 0.07, 0.07), wire, 0, -0.04, (i - 6) * STEP));
    for (const [w, d, x, z] of [[25.4, 0.6, 0, 7.6], [25.4, 0.6, 0, -7.6], [0.6, 15.8, 12.4, 0], [0.6, 15.8, -12.4, 0]]) sieve.add(mesh(box(w, 1.3, d), wire, x, -0.1, z));
    const cubes = new T.InstancedMesh(box(0.86, 0.86, 0.86), clay('#ffffff', { roughness: 0.6 }), N); cubes.castShadow = cubes.receiveShadow = true; cubes.frustumCulled = false; B.add(cubes);
    const regions = Array.from({ length: N }, (_, i) => ({ x: ((i % COLS) - (COLS - 1) / 2) * STEP, z: (Math.floor(i / COLS) - 5.5) * STEP, keep: KEEP.indexOf(i), at: rand() * 0.86, ax: rand() * 6 - 3, az: rand() * 6 - 3, up: 0 }));
    const green = new T.Color('#c4673f'), mint = new T.Color('#ffffff');

    /* ===== Camera stops ===== */
    // t: look-at, r: distance, up: elevation, a: angle, sx/sy: where the subject sits on screen
    const VIEW = [
      { t: [0, 0, 0], r: 66, up: 0.6, a: -0.42, sx: 0.15, sy: 0.12 },
      { t: [0, 0.6, 0], r: 24, up: 0.6, a: 0.35, sx: 0.13, sy: 0.12 },
      { t: [GAP, -0.5, 0], r: 52, up: 0.56, a: -0.42, sx: 0.15, sy: 0.12 }
    ];
    const tint = ['#b9bfb8', '#b9bfb8', '#3f666d'].map((c) => new T.Color(c));
    const look = new T.Vector3(), aim = new T.Vector3(PINS[0].x, 0.6, -PINS[0].y), ray = new T.Raycaster(), hit = new T.Vector3(), floor = new T.Plane(new T.Vector3(0, 1, 0), 0), ndc = new T.Vector2();
    let slim = [0, 0, 0];   // extra side shift on narrow laptops, where words and scene sit closer
    let W = 0, Hh = 0, small = false, ps = progress(), spin = 0, spinV = 0, born = 0, last = performance.now(), press = null, hover = null;

    const fit = () => { W = innerWidth; Hh = innerHeight; small = W <= 900; slim = W < 1280 ? [0.05, -0.08, 0.08] : [0, 0, 0.02]; gl.setSize(W, Hh, false); cam.aspect = W / Hh; };
    addEventListener('resize', fit); fit();

    const onScreen = (v) => { v.project(cam); return [(v.x * 0.5 + 0.5) * W, (-v.y * 0.5 + 0.5) * Hh, v.z]; };
    const nearPin = (x, y, reach) => {
      let best = null, bd = reach;
      pins.forEach((g, i) => { const [a, b] = onScreen(V.setFromMatrixPosition(g.userData.head.matrixWorld)); const d = Math.hypot(a - x, b - y); if (d < bd) { bd = d; best = i; } });
      return best;
    };
    /* ===== Pointer: drag turns the scene, click picks things ===== */
    canvas.addEventListener('pointerdown', (e) => { press = { x: e.clientX, y: e.clientY, moved: 0 }; canvas.classList.add('hold'); if (e.pointerType !== 'touch') canvas.setPointerCapture(e.pointerId); });
    canvas.addEventListener('pointermove', (e) => { if (!press) return; const dx = e.clientX - press.x; press.moved += Math.abs(dx) + Math.abs(e.clientY - press.y); press.x = e.clientX; press.y = e.clientY; spinV = -dx * 0.0065; spin += spinV; });
    const up = (e) => {
      if (press && press.moved < 8) {
        ndc.set((e.clientX / W) * 2 - 1, -(e.clientY / Hh) * 2 + 1);
        const here = Math.floor(ps + 0.25);
        if (here <= 1) { const i = nearPin(e.clientX, e.clientY, 30); if (i !== null) { showPin(i); if (here === 0) goTo(1); } }
        else if (here === 2) app.shake = 1;
      }
      press = null; canvas.classList.remove('hold');
    };
    canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', () => { press = null; canvas.classList.remove('hold'); });

    /* ===== Every frame ===== */
    const frame = (now) => {
      requestAnimationFrame(frame);
      const dt = Math.min(0.05, (now - last) / 1000), time = now / 1000, still = calm.matches; last = now;
      const p = progress(); ps = still ? p : lerp(ps, p, 1 - Math.exp(-dt * 7)); if (Math.abs(ps - p) < 0.0004) ps = p;
      app.p = ps; paint(ps); stretch(time);
      const block = [...OUTS.map(([el]) => el), STOPS[LAST]].map((el) => el.getBoundingClientRect()).find((r) => r.top < Hh && r.bottom > 0), full = !!block && block.top <= 0 && block.bottom >= Hh;
      canvas.style.visibility = ps >= 3.98 || full ? 'hidden' : ''; if (!full && !born) born = now;   // the map grows once the introduction scrolls away
      if (ps >= 3.98 || full) { $('tip').style.opacity = 0; for (const k of ['t0', 't1', 't2']) $(k).style.opacity = 0; return; }   // the real output fills the screen

      const { i, j, t } = leg(ps), a = VIEW[i], b = VIEW[j], far = i >= 1 && j !== i;
      if (!press) { spin += spinV; spinV *= Math.exp(-dt * 3.5); if (!still) spin = lerp(spin, 0, 1 - Math.exp(-dt * 0.35)); }

      /* camera */
      const pick = PINS[app.pin]; aim.lerp(V.set(pick.x, 1, -pick.y), still ? 1 : 1 - Math.exp(-dt * 5));
      const ta = i === 1 ? aim : V.set(...a.t); look.copy(ta); const tb = j === 1 ? aim.clone() : new T.Vector3(...b.t); if (j !== i) look.lerp(tb, t);
      const zoom = small ? (W < 560 ? 1.62 : 1.25) : W < 1280 ? 1.24 : W / Hh < 1.5 ? 1.14 : 1;
      const r = (lerp(a.r, b.r, t) + (far ? Math.sin(Math.PI * t) * 34 : 0)) * zoom, el = lerp(a.up, b.up, t) + (far ? Math.sin(Math.PI * t) * 0.16 : 0);
      const calmCard = i === 1 ? 1 - t : j === 1 ? t : 0;   // hold still while the hotspot card is there to click
      const sway = still ? 0 : (Math.sin(time * 0.25) * 0.05 + (app.mouse.seen ? (app.mouse.x / W - 0.5) * 0.12 : 0)) * (1 - calmCard);
      const ang = lerp(a.a, b.a, t) + spin + sway;
      cam.position.set(look.x + Math.sin(ang) * Math.cos(el) * r, look.y + Math.sin(el) * r, look.z + Math.cos(ang) * Math.cos(el) * r); cam.lookAt(look);
      const sx = small ? 0 : lerp(a.sx + slim[i], b.sx + slim[j], t), sy = small ? (W < 560 ? -0.1 : -0.08) : lerp(a.sy, b.sy, t);
      cam.setViewOffset(W, Hh, -sx * W, -sy * Hh, W, Hh); cam.updateMatrixWorld();

      /* light follows the scene */
      sky.groundColor.copy(tint[i]).lerp(tint[j], t);
      const cx = Math.round(look.x / GAP) * GAP; sun.target.position.set(cx, 0, 0); sun.position.set(cx - 16, 32, 18);
      A.visible = Math.abs(look.x) < GAP * 0.62; B.visible = Math.abs(look.x - GAP) < GAP * 0.62;

      /* pointer on the ground of the current scene */
      ndc.set((app.mouse.x / W) * 2 - 1, -(app.mouse.y / Hh) * 2 + 1); ray.setFromCamera(ndc, cam);
      const touchG = app.mouse.seen && ray.ray.intersectPlane(floor, hit) ? hit : null, ease = still ? 1 : 1 - Math.exp(-dt * 9);
      hover = null;

      if (A.visible) {
        const age = still ? 99 : (now - born) / 1000;
        cells.forEach((c, k) => {
          const grow = clamp((age - c.born) / 0.9), pop = grow === 1 ? 1 : 1 + 2.2 * Math.pow(grow - 1, 3) + 1.2 * Math.pow(grow - 1, 2);
          const d = touchG ? (touchG.x - c.x) ** 2 + (touchG.z - c.z) ** 2 : 999; c.up = lerp(c.up, still ? 0 : Math.exp(-d / 5) * 0.9, ease);
          cols.setMatrixAt(k, M.compose(V.set(c.x, 0, c.z), Q.identity(), S.set(1, Math.max(0.001, (c.h + c.up) * pop), 1)));
        }); cols.instanceMatrix.needsUpdate = true;
        const near = ps < 1.75 && app.mouse.seen && !block ? nearPin(app.mouse.x, app.mouse.y, 26) : null;
        pins.forEach((g, k) => { const u = g.userData, on = k === app.pin && ps > 0.45; u.head.material = on ? hotMat : pinMat; u.s = lerp(u.s, on ? 1.7 : k === near ? 1.5 : 1, ease); const drop = clamp((age - 1.5 - k * 0.05) / 0.5); g.scale.setScalar(Math.max(0.001, drop * u.s)); g.position.y = (1 - drop) * 6; });
        if (near !== null) hover = `${PINS[near].place}, ${PINS[near].p}%`;
        const w = still ? 0.4 : (time * 0.7) % 1; ring.visible = ps > 0.45; ring.position.set(pick.x, 0.06, -pick.y); ring.scale.setScalar(1 + w * 2.4); ring.material.opacity = 1 - w;
      }

      const q = clamp((ps - 2 - 0.05) / 0.36);
      app.shake = still ? 0 : app.shake * Math.exp(-dt * 2.4);
      if (B.visible) {
        const sh = app.shake > 0.01 ? app.shake : 0; sieve.position.set(Math.sin(time * 46) * sh * 0.5, 0, Math.cos(time * 39) * sh * 0.4);
        regions.forEach((c, k) => {
          const own = c.keep >= 0, g = own ? 0 : clamp((q - c.at) / 0.14);
          const d = touchG ? (touchG.x - GAP - c.x) ** 2 + (touchG.z - c.z) ** 2 : 999; c.up = lerp(c.up, still || g > 0 ? 0 : Math.exp(-d / 3) * 0.7, ease);
          let y = 0.46 + c.up + (sh ? Math.abs(Math.sin(time * 21 + k)) * sh * 1.4 : 0);
          if (g > 0) y += g < 0.25 ? Math.sin((g / 0.25) * Math.PI / 2) * 0.9 : 0.9 - ((g - 0.25) / 0.75) ** 2 * 17;
          if (own) y += smooth(0.88, 1, q) * (1.5 + (still ? 0 : Math.sin(time * 2 + k) * 0.18));
          Q.setFromEuler(E.set(g * c.ax, own && !still ? time * 0.6 * smooth(0.88, 1, q) : 0, g * c.az));
          cubes.setMatrixAt(k, M.compose(V.set(c.x + sieve.position.x, y, c.z + sieve.position.z), Q, S.setScalar(Math.max(0.001, (1 - smooth(0.7, 1, g)) * (g > 0 ? 0.92 : 1) * (own ? 1 + smooth(0.88, 1, q) * 0.7 : 1)))));
          cubes.setColorAt(k, own ? C.copy(mint).lerp(green, smooth(0.8, 0.95, q)) : mint);
        }); cubes.instanceMatrix.needsUpdate = true; cubes.instanceColor.needsUpdate = true;
      }
      $('w2').textContent = q >= 1 ? 3 : 3 + regions.filter((c) => c.keep < 0 && (q - c.at) / 0.14 < 0.3).length;
      KEEP.forEach((k, n) => {
        const el2 = $(`t${n}`), s = B.visible ? smooth(0.93, 1, q) * (1 - smooth(0.1, 0.4, i === 2 ? t : 1)) * (block && block.top < Hh * 0.8 ? 0 : 1) : 0; el2.style.opacity = s; if (!s) return;
        const [x, y] = onScreen(V.set(GAP + regions[k].x, 3.9, regions[k].z)); el2.style.transform = `translate(${clamp(x, 70, W - 90)}px,${y}px) translate(-50%,-100%) scale(${0.7 + s * 0.3})`;
      });

      gl.render(scene, cam);

      /* callout from the chosen hotspot to its card, as in an annotated model */
      const show = !small && i === 1 ? 1 - smooth(0, 0.25, t) : !small && j === 1 && i === 0 ? smooth(0.85, 1, t) : 0, line = $('l0'), card = $('card');
      const away = i === 1 && $('karhutla').querySelector('.view').getBoundingClientRect().top < -Hh * 0.3;
      if (small) { card.style.opacity = ''; line.style.opacity = 0; }
      else {
        const [x, y] = onScreen(V.set(pick.x, 2.6, -pick.y).setY(2.3 * pins[app.pin].scale.x)), cw = card.offsetWidth, ch = card.offsetHeight, host = card.offsetParent.getBoundingClientRect();
        const px = W - cw - 84, py = Math.min(Hh * 0.37, Hh - ch - 32);   // the card stays put so its buttons do too; only the line moves
        card.style.transform = `translate(${px - host.left}px,${py - host.top}px)`; const on = away ? 0 : show; card.style.opacity = on; card.style.visibility = on ? '' : 'hidden'; line.style.opacity = on;
        line.setAttribute('d', `M${x} ${y}L${Math.min(px - 20, x + 50)} ${py + 34}H${px}`);
      }

      /* small label at the pointer */
      const tip = $('tip'); canvas.classList.toggle('hit', !!hover); tip.style.opacity = hover ? 1 : 0; if (hover) { tip.textContent = hover; tip.style.transform = `translate(${Math.min(W - 180, app.mouse.x + 18)}px,${app.mouse.y + 18}px)`; }
    };
    requestAnimationFrame(frame);
  }
}
