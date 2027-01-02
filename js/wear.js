import { t } from './tieng.js';
// Người chơi và quần áo. Mỗi món là một hàm trả về khối mới, vì khối bị nghiêng theo đầu sau khi ráp.
import { ITEMS, of } from './data.js';
import { nhom, mon } from './convat.js';
import { O, K, C, two, kid, tip } from './models.js';

export const SKIN = ['#FFE6D6', '#F6C9A0', '#DE9F6B', '#AD6C41', '#6F4429'], HAIR = ['#503138', '#2B2A33', '#8F5B39', '#DDA353', '#C65149', '#6A8CC2', '#E89AB2', '#DAD5CE'], EYES = ['#2B2A3A', '#8A4B26', '#23805F', '#2F63C4'], IRIS = ['#5B5470', '#B06A35', '#35A57D', '#4A86E8']; // IRIS: tròng mắt, sáng hơn nút chọn màu một chút
export const HAIRS = [t`Tóc bob`, t`Tóc ngắn`, t`Tóc dài`, t`Hai bím`, t`Đuôi ngựa`];

// ----- áo: thân dựng bằng Blender, tay áo và cổ tay dùng chung rồi tô theo màu từng áo
const TOP = { // [tay áo, cổ tay, tay ngắn]
  aobien: ['#2FA9B8', '#E8F6F4', true],
  aobo: ['#4B74AE', '#F3E4C2'],
  aogam: ['#C8323F', 'vang'],
  vayxoe: ['#F7B6DC', 'vang', true],
  aoba: ['aos', 'vang'],
  aosoc: ['co', 'do'],
  aodai: ['#F2B53C', '#E09A2B'],
  damhoa: ['#F28FAB', null, true],
  aomua: ['#FFC93C', '#EFAE22'],
  aothuy: ['trang', '#2F4E8C'],
  aophao: ['#F58A42', '#E8742F'],
  aolen: ['#5F9270', 'kem'],
  aoyem: ['co', 'do'],
};
const hex = (c) => C[c] ?? c, than = (id) => nhom(id, 'ao'), tay = ([c, cuff, short]) => [nhom('chi', short ? 'ngan' : 'dai', {}, hex(c)), cuff ? nhom('chi', short ? 'nganc' : 'daic', {}, hex(cuff)) : []];
const PANTS = { quanreu: ['#6E8255', '#54663F'], quantrang: ['#F4F1E8', 'bac'], quangam: ['#7A3FA0', 'vang'], quanlua: ['#F3A6BE', '#FFD9E4'], quanthe: ['#2F4E8C', 'trang'], quankem: ['kem', 'kem'], quanbo: ['cana', 'bac'], quandui: ['#C79B62', null], quantim: ['#7560A8', '#8F7BC4'] };

// ----- nón mũ: dựng quanh đầu đứng thẳng, ráp xong mới ngả ra sau cùng đầu
const LUOI = ['muluoi', 'mulen', 'mutaibeo', 'muech', 'mucaoboi', 'mudaubep', 'muhaitac', 'murong', 'mugai', 'murom', 'taimeo', 'taicao', 'taigau', 'taichuot', 'taitho', 'sungnghe', 'notoc'];
const MU = {
  ...Object.fromEntries(LUOI.map((id) => [id, () => nhom(id, 'mu')])),
  nonla: () => mon('nonla').map((p) => tip(p, 1, .22)), // vành trước hếch lên cho lộ mắt
  ...Object.fromEntries(['vuongmien', 'tainghe', 'vonghoa', 'lasen'].map((id) => [id, () => mon(id)])),
};

const PHU = Object.fromEntries(of('wear').filter((id) => ITEMS[id].slot === 'phu').map((id) => [id, () => mon(id)]));

const mean = (p) => { let y = 0; for (let i = 1; i < p.p.length; i += 3) y += p.p[i]; return y * 3 / p.p.length; };
const lean = (parts, angle = .27, from = .62) => { const all = parts.flat(Infinity); for (const p of all) if (mean(p) > from) tip(p, .8, angle); return all; };
const blind = (parts) => parts.flat(Infinity).map((p) => Object.assign(p, { eye: false })); // phần trắng, đen của mũ và kính không chớp theo mắt
export function dress(look) { // trả về các phần thân cho View ráp
  const top = TOP[look.ao], [c, cuff] = PANTS[look.quan], skin = SKIN[look.da], mu = look.mu, toc = 'toc' + look.toc, on = { eye: true };
  const head = [nhom('nv', 'da', {}, skin), nhom('nv', 'ma', {}, C.ma, skin), nhom('nv', 'mieng'), nhom('nv', 'mat', on), nhom('nv', 'trong', on, IRIS[look.mat], C.muc), nhom(toc, 'toc', {}, HAIR[look.mau]), nhom(toc, 'day'), !mu || mu === 'nonla' ? nhom(toc, 'hoa') : []].flat();
  for (const p of head) tip(p, .8, .27);
  return {
    body: [than(look.ao), head, look.phu ? blind(lean(PHU[look.phu](), .27, look.phu.startsWith('kinh') ? 0 : 9)) : [], mu ? blind(mu === 'nonla' ? MU.nonla() : lean(MU[mu](), .30)) : []],
    leg: [nhom('chi', cuff ? 'quan' : 'dui', {}, hex(c)), cuff ? nhom('chi', 'quanc', {}, hex(cuff)) : nhom('chi', 'bap', {}, skin), nhom('chi', 'giay')],
    arm: [tay(top), nhom('chi', 'tay', {}, skin)],
    rod: [K('god', .022, .012, 1.45, 0, 0, 0, null, 7), K('khan', .03, .03, .16, 0, 0, 0, null, 8)],
  };
}
// ----- đồ cho dân đảo: cùng những món đó, co giãn theo cỡ đầu và thân từng người
const FIT = { // s: đầu [rộng, cao, dày, tâm], e: mắt [x, y, z], b: thân [bề ngang, chân áo, cao], up/back: chỉnh chỗ đội mũ, c: điểm ngả đầu
  meo: { s: [.72, .56, .62, .72], e: [.18, .745, .285], b: [.40, .13, .34], up: .035, back: -.02, c: .72 },
  nghe: { s: [.70, .58, .60, .72], e: [.18, .80, .27], b: [.44, .13, .34], up: .05, back: -.02, c: .72 },
  ech: { s: [.62, .44, .52, .74], e: [.20, .905, .205], b: [.40, .13, .34], up: .10, back: -.08, c: .66 },
  co: { s: [.56, .56, .54, 1.06], e: [.115, 1.03, .215], b: [.46, .26, .40], up: 0, back: -.03, c: 1 },
  tam: { s: [.64, .57, .60, .73], e: [.165, .755, .28], b: [.42, .13, .34], up: .03, back: .01, c: .72 },
  tep: { s: [.72, .54, .60, .72], e: [.175, .775, .28], b: [.40, .13, .34], up: .05, back: -.01, c: .72 },
  sim: { s: [.74, .58, .62, .74], e: [.165, .735, .27], b: [.40, .13, .34], up: .03, back: -.03, c: .72 },
  gung: { s: [.76, .54, .58, .72], e: [.18, .755, .27], b: [.40, .13, .34], up: .045, back: -.01, c: .72 },
  buoi: { s: [.76, .60, .62, .74], e: [.175, .80, .285], b: [.48, .13, .34], up: .05, back: -.01, c: .72 },
  lua: { s: [.66, .52, .56, .70], e: [.16, .73, .265], b: [.36, .13, .34], up: .035, back: -.01, c: .72 },
};
const remap = (parts, f) => parts.map((p) => ({ ...p, p: p.p.map((_, i, a) => f(a[i - i % 3], a[i - i % 3 + 1], a[i - i % 3 + 2])[i % 3]) }));
export function outfit(vid, mac) {
  const { s: [w, h, d, y0], e, b, up, back, c } = FIT[vid], out = [], body = (parts, k = 1) => remap(parts, (x, y, z) => [x * b[0] / .47 * k, Math.max(.03, (y - .22) / .36 * b[2] + b[1]), z * b[0] / .47 * k]);
  if (mac.ao) { const [sleeve, , short] = TOP[mac.ao], wing = vid === 'co'; out.push(...body(than(mac.ao), 1.04), ...two((m) => O(sleeve, wing ? .15 : .135, short ? .14 : wing ? .27 : .19, wing ? .24 : .145, m * (b[0] / 2 - (wing ? .004 : .015)), short ? b[1] + .24 : b[1] + (wing ? .22 : .195), wing ? -.01 : .03, [0, 0, m * (wing ? .3 : .5)], 1, 20, 14))); }
  if (mac.mu) { const luoi = LUOI.includes(mac.mu), k = luoi ? .93 : 1, on = !luoi ? up : /^(tai|sung|notoc)/.test(mac.mu) ? up - .04 : up + .045, m = remap(blind(MU[mac.mu]()), (x, y, z) => [x * w / .705 * k, (y - .8) * h / .612 * k + y0 + on, z * d / .62 * k + back]); // mũ Blender dựng vừa cả lớp tóc, dân đảo không có tóc nên thu lại và đội cao hơn, bờm thì ôm sát đầu
    for (const p of m) tip(p, c, mac.mu === 'nonla' ? 0 : .25); out.push(...m); }
  if (mac.phu) { const eye = mac.phu.startsWith('kinh'), k = e[0] / .151, z0 = kid.at(.151, .785), g = blind(PHU[mac.phu]()); out.push(...(eye ? remap(g, (x, y, z) => [x * k, (y - .785) * k + e[1], z - z0 + e[2]]) : body(g))); if (eye) for (const p of out.slice(-g.length)) tip(p, c, .23); }
  return out;
}

const quay = (parts, a, x, y) => parts.flat(Infinity).map((p) => { const c = Math.cos(a), s = Math.sin(a), f = (v, x, y) => v.map((_, i) => { const j = i - i % 3; return [v[j] * c - v[j + 1] * s + x, v[j] * s + v[j + 1] * c + y, v[j + 2]][i % 3]; }); return { ...p, p: f(p.p, x, y), n: f(p.n, 0, 0) }; });
export function piece(id) { // một món riêng, để làm ảnh nhỏ
  const { slot } = ITEMS[id]; if (slot === 'mu') return MU[id](); if (slot === 'phu') return PHU[id]();
  if (slot === 'quan') { const [c, cuff] = PANTS[id]; return [two((s) => quay([nhom('chi', cuff ? 'quan' : 'dui', {}, hex(c)), cuff ? nhom('chi', 'quanc', {}, hex(cuff)) : []], s * .12, s * .092, .26)), K(c, .195, .178, .11, 0, .25, 0, null, 30), K(c, .184, .182, .025, 0, .355, 0, null, 30)]; }
  return [than(id), two((s) => quay(tay(TOP[id]), s * .75, s * .155, .50))];
}
