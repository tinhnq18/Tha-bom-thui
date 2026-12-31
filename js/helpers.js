// Đồ nghề dựng hình 3D dùng chung. THREE được nạp sẵn từ lib/three.min.js.
const T = window.THREE;
T.ColorManagement.legacyMode = false;

const materials = {};
export const mat = color => materials[color] ||= new T.MeshStandardMaterial({ color, roughness: 0.55 });

export function add(parent, geometry, look, x = 0, y = 0, z = 0, scale, turn) {
  const m = new T.Mesh(geometry, look.isMaterial ? look : mat(look));
  m.position.set(x, y, z);
  if (scale) m.scale.set(...scale);
  if (turn) m.rotation.set(...turn);
  m.castShadow = m.receiveShadow = true;
  parent.add(m);
  return m;
}
export function group(parent, x = 0, y = 0, z = 0) {
  const g = new T.Group();
  g.position.set(x, y, z);
  parent.add(g);
  return g;
}
const sphere = new T.SphereGeometry(1, 28, 20);
export const ball = (p, look, r, x, y, z, scale = [1, 1, 1], turn) => add(p, sphere, look, x, y, z, scale.map(v => v * r), turn);
export const capsule = (r, len) => new T.CapsuleGeometry(r, len, 6, 16);
export const cylinder = (top, bottom, h) => new T.CylinderGeometry(top, bottom, h, 28);

// Hộp bo tròn góc
export function box(w, h, d, r = 0.1) {
  const n = 5, g = new T.BoxGeometry(1, 1, 1, n, n, n).toNonIndexed();
  const P = g.attributes.position, N = g.attributes.normal, v = new T.Vector3(), k = 0.5 / n;
  const b = [w / 2 - r, h / 2 - r, d / 2 - r];
  for (let i = 0; i < P.count; i++) {
    v.fromBufferAttribute(P, i);
    const s = [Math.sign(v.x), Math.sign(v.y), Math.sign(v.z)];
    v.set(v.x - s[0] * k, v.y - s[1] * k, v.z - s[2] * k).normalize();
    P.setXYZ(i, b[0] * s[0] + v.x * r, b[1] * s[1] + v.y * r, b[2] * s[2] + v.z * r);
    N.setXYZ(i, v.x, v.y, v.z);
  }
  return g;
}

// Vẽ một tấm hình bằng canvas rồi dán lên vật thể
export function texture(w, h, draw) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const t = new T.CanvasTexture(c), paint = () => { draw(c.getContext('2d')); t.needsUpdate = true; };
  t.encoding = T.sRGBEncoding;
  t.anisotropy = 4;
  t.repaint = paint;
  paint();
  return t;
}

// Gộp mọi vật đứng yên cùng màu thành một khối, để điện thoại vẽ nhẹ hơn
export function mergeStatic(root) {
  root.updateMatrixWorld(true);
  const buckets = new Map(), old = [];
  root.traverse(m => {
    if (!m.isMesh) return;
    const key = `${m.material.uuid}|${m.castShadow}`;
    if (!buckets.has(key)) buckets.set(key, { look: m.material, shadow: m.castShadow, list: [] });
    buckets.get(key).list.push(m);
    old.push(m);
  });
  old.forEach(m => m.removeFromParent());
  for (const { look, shadow, list } of buckets.values()) {
    const parts = list.map(m => (m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone()).applyMatrix4(m.matrixWorld));
    const g = new T.BufferGeometry();
    for (const [name, size] of [['position', 3], ['normal', 3], ['uv', 2]]) {
      const all = new Float32Array(parts.reduce((n, p) => n + p.attributes[name].array.length, 0));
      let at = 0;
      for (const p of parts) { all.set(p.attributes[name].array, at); at += p.attributes[name].array.length; }
      g.setAttribute(name, new T.BufferAttribute(all, size));
    }
    const m = new T.Mesh(g, look);
    m.castShadow = shadow;
    m.receiveShadow = true;
    root.add(m);
  }
}

// Số "ngẫu nhiên" nhưng lần nào cũng giống nhau, để cảnh không đổi mỗi lần mở
export const fixed = (i, k) => ((Math.sin(i * 127.1 + k * 311.7) * 43758.5453) % 1 + 1) % 1;
// Đưa một giá trị tiến dần tới đích
export const ease = (o, key, to, d, speed = 7) => { o[key] += (to - o[key]) * Math.min(1, d * speed); };
export { T };
