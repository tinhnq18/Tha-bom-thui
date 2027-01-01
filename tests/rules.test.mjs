// Cho máy tự chơi để kiểm tra luật: node --test tests/*.mjs
// Xem bảng tỉ lệ thắng từng ván: BANG=1 node tests/rules.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Round } from '../js/rules.js';

const read = f => JSON.parse(readFileSync(new URL(`../data/${f}.json`, import.meta.url)));
const rules = read('luat'), foods = read('mon-an'), scenes = read('tinh-huong');
const rng = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const all = foods.map((_, i) => i);
const make = (i, seed) => new Round({ food: foods[i], number: i + 1, scene: scenes[i], rules, rng: rng(seed) });

// Mỗi kiểu người chơi: [thời gian phản xạ, cách quyết định]
const bots = {
  dungYen: [0.2, () => ({ x: 0.3, hold: false })],
  xaBua: [0.2, () => ({ x: 0.3, hold: true })],
  khongNhinTinHieu: [0.2, r => ({ x: 0.3, hold: r.gas > 55 })],
  canhGio: [0.2, r => ({ x: r.awake ? 0.3 : -1.6, hold: r.signal === 'an' })],
  nguoiThuong: [0.45, r => ({ x: 0.3, hold: r.signal === 'an' })],
  // Người hay sơ ý: bỏ lỡ nhiều lúc xả được, và hay quên thả tay
  nguoiSoY: [0.5, (r, m) => {
    if (r.signal !== m.last) { m.last = r.signal; m.slip = r.rng() < 0.4 ? 1.1 : 0; }
    if ((m.slip -= 1 / 30) <= 0) m.hold = r.signal === 'an';
    return { x: 0.3, hold: m.hold };
  }]
};
function play(name, i, seed) {
  const r = make(i, seed), [slow, think] = bots[name], past = [], memory = {};
  let x = 0.3;
  while (!r.result) {
    const d = 1 / 30;
    past.push(think(r, memory));
    const act = past[Math.max(0, past.length - 1 - Math.round(slow / d))];   // làm theo điều thấy trước đó một chút
    x += Math.max(-4 * d, Math.min(4 * d, act.x - x));
    r.step(d, { x, hold: act.hold });
  }
  return r;
}
const games = (name, i) => Array.from({ length: 60 }, (_, s) => play(name, i, s * 97 + 11));
const rate = (name, i) => games(name, i).filter(r => r.result === 'thang').length / 60;

test('mỗi món có một tình huống', () => assert.equal(scenes.length, foods.length));
test('đứng yên thì nổ bụng', () => all.forEach(i => assert.equal(play('dungYen', i, 5).result, 'no')));
test('xả bừa hoặc không nhìn tín hiệu thì thua', () => all.forEach(i => { assert.ok(rate('xaBua', i) < 0.05); assert.ok(rate('khongNhinTinHieu', i) < 0.15, `ván ${i + 1}: ${rate('khongNhinTinHieu', i)}`); }));
test('canh giờ tốt thì qua được mọi ván', () => all.forEach(i => assert.ok(rate('canhGio', i) >= 0.9, `ván ${i + 1}: ${rate('canhGio', i)}`)));
test('người chơi bình thường qua ván 1 dễ dàng', () => assert.ok(rate('nguoiThuong', 0) >= 0.9));
test('người hay sơ ý vẫn có cửa thắng, và ván sau khó hơn ván đầu', () => { all.forEach(i => assert.ok(rate('nguoiSoY', i) >= 0.3, `ván ${i + 1}: ${rate('nguoiSoY', i)}`)); assert.ok(rate('nguoiSoY', 4) < rate('nguoiSoY', 0)); });
test('luôn báo trước khi chuyển từ an toàn sang nguy hiểm', () => all.forEach(i => {
  const r = make(i, 7);
  for (let before = ''; !r.result && r.t < 50; before = r.signal) {
    r.gas = Math.min(r.gas, 60);
    r.step(1 / 30, { x: 0.3, hold: false });
    assert.ok(!(before === 'an' && r.signal === 'nguy'), `ván ${i + 1} đổi đột ngột`);
  }
}));
test('còi che được cả lúc đang bị nhìn', () => { const r = make(4, 3); r.phase = { ...scenes[4].pha[0], index: 0, age: 0, long: 9, who: ['gran'] }; r.support('horn'); r.step(1 / 30, { x: 0.3, hold: true }); assert.equal(r.signal, 'an'); });
test('mất 3 tim là thua', () => { const r = play('xaBua', 2, 4); assert.ok(r.result === 'bat' ? r.hearts === 0 : r.result === 'no'); });

if (process.env.BANG) for (const b in bots) console.log(b.padEnd(18), all.map(i => rate(b, i).toFixed(2)).join('  '), '  tim còn:', all.map(i => (games(b, i).reduce((n, r) => n + r.hearts, 0) / 60).toFixed(1)).join(' '));
