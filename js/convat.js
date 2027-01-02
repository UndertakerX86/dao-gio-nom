// Cá, bọ, sinh vật biển, dân đảo, khách ghé, thú nuôi dựng bằng Blender (xem blender/). Mỗi con chỉ được bung ra lúc cần vẽ.
import { CON } from './luoi.js';
import { NGUOI } from './nguoi.js';
import { MON as LUOI } from './mon.js';
import { of, ITEMS } from './data.js';
const lin = Array.from({ length: 128 }, (_, i) => { const c = i / 127; return c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4; });
const so = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16) / 255), ra = (v) => (v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4);
function to(k, c1, c2 = c1) { // đồ của người chơi đổi màu được: kênh đỏ là độ sáng, lục chia đỏ là phần màu một, còn lại màu hai
  const a = so(c1), b = so(c2), o = new Array(k.length); for (let j = 0; j < k.length; j += 3) { const s = k[j] / 127 / .94, t = k[j] ? k[j + 1] / k[j] : 0; for (const x of [0, 1, 2]) o[j + x] = ra(Math.min(1, (b[x] + (a[x] - b[x]) * t) * s)); } return o;
}
function con(s, han, mau) { // han: gộp pháp tuyến các đỉnh trùng chỗ, cho ranh màu không hằn nếp
  s = atob(s); let at = 0;
  const num = () => { let v = 0, k = 1, b; do { b = s.charCodeAt(at++); v += (b & 127) * k; k *= 128; } while (b > 127); return v % 2 ? -(v + 1) / 2 : v / 2; };
  const nv = num(), nf = num(), q = num() / 1e7, run = (n, step) => { const a = new Array(n); for (let j = 0; j < n; j++) a[j] = num() + (j >= step ? a[j - step] : 0); return a; };
  const o = run(nv * 3, 3), p = o.map((v) => v * q), mat = run(nv * 3, 3), k = mau ? to(mat, ...mau) : mat.map((v) => lin[v]), i = run(nf * 3, 1), n = new Array(nv * 3).fill(0);
  for (let t = 0; t < i.length; t += 3) {
    const [a, b, c] = [i[t] * 3, i[t + 1] * 3, i[t + 2] * 3], ux = p[b] - p[a], uy = p[b + 1] - p[a + 1], uz = p[b + 2] - p[a + 2], vx = p[c] - p[a], vy = p[c + 1] - p[a + 1], vz = p[c + 2] - p[a + 2];
    const x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx; for (const e of [a, b, c]) { n[e] += x; n[e + 1] += y; n[e + 2] += z; }
  }
  if (han) {
    const m = new Map(), nha = []; for (let e = 0; e < o.length; e += 3) { const key = (o[e] * 8192 + o[e + 1]) * 8192 + o[e + 2], g = m.get(key) ?? e; m.set(key, g); nha.push(g); if (g !== e) for (const x of [0, 1, 2]) n[g + x] += n[e + x]; }
    nha.forEach((g, i) => { for (const x of [0, 1, 2]) n[i * 3 + x] = n[g + x]; });
  }
  for (let e = 0; e < n.length; e += 3) { const l = Math.hypot(n[e], n[e + 1], n[e + 2]) || 1; n[e] /= l; n[e + 1] /= l; n[e + 2] /= l; }
  return { p, n, k, i };
}
export const lazy = (ids, f = (id) => con(CON[id])) => Object.defineProperties({}, Object.fromEntries(ids.map((id) => [id, { enumerable: true, get: () => f(id) }])));
// Đồ vật: mỗi khối tên "món/gN", N là kiểu bề mặt (xem blender/mon.py), đổi sang số mà bộ tô màu trong view.js hiểu
const BE = { 3: 3, 5: 5, 6: 6, 7: 7, 8: 2, 9: 8 }, KHOI = {}; for (const k of Object.keys(LUOI)) (KHOI[k.split('/')[0]] ??= []).push(k);
export const mon = (id) => KHOI[id].map((k) => Object.assign(con(LUOI[k]), { finish: BE[k.at(-1)] ?? 0 }));
const TEN = { tre: 'mtre', oc: 'moc', so: 'mso', sao: 'msao' }; // trong Blender mấy tên này đã là tên đồ nghề
export const MON = lazy(Object.keys(ITEMS).filter((id) => KHOI[TEN[id] ?? id]), (id) => mon(TEN[id] ?? id)), TOOLS = lazy(['vot', 'xeng', 'bua'], (id) => mon('t' + id));
export const FISH = lazy(of('fish')), BUGS = lazy(of('bug')), SEA = lazy(of('lan'));
// Dân đảo và khách: dau, mu (bỏ ra khi được tặng mũ), mat (chớp được), than (tay, đuôi), ao (cởi ra khi được tặng áo), ct và cp (chân hai bên)
export const nhom = (id, ten, o, ...mau) => NGUOI[`${id}/${ten}`] ? [Object.assign(con(NGUOI[`${id}/${ten}`], true, mau[0] && mau), o)] : [];
const nguoi = (id) => ({ body: [nhom(id, 'dau'), nhom(id, 'mu', { mu: true }), nhom(id, 'than'), nhom(id, 'ao', { vest: true }), nhom(id, 'mat', { eye: true })].flat(), feet: [nhom(id, 'cp'), nhom(id, 'ct')] });
export const FOLKS = lazy(['meo', 'nghe', 'ech', 'co', 'tam', 'tep', 'sim', 'gung', 'buoi', 'lua'], nguoi), GUESTS = lazy(['ac', 'veo', 'de', 'lung', 'sen'], nguoi), HEAD = (id) => [nhom(id, 'dau'), nhom(id, 'mu'), nhom(id, 'mat')].flat();
// Thú nuôi: y là tầm mắt, legs là khớp từng chân, duoi là chỗ gắn đuôi
const bon = (x, y, z, xs = x, zs) => [[x, y, z], [-x, y, z], [xs, y, zs], [-xs, y, zs]], hai = (x, y) => [[x, y, 0], [-x, y, 0]];
export const CRITTERS = { ga: { y: .31, legs: hai(.065, .07) }, cho: { y: .36, legs: bon(.075, .12, .03, .075, -.20), duoi: [0, .25, -.25] }, vit: { y: .37, legs: hai(.068, .072) }, miu: { y: .35, legs: bon(.062, .12, .02, .062, -.19), duoi: [0, .23, -.24] }, heo: { y: .33, legs: bon(.088, .11, .03, .088, -.18), duoi: [0, .23, -.255] }, rua: { y: .245, legs: bon(.14, .085, .10, .13, -.21), duoi: [0, .09, -.26] } };
for (const [id, c] of Object.entries(CRITTERS)) Object.defineProperties(c, { body: { get: () => [nhom(id, 'than'), nhom(id, 'dau'), nhom(id, 'mat', { eye: true })].flat() }, leg: { get: () => nhom(id, 'chan') }, tail: { get: () => nhom(id, 'duoi') } });
