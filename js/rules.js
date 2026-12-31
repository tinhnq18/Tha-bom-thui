// Luật chơi. File này không vẽ gì, nên có thể chạy thử bằng `node --test tests/*.mjs`.
// Các con số nằm trong data/luat.json và data/mon-an.json.

export class Round {
  constructor({ food, number, rules, rng = Math.random }) {
    Object.assign(this, { food, number, rules, rng });
    this.t = 0;
    this.left = rules.thoiGian;
    this.gas = rules.bung.dauVan;
    this.sus = 0;                 // nghi ngờ, từ 0 đến 1
    this.hearts = rules.tim;
    this.points = 0;
    this.blamed = 0;              // số lần đổ tội thành công
    this.result = null;           // 'thang' | 'no' | 'lo' | 'bat'
    this.noise = null;            // { kind, age, on }
    this.nextNoise = 1.5;
    this.busAge = 99;
    this.blameTime = 0;           // cả bến đang nhìn chú ngủ gật
    this.blameRow = 0;
    this.awake = 0;               // chú ngủ gật đang thức
    this.releasing = false;
    this.locked = false;          // bị bắt gặp: phải nhấc tay mới xả tiếp được
    this.immune = 0;
    this.watching = {};
    this.guard = { x: rules.baoVe.den, dir: -1, wait: 0, on: number >= rules.baoVe.tuVan };
    this.friend = { x: 8, state: 'away', timer: rules.banThan.lanDau, on: number >= rules.banThan.tuVan };
    this.resetRelease();
  }

  resetRelease() { this.held = 0; this.amount = 0; this.best = 1; this.covered = 0; this.seen = 0; }

  get cover() { return this.noise?.on ? this.rules.tieng[this.noise.kind].che : 0; }
  get loudness() { return Math.min(1, 0.12 + this.held * 0.42); }
  nearUncle(x) { return !this.awake && Math.abs(x - this.rules.chuNguGat.x) < this.rules.chuNguGat.ganDuoi; }

  // Người chơi bấm lượt hỗ trợ
  support(kind) { this.noise = { kind, age: 0, on: true }; return { type: 'noise', kind }; }

  // Chạy một bước d giây. Trả về danh sách sự kiện để màn hình và âm thanh phản ứng.
  step(d, { x, hold }) {
    const out = [];
    if (this.result) return out;
    const R = this.rules;
    this.t += d;
    this.left -= d;
    this.gas += (this.food.hoi - R.bung.dauVan) / R.thoiGian * d;
    this.busAge += d;
    this.blameTime = Math.max(0, this.blameTime - d);
    this.immune = Math.max(0, this.immune - d);
    if (this.awake > 0 && (this.awake -= d) <= 0) { this.awake = 0; out.push({ type: 'sleep' }); }

    this.stepNoise(d, out);
    this.stepWalkers(d, x, out);
    this.stepWatchers(x);
    this.stepRelease(d, x, hold, out);

    if (this.gas >= R.bung.toiDa) this.finish('no', out);
    else if (this.hearts <= 0) this.finish('bat', out);
    else if (this.sus >= 1) this.finish('lo', out);
    else if (this.left <= 0) this.finish('thang', out);
    return out;
  }

  finish(result, out) {
    this.result = result;
    this.releasing = false;
    out.push({ type: 'end', result });
  }

  stepNoise(d, out) {
    const N = this.rules.tieng;
    if (this.noise) {
      const n = this.noise, info = N[n.kind];
      n.age += d;
      if (!n.on && n.age >= info.bao) { n.on = true; out.push({ type: 'noise', kind: n.kind }); }
      if (n.age > info.bao + info.dai) {
        this.noise = null;
        this.nextNoise = N.nghi[0] + this.rng() * (N.nghi[1] - N.nghi[0]);
      }
    } else if ((this.nextNoise -= d) <= 0) {
      const pool = ['dog', 'phone', 'dog', 'phone'];
      if (this.busAge > 10) pool.push('bus', 'bus', 'bus');
      const kind = pool[Math.floor(this.rng() * pool.length)];
      if (kind === 'bus') this.busAge = 0;
      this.noise = { kind, age: 0, on: false };
    }
  }

  // Bác bảo vệ đi tuần, bạn thân chạy tới rồi đi
  stepWalkers(d, x, out) {
    const g = this.guard, G = this.rules.baoVe;
    if (g.on) {
      if (g.wait > 0) { if ((g.wait -= d) <= 0) g.dir *= -1; }
      else {
        g.x += g.dir * G.tocDo * d;
        if (g.x <= G.tu || g.x >= G.den) { g.x = Math.max(G.tu, Math.min(G.den, g.x)); g.wait = G.dungGiay; }
      }
    }
    const f = this.friend, F = this.rules.banThan;
    if (!f.on) return;
    if (f.state === 'away') {
      if ((f.timer -= d) <= 0) { f.state = 'coming'; f.x = x > 0 ? -8 : 8; out.push({ type: 'friend' }); }
    } else if (f.state === 'coming') {
      const goal = x + (f.x > x ? 1 : -1), gap = goal - f.x;
      f.x += Math.sign(gap) * Math.min(Math.abs(gap), F.tocDo * d);
      if (Math.abs(gap) < 0.05) { f.state = 'here'; f.timer = F.oLaiGiay; }
    } else if (f.state === 'here') {
      if ((f.timer -= d) <= 0) f.state = 'leaving';
    } else {
      f.x += F.tocDo * d;
      if (f.x > 8.5) { f.state = 'away'; f.timer = F.nghiGiay + this.rng() * 4; }
    }
  }

  stepWatchers(x) {
    const R = this.rules, harder = 1 + R.khoHonMoiVan * (this.number - 1), calm = this.blameTime <= 0;
    for (const p of R.nguoiNhin)
      this.watching[p.id] = calm && this.t > 2 && (this.t + p.lech) % p.moi < p.trongGiay * harder;
    const g = this.guard, gx = x - g.x;
    this.watching.guard = g.on && calm && Math.abs(gx) < R.baoVe.nhinXa && gx * g.dir > -0.4;
    const f = this.friend;
    this.watching.friend = f.on && f.state !== 'away' && f.state !== 'leaving' && Math.abs(x - f.x) < R.banThan.nhinXa;
    this.watching.uncle = this.awake > 0 && Math.abs(x - R.chuNguGat.x) < R.chuNguGat.nhinXa;
  }

  get watchers() { return Object.keys(this.watching).filter(k => this.watching[k]); }

  stepRelease(d, x, hold, out) {
    const R = this.rules, who = this.watchers;
    if (!hold) this.locked = false;
    const active = hold && !this.locked && this.gas > 0;
    if (active && !this.releasing) { this.resetRelease(); this.releasing = true; }
    if (!active) {
      if (this.releasing) this.endRelease(out);
      this.sus = Math.max(0, this.sus - R.nghi.giamMoiGiay * d);
      return;
    }
    this.held += d;
    const cover = this.cover, near = this.nearUncle(x), g = Math.min(this.gas, R.bung.xaMoiGiay * d);
    const times = !cover ? 1 : !near ? 1 : who.length ? 2 : 3;
    this.gas -= g;
    this.amount += g;
    if (this.gas <= 0) this.locked = true;       // hết hơi: phải nhấc tay rồi mới xả lại được
    this.points += g * this.food.diem * times;
    this.best = Math.max(this.best, times);
    if (cover) this.covered += d;
    const smell = 0.9 + 0.1 * this.food.diem;
    this.sus += d * smell * (near ? 0.7 : 1) *
      (Math.max(0, this.loudness - (cover || R.nghi.tiengNhoKhongSao)) * R.nghi.tiengTo + who.length * R.nghi.moiNguoiNhin);

    if (who.length && !this.immune) {
      this.seen += d;
      if (this.seen >= R.biNhin.toiDaGiay) {
        this.hearts--;
        this.immune = R.biNhin.mienGiay;
        this.sus += R.biNhin.tangNghi;
        this.locked = true;
        this.releasing = false;
        this.blameRow = 0;
        out.push({ type: 'caught', who: who[0] });
      }
    }
  }

  endRelease(out) {
    this.releasing = false;
    if (this.amount < 4) return;
    let rating = 'nho';
    if (this.best === 3) rating = 'hoanhao';
    else if (this.best === 2) rating = 'dotoi';
    else if (this.covered > 0.3) rating = 'em';
    else if (this.held > 0.7) rating = 'to';
    if (this.best > 1) {
      this.blamed++;
      this.blameTime = 3;
      if (++this.blameRow >= this.rules.chuNguGat.doToiThiThuc) {
        this.blameRow = 0;
        this.awake = this.rules.chuNguGat.thucTrongGiay;
        out.push({ type: 'wake' });
      }
    }
    out.push({ type: 'release', rating, blamed: this.best > 1 });
  }
}
