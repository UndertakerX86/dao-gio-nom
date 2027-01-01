// Nhịp khung hình: tự nhận ra màn 60, 90 hay 120Hz và giữ nhịp ĐỀU. Máy đuối (thường là nóng lên sau vài chục giây) thì hạ một lần cho dứt,
// vì mỗi lần đổi độ nét là một cú khựng, và 60 khung đều nhìn mượt hơn 90 khung lúc nhanh lúc chậm.
const SIZE = 40, LATE = 1.1, HZ = [60, 90, 120, 144, 165, 240];
const nice = (ms, steady = true) => { const h = HZ.find((h) => Math.abs(ms * h / 1000 - 1) < 0.06) ?? (!steady && ms > 8.3 && ms < 10.5 && 120); return h ? 1000 / h : ms; }; // iPhone làm tròn đồng hồ về từng mili giây: màn 120Hz đọc ra 8 ms, tưởng là 125Hz; khung ra không đều thì trung bình lại thành 106Hz
export class Pace {
  constructor() { this.step = 0; this.div = 1; this.level = 0; this.rung = 0; this.w = []; this.late = 0; this.trial = 0; this.from = 0; this.rest = 0; this.wait = 60; this.cap = true; this.fixed = -1; this.back = this.calm = 0; this.again = 45; this.load = 1; } // cap: màn 120Hz vẫn vẽ 60 khung cho máy mát; fixed: người chơi tự chọn mức hình // step: nhịp màn hình; div: mấy nhịp vẽ một khung; level: 0 nét nhất, 2 nhẹ nhất
  get fast() { return this.step < 10 && !this.cap; } // màn 90, 120Hz và người chơi muốn chạy hết cỡ: bớt nét dần hai nấc trước, không được mới về 60
  get rungs() { return this.fast ? [[0, 1], [1, 1], [3, 1], [0, 2], [1, 2], [2, 2], [2, 3]] : this.step < 10 ? [[0, 1], [0, 2], [1, 2], [2, 2], [2, 3]] : [[0, 1], [1, 1], [2, 1], [2, 2]]; } // bậc cuối: nhẹ nhất rồi mà vẫn đuối thì vẽ thưa nhưng đều
  skip(ms) { return this.div > 1 && ms < (this.div - 0.6) * this.step; } // chưa tới lượt vẽ
  even(ms) { const s = this.step, n = Math.round(ms / s); return s && n && Math.abs(ms - n * s) < s * 0.3 ? n * s : ms; } // đồng hồ của trình duyệt làm tròn từng mili giây nên bước đi bị so le; nắn về đúng nhịp
  add(ms) { // trả về true khi vừa đổi bậc
    const w = this.w; if (ms > 120) { w.length = 0; return false; } if (w.push(ms) < SIZE) return false;
    if (this.fixed >= 0) return this.hold(w);
    const s = [...w].sort((a, b) => a - b), low = s[4], near = w.filter((v) => v < low * 1.4), steady = s[SIZE - 5] < low * 1.25, beat = nice(near.reduce((a, b) => a + b, 0) / near.length, steady), mean = w.reduce((a, b) => a + b * b, 0) / SIZE / (this.step * this.div || beat); w.length = 0; // bình phương để vài khung khựng lẻ cũng lộ ra, trung bình thường thì bị các khung đều che mất
    if (!this.step) this.step = steady ? beat : Math.max(beat, 1000 / 120); else if ((steady || beat === 1000 / 120) && this.div < 2 && beat < this.step && near.length > 9) this.step = beat; // Safari lỡ nhịp thì gọi bù ngay, khoảng cách dài ngắn xen nhau: lấy khúc ngắn làm nhịp màn hình là sai
    if (this.cap && this.step < 10 && !this.rung) return this.go(1); if (this.hush) return this.hush = false; // khung ngay sau lúc đổi hay khựng, không tính
    const goal = this.step * this.div, R = this.rungs, floor = R.length - 2, top = this.fast && this.div < 2, ok = mean <= goal * (top ? this.rung === 2 ? 2 : 1.15 : LATE) || top && this.rung > 0 && low < 13.6 && steady, // ở 120, 1.15 là cứ 20 khung lỡ một, 2 là cứ 3 khung lỡ một (chừng 90 khung): hết chỗ bớt nét rồi thì vẫn hơn hẳn 60. // iPhone có lúc chạy đều 80 nhịp: đều thì vẫn mượt hơn 60, giữ luôn
       drop = top ? this.rung + 1 : floor; this.load = mean / goal;
    if (this.back) { // đang thử lên lại 120: trụ được thì ở luôn, không thì về ngay chỗ cũ, lần sau đợi lâu hơn
      if (ok) { this.late = 0; if (++this.calm > 24) this.back = this.calm = 0; return false; }
      if (++this.late < 3) return false; const to = this.back; this.back = this.calm = this.late = 0; this.again *= 2; return this.go(to);
    }
    if (this.trial && !ok) {
      if (top && ++this.late < 3) return false; this.late = 0;
      if (this.rung < floor) return this.go(mean > goal * 1.8 ? drop : this.rung + 1);
      if (mean > this.trial * 0.85) { this.step = beat; this.trial = 0; this.rest = this.wait; this.wait *= 2; return this.go(Math.min(R[this.from][0], 1)); } // hạ hết mà không đỡ chút nào là do máy tự ép nhịp (tiết kiệm pin): theo nhịp đó, trả lại độ nét
    }
    if (ok && top && this.trial && mean > goal * 1.15 && mean > this.trial * 0.85) { this.trial = this.late = 0; this.rest = this.wait; this.wait *= 2; return this.go(0); } // bớt nét mà không nhanh thêm là nghẽn chỗ khác: trả lại độ nét, vẫn chạy 120
    if (ok) { this.trial = this.late = 0; if (this.rest) this.rest--; if (this.fast && this.rung > 0 && this.rung < 4 && ++this.calm >= this.again * (top ? 3 : 1)) { this.calm = 0; this.back = this.rung; return this.go(this.rung - 1); } return false; }
    if (this.rest) { this.rest--; return false; } if (!this.trial && ++this.late < (top ? 7 * this.step / beat : 3)) return false; // ở 120 một đợt đo chỉ 1/3 giây, mở một cái bảng cũng khựng cỡ đó nên đợi chừng 2 giây rồi mới hạ
    this.late = 0; if (this.rung >= floor) { this.trial = 0; return this.rung === floor && mean > goal * 1.56 && this.go(floor + 1); }
    this.trial = mean; this.from = this.rung; return this.go(R[this.rung + 1][1] === this.div && mean > goal * 1.8 ? drop : this.rung + 1);
  }
  hold(w) { const low = [...w].sort((a, b) => a - b)[4], was = this.div; w.length = 0; if (!this.step || this.div < 2) this.step = nice(low); this.div = this.cap && this.step < 10 ? 2 : 1; return this.div !== was; }
  go(rung) { this.rung = rung; [this.level, this.div] = this.rungs[rung]; return this.hush = true; }
}
