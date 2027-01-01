// Người chơi và quần áo. Mỗi món là một hàm trả về khối mới, vì khối bị nghiêng theo đầu sau khi ráp.
import { ITEMS } from './data.js';
import { O, B, K, C, two, loop, decal, eyes, cheeks, smile, kid, tip, blossom, daisy, pearl, plank, hat, horn, shell, step } from './models.js';

export const SKIN = ['#FFE6D6', '#F6C9A0', '#DE9F6B', '#AD6C41', '#6F4429'], HAIR = ['#503138', '#2B2A33', '#8F5B39', '#DDA353', '#C65149', '#6A8CC2', '#E89AB2', '#DAD5CE'], EYES = ['#2B2A3A', '#8A4B26', '#23805F', '#2F63C4'];
export const HAIRS = ['Tóc bob', 'Tóc ngắn', 'Tóc dài', 'Hai bím', 'Đuôi ngựa'];

const fringe = (a) => .60 - .42 * (a - .3) ** 2, cut = (low, back = low) => (a) => { const s = step(.98, 1.24, Math.abs(a)); return fringe(a) * (1 - s) + s * (low + (back - low) * step(1.6, 2.4, Math.abs(a))); };
const HEADS = [
  (c) => shell(c, cut(-.80)),
  (c) => shell(c, cut(-.18, -.55), { flare: 0 }),
  (c) => [shell(c, cut(-.80)), O(c, .66, .74, .27, 0, .52, -.185, [-.06, 0, 0], .9, 32, 20)],
  (c) => [shell(c, cut(-.25, -.6), { flare: 0 }), two((s) => [O(c, .20, .36, .20, s * .43, .655, -.03, [0, 0, s * .28], 1, 22, 16), pearl('khan', .12, .08, .12, s * .385, .80, -.03)])],
  (c) => [shell(c, cut(-.18, -.6), { flare: 0 }), O(c, .22, .50, .24, 0, .72, -.46, [.42, 0, 0], 1, 24, 18), pearl('khan', .15, .13, .13, 0, .93, -.36)],
];

// ----- áo: thân là hình nón, bán kính đổi theo độ cao
const R = (y) => .235 - .2917 * (y - .22), trunk = (c) => [K(c, .235, .13, .36, 0, .22, 0, null, 36), O(c, .47, .12, .47, 0, .23, 0, null, 1, 36, 12)];
const band = (c, y, h, e = .003) => K(c, R(y) + e, R(y + h) + e, h, 0, y, 0, null, 36), front = (y) => R(y) + .004;
const TOP = {
  aoba: () => ({ body: [trunk('ao'), band('vang', .243, .018, .009), [.31, .40].map((y) => pearl('vang', .032, .032, .024, 0, y, front(y))), blossom(-.098, .314, .192, .035)], sleeve: 'aos', cuff: 'vang' }),
  aosoc: () => ({ body: [trunk('co'), [.255, .345, .435, .525].map((y) => band('do', y, .044))], sleeve: 'co', cuff: 'do' }),
  aodai: () => ({ body: [K('#F2B53C', .285, .235, .20, 0, .05, 0, null, 36), trunk('#F2B53C'), K('#F2B53C', .15, .14, .07, 0, .53, 0, null, 30), blossom(.10, .20, .245, .04, 'do'), blossom(-.06, .34, .205, .036, 'do'), blossom(.05, .45, .172, .028, 'do'), two((s) => plank('kem', .012, .17, .012, s * .262, .15, .02))], sleeve: '#F2B53C', cuff: '#E09A2B' }),
  damhoa: () => ({ body: [K('#F28FAB', .345, .20, .26, 0, .09, 0, null, 40), O('#F28FAB', .69, .08, .69, 0, .10, 0, null, 1, 40, 10), trunk('#F28FAB'), band('kem', .335, .03, .006), loop(9, (i, a) => pearl('kem', .045, .045, .03, .318 * Math.sin(a), .155, .318 * Math.cos(a), [0, a, 0])), loop(9, (i, a) => pearl('kem', .04, .04, .026, .262 * Math.sin(a + .35), .245, .262 * Math.cos(a + .35), [0, a + .35, 0]))], sleeve: '#F28FAB', short: true }),
  aomua: () => ({ body: [K('#FFC93C', .275, .15, .44, 0, .15, 0, null, 36), O('#FFC93C', .55, .08, .55, 0, .16, 0, null, 1, 36, 10), O('#FFC93C', .50, .22, .36, 0, .575, -.12, [-.2, 0, 0], 1, 30, 14), [.25, .34, .43].map((y) => pearl('trang', .045, .045, .026, 0, y, .275 - .284 * (y - .15) + .002)), two((s) => plank('#EFAE22', .09, .06, .02, s * .13, .27, .215, [0, s * .5, 0]))], sleeve: '#FFC93C', cuff: '#EFAE22' }),
  aothuy: () => ({ body: [trunk('trang'), band('#2F4E8C', .245, .022, .008), band('#2F4E8C', .285, .012, .006), O('#2F4E8C', .40, .12, .40, 0, .545, .005, null, 1, 34, 12), O('trang', .345, .10, .345, 0, .572, .005, null, 1, 30, 10), two((s) => O('do', .10, .085, .05, s * .05, .455, .190, [0, s * .3, s * .3], .9, 14, 9)), two((s) => plank('do', .03, .10, .018, s * .028, .39, .196, [-.2, 0, s * .22])), pearl('#C7363F', .045, .05, .045, 0, .455, .205)], sleeve: 'trang', cuff: '#2F4E8C' }),
  aophao: () => ({ body: [trunk('#E8742F'), [.265, .355, .445, .53].map((y) => O('#F58A42', 2 * R(y) + .085, .125, 2 * R(y) + .085, 0, y, 0, null, 1, 36, 12)), O('#FFD27A', .36, .10, .36, 0, .585, 0, null, 1, 30, 10), plank('#FFF0D2', .022, .32, .02, 0, .40, .222, [-.27, 0, 0])], sleeve: '#F58A42', cuff: '#E8742F' }),
  aolen: () => ({ body: [trunk('#5F9270'), O('#4E7D5E', .49, .10, .49, 0, .235, 0, null, 1, 36, 12), band('kem', .35, .07), loop(12, (i, a) => pearl('khan', .04, .04, .022, .192 * Math.sin(a), .385, .192 * Math.cos(a), [0, a, 0])), O('#4E7D5E', .37, .13, .36, 0, .555, .01, null, 1, 32, 14)], sleeve: '#5F9270', cuff: 'kem' }),
  aoyem: () => ({ body: [trunk('co'), K('cana', .245, .19, .155, 0, .215, 0, null, 36), O('cana', .49, .11, .49, 0, .225, 0, null, 1, 36, 12), plank('cana', .19, .15, .03, 0, .425, .165, [-.27, 0, 0]), two((s) => [plank('cana', .035, .15, .022, s * .085, .535, .125, [-.55, 0, s * -.15]), pearl('vang', .035, .035, .025, s * .075, .475, .165)])], sleeve: 'co', cuff: 'do' }),
};
const PANTS = { quanlua: ['#F3A6BE', '#FFD9E4'], quanthe: ['#2F4E8C', 'trang'], quankem: ['kem', 'kem'], quanbo: ['cana', 'bac'], quandui: ['#C79B62', null], quantim: ['#7560A8', '#8F7BC4'] };

// ----- nón mũ: dựng quanh đầu đứng thẳng, ráp xong mới ngả ra sau cùng đầu
const cap = (c, low, puff = .10) => shell(c, () => low, { edge: 1.10, puff, flare: 0, roll: .12 });
const ears = (c, c2, s, x) => [arch(c), two((m) => [O(c, s, s, s * .45, m * x, 1.17, 0, null, 1, 22, 16), O(c2, s * .6, s * .6, s * .25, m * x, 1.17, s * .17, null, 1, 18, 12)])];
const MU = {
  mugai: () => [cap('#8A6A56', .42), loop(4, (j) => loop(12 - j * 2, (i, a) => { const q = a + j * .4, e = .38 - j * .1, y = 1.0 + j * .065; return K(i % 2 ? '#A78468' : '#6D5243', .03, .004, .15, e * Math.sin(q), y, e * .92 * Math.cos(q), [(1.1 - j * .3) * Math.cos(q), 0, -(1.1 - j * .3) * Math.sin(q)], 6); }))],
  taicao: () => [arch('#D06A2C'), two((s) => [K('#F08A45', .13, .012, .28, s * .235, 1.11, 0, [0, 0, -s * .30], 24), K('toc', .07, .01, .13, s * .277, 1.245, 0, [0, 0, -s * .30], 20), K('#FFF3E2', .07, .008, .16, s * .230, 1.105, .055, [.1, 0, -s * .30], 20)])],
  taigau: () => ears('#8C5D40', '#E3BE93', .22, .26),
  taichuot: () => ears('#C9B79F', '#FFD9D0', .32, .29),
  nonla: () => hat(),
  murom: () => [cap('#EBCB82', .44, .12), O('#F2D793', 1.22, .055, 1.12, 0, .945, 0, null, 1, 46, 10), O('#DDB866', 1.24, .03, 1.14, 0, .935, 0, null, 1, 46, 8), O('khan', .865, .085, .765, 0, .99, 0, null, .9, 40, 10), two((s) => O('khan', .15, .11, .05, .30 + s * .06, 1.0, .25, [0, .85, s * .3], .9, 14, 9))],
  vuongmien: () => [loop(40, (i, a) => plank('vang', .062, .09, .03, .315 * Math.sin(a), 1.055, .285 * Math.cos(a), [0, a, 0])), loop(8, (i, a) => [K('vang', .062, .008, .17, .315 * Math.sin(a), 1.09, .285 * Math.cos(a), null, 10), pearl('#FFF3B0', .045, .045, .045, .315 * Math.sin(a), 1.265, .285 * Math.cos(a)), pearl(i % 2 ? '#4BA3E3' : 'do', .05, .055, .03, .333 * Math.sin(a), 1.055, .303 * Math.cos(a), [0, a, 0])])],
  tainghe: () => [arch('#F7F2E8'), two((s) => [O('#F0604D', .12, .25, .24, s * .385, .80, .01, null, .85, 20, 14), O('#3A3F52', .07, .20, .19, s * .345, .80, .01, null, .85, 18, 12), pearl('#FFF3B0', .03, .09, .09, s * .445, .80, .01)])],
  muluoi: () => [cap('cana', .42), O('vang', .56, .055, .40, 0, .95, .42, [.05, 0, 0], .9, 30, 10), pearl('vang', .07, .05, .07, 0, 1.17, 0), O('kem', .845, .035, .745, 0, .945, 0, null, .9, 40, 8)],
  mulen: () => [cap('#6A8CC2', .40, .13), O('kem', .87, .13, .77, 0, .945, 0, null, .85, 40, 12), O('kem', .21, .20, .21, 0, 1.20, 0, null, 1, 20, 14)],
  mutaibeo: () => [cap('reu', .44), O('reu', 1.06, .06, .98, 0, .945, 0, null, 1, 44, 10), O('god', .845, .06, .745, 0, .985, 0, null, .9, 40, 8)],
  vonghoa: () => loop(13, (i, a) => [pearl(i % 2 ? 'la' : 'las', .13, .06, .10, .345 * Math.sin(a + .24), .985, .305 * Math.cos(a + .24), [0, a, 0]), daisy(['hong', 'vang', 'kem', 'tim'][i % 4], .345 * Math.sin(a), 1.0, .305 * Math.cos(a), .078, true)]),
  lasen: () => [O('la', 1.04, .13, .98, 0, 1.115, 0, null, 1, 40, 12), O('las', .34, .05, .32, 0, 1.175, 0, null, 1, 26, 10), loop(11, (i, a) => plank('lad', .010, .008, .36, .28 * Math.sin(a), 1.168, .27 * Math.cos(a), [.14, a, 0])), K('las', .022, .018, .17, .02, 1.18, 0, [0, 0, -.25], 12)],
  taimeo: () => [arch('muopd'), two((s) => [K('muop', .13, .015, .25, s * .235, 1.12, 0, [0, 0, -s * .30], 24), K('hong', .075, .01, .16, s * .230, 1.105, .055, [.1, 0, -s * .30], 20)])],
  sungnghe: () => [arch('nghed'), two((s) => tipped(horn(s), 0, -.03, .01))],
  muech: () => [cap('com', .42), two((s) => [O('com', .24, .24, .22, s * .19, 1.11, .10, null, 1, 22, 16), O('trang', .165, .17, .08, s * .19, 1.125, .185, null, 1, 20, 14), O('muc', .085, .11, .04, s * .185, 1.12, .220, null, 1, 16, 12), pearl('trang', .03, .035, .02, s * .185 + .016, 1.145, .238)])],
};
const arch = (c) => Array.from({ length: 29 }, (_, i) => { const a = (i / 28 - .5) * 2.7; return O(c, .075, .035, .07, .40 * Math.sin(a), .80 + .345 * Math.cos(a), 0, [0, 0, -a], 1, 12, 8); });
const tipped = (p, x, y, z) => ({ ...p, p: p.p.map((v, i) => v + [x, y, z][i % 3]) });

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
  nolua: () => [two((s) => O('#EF5A78', .17, .13, .075, s * .092, .515, .215, [0, s * .35, s * .22], .9, 20, 12)), pearl('#D43F61', .07, .075, .07, 0, .515, .235)],
};

const mean = (p) => { let y = 0; for (let i = 1; i < p.p.length; i += 3) y += p.p[i]; return y * 3 / p.p.length; };
const lean = (parts, angle = .27, from = .62) => { const all = parts.flat(Infinity); for (const p of all) if (mean(p) > from) tip(p, .8, angle); return all; };
const blind = (parts) => parts.flat(Infinity).map((p) => Object.assign(p, { eye: false })); // phần trắng, đen của mũ và kính không chớp theo mắt
export function dress(look) { // trả về các phần thân cho View ráp
  const top = TOP[look.ao](), [c, cuff] = PANTS[look.quan], skin = SKIN[look.da], mu = look.mu;
  return {
    body: [blind(top.body), lean([O(skin, kid.w, kid.h, kid.d, 0, kid.y, 0, null, 1, 48, 32), HEADS[look.toc](HAIR[look.mau]), eyes(kid, .151, .792, 1.06, EYES[look.mat]), cheeks(kid, .235, .70, skin), O(skin, .046, .036, .034, 0, .732, kid.at(0, .732) + .002, null, 1, 16, 10), smile(kid, .658, .059, .025), !mu || mu === 'nonla' ? blossom(-.281, .917, .206, .058) : []]),
      look.phu ? blind(lean(PHU[look.phu](), .27, look.phu.startsWith('kinh') ? 0 : 9)) : [], mu ? blind(mu === 'nonla' ? MU.nonla() : lean(MU[mu](), .30)) : []],
    leg: [cuff ? [K(c, .097, .094, .17, 0, -.17, 0, null, 24), K(cuff, .100, .099, .035, 0, -.169, 0, null, 24)] : [K(skin, .068, .075, .17, 0, -.17, 0, null, 24), K(c, .102, .094, .10, 0, -.09, 0, null, 24)], O('dephong', .16, .10, .23, 0, -.20, .03, null, 1, 20, 12), O('toc', .18, .049, .246, 0, -.24, .027, null, 1, 20, 10), plank('rom', .15, .026, .042, 0, -.161, .078)],
    arm: [top.short ? [K(skin, .046, .052, .18, 0, -.18, 0, null, 24), O(top.sleeve, .155, .12, .155, 0, -.03, 0, null, 1, 22, 14)] : [K(top.sleeve, .055, .075, .18, 0, -.18, 0, null, 24), K(top.cuff, .063, .060, .02, 0, -.175, 0, null, 24)], O(skin, .115, .12, .115, 0, -.21, 0, null, 1, 20, 14)],
    rod: [K('god', .022, .012, 1.45, 0, 0, 0, null, 7), K('khan', .03, .03, .16, 0, 0, 0, null, 8)],
  };
}
// ----- đồ cho dân đảo: cùng những món đó, co giãn theo cỡ đầu và thân từng người
const FIT = { // s: đầu [rộng, cao, dày, tâm], e: mắt [x, y, z], b: thân [bề ngang, chân áo, cao], up/back: chỉnh chỗ đội mũ, c: điểm ngả đầu
  meo: { s: [.72, .56, .62, .72], e: [.18, .745, .285], b: [.40, .13, .34], up: .01, back: -.02, c: .72 },
  nghe: { s: [.70, .58, .60, .72], e: [.18, .80, .27], b: [.44, .13, .34], up: -.035, back: -.02, c: .72 },
  ech: { s: [.62, .44, .52, .74], e: [.20, .905, .205], b: [.40, .13, .34], up: .05, back: -.13, c: .66 },
  co: { s: [.56, .56, .54, 1.06], e: [.115, 1.03, .215], b: [.46, .26, .40], up: 0, back: -.03, c: 1 },
  tam: { s: [.64, .57, .60, .73], e: [.165, .755, .28], b: [.42, .13, .34], up: 0, back: .01, c: .72 },
  tep: { s: [.72, .54, .60, .72], e: [.175, .775, .28], b: [.40, .13, .34], up: 0, back: -.01, c: .72 },
  sim: { s: [.74, .58, .62, .74], e: [.165, .735, .27], b: [.40, .13, .34], up: .03, back: -.03, c: .72 },
  gung: { s: [.76, .54, .58, .72], e: [.18, .755, .27], b: [.40, .13, .34], up: 0, back: -.01, c: .72 },
  buoi: { s: [.76, .60, .62, .74], e: [.175, .80, .285], b: [.48, .13, .34], up: 0, back: -.01, c: .72 },
  lua: { s: [.66, .52, .56, .70], e: [.16, .73, .265], b: [.36, .13, .34], up: 0, back: -.01, c: .72 },
};
const remap = (parts, f) => parts.map((p) => ({ ...p, p: p.p.map((_, i, a) => f(a[i - i % 3], a[i - i % 3 + 1], a[i - i % 3 + 2])[i % 3]) }));
export function outfit(vid, mac) {
  const { s: [w, h, d, y0], e, b, up, back, c } = FIT[vid], out = [], body = (parts, k = 1) => remap(parts, (x, y, z) => [x * b[0] / .47 * k, Math.max(.03, (y - .22) / .36 * b[2] + b[1]), z * b[0] / .47 * k]);
  if (mac.ao) { const t = TOP[mac.ao](), wing = vid === 'co'; out.push(...body(blind(t.body), 1.04), ...two((m) => O(t.sleeve, wing ? .15 : .135, t.short ? .14 : wing ? .27 : .19, wing ? .24 : .145, m * (b[0] / 2 - (wing ? .004 : .015)), t.short ? b[1] + .24 : b[1] + (wing ? .22 : .195), wing ? -.01 : .03, [0, 0, m * (wing ? .3 : .5)], 1, 20, 14))); }
  if (mac.mu) { const m = remap(blind(MU[mac.mu]()), (x, y, z) => [x * w / .705, (y - .8) * h / .612 + y0 + up, z * d / .62 + back]); for (const p of m) tip(p, c, mac.mu === 'nonla' ? 0 : .25); out.push(...m); }
  if (mac.phu) { const eye = mac.phu.startsWith('kinh'), k = e[0] / .151, z0 = kid.at(.151, .785), g = blind(PHU[mac.phu]()); out.push(...(eye ? remap(g, (x, y, z) => [x * k, (y - .785) * k + e[1], z - z0 + e[2]]) : body(g))); if (eye) for (const p of out.slice(-g.length)) tip(p, c, .23); }
  return out;
}

export function piece(id) { // một món riêng, để làm ảnh nhỏ
  const { slot } = ITEMS[id]; if (slot === 'mu') return MU[id](); if (slot === 'phu') return PHU[id]();
  if (slot === 'quan') { const [c, cuff] = PANTS[id], h = cuff ? .34 : .20; return [two((s) => [K(c, .105, .115, h, s * .10, .30 - h, 0, [0, 0, s * .06], 24), cuff ? K(cuff, .110, .110, .05, s * .11, -.03, 0, [0, 0, s * .06], 24) : []]), K(c, .205, .185, .13, 0, .30, 0, null, 30)]; }
  const t = TOP[id](); return [t.body, two((s) => [O(t.sleeve, t.short ? .16 : .13, t.short ? .13 : .26, .15, s * .205, .44, 0, [0, 0, s * .75], 1, 22, 14)])];
}
