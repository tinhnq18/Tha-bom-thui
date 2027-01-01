// Bối cảnh bến xe buýt: nền, nhà, cây, nhà chờ, xe buýt, ánh sáng, khói.
import { T, add, group, ball, box, capsule, cylinder, texture, mergeStatic, mat, fixed, ease } from './helpers.js';
import { eyes } from './people.js';

const CREAM = '#f6f0e4';
// tên, trời, sương, đèn trời, độ sáng, nắng, độ nắng, hướng nắng, tia nắng, đèn đêm
const TIMES = {
  sang:  ['#bfd8ef', '#e3e6f2', '#fff3e6', 0.76, '#ffeedd', 0.80, [-7, 9, 9], 0.26, 0],
  trua:  ['#b5d3f2', '#dfe9f5', '#ffffff', 0.84, '#fffaf2', 0.86, [-1.5, 13, 6], 0.10, 0],
  chieu: ['#e6c3d3', '#ecd3d8', '#fbe3e6', 0.68, '#ffcfae', 0.92, [7, 7, 8], 0.34, 0.35],
  mua:   ['#a9b8cf', '#b9c4d6', '#eef1f8', 0.74, '#dfe6f5', 0.34, [-2, 12, 6], 0, 0.3],
  toi:   ['#4f5a8c', '#5d6696', '#a9b0e0', 0.50, '#c3cbf7', 0.36, [-4, 11, 8], 0.05, 1]
};

export function makeScene(host) {
  const renderer = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.outputEncoding = T.sRGBEncoding;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  host.prepend(renderer.domElement);
  const scene = new T.Scene(), camera = new T.PerspectiveCamera(40, 0.5, 0.1, 60);
  scene.background = new T.Color('#bfd8ef');
  scene.fog = new T.Fog('#dde5f2', 19, 40);

  /* ánh sáng */
  const sky = new T.HemisphereLight('#ffffff', '#f3dcd6', 0.76), sun = new T.DirectionalLight('#fff3e6', 0.8);
  sun.position.set(-7, 9, 9);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.radius = 5;
  sun.shadow.normalBias = 0.05;
  Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 8, bottom: -6, near: 1, far: 32 });
  const near = new T.PointLight('#ffe3cf', 0, 13, 1.2), lamp = new T.PointLight('#ffdcb0', 0, 11, 1.4);
  lamp.position.set(0, 3, 0.6);
  scene.add(sky, sun, near, lamp);

  /* đất, đường, nhà */
  const world = group(scene), far = group(scene);
  const flat = (w, d, look, z, y) => { add(far, new T.PlaneGeometry(w, d), look, 0, y, z, null, [-Math.PI / 2, 0, 0]).castShadow = false; };
  const tiles = texture(128, 128, c => { c.fillStyle = '#e3d8c4'; c.fillRect(0, 0, 128, 128); c.fillStyle = '#d8cab2'; c.fillRect(0, 0, 64, 64); c.fillRect(64, 64, 64, 64); });
  tiles.wrapS = tiles.wrapT = T.RepeatWrapping;
  tiles.repeat.set(12, 5);
  flat(30, 12, new T.MeshStandardMaterial({ map: tiles, roughness: 0.8 }), 4.4, 0);
  flat(40, 5, '#9da2bd', -4.2, -0.12);
  flat(40, 30, '#ddd0bf', -21, -0.14);
  add(far, box(30, 0.3, 0.35), '#b99a8a', 0, -0.02, -1.7);
  for (let i = -5; i < 6; i++) add(far, box(1.1, 0.04, 0.18, 0.02), CREAM, i * 2.1, -0.1, -4.4);
  const walls = ['#e8c0ca', '#eadcc8', '#adc6e4', '#c9bce2', '#d6bca9', '#bacee8'], tall = [5, 6.2, 5.4, 6.8, 5, 6.3, 4.8, 7, 5.6, 6.4, 5];
  [-11.5, -9.2, -7, -4.6, -2.3, 0, 2.3, 4.6, 7, 9.2, 11.5].forEach((x, i) => {
    const h = tall[i], g = group(far, x, 0, -9);
    add(g, box(2.15, h, 2, 0.14), walls[i % 6], 0, h / 2, 0);
    add(g, box(2.3, 0.3, 2.2, 0.12), CREAM, 0, h, 0);
    for (let y = 1.6; y < h - 0.8; y += 1.45) {
      for (const k of [-0.5, 0.5]) { add(g, box(0.62, 0.8, 0.12, 0.05), CREAM, k, y, 1); add(g, box(0.46, 0.62, 0.12, 0.04), '#93b0d3', k, y, 1.05); }
      add(g, box(1.8, 0.16, 0.4, 0.06), '#ab8d7d', 0, y - 0.52, 1.15);
    }
  });
  const tree = (p, x, z, k) => {
    const g = group(p, x, 0, z);
    g.scale.setScalar(k);
    add(g, cylinder(0.13, 0.2, 1.6), '#92694e', 0, 0.8, 0);
    ball(g, '#b7a0d5', 0.85, 0, 2.1, 0); ball(g, '#ccb9e5', 0.6, 0.5, 1.75, 0.3); ball(g, '#a68fc9', 0.6, -0.55, 1.8, 0.1);
  };
  tree(far, -3.7, -6.6, 1.2); tree(far, 3.9, -6.7, 1.35); tree(far, -7.6, -6.4, 1.4); tree(far, 7.8, -6.5, 1.2);
  tree(world, -5.6, -1.25, 1.5); tree(world, 5.75, -1.25, 1.6);
  [[-3.6, 9.2, -14, 1], [3.4, 10.6, -15, 1.2], [0.4, 12.2, -17, 0.8]].forEach(([x, y, z, k]) => [[0, 0, 1], [1, -0.1, 0.75], [-1, -0.15, 0.7], [0.4, 0.5, 0.7]].forEach(a => ball(far, CREAM, a[2] * k, x + a[0] * k, y + a[1] * k, z)));
  [-6.6, 6.6].forEach(x => add(world, cylinder(0.09, 0.11, 7), '#8a6a8f', x, 3.5, -2));
  [5.9, 6.2, 6.5].forEach(y => add(far, new T.TubeGeometry(new T.CatmullRomCurve3([-14, -6.6, 0, 6.6, 14].map((x, i) => new T.Vector3(x, i % 2 ? y : y - 0.45, -2))), 40, 0.022, 5), '#5a4568'));

  /* nhà chờ */
  const stop = group(world, 0, 0, -0.75);
  [-4.2, 0, 4.2].forEach(x => add(stop, cylinder(0.08, 0.08, 3.6), CREAM, x, 1.8, 0));
  add(stop, box(9.2, 0.3, 1.9, 0.14), '#b9add6', 0, 3.65, 0.25);
  add(stop, box(8.9, 0.16, 1.7, 0.07), CREAM, 0, 3.46, 0.25);
  add(stop, box(4.4, 0.2, 0.75, 0.09), '#b38f77', -1.9, 0.82, 0.35);
  [-3.7, -0.1].forEach(x => add(stop, box(0.18, 0.8, 0.55, 0.06), CREAM, x, 0.4, 0.35));
  const sign = group(scene, 0, 4.15, -0.05), signText = texture(500, 100, c => {
    c.fillStyle = '#7291c4'; c.fillRect(0, 0, 500, 100); c.fillStyle = CREAM; c.font = '800 74px "Baloo 2",sans-serif';
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('Bến xe buýt', 250, 55);
  });
  document.fonts?.load('800 40px "Baloo 2"', 'Bến xe buýt').then(signText.repaint);
  add(sign, box(2.7, 0.66, 0.16, 0.08), '#7291c4');
  add(sign, new T.PlaneGeometry(2.5, 0.5), new T.MeshStandardMaterial({ map: signText, roughness: 0.6 }), 0, 0, 0.09).castShadow = false;
  const stool = group(world, 4, 0, 0.9);
  add(stool, box(0.72, 0.13, 0.72, 0.05), '#a494d0', 0, 0.62, 0);
  for (const a of [-1, 1]) for (const b of [-1, 1]) add(stool, box(0.12, 0.62, 0.12, 0.04), '#a494d0', a * 0.27, 0.31, b * 0.27, null, [b * 0.1, 0, -a * 0.1]);

  /* lá nằm dưới đất: đứng yên nên không tốn máy */
  const shape = new T.Shape();
  shape.moveTo(0, -0.13); shape.quadraticCurveTo(0.12, 0, 0, 0.15); shape.quadraticCurveTo(-0.12, 0, 0, -0.13);
  const leaf = new T.ShapeGeometry(shape, 6), leafLooks = ['#b7a0d5', '#d8a3b8', '#c39f86', '#ccb9e5', '#a9bfe4'].map(c => new T.MeshStandardMaterial({ color: c, side: T.DoubleSide, roughness: 0.8 }));
  for (let i = 0; i < 70; i++) add(far, leaf, leafLooks[i % 5], -8 + fixed(i, 5) * 16, 0.03 + i * 0.0002, -1 + fixed(i, 6) * 6.5, null, [-Math.PI / 2 + fixed(i, 8) * 0.25, 0, fixed(i, 7) * 6.3]);
  far.traverse(m => { m.castShadow = false; });
  mergeStatic(far);
  mergeStatic(world);

  /* xe buýt */
  const bus = group(scene, 0, 0, -3.6);
  add(bus, box(6.4, 2.5, 2, 0.42), '#8bade0', 0, 1.7, 0);
  add(bus, box(6.45, 0.5, 2.05, 0.2), CREAM, 0, 0.95, 0);
  add(bus, box(6, 0.22, 1.7, 0.1), CREAM, 0, 3, 0);
  for (let i = 0; i < 4; i++) add(bus, box(1.1, 0.95, 0.1, 0.05), '#e8f1fb', -1.5 + i * 1.32, 2.15, 1);
  add(bus, box(0.12, 1.2, 1.6, 0.05), '#e8f1fb', -3.18, 2.05, 0);
  ball(bus, '#fff7b0', 0.2, -3.15, 1.05, 0.72, [0.6, 1, 1]);
  [-2, 2].forEach(x => { add(bus, cylinder(0.5, 0.5, 0.4), '#4c4a58', x, 0.42, 0.86, null, [Math.PI / 2, 0, 0]); add(bus, cylinder(0.24, 0.24, 0.44), CREAM, x, 0.42, 0.87, null, [Math.PI / 2, 0, 0]); });
  bus.traverse(m => { m.castShadow = false; });

  /* tia nắng và bụi sáng */
  const beam = texture(64, 256, c => {
    const a = c.createLinearGradient(0, 0, 64, 0); a.addColorStop(0, '#0000'); a.addColorStop(0.5, '#fff'); a.addColorStop(1, '#0000'); c.fillStyle = a; c.fillRect(0, 0, 64, 256);
    c.globalCompositeOperation = 'destination-in';
    const b = c.createLinearGradient(0, 0, 0, 256); b.addColorStop(0, '#fff'); b.addColorStop(1, '#fff0'); c.fillStyle = b; c.fillRect(0, 0, 64, 256);
  });
  const rays = [0, 1, 2, 3].map(i => {
    const m = new T.Mesh(new T.PlaneGeometry(1 + i % 3 * 0.6, 11), new T.MeshBasicMaterial({ map: beam, transparent: true, blending: T.AdditiveBlending, depthWrite: false, fog: false }));
    m.position.set(-4.4 + i * 2.8, 4.2, -0.2 + i % 2 * 1.8);
    scene.add(m);
    return m;
  });
  const dot = texture(32, 32, c => { const a = c.createRadialGradient(16, 16, 0, 16, 16, 16); a.addColorStop(0, '#fff'); a.addColorStop(1, '#fff0'); c.fillStyle = a; c.fillRect(0, 0, 32, 32); });
  const dustShape = new T.BufferGeometry();
  dustShape.setAttribute('position', new T.BufferAttribute(new Float32Array(180).map((_, i) => [-6 + fixed(i, 1) * 12, fixed(i, 2) * 6, -1 + fixed(i, 3) * 5][i % 3]), 3));
  const dust = new T.Points(dustShape, new T.PointsMaterial({ map: dot, size: 0.13, transparent: true, depthWrite: false, blending: T.AdditiveBlending }));
  scene.add(dust);

  /* khói: 14 cụm dùng đi dùng lại */
  const spots = [[-1.45, 0.75, 1.2], [1.5, 0.6, 1.1], [-0.8, 0.32, 2.6], [0.95, 1.05, 1], [0.2, 1.35, 0.6]];
  const clouds = Array.from({ length: 14 }, (_, i) => {
    const g = group(scene), look = new T.MeshStandardMaterial({ color: '#bca6df', roughness: 0.6 });
    [[0, 0, 0.4], [0.36, -0.05, 0.3], [-0.36, -0.03, 0.3], [0.14, 0.27, 0.28], [-0.17, 0.24, 0.25]].forEach(a => ball(g, look, a[2], a[0], a[1], 0).castShadow = false);
    eyes(g, { x: 0.13, y: 0.05, z: 0.36 });
    ball(g, '#5d4a80', 0.06, 0, -0.11, 0.37, [1.6, 0.6, 0.5]);
    g.visible = false;
    return { g, look, age: 9 };
  });
  let nextCloud = 0;
  const puff = (x, loud, colors) => {
    const i = nextCloud++ % clouds.length, c = clouds[i], [sx, sy, sz] = spots[i % 5];
    c.look.color.set(colors[i % colors.length]);
    Object.assign(c, { age: 0, x0: x, sx, sy, sz, size: 0.3 + 0.32 * loud });
    c.g.visible = true;
  };
  const clearSmoke = () => clouds.forEach(c => { c.age = 9; c.g.visible = false; });

  /* giấy màu lúc thắng */
  const paper = Array.from({ length: 40 }, (_, i) => {
    const m = add(scene, box(0.13, 0.13, 0.04, 0.015), ['#e288a5', '#f2b1c6', '#93add9', '#7f9dcc', CREAM][i % 5]);
    m.visible = m.castShadow = false;
    return m;
  });
  const party = on => paper.forEach((m, i) => { m.visible = on; m.position.set(-3.4 + i * 0.71 % 5, 3 + i * 0.17 % 5, 1 + i * 0.37 % 2.4); });

  /* mưa: một khối duy nhất trượt xuống rồi lặp lại, nên nhẹ máy */
  const drops = new Float32Array(260 * 12);
  for (let i = 0; i < 260; i++) {
    const x = -7 + fixed(i, 11) * 14, y = fixed(i, 12) * 9, z = -1.5 + fixed(i, 13) * 7, len = 0.35 + fixed(i, 14) * 0.3;
    [0, 9].forEach((up, k) => drops.set([x, y + up, z, x + 0.05, y + up + len, z], i * 12 + k * 6));
  }
  const rainShape = new T.BufferGeometry();
  rainShape.setAttribute('position', new T.BufferAttribute(drops, 3));
  const rain = new T.LineSegments(rainShape, new T.LineBasicMaterial({ color: '#f4f8ff', transparent: true, opacity: 0, depthWrite: false }));
  rain.visible = rain.frustumCulled = false;
  scene.add(rain);

  /* máy ảnh hẹn giờ */
  const tripod = group(scene, 1.25, 0, 3.5);
  for (const a of [0.5, 2.6, 4.7]) add(tripod, cylinder(0.025, 0.03, 1.15), '#8a6a5c', Math.cos(a) * 0.17, 0.55, Math.sin(a) * 0.17, null, [-Math.sin(a) * 0.3, 0, Math.cos(a) * 0.3]);
  add(tripod, box(0.52, 0.36, 0.26, 0.06), '#7f9dcc', 0, 1.24, 0);
  add(tripod, box(0.2, 0.1, 0.18, 0.03), '#6079ae', 0, 1.46, 0);
  add(tripod, cylinder(0.12, 0.13, 0.16), '#4d3d5c', 0, 1.24, -0.18, null, [Math.PI / 2, 0, 0]);
  const blink = ball(tripod, new T.MeshBasicMaterial({ color: '#e288a5' }), 0.045, 0.16, 1.32, 0.14);
  tripod.visible = false;

  /* vòng hơi quanh cô bé */
  const ring = group(scene), SEG = 72, arc = new T.RingGeometry(1.36, 1.54, SEG, 1, Math.PI / 2, -Math.PI * 2);
  const ringBack = new T.Mesh(new T.RingGeometry(1.32, 1.58, SEG, 1), new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.75, fog: false, side: T.DoubleSide }));
  const ringFill = new T.Mesh(arc, new T.MeshBasicMaterial({ color: '#b7a0d5', fog: false, side: T.DoubleSide }));
  ringFill.position.z = 0.02;
  ring.add(ringBack, ringFill);
  ring.visible = false;

  /* giờ trong ngày */
  let time = TIMES.sang;
  const tint = new T.Color(), aim = new T.Vector3(), windows = [mat('#93b0d3'), mat('#e8f1fb')];
  windows.forEach(w => { w.emissive.set('#ffdca8'); w.emissiveIntensity = 0; });
  const setTime = name => { time = TIMES[name] || TIMES.sang; };

  let dark = 0, wet = 0, flash = 0;
  const night = new T.Color('#1d2140');
  // effects: { dark, rain, tripod, flashing } tùy tình huống của ván
  function update(d, t, { busAge, girlX, moving, effects = {}, gas = null }) {
    const k = Math.min(1, d * 2.5);
    dark += ((effects.dark || 0) - dark) * Math.min(1, d * 16);
    wet += ((effects.rain || 0) - wet) * Math.min(1, d * 4);
    flash = Math.max(0, flash - d * 2.6);
    const lit = 1 - dark * 0.8;
    rain.visible = wet > 0.02;
    if (rain.visible) { rain.material.opacity = 0.16 + wet * 0.5; rainShape.setDrawRange(0, Math.round(130 + wet * 390) * 2); rain.position.y = -(t * (9 + wet * 7)) % 9 * moving; }
    tripod.visible = !!effects.tripod;
    blink.visible = effects.tripod === 'dem' ? t * 6 % 1 < 0.5 : true;
    ring.visible = gas != null;
    if (gas != null) {
      ring.position.set(girlX, 1.62, 1.75);
      arc.setDrawRange(0, Math.round(Math.min(1, gas / 100) * SEG) * 6);
      ringFill.material.color.set(gas > 78 ? '#d4577f' : gas > 55 ? '#d79ac0' : '#a58fd0');
      ring.scale.setScalar(gas > 78 ? 1 + Math.sin(t * 14) * 0.025 * moving : 1);
    }
    scene.background.lerp(tint.set(time[0]), k);
    scene.fog.color.lerp(tint.set(time[1]), k);
    sky.color.lerp(tint.set(time[2]), k); ease(sky, 'intensity', time[3] * lit + flash * 1.1, d, dark > 0.05 || flash ? 22 : 9);
    sun.color.lerp(tint.set(time[4]), k); ease(sun, 'intensity', time[5] * (1 - dark), d, 14);
    if (dark > 0.01) { scene.background.lerp(night, dark * 0.5); scene.fog.color.lerp(night, dark * 0.5); }
    sun.position.lerp(aim.set(...time[6]), k);
    windows.forEach((w, i) => ease(w, 'emissiveIntensity', time[8] * (i ? 0.35 : 0.75) * (1 - dark), d, 14));
    ease(near, 'intensity', time[8] * 0.95 * (1 - dark * 0.55), d, 14); near.position.set(girlX - 0.8, 3.6, 6);
    ease(lamp, 'intensity', time[8] * 1.8 * (1 - dark), d, 16);
    rays.forEach((r, i) => { r.material.color.copy(sun.color); r.material.opacity = time[7] * (0.75 + 0.25 * Math.sin(t * 0.7 + i * 1.7) * moving); r.rotation.z = time[6][0] > 0 ? -0.55 : 0.5; });
    dust.material.opacity = 0.35 + time[7];
    dust.position.set(Math.sin(t * 0.13) * 0.5 * moving, Math.sin(t * 0.25) * 0.3 * moving, 0);
    const b = busAge;
    bus.position.x = b == null ? -0.6 : b < 2 ? -0.6 + 18 * (1 - b / 2) ** 2 : b < 7 ? -0.6 : b < 11 ? -0.6 - 19 * ((b - 7) / 4) ** 2 : -20;
    for (const c of clouds) {
      if (c.age > 4) { c.g.visible = false; continue; }
      c.age += d;
      const e = 1 - (1 - Math.min(1, c.age / 1.5)) ** 3;
      c.g.position.set(c.x0 + c.sx * e + Math.sin(c.age * 3) * 0.08, 0.95 + (c.sy - 0.95) * e + c.age * 0.03, 1.9 + (c.sz - 1.9) * e);
      c.g.scale.setScalar(Math.max(0.001, c.size * Math.min(1, c.age * 3) * Math.min(1, (4 - c.age) * 1.2)));
    }
    if (paper[0].visible) paper.forEach((m, i) => { m.position.y -= d * (1 + i % 3 * 0.4) * moving; if (m.position.y < -0.5) m.position.y = 5.5; m.rotation.set(t * 2 + i, t * 3 + i, i); });
  }

  /* khung hình */
  let sharp = Math.min(devicePixelRatio, 1.75);
  const fit = () => {
    const w = host.clientWidth, h = host.clientHeight, a = w / h;
    renderer.setPixelRatio(sharp);
    renderer.setSize(w, h, false);
    camera.aspect = a;
    camera.fov = a > 0.62 ? 40 : 2 * Math.atan(Math.tan(0.349) * 0.5 / Math.max(a, 0.42)) * 57.3;
    camera.updateProjectionMatrix();
  };
  new ResizeObserver(fit).observe(host);
  fit();
  // Máy yếu: giảm độ nét trước, rồi mới tắt bóng đổ
  let level = 0;
  const lighter = () => {
    if (++level === 1) sharp = Math.min(sharp, 1);
    else if (level === 2) { sun.castShadow = false; }
    else return;
    fit();
  };
  // Chụp lại khoảnh khắc quanh cô bé, trả về ảnh nhỏ để hiện cuối ván
  const shot = document.createElement('canvas'), at = new T.Vector3();
  shot.width = 300; shot.height = 260;
  const snap = x => {
    const ringOn = ring.visible;
    ring.visible = false;
    renderer.render(scene, camera);
    ring.visible = ringOn;
    const c = renderer.domElement, w = c.width, sw = w * 0.86, sh = sw * 260 / 300;
    at.set(x, 1.75, 1.2).project(camera);
    const sx = Math.max(0, Math.min(w - sw, (at.x + 1) / 2 * w - sw / 2)), sy = Math.max(0, Math.min(c.height - sh, (1 - at.y) / 2 * c.height - sh / 2));
    shot.getContext('2d').drawImage(c, sx, sy, sw, sh, 0, 0, 300, 260);
    return shot.toDataURL('image/jpeg', 0.85);
  };
  return { snap, flash: n => { flash = n; }, scene, camera, sign, puff, clearSmoke, party, setTime, update, lighter, render: () => renderer.render(scene, camera) };
}
