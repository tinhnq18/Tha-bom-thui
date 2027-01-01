// Cô bé nhân vật chính: váy hồng, nơ hồng, má và bụng phồng theo lượng hơi.
import { T, add, group, ball, box, capsule, cylinder, ease } from './helpers.js';
import { SKIN, blush } from './people.js';

const PINK = '#f2b1c6', HAIR = '#7d5545', CREAM = '#f6f0e4';

function bow(p, x, y, z, size, turn) {
  const g = group(p, x, y, z);
  g.scale.setScalar(size);
  g.rotation.z = turn;
  for (const s of [-1, 1]) {
    ball(g, '#ee8fae', 0.2, s * 0.2, 0.02, 0, [1.05, 0.78, 0.42], [0, 0, s * 0.35]);
    ball(g, '#d8708f', 0.09, s * 0.17, 0.01, 0.055, [1.1, 0.5, 0.4], [0, 0, s * 0.35]);
    add(g, capsule(0.05, 0.17), '#e681a2', s * 0.1, -0.17, -0.02, null, [0, 0, s * 0.45]);
  }
  ball(g, '#f5a9c1', 0.085, 0, 0, 0.06, [1, 1.1, 0.8]);
  return g;
}

export function makeGirl(scene) {
  const root = group(scene, -0.9, 0, 2.3);
  root.scale.setScalar(1.1);
  const skin = new T.MeshStandardMaterial({ color: SKIN, roughness: 0.7 }), face = new T.MeshStandardMaterial({ color: SKIN, map: blush, roughness: 0.7 });
  const calm = new T.Color(SKIN), red = new T.Color('#e8846c');

  const legs = [-1, 1].map(s => {
    const l = group(root, s * 0.14, 0.78, 0);
    add(l, capsule(0.08, 0.5), skin, 0, -0.32, 0); add(l, cylinder(0.095, 0.095, 0.16), CREAM, 0, -0.53, 0); ball(l, '#d97f9d', 0.15, 0, -0.69, 0.05, [0.8, 0.62, 1.35]);
    return l;
  });
  const body = group(root);
  add(body, cylinder(0.2, 0.42, 0.92), PINK, 0, 1.12, 0);
  add(body, new T.TorusGeometry(0.405, 0.035, 10, 32), CREAM, 0, 0.67, 0, null, [Math.PI / 2, 0, 0]);
  const belly = ball(body, PINK, 0.24, 0, 1.02, 0.08);
  ball(body, CREAM, 0.19, 0, 1.57, 0.02, [1.2, 0.3, 1]);
  add(body, cylinder(0.07, 0.08, 0.2), skin, 0, 1.66, 0);
  add(body, box(0.5, 0.62, 0.26), '#93add9', 0, 1.22, -0.32);
  bow(body, 0, 1.47, 0.24, 0.5, 0);
  const arms = [-1, 1].map(s => {
    const a = group(body, s * 0.23, 1.5, 0.02);
    ball(a, PINK, 0.115, 0, -0.03, 0, [1, 1.1, 1]); add(a, capsule(0.062, 0.44), skin, 0, -0.3, 0); ball(a, skin, 0.082, 0, -0.58, 0);
    return a;
  });

  const head = group(root, 0, 2.19, 0);
  head.scale.setScalar(0.96);
  ball(head, face, 0.64, 0, 0, 0, [1, 0.95, 0.94]);
  add(head, new T.SphereGeometry(0.7, 32, 20, 0, 6.3, 0, 1.62), HAIR, 0, 0.03, -0.05, null, [-0.5, 0, 0]);
  ball(head, HAIR, 0.63, 0, -0.04, -0.2);
  for (const s of [-1, 1]) {
    ball(head, HAIR, 0.24, s * 0.55, 0.5, -0.05);
    add(head, new T.TorusGeometry(0.14, 0.045, 8, 20), '#e288a5', s * 0.44, 0.4, -0.02, null, [0, Math.PI / 2, s * 0.7]);
    ball(head, HAIR, 0.24, s * 0.27, 0.42, 0.4, [1.15, 0.62, 0.6], [0, 0, -s * 0.35]);
    ball(head, skin, 0.085, s * 0.61, -0.05, 0);
  }
  const eyes = [-1, 1].map(s => {
    const e = group(head, s * 0.25, -0.07, 0.535);
    e.rotation.y = s * 0.32;
    ball(e, '#4a2f2a', 0.128, 0, 0, 0, [0.86, 1.18, 0.42]); ball(e, '#8a5a48', 0.08, 0, -0.05, 0.036, [0.95, 0.8, 0.3]);
    ball(e, '#fffdf8', 0.043, 0.035, 0.06, 0.055, [1, 1, 0.5]); ball(e, '#fffdf8', 0.02, -0.04, -0.055, 0.056, [1, 1, 0.5]);
    for (const k of [0, 1]) add(e, capsule(0.011, 0.05), '#4a2f2a', s * (0.105 + k * 0.012), 0.075 - k * 0.045, 0.02, null, [0, 0, -s * (0.9 + k * 0.35)]);
    return e;
  });
  const cheeks = [-1, 1].map(s => ball(head, skin, 0.2, s * 0.3, -0.2, 0.25));
  ball(head, '#eeb59c', 0.026, 0, -0.15, 0.6);
  const mouth = ball(head, '#9c4650', 0.075, 0, -0.26, 0.565), smile = add(head, new T.TorusGeometry(0.062, 0.016, 8, 18, Math.PI), '#a8505f', 0, -0.235, 0.575, null, [0.25, 0, Math.PI]);
  const brows = [-1, 1].map(s => add(head, capsule(0.022, 0.13), HAIR, s * 0.25, 0.16, 0.6, null, [0, 0, Math.PI / 2 - s * 0.16]));
  const hairBow = bow(head, 0.3, 0.62, 0.3, 1.25, -0.32);

  let full = 0, speed = 0;
  // pose: 'chao' (màn đầu), 'an', 'choi', 'thang', 'thua'. eat: trạng thái cảnh ăn từ food.js
  function update(d, t, { x, gas, pose, moving, eat, grin }) {
    const step = Math.max(-d * 4.2, Math.min(d * 4.2, x - root.position.x));
    root.position.x += step;
    ease({ get s() { return speed; }, set s(v) { speed = v; } }, 's', d ? step / d : 0, d, 10);
    const walk = Math.min(1, Math.abs(speed) / 2.5), win = pose === 'thang', lose = pose === 'thua';
    legs.forEach((l, i) => { l.rotation.x = Math.sin(t * 13 + i * Math.PI) * 0.75 * walk; });
    ease(root.rotation, 'y', speed * 0.24, d, 9);

    full += (Math.max(0, Math.min(1, (gas - 30) / 65)) - full) * Math.min(1, d * 8);
    belly.scale.setScalar(0.24 + full * 0.26);
    belly.position.z = 0.08 + full * 0.12;
    skin.color.copy(calm).lerp(red, lose ? 0.55 : full * 0.7);
    face.color.copy(skin.color);
    const munch = eat?.chew ? 0.5 + 0.5 * Math.sin(t * 17) : 0, puffed = Math.max(full, eat?.chew ? 0.28 + munch * 0.14 : 0);
    cheeks.forEach((c, i) => { const k = 0.2 + puffed * 0.13; c.scale.set(k, k * 0.92, k); c.position.set((i ? 1 : -1) * (0.3 + puffed * 0.08), -0.2, 0.25 + puffed * 0.06); c.visible = puffed > 0.01; });
    if (eat?.rumble) belly.scale.multiplyScalar(1 + Math.sin(t * 24) * 0.045 * moving);
    smile.visible = (full < 0.15 || grin) && !win && !lose && !eat?.chew;
    smile.scale.setScalar(grin ? 1.7 : 1);
    mouth.visible = !smile.visible;
    mouth.scale.set(0.0975 * (1 - full * 0.55), win ? 0.085 : eat?.chew ? 0.02 + munch * 0.03 : 0.041 * (1 + full * 0.3), 0.03);

    root.position.y = win ? Math.abs(Math.sin(t * 5)) * 0.22 * moving : 0;
    body.scale.y = 1 + Math.sin(t * 2.4) * 0.012 * moving;
    head.position.set(full > 0.6 ? Math.sin(t * 50) * 0.02 * full * moving : 0, 2.19 + Math.sin(t * 2.4) * 0.018 * moving, 0);
    ease(head.rotation, 'x', lose ? 0.28 : 0, d);
    head.rotation.z = pose === 'chao' ? Math.sin(t * 1.3) * 0.07 * moving : 0;
    hairBow.rotation.z = -0.32 + Math.sin(t * 2.4) * 0.04 * moving;
    arms.forEach((a, i) => { const s = i ? 1 : -1; ease(a.rotation, 'x', eat?.reach ? -1.35 - (eat.lift || 0) * 0.55 : 0, d, 10); ease(a.rotation, 'z', win ? s * 2.6 : pose === 'chao' && i ? 2.3 + Math.sin(t * 7) * 0.3 * moving : eat?.reach ? -s * 0.28 : s * (0.22 + full * 0.45), d); });
    brows.forEach((b, i) => ease(b.rotation, 'z', Math.PI / 2 + (i ? 1 : -1) * (full > 0.15 || lose ? -0.45 : -0.16), d));
    const blink = t % 3.4 < 0.12 ? 0.1 : full > 0.75 ? 0.35 : 1;
    eyes.forEach(e => { e.scale.y = blink; });
  }
  return { root, update };
}
