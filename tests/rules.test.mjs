// Cho máy tự chơi để kiểm tra luật: node --test tests/*.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Round } from '../js/rules.js';

const read = f => JSON.parse(readFileSync(new URL(`../data/${f}.json`, import.meta.url)));
const rules = read('luat'), foods = read('mon-an');
const rng = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;

// Mỗi kiểu người chơi nhìn trạng thái và quyết định đứng đâu, có giữ tay không
const bots = {
  dungYen: () => ({ x: 0, hold: false }),
  xaBua: () => ({ x: 0, hold: true }),
  namLiCanhChu: r => ({ x: -1.7, hold: r.cover > 0 }),
  canhGio: r => ({ x: r.awake ? 0.2 : -1.7, hold: r.cover > 0 && !r.watchers.length }),
  // Người chơi bình thường: phản xạ chậm, nghe tiếng ồn mới xả, thấy mắt mở mới thả
  nguoiThuong: r => ({ x: -0.9, hold: !r.watchers.length && (r.cover > 0 || r.gas > 80) })
};
function play(name, i, seed) {
  const r = new Round({ food: foods[i], number: i + 1, rules, rng: rng(seed) });
  let x = -0.9, hold = false, react = 0;
  while (!r.result) {
    const want = bots[name](r), d = 1 / 30;
    x += Math.max(-4 * d, Math.min(4 * d, want.x - x));
    react = want.hold === hold ? 0 : react + d;
    if (react > (name === 'nguoiThuong' ? 0.5 : 0.2)) hold = want.hold;           // thời gian phản xạ
    r.step(d, { x, hold });
  }
  return r;
}
const rate = (name, i) => Array.from({ length: 40 }, (_, s) => play(name, i, s + 11)).filter(r => r.result === 'thang').length / 40;

test('đứng yên thì nổ bụng', () => foods.forEach((_, i) => assert.equal(play('dungYen', i, 5).result, 'no')));
test('xả bừa thì thua', () => foods.forEach((_, i) => assert.equal(rate('xaBua', i), 0)));
test('người canh giờ tốt vẫn qua được', () => foods.forEach((_, i) => assert.ok(rate('canhGio', i) >= 0.6, `ván ${i + 1}: ${rate('canhGio', i)}`)));
test('không để ý người nhìn thì khó thắng hơn hẳn', () => [2, 3, 4].forEach(i => assert.ok(rate('namLiCanhChu', i) < 0.5, `ván ${i + 1}: ${rate('namLiCanhChu', i)}`)));
test('người chơi bình thường qua được ván đầu dễ dàng', () => assert.ok(rate('nguoiThuong', 0) >= 0.85, `${rate('nguoiThuong', 0)}`));
test('luôn báo trước khi có người ngẩng lên nhìn', () => {
  const r = new Round({ food: foods[0], number: 1, rules, rng: rng(9) });
  let warned = {};
  while (!r.result && r.t < 40) {
    r.step(1 / 30, { x: 0, hold: r.gas > 60 });
    for (const id of r.watchers) assert.ok(warned[id], `${id} nhìn mà không báo trước`);
    warned = { ...(Object.keys(r.soon).length || r.watchers.length ? warned : {}), ...r.soon };
  }
});
test('bị bắt gặp 3 lần là thua', () => {
  const r = new Round({ food: foods[0], number: 1, rules, rng: rng(3) });
  r.hearts = 1; r.watching = {};
  r.stepWatchers = () => { r.watching = { gran: true }; };
  for (let i = 0; i < 60 && !r.result; i++) r.step(1 / 30, { x: 0, hold: true });
  assert.equal(r.result, 'bat');
});
if (process.env.BANG) for (const b in bots) console.log(b, foods.map((_, i) => rate(b, i)).join('  '));
