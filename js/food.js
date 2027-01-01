// Món ăn 3D cho cảnh ăn đầu ván. Mỗi món có 3 miếng, cắn miếng nào mất miếng đó.
import { T, add, group, ball, box, capsule, cylinder } from './helpers.js';

const MAKE = {
  dua(g) {                                     // dứa: cầm phần lá, ăn từ trên xuống
    for (let i = 0; i < 6; i++) { const a = i / 6 * 6.3; ball(g, i % 2 ? '#a9bfe4' : '#93add9', 0.15, Math.cos(a) * 0.08, -0.32, Math.sin(a) * 0.08, [0.3, 1.25, 0.3], [Math.sin(a) * 0.5, 0, -Math.cos(a) * 0.5]); }
    return [[0.27, 0.25], [0.02, 0.29], [-0.18, 0.23]].map(([y, r]) => {
      const p = group(g, 0, y, 0);
      ball(p, '#e9c58a', r, 0, 0, 0, [0.95, 0.62, 0.95]);
      for (let i = 0; i < 9; i++) { const a = i / 9 * 6.3 + y * 9; ball(p, '#c89a68', 0.032, Math.cos(a) * r * 0.94, 0, Math.sin(a) * r * 0.94); }
      return p;
    });
  },
  chuoi(g) {                                   // chuối cắt lát trong tô xanh
    const bowl = add(g, new T.SphereGeometry(0.34, 28, 14, 0, 6.3, 1.57, 1.1), '#8faee2', 0, -0.06, 0); bowl.material = bowl.material.clone(); bowl.material.side = T.DoubleSide;
    add(g, new T.TorusGeometry(0.335, 0.03, 8, 28), '#f6f0e4', 0, -0.06, 0, null, [Math.PI / 2, 0, 0]); add(g, cylinder(0.15, 0.18, 0.07), '#7f9dcc', 0, -0.37, 0);
    return [[0, 0.2], [-0.15, 0.07], [0.15, 0.06]].map(([x, y], i) => {
      const p = group(g, x, y, i ? 0.1 : 0.02);
      p.rotation.set(-0.25, 0, x * -1.2);
      add(p, cylinder(0.165, 0.165, 0.08), '#efd28c', 0, 0, 0, null, [Math.PI / 2, 0, 0]); add(p, cylinder(0.145, 0.145, 0.09), '#fdf3dc', 0, 0, 0.004, null, [Math.PI / 2, 0, 0]);
      for (const a of [0.5, 2.6, 4.7]) ball(p, '#b08a6a', 0.016, Math.cos(a) * 0.045, Math.sin(a) * 0.045, 0.05, [1, 1.7, 0.5], [0, 0, a + 1.57]);
      return p;
    });
  },
  suachua(g) {                                 // sữa chua: hũ trắng, 3 lớp kem
    add(g, cylinder(0.24, 0.17, 0.42), '#fffdf8', 0, -0.18, 0); add(g, cylinder(0.232, 0.2, 0.17), '#8faee2', 0, -0.17, 0); add(g, new T.TorusGeometry(0.235, 0.025, 8, 24), '#f6f0e4', 0, 0.03, 0, null, [Math.PI / 2, 0, 0]);
    return [[0.3, 0.09], [0.19, 0.15], [0.07, 0.2]].map(([y, r], i) => { const p = group(g, 0, y, 0); ball(p, '#fff6f4', r, 0, 0, 0, [1, 0.6, 1]); if (!i) ball(p, '#e288a5', 0.06, 0, 0.07, 0); return p; });
  },
  bap(g) {                                     // bắp: vỏ tím nhạt ôm phía dưới
    for (const s of [-1, 1]) ball(g, '#b9a2dc', 0.26, s * 0.12, -0.24, 0, [0.42, 1, 0.6], [0, 0, -s * 0.38]);
    return [[0.3, 0.13], [0.11, 0.155], [-0.09, 0.16]].map(([y, r]) => {
      const p = group(g, 0, y, 0);
      add(p, cylinder(r, r, 0.19), '#ecd59a');
      for (let j = 0; j < 3; j++) for (let i = 0; i < 9; i++) { const a = i / 9 * 6.3 + j * 0.35; ball(p, '#f3e0ad', 0.045, Math.cos(a) * r, -0.06 + j * 0.06, Math.sin(a) * r); }
      return p;
    });
  },
  khoai(g) {                                   // khoai lang bẻ miếng trong túi giấy
    add(g, box(0.5, 0.44, 0.3, 0.05), '#d9bd9c', 0, -0.22, 0); add(g, box(0.53, 0.08, 0.33, 0.035), '#eadbc6', 0, -0.02, 0); ball(g, '#e288a5', 0.075, 0, -0.23, 0.15, [1, 1, 0.25]);
    return [[0, 0.24, 0], [-0.13, 0.1, 0.3], [0.14, 0.09, -0.3]].map(([x, y, turn], i) => {
      const p = group(g, x, y, i ? 0.05 : 0);
      p.rotation.set(-0.2, 0, turn);
      ball(p, '#a8708f', 0.18, 0, 0, -0.02, [0.95, 1.05, 0.7]); add(p, cylinder(0.145, 0.15, 0.05), '#f2b98a', 0, 0, 0.1, [1, 1, 1.08], [Math.PI / 2, 0, 0]);
      return p;
    });
  }
};

const BITES = [0.95, 1.65, 2.35];              // giây thứ mấy thì cắn
export const EAT_TIME = 3.9;

export function makeFood(girlRoot) {
  const hand = group(girlRoot, 0, 1.35, 0.72), dishes = {};
  const crumbs = Array.from({ length: 8 }, () => { const m = ball(girlRoot, new T.MeshStandardMaterial({ roughness: 0.7 }), 0.035, 0, 0, 0); m.visible = false; return m; });
  let dish = null, age = 99, colors = [], eaten = 0;

  function serve(name, tints) {
    if (!dishes[name]) { const g = group(hand); dishes[name] = { g, parts: (MAKE[name] || MAKE.khoai)(g) }; }
    Object.values(dishes).forEach(d => { d.g.visible = false; });
    dish = dishes[name];
    dish.g.visible = true;
    dish.parts.forEach(p => { p.visible = true; });
    age = eaten = 0;
    colors = tints;
  }
  const clear = () => { if (dish) dish.g.visible = false; dish = null; crumbs.forEach(c => { c.visible = false; }); };

  // Trả về mức đưa tay lên miệng, mức nhai, và miếng vừa cắn (nếu có)
  function update(d) {
    if (!dish) return null;
    age += d;
    let bit = false;
    const next = BITES[eaten], gap = next == null ? 9 : Math.abs(age - next), up = Math.max(0, 1 - gap / 0.34), last = BITES[eaten - 1];
    if (next != null && age >= next) {
      dish.parts[eaten++].visible = false;
      bit = true;
      crumbs.forEach((c, i) => { c.visible = true; c.material.color.set(colors[i % colors.length]); c.position.set((i - 3.5) * 0.03, 1.9, 0.75); c.userData = { vx: (i - 3.5) * 0.16, vy: 0.5 + i % 3 * 0.25 }; });
    }
    const lift = bit ? 1 : Math.max(up, last != null ? Math.max(0, 1 - (age - last) / 0.34) : 0), soft = lift * lift * (3 - 2 * lift);
    // Món còn bao nhiêu thì đưa cao bấy nhiêu, để miếng trên cùng chạm đúng miệng
    const top = [0.3, 0.1, -0.1][Math.min(2, bit ? eaten - 1 : lift > up ? eaten - 1 : eaten)];
    hand.position.set(0, 1.35 + soft * (0.58 - top), 0.72 + soft * 0.06);
    hand.scale.setScalar(Math.min(1, age * 4) * (age > 3.1 ? Math.max(0.001, 1 - (age - 3.1) * 3) : 1));
    hand.rotation.set(soft * 0.25, Math.sin(age * 1.5) * 0.25, 0);
    crumbs.forEach(c => { if (!c.visible) return; c.userData.vy -= d * 4; c.position.x += c.userData.vx * d * 3; c.position.y += c.userData.vy * d; if (c.position.y < 0.9) c.visible = false; });
    const chewing = last != null && age - last > 0.12 && age < BITES[2] + 0.75;
    return { reach: age < 3.15 ? 1 : 0, lift: soft, chew: chewing ? 1 : 0, bit, rumble: age > 2.95, done: age >= EAT_TIME };
  }
  return { serve, clear, update };
}
