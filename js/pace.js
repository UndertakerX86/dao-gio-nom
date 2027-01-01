// Nhịp khung hình: tự nhận ra màn 60, 90 hay 120Hz, chia đều bước đi theo nhịp đó, và hạ dần độ nặng khi máy theo không kịp.
// Theo dõi suốt cả buổi chơi, vì điện thoại nóng lên thì chậm dần chứ không chậm ngay từ đầu.
export class Pace {
  constructor() { this.step = 0; this.w = []; this.late = 0; this.level = 0; this.from = 0; this.trial = 0; this.rest = 0; this.wait = 40; } // level: 0 nét nhất, 4 nhẹ nhất
  even(ms) { const s = this.step, n = Math.round(ms / s); return s && n && Math.abs(ms - n * s) < s * 0.3 ? n * s : ms; } // đồng hồ của trình duyệt làm tròn từng mili giây nên bước đi bị so le; nắn về đúng nhịp
  add(ms) { // trả về true khi level vừa đổi
    const w = this.w; if (ms > 120) { w.length = 0; return false; } if (w.push(ms) < 60) return false;
    const s = [...w].sort((a, b) => a - b), low = s[6], near = w.filter((v) => v < low * 1.4), beat = near.reduce((a, b) => a + b, 0) / near.length, mean = w.reduce((a, b) => a + b, 0) / 60; w.length = 0;
    if (!this.step || beat < this.step * 1.1) this.step = beat; if (this.skip) return this.skip = false; // khung ngay sau lúc đổi hay khựng, không tính
    if (this.trial) {
      if (mean < this.trial * 0.92) this.trial = 0; // nhẹ hơn thì mượt hơn: giữ
      else if (this.level < Math.min(4, this.from + 2)) return this.go(this.level + 1);
      else { this.trial = 0; this.rest = this.wait; this.wait *= 2; if (beat > this.step * 1.4) this.step = beat; return this.go(this.from); } // hạ hai nấc không đỡ là do máy tự ép nhịp (tiết kiệm pin): trả lại độ nét
    }
    if (this.rest) { this.rest--; if (beat > this.step * 1.4) this.step = beat; return false; }
    this.late = mean > this.step * 1.12 ? this.late + 1 : 0; if (this.late < 3 || this.level >= (mean > 21 ? 4 : 3)) return false;
    this.late = 0; this.trial = mean; this.from = this.level; return this.go(this.level + 1);
  }
  go(level) { this.level = level; return this.skip = true; }
}
