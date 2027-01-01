// Âm thanh tự tổng hợp, không có tệp âm nào.
let ctx = null, master = null, noiseBuf = null;
import { songAt, playBar } from './music.js';
export const sound = { on: true, music: true, vol: 2 };
const loud = () => 0.55 * [0, 0.4, 1, 1.7][sound.vol];
export function volume(v) { sound.vol = v; if (master) master.gain.value = loud(); }

export function unlock() { // phải gọi trong thao tác của người chơi
  if (!sound.on) return;
  try {
    if (!ctx) {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      master = ctx.createGain(); master.gain.value = loud(); master.connect(ctx.destination);
      noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
      const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    if (ctx.state !== 'running') ctx.resume().catch(() => {});
  } catch { /* không có âm vẫn chơi được */ }
}
export function hush() { ctx?.suspend().catch(() => {}); }

function env(dur, peak, delay) {
  const g = ctx.createGain(), t = ctx.currentTime + delay;
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(peak, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  g.connect(master); return [g, t];
}
function tone(type, a, b, dur, peak, delay = 0) {
  const [g, t] = env(dur, peak, delay), o = ctx.createOscillator();
  o.type = type; o.frequency.setValueAtTime(a, t); o.frequency.exponentialRampToValueAtTime(b, t + dur);
  o.connect(g); o.start(t); o.stop(t + dur + 0.02);
}
function noise(kind, a, b, dur, peak, delay = 0, q = 0.8) {
  const [g, t] = env(dur, peak, delay), s = ctx.createBufferSource(), f = ctx.createBiquadFilter();
  s.buffer = noiseBuf; f.type = kind; f.Q.value = q;
  f.frequency.setValueAtTime(a, t); f.frequency.exponentialRampToValueAtTime(b, t + dur);
  s.connect(f); f.connect(g); s.start(t, Math.random() * 0.4); s.stop(t + dur + 0.02);
}
const FX = {
  step: (sand) => noise('lowpass', sand ? 1100 : 620, 400, 0.05, 0.035),
  tap: () => tone('sine', 610, 440, 0.05, 0.05),
  open: () => { tone('sine', 420, 640, 0.09, 0.06); noise('highpass', 2400, 1800, 0.06, 0.02); },
  close: () => tone('sine', 560, 380, 0.08, 0.05),
  shake: () => { for (let i = 0; i < 4; i++) noise('bandpass', 1900, 1200, 0.10, 0.07, i * 0.11); [0.42, 0.52, 0.62].forEach((t) => tone('sine', 260, 170, 0.08, 0.10, t)); },
  pick: () => { tone('triangle', 620, 930, 0.09, 0.09); tone('triangle', 930, 1240, 0.10, 0.07, 0.07); },
  plant: () => { noise('lowpass', 600, 300, 0.14, 0.12); tone('sine', 330, 495, 0.16, 0.07, 0.14); },
  coin: () => { tone('sine', 1180, 1180, 0.09, 0.09); tone('sine', 1570, 1570, 0.22, 0.09, 0.07); },
  cast: () => noise('bandpass', 700, 2200, 0.24, 0.06),
  plop: () => { tone('sine', 420, 180, 0.12, 0.10); noise('lowpass', 1500, 500, 0.12, 0.05); },
  nibble: () => tone('sine', 330, 250, 0.07, 0.07),
  bite: () => { noise('lowpass', 2600, 500, 0.30, 0.14); tone('sine', 300, 120, 0.18, 0.14); tone('square', 880, 880, 0.09, 0.04, 0.02); },
  miss: () => { tone('triangle', 392, 370, 0.16, 0.08); tone('triangle', 311, 262, 0.30, 0.08, 0.16); },
  win: () => [523, 659, 784, 1047].forEach((f, i) => { tone('triangle', f, f, 0.26, 0.09, i * 0.10); tone('sine', f * 2, f * 2, 0.20, 0.025, i * 0.10); }),
  star: () => [1760, 2217, 2637, 3520].forEach((f, i) => tone('sine', f, f * 0.98, 0.5, 0.035, i * 0.07)),
  door: () => { noise('lowpass', 500, 300, 0.12, 0.10); [880, 1175].forEach((f, i) => tone('sine', f, f, 0.35, 0.05, 0.08 + i * 0.09)); },
  clap: () => { for (let i = 0; i < 6; i++) noise('bandpass', 1500, 900, 0.05, 0.10, i * 0.18); },
  put: () => { tone('sine', 190, 120, 0.09, 0.14); noise('lowpass', 900, 500, 0.05, 0.05); },
  talk: ([p, code]) => tone('triangle', (300 + (code % 9) * 26) * p, (290 + (code % 7) * 30) * p, 0.055, 0.05),
};
export function play(name, arg) {
  if (!sound.on || !ctx || ctx.state !== 'running') return;
  FX[name](arg);
}

// Chỉ đặt lại âm lượng khi nó đổi thật: đặt đi đặt lại nhiều lần mỗi giây thì hàng lệnh dài mãi ra, chơi càng lâu càng nặng
function glide(p, v, tau) { if (p.want !== undefined && Math.abs(p.want - v) < 0.004) return; p.want = v; p.cancelScheduledValues(ctx.currentTime); p.setTargetAtTime(v, ctx.currentTime, tau); }

// Nhạc nền: xếp trước từng ô nhịp, đổi bài theo giờ khi hết câu
let band = null, song = null, bar = 0, next = 0;
export function music(hour) {
  if (!ctx || ctx.state !== 'running') return;
  if (!band) { band = ctx.createGain(); band.gain.value = 0; band.connect(master); } glide(band.gain, sound.on && sound.music ? 0.55 : 0, 0.5);
  if (!sound.on || !sound.music) { song = null; return; }
  const now = songAt(hour); if (!song || (song !== now && (bar % 4 === 0 || hour === 'hoi'))) { song = now; bar = 0; } if (next < ctx.currentTime) next = ctx.currentTime + 0.25;
  while (next < ctx.currentTime + 0.5) next += playBar(ctx, band, song, bar++, next);
}

// Tiếng mưa: trong nhà thì nghe đục và nhỏ
let drip = null, pipe = null;
export function rain(level, inside) {
  if (!sound.on || !ctx || ctx.state !== 'running' || (!drip && !level)) return;
  if (!drip) { const s = ctx.createBufferSource(); pipe = ctx.createBiquadFilter(); pipe.type = 'lowpass'; pipe.frequency.value = 5200; drip = ctx.createGain(); drip.gain.value = 0; s.buffer = noiseBuf; s.loop = true; s.playbackRate.value = 0.83; s.connect(pipe); pipe.connect(drip); drip.connect(master); s.start(); }
  glide(drip.gain, level * (inside ? 0.035 : 0.055), 0.8); glide(pipe.frequency, inside ? 900 : 5200, 0.2);
}

// Tiếng sóng rì rào, to dần khi tới gần biển
let sea = null;
export function waves(level) {
  if (!sound.on || !ctx || ctx.state !== 'running') return;
  if (!sea) { const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(); sea = ctx.createGain(); s.buffer = noiseBuf; s.loop = true; f.type = 'lowpass'; f.frequency.value = 520; sea.gain.value = 0; s.connect(f); f.connect(sea); const swell = ctx.createGain(), lfo = ctx.createOscillator(), deep = ctx.createGain(); swell.gain.value = 0.05; lfo.frequency.value = 0.12; deep.gain.value = 0.035; lfo.connect(deep); deep.connect(swell.gain); sea.connect(swell); swell.connect(master); s.start(); lfo.start(); }
  glide(sea.gain, Math.round(level * 20) / 20, 0.4);
}
