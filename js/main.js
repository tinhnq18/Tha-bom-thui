// Nối luật chơi, hình 3D, âm thanh và giao diện.
import { T } from './helpers.js';
import { Round } from './rules.js';
import { makeScene } from './scene.js';
import { makePeople } from './people.js';
import { makeGirl } from './girl.js';
import { makeFood } from './food.js';
import * as sound from './sound.js';

const $ = id => document.getElementById(id), game = $('game');
const moving = matchMedia('(prefers-reduced-motion:reduce)').matches ? 0 : 1;

const ICONS = {
  dua: '<path d="M14 12L10 3l8 5 3-7 3 7 7-5-4 9Z" fill="#a9bfe4"/><ellipse cx="20" cy="25" rx="11" ry="13" fill="#d9b98c"/><path d="M11 20l16 14M11 30l16-14M15 14l15 14" stroke="#a88978" stroke-width="2"/>',
  chuoi: '<path d="M6 10q4 20 26 18l3 5Q8 40 3 12Z" fill="#e6cf9e"/><path d="M6 10l-3 2M32 28l3 5" stroke="#8a6a5c" stroke-width="4"/>',
  suachua: '<path d="M8 12h24l-4 24H12Z" fill="#fff" stroke="#a9bfe4" stroke-width="2"/><rect x="6" y="8" width="28" height="6" rx="3" fill="#8faee2"/><circle cx="20" cy="24" r="5" fill="#e288a5"/>',
  bap: '<ellipse cx="20" cy="18" rx="8" ry="15" fill="#ecd9a6"/><path d="M20 37Q6 30 9 16q8 6 11 21 3-15 11-21 3 14-11 21Z" fill="#b9a2dc"/>',
  khoai: '<path d="M5 25C5 14 16 6 27 7c9 1 11 9 6 15C27 30 5 38 5 25Z" fill="#b77b9a"/>'
};
const HEART = gone => `<svg viewBox="0 0 40 40" class="${gone ? 'gone' : ''}"><path d="M20 35C4 24 3 10 12 8q6-1 8 5 2-6 8-5c9 2 8 16-8 27Z" fill="${gone ? '#ffffffb0' : '#e0708f'}"/></svg>`;
const NAMES = { lady: 'Chị áo hồng thấy rồi!', gran: 'Bà cụ thấy rồi!', boy: 'Cậu bé thấy rồi!', guard: 'Bác bảo vệ thấy rồi!', friend: 'Bạn thân biết rồi!', uncle: 'Chú tỉnh rồi!' };
const RATINGS = { hoanhao: 'Xả hoàn hảo! x3', dotoi: 'Đổ tội! x2', em: 'Êm ru!', to: 'Hơi to rồi!', nho: '' };
const ENDINGS = {
  thang: ['Không ai biết!', 'Xe tới rồi, bụng vẫn êm'],
  no: ['Nổ mất rồi!', 'Bụng đầy 100 hơi. Nhớ xả bớt khi qua mức 70'],
  lo: ['Lộ rồi!', 'Xả to lúc yên tĩnh nên cả bến nghi ngờ'],
  bat: ['Bị bắt gặp!', 'Hết 3 tim. Thấy mắt lim dim là chuẩn bị thả tay']
};

const SMELLS = ['Thơm nhẹ', 'Hơi thối', 'Thối', 'Rất thối', 'Cực thối', 'Kinh hoàng'];
const CLOUD = on => `<svg viewBox="0 0 24 24"><path d="M6.500 18a4.500 4.500 0 0 1 .3-9 6 6 0 0 1 11 1.200A4 4 0 0 1 18 18Z" fill="${on ? '#a98fd3' : '#e6dff0'}"/></svg>`;

/* Lưu tiến độ trên máy người chơi */
const store = { round: 0, horns: 1, knowsRules: false };
try { Object.assign(store, JSON.parse(localStorage.getItem('tha-bom-thui') || '{}')); } catch { /* máy chặn lưu: vẫn chơi được */ }
const save = () => { try { localStorage.setItem('tha-bom-thui', JSON.stringify(store)); } catch { /* bỏ qua */ } };

async function start() {
  const [foods, rules] = await Promise.all(['mon-an', 'luat'].map(f => fetch(`data/${f}.json`).then(r => { if (!r.ok) throw new Error(f); return r.json(); })));
  if (!(store.round >= 0 && store.round < foods.length)) store.round = 0;
  const world = makeScene(game), people = makePeople(world.scene), girl = makeGirl(world.scene), meal = makeFood(girl.root);

  let screen = 'home', round = null, last = null, t = 0, stink = 0, paused = false, usedHorn = false;
  let goal = -0.9, hold = false, puffIn = 0, sayLeft = 0, taskLeft = 0, endIn = 0, hudIn = 0, eating = null, rumbled = false, waiting = null;
  const keys = {}, look = new T.Vector3(-0.9, 1.85, 1.5), eye = new T.Vector3(-0.9, 2.5, 12.4), v = new T.Vector3();
  const VIEWS = { home: [2.5, 12.4, 1.85, 1.5], eat: [2.35, 9.6, 1.85, 2], play: [4.2, 17.4, 2.75, 0], end: [2.7, 13, 0.35, 1.6] };
  const food = () => foods[store.round];

  const say = text => { if (!text) return; $('say').textContent = text; $('say').classList.add('on'); sayLeft = 1.4; };
  const task = () => { $('task').textContent = `Đổ tội cho chú ngủ gật ${Math.min(2, round.blamed)}/2`; $('task').classList.remove('off'); taskLeft = 3; };
  const horns = () => { $('hornNo').textContent = store.horns; $('horn').disabled = store.horns < 1 || usedHorn; };

  function show(name) {
    screen = game.dataset.screen = name;
    world.sign.visible = name !== 'home';
    world.party(name === 'end' && last?.result === 'thang');
    if (name !== 'play') { hold = false; $('shout').style.opacity = 0; }
    if (name !== 'eat') { meal.clear(); eating = null; }
    if (name === 'home') { goal = girl.root.position.x = -0.9; round = null; world.clearSmoke(); $('playNote').textContent = store.round ? `Ván ${store.round + 1}: ${food().ten}` : ''; }
  }
  // Cảnh ăn đầu ván. Chơi lại ván cũ thì vào thẳng, khỏi xem lại
  function eat() {
    if (!store.knowsRules) { waiting = eat; $('rules').showModal(); return; }
    const f = food(), n = store.round + 1;
    round = null;
    goal = girl.root.position.x = -0.9;
    world.clearSmoke();
    $('eatNo').textContent = `Ván ${n}, cô bé ăn`;
    $('eatName').textContent = f.ten;
    $('smellName').textContent = f.mui;
    $('smellDots').innerHTML = SMELLS.map((_, i) => CLOUD(i <= SMELLS.indexOf(f.mui))).join('');
    $('newbie').textContent = n === rules.baoVe.tuVan ? 'Coi chừng: bác bảo vệ bắt đầu đi tuần!' : n === rules.banThan.tuVan ? 'Coi chừng: bạn thân hay chạy tới đứng cạnh!' : '';
    show('eat');
    meal.serve(f.hinh, f.khoi);
    rumbled = false;
  }
  function begin() {
    round = new Round({ food: food(), number: store.round + 1, rules });
    goal = girl.root.position.x = -0.9;
    hold = paused = usedHorn = false;
    stink = endIn = 0;
    world.clearSmoke();
    $('roundNo').textContent = `Ván ${store.round + 1}`;
    $('foodName').textContent = food().ten;
    $('foodIcon').innerHTML = ICONS[food().hinh];
    $('tip').textContent = 'Kéo để đi, giữ để xả';
    $('tip').classList.remove('off');
    horns(); task(); show('play'); hud();
  }
  function finish() {
    last = round;
    const won = last.result === 'thang', lastRound = store.round >= foods.length - 1, [title, why] = ENDINGS[last.result];
    $('endTitle').textContent = title;
    $('endWhy').textContent = why;
    $('points').textContent = Math.round(last.points);
    $('gift').textContent = !won ? '' : last.blamed > 1 ? 'Quà nhiệm vụ: thêm 1 lượt Còi' : `Đổ tội thêm ${2 - last.blamed} lần nữa thì được 1 lượt Còi`;
    if (won && last.blamed > 1) store.horns++;
    $('nextTop').textContent = !won ? 'Thử lại' : lastRound ? 'Về ván 1' : 'Ván sau';
    $('nextSub').textContent = !won ? food().ten : lastRound ? 'Bạn đã qua cả 5 ván' : foods[store.round + 1].ten;
    $('again').hidden = !won;
    const played = store.round;
    if (won) store.round = lastRound ? 0 : store.round + 1;
    $('again').onclick = () => { store.round = played; begin(); };
    save();
    sound.play[won ? 'win' : 'lose']();
    show('end');
  }

  /* Nút bấm */
  $('play').onclick = () => { sound.wake(); eat(); };
  $('next').onclick = () => { if (last.result === 'thang') eat(); else begin(); };
  $('home').onclick = () => show('home');
  $('openRules').onclick = () => $('rules').showModal();
  $('closeRules').onclick = () => $('rules').close();
  $('rules').addEventListener('close', () => { store.knowsRules = true; save(); paused = false; const go = waiting; waiting = null; go?.(); });
  $('pause').onclick = () => { paused = !paused; hold = false; $('tip').textContent = paused ? 'Đang tạm dừng' : 'Kéo để đi, giữ để xả'; $('tip').classList.toggle('off', !paused); };
  $('sound').onclick = () => { const on = $('sound').getAttribute('aria-pressed') !== 'true'; $('sound').setAttribute('aria-pressed', on); sound.setMuted(!on); };
  $('horn').onclick = () => {
    if (screen !== 'play' || paused || round.result || usedHorn || store.horns < 1) return;
    usedHorn = true; store.horns--; save(); horns(); sound.wake();
    handle([round.support('horn')]);
  };
  document.addEventListener('visibilitychange', () => { if (document.hidden && screen === 'play' && !paused) $('pause').click(); });

  /* Ngón tay: kéo là đi, giữ yên là xả */
  let fromX = 0, lastX = null, dragging = false, timer = 0;
  const press = () => { if (screen === 'play' && !dragging && !paused && !round.result) { hold = true; $('tip').classList.add('off'); } };
  const lift = () => { clearTimeout(timer); lastX = null; dragging = hold = false; };
  game.addEventListener('pointerdown', e => {
    sound.wake();
    if (screen === 'eat') { begin(); return; }
    if (screen !== 'play' || paused || e.target.closest('button,dialog')) return;
    fromX = lastX = e.clientX; dragging = false;
    clearTimeout(timer); timer = setTimeout(press, 150);
  });
  addEventListener('pointermove', e => {
    if (screen !== 'play' || lastX == null) return;
    if (!dragging && Math.abs(e.clientX - fromX) > (hold ? 18 : 9)) { dragging = true; hold = false; clearTimeout(timer); }
    if (dragging) { goal = Math.max(-4.3, Math.min(4.3, goal + (e.clientX - lastX) * 7.5 / game.clientWidth)); }
    lastX = e.clientX;
  });
  addEventListener('pointerup', lift);
  addEventListener('pointercancel', lift);
  game.oncontextmenu = e => e.preventDefault();
  addEventListener('keydown', e => {
    if (screen === 'eat' && e.code === 'Space') { e.preventDefault(); begin(); return; }
    if (screen !== 'play' || $('rules').open) return;
    if (e.code === 'Space' && !e.target.closest('button')) { e.preventDefault(); if (!e.repeat) press(); }
    keys[e.key] = true;
  });
  addEventListener('keyup', e => { keys[e.key] = false; if (e.code === 'Space') hold = false; });

  /* Sự kiện từ luật chơi */
  function handle(events) {
    for (const e of events) {
      if (e.type === 'noise') sound.play[e.kind]();
      else if (e.type === 'release') { say(RATINGS[e.rating]); if (e.blamed) task(); }
      else if (e.type === 'caught') { say(NAMES[e.who]); sound.play.caught(); hud(); }
      else if (e.type === 'wake') say('Chú tỉnh giấc!');
      else if (e.type === 'friend') { $('task').textContent = 'Bạn thân đang chạy tới!'; $('task').classList.remove('off'); taskLeft = 2.5; }
      else if (e.type === 'end') {
        if (e.result === 'no') { sound.play.burst(); for (let i = 0; i < 9; i++) world.puff(girl.root.position.x, 1.2, food().khoi); stink = 3; }
        if (e.result !== 'thang') say(ENDINGS[e.result][0]);
        endIn = e.result === 'thang' ? 0.4 : 1.5;
      }
    }
  }

  /* Bảng thông tin */
  const tint = new T.Color(), danger = new T.Color('#d4577f');
  function hud() {
    const gas = Math.min(100, round.gas), sus = Math.min(1, round.sus);
    $('gasNo').textContent = Math.round(gas);
    $('gas').style.width = `${gas}%`;
    $('gas').style.backgroundColor = gas > 78 ? '#d4577f' : gas > 55 ? '#d79ac0' : '#b7a0d5';
    $('gasBar').classList.toggle('danger', gas > 78);
    $('clock').textContent = Math.max(0, Math.ceil(round.left));
    $('sus').style.width = `${Math.max(5, sus * 100)}%`;
    $('sus').style.backgroundColor = '#' + tint.set('#8faee2').lerp(danger, Math.max(0, (sus - 0.2) / 0.7)).getHexString();
    $('susBar').classList.toggle('danger', sus > 0.7);
    $('moodFace').setAttribute('fill', sus < 0.4 ? '#a9c4ee' : sus < 0.7 ? '#d9b8e2' : '#ee9ab4');
    $('moodLine').setAttribute('d', sus < 0.4 ? 'M8 13h8M32 13h-8M14 27q6 4 12 0' : sus < 0.7 ? 'M8 12l8 2M32 12l-8 2M14 28h12' : 'M8 10l9 5M32 10l-9 5M14 30q6-6 12 0');
    const key = String(round.hearts);
    if ($('hearts').dataset.n !== key) { $('hearts').dataset.n = key; $('hearts').innerHTML = [0, 1, 2].map(i => HEART(i >= round.hearts)).join(''); $('hearts').setAttribute('aria-label', `Còn ${key} tim`); }
  }
  // Bong bóng tiếng kêu nằm ngay trên nơi phát ra tiếng
  function shout() {
    const n = round?.noise, el = $('shout');
    if (screen !== 'play' || !n || n.kind === 'horn') { el.style.opacity = 0; return; }
    if (n.kind === 'dog') v.set(people.dog.position.x, 1.5, 1);
    else if (n.kind === 'phone') v.set(people.by.lady.root.position.x, 2.95, -0.35);
    else v.set(look.x + 1.2, 3.1, -1);
    v.project(world.camera);
    el.textContent = n.on ? rules.tieng[n.kind].chu : '…';
    const w = game.clientWidth, half = el.offsetWidth / 2;
    el.style.transform = `translate(${Math.max(8, Math.min(w - half * 2 - 8, (v.x + 1) / 2 * w - half))}px,${(1 - v.y) / 2 * game.clientHeight - 44}px)`;
    el.style.opacity = 1;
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
      if (!hold) goal = Math.max(-4.3, Math.min(4.3, goal + ((keys.ArrowRight ? 1 : 0) - (keys.ArrowLeft ? 1 : 0)) * 3.6 * d));
      else goal = x;
      if (!round.result) {
        handle(round.step(d, { x, hold }));
        if (round.releasing) { stink = 1.2; if ((puffIn -= d) <= 0) { puffIn = 0.26; world.puff(x, round.loudness, food().khoi); } }
        if ((hudIn -= d) <= 0) { hudIn = 0.1; hud(); }
      } else if ((endIn -= d) <= 0) finish();
    }
    if (screen === 'eat') {
      eating = meal.update(d);
      if (eating?.bit) sound.play.bite();
      if (eating?.rumble && !rumbled) { rumbled = true; sound.play.rumble(); say('Ọc ọc…'); }
      if (eating?.done) begin();
    }
    sound.release(!!round?.releasing && !paused, round?.held || 0, t);
    stink = Math.max(0, stink - d);
    if (sayLeft > 0 && (sayLeft -= d) <= 0) $('say').classList.remove('on');
    if (taskLeft > 0 && (taskLeft -= d) <= 0) $('task').classList.add('off');

    const inPlay = screen === 'play', cx = inPlay ? Math.max(-2.7, Math.min(2.7, x)) : x, [ey, ez, ly, lz] = VIEWS[screen], k = Math.min(1, d * 4);
    eye.lerp(v.set(cx, ey, ez), k); look.lerp(v.set(cx, ly, lz), k);
    world.camera.position.copy(eye); world.camera.lookAt(look);
    girl.update(d, t, { x: goal, gas: inPlay ? round.gas : eating?.rumble ? 45 : 0, moving, eat: screen === 'eat' ? eating : null, pose: screen === 'home' ? 'chao' : screen === 'eat' ? 'an' : inPlay ? 'choi' : last.result === 'thang' ? 'thang' : 'thua' });
    people.update(d, t, { round: inPlay ? round : null, girlX: x, stink, moving });
    world.update(d, t, { busAge: inPlay ? round.busAge : null, girlX: x, moving });
    shout();
    world.render();
  }

  // Biểu tượng con mắt trong bảng luật
  $('eyeIcon').src = people.marks.open.toDataURL();
  $('sleepyIcon').src = people.marks.sleepy.toDataURL();
  world.setTime('sang');
  $('loading').remove();
  game.classList.add('ready');
  show('home');
  requestAnimationFrame(frame);
  if (window.__test) window.__test({ get round() { return round; }, get screen() { return screen; }, go: n => { goal = n; }, hold: on => { hold = on; }, eat, store, setTime: world.setTime });
}

start().catch(e => { console.error(e); $('loading').textContent = window.WebGLRenderingContext ? 'Không mở được game. Bạn tải lại trang thử nhé.' : 'Máy này không hỗ trợ hình 3D.'; });
