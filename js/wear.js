import { t } from './tieng.js';
// Người chơi và quần áo. Mỗi món là một hàm trả về khối mới, vì khối bị nghiêng theo đầu sau khi ráp.
import { ITEMS } from './data.js';
import { nhom } from './convat.js';
import { O, B, K, C, two, loop, kid, tip, daisy, pearl, plank, hat } from './models.js';

export const SKIN = ['#FFE6D6', '#F6C9A0', '#DE9F6B', '#AD6C41', '#6F4429'], HAIR = ['#503138', '#2B2A33', '#8F5B39', '#DDA353', '#C65149', '#6A8CC2', '#E89AB2', '#DAD5CE'], EYES = ['#2B2A3A', '#8A4B26', '#23805F', '#2F63C4'], IRIS = ['#5B5470', '#B06A35', '#35A57D', '#4A86E8']; // IRIS: tròng mắt, sáng hơn nút chọn màu một chút
export const HAIRS = [t`Tóc bob`, t`Tóc ngắn`, t`Tóc dài`, t`Hai bím`, t`Đuôi ngựa`];

// ----- áo: thân dựng bằng Blender, tay áo và cổ tay dùng chung rồi tô theo màu từng áo
const R = (y) => .235 - .2917 * (y - .22); // bán kính thân áo theo độ cao, cho đồ đeo ôm theo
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

// ----- nón mũ: dựng quanh đầu đứng thẳng, ráp xong mới ngả ra sau cùng đầu. Phần lớn là lưới Blender, mấy món ghép từ hạt nhỏ thì dựng tại đây
const arch = (c) => Array.from({ length: 29 }, (_, i) => { const a = (i / 28 - .5) * 2.7; return O(c, .075, .035, .07, .40 * Math.sin(a), .80 + .345 * Math.cos(a), 0, [0, 0, -a], 1, 12, 8); });
const LUOI = ['muluoi', 'mulen', 'mutaibeo', 'muech', 'mucaoboi', 'mudaubep', 'muhaitac', 'murong', 'mugai', 'murom', 'taimeo', 'taicao', 'taigau', 'taichuot', 'taitho', 'sungnghe', 'notoc'];
const MU = {
  ...Object.fromEntries(LUOI.map((id) => [id, () => nhom(id, 'mu')])),
  nonla: () => hat(),
  vuongmien: () => [loop(40, (i, a) => plank('vang', .062, .09, .03, .315 * Math.sin(a), 1.055, .285 * Math.cos(a), [0, a, 0])), loop(8, (i, a) => [K('vang', .062, .008, .17, .315 * Math.sin(a), 1.09, .285 * Math.cos(a), null, 10), pearl('#FFF3B0', .045, .045, .045, .315 * Math.sin(a), 1.265, .285 * Math.cos(a)), pearl(i % 2 ? '#4BA3E3' : 'do', .05, .055, .03, .333 * Math.sin(a), 1.055, .303 * Math.cos(a), [0, a, 0])])],
  tainghe: () => [arch('#F7F2E8'), two((s) => [O('#F0604D', .12, .25, .24, s * .385, .80, .01, null, .85, 20, 14), O('#3A3F52', .07, .20, .19, s * .345, .80, .01, null, .85, 18, 12), pearl('#FFF3B0', .03, .09, .09, s * .445, .80, .01)])],
  vonghoa: () => loop(13, (i, a) => [pearl(i % 2 ? 'la' : 'las', .13, .06, .10, .345 * Math.sin(a + .24), .985, .305 * Math.cos(a + .24), [0, a, 0]), daisy(['hong', 'vang', 'kem', 'tim'][i % 4], .345 * Math.sin(a), 1.0, .305 * Math.cos(a), .078, true)]),
  lasen: () => [O('la', 1.04, .13, .98, 0, 1.115, 0, null, 1, 40, 12), O('las', .34, .05, .32, 0, 1.175, 0, null, 1, 26, 10), loop(11, (i, a) => plank('lad', .010, .008, .36, .28 * Math.sin(a), 1.168, .27 * Math.cos(a), [.14, a, 0])), K('las', .022, .018, .17, .02, 1.18, 0, [0, 0, -.25], 12)],
};

const spec = (c, lens) => two((s) => { const z = kid.at(.151, .79) + .035; return [loop(20, (i, a) => K(c, .010, .010, .034, s * .151 + .098 * Math.sin(a), .785 + .092 * Math.cos(a), z - .012 * Math.abs(Math.sin(a)), [0, 0, 1.571 - a], 6)), lens ? O(lens, .185, .175, .03, s * .151, .785, z - .012, [0, s * .28, 0], 1, 24, 14) : [], plank(c, .10, .014, .014, s * .285, .80, z - .07, [0, s * 1.0, 0])]; }).concat([[plank(c, .12, .014, .014, 0, .80, kid.at(.05, .8) + .035)]]);
const scarf = (c, c2) => [O(c2, .444, .134, .438, 0, .54, .022, null, 1, 36, 14), B(c, .11, .274, .062, .118, .388, .211, [-.19, 0, .22], .48)];
const PHU = {
  kinhlan: () => [spec('cana', '#8FD8E8'), loop(28, (i, a) => plank('cana', .09, .05, .02, .362 * Math.sin(a), .80, .318 * Math.cos(a) - .004, [0, a, 0])).filter((_, i) => i > 3 && i < 25)],
  khando: () => scarf('khan', '#EF5251'),
  khanran: () => [scarf('co', 'co'), loop(30, (i, a) => plank('muc', .017, .10, .02, .214 * Math.sin(a), .54, .022 + .211 * Math.cos(a), [0, a, 0])), [.515, .555].map((y) => O('muc', .452, .016, .446, 0, y, .022, null, 1, 36, 6)), [0, 1, 2, 3, 4, 5].map((i) => plank('muc', .114, .012, .066, .095 + i * .0095, .490 - i * .040, .194 + i * .008, [-.19, 0, .22])), [-1, 0, 1].map((m) => plank('muc', .010, .25, .066, .118 + m * .030, .388, .212, [-.19, 0, .22]))],
  baloech: () => [O('com', .37, .36, .25, 0, .335, -.235, null, .8, 24, 16), O('#7FC463', .25, .13, .09, 0, .245, -.335, null, .9, 18, 10), two((s) => [O('trang', .10, .11, .05, s * .075, .405, -.335, null, 1, 14, 10), O('muc', .052, .065, .03, s * .075, .405, -.358, null, 1, 10, 8), loop(7, (i) => { const y = .29 + i * .042, x = .118 - i * .005; return plank('#4E8F45', .045, .048, .018, s * x, y, Math.sqrt(R(y) ** 2 - x * x) + .008, [-.27, s * .5, 0]); })]), loop(5, (i) => pearl('#3E7A37', .018, .018, .012, -.05 + i * .025, .335 - .012 * Math.sin(i * .785), -.362))],
  kinhtron: () => spec('god'),
  kinhram: () => spec('muc', '#33313F'),
  tuicoi: () => [Array.from({ length: 44 }, (_, i) => { const a = i / 44 * Math.PI * 2, y = .41 - .15 * Math.cos(a), r = R(y) + .010; return O('god', .062, .032, .024, r * Math.sin(a + 1.571), y, r * Math.cos(a + 1.571), [0, a + 1.571, .55 * Math.sin(a)], 1, 8, 6); }), B('rom', .10, .19, .22, .285, .17, .03, null, .4), B('romd', .108, .06, .228, .285, .30, .03, null, .4), pearl('khan', .03, .045, .045, .342, .30, .03)],
  canhchuon: () => two((s) => [[.60, .42, .35], [.44, .34, -.25]].map(([y, w, r]) => [O('kinh', w, .15, .018, s * (w / 2 + .05), y, -.235, [0, s * .32, s * r], 1, 26, 12), O('bac', w * .85, .016, .024, s * (w / 2 + .05), y, -.235, [0, s * .32, s * r], 1, 14, 6)])).concat([[O('cana', .07, .34, .07, 0, .47, -.205, null, 1, 14, 12)]]),
  khanxanh: () => scarf('#4B8FC9', '#6AA9DD'),
  canhbuom: () => two((s) => [[.58, .46, .40, .45], [.38, .34, .30, -.35]].map(([y, w, h, r], i) => [O('#2B2A45', w, h, .020, s * (w / 2 + .03), y, -.235, [0, s * .30, s * r], 1, 26, 12), O(['#5FA8F0', '#8F6BE0'][i], w * .84, h * .80, .030, s * (w / 2 + .03), y, -.235, [0, s * .30, s * r], 1, 24, 12), O(['#CFE8FF', '#E3D5FF'][i], w * .34, h * .34, .040, s * (w / 2 + .08), y + .02, -.240, [0, s * .30, s * r], 1, 16, 8), loop(3, (j) => pearl('#FFF3B0', .04, .04, .045, s * (w * .86), y + (j - 1) * h * .22 + r * w * .36, -.235 - w * .24 + .05))])).concat([[O('#2B2A45', .07, .34, .07, 0, .47, -.205, null, 1, 14, 12)]]),
  aochoang: () => [O('#2F3F86', .50, .13, .48, 0, .545, .0, null, 1, 36, 12), loop(9, (i) => { const a = Math.PI + (i - 4) * .27; return plank(i % 2 ? '#2F3F86' : '#37499A', .125, .44, .035, .285 * Math.sin(a), .335, .285 * Math.cos(a), [.32 * Math.cos(a), a, 0]); }), loop(7, (i) => { const a = Math.PI + (i - 3) * .32, y = .22 + (i * 5 % 4) * .08, q = .345 - (y - .15) * .28; return O('#FFE08A', .05, .05, .02, q * Math.sin(a), y, q * Math.cos(a), [0, a, .78], .6, 8, 6); }), K('vang', .045, .045, .03, 0, .53, .235, [1.571, 0, 0], 16)],
  nolua: () => [two((s) => O('#EF5A78', .17, .13, .075, s * .092, .515, .215, [0, s * .35, s * .22], .9, 20, 12)), pearl('#D43F61', .07, .075, .07, 0, .515, .235)],
};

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
