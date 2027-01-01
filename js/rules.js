// Luật chơi. File này không vẽ gì, nên có thể chạy thử bằng `node --test tests/*.mjs`.
// Số liệu: data/luat.json, data/mon-an.json. Các ván khác nhau: data/tinh-huong.json.
//
// Tín hiệu (signal) cho người chơi:
//   an     xả được          sap   sắp nguy hiểm, nên thả tay
//   nguy   có người nhìn    cho   sắp xả được, chuẩn bị
//   thuong yên tĩnh: chỉ xả nhỏ dưới 1 giây

export class Round {
  constructor({ food, number, scene, rules, rng = Math.random }) {
    Object.assign(this, { food, number, scene, rules, rng });
    this.t = 0;
    this.long = this.left = scene.thoiGian;   // mỗi ván dài ngắn khác nhau
    this.gas = rules.bung.dauVan;
    this.hearts = rules.tim;
    this.points = 0;
    this.blamed = 0;              // số lần đổ tội thành công
    this.result = null;           // 'thang' | 'no' | 'bat'
    this.signal = 'thuong';
    this.noise = null;            // { kind, age, on }
    this.nextNoise = 1.2;
    this.busAge = 99;
    this.blameTime = 0;           // cả bến đang nhìn chú ngủ gật
    this.blameRow = 0;
    this.awake = 0;               // chú ngủ gật đang thức
    this.watching = {};           // ai đang nhìn
    this.soon = {};               // ai sắp nhìn
    this.looker = null;
    this.nextLook = rules.nguoiNhin.lanDau;
    this.phase = scene.pha ? { ...scene.pha[0], index: 0, age: 0, long: 1, who: [] } : null;
    this.releasing = false;
    this.locked = false;          // phải nhấc tay rồi mới xả tiếp được
    this.immune = 0;
    this.risk = 0;                // đầy 1 là mất 1 tim; xả từng chút lúc nguy hiểm vẫn bị cộng dồn
    this.resetRelease();
  }

  resetRelease() { this.held = 0; this.amount = 0; this.best = 1; this.safeTime = 0; }

  get loudness() { return Math.min(1, 0.15 + this.held * 0.45); }
  get watchers() { return Object.keys(this.watching).filter(k => this.watching[k]); }
  get stars() { return this.result !== 'thang' ? 0 : 1 + (this.hearts === this.rules.tim) + (this.blamed >= 2); }
  nearUncle(x) { return !this.awake && Math.abs(x - this.rules.chuNguGat.x) < this.rules.chuNguGat.ganDuoi; }
  between([a, b]) { return a + this.rng() * (b - a); }

  // Người chơi bấm lượt hỗ trợ: tiếng còi che mọi thứ trong chốc lát
  support(kind) { this.noise = { kind, age: 0, on: true }; return { type: 'noise', kind }; }

  // Chạy một bước d giây. Trả về danh sách sự kiện để hình và tiếng phản ứng.
  step(d, { x, hold }) {
    const out = [];
    if (this.result) return out;
    const R = this.rules;
    this.t += d;
    this.left -= d;
    this.gas += (this.food.hoi - R.bung.dauVan) / this.long * d;
    this.busAge += d;
    this.blameTime = Math.max(0, this.blameTime - d);
    this.immune = Math.max(0, this.immune - d);
    if (this.awake > 0 && (this.awake -= d) <= 0) { this.awake = 0; out.push({ type: 'sleep' }); }

    this.watching = {};
    this.soon = {};
    if (this.phase) this.stepPhase(d, out); else this.stepLookers(d);
    this.stepNoise(d, out);
    this.stepUncle(x);
    this.readSignal();
    this.stepRelease(d, x, hold, out);

    if (this.gas >= R.bung.toiDa) this.finish('no', out);
    else if (this.hearts <= 0) this.finish('bat', out);
    else if (this.left <= 0) this.finish('thang', out);
    return out;
  }

  finish(result, out) {
    this.result = result;
    this.releasing = false;
    out.push({ type: 'end', result });
  }

  /* Ván có tình huống: chạy lần lượt các pha trong data/tinh-huong.json */
  stepPhase(d, out) {
    const list = this.scene.pha, p = this.phase;
    if ((p.age += d) >= p.long) {
      let i = p.index;
      do i = (i + 1) % list.length; while (list[i].tiLe != null && this.rng() > list[i].tiLe);
      const n = list[i], crowd = this.rules.nguoiNhin.ai;
      const who = n.ai === 'caben' ? crowd : n.ai === 'mot' ? [crowd[Math.floor(this.rng() * crowd.length)]] : n.ai ? [n.ai] : [];
      this.phase = { ...n, index: i, age: 0, long: this.between(n.giay), who };
      out.push({ type: 'phase', id: n.id });
    }
    this.phase.who.forEach(id => { this.watching[id] = true; });
  }

  /* Ván buổi sáng: mỗi lúc một người ngẩng lên nhìn, luôn báo trước */
  stepLookers(d) {
    const L = this.rules.nguoiNhin;
    if (!this.looker) {
      if ((this.nextLook -= d) > 0) return;
      if (this.noise && this.rng() < L.nhuongTieng) { this.nextLook = 0.8; return; }
      this.looker = { id: L.ai[Math.floor(this.rng() * L.ai.length)], phase: 'soon', left: L.baoTruoc };
    } else if ((this.looker.left -= d) <= 0) {
      if (this.looker.phase === 'soon') Object.assign(this.looker, { phase: 'look', left: L.nhinGiay });
      else { this.looker = null; this.nextLook = this.between(L.nghi); return; }
    }
    if (this.blameTime <= 0) (this.looker.phase === 'look' ? this.watching : this.soon)[this.looker.id] = true;
  }

  stepNoise(d, out) {
    const N = this.rules.tieng, n = this.noise;
    if (n) {
      const info = N[n.kind];
      n.age += d;
      if (!n.on && n.age >= info.bao) { n.on = true; out.push({ type: 'noise', kind: n.kind }); }
      if (n.age > info.bao + info.dai) { this.noise = null; this.nextNoise = this.between(N.nghi); }
    } else if (!this.phase && !this.looker && (this.nextNoise -= d) <= 0) {
      const pool = ['dog', 'phone', 'dog', 'phone'];
      if (this.busAge > 10) pool.push('bus', 'bus', 'bus');
      const kind = pool[Math.floor(this.rng() * pool.length)];
      if (kind === 'bus') this.busAge = 0;
      this.noise = { kind, age: 0, on: false };
    }
  }

  stepUncle(x) {
    const U = this.rules.chuNguGat;
    if (this.awake > 0 && Math.abs(x - U.x) < U.nhinXa) (this.awake > U.thucTrongGiay - 1 ? this.soon : this.watching).uncle = true;
  }

  readSignal() {
    const n = this.noise, about = Object.keys(this.soon).length > 0;
    if (n?.kind === 'horn') { this.watching = {}; this.signal = 'an'; return; }
    if (this.watchers.length) this.signal = 'nguy';
    else if (about || this.phase?.tinHieu === 'sap') this.signal = 'sap';
    else if (this.phase) this.signal = this.phase.tinHieu;
    else this.signal = n?.on ? 'an' : n ? 'cho' : 'thuong';
  }

  stepRelease(d, x, hold, out) {
    const R = this.rules;
    if (!hold) this.locked = false;
    const active = hold && !this.locked && this.gas > 0;
    if (active && !this.releasing) { this.resetRelease(); this.releasing = true; }
    if (!active) {
      if (this.releasing) this.endRelease(out);
      this.risk = Math.max(0, this.risk - R.matTim.nguoiMoiGiay * d);
      return;
    }

    this.held += d;
    const safe = this.signal === 'an', times = !safe ? R.diem.thuong : this.nearUncle(x) ? R.diem.doToi : R.diem.anToan;
    const g = Math.min(this.gas, R.bung.xaMoiGiay * d);
    this.gas -= g;
    this.amount += g;
    this.points += g * this.food.diem * times;
    if (safe) { this.safeTime += d; this.best = Math.max(this.best, times); }
    if (this.gas <= 0) this.locked = true;       // hết hơi: nhấc tay rồi mới xả lại được

    // Mất tim: bị nhìn thấy, hoặc xả lâu lúc yên tĩnh
    if (this.signal === 'nguy') this.risk += d / R.matTim.biNhinGiay;
    else if (this.signal === 'thuong') this.risk += d / R.matTim.toTiengGiay;
    else if (this.signal === 'cho') this.risk += d / R.matTim.toTiengGiay / 2;   // xả sớm một chút thì châm chước
    else if (safe) this.risk = Math.max(0, this.risk - R.matTim.nguoiMoiGiay * d);
    if (this.risk >= 1 && !this.immune) {
      this.hearts--;
      this.risk = 0;
      this.immune = R.matTim.mienGiay;
      this.locked = true;
      this.releasing = false;
      this.blameRow = 0;
      out.push({ type: 'caught', who: this.watchers[0] || null });
    }
  }

  endRelease(out) {
    this.releasing = false;
    if (this.amount < 4 || this.safeTime < 0.25) return;
    const blamed = this.best === this.rules.diem.doToi;
    if (blamed) {
      this.blamed++;
      this.blameTime = 2;
      if (++this.blameRow >= this.rules.chuNguGat.doToiThiThuc) {
        this.blameRow = 0;
        this.awake = this.rules.chuNguGat.thucTrongGiay;
        out.push({ type: 'wake' });
      }
    }
    out.push({ type: 'release', blamed });
  }
}
