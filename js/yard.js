import { t } from './tieng.js';
// Vườn và địa hình: lát đường, đào nước, bắc cầu, đắp đồi, bày đồ ngoài trời.
// dat: { số ô: mã }. 1 đường đất, 2 gạch, 3 đá, 4 sàn gỗ, 5 nước đào, 6 cầu, 7 đến 9 là đồi cao một đến ba nấc.
import { ITEMS, FOLK } from './data.js';
import { N, HOUSES, key } from './island.js';
export const isTree = (p) => ITEMS[p.id].kind === 'fruit';
export const size = (f) => { const [w, d] = ITEMS[f.id].s; return f.r & 1 ? [d, w] : [w, d]; };
export const BRUSH = { 1: { name: t`Đường đất`, cost: 10 }, 2: { name: t`Gạch`, cost: 20 }, 3: { name: t`Đá`, cost: 20 }, 4: { name: t`Sàn gỗ`, cost: 20 }, 5: { name: t`Đào nước`, cost: 50 }, 6: { name: t`Bắc cầu`, cost: 150 }, 7: { name: t`Đắp đồi`, cost: 50 }, 0: { name: t`San lại`, cost: 0 } };
export const STEP = 0.42, MAX = { dat: 900, san: 200 }; // STEP: mỗi nấc đồi cao bao nhiêu
export const PLOTS = ['meo', 'nghe', 'ech'], MOVERS = FOLK.filter((v) => !v.shop).map((v) => v.id), LOTS = 3; // ba căn có sẵn và tối đa ba lô mời thêm
const AROUND = [-1, 0, 1].flatMap((j) => [-1, 0, 1].map((i) => [i, j])), inside = (x, y) => Number.isInteger(x) && Number.isInteger(y) && x > 0 && y > 0 && x < N - 1 && y < N - 1;

export class Yard {
  landscape(dat, san) { // dựng lại từ bản lưu hoặc từ chủ đảo gửi sang: cái gì sai luật thì bỏ
    const { isle } = this; isle.raw ??= Uint8Array.from(isle.tile); isle.pond0 ??= isle.pond; isle.tile.set(isle.raw); this.d.dat = {}; this.d.san = []; this.blk = new Set(); this.hills = 0;
    isle.pond = (x, z) => Math.max(isle.pond0(x, z), this.dug(x, z));
    if (dat && typeof dat === 'object') { let n = 0; for (const [k, c] of Object.entries(dat)) { const x = k % N, y = (k / N) | 0; if (n < MAX.dat && Number.isInteger(c) && c > 0 && c < 10 && inside(x, y) && this.ground(x, y, c)) { this.d.dat[+k] = c; n++; this.retile(+k); } } }
    for (const f of Array.isArray(san) ? san.slice(0, MAX.san) : []) { if (!f || typeof f !== 'object') continue; const q = { id: f.id, x: f.x, y: f.y, r: f.r & 3 }; if (ITEMS[q.id]?.lot) q.v = MOVERS.includes(f.v) && !this.lives(f.v) ? f.v : ''; if (typeof q.id === 'string' && Object.hasOwn(ITEMS, q.id) && ITEMS[q.id].kind === 'furn' && this.fitsOut(q)) { this.d.san.push(q); this.block(); } }
    this.rev++;
  }
  // ----- ai đang ở đâu
  get lots() { return this.d.san.filter((f) => ITEMS[f.id].lot); }
  get homes() { if (this.camp) return []; return [...PLOTS.map((k) => { const b = HOUSES.find((h) => h.id === k); return { key: k, id: this.d.dan[k], x: b.x, y: b.y, door: b.door }; }), ...this.lots.map((f) => ({ f, id: f.v, x: f.x, y: f.y, door: [f.x, f.y + 2] }))]; }
  get folks() { const at = (id) => FOLK.find((v) => v.id === id); if (this.camp) return [at(this.camp)]; return [at('co'), at('tam'), ...this.homes.filter((h) => h.id).map((h) => at(h.id))]; } // dân đang ở đảo, hai chủ tiệm luôn đứng đầu
  lives(id) { return Object.values(this.d.dan).includes(id) || this.d.san.some((f) => f.v === id); }
  settle(dan) { this.d.dan = {}; for (const k of PLOTS) { const id = dan?.[k]; this.d.dan[k] = MOVERS.includes(id) && !Object.values(this.d.dan).includes(id) ? id : ''; } for (const k of PLOTS) if (!this.d.dan[k]) this.d.dan[k] = [k, ...MOVERS].find((id) => !Object.values(this.d.dan).includes(id)); }
  code(x, y) { return this.d.dat[key(x, y)] ?? 0; }
  level(x, y) { const c = this.code(x, y); return c > 6 ? c - 6 : 0; }
  retile(k) { const c = this.d.dat[k] ?? 0; this.isle.tile[k] = c === 5 ? 0 : c === 6 ? 3 : this.isle.raw[k]; this.hills = 0; for (const i in this.d.dat) if (this.d.dat[i] > 6) this.hills++; }
  native(x, y) { return this.isle.raw[key(x, y)] === 0 && this.isle.pond0(x, y) > -0.5; } // mặt ao có sẵn
  dug(x, z) { // phần nước tự đào, trộn mượt giữa các ô cho bờ tròn trịa
    const i = Math.floor(x), j = Math.floor(z), u = x - i, v = z - j, s = u * u * (3 - 2 * u), t = v * v * (3 - 2 * v); let any = false, sum = 0;
    for (const [a, b, w] of [[i, j, (1 - s) * (1 - t)], [i + 1, j, s * (1 - t)], [i, j + 1, (1 - s) * t], [i + 1, j + 1, s * t]]) { if (!inside(a, b)) continue; const c = this.code(a, b), mine = (c === 5 || c === 6) && this.isle.raw[key(a, b)]; if (mine) any = true; if (mine || this.isle.raw[key(a, b)] === 0) sum += w; }
    return any ? (sum - 0.5) * 2.4 : -9;
  }
  high(x, z) { // độ cao mặt đất, dốc thoai thoải giữa các ô
    if (!this.hills) return 0; const i = Math.floor(x), j = Math.floor(z), u = x - i, v = z - j, l = (a, b) => (a < 0 || b < 0 || a >= N || b >= N ? 0 : this.level(a, b));
    return STEP * ((l(i, j) * (1 - u) + l(i + 1, j) * u) * (1 - v) + (l(i, j + 1) * (1 - u) + l(i + 1, j + 1) * u) * v);
  }
  keep(x, y) { return this.lots.some((f) => f.x === x && (y === f.y + 2 || y === f.y + 3)) || this.isle.houses.some((h, i) => (Math.abs(h.door[0] - x) < 1 && (y === h.door[1] || y === h.door[1] + 1)) || (!i && x === h.door[0] + 3 && Math.abs(y - h.door[1] - 1) < 2)) || (x === this.isle.dock.x && y >= this.isle.dock.y0 - 2); } // trước cửa nhà, lối ra bến: luôn để trống
  ground(x, y, c) { // nền đất có cho làm kiểu này không, chưa xét tới đồ đạc và lối đi
    const k = key(x, y), raw = this.isle.raw[k]; if (this.isle.solid[k] || raw === 3) return false;
    if (c === 6) return this.native(x, y) || raw > 0; if (!raw) return false; if (c < 5) return !(c && this.keep(x, y) && raw !== 2);
    if (this.keep(x, y)) return false; if (c === 5) return true;
    return raw === 2 && AROUND.every(([i, j]) => { const q = key(x + i, y + j), o = this.d.dat[q]; return !this.isle.solid[q] && this.isle.raw[q] === 2 && o !== 5 && o !== 6; });
  }
  reach(at = []) { // từ cửa nhà mình phải đi tới được mọi cửa, bến tàu và chỗ đang đứng
    const seen = new Uint8Array(N * N), { dock, houses } = this.isle, [a, b] = houses[0]?.door ?? [dock.x, dock.y0], q = [[a, b]]; seen[key(a, b)] = 1;
    for (let i = 0; i < q.length; i++) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const x = q[i][0] + dx, y = q[i][1] + dy; if (this.open(x, y) && !seen[key(x, y)]) { seen[key(x, y)] = 1; q.push([x, y]); } }
    return [...houses.map((h) => h.door), ...this.lots.map((f) => [f.x, f.y + 2]), [this.isle.dock.x, this.broken ? this.isle.dock.y0 : this.isle.dock.y1 - 1], ...at].every(([x, y]) => seen[key(x, y)]);
  }
  brush(x, y, c, stand = []) { // quệt một ô; trả về câu báo nếu không làm được, null nếu xong, '' nếu ô đó vốn đã vậy
    if (!inside(x, y)) return t`Ra ngoài rìa đảo rồi.`; const k = key(x, y), old = this.d.dat[k] ?? 0, p = this.taken.get(k), on = stand.some((s) => s[0] === x && s[1] === y); let to = c;
    if (c === 0) { if (!old) return ''; to = old > 7 ? old - 1 : old === 6 && this.isle.raw[k] ? 5 : 0; }
    else if (c === 7) { if (old > 8) return t`Đồi cao nhất rồi.`; if (old && old < 7) return t`San lại ô này trước đã.`; to = old ? old + 1 : 7; }
    else if (c === 6) { if (!(old === 5 || (!old && this.native(x, y)))) return old === 6 ? '' : t`Cầu thì bắc trên mặt nước nhé.`; }
    else if (old === c) return ''; else if (old > 4) return t`San lại ô này trước đã.`;
    if (c && !this.ground(x, y, to)) return t`Chỗ này không làm được.`;
    if (to > 7 || (c === 0 && old > 6)) { const lv = to > 6 ? to - 6 : 0; for (const [i, j] of AROUND) if ((i || j) && Math.abs(this.level(x + i, y + j) - lv) > 2) return lv > this.level(x, y) ? t`Đắp rộng chân đồi ra đã rồi mới lên cao được.` : t`San từ trên đỉnh xuống nhé.`; }
    if (to < 7 && c && p) return t`Nhổ cây ở đây trước đã.`; if (to === 5 && (on || this.blk.has(k) || this.d.san.some((f) => this.covers(f, x, y)))) return on ? t`Có người đang đứng đó.` : t`Dời đồ ở đây trước đã.`;
    if (c && this.marks?.some((m) => m.x === x && m.y === y)) return t`Đào chỗ có dấu chéo trước đã.`;
    const cost = BRUSH[c].cost; if (this.d.coins < cost) return t`Hết xu rồi.`; if (!old && Object.keys(this.d.dat).length >= MAX.dat) return t`Đảo sửa nhiều lắm rồi, san bớt chỗ cũ nhé.`;
    if (to) this.d.dat[k] = to; else delete this.d.dat[k]; this.retile(k);
    if ((to === 5 || old === 6) && !this.reach(stand)) { if (old) this.d.dat[k] = old; else delete this.d.dat[k]; this.retile(k); return t`Làm vậy là bít mất lối đi.`; }
    this.d.coins -= cost; this.rev++; return null;
  }

  // ----- đồ bày ngoài trời
  covers(f, x, y) { const [w, d] = size(f); return x >= f.x && x < f.x + w && y >= f.y && y < f.y + d; }
  block() { this.blk.clear(); for (const f of this.d.san) { const it = ITEMS[f.id]; if (it.flat || it.pass) continue; const [w, d] = size(f); for (let j = 0; j < d; j++) for (let i = 0; i < w; i++) this.blk.add(key(f.x + i, f.y + j)); } }
  fitsOut(f, except = null, stand = null) { // stand: chỗ mọi người đang đứng; có nó thì xét luôn cả lối đi
    if (!inside(f.x, f.y)) return false; const [w, d] = size(f), it = ITEMS[f.id], solid = !it.flat && !it.pass; if (it.lot && (!except || except.id !== f.id) && this.lots.length >= LOTS) return false; if (!inside(f.x + w - 1, f.y + d - 1)) return false; const lv = this.level(f.x, f.y);
    for (let j = 0; j < d; j++) for (let i = 0; i < w; i++) { const x = f.x + i, y = f.y + j, k = key(x, y), t = this.isle.tile[k]; if ((t !== 1 && t !== 2) || this.isle.solid[k] || this.taken.has(k) || this.level(x, y) !== lv || (solid && this.keep(x, y)) || this.marks?.some((m) => m.x === x && m.y === y) || (solid && stand?.some((s) => s[0] === x && s[1] === y))) return false; }
    if (this.d.san.some((o) => { if (o === except || !!ITEMS[o.id].flat !== !!it.flat) return false; const [a, b] = size(o); return f.x < o.x + a && o.x < f.x + w && f.y < o.y + b && o.y < f.y + d; })) return false;
    if (it.lot && this.d.san.some((o) => o !== except && !ITEMS[o.id].flat && !ITEMS[o.id].pass && this.covers(o, f.x, f.y + 2))) return false;
    if (!solid || !stand) return true; const old = this.d.san, bar = this.blk; this.d.san = [...old.filter((o) => o !== except), f]; this.blk = new Set(); this.block(); const ok = this.reach(stand); this.d.san = old; this.blk = bar; return ok;
  }
  putOut(id, x, y, stand) { // đặt vào chỗ trống gần nhất
    if (ITEMS[id]?.kind !== 'furn' || this.d.san.length >= MAX.san || !this.has(id)) return null; const spots = []; for (let j = -6; j <= 6; j++) for (let i = -6; i <= 6; i++) spots.push([Math.hypot(i, j), x + i, y + j]);
    for (const [, a, b] of spots.sort((p, q) => p[0] - q[0])) { const f = { id, x: a, y: b, r: 0, ...(ITEMS[id].lot ? { v: '' } : {}) }; if (this.fitsOut(f) && this.fitsOut(f, null, stand)) { this.take(id); this.d.san.push(f); this.moved(); return f; } } return null;
  }
  moved() { this.block(); this.rev++; this.save(); }
  moveOut(f, x, y, stand) { const q = { ...f, x, y }; if (!this.fitsOut(q, f, stand)) return false; f.x = x; f.y = y; this.moved(); return true; }
  turnOut(f, stand) { for (const n of [1, 2]) for (const [i, j] of [[0, 0], [-1, 0], [0, -1], [1, 0], [0, 1]]) { const q = { ...f, r: (f.r + n) & 3, x: f.x + i, y: f.y + j }; if (this.fitsOut(q, f, stand)) { Object.assign(f, q); this.moved(); return true; } } return false; }
  stowOut(f) { const i = this.d.san.indexOf(f); if (i < 0 || f.v) return false; this.d.san.splice(i, 1); this.add(f.id); this.moved(); return true; }
}
