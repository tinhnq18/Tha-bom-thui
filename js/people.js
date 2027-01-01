// Mọi nhân vật ở bến xe: chú ngủ gật, chị xem điện thoại, bà cụ, cậu bé, bác bảo vệ, bạn thân, chú chó.
import { T, add, group, ball, box, capsule, cylinder, texture, ease } from './helpers.js';

export const SKIN = '#fbdcc6';
// Má ửng hồng vẽ thẳng lên da, không gắn cục tròn
export const blush = texture(1024, 512, c => {
  c.fillStyle = '#fff'; c.fillRect(0, 0, 1024, 512);
  for (const u of [155, 357]) {
    const g = c.createRadialGradient(u, 316, 0, u, 316, 62);
    g.addColorStop(0, 'rgba(240,120,115,.42)'); g.addColorStop(0.45, 'rgba(240,125,118,.24)'); g.addColorStop(1, 'rgba(240,130,120,0)');
    c.fillStyle = g; c.fillRect(u - 70, 240, 140, 150);
  }
});
const face = new T.MeshStandardMaterial({ color: SKIN, map: blush, roughness: 0.7 });

export function eyes(head, { x, y, z, shut }) {
  return [-1, 1].map(s => {
    const e = group(head, s * x, y, z);
    if (shut) add(e, new T.TorusGeometry(0.085, 0.022, 6, 14, Math.PI), '#3d2b33', 0, 0, 0.02, null, [0, 0, Math.PI]);
    else { ball(e, '#3d2b33', 0.1, 0, 0, 0, [0.85, 1.2, 0.5]); ball(e, '#f6f0e4', 0.036, 0.03, 0.05, 0.05); }
    return e;
  });
}

const eyeMark = texture(128, 128, c => {
  c.fillStyle = '#d9708f'; c.beginPath(); c.arc(64, 56, 50, 0, 7); c.fill();
  c.beginPath(); c.moveTo(46, 96); c.lineTo(64, 126); c.lineTo(82, 96); c.fill();
  c.fillStyle = '#fff'; c.beginPath(); c.ellipse(64, 56, 36, 23, 0, 0, 7); c.fill();
  c.fillStyle = '#4d3d5c'; c.beginPath(); c.arc(64, 56, 15, 0, 7); c.fill();
});

// Mắt lim dim: sắp nhìn, còn kịp thả tay
const sleepyMark = texture(128, 128, c => {
  c.fillStyle = '#a494d0'; c.beginPath(); c.arc(64, 56, 50, 0, 7); c.fill();
  c.beginPath(); c.moveTo(46, 96); c.lineTo(64, 126); c.lineTo(82, 96); c.fill();
  c.fillStyle = '#fff'; c.beginPath(); c.ellipse(64, 56, 36, 23, 0, 0, Math.PI); c.fill();
  c.strokeStyle = '#4d3d5c'; c.lineWidth = 8; c.lineCap = 'round'; c.beginPath(); c.moveTo(28, 56); c.lineTo(100, 56); c.stroke();
  c.fillStyle = '#4d3d5c'; c.beginPath(); c.arc(64, 56, 15, 0, Math.PI); c.fill();
});

function person(scene, o) {
  const root = group(scene, o.x, 0, o.z), body = group(root, 0, o.sit ? 0.35 : 0, 0);
  root.scale.setScalar(o.size || 1);
  const legs = [-1, 1].map(s => {
    if (o.sit) {
      add(body, capsule(0.125, 0.44), o.legs, s * 0.18, 0.72, 0.36, null, [Math.PI / 2, 0, 0]);
      add(body, capsule(0.105, 0.42), o.legs, s * 0.18, 0.2, 0.68);
      return add(body, box(0.2, 0.15, 0.36, 0.07), o.shoes, s * 0.18, -0.24, 0.75);
    }
    const leg = group(body, s * 0.15, 0.85, 0);
    add(leg, capsule(0.105, 0.56), o.legs, 0, -0.35, 0);
    add(leg, box(0.2, 0.15, 0.36, 0.07), o.shoes, 0, -0.77, 0.06);
    return leg;
  });
  const chest = add(body, capsule(0.32, 0.46), o.top, 0, 1.18, 0, o.shape || [0.92, 1, 0.74]);
  if (o.skirt) add(body, cylinder(0.3, 0.44, 0.42), o.skirt, 0, 0.82, 0);
  const arms = [-1, 1].map(s => {
    const a = group(body, s * 0.31, 1.5, 0.02);
    add(a, capsule(0.085, 0.48), o.top, 0, -0.27, 0);
    ball(a, SKIN, 0.095, 0, -0.6, 0);
    a.rotation.z = s * 0.2;
    return a;
  });
  add(body, cylinder(0.1, 0.12, 0.25), SKIN, 0, 1.74, 0);
  const head = group(body, 0, 2.12, 0.03);
  head.scale.setScalar(0.82);
  ball(head, face, 0.52, 0, 0, 0, [0.93, 1.04, 0.93]);
  ball(head, SKIN, 0.09, -0.48, -0.02, 0); ball(head, SKIN, 0.09, 0.48, -0.02, 0);
  ball(head, '#eebfa6', 0.055, 0, -0.07, 0.485);
  if (!o.sit) add(head, new T.TorusGeometry(0.07, 0.016, 6, 14, Math.PI), '#9c4650', 0, -0.2, 0.46, null, [0.25, 0, Math.PI]);
  const open = group(head), shut = o.sit ? group(head) : null;
  eyes(open, { x: 0.19, y: 0.05, z: 0.45 });
  if (shut) { eyes(shut, { x: 0.19, y: 0.05, z: 0.45, shut: true }); open.visible = false; }
  const brows = [-1, 1].map(s => add(head, capsule(0.022, 0.13), o.brows || '#3d2b33', s * 0.19, 0.23, 0.45, null, [0, 0, Math.PI / 2]));
  o.hair(head);
  const mark = new T.Sprite(new T.SpriteMaterial({ map: eyeMark, depthTest: false, fog: false }));
  mark.position.set(0, o.markY || 3.15, 0.2);
  root.add(mark);
  return { id: o.id, root, head, arms, legs, brows, chest, chestY: chest.scale.y, mark, open, shut, notice: 0 };
}
const cap = (h, color, size, tilt, len = 1.35) => add(h, new T.SphereGeometry(size, 26, 14, 0, 6.3, 0, len), color, 0, 0.04, 0, null, [tilt, 0, 0]);

export function makePeople(scene) {
  const uncle = person(scene, { id: 'uncle', x: -2.3, z: -0.45, sit: true, top: '#7f9dcc', legs: '#8a7566', shoes: '#6b4a3a', shape: [1.06, 1, 0.95], hair: h => {
    cap(h, '#8b6f60', 0.55, -0.12); add(h, cylinder(0.42, 0.42, 0.06), '#755b4e', 0, 0.2, 0.36, [0.8, 1, 0.8]);
    for (const s of [-1, 1]) ball(h, '#5b3a2c', 0.12, s * 0.1, -0.2, 0.46, [1.1, 0.5, 0.5], [0, 0, -s * 0.3]);
  } });
  const lady = person(scene, { id: 'lady', x: 0.95, z: -0.35, size: 0.98, top: '#d9aca6', legs: '#d9c4ae', shoes: '#b77b90', brows: '#6b4a3d', hair: h => { cap(h, '#6b4a3d', 0.56, -0.45, 1.6); add(h, capsule(0.4, 0.5), '#6b4a3d', 0, -0.35, -0.22, [1.05, 1, 0.6]); } });
  add(lady.arms[1], box(0.16, 0.28, 0.04, 0.02), '#7f9dcc', 0, -0.66, 0.1);
  const gran = person(scene, { id: 'gran', x: 2.4, z: -0.1, size: 0.93, markY: 3.35, top: '#dfa0b7', legs: '#9c89bb', shoes: '#b77b90', brows: '#c9c2d6', hair: h => {
    ball(h, '#e3dde2', 0.54, 0, 0.07, -0.09); add(h, new T.ConeGeometry(0.92, 0.6, 32), '#ecdfc8', 0, 0.5, 0); add(h, new T.TorusGeometry(0.9, 0.03, 6, 32), '#c2aa8d', 0, 0.21, 0, null, [Math.PI / 2, 0, 0]);
  } });
  const boy = person(scene, { id: 'boy', x: 3.65, z: -0.2, size: 0.84, top: '#8bade0', legs: '#a08876', shoes: '#7291c4', brows: '#5d4437', hair: h => { cap(h, '#5d4437', 0.56, -0.25); ball(h, '#5d4437', 0.2, 0.12, 0.42, 0.3, [1.3, 0.6, 0.8]); } });
  // Bác bảo vệ: áo xanh, mũ lưỡi trai, đi tuần
  const guard = person(scene, { id: 'guard', x: -0.65, z: 0.05, size: 1.03, markY: 3.3, top: '#6f86b5', legs: '#5d5872', shoes: '#4c4358', brows: '#4c4358', hair: h => {
    cap(h, '#5b6f9e', 0.57, -0.05); add(h, cylinder(0.6, 0.55, 0.1), '#4c5d88', 0, 0.12, 0.02); add(h, cylinder(0.36, 0.36, 0.05), '#4c4358', 0, 0.12, 0.42, [1, 1, 0.8]); ball(h, '#ecdfc8', 0.09, 0, 0.3, 0.5, [1, 1, 0.5]);
  } });
  add(guard.root, cylinder(0.31, 0.31, 0.09), '#4c4358', 0, 0.93, 0, [1, 1, 0.8]);
  ball(guard.root, '#ecdfc8', 0.06, 0.14, 1.42, 0.24);
  // Bạn thân: áo trắng, váy hồng, tóc hai bím
  const friend = person(scene, { id: 'friend', x: 1.85, z: 1.5, size: 0.95, top: '#f8e9ef', skirt: '#e6a0b8', legs: SKIN, shoes: '#a494d0', brows: '#5d4437', hair: h => {
    cap(h, '#5d4437', 0.57, -0.42, 1.6);
    for (const s of [-1, 1]) { ball(h, '#a494d0', 0.09, s * 0.52, -0.02, -0.08); add(h, capsule(0.12, 0.3), '#5d4437', s * 0.6, -0.3, -0.08, null, [0, 0, s * 0.25]); }
  } });
  const snore = ball(scene, new T.MeshStandardMaterial({ color: '#dff0f2', transparent: true, opacity: 0.75, roughness: 0.1 }), 0.1, -1.97, 2.02, 0.3);

  const dog = group(scene, -3.7, 0, 1), dogHead = group(dog, 0, 0.92, 0.2);
  ball(dog, '#b58f74', 0.36, 0, 0.42, -0.1, [0.95, 0.95, 1.15]);
  ball(dogHead, '#b58f74', 0.36, 0, 0, 0); ball(dogHead, '#fff0d8', 0.2, 0, -0.1, 0.26); ball(dogHead, '#3d2b33', 0.075, 0, -0.02, 0.44);
  eyes(dogHead, { x: 0.15, y: 0.08, z: 0.3 });
  for (const s of [-1, 1]) { ball(dogHead, '#86634f', 0.17, s * 0.33, 0.08, 0, [0.55, 1.25, 0.7], [0, 0, s * 0.3]); ball(dog, '#fff0d8', 0.13, s * 0.2, 0.13, 0.25, [1, 0.8, 1.3]); }
  const tail = add(dog, capsule(0.06, 0.3), '#86634f', 0.25, 0.65, -0.4, null, [-0.5, 0, -0.6]);

  const all = [uncle, lady, gran, boy, guard, friend], by = Object.fromEntries(all.map(p => [p.id, p]));

  function update(d, t, { round, scene: place, girlX, stink, moving }) {
    const phase = round?.phase?.id, horn = round?.noise?.kind === 'horn';
    guard.root.visible = place === 'mua' || place === 'dien';
    friend.root.visible = place === 'den';
    const posing = place === 'anh' && ['mot', 'hai', 'hairuoi', 'ba'].includes(phase) && !horn;
    all.forEach((p, k) => {
      const x = p.root.position.x, dx = girlX - x, sees = !!round?.watching[p.id], about = !sees && !!round?.soon[p.id], blaming = round?.blameTime > 0 && p !== uncle;
      ease(p, 'notice', sees ? 1 : about ? 0.68 : 0, d, 12);
      if (sees || about) p.mark.material.map = sees ? eyeMark : sleepyMark;
      p.mark.scale.setScalar(Math.max(0.001, p.notice * 0.72 * (1 + Math.sin(t * (about ? 14 : 6)) * (about ? 0.12 : 0.05) * moving)));
      const pinch = stink > 0 && p !== uncle && Math.abs(dx) < 3.4;             // bịt mũi
      ease(p.arms[0].rotation, 'x', pinch ? -2.35 : 0, d);
      ease(p.arms[0].rotation, 'z', pinch ? 0.3 : -0.2, d);
      p.brows.forEach((b, i) => ease(b.rotation, 'z', Math.PI / 2 + (pinch ? (i ? -0.5 : 0.5) : 0), d));
      p.chest.scale.y = p.chestY * (1 + Math.sin(t * 1.8 + k) * 0.02 * moving);
      if (p === friend) {                                                        // úp mặt đếm, hé mắt, rồi quay phắt lại
        const back = phase === 'lung' || phase === 'sap', turn = phase === 'lung' ? Math.PI : phase === 'sap' ? 2.35 : Math.atan2(dx, 1.6) * 0.5;
        ease(p.root.rotation, 'y', turn, d, phase === 'sap' ? 7 : 16);
        p.arms.forEach((a, i) => { ease(a.rotation, 'x', back ? -2.4 : 0, d, 12); ease(a.rotation, 'z', back ? (i ? -0.35 : 0.35) : (i ? 0.2 : -0.2), d, 12); });
        ease(p.head.rotation, 'y', back ? 0 : Math.atan2(dx, 2.6) * 0.6, d, 10);
        return;
      }
      if (p !== uncle && p !== lady) ease(p.arms[1].rotation, 'z', posing && phase === 'ba' ? 2.5 : 0.2, d, 12);
      if (p === uncle) return;
      const look = blaming ? uncle.root.position.x - x : dx;
      ease(p.head.rotation, 'y', sees || blaming ? Math.atan2(look, 2.6) : posing ? Math.atan2(girlX * 0.3 - x, 9) : p === lady ? 0.25 : Math.sin(t * 0.5 + k) * 0.35, d, 6);
      ease(p.head.rotation, 'x', p === lady && !sees && !blaming && !posing ? 0.32 : 0, d, 6);
      p.head.rotation.z = pinch ? Math.sin(t * 11) * 0.05 * moving : 0;
    });
    lady.arms[1].rotation.x = -1.25;
    lady.arms[1].rotation.z = 0.2 + (round?.noise?.kind === 'phone' ? Math.sin(t * 40) * 0.09 * moving : 0);
    const awake = round?.awake > 0;
    uncle.open.visible = awake; uncle.shut.visible = snore.visible = !awake;
    ease(uncle.head.rotation, 'z', awake ? 0 : 0.2 + Math.sin(t * 1.2) * 0.04 * moving, d);
    ease(uncle.head.rotation, 'x', awake ? -0.05 : 0.12, d);
    ease(uncle.head.rotation, 'y', awake ? Math.atan2(girlX - uncle.root.position.x, 2.6) : 0, d);
    snore.scale.setScalar(0.06 + 0.035 * (1 + Math.sin(t * 1.8) * moving));
    const bark = round?.noise?.kind === 'dog' ? (round.noise.on ? 0.14 : 0.05) : 0;
    dog.position.y = Math.abs(Math.sin(t * 13)) * bark * moving;
    tail.rotation.z = -0.6 + Math.sin(t * 10) * 0.35 * moving;
    dogHead.rotation.z = Math.sin(t * 1.1) * 0.12 * moving;
  }
  return { update, by, dog, marks: { open: eyeMark.image, sleepy: sleepyMark.image } };
}
