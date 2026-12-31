// Nhịp khung hình: tự nhận ra màn 60, 90 hay 120Hz, chia đều bước đi theo nhịp đó, và báo khi máy theo không kịp.
export class Pace {
  constructor() { this.step = 0; this.w = []; this.late = 0; this.done = false; this.poor = false; this.trial = 0; }
  even(ms) { const s = this.step, n = Math.round(ms / s); return s && n && Math.abs(ms - n * s) < s * 0.3 ? n * s : ms; } // đồng hồ của trình duyệt làm tròn từng mili giây nên bước đi bị so le; nắn về đúng nhịp
  add(ms) { // trả về 'down': nên giảm nét, 'back': giảm rồi mà không đỡ, trả lại
    const w = this.w; if (ms > 120) { w.length = 0; return ''; } if (w.push(ms) < 60) return '';
    const s = [...w].sort((a, b) => a - b), low = s[6], near = w.filter((v) => v < low * 1.4), beat = near.reduce((a, b) => a + b, 0) / near.length, mean = w.reduce((a, b) => a + b, 0) / 60; w.length = 0;
    if (!this.step || beat < this.step * 1.1) this.step = beat; if (this.done) { if (beat > this.step * 1.4) this.step = beat; return ''; }
    if (this.trial) { const worse = mean > this.trial * 0.92; if (this.skip) { this.skip = false; return ''; } this.trial = 0; if (worse) { this.done = true; return 'back'; } }
    this.late = mean > this.step * 1.12 ? this.late + 1 : 0; if (this.late < 3) return '';
    this.late = 0; this.poor = mean > 21; this.trial = mean; this.skip = true; return 'down';
  }
}
