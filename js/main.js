// Nối luật chơi, hình 3D, âm thanh và giao diện.
import { T } from './helpers.js';
import { Round } from './rules.js';
import { makeScene } from './scene.js';
import { makePeople } from './people.js';
import { makeGirl } from './girl.js';
import { makeFood } from './food.js';
import { FOOD, SCENE, HAND, heart, star, cloud } from './icons.js';
import * as sound from './sound.js';

const $ = id => document.getElementById(id), game = $('game');
const moving = matchMedia('(prefers-reduced-motion:reduce)').matches ? 0 : 1;
const EDGE = 3.7;                                // cô bé đi được tới đâu

const WHO = { lady: 'Chị gái thấy rồi!', gran: 'Bà cụ thấy rồi!', boy: 'Cậu bé thấy rồi!', guard: 'Bác bảo vệ thấy rồi!', friend: 'Bạn thấy rồi!', uncle: 'Chú thấy rồi!' };
const SIGNAL = { an: 'Xả đi!', nguy: 'Nhịn!', sap: 'Thả tay!', cho: 'Chuẩn bị…', thuong: 'Yên tĩnh, xả nhỏ thôi' };
const SMELLS = ['Thơm nhẹ', 'Hơi thối', 'Thối', 'Rất thối', 'Cực thối', 'Kinh hoàng'];
const ENDINGS = { thang: 'Không ai biết!', no: 'Nổ mất rồi!', bat: 'Bị bắt gặp!' };

/* Lưu tiến độ trên máy người chơi */
const store = { round: 0, open: 0, horns: 1, stars: [], best: [], coached: false };
try { Object.assign(store, JSON.parse(localStorage.getItem('tha-bom-thui') || '{}')); } catch { /* máy chặn lưu: vẫn chơi được */ }
store.open = Math.max(store.open, store.round);
const save = () => { try { localStorage.setItem('tha-bom-thui', JSON.stringify(store)); } catch { /* bỏ qua */ } };

async function start() {
  const [foods, rules, scenes] = await Promise.all(['mon-an', 'luat', 'tinh-huong'].map(f => fetch(`data/${f}.json`).then(r => { if (!r.ok) throw new Error(f); return r.json(); })));
  const LAST = foods.length - 1;
  store.round = Math.max(0, Math.min(LAST, store.round | 0));
  store.open = Math.max(0, Math.min(LAST, store.open | 0));
  const world = makeScene(game), people = makePeople(world.scene), girl = makeGirl(world.scene), meal = makeFood(girl.root);

  let screen = 'home', round = null, last = null, t = 0, stink = 0, paused = false, usedHorn = false;
  let goal = -0.9, hold = false, puffIn = 0, sayLeft = 0, endIn = 0, hudIn = 0, introLeft = 0, eating = null, rumbled = false;
  let photo = null, photoText = '', photoRank = 0, snapIn = -1, snapNext = null, coachTime = 0;
  let shownSignal = '';
  const keys = {}, look = new T.Vector3(-0.9, 1.85, 1.5), eye = new T.Vector3(-0.9, 2.5, 12.4), v = new T.Vector3();
  const VIEWS = { home: [2.5, 12.4, 1.75, 1.5], eat: [2.35, 9.6, 1.85, 2], play: [3.3, 14.6, 2.05, 0.6], end: [2.7, 13, -0.1, 1.6] };
  const food = () => foods[store.round], place = () => scenes[store.round];

  const say = text => { $('say').textContent = text; $('say').classList.add('on'); sayLeft = 1.3; };
  const horns = () => { $('hornNo').textContent = store.horns; $('horn').disabled = store.horns < 1 || usedHorn; };

  /* Màn đầu: chọn ván. Ván chưa mở hiện dấu hỏi cho tò mò */
  function levels() {
    $('levels').innerHTML = foods.map((f, i) => i <= store.open
      ? `<button data-i="${i}" aria-pressed="${i === store.round}" aria-label="Ván ${i + 1}: ${f.ten}"><svg viewBox="0 0 40 40">${FOOD[f.hinh]}</svg><span class="mini">${[1, 2, 3].map(n => star(n <= (store.stars[i] || 0))).join('')}</span></button>`
      : `<button disabled aria-label="Ván ${i + 1}, chưa mở"><span class="lock">?</span><span class="mini"></span></button>`).join('');
    $('playNote').textContent = `Ván ${store.round + 1}: ${place().ten}`;
  }
  $('levels').onclick = e => { const b = e.target.closest('[data-i]'); if (b) { store.round = +b.dataset.i; save(); levels(); } };

  function show(name) {
    screen = game.dataset.screen = name;
    world.sign.visible = name !== 'home';
    world.party(name === 'end' && last?.result === 'thang');
    if (name !== 'play') { hold = false; $('shout').style.opacity = 0; $('intro').classList.remove('on'); }
    if (name !== 'eat') { meal.clear(); eating = null; }
    if (name === 'home') { goal = girl.root.position.x = -0.9; round = null; world.clearSmoke(); world.setTime('sang'); levels(); }
  }

  // Cảnh ăn đầu ván. Chơi lại ván cũ thì vào thẳng, khỏi xem lại
  function eat() {
    const f = food();
    round = null;
    goal = girl.root.position.x = -0.9;
    world.clearSmoke();
    world.setTime(place().gio);
    $('eatNo').textContent = `Ván ${store.round + 1}, cô bé ăn`;
    $('eatName').textContent = f.ten;
    $('smellName').textContent = f.mui;
    $('smellDots').innerHTML = SMELLS.map((_, i) => cloud(i <= SMELLS.indexOf(f.mui))).join('');
    show('eat');
    meal.serve(f.hinh, f.khoi);
    rumbled = false;
  }
  function begin() {
    const s = place();
    round = new Round({ food: food(), number: store.round + 1, scene: s, rules });
    goal = girl.root.position.x = -0.9;
    hold = paused = usedHorn = false;
    stink = endIn = 0;
    photo = null; photoRank = 0; snapIn = -1;
    world.clearSmoke();
    world.setTime(s.gio);
    $('roundNo').textContent = `Ván ${store.round + 1}`;
    $('foodName').textContent = food().ten;
    $('foodIcon').innerHTML = FOOD[food().hinh];
    $('tip').textContent = 'Kéo để đi, giữ để xả';
    $('tip').classList.remove('off');
    $('introIcon').innerHTML = SCENE[s.id];
    $('introName').textContent = `${s.ten} (${s.thoiGian} giây)`;
    $('introText').textContent = s.cau;
    introLeft = 2.2;
    shownSignal = game.dataset.signal = ''; $('signal').hidden = true;
    horns(); show('play'); hud();
    $('intro').classList.add('on');
  }
  function finish() {
    last = round;
    const won = last.result === 'thang', i = store.round, got = last.stars, points = Math.round(last.points), record = points > (store.best[i] || 0);
    $('endTitle').textContent = ENDINGS[last.result];
    $('stars').innerHTML = [1, 2, 3].map(n => star(n <= got)).join('');
    $('stars').setAttribute('aria-label', `${got} trên 3 sao`);
    $('points').textContent = points;
    if (won) { store.stars[i] = Math.max(store.stars[i] || 0, got); if (record) store.best[i] = points; }
    $('best').textContent = won && record ? 'Kỷ lục mới!' : `Kỷ lục: ${store.best[i] || 0}`;
    $('endWhy').textContent = last.result === 'no' ? 'Thanh hơi đầy 100. Thấy viền xanh là xả ngay nhé' : last.result === 'bat' ? 'Hết 3 tim. Viền hồng nháy là phải thả tay'
      : got === 3 ? 'Trọn vẹn 3 sao!' : last.hearts < rules.tim ? 'Giữ đủ 3 tim để thêm 1 sao' : 'Đứng cạnh chú ngủ gật mà xả 2 lần để thêm 1 sao';
    $('gift').textContent = got === 3 ? 'Quà: thêm 1 lượt Còi' : '';
    if (got === 3) store.horns++;
    $('photo').hidden = !photo;
    if (photo) { $('photoImg').src = photo; $('photoText').textContent = photoText; }
    $('nextTop').textContent = !won ? 'Thử lại' : i === LAST ? 'Màn đầu' : 'Ván sau';
    $('nextSub').textContent = !won ? place().ten : i === LAST ? 'Bạn đã qua cả 5 ván' : scenes[i + 1].ten;
    $('again').hidden = !won;
    if (won) store.open = Math.max(store.open, Math.min(LAST, i + 1));
    save();
    sound.play[won ? 'win' : 'lose']();
    show('end');
  }

  /* Nút bấm */
  $('play').onclick = () => { sound.wake(); eat(); };
  $('again').onclick = begin;
  $('next').onclick = () => {
    if (last.result !== 'thang') begin();
    else if (store.round === LAST) show('home');
    else { store.round++; save(); eat(); }
  };
  $('home').onclick = () => show('home');
  $('openRules').onclick = () => $('rules').showModal();
  $('closeRules').onclick = () => $('rules').close();
  $('iconGo').innerHTML = HAND.an;
  $('iconStop').innerHTML = HAND.nguy;
  $('pause').onclick = () => { if (round?.result) return; paused = !paused; hold = false; $('tip').textContent = paused ? 'Đang tạm dừng' : 'Kéo để đi, giữ để xả'; $('tip').classList.toggle('off', !paused); };
  $('sound').onclick = () => { const on = $('sound').getAttribute('aria-pressed') !== 'true'; $('sound').setAttribute('aria-pressed', on); sound.setMuted(!on); };
  $('horn').onclick = () => {
    if (screen !== 'play' || paused || introLeft > 0 || round.result || usedHorn || store.horns < 1) return;
    usedHorn = true; store.horns--; save(); horns(); sound.wake();
    handle([round.support('horn')]);
  };
  document.addEventListener('visibilitychange', () => { if (document.hidden && screen === 'play' && !paused) $('pause').click(); });

  /* Ngón tay: kéo là đi, giữ yên là xả */
  let fromX = 0, lastX = null, dragging = false, timer = 0;
  const press = () => { if (screen === 'play' && !dragging && !paused && introLeft <= 0 && !round.result) { hold = true; $('tip').classList.add('off'); } };
  const lift = () => { clearTimeout(timer); lastX = null; dragging = hold = false; };
  game.addEventListener('pointerdown', e => {
    sound.wake();
    if (e.target.closest('button,dialog')) return;
    if (screen === 'eat') { begin(); return; }
    if (screen !== 'play' || paused) return;
    if (introLeft > 0) { introLeft = 0.01; return; }
    fromX = lastX = e.clientX; dragging = false;
    clearTimeout(timer); timer = setTimeout(press, 130);
  });
  addEventListener('pointermove', e => {
    if (screen !== 'play' || lastX == null) return;
    if (!dragging && Math.abs(e.clientX - fromX) > (hold ? 20 : 9)) { dragging = true; hold = false; clearTimeout(timer); }
    if (dragging) goal = Math.max(-EDGE, Math.min(EDGE, goal + (e.clientX - lastX) * 6.5 / game.clientWidth));
    lastX = e.clientX;
  });
  addEventListener('pointerup', lift);
  addEventListener('pointercancel', lift);
  game.oncontextmenu = e => e.preventDefault();
  addEventListener('keydown', e => {
    if ($('rules').open) return;
    if (e.code === 'Space' && !e.target.closest('button')) {
      if (screen === 'eat') { e.preventDefault(); begin(); return; }
      if (screen === 'play') { e.preventDefault(); if (introLeft > 0) introLeft = 0.01; else if (!e.repeat) press(); }
    }
    keys[e.key] = true;
  });
  addEventListener('keyup', e => { keys[e.key] = false; if (e.code === 'Space') hold = false; });

  /* Hẹn chụp ảnh sau một chút để kịp thấy mọi người phản ứng. Ảnh hài hơn thì thay ảnh cũ */
  const askPhoto = (rank, wait, text) => { if (rank < photoRank) return; photoRank = rank; snapNext = text; snapIn = wait; };

  const PHASE_SOUND = { mot: 'count', hai: 'count', hairuoi: 'count', ba: 'shutter', lung: 'sing', nhin: 'turn', sam: 'thunder', tat: 'off', sang: 'on' };
  function handle(events) {
    for (const e of events) {
      if (e.type === 'noise') sound.play[e.kind]();
      else if (e.type === 'phase') {
        if (PHASE_SOUND[e.id] && !(e.id === 'nhin' && place().id === 'anh')) sound.play[PHASE_SOUND[e.id]]();
        if (e.id === 'ba') { world.flash(1); if (photoRank < 3) askPhoto(1, 1.1, 'Cả bến chụp chung'); }
        if (e.id === 'sam') world.flash(1.3);
      } else if (e.type === 'release') {
        if (e.blamed) { say('Đổ tội! x3'); hud(); }
        if (place().id === 'anh') { if (photoRank < 3) snapNext = 'Chỉ mình cô bé cười tươi'; }
        else askPhoto(e.blamed ? 2 : 1, 0.45, e.blamed ? 'Chú ngủ gật bị nghi oan' : 'Ai cũng bịt mũi');
      } else if (e.type === 'caught') { say(e.who ? WHO[e.who] : 'Nghe to quá!'); sound.play.caught(); askPhoto(3, 0.35, e.who ? 'Khoảnh khắc bị bắt gặp' : 'Cả bến nghe thấy'); hud(); }
      else if (e.type === 'wake') say('Chú tỉnh giấc!');
      else if (e.type === 'end') {
        if (e.result === 'no') { sound.play.burst(); for (let i = 0; i < 9; i++) world.puff(girl.root.position.x, 1.2, food().khoi); stink = 3; askPhoto(4, 0.6, 'Bùm!'); }
        if (e.result !== 'thang') say(ENDINGS[e.result]);
        endIn = e.result === 'thang' ? 0.5 : 1.5;
      }
    }
  }

  /* Bảng thông tin: một tín hiệu lớn, tim và số hơi */
  function signal() {
    const s = round.result ? '' : round.signal;
    if (s === shownSignal) return;
    shownSignal = game.dataset.signal = s;
    $('signal').hidden = !s;
    if (s) { $('signalIcon').innerHTML = HAND[s]; $('signalText').textContent = SIGNAL[s]; }
  }
  function hud() {
    const gas = Math.round(Math.min(100, round.gas));
    $('gasNo').textContent = gas;
    $('gas').style.width = gas + '%';
    $('gas').style.backgroundColor = gas > 78 ? '#d4577f' : gas > 55 ? '#d79ac0' : '#a58fd0';
    $('gasBar').setAttribute('aria-label', `Hơi trong bụng ${gas} trên 100`);
    $('gasBar').classList.toggle('danger', gas > 78);
    $('horn').classList.toggle('hint', gas > 80 && !usedHorn && store.horns > 0);
    $('clock').textContent = Math.max(0, Math.ceil(round.left));
    $('blame').textContent = `Đổ tội ${Math.min(2, round.blamed)}/2`;
    const key = String(round.hearts);
    if ($('hearts').dataset.n !== key) { $('hearts').dataset.n = key; $('hearts').innerHTML = [0, 1, 2].map(i => heart(i >= round.hearts)).join(''); $('hearts').setAttribute('aria-label', `Còn ${key} tim`); }
  }
  const pin = (el, x, y, z, dx = 0) => {
    v.set(x, y, z).project(world.camera);
    const w = game.clientWidth, half = el.offsetWidth / 2;
    el.style.transform = `translate(${Math.max(10, Math.min(w - half * 2 - 10, (v.x + 1) / 2 * w - half + dx))}px,${(1 - v.y) / 2 * game.clientHeight - 20}px)`;
  };
  // Chữ lớn giữa màn hình, và bong bóng nằm ngay trên nơi phát ra tiếng
  function labels() {
    const n = round?.noise, on = screen === 'play' && introLeft <= 0 && !round.result, text = !on ? '' : n?.kind === 'horn' ? rules.tieng.horn.chu : round.phase?.chu || '';
    if (text) $('cue').textContent = text;
    $('cue').classList.toggle('on', !!text);
    world.sign.visible = screen !== 'home' && !text;       // nhường chỗ cho chữ lớn
    const el = $('shout');
    if (!on || !n || n.kind === 'horn') { el.style.opacity = 0; return; }
    el.textContent = n.on ? rules.tieng[n.kind].chu : '…';
    if (n.kind === 'dog') pin(el, people.dog.position.x, 1.75, 1);
    else if (n.kind === 'phone') pin(el, people.by.lady.root.position.x, 3.2, -0.35);
    else pin(el, look.x + 1, 3.1, -1);
    el.style.opacity = 1;
  }
  // Hình ảnh riêng của từng tình huống
  function effects() {
    if (screen !== 'play' || !round.phase) return {};
    const id = place().id, p = round.phase;
    if (id === 'anh') return { tripod: p.tinHieu === 'cho' ? 'dem' : 'nghi' };
    if (id === 'mua') return { rain: p.id === 'to' || p.id === 'sam' ? 1 : p.id === 'sap' ? 0.5 : 0.12 };
    if (id === 'dien') return { dark: p.id === 'tat' ? 1 : (p.id === 'sap' || p.id === 'saptat') ? (Math.sin(t * 46) > 0 ? 0.75 : 0.15) * moving : 0 };
    return {};
  }

  /* Vòng lặp chính */
  let before = 0, slow = 0, frames = 0;
  function frame(now) {
    requestAnimationFrame(frame);
    if (document.hidden) { before = now; return; }
    const real = (now - before) / 1000 || 0, d = paused ? 0 : Math.min(0.05, real);
    before = now;
    t += d;
    // Đo tốc độ: nếu máy chạy dưới khoảng 32 hình một giây thì giảm nhẹ hình ảnh
    if (real < 0.5) { slow += real; if (++frames === 90) { if (slow / 90 > 0.031) world.lighter(); frames = slow = 0; } }

    const x = girl.root.position.x;
    if (screen === 'play' && !paused) {
      if (introLeft > 0) { if ((introLeft -= d) <= 0) $('intro').classList.remove('on'); }
      else {
        goal = hold ? x : Math.max(-EDGE, Math.min(EDGE, goal + ((keys.ArrowRight ? 1 : 0) - (keys.ArrowLeft ? 1 : 0)) * 3.6 * d));
        if (!round.result) {
          handle(round.step(d, { x, hold }));
          if (round.releasing) { stink = 1.2; if ((puffIn -= d) <= 0) { puffIn = 0.26; world.puff(x, round.loudness, food().khoi); } }
          if ((hudIn -= d) <= 0) { hudIn = 0.1; hud(); }
          signal();
          // Dạy người mới: hiện bàn tay mỗi khi xả được, tới khi họ đã tự xả đủ 2 giây
          if (!store.coached && round.releasing && round.signal === 'an' && (coachTime += d) > 2) { store.coached = true; save(); }
          $('coach').classList.toggle('on', !store.coached && round.signal === 'an' && !round.releasing);
        } else { $('coach').classList.remove('on'); if ((endIn -= d) <= 0) finish(); }
      }
    }
    if (screen === 'eat') {
      eating = meal.update(d);
      if (eating?.bit) sound.play.bite();
      if (eating?.rumble && !rumbled) { rumbled = true; sound.play.rumble(); }
      if (eating?.done) begin();
    }
    const inPlay = screen === 'play', fx = effects();
    sound.release(!!round?.releasing && !paused, round?.held || 0, t);
    sound.rain(inPlay && !paused && place().id === 'mua' ? fx.rain || 0 : 0);
    stink = Math.max(0, stink - d);
    if (sayLeft > 0 && (sayLeft -= d) <= 0) $('say').classList.remove('on');

    const cx = inPlay ? Math.max(-2, Math.min(2, x)) : x, [ey, ez, ly, lz] = VIEWS[screen], k = Math.min(1, d * 4);
    eye.lerp(v.set(cx, ey, ez), k); look.lerp(v.set(cx, ly, lz), k);
    world.camera.position.copy(eye); world.camera.lookAt(look);
    girl.update(d, t, { x: goal, gas: inPlay ? round.gas : eating?.rumble ? 45 : 0, moving, eat: screen === 'eat' ? eating : null, grin: inPlay && round.phase?.id === 'ba', pose: { home: 'chao', eat: 'an', play: 'choi' }[screen] || (last.result === 'thang' ? 'thang' : 'thua') });
    people.update(d, t, { round: inPlay ? round : null, scene: screen === 'home' ? null : place().id, girlX: x, stink, moving });
    // Xe buýt của cô bé luôn tới đúng lúc hết giờ
    const coming = inPlay && round.left < 2 && round.busAge > 11;
    world.update(d, t, { busAge: !inPlay ? null : coming ? Math.max(0, 2 - round.left) : round.busAge, girlX: x, moving, effects: fx });
    if (inPlay) labels();
    if (snapIn >= 0 && inPlay && (snapIn -= d) < 0) { photo = world.snap(x); photoText = snapNext; }
    world.render();
  }

  $('loading').remove();
  game.classList.add('ready');
  show('home');
  requestAnimationFrame(frame);
  if (window.__test) window.__test({ get round() { return round; }, get screen() { return screen; }, go: n => { goal = n; }, hold: on => { hold = on; }, eat, begin, skip: () => { introLeft = 0.01; }, store });
}

start().catch(e => { console.error(e); const l = $('loading'); if (l) l.textContent = window.WebGLRenderingContext ? 'Không mở được game. Bạn tải lại trang thử nhé.' : 'Máy này không hỗ trợ hình 3D.'; });
