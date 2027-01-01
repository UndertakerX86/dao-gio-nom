// Mọi hình đều nặn từ khối tròn mềm, không dùng tệp mô hình nào. Nhân vật nhìn về +z, một ô = 1 đơn vị.
import { BufferGeometry, Float32BufferAttribute, Color } from '../vendor/three.min.js';

export const C = {
  muc: '#2B2A3A', trang: '#FFFFFF', kem: '#FFF4D6', da: '#F6C9A0', dadam: '#E9A97F', ma: '#FF9485', toc: '#503138', non: '#FFE19B', nonv: '#C99A55', khan: '#E4505A', ao: '#264983', aos: '#36578A', quan: '#3A3F63', dephong: '#8A5A3C',
  than: '#9A6A47', thans: '#B98459', la: '#4FA85A', las: '#6CC468', lad: '#3B8C53', nonla: '#9ADB6E', daxam: '#9DA6A8', dasang: '#C3CAC6', dua: '#57B46C', duad: '#3F9A62',
  xoai: '#FFB52E', xoaid: '#F4783A', cam: '#FF8B2C', thanhlong: '#EE4C86', tlla: '#8FD05F', do: '#E8485C', vang: '#FFD24A', tim: '#8F6BE0', hong: '#FF9FB6',
  tuong: '#FFF1D2', tuongs: '#E9D3A6', ngoi: '#E2614E', ngoid: '#C24A41', ngoc: '#2FA69B', ngocd: '#1F857F', go: '#A86E45', gos: '#C88D5B', god: '#7C4E35', rom: '#E3BE72', romd: '#C59A50', cua: '#7A4B34',
  muop: '#F0A052', muopd: '#C97434', nghe: '#8791A5', nghed: '#6A7489', sung: '#F1E3C2', com: '#8FD460', comd: '#64B04B', co: '#F8F8F2', mo: '#F2913A', cana: '#5B8BC9', bac: '#C9D6E2', bacd: '#8FA5BC', nau: '#8C6A4F', naud: '#6A4E3C',
  kinh: '#A8E2EE', sat: '#66707F', den: '#FFE9A3', bien: '#3FB3C6', reu: '#6E8F5A', giay: '#F4E7C8',
};

// ----- khối cơ bản: mỗi khối trả về {p, n, c, i}
const col = new Color();
const finishes = new Map();
[['than','thans','go','god','gos','rom','romd','cua'],
 ['ao','aos','khan','muop','nghe','com','co','quan','ngoc'],
 ['kinh','cana','trang','muc','xoai','cam','thanhlong','bac','#6479AC'],
 ['la','lad','las','#52AA67','#78C064','#90C966']].forEach((colors,i)=>{
  for(const color of colors) finishes.set(color,i+1);
});
function finish(P, Nn, I, c, x, y, z, rot) {
  const [rx, ry, rz] = rot ?? [0, 0, 0], sx = Math.sin(rx), cx = Math.cos(rx), sy = Math.sin(ry), cy = Math.cos(ry), sz = Math.sin(rz), cz = Math.cos(rz);
  const spin = ([a, b, d]) => { let t = a * cz - b * sz; b = a * sz + b * cz; a = t; t = b * cx - d * sx; d = b * sx + d * cx; b = t; t = a * cy + d * sy; d = -a * sy + d * cy; return [t, b, d]; };
  col.set(C[c] ?? c); if (!C[c] && c[0] !== '#') throw new Error('Màu lạ: ' + c);
  const p = [], n = [], k = [];
  for (let i = 0; i < P.length; i++) {
    const a = spin(P[i]), b = spin(Nn[i]), s = 0.84 + 0.19 * (b[1] * 0.5 + 0.5); // tô đậm nhẹ phía dưới cho mềm khối
    p.push(a[0] + x, a[1] + y, a[2] + z); n.push(...b); k.push(col.r * s, col.g * s, col.b * s);
  }
  return { p, n, k, i: I, finish:finishes.get(c)??0, eye:(c==='muc'||c==='trang') && y>.72 && z>.13 };
}
let fine = 52; // người và quần áo có lúc soi gần nên mịn; cảnh vật luôn đứng xa nên thưa hơn, để điện thoại đỡ nóng
const fit = (r, n) => Math.max(5, Math.min(n, Math.ceil(fine * Math.sqrt(r)))); // số cạnh vừa đủ tròn theo cỡ thật trên màn hình: khối bé không cần nhiều mặt
// Khối tròn; e nhỏ thì thành hộp bo góc. x, y, z là tâm.
export function O(c, w, h, d, x = 0, y = 0, z = 0, rot = null, e = 1, U = 0, V = 0) {
  const big = Math.max(w, h, d); U ||= big > .45 ? 20 : big > .185 ? 14 : 9; V ||= big > .45 ? 12 : big > .185 ? 9 : 6;
  if (e === 1) { U = fit(Math.max(w, d) / 2, U); V = Math.max(3, Math.min(V, Math.ceil(fit(big / 2, 99) / 1.7))); }
  if (e < 1 && fine < 52 && big < 1.3) { U = Math.min(U, 12); V = Math.min(V, 5); }
  const P = [], Q = [], I = [], pw = (v, q) => Math.sign(v) * Math.abs(v) ** q;
  for (let j = 0; j <= V; j++) for (let i = 0; i <= U; i++) {
    let a = i / U * Math.PI * 2, b = j / V * Math.PI - Math.PI / 2;
    if (e < 1) { const g = (t) => t + 0.22 * Math.sin(4 * t); a = g(a + Math.PI / 4) - Math.PI / 4; } // dồn lưới về góc bo
    const cb = Math.cos(b), sb = Math.sin(b), ca = Math.cos(a), sa = Math.sin(a);
    P.push([w / 2 * pw(cb, e) * pw(ca, e), h / 2 * pw(sb, e), d / 2 * pw(cb, e) * pw(sa, e)]);
    let n = [pw(cb, 2 - e) * pw(ca, 2 - e) / w, pw(sb, 2 - e) / h, pw(cb, 2 - e) * pw(sa, 2 - e) / d]; const l = Math.hypot(...n) || 1; Q.push(n.map((v) => v / l));
  }
  for (let j = 0; j < V; j++) for (let i = 0; i < U; i++) { const a = j * (U + 1) + i, b = a + U + 1; if(j) I.push(a,b,a+1); if(j<V-1) I.push(b,b+1,a+1); }
  return finish(P, Q, I, c, x, y, z, rot);
}
export const B = (c, w, h, d, x = 0, y = 0, z = 0, rot = null, e = 0.18) => O(c, w, h, d, x, y + (rot ? 0 : h / 2), z, rot, Math.max(.18,e), 20, Math.max(w,h,d) > .5 ? 10 : 6); // hộp bo góc, y là đáy
export function K(c, r0, r1, h, x = 0, y = 0, z = 0, rot = null, U = 14) { // trụ hoặc nón, y là đáy
  U = fit(Math.max(r0, r1), U); const P = [], Q = [], I = [], s = (r0 - r1) / h, l = Math.hypot(1, s);
  for (let i = 0; i <= U; i++) { const a = i / U * Math.PI * 2, u = Math.cos(a), v = Math.sin(a); P.push([r0 * u, -h / 2, r0 * v], [r1 * u, h / 2, r1 * v]); Q.push([u / l, s / l, v / l], [u / l, s / l, v / l]); }
  for (let i = 0; i < U; i++) { const a = i * 2; I.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  for (const [r, y2, ny] of [[r1, h / 2, 1], [r0, -h / 2, -1]]) if (r > 0.01) { const m = P.length; P.push([0, y2, 0]); Q.push([0, ny, 0]); for (let i = 0; i <= U; i++) { const a = i / U * Math.PI * 2; P.push([r * Math.cos(a), y2, r * Math.sin(a)]); Q.push([0, ny, 0]); } for (let i = 1; i <= U; i++) ny > 0 ? I.push(m, m + i + 1, m + i) : I.push(m, m + i, m + i + 1); }
  return finish(P, Q, I, c, x, y + (rot ? 0 : h / 2), z, rot);
}
function roof(c, w, h, d, y) { // mái dốc hai bên, nóc chạy theo trục x
  const P = [], Q = [], I = [], n = [0, d / 2, h], l = Math.hypot(...n), f = (q, m) => { const s = P.length; P.push(...q); for (const _ of q) Q.push(m); for (let i = 2; i < q.length; i++) I.push(s, s + i - 1, s + i); };
  const a = w / 2, b = d / 2;
  f([[-a, 0, b], [a, 0, b], [a, h, 0], [-a, h, 0]], [0, n[1] / l, n[2] / l]); f([[a, 0, -b], [-a, 0, -b], [-a, h, 0], [a, h, 0]], [0, n[1] / l, -n[2] / l]);
  f([[a, 0, b], [a, 0, -b], [a, h, 0]], [1, 0, 0]); f([[-a, 0, -b], [-a, 0, b], [-a, h, 0]], [-1, 0, 0]);
  return finish(P, Q, I, c, 0, y, 0);
}
// Miếng phẳng đứng ở chiều sâu z, quay mặt về phía trước (side 1) hoặc phía sau (side -1)
export function polygon(c, pts, z, side = 1) {
  const area = pts.reduce((s, [x, y], i) => { const [a, b] = pts[(i + 1) % pts.length]; return s + x * b - a * y; }, 0), v = area * side > 0 ? pts : [...pts].reverse(), I = []; for (let i = 2; i < v.length; i++) I.push(0, i - 1, i);
  return finish(v.map(([x, y]) => [x, y, 0]), v.map(() => [0, 0, side]), I, c, 0, 0, z);
}
const loop=(n,fn)=>Array.from({length:n},(_,i)=>fn(i,i*2*Math.PI/n));
const two = (f) => [f(1), f(-1)];
export function make(parts) {
  const p = [], n = [], k = [], idx = [], surface=[]; let base = 0;
  for (const m of parts.flat(Infinity)) { p.push(...m.p); n.push(...m.n); k.push(...m.k); for(let j=0;j<m.p.length;j+=3)surface.push(m.finish??0); for (const i of m.i) idx.push(i + base); base += m.p.length / 3; }
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(p, 3)); g.setAttribute('normal', new Float32BufferAttribute(n, 3)); g.setAttribute('color', new Float32BufferAttribute(k, 3)); g.setAttribute('finishType', new Float32BufferAttribute(surface,1)); g.setIndex(idx);
  return g;
}

// ----- khuôn mặt: đặt mắt, má đúng trên mặt cong của đầu
const skull = (w, h, d, y, z = 0) => ({ w, h, d, y, z, at(x, v) { const q = 1 - (2 * x / w) ** 2 - (2 * (v - y) / h) ** 2; return z + d / 2 * Math.sqrt(Math.max(0, q)); } });
// Miếng "vẽ" nằm sát mặt da: mượn đúng pháp tuyến của khối đầu nên không nổi cộm. fade: màu da để viền tan dần.
function decal(c, s, x, y, w, h, lift = .004, fade = null, turn = 0) {
  const P = [], N = [], I = [], U = 20, V = fade ? 4 : 2;
  for (let j = 0; j <= V; j++) for (let i = 0; i < U; i++) {
    const a = i / U * Math.PI * 2, u = Math.cos(a) * w / 2 * j / V, v = Math.sin(a) * h / 2 * j / V, X = x + u * Math.cos(turn) - v * Math.sin(turn), Y = y + u * Math.sin(turn) + v * Math.cos(turn), z = s.at(X - (s.x ?? 0), Y);
    const n = [(X - (s.x ?? 0)) / s.w ** 2, (Y - s.y) / s.h ** 2, (z - s.z) / s.d ** 2], l = Math.hypot(...n); for (let k = 0; k < 3; k++) n[k] /= l;
    P.push([X + n[0] * lift, Y + n[1] * lift, z + n[2] * lift]); N.push(n);
    if (j) { const b = (j - 1) * U, m = (i + 1) % U; I.push(b + i, b + U + i, b + U + m); if (j > 1) I.push(b + i, b + U + m, b + m); }
  }
  const part = finish(P, N, I, c, 0, 0, 0); part.eye = false;
  if (fade) { const edge = finish(P, N, I, fade, 0, 0, 0); part.finish = edge.finish; part.k = part.k.map((v, i) => { const t = (Math.floor(i / 3 / U) / V) ** 2; return v + (edge.k[i] - v) * t; }); }
  return part;
}
const eyes = (s, x, y, k = 1, c = 'muc') => two((m) => [decal(c, s, m * x, y, .112 * k, .158 * k), decal('trang', s, m * x + .016 * k, y + .038 * k, .040 * k, .052 * k, .007), decal(c === 'muc' ? '#4C475E' : '#8E8796', s, m * x - .012 * k, y - .045 * k, .046 * k, .026 * k, .007)].map((p) => Object.assign(p, { eye: true })));
const cheeks = (s, x, y, base = 'da') => two((m) => decal('ma', s, m * x, y, .15, .098, .003, base));

const kid = skull(0.705, 0.612, 0.62, 0.80);
// Vỏ ôm đầu cho tóc và mũ: lưới chạy từ đỉnh xuống đúng đường `line(góc)` rồi cuộn vào nên mép luôn mượt.
const step = (a, b, t) => { t = Math.min(1, Math.max(0, (t - a) / (b - a))); return t * t * (3 - 2 * t); };
function shell(c, line, { edge = .965, puff = .125, flare = .05, roll = .17 } = {}) {
  const U = 112, V = 24, M = 14;
  const at = (a, v) => { // a: góc quanh đầu, 0 là chính diện; v: 0 đỉnh đầu, 1 mép
    const end = Math.asin(line(a)), b = 1.5706 + (end - 1.5706) * v, curl = step(0, 1, 1 - Math.max(0, 1 - (1 - v) * (1.56 - end) / roll)), k = edge + puff * Math.sqrt(curl) + flare * step(.2, -.7, Math.sin(b)) * curl;
    const cb = Math.cos(b), z = cb * Math.cos(a);
    return [cb * Math.sin(a) * kid.w / 2 * k, kid.y + Math.sin(b) * kid.h / 2 * k, z * kid.d / 2 * k * (1 + .05 * step(.2, -.6, z))];
  };
  const P = [], N = [], I = [], e = .006;
  for (let j = 0; j <= V; j++) for (let i = 0; i <= U; i++) {
    const a = i / U * Math.PI * 2 - Math.PI, v = j < M ? j / M * .86 : .86 + (j - M) / (V - M) * .14, w = Math.min(1 - e, Math.max(e, v)), l = at(a - e, w), q = at(a + e, w), d = at(a, w + e), u = at(a, w - e);
    const s = q.map((c, k) => c - l[k]), t = u.map((c, k) => c - d[k]), n = [s[1] * t[2] - s[2] * t[1], s[2] * t[0] - s[0] * t[2], s[0] * t[1] - s[1] * t[0]], m = Math.hypot(...n) || 1;
    P.push(at(a, v)); N.push(n.map((c) => c / m));
    if (i < U && j < V) { const o = j * (U + 1) + i, h = o + U + 1; I.push(o, h, o + 1, o + 1, h, h + 1); }
  }
  return finish(P, N, I, c, 0, 0, 0);
}

// Bent ivory crescents with rounded ends, swept outwards from the temples.
function horn(sign){
  const P=[],N=[],I=[];
  for(let j=0;j<=12;j++){
    const t=j/12, a=1.52*t, r=.075*Math.sqrt(1-t*t);
    for(let i=0;i<12;i++){
      const u=Math.cos(i*Math.PI/6),v=Math.sin(i*Math.PI/6);
      P.push([sign*(.204+(.19+r*u)*Math.sin(a)),1.127-(.19+r*u)*Math.cos(a),v*r]);
      N.push([sign*u*Math.sin(a),-u*Math.cos(a),v]);
      const b=j*12+i,d=j*12+(i+1)%12;
      if(j)I.push(...(sign<0?[b-12,d-12,b,d-12,d,b]:[b,d-12,b-12,b,d,d-12]));
    }
  }
  return finish(P,N,I,'sung',0,0,0);
}
const sV = skull(0.66, 0.54, 0.58, 0.72);
const torso = (c, c2, w = 0.40) => [K(c, w / 2, w * 0.30, 0.34, 0, 0.13, 0, null, 32), O(c, w, 0.12, w, 0, 0.145, 0, null, 1, 32, 12), two((m) => [O(c2, 0.14, 0.12, 0.20, m * 0.10, 0.05, 0.03, null, 1, 18, 12), O(c2, 0.11, 0.24, 0.12, m * (w / 2 - 0.02), 0.31, 0.03, [0, 0, m * 0.5], 1, 18, 12)])];
const sM = skull(0.74, 0.56, 0.60, 0.72), sN = skull(0.70, 0.58, 0.58, 0.72), sE = skull(0.78, 0.50, 0.62, 0.66), sC = skull(0.46, 0.44, 0.46, 1.00);
export const FOLKS = {
  meo: [torso('ngoc', 'muop'), O('muop', sM.w, sM.h, sM.d, 0, sM.y, 0, null, 1,48,30), two((m) => [K('muop', 0.13, 0.02, 0.24, m * 0.24, 1.02, -0.02, [0, 0, -m * 0.28], 24), K('hong', 0.075, 0.01, 0.15, m * 0.235, 1.005, 0.055, [0.1, 0, -m * 0.28], 20)]),
    [-0.11, 0, 0.11].map((x) => decal('muopd', sM, x, 0.885 - x * x * 1.6, 0.042, x ? 0.10 : 0.13, .004, null, -x * 2.4)), [],
    O('kem', 0.29, 0.185, 0.17, 0, 0.622, 0.232, null, 1, 32, 20), eyes(sM, 0.18, 0.745, 1.06), cheeks(sM, 0.26, 0.655, 'muop'), K('muop', 0.055, 0.04, 0.46, 0.06, 0.36, -0.30, [-0.7, 0, 0.2], 18), O('muopd', 0.11, 0.13, 0.11, 0.10, 0.58, -0.45, null, 1, 18, 12)],
  nghe: [torso('vang', 'nghe', 0.44), O('nghe', sN.w, sN.h, sN.d, 0, sN.y, 0, null, 1,48,30), O('bac', 0.44, 0.25, 0.26, 0, 0.60, 0.22, null, 1, 40, 24), two((m) => [decal('nghed', skull(0.44, 0.25, 0.26, 0.60, 0.22), m * 0.09, 0.63, 0.044, 0.058), O('nghe', 0.24, 0.13, 0.09, m * 0.41, 0.80, 0, [0, 0, m * -0.25]), O('hong', 0.15, 0.07, 0.04, m * 0.41, 0.80, 0.045, [0, 0, m * -0.25]), horn(m)]),
    O('toc',.234,.132,.152,0,.966,.13,[.2,0,.26],1,20,12),
    eyes(sN, 0.18, 0.80), cheeks(sN, 0.275, 0.72, 'nghe')],
  ech: [torso('do', 'com'), O('com', sE.w, sE.h, sE.d, 0, sE.y, 0, null, 1,48,30), two((m) => [O('com', 0.27, 0.27, 0.25, m * 0.20, 0.90, 0.08,null,1,20,14), [['trang', .19, .20, .003, 0, 0], ['muc', .104, .146, .006, -.008, -.004], ['trang', .036, .046, .009, .010, .030]].map(([c, w, h, l, x, y]) => Object.assign(decal(c, { ...skull(.27, .27, .25, .90, .08), x: m * .20 }, m * .20 + (c === 'muc' ? m * x : x), .905 + y, w, h, l), { eye: true })), decal('comd', sE, m * .035, .72, .02, .016)]),
    smile(sE,.604,.151,.054,.011), cheeks(sE, 0.28, 0.65, 'com'), O('kem', 0.24, 0.24, 0.06, 0, 0.30, 0.155, null, 1, 28, 16)],
  co: [K('cana', 0.23, 0.13, 0.40, 0, 0.26, 0, null, 36), O('cana', 0.46, 0.14, 0.46, 0, 0.27, 0, null, 1, 36, 12), two((m) => [K('mo', 0.028, 0.028, 0.24, m * 0.09, 0.02, 0, null, 7), O('mo', 0.12, 0.04, 0.17, m * 0.09, 0.02, 0.04), O('co', 0.12, 0.34, 0.22, m * 0.23, 0.46, -0.01, [0, 0, m * 0.3])]), K('co', 0.10, 0.085, 0.24, 0, 0.62), O('khan', 0.30, 0.13, 0.29, 0, 0.68, 0), O('trang', 0.31, 0.04, 0.30, 0, 0.68, 0),
    O('co', sC.w, sC.h, sC.d, 0, sC.y, 0,null,1,40,26), O('toc', 0.40, 0.20, 0.38, 0, 1.13, -0.06), O('toc', 0.19, 0.17, 0.19, 0, 1.24, -0.12), K('mo', 0.085, 0.012, 0.44, 0, 0.95, 0.38, [1.65, 0, 0], 24), eyes(sC, 0.115, 1.03, 0.74), cheeks(sC, 0.165, 0.95, 'co'),
    two((m) => [loop(18,(i,a)=>K('god',.009,.009,.041,m*.119+.106*Math.sin(a),1.03+.093*Math.cos(a),.222,[0,0,1.571-a],5))])],
};
const sA = skull(0.62, 0.54, 0.56, 0.74), AC = '#2F3350';
export const GUESTS = { // khách ghé chơi, không ở lại đảo nên không có ảnh tặng
  ac: [torso('#F7F4EC', AC, 0.38), O(AC, sA.w, sA.h, sA.d, 0, sA.y, 0, null, 1, 48, 30), K('#55505E', .085, .006, .26, 0, .69, .36, [1.571, 0, 0], 18), two((m) => [O('#F7F4EC', .12, .13, .15, m * .165, .42, .03, null, 1, 16, 10), O('#4A6FC0', .10, .22, .13, m * .205, .30, -.02, [0, 0, m * .5], 1, 16, 10), O(['#3E5FA8', '#2F4A8C'][(m + 1) / 2], .11, .045, .56, m * .045, .26, -.40, [.42, 0, 0], 1, 16, 7)]),
    eyes(sA, .165, .78, 1.05), cheeks(sA, .24, .67, AC), O('do', .56, .15, .50, .05, 1.0, -.02, [0, 0, -.16], 1, 30, 12), K('ngoid', .02, .012, .07, .07, 1.06, -.02, null, 8), K('xoai', .175, .15, .07, 0, .45, .01, null, 22), plank('xoaid', .09, .16, .03, .09, .37, .19, [-.2, 0, .2])],
  veo: [torso('tim', 'las', 0.37), O('las', sV.w, sV.h, sV.d, 0, sV.y, 0, null, 1, 48, 30), two((m) => [K('lad', .018, .012, .30, m * .14, 1.06, -.02, [-.15, 0, -m * .45], 8), O('xoai', .085, .085, .085, m * .205, 1.20, -.045, null, 1, 14, 10), O('#CFEFE6', .30, .66, .045, m * .25, .40, -.25, [.22, 0, m * .30], 1, 24, 14), O('#E9FAF4', .17, .46, .05, m * .24, .38, -.262, [.22, 0, m * .30], 1, 20, 12)]),
    eyes(sV, .165, .74, 1.1), cheeks(sV, .245, .64, 'las'), O('do', .15, .09, .08, .17, .97, .10, [0, 0, -.4], 1, 14, 8), O('go', .30, .28, .09, -.03, .285, .235, [0, 0, .5], 1, 22, 14), O('go', .22, .20, .09, .075, .345, .235, [0, 0, .5], 1, 20, 12), K('muc', .045, .045, .012, .01, .31, .285, [1.571, 0, 0], 14), plank('god', .30, .045, .035, .24, .44, .25, [0, 0, .52]), plank('god', .08, .07, .04, .385, .52, .25, [0, 0, .52])],
};


// Low-cost handmade surfaces for small repeated details.
fine = 34;
function plank(c,w,h,d,x,y,z,rot){
  if(Math.min(w,h,d)>.098 && Math.max(w,h,d)>.37)
    return O(c,w,h,d,x,y,z,rot,.22,12,6);
  const p=[],q=[],i=[];
  for(let axis=0;axis<3;axis++) for(const side of [-1,1]){
    const a=(axis+1)%3,b=(axis+2)%3,j=p.length;
    for(const [u,v] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
      const pt=[0,0,0],normal=[0,0,0];pt[axis]=normal[axis]=side;
      pt[a]=u*side;pt[b]=v;p.push([pt[0]*w/2,pt[1]*h/2,pt[2]*d/2]);q.push(normal);
    }
    i.push(j,j+1,j+2,j,j+2,j+3);
  }
  return finish(p,q,i,c,x,y,z,rot);
}
const bead=(c,w,h,d,x,y,z,rot=null)=>O(c,w,h,d,x,y,z,rot,1,6,4), pearl=(c,w,h,d,x,y,z,rot=null)=>O(c,w,h,d,x,y,z,rot,1,16,10);
// A curved, closed frond. Sweep an elliptical cross-section along a
// parabola and transform the normals by the inverse transpose of its shear.
function blade(c,x,y,z,yaw,L,W,lift,arch=.11){
  const long=L>.4, U=long?6:4,V=long?(W>.12?8:6):4;
  const P=[],Q=[],I=[],thick=W*.34;
  for(let j=0;j<=V;j++){
    const t=(1-Math.cos(j*Math.PI/V))*.5, r=Math.pow(Math.sin(j*Math.PI/V),long?.55:.84);
    const slope=(lift+4*arch*(1-2*t))/L;
    for(let i=0;i<U;i++){
      const a=(i-1)*Math.PI*2/U+Math.PI/2, u=Math.cos(a),v=Math.sin(a);
      P.push([W*r*u, t*lift+4*t*(1-t)*arch+thick*r*v,t*L]);
      const nx=u*r/W, ny=v*r/thick, nz=(4*t-2)/L*Math.pow(Math.max(.001,r),long?-1.6:0)-slope*ny;
      const k=1/Math.hypot(nx,ny,nz);
      Q.push([k*nx,k*ny,k*nz]);
      if(j){
        const b=j*U+i,d=j*U+(i+1)%U;
        if(j>1) I.push(b-U,d-U,b);
        if(j<V) I.push(d-U,d,b);
      }
    }
  }
  const part=finish(P,Q,I,c,x,y,z,[0,yaw,0]);
  if(long)for(let j=0;j<=V;j++) for(let i=0;i<U;i++){
    const base=(j*U+i)*3;
    const rib=i===1;
    const tint=.89+.16*j/V+(rib?.14:0);
    part.k[base]*=tint*(rib?1.42:1.);
    part.k[base+1]*=tint;
    part.k[base+2]*=tint;
  }
  return part;
}
const spray=(x,y,z,r,n=10,h=.23)=>loop(Math.min(n,6),(i,a)=>blade(i%2?'las':'la',x,y,z,a,r*(.83+.17*Math.sin(i*8)),r*.29,h*(.84+.16*Math.sin(i*5)),r*.18));
function daisy(c,x,y,z,r,large=false){
  return [loop(5,(i,a)=>O(c,r*.82,r*.59,r*1.08,x+Math.sin(a)*r*.55,y-Math.cos(a)*r*.29,z+Math.cos(a)*r*.49,[.53,a,0],1,large?7:5,large?4:3)),
    bead('vang',.76*r,.62*r,.74*r,x,y+r*.21,z+.14*r)];
}
// A continuous rolled hem for each tier. Each lobe has its own change
// of slope, and the normals meet at the seam around the trunk.
function crown(c,r,h,y,n,offset){
  const P=[],Q=[],I=[], cols=n*4;
  const profile=[[0,-.33,0,-1],[.83,-.36,.5,-.86],[.99,-.22,1,-.2],
    [1,.02,.98,.27],[.85,.37,.73,.69],[.57,.61,.49,.87],[.29,.73,.22,.97],[0,.752,0,1]];
  profile.forEach(([radius,height,nr,ny],j)=>{
    for(let i=0;i<cols;i++){
      const a=i*2*Math.PI/cols, u=Math.sin(a),v=Math.cos(a);
      const wave=Math.cos(n*(a+offset)), dip=(1+wave)*.5;
      const fluting=radius*radius;
      const R=r*radius*(1+(.066*wave+.028*Math.cos(3*a))*fluting);
      const side=.32*Math.sin(n*(a+offset))*fluting;
      const inv=1/Math.hypot(nr,ny,side);
      P.push([u*R,y+h*(height+fluting*(.097-.184*dip+.057*Math.cos(3*a))),v*R]);
      Q.push([(u*nr+v*side)*inv,ny*inv,(v*nr-u*side)*inv]);
      const b=j*cols+i,d=j*cols+(i+1)%cols;
      if(j>1)I.push(b-cols,d-cols,b);
      if(j&&j<profile.length-1)I.push(d-cols,d,b);
    }
  });
  const part=finish(P,Q,I,c,0,0,0);
  for(let i=0;i<P.length;i++){
    const tint=(.94+.084*Math.cos(n*(i*2*Math.PI/cols+offset)))*(Math.floor(i/cols)>3 && n>7?.76:1);
    for(let j=0;j<3;j++)part.k[i*3+j]*=tint;
  }
  return part;
}
const shrub=(x,y,z,r)=>[O('la',r*1.74,r*1.16,r*1.74,x,y+.48*r,z,null,1,12,6),
  loop(7,(i,a)=>O(i%2?'las':'#6BBB66',r*.85,r*.83,r*.84,x+r*.59*Math.sin(a),y+r*.44,z+r*.59*Math.cos(a),null,1,7,4))];
function orchard(){
  return [O('than',.528,.287,.524,0,.057,0,null,1,12,6),K('than',.223,.167,1.32,0,0,0,null,12),
    two(s=>K('than',.145,.11,.84,s*.26,.911,0,[0,0,-s*.78],7)),
    crown('#52AA67',1.1,.94,1.45,10,0),
    crown('#78C064',.971,.833,1.853,9,.35),
    crown('#90C966',.749,.614,2.226,7,.12)];
}

// Embroidered tunic and a woven hat. The brim tips back to keep the eyes visible.
function blossom(x,y,z,r,c='vang'){
  return [loop(5,(i,a)=>bead(c,r*.84,r*1.32,r*.52,x+r*.64*Math.sin(a),y+r*.64*Math.cos(a),z,[0,0,-a])),bead('cam',r*.61,r*.61,r*.6,x,y,z+.014)];
}
function hat(){
  const tilt=-.22, stack=(c,r,t,h,u)=>K(c,r,t,h,0,1.062+Math.cos(tilt)*u,-.046+Math.sin(tilt)*u,[tilt,0,0],32);
  return [stack('non',.506,.016,.36,.18),stack('#BD7234',.514,.511,.023,0),
    loop(4,i=>stack('#DCA658',.45-i*.106,.441-i*.106,.007,.046+i*.077)),
    loop(18,(i,a)=>{
      const b=plank('#FFE2A1',.009,.009,.578,.26*Math.sin(a),.188,.26*Math.cos(a),[.633,a,0]);
      return tip(b,0,-tilt,1.062,-.046);
    }),stack('khan',.052,.021,.026,.354)];
}
function tip(b,pivot,angle,dy=0,dz=0){
 const c=Math.cos(angle),s=Math.sin(angle);
 for(const a of [b.p,b.n]){
   const off=a===b.p?pivot:0;
   for(let i=1;i<a.length;i+=3){const y=a[i]-off,z=a[i+1];a[i]=off+y*c+z*s+(a===b.p?dy:0);a[i+1]=z*c-y*s+(a===b.p?dz:0)}
 }
 return b;
}
// One continuous ink stroke that follows the cheek surface.
function smile(s,y,w,lift,weight=.009){
  const P=[],N=[],I=[];
  for(let j=0;j<=20;j++){
    const u=j/10-1,x=w*u,h=y+lift*u*u;
    for(const sign of [-1,1]){
      const v=h+sign*weight*Math.sqrt(1-.85*u*u);
      P.push([x,v,s.at(x,v)+.005]);N.push([0,0,1]);
    }
    const b=2*j;
    if(j)I.push(b-2,b,b+1,b-2,b+1,b-1);
  }
  return finish(P,N,I,'#683739',0,0,0);
}
FOLKS.meo.push(two(s=>[pearl('kem',.16,.124,.126,s*.1,.069,.08),
    loop(2,i=>decal('muopd',sM,s*(.315-i*.012),.735-i*.06,.075,.026,.004,null,s*(.1-i*.3)))]),
    O('toc',.062,.042,.04,0,.678,.306,null,1,18,12),smile(skull(.29,.185,.17,.622,.232),.606,.046,.018),
    loop(3,i=>plank('rom',.12,.018,.028,0,.188+i*.081,.195-.016*i)),
    loop(5,i=>pearl(i===4?'kem':i%2?'muopd':'muop',.116,.163,.12,.239+i*.049,.185+i*.084,-.19)));
FOLKS.nghe.push(K('ngoid',.228,.222,.06,0,.156,0,null,36),O('khan',.38,.124,.38,0,.411,0),O('vang',.108,.119,.104,0,.356,.188),smile(skull(.44,.25,.26,.60,.22),.55,.052,.019),
   two(s=>pearl('toc',.15,.1,.17,s*.11,.049,.058)));
FOLKS.ech.push(blossom(-.304,1.018,.155,.062),O('lad',.29,.102,.27,-.244,1.003,.061,[0,0,.32]),[]);
FOLKS.co.push(O('khan',.53,.29,.50,0,1.147,-.043),O('khan',.50,.39,.24,0,1,-.129),
  two(s=>O('khan',.216,.122,.157,.216+s*.058,1.23+s*.069,-.03,[0,0,s*.47])),
  loop(7,(i,a)=>pearl('kem',.045,.039,.045,.242*Math.sin(a),1.167,.236*Math.cos(a)-.039)),
  blossom(.192,1.161,.139,.046),K('ngocd',.234,.222,.05,0,.271,0,null,36),blossom(-.081,.411,.191,.046));
// Miss Velvet: thỏ thợ may, thước dây quàng cổ
const sT = skull(.66, .57, .58, .73);
FOLKS.tam = [torso('#8E79C6', '#F4EFE8', .42), O('#F4EFE8', sT.w, sT.h, sT.d, 0, sT.y, 0, null, 1, 48, 30), two((m) => [O('#F4EFE8', .165, .50, .11, m * .17, 1.20, -.03, [0, 0, -m * .16], 1, 26, 20), O('hong', .085, .36, .05, m * .172, 1.20, .012, [0, 0, -m * .16], 1, 20, 16), pearl('#F4EFE8', .15, .12, .15, m * .10, .07, .08)]),
  O('trang', .21, .135, .12, 0, .635, .235, null, 1, 28, 16), O('ma', .058, .04, .04, 0, .688, .292, null, 1, 18, 12), smile(skull(.21, .135, .12, .635, .235), .618, .036, .014), eyes(sT, .165, .755), cheeks(sT, .25, .665, '#F4EFE8'),
  K('#6F5BA8', .218, .208, .05, 0, .16, 0, null, 32), O('kem', .25, .24, .06, 0, .30, .165, null, 1, 28, 16), blossom(.07, .345, .192, .03, 'do'),
  O('vang', .40, .075, .39, 0, .475, .01, null, 1, 32, 12), two((m) => [plank('vang', .055, .20, .02, m * .10, .37, .185, [-.25, 0, m * .12]), loop(4, (i) => plank('muc', .03, .008, .022, m * (.097 + i * .005), .43 - i * .045, .176 + i * .011, [-.25, 0, m * .12]))]),
  pearl('#F4EFE8', .17, .16, .15, 0, .20, -.22), blossom(-.27, .985, .13, .045, 'hong')];
// ----- hàng xóm dọn tới sau
const ear = (c, c2, x, y, s, z = -.02) => two((m) => [O(c, s, s, s * .55, m * x, y, z, null, 1, 22, 16), O(c2, s * .6, s * .6, s * .3, m * x, y, z + s * .2, null, 1, 18, 12)]), nose = (y, z, w = .07, c = 'toc') => O(c, w, w * .7, .045, 0, y, z, null, 1, 18, 12), soles = (c) => two((m) => pearl(c, .15, .11, .17, m * .1, .05, .06));
const OT = '#A9744F', OT2 = '#F1DCC0', NH = '#F3DDBE', NH2 = '#8A6A56', CA = '#F08A45', CA2 = '#FFF3E2', GA = '#8C5D40', GA2 = '#E3BE93', CH = '#C9B79F', CH2 = '#FFD9D0';
const sO = skull(.72, .54, .60, .72), sH = skull(.70, .54, .58, .70), sF = skull(.76, .54, .58, .72), sB = skull(.76, .60, .62, .74), sL = skull(.66, .52, .56, .70);
FOLKS.tep = [torso('cana', OT), O(OT, sO.w, sO.h, sO.d, 0, sO.y, 0, null, 1, 48, 30), ear(OT, '#8A5A3B', .29, .93, .15), O(OT2, .36, .24, .19, 0, .63, .215, null, 1, 36, 22), nose(.70, .305, .085), smile(skull(.36, .24, .19, .63, .215), .60, .05, .02), eyes(sO, .175, .775), cheeks(sO, .265, .665, OT), two((s) => loop(2, (i) => plank('toc', .13, .007, .007, s * .245, .64 - i * .045, .255, [0, s * .5, s * (.1 - i * .2)]))),
  O(OT2, .26, .25, .06, 0, .30, .165, null, 1, 28, 16), loop(2, (i) => plank('trang', .30, .022, .03, 0, .24 + i * .1, .183 - i * .014)), soles(OT), loop(5, (i) => pearl(OT, .17 - i * .018, .13 - i * .01, .16, 0, .14 - i * .012, -.2 - i * .085))];
FOLKS.sim = [torso('#7A9CC6', NH), O(NH, sH.w, sH.h, sH.d, 0, sH.y, 0, null, 1, 48, 30), O(NH2, .76, .56, .56, 0, .79, -.1, [-.25, 0, 0], 1, 40, 26), loop(5, (j) => loop(11, (i) => { const a = (i / 10 - .5) * 3.3, b = -.35 + j * .42, x = .36 * Math.sin(a) * Math.cos(b * .5), y = .80 + .27 * Math.cos(a), z = -.02 - j * .075; return K(i % 2 ? '#A78468' : '#6D5243', .035, .004, .15, x, y, z, [-.5 - j * .28, 0, -a * .9], 6); })), ear(NH, 'hong', .29, .86, .12, .1),
  O(NH, .2, .14, .2, 0, .62, .25, [.15, 0, 0], 1, 28, 18), nose(.655, .345, .075), smile(skull(.2, .14, .2, .62, .25), .595, .03, .012), eyes(sH, .165, .735, .96), cheeks(sH, .25, .64, NH), O('kem', .24, .22, .06, 0, .30, .165, null, 1, 28, 16), plank('do', .05, .18, .02, .05, .33, .2, [-.1, 0, .2]), loop(9, (i, a) => pearl('do', .07, .06, .07, .15 * Math.sin(a), .475, .15 * Math.cos(a))), soles(NH2)];
FOLKS.gung = [torso('#5B4A8A', CA), O(CA, sF.w, sF.h, sF.d, 0, sF.y, 0, null, 1, 48, 30), two((m) => [K(CA, .14, .012, .3, m * .25, .96, -.02, [0, 0, -m * .28], 24), K('toc', .08, .012, .15, m * .292, 1.10, -.02, [0, 0, -m * .28], 20), K(CA2, .08, .008, .18, m * .247, .96, .05, [.1, 0, -m * .28], 18), O(CA2, .28, .25, .16, m * .2, .61, .18, [0, 0, m * .35], 1, 28, 18)]),
  O(CA2, .23, .16, .2, 0, .61, .24, null, 1, 30, 18), nose(.665, .335, .08), smile(skull(.23, .16, .2, .61, .24), .585, .045, .02), eyes(sF, .18, .755), cheeks(sF, .29, .64, CA2), O(CA2, .24, .24, .06, 0, .31, .165, null, 1, 28, 16), two((s) => O('do', .13, .1, .06, s * .075, .47, .17, [0, 0, s * .3], .9, 18, 10)), pearl('vang', .05, .05, .05, 0, .47, .2), soles('toc'),
  loop(6, (i) => pearl(i > 3 ? CA2 : CA, .13 + .05 * Math.sin(i * .62), .15 + .05 * Math.sin(i * .62), .16, .14 + i * .05, .2 + i * .078, -.2 - .02 * i))];
FOLKS.buoi = [torso('#E8C25A', GA, .48), O(GA, sB.w, sB.h, sB.d, 0, sB.y, 0, null, 1, 48, 30), ear(GA, GA2, .28, 1.0, .2), O(GA2, .34, .24, .18, 0, .64, .235, null, 1, 34, 22), nose(.71, .32, .095), smile(skull(.34, .24, .18, .64, .235), .615, .045, .02), eyes(sB, .175, .80, .92), cheeks(sB, .28, .69, GA), B('trang', .32, .3, .04, 0, .16, .2, [-.08, 0, 0], .2), plank('trang', .36, .03, .03, 0, .43, .165), B('kem', .14, .1, .03, 0, .2, .225, null, .3), soles(GA),
  K('trang', .2, .21, .1, 0, 1.0, -.02, null, 28), loop(7, (i, a) => pearl('trang', .2, .18, .2, .12 * Math.sin(a), 1.14, -.02 + .12 * Math.cos(a))), pearl('trang', .22, .2, .22, 0, 1.18, -.02)];
FOLKS.lua = [torso('las', CH, .36), O(CH, sL.w, sL.h, sL.d, 0, sL.y, 0, null, 1, 48, 30), ear(CH, CH2, .29, 1.0, .3), O('trang', .19, .13, .16, 0, .60, .24, null, 1, 28, 18), nose(.64, .325, .065, 'hong'), smile(skull(.19, .13, .16, .60, .24), .578, .032, .014), two((s) => plank('trang', .028, .04, .012, s * .015, .553, .31)), eyes(sL, .16, .73, 1.05), cheeks(sL, .245, .63, CH), two((s) => loop(2, (i) => plank('toc', .11, .006, .006, s * .18, .615 - i * .035, .27, [0, s * .5, s * (.12 - i * .24)]))),
  O('kem', .2, .2, .05, 0, .3, .145, null, 1, 26, 16), O('do', .36, .07, .35, 0, .475, .01, null, 1, 30, 10), plank('do', .09, .16, .03, .08, .40, .17, [-.2, 0, .25]), soles(CH2), loop(7, (i) => pearl(CH2, .05, .05, .1, .06 * Math.sin(i * .9), .12 + i * i * .009, -.18 - i * .055)), K('las', .008, .006, .2, .06, .96, 0, [0, 0, -.3], 5), loop(5, (i) => pearl('vang', .04, .06, .04, .12 + i * .022, 1.13 - i * .01 + (i % 2) * .03, 0))];
for(const [id,parts] of Object.entries(FOLKS)){
  const center=id==='co'?1:id==='ech'?.66:.72;
  for(const part of parts.flat(Infinity)){
    const y=(Math.min(...part.p.filter((_,j)=>j%3===1))+Math.max(...part.p.filter((_,j)=>j%3===1)))*.5;
    const mid=k=>{let a=9,b=-9;for(let i=k;i<part.p.length;i+=3){a=Math.min(a,part.p[i]);b=Math.max(b,part.p[i])}return(a+b)/2};
    part.vest=Math.abs(mid(0))<.15 && mid(2)>-.12 && y>(id==='co'?.2:.142) && y<(id==='co'?.56:.5); // áo xống sẵn có: cởi ra khi mặc áo được tặng
    if(y>center-.19)tip(part,center,.23);
  }
}

export const TREES = [
  [O('than', 0.20, 0.07, 0.20, 0, 0.02, 0), K('nonla', 0.018, 0.014, 0.20, 0, 0, 0, null, 6), two((m) => O('nonla', 0.17, 0.04, 0.09, m * 0.08, 0.21, 0, [0, 0, m * 0.45], 1, 8, 5))],
  [K('than', 0.055, 0.04, 0.42, 0, 0, 0, null, 8), O('las', 0.52, 0.42, 0.52, 0, 0.58, 0), O('nonla', 0.36, 0.28, 0.36, 0.03, 0.76, 0.02)],
  orchard(),
];
export const NATURE = {
  xoai: [O('xoai', 0.209, 0.266, 0.199, 0, 0, 0, [0, 0, 0.25],1,12,7), O('la',.106,.037,.073,.062,.123,.012,[.05,.13,-.35]), K('lad', 0.012, 0.01, 0.06, 0, 0.12, 0, null, 5)],
  cam: [O('cam', 0.23, 0.22, 0.23,0,0,0,null,1,12,7), O('la', 0.10, 0.025, 0.06, 0.04, 0.115, 0, [0, 0, 0.3], 1, 7, 4)],
  thanhlong: [O('thanhlong', 0.21, 0.26, 0.21,0,0,0,null,1,12,7), [0, 1.3, 2.5, 3.8, 5].map((a, i) => O('tlla', 0.05, 0.12, 0.03, Math.cos(a) * 0.09, 0.02 + (i % 3 - 1) * 0.07, Math.sin(a) * 0.09, [0, -a, 0.6 * (i % 2 ? 1 : -1)], 1, 6, 4)), K('tlla', 0.04, 0.005, 0.10, 0, 0.12, 0, null, 6)],

  mangcut: [O('#6B2F52', .23, .22, .23, 0, 0, 0, null, 1, 14, 9), loop(4, (i, a) => O('#9CC46B', .11, .03, .09, .05 * Math.cos(a), .10, .05 * Math.sin(a), [0, -a, .25], 1, 8, 4)), K('lad', .016, .013, .06, 0, .11, 0, null, 5)],
  chomchom: [O('#E8484F', .20, .22, .20, 0, 0, 0, null, 1, 12, 8), loop(22, (i) => { const y = 1 - (i + .5) / 11, q = Math.sqrt(1 - y * y), a = i * 2.4; return K(i % 3 ? '#F26D5E' : '#C9D667', .012, .003, .075, .095 * q * Math.cos(a), .105 * y, .095 * q * Math.sin(a), [Math.acos(y) * Math.sin(a), 0, -Math.acos(y) * Math.cos(a)], 4); }), K('lad', .012, .01, .05, 0, .11, 0, null, 5)],

  palm:[loop(9,i=>K(i%3?'thans':'go',.155-i*.008,.13-i*.008,.25,i*i*.005,.12+i*.22,0,[0,0,-i*.044],9)),
    loop(2,j=>loop(j?6:8,(i,a)=>blade(j?'#83C568':i%2?'#53AC69':'#49A776',.36,2.01,0,a+j*.44,1.29-j*.46+.124*Math.sin(3*a),.288,-.58+j*.69+.126*Math.sin(a*3),.389))),
    loop(4,(i,a)=>O('dephong',.25,.29,.25,.35+.17*Math.sin(a),1.89,.17*Math.cos(a),null,1,10,6))],
  rock:[O('#948D88',.89,.75,.78,0,.22,0,null,.76,16,9),bead('dasang',.43,.39,.4,.36,.1,.17),shrub(-.24,0,-.19,.47),spray(.1,0,.3,.35)],
  tuft:loop(3,(i,a)=>O(i%2?'#A9D979':'#88C267',.081,.141,.061,.048*Math.sin(a),.058,.048*Math.cos(a),[.43+.22*i,a,0],1,5,4)),
  sprout: [O('than', 0.17, 0.05, 0.17, 0, 0.01, 0), two((m) => O('nonla', 0.11, 0.03, 0.06, m * 0.05, 0.10, 0, [0, 0, m * 0.6], 1, 7, 4)), K('nonla', 0.012, 0.01, 0.09, 0, 0, 0, null, 5)],
  oc: [K('dadam', 0.085, 0.01, 0.20, 0, 0.07, 0, [1.35, 0, 0.5], 22), O('kem', 0.14, 0.12, 0.12, 0.05, 0.06, -0.06), O('mo', 0.07, 0.05, 0.05, 0.08, 0.06, -0.02, null, 1, 7, 5)],
  so: [O('hong', 0.27, 0.07, 0.23, 0, 0.05, 0,null,1,24,12), [-0.8, -0.4, 0, 0.4, 0.8].map((a) => O('kem', 0.028, 0.03, 0.18, Math.sin(a) * 0.075, 0.082, Math.cos(a) * 0.03 + 0.01, [0, a, 0], 1, 6, 4)), O('ma', 0.10, 0.05, 0.06, 0, 0.05, -0.105)],
  sao: [Array.from({ length: 5 }, (_, i) => { const a = i / 5 * Math.PI * 2 + 0.3; return O('xoaid', 0.197, 0.075, 0.105, Math.cos(a) * 0.09, 0.045, Math.sin(a) * 0.09, [0, -a, 0], 1, 14, 8); }), O('vang', 0.09, 0.06, 0.09, 0, 0.06, 0, null, 1, 8, 5)],
};
const bloom=(c,heart,n,r,s)=>[spray(0,.02,0,.39,11,.26),loop(4,(i,a)=>{
  const x=.16*Math.sin(a),z=.15*Math.cos(a),y=.26+(i%3)*.095;
  return [K('lad',.014,.009,y,x,0,z,null,4),daisy(c,x,y,z,.145,true),bead(heart,.086,.065,.086,x,y+.036,z)];
})];
export const FLOWERS = { hoado: bloom('do', 'vang', 5, 0.062, 0.11), hoavang: bloom('vang', 'xoaid', 7, 0.058, 0.075), hoatim: bloom('tim', 'trang', 5, 0.055, 0.12), hoatrang: bloom('#FFFDF4', 'vang'), hoacam: bloom('#FF9A3D', 'vang'), hoahong: bloom('#FF9FC0', '#FFF0B8'), hoaxanh: bloom('#6FB4F2', '#FFFDF4'), hoaden: bloom('#5A2745', 'do'), hoakim: bloom('#FFD23F', '#FFFDF4') };
for (const [k, c] of [['hatdo', 'do'], ['hatvang', 'vang'], ['hattim', 'tim'], ['hattrang', '#DCE8EE']]) NATURE[k] = [B('giay', 0.30, 0.38, 0.09, 0, 0, 0, null, 0.35), O(c, 0.17, 0.17, 0.05, 0, 0.18, 0.045), O('trang', 0.06, 0.06, 0.05, 0, 0.18, 0.065), B(c, 0.31, 0.06, 0.10, 0, 0.32, 0, null, 0.35)];

export const fish = (c, c2, { L = 0.62, H = 0.28, belly = 'kem', fin = c2, bars = 0, whisk = false } = {}) => [O(c, L, H, H * 0.55, 0, 0, 0), O(belly, L * 0.86, H * 0.62, H * 0.52, 0.01, -H * 0.17, 0), two((m) => O(fin, L * 0.26, H * 0.30, 0.03, -L * 0.54, m * H * 0.20, 0, [0, 0, -m * 0.7], 1, 9, 6)), O(fin, L * 0.36, H * 0.36, 0.03, -0.02, H * 0.48, 0, [0, 0, 0.15]), two((m) => [O('trang', H * 0.26, H * 0.26, 0.04, L * 0.31, H * 0.10, m * H * 0.20), O('muc', H * 0.15, H * 0.17, 0.04, L * 0.32, H * 0.10, m * (H * 0.20 + 0.015), null, 1, 7, 5), O(fin, L * 0.17, H * 0.22, 0.03, L * 0.08, -H * 0.12, m * H * 0.27, [0, 0, -0.6], 1, 8, 5)]),
  Array.from({ length: bars }, (_, i) => O(c2, L * 0.07, H * 0.62, H * 0.57, L * (0.12 - i * 0.16), H * 0.12, 0)), whisk ? two((m) => O(c2, 0.16, 0.014, 0.014, L * 0.52, -H * 0.18, m * 0.05, [0, -m * 0.5, -0.4], 1, 6, 4)) : []];


function tiledRoof(shop){
  const tiles=[],n=15;
  const palette=shop?['#419D96','#48AC9E','#46A29F']:['#D4634B','#EB7857','#DF6A54'];
  for(const sign of [-1,1])for(let j=0;j<n;j++){
    const p=[],q=[],idx=[];
    for(let k=0;k<=8;k++)for(let a=0;a<7;a++){
      const t=k/8,x=(j+a/6-n/2)*4.4/n;
      const curl=(sign<0?.064:.153)*Math.pow(Math.abs(x)/2.2,6);
      const ridge=Math.cos(a*Math.PI/3)*(sign<0?.54:1);
      const y=2.92-1.2*t*(1.38-.38*t)+curl+.064*ridge+(k%2?.012:0);
      p.push([x,y,sign*(t*1.75+(k===8&&sign>0?.016*ridge:0))]);
      const nx=.63*Math.sin(a*Math.PI/3)-.24*x*curl, nz=sign*(.95-.52*t);
      const l=Math.hypot(nx,1,nz);q.push([nx/l,1/l,nz/l]);
      if(k&&a){const i=p.length-1;idx.push(i-8,i-1,i,i-8,i,i-7)}
    }
    const tile=finish(p,q,sign>0?idx:idx.reverse(),palette[(j*7+(j>>1))%3],0,0,0);
    for(let i=0;i<tile.k.length;i++)tile.k[i]*=(Math.floor(i/21)%2?1.045:.94);
    tiles.push(tile);
  }
  return [tiles,roof(shop?'#186763':'#A13B28',4.36,1.14,3.48,1.57),
    K('god',.115,.115,4.42,0,2.95,0,[0,0,1.571],10),
    loop(17,i=>K(shop?'ngocd':'ngoid',.12,.14,.249,(i-8)*.25,2.98,0,[0,0,1.571],9)),
    two(s=>[K('god',.15,.1,.58,2.03*s,3.06,0,[0,0,-s*1.12],9),O('gos',.24,.24,.24,s*2.25,3.19,0,null,1,14,8),
      K('god',.082,.082,2.18,2.175*s,2.44,.86,[-.98,0,0],9)]),
    plank('god',4.32,.13,.14,0,1.61,1.64),loop(15,i=>K(shop?'ngocd':'ngoid',.097,.098,.124,(i-7)*4.4/15,1.697+.19*Math.pow(Math.abs(i-7)/7.5,6),1.735,[1.571,0,0],20))];
}
function lantern(x,y,z){
  return [K('cua',.014,.014,.28,x,y+.14,z,null,6),
    O('#ff3722',.39,.46,.39,x,y,z,null,.86,12,6),
    two(s=>K('vang',.094,.094,.047,x,y+s*.22-.02,z,null,8)),
    loop(8,(i,a)=>bead('#FF9750',.027,.33,.025,x+.188*Math.cos(a),y,z+.188*Math.sin(a))),
    K('do',.036,.018,.145,x,y-.39,z,null,7),bead('vang',.075,.07,.075,x,y-.27,z)];
}
function jar(x,z){
 return [O('#6479AC',.452,.526,.452,x,.26,z),K('kem',.231,.23,.085,x,.23,z,null,32),K('cana',.233,.233,.02,x,.254,z,null,32),K('cana',.13,.17,.08,x,.46,z,null,12),spray(x,.49,z,.36,10,.39)];
}
function vine(x,y,z,r){
  return [spray(x,y,z,r*1.32,9,.16),loop(3,(i,a)=>{
    const u=x+Math.sin(a)*r*.6,v=z+Math.cos(a)*r*.65;
    return [bead(i%2?'#D3155D':'#FF3881',r*.7,r*.61,r*.61,u,y+.12,v),daisy(i%2?'#FF88AF':'#EB567F',u,y+.187,v+.093,r*.518)];
  })];
}
function cottage(shop){
 const shutter=shop?'#94442D':'#137E79', solid=[
    B('#988575',3.86,.21,2.84,0,0,0),B(shop?'#FFE1AD':'#FFDB95',3.60,1.53,2.50,0,.14,0,null,.135),
    tiledRoof(shop),plank('god',3.8,.16,.2,0,1.52,1.27),
    B('toc',.91,1.39,.16,0,.09,1.25),loop(5,i=>plank(i%2?'#A75932':'#B86938',.142,1.14,.07,(i-2)*.15,.74,1.36)),
    plank('cua',.71,.45,.045,0,1.01,1.405),loop(4,i=>plank('rom',.115,.34,.03,(i-1.5)*.16,1.01,1.435)),
    plank('god',.72,.034,.05,0,1.02,1.452),O('vang',.085,.085,.08,.24,.59,1.42),
    B('gos',1.11,.12,.38,0,.08,1.51),B('god',1.28,.095,.51,0,0,1.55),
    two(s=>[plank('god',.15,1.53,.18,s*1.73,.85,1.26),plank('god',.10,1.5,.13,s*.48,.87,1.29),
      plank('god',.73,.87,.11,s*1.12,.888,1.28),plank('gos',.98,.095,.26,s*1.12,.46,1.39),
      plank('god',.045,.8,.05,s*1.12,.91,1.38),plank('god',.67,.04,.06,s*1.12,1,1.39),
      two(a=>[plank(shutter,.193,.84,.11,s*1.12+a*.445,.91,1.34,[0,-a*.32,0]),
        loop(4,i=>plank(shop?'gos':'#42B0A2',.17,.081,.07,s*1.12+a*.445,.652+i*.172,1.402,[.36,-a*.32,0]))]),
      lantern(s*.54,1.24,1.63),shrub(1.67*s,0,.94,.51)]),
    K('ngoid',.16,.15,.93,-1.33,2.41,-.53,null,22),K('god',.205,.205,.12,-1.33,3.22,-.53,null,24),
  ];
  if(shop)solid.push(loop(10,i=>[plank(i%2?'khan':'kem',.372,.09,.63,(i-4.5)*.37,1.48,1.68,[.35,0,0]),O(i%2?'khan':'kem',.37,.225,.073,(i-4.5)*.37,1.33,1.965,null,.5,12,5)]),
    two(s=>[plank('go',.96,.38,.52,1.2*s,.2,1.54),loop(3,i=>[plank('gos',.97,.084,.04,1.2*s,.09+i*.128,1.82),
      loop(2,j=>O(s>0?['cam','xoai','cam'][i]:['las','thanhlong','do'][i],.28,.28,.28,1.2*s+(i-1)*.29,.47+j*.1,1.69-j*.24,null,1,10,6))])]),
    B('god',1.65,.54,.14,0,1.82,1.73),B('rom',1.53,.44,.08,0,1.87,1.81),O('ngocd',.55,.27,.08,.06,2.09,1.87),O('ngocd',.22,.29,.07,-.22,2.09,1.87),bead('kem',.08,.08,.05,.2,2.115,1.91),two(s=>bead('ngoi',.19,.2,.06,.56*s,2.09,1.87)));
  else solid.push(jar(-1.57,1.48),jar(1.65,1.5),
    loop(4,i=>vine(1.9-i*.24,1.92+i*.099,1.76-i*.17,.285+.052*Math.cos(i*3))),
    vine(1.58,1.983,1.61,.341),loop(3,i=>vine(1.93-.09*Math.cos(i*4),1.72-.41*i,1.63,.29)),
    two(s=>loop(3,i=>daisy(['hong','vang','do'][i],s*1.07+i*.14-.14,.58,1.48,.11))));
  return {solid,glow:two(s=>plank('trang',.62,.71,.04,1.12*s,.91,1.35))};
}
export const BUILD={home:cottage(false),shop:cottage(true)};
const hut = (wall, top, top2, extra) => ({ solid: [K('daxam', 0.98, 0.98, 0.10, 0, 0, 0, null, 20), K(wall, 0.86, 0.80, 1.05, 0, 0.06, 0, null, 20), K(top, 1.22, 0.52, 0.55, 0, 0.98, 0, null, 20), K(top, 0.60, 0.04, 0.52, 0, 1.46, 0, null, 18), K(top2, 1.24, 1.20, 0.07, 0, 0.96, 0, null, 20), K(top2, 0.62, 0.58, 0.07, 0, 1.44, 0, null, 18), O(top2, 0.20, 0.20, 0.20, 0, 1.98, 0), B('cua', 0.58, 0.82, 0.14, 0, 0.06, 0.80, null, 0.3), B('gos', 0.44, 0.70, 0.08, 0, 0.08, 0.86, null, 0.35), O('vang', 0.05, 0.05, 0.05, 0.14, 0.42, 0.91, null, 1, 6, 5), extra],
  glow: [two((m) => O('trang', 0.24, 0.26, 0.08, m * 0.55, 0.62, 0.62, [0, m * 0.74, 0]))] });
Object.assign(BUILD, {
  meo: hut('kem', 'muop', 'muopd', [two((m) => K('muop', 0.20, 0.02, 0.36, m * 0.42, 1.70, 0.05, [0, 0, -m * 0.35], 8))]),
  nghe: hut('tuongs', 'rom', 'romd', [two((m) => K('sung', 0.09, 0.01, 0.42, m * 0.42, 1.72, 0.1, [0, 0, -m * 0.7], 8))]),
  ech: hut('kem', 'com', 'comd', [two((m) => [O('com', 0.36, 0.36, 0.34, m * 0.32, 1.66, 0.28), O('trang', 0.22, 0.24, 0.12, m * 0.32, 1.68, 0.41), O('muc', 0.10, 0.14, 0.06, m * 0.32, 1.68, 0.47, null, 1, 8, 6)])]),
});
Object.assign(BUILD, {
  tep: hut('#CFE6EA', 'cana', '#3F7FA8', [two((m) => O('#CFE6EA', .26, .26, .14, m * .5, 1.5, .1, null, 1, 16, 12)), loop(3, (i) => O('dasang', .2, .13, .17, -.95 + i * .14, .06, .78 - i * .1, null, .8, 12, 8))]),
  sim: hut('#EFE0C8', NH2, '#6D5243', [loop(3, (j) => loop(10, (i, a) => K('#A78468', .05, .005, .26, (1.05 - j * .22) * Math.sin(a + j * .3), 1.1 + j * .17, (1.05 - j * .22) * Math.cos(a + j * .3), [.9 * Math.cos(a + j * .3), 0, -.9 * Math.sin(a + j * .3)], 6)))]),
  gung: hut('#FFF3E2', CA, '#D06A2C', [two((m) => [K(CA, .2, .015, .42, m * .42, 1.66, .05, [0, 0, -m * .35], 8), K('toc', .09, .012, .18, m * .5, 1.88, .05, [0, 0, -m * .35], 8)])]),
  buoi: hut('#F0DFC0', GA, '#6E4630', [two((m) => [O(GA, .42, .42, .26, m * .46, 1.7, .05, null, 1, 16, 12), O(GA2, .24, .24, .12, m * .46, 1.7, .17, null, 1, 14, 10)])]),
  lua: hut('#F7EBC8', '#E2B84C', '#C2952F', [two((m) => [O(CH, .5, .5, .2, m * .48, 1.74, .05, null, 1, 18, 12), O(CH2, .32, .32, .1, m * .48, 1.74, .14, null, 1, 16, 10)])]),
});
for(const id of ['meo','nghe','ech','tep','sim','gung','buoi','lua']){
  const hut=BUILD[id].solid;
  hut.push(loop(24,(i,a)=>K(i%2?'rom':'romd',.062,.027,.91,.865*Math.sin(a),1.23,.865*Math.cos(a),[-.88,a,0],6)),
    K('god',1.24,1.25,.068,0,.91,0,null,24),plank('god',.7,.09,.2,0,.88,.89),lantern(-.46,.72,1),
    two(s=>shrub(.78*s,0,.45,.42)),spray(.62,.05,.72,.4),loop(3,i=>daisy('hong',.46+i*.14,.32,.82,.14)));
}
// Sạp vải của Miss Velvet: mái bạt sọc, quầy vải cuộn, sào treo áo
const tee = (c, x) => [plank(c, .24, .34, .05, x, 1.05, -.30), two((m) => plank(c, .13, .13, .05, x + m * .16, 1.16, -.30, [0, 0, m * .55])), K('god', .008, .008, .09, x, 1.22, -.30, null, 6)];
BUILD.tam = { solid: [B('daxam', 2.0, .06, 1.1, 0, 0, 0, null, .3), two((m) => [K('god', .05, .05, 1.72, m * .93, .02, -.42, null, 12), K('god', .05, .05, 1.46, m * .93, .02, .42, null, 12)]),
  loop(8, (i) => [plank(i % 2 ? '#8E79C6' : 'kem', .275, .05, 1.12, (i - 3.5) * .272, 1.62, .02, [.25, 0, 0]), O(i % 2 ? '#8E79C6' : 'kem', .272, .20, .06, (i - 3.5) * .272, 1.42, .57, null, .5, 16, 8)]),
  B('go', 1.66, .46, .44, 0, .05, .22, null, .15), B('gos', 1.78, .07, .54, 0, .50, .22, null, .3), loop(5, (i) => [K(['do', 'vang', 'cana', '#F28FAB', 'las'][i], .075, .075, .40, -.62 + i * .165, .65, .22, [1.571, 0, 0], 18), K('kem', .025, .025, .42, -.62 + i * .165, .65, .22, [1.571, 0, 0], 10)]),
  O('ngoc', .26, .18, .16, .46, .66, .22, null, .5, 20, 12), O('kem', .10, .14, .10, .62, .66, .22, null, 1, 14, 10), K('god', .02, .02, 1.84, 0, 1.27, -.30, [0, 0, 1.571], 10), tee('do', -.62), tee('vang', -.16), tee('ngoc', .30), tee('#F28FAB', .72),
  shrub(-1.05, 0, .25, .30)], glow: [O('trang', .17, .20, .17, .84, 1.16, .44, null, 1, 14, 10)] };
export const DOCK = { plank: [[-0.375, -0.125, 0.125, 0.375].map((z, i) => B(i % 2 ? 'gos' : 'go', 1.24, 0.09, 0.225, 0, -0.07, z, null, 0.25))], post: [K('god', 0.09, 0.08, 1.0, 0, -0.62), O('kem', 0.18, 0.08, 0.18, 0, 0.38, 0)] };
DOCK.plank.push(loop(4,i=>[two(s=>bead('god',.044,.023,.044,s*.522,.017,i*.25-.375)),
  loop(2,j=>bead(j?'romd':'god',.48,.009,.018,.18-j*.32,.018,i*.25-.428+j*.103))]));
DOCK.post.push(loop(3,i=>K('rom',.101,.1,.044,0,.174+i*.05,0,null,10)));
export const MISC = {
  hopthu: [K('god', .045, .038, .62, 0, 0, 0, null, 9), B('do', .31, .20, .40, 0, .58, 0, null, .2), O('do', .31, .28, .40, 0, .77, 0, null, .7, 20, 12), B('#C7363F', .33, .03, .42, 0, .565, 0), B('kem', .20, .035, .02, 0, .79, .192), O('trang', .10, .10, .03, 0, .69, .198, null, 1, 12, 8)], cothu: [K('bac', .014, .014, .36, .18, .68, -.04, null, 6), B('vang', .02, .12, .17, .18, .93, .035), B('#FFFDF4', .17, .018, .16, 0, .805, .25, [.2, 0, 0])],
  bob: [O('trang', 0.17, 0.17, 0.17), O('do', 0.175, 0.10, 0.175, 0, 0.045, 0), K('muc', 0.012, 0.012, 0.10, 0, 0.08, 0, null, 5)], line: [K('trang', 0.006, 0.006, 1, 0, 0, 0, null, 4)],
  ring: Array.from({ length: 16 }, (_, i) => { const a = i * Math.PI / 8; return O('trang', 0.066, 0.012, 0.018, Math.sin(a) * 0.3, 0, Math.cos(a) * 0.3, [0, a, 0], 1, 6, 4); }), puff: [O('trang', 1, 1, 1, 0, 0, 0, null, 1, 8, 6)], arrow: [K('vang', 0.01, 0.17, 0.26, 0, 0, 0, null, 12), O('vang', 0.34, 0.10, 0.34, 0, 0.27, 0)],
};

const legs = (c, w, d, h, r = 0.05) => [-1, 1].flatMap((a) => [-1, 1].map((b) => K(c, r, r * 1.15, h, a * w, 0, b * d, null, 8)));
export const FURN = { // tâm ở giữa phần sàn chiếm chỗ, mặt trước hướng +z
  giuong: [legs('go', 0.82, 1.32, 0.24, 0.07), B('gos', 1.84, 0.16, 2.84, 0, 0.20), B('go', 1.90, 0.95, 0.12, 0, 0.10, -1.38, null, 0.25), [-0.6, -0.2, 0.2, 0.6].map((x) => K('rom', 0.06, 0.06, 0.86, x, 0.16, -1.30, null, 8)), B('kem', 1.68, 0.22, 2.60, 0, 0.32, 0.02, null, 0.3), B('ngoc', 1.76, 0.25, 1.70, 0, 0.33, 0.52, null, 0.3), B('trang', 1.77, 0.26, 0.30, 0, 0.33, -0.36, null, 0.3), two((m) => O('trang', .79, .321, .48, m * 0.42, 0.62, -0.95, null, 0.6)), [-0.5, 0.05, 0.6].flatMap((x, i) => [0.1, 0.75].map((z) => O('vang', 0.16, 0.03, 0.16, x + (z > 0.5 ? 0.2 : 0), 0.585, z + 0.2)))],
  ghe: [legs('romd', 0.26, 0.24, 0.32), O('rom', 0.72, 0.16, 0.68, 0, 0.36, 0, null, 0.6), O('khan', 0.54, 0.13, 0.50, 0, 0.45, 0.02, null, 0.7), O('rom', 0.74, 0.66, 0.13, 0, 0.74, -0.27, [-0.12, 0, 0], 0.8), O('romd', 0.50, 0.42, 0.10, 0, 0.74, -0.225, [-0.12, 0, 0], 0.8), two((m) => O('rom', 0.10, 0.12, 0.52, m * 0.34, 0.58, 0, null, 0.7))],
  bantra: [legs('god', 0.76, 0.26, 0.38, 0.06), B('go', 1.80, 0.12, 0.80, 0, 0.36, 0, null, 0.3), O('cana', 0.30, 0.25, 0.27, -0.10, 0.60, 0), K('cana', 0.03, 0.02, 0.16, 0.10, 0.62, 0, [0, 0, -0.9], 7), O('trang', 0.09, 0.06, 0.09, -0.10, 0.73, 0), [[0.38, 0.14], [0.52, -0.16], [-0.52, 0.10]].map(([x, z]) => K('trang', 0.05, 0.07, 0.09, x, 0.48, z, null, 9))],
  kesach: [B('go', 1.84, 1.75, 0.16, 0, 0, -0.32, null, 0.15), two((m) => B('go', 0.12, 1.78, 0.70, m * 0.88, 0, -0.04, null, 0.2)), [0.02, 0.56, 1.10, 1.68].map((y) => B('gos', 1.80, 0.09, 0.68, 0, y, -0.04, null, 0.2)), [0.11, 0.65, 1.19].flatMap((y, r) => Array.from({ length: 9 }, (_, i) => (i === 4 + r ? O(['las', 'vang', 'hong'][r], 0.22, 0.24, 0.22, -0.72 + i * 0.18, y + 0.14, 0) : B(['do', 'cana', 'vang', 'ngoc', 'tim', 'kem', 'xoaid'][(i * 3 + r * 2) % 7], 0.13, 0.32 + ((i * 7 + r) % 4) * 0.025, 0.40, -0.72 + i * 0.18, y, -0.02, null, 0.2))))],
  tu: [legs('god', 0.34, 0.28, 0.14), B('go', 0.90, 1.30, 0.78, 0, 0.12, 0, null, 0.15), two((m) => [B('gos', 0.38, 1.05, 0.05, m * 0.205, 0.26, 0.39, null, 0.2), O('vang', 0.06, 0.06, 0.06, m * 0.05, 0.80, 0.43, null, 1, 7, 5)]), B('god', 0.98, 0.09, 0.84, 0, 1.40, 0, null, 0.3)],
  longden: [K('god', 0.24, 0.20, 0.08, 0, 0), K('god', 0.035, 0.035, 1.55, 0, 0.05, -0.12, null, 8), O('god', 0.06, 0.06, 0.40, 0, 1.58, 0.02), O('do', 0.535, .61, .535, 0, 1.18, 0.12), [0.93, 1.42].map((y) => K('vang', 0.13, 0.13, 0.06, 0, y - 0.02, 0.12, null, 10)), K('vang', 0.03, 0.05, 0.20, 0, 0.72, 0.12, null, 7)],
  chaucay: [K('ngoi', 0.20, 0.28, 0.36, 0, 0), K('ngoid', 0.30, 0.30, 0.08, 0, 0.32), O('naud', 0.48, 0.08, 0.48, 0, 0.38, 0), Array.from({ length: 11 }, (_, i) => { const a = i * 2.4, r = 0.10 + (i % 4) * 0.07; return O(i % 3 ? 'la' : 'nonla', 0.30, 0.06, 0.22, Math.cos(a) * r, 0.55 + (i % 5) * 0.12, Math.sin(a) * r, [0.35 * Math.sin(a), -a, -0.35], 1, 9, 5); })],
  tham: [B('khan', 2.86, 0.03, 1.86, 0, 0, 0, null, 0.12), B('kem', 2.50, 0.034, 1.50, 0, 0, 0, null, 0.12), B('ngoc', 2.34, 0.038, 1.34, 0, 0, 0, null, 0.12), [-0.75, 0, 0.75].map((x) => [O('vang', 0.60, 0.02, 0.60, x, 0.038, 0), O('khan', 0.30, 0.024, 0.30, x, 0.044, 0)])],
  chieu: [B('rom', 1.84, 0.025, 1.84, 0, 0, 0, null, 0.1), [-0.72, 0.72].map((x) => B('khan', 0.12, 0.03, 1.80, x, 0, 0, null, 0.2)), [-0.45, -0.15, 0.15, 0.45].map((x) => B('romd', 0.03, 0.028, 1.78, x, 0, 0, null, 0.2))],
  tivi: [legs('god', 0.30, 0.22, 0.30), B('go', 0.90, 0.72, 0.66, 0, 0.28, -0.02, null, 0.22), B('kinh', 0.54, 0.46, 0.08, -0.11, 0.42, 0.30, null, 0.4), O('trang', 0.12, 0.05, 0.03, -0.24, 0.78, 0.35, [0, 0, 0.5]), [0.78, 0.62].map((y) => K('vang', 0.05, 0.05, 0.05, 0.31, y, 0.32, [Math.PI / 2, 0, 0], 9)), B('god', 0.14, 0.13, 0.04, 0.31, 0.40, 0.31, null, 0.3), two((m) => K('sat', 0.012, 0.012, 0.42, m * 0.12, 1.18, 0, [0, 0, -m * 0.5], 5))],
  beca: [B('go', 1.80, 0.50, 0.78, 0, 0, 0, null, 0.15), B('kinh', 1.62, 0.70, 0.64, 0, 0.50, 0, null, 0.12), B('bien', 1.66, 0.52, 0.67, 0, 0.50, 0, null, 0.12), B('god', 1.72, 0.07, 0.74, 0, 1.18, 0, null, 0.25), [[-0.4, 0.80, 'cam'], [0.25, 0.70, 'vang'], [0.55, 0.88, 'do']].map(([x, y, c]) => [O(c, 0.22, 0.13, 0.06, x, y, 0.335), O(c, 0.09, 0.13, 0.04, x - 0.12, y, 0.335)]), [-0.65, 0.05].map((x) => O('nonla', 0.06, 0.34, 0.05, x, 0.70, 0.335, [0, 0, 0.15]))],
  quat: [K('sat', 0.26, 0.22, 0.07, 0, 0), K('bac', 0.03, 0.03, 0.95, 0, 0.05, 0, null, 8), O('ngoc', 0.18, 0.18, 0.26, 0, 1.08, -0.06), K('bac', 0.33, 0.33, 0.05, 0, 1.08, 0.10, [Math.PI / 2, 0, 0], 18), [0, 2.09, 4.19].map((a) => O('ngoc', 0.30, 0.16, 0.04, Math.cos(a) * 0.15, 1.08 + Math.sin(a) * 0.15, 0.14, [0, 0, a])), O('trang', 0.12, 0.12, 0.07, 0, 1.08, 0.17)],
  dai: [legs('god', 0.28, 0.20, 0.42), B('go', 0.82, 0.08, 0.60, 0, 0.40, 0, null, 0.3), B('khan', 0.72, 0.42, 0.26, 0, 0.48, 0, null, 0.25), two((m) => [K('muc', 0.12, 0.12, 0.04, m * 0.21, 0.66, 0.13, [Math.PI / 2, 0, 0], 12), K('bac', 0.06, 0.06, 0.05, m * 0.21, 0.66, 0.14, [Math.PI / 2, 0, 0], 10)]), B('kem', 0.17, 0.12, 0.05, 0, 0.60, 0.12, null, 0.3), O('sat', 0.50, 0.05, 0.05, 0, 1.0, 0, null, 0.6), two((m) => K('sat', 0.02, 0.02, 0.12, m * 0.23, 0.88, 0, null, 5))],
  truong: [legs('god', 0.80, 0.28, 0.26, 0.06), B('go', 1.84, 0.14, 0.82, 0, 0.24, 0, null, 0.25), B('go', 1.84, 0.62, 0.12, 0, 0.34, -0.34, null, 0.25), two((m) => B('go', 0.12, 0.34, 0.74, m * 0.86, 0.34, 0, null, 0.3)), two((m) => O('ngoc', .811, .216, .65, m * 0.40, 0.45, 0.06, null, 0.55)), two((m) => O('vang', .442, .425, .208, m * 0.52, 0.66, -0.18, [-0.25, 0, 0], 0.7))],
  goimeo: [O('muop', 0.86, 0.24, 0.80, 0, 0.13, 0, null, 0.85), O('kem', 0.62, 0.12, 0.56, 0, 0.22, 0.02), two((m) => K('muop', 0.13, 0.02, 0.22, m * 0.25, 0.32, -0.30, [0, 0, -m * 0.2], 9)), two((m) => O('muc', 0.07, 0.04, 0.03, m * 0.14, 0.285, 0.06, null, 1, 7, 4))],
  binhgom: [K('cana', 0.16, 0.26, 0.30, 0, 0), O('cana', 0.54, 0.40, 0.54, 0, 0.38, 0), K('trang', 0.275, 0.275, 0.07, 0, 0.35, 0, null, 18), K('cana', 0.11, 0.15, 0.18, 0, 0.54), [-0.4, 0.1, 0.5].map((a, i) => [K('la', 0.014, 0.012, 0.42, a * 0.2, 0.88, 0, [0, 0, -a * 0.5], 5), O(['hong', 'vang', 'hong'][i], 0.17, 0.15, 0.17, a * 0.42, 1.10 - Math.abs(a) * 0.1, 0.02)])],
  dentrang: [K('god', 0.22, 0.18, 0.09, 0, 0), K('god', 0.03, 0.03, 0.30, 0, 0.06), O('den', 0.66, 0.66, 0.60, 0, 0.66, 0), O('vang', 0.12, 0.10, 0.03, -0.12, 0.74, 0.28), O('vang', 0.08, 0.07, 0.03, 0.12, 0.60, 0.285), O('vang', 0.06, 0.05, 0.03, 0.04, 0.82, 0.265)],
};

// Ảnh chân dung: đầu dân đảo thu nhỏ, ép dẹt trong khung gỗ
for (const [id, parts] of Object.entries(FOLKS)) {
  const mid = { co: 1.02, ech: .76, buoi: .9 }[id] ?? .86, head = parts.flat(Infinity).filter((p) => { let a = 9, b = -9; for (let i = 1; i < p.p.length; i += 3) { a = Math.min(a, p.p[i]); b = Math.max(b, p.p[i]); } return (a + b) / 2 > mid - .33; });
  FURN['anh' + id] = [B('gos', .84, .84, .09, 0, .16, 0, null, .2), plank(({ co: '#F3B8A8', meo: '#BFE3DC', nghe: '#F6DFA0', ech: '#F7C9D3', tam: '#D8CDF0', tep: '#BFE0EE', sim: '#CFE0C4', gung: '#CDC3EA', buoi: '#F6DFA0', lua: '#D5EBB0' })[id], .72, .72, .02, 0, .58, .045), plank('god', .5, .09, .34, 0, .05, 0), head.map((p) => ({ ...p, eye: false, p: p.p.map((v, i) => [v * .62, (v - mid) * .62 + .56, v * .12 + .088][i % 3]) }))];
}
NATURE.khoai = [O('#A34F6C', .56, .27, .27, 0, .16, 0, [0, .3, .12], .95, 28, 18), O('#A34F6C', .20, .13, .13, .29, .19, -.08, [0, .3, .4], 1, 18, 12), O('#8D3F5B', .10, .07, .07, -.30, .11, .09, [0, .3, .3], 1, 14, 10), two((m) => plank('#7E3650', .06, .008, .008, m * .10, .26 - m * .02, .115, [0, .3, .2]))];

function skiff(){
  return [loop(11,i=>{
    const x=(i-5)*.246,t=x/1.3;
    return [plank('gos',.245,.045,.76*(1-t*t*.86),x,.09+t*t*.15,0),
      two(s=>[plank('#075963',.33,.31,.065,x,.12+t*t*.18,s*.39*(1-t*t*.86),[0,s*t*.48,0]),
        plank('ngoi',.34,.05,.076,x,.247+t*t*.18,s*.39*(1-t*t*.86),[0,s*t*.48,0]),
        plank('rom',.34,.043,.084,x,.3+t*t*.18,s*.39*(1-t*t*.86),[0,s*t*.48,0])])];
  }),two(s=>plank('go',.19,.05,.68,s*.6,.28,0)),
  K('romd',.367,.367,.97,-.27,.288,0,[0,0,1.571],16),
  loop(4,i=>K('go',.378,.378,.036,-.73+i*.3,.288,0,[0,0,1.571],16)),
  K('toc',.312,.312,.055,.21,.287,0,[0,0,1.571],16),
  plank('god',.047,1.09,.045,.55,.54,-.23),plank('god',.37,.046,.055,.68,1.06,-.23),
  lantern(.827,.79,-.23)];
}

const fern=[spray(0,0,0,.35,6,.18),
  loop(3,(i,a)=>daisy(i===2?'#FFB969':'kem',.164*Math.cos(a),.21+.03*i,.158*Math.sin(a),.115))];
export const DECO={
  fern,
  banana:[loop(3,(i,a)=>K('romd',.079,.042,1.15,.1*Math.sin(a),.56,.1*Math.cos(a),[.17,a,0],6)),
    loop(6,(i,a)=>blade(['#228657','#67B765','#94CC67'][i%3],0,1.06,0,a,.87-i*.058,.18,-.51+i*.16,.36)),spray(0,0,0,.63,10,.49)],
  bamboo:loop(3,(i,a)=>{
    const x=.207*Math.cos(a),z=.207*Math.sin(a);
    return [K('reu',.06,.047,1.69+i*.21,x,0,z,null,7),loop(5,j=>K('rom',.068,.064,.033,x,.21+j*.33,z,null,6)),
      loop(4,(j,b)=>blade(j%3?'las':'#94CC67',x,1.27+i*.21+j*.044,z,b+i,.46,.115,-.154,.184))];
  }),
  bush:[shrub(0,0,0,.48),two(s=>daisy('hong',s*.26,.37,.31,.14))],
  fence:[loop(3,i=>[K('gos',.069,.07,.63,i*.48-.48,0,0,null,7),K('rom',.074,.074,.044,i*.48-.48,.47,0,null,7)]),
    loop(2,i=>K('thans',.049,.049,1.23,0,.2+i*.25,.035,[0,0,1.571],8))],
  laundry:[two(s=>K('thans',.037,.036,1.4,s*.729,0,0,null,7)),plank('kem',1.52,.021,.021,0,1.3,0),
    loop(3,i=>[plank(['kem','ngoc','khan'][i],.36,.53-i*.06,.05,(i-1)*.436,1.049+i*.03,.02),
      plank('vang',.36,.045,.055,(i-1)*.436,.87+i*.06,.02)])],
  lotus:[K('#449359',.32,.32,.018,0,0,0,null,22),K('#82B93D',.219,.219,.024,.35,.002,-.19,null,18),loop(2,j=>loop(8,(i,a)=>blade(j?'#FFDDEB':'#FF6393',0,.024,0,a+j*.4,.238-j*.09,.072,.106+j*.124,.046))),bead('vang',.111,.19,.11,0,.108,0)],
  reeds:[spray(0,0,0,.38,11,.63),two(s=>[K('lad',.012,.012,.68,s*.11,0,0,null,4),bead('god',.06,.23,.06,s*.11,.68,0)])],
  shellbed:loop(7,(i,a)=>bead(i%3?'romd':'kem',.12,.062,.09,Math.cos(a)*i*.079,.016,Math.sin(a)*i*.066)),
  stone:O('#FFF1D6',.69,.044,.456,0,.012,0,null,.79,18,8),
  boat:skiff(),
  grove:[K('than',.22,.14,1.23,0,0,0,null,9),
    O('la',2.2,1.41,2.12,0,1.56,0,null,1,14,7),
    O('#90C966',1.67,.98,1.63,0,2,0,null,1,12,6)],
  shoot:[K('la',.025,.016,.19,0,0,0,null,4),two(s=>blade('nonla',0,.157,0,s*1.57,.13,.068,.094,.046))],
  fish:[bead('#087A86',.46,.039,.18,0,0,0),two(s=>bead('#087A86',.17,.035,.075,-.221,0,s*.044,[0,s*.45,0]))],
  petal:bead('hong',.118,.036,.068,0,0,0,[.62,0,.2]),
  moth:[two(s=>bead('vang',.14,.035,.182,s*.074,0,0,[0,0,s*.6])),bead('god',.024,.04,.16,0,0,0)],
  gull:two(s=>bead('kem',.45,.086,.179,s*.189,.07,0,[0,0,s*.25])),
};

export const BLOCK=[plank('go',3.64,1.64,2.5,0,.82,0),roof('go',4.35,1.32,3.51,1.62)];

// Room shell in a single batch. Floor boards stop at the inside of the sill.
export function workshop(w,d){
  const cx=(w-1)/2, cz=(d-1)/2, cua=(w>>1)-1; // cua: tấm thảm đặt trước cửa
  const pieces=[plank('#A26343',w+.48,.26,d+.24,cx,-.14,cz-.12),plank('god',w+.48,.21,.105,cx,-.125,d-.5),
    plank('#FFE6BF',w+.45,2.93,.22,cx,1.43,-.62),
    plank('ngocd',w,.95,.11,cx,.47,-.47),plank('god',w+.45,.17,.33,cx,2.93,-.62),
    plank('gos',w,.105,.13,cx,1,-.41),plank('god',w,.14,.155,cx,.07,-.39),
    loop(w*4,i=>plank(i%2?'#3D8E82':'#368477',.237,.8,.04,-.37+i*.25,.52,-.41)),
    loop(w*2,i=>loop(4,j=>{
      const x=i*.5-.25+(j%2)*.24,y=1.32+j*.44;
      return [plank('#F0B774',.13,.13,.02,x,y,-.502,[0,0,.785]),plank('kem',.07,.07,.02,x,y,-.486,[0,0,.785])];
    }))];
  for(let j=0;j<d*2;j++){
    let a=-.5;
    for(let k=0;a<w-.51;k++){
      const b=Math.min(w-.5,a+(k===0?1+j%3*.48:2)),x=(a+b)/2,z=j*.5-.25;
      pieces.push(plank(['#CA8855','#D9945F','#DF9D69','#D08A5D','#DB9765'][(j*3+k*7)%5],b-a-.008,.089,.493,x,-.045,z),
        loop(4,i=>bead(i%2?'#BA7045':'#E9A863',(b-a)*(.33+.17*Math.sin(i+3*k)),.004,.024,x+.21*Math.cos(i+j),0,z-.164+i*.107)),
        two(s=>bead('god',.027,.005,.027,x+s*((b-a)/2-.06),.001,z+.081)));
      a=b;
    }
  }
  const panes=[];
  for(const s of [-1,1]){
    const a=cx+s*(w/2+.111),x=cx+s*2;
    pieces.push(plank('#F6CC8A',.22,2.92,d,a,1.43,cz),plank('ngocd',.27,1,d,a,.5,cz),
      plank('gos',.33,.115,d,a,.99,cz),plank('god',.35,.17,d+.17,a,2.93,cz),two(k=>plank('god',.33,2.98,.29,a,1.44,cz+k*(d/2-.079))),
      loop(Math.ceil((d-.1)/.3),i=>plank('gos',.29,.94,.022,a,.47,-.45+i*.3)),
      plank('god',1.89,1.47,.13,x,1.874,-.398),
      plank('cua',.066,1.29,.08,x,1.89,-.239),plank('cua',1.66,.058,.078,x,1.89,-.232),
      plank('gos',2.04,.118,.38,x,1.162,-.27),
      loop(4,i=>K(i%2?'rom':'romd',.057,.057,1.89,x,2.64-i*.089,-.172,[0,0,1.571],8)),
      two(k=>[plank('cua',.026,.42,.045,x+k*.62,2.50,-.106),
        loop(3,j=>O(j%2?'ngoc':'ngocd',.179,1.33,.166,x+k*(.78+j*.092),1.91,-.197,[0,0,-k*.076],.64,8,5)),
        plank('rom',.346,.075,.197,x+k*.865,1.66,-.197)]),
      K('ngoi',.102,.15,.201,x+s*.48,1.21,-.21,null,10),spray(x+s*.48,1.39,-.21,.302,11,.38),
      lantern(cx+s*(w/2-.52),2.18,.06),K('god',.014,.014,.69,cx+s*(w/2-.52),2.23,.06,null,5),
      loop(4,i=>plank('romd',.063,.063,1.02,a-s*.162,2.45-i*.28,1.23)));
    panes.push(plank('trang',1.71,1.28,.045,x,1.89,-.3));
  }
  pieces.push(K('god',.549,.549,.105,cx,1.96,-.35,[1.571,0,0],32),
    K('kem',.474,.474,.105,cx,1.96,-.281,[1.571,0,0],32),
    loop(12,(i,a)=>bead('gos',.055,.055,.028,cx+.398*Math.sin(a),1.96+.398*Math.cos(a),-.21)),
    plank('toc',.037,.306,.04,cx+.066,2.084,-.195,[0,0,-.48]),plank('toc',.23,.043,.045,cx-.095,2.016,-.195,[0,0,-.53]),bead('ngoi',.091,.091,.046,cx,1.96,-.148),
    B('khan',1.39,.024,.64,cua,.004,d-.82),plank('rom',1.24,.019,.51,cua,.029,d-.82),plank('ngoi',1.13,.02,.411,cua,.041,d-.82),
    two(s=>plank('kem',.235,.024,.06,cua+s*.072,.056,d-.82,[0,s*.63,0])));
  return {pieces,panes};
}
FURN.tham.push(two(s=>loop(16,i=>plank('rom',.12,.022,.045,s*1.448,.013,-.85+i*.113))),
  two(s=>loop(12,i=>plank('kem',.089,.014,.089,-1.04+i*.188,.046,s*.549,[0,.785,0]))));
FURN.giuong.push(loop(6,i=>plank('ngocd',.021,.012,1.37,i*.29-.725,.581,.49)),
  two(s=>O('khan',.51,.23,.462,s*.478,.639,-.698,null,.71)));
FURN.bantra.push(plank('rom',1.47,.018,.633,0,.481,0),loop(3,i=>K('ngocd',.113,.114,.014,[.38,.52,-.52][i],.493,[.14,-.16,.1][i],null,12)));
FURN.chaucay.push(spray(0,.58,0,.54,13,.64),spray(0,.85,0,.38,12,.44),plank('rom',.28,.033,.048,0,.25,.245));
FURN.kesach.push(loop(3,j=>loop(9,i=>i===4+j?[]:plank('rom',.122,.032,.023,-.72+i*.18,.198+j*.54,.19))));
FURN.tu.push(two(s=>plank('god',.276,.81,.034,s*.209,.793,.417)),two(s=>plank('go',.239,.768,.035,s*.209,.793,.424)));
FURN.longden.push(loop(10,(i,a)=>bead('rom',.021,.387,.024,.25*Math.cos(a),1.18,.12+.25*Math.sin(a))));

// ----- quà thú nuôi kiếm về
fine = 52;
const nest=(r,y)=>[O('romd',r*2,.13,r*2,0,y,0,null,1,20,8),loop(14,(i,a)=>plank(i%2?'rom':'#D3A95C',r*.62,.035,.045,r*.92*Math.sin(a),y+.03+(i%3)*.022,r*.92*Math.cos(a),[0,a+.25,(i%2?.18:-.18)]))];
const egg=(c,x,y,z,k,rz=0)=>[O(c,.25*k,.33*k,.25*k,x,y,z,[0,0,rz],1,22,16)];
NATURE.trungga=[nest(.24,.06),egg('#FFDDBD',0,.22,0,1.12)];
NATURE.trungvit=[nest(.28,.06),egg('#C9E9E2',-.115,.21,.02,.98,.2),egg('#DDF3EC',.125,.20,-.02,.94,-.24)];
NATURE.colabon=[K('la',.018,.014,.42,.03,.0,-.02,[.12,0,-.10],8),loop(4,(i,a)=>{const t=a+.785;return[two(m=>O(i%2?'las':'#63BE68',.17,.21,.055,.118*Math.sin(t)+m*.052*Math.cos(t),.44+.118*Math.cos(t)-m*.052*Math.sin(t),.01,[0,0,-t-m*.42],1,16,8)),plank('#A9E58C',.016,.15,.012,.11*Math.sin(t),.44+.11*Math.cos(t),.040,[0,0,-t])]}),O('#A9E58C',.05,.05,.05,0,.44,.03)];
NATURE.cuonlen=[O('#E77A9C',.42,.42,.42,0,.21,0,null,1,24,16),
  [-.13,-.08,-.03,.02,.07,.12].flatMap((d,i)=>[[.5,.0],[-.7,.35]].map(([rz,rx],j)=>{const r=Math.sqrt(.21*.21-d*d)+.008,u=[-Math.sin(rz),Math.cos(rz)*Math.cos(rx),Math.cos(rz)*Math.sin(rx)];return K(j?'#F297B2':'#D8628A',r,r,.022,u[0]*d,.21+u[1]*d,u[2]*d,[rx,0,rz],28)})),
  two(m=>[K('rom',.013,.011,.52,m*.10,.36,-.08,[-.25,0,-m*.55],8),O('khan',.055,.055,.055,m*.235,.585,-.145)]),loop(6,i=>O('#E77A9C',.09,.03,.035,.16+i*.052,.018,.13+.03*Math.sin(i*1.1),[0,-.45*Math.cos(i*1.1),0],1,8,5))];
const cap=(x,z,h,r,tilt)=>[K('kem',r*.42,r*.34,h,x,0,z,null,16),O('nau',r*2.1,r*1.25,r*2.1,x+tilt*.1,h+r*.12,z,[0,0,-tilt],1,22,12),O('#FFE9C9',r*1.75,r*.5,r*1.75,x+tilt*.06,h-r*.16,z,[0,0,-tilt],1,20,8),loop(4,(i,a)=>O('#C79A74',r*.26,r*.12,r*.26,x+tilt*.1+r*.55*Math.sin(a+.5),h+r*.60,z+r*.55*Math.cos(a+.5),[.5*Math.cos(a+.5),0,-.5*Math.sin(a+.5)],1,8,5))];
NATURE.namrom=[cap(-.02,0,.25,.20,.05),cap(.24,.07,.15,.125,.25),cap(-.23,.09,.12,.11,-.25),O('las',.62,.05,.36,0,.015,.03,null,1,16,6)];
NATURE.ngoctrai=[O('#D98BA6',.56,.17,.44,0,.075,.04,null,1,22,10),O('#FFF1E8',.48,.09,.37,0,.135,.05,null,1,22,8),O('#D98BA6',.56,.44,.12,0,.30,-.19,[-.32,0,0],1,22,14),O('#FFF1E8',.47,.36,.06,0,.305,-.135,[-.32,0,0],1,22,12),
  [-.16,-.08,0,.08,.16].map(x=>plank('#F1B4C6',.018,.27,.014,x*1.05,.31,-.112,[-.32,0,-x*1.9])),O('#F4F1FF',.17,.17,.17,0,.235,.07,null,1,20,14),O('#FFFFFF',.05,.05,.03,-.03,.275,.14)];

// ----- thú nuôi: head ngửa nhẹ quanh y, leg là một chân treo từ gốc, legs là chỗ gắn, tail là đuôi vẫy (gốc ở at)
const blush=(s,x,y,base,k=.5)=>two(m=>decal('ma',s,m*x,y,.15*k,.098*k,.003,base));
const glint=(s,x,y,k,iris)=>two(m=>[decal(iris,s,m*x,y,.150*k,.176*k),decal('muc',s,m*x,y,.088*k,.150*k,.006),decal('trang',s,m*x+.018*k,y+.040*k,.042*k,.054*k,.009)].map(p=>Object.assign(p,{eye:true})));
const pGa=skull(.31,.28,.28,.31,.02), pCho=skull(.37,.31,.31,.36,.07), pVit=skull(.27,.26,.25,.37,.06), pMiu=skull(.36,.29,.29,.35,.07), pHeo=skull(.37,.32,.31,.33,.06), pRua=skull(.26,.24,.25,.245,.25);
const round=(c,s,U=30,V=20)=>O(c,s.w,s.h,s.d,0,s.y,s.z,null,1,U,V);
export const CRITTERS={
  ga:{y:.31,body:[O('#FFD45E',.29,.25,.30,0,.165,-.02,null,1,20,14),O('#FFE9A0',.19,.17,.10,0,.15,.095,null,1,20,12),two(m=>O('#F9BE3E',.06,.13,.18,m*.142,.17,-.02,[.25,0,m*.22],1,14,10)),O('#F9BE3E',.10,.12,.10,0,.215,-.165,[-.7,0,0],1,12,8)],
    head:[round('#FFD45E',pGa),eyes(pGa,.078,.325,.52),blush(pGa,.112,.285,'#FFD45E'),O('cam',.068,.042,.075,0,.292,.158,null,1,10,7),two(m=>O('khan',.045,.075,.045,m*.024,.462,.02,[0,0,-m*.4],1,10,8)),O('khan',.05,.095,.05,0,.472,.02,null,1,10,8)],
    leg:[K('cam',.014,.014,.06,0,-.06,0,null,8),O('cam',.075,.026,.095,0,-.058,.018,null,1,12,6)],legs:[[.065,.07,0],[-.065,.07,0]]},
  cho:{y:.36,body:[O('#EDB266',.25,.22,.35,0,.195,-.09,null,1,20,14),O('kem',.17,.18,.13,0,.185,.055,null,1,20,14),O('khan',.215,.05,.20,0,.262,.02,[.25,0,0],1,22,8),O('vang',.045,.05,.035,0,.225,.118,null,1,12,8)],
    head:[round('#EDB266',pCho),O('kem',.185,.125,.115,0,.312,.205,null,1,18,12),O('toc',.056,.040,.036,0,.352,.258,null,1,10,6),smile(skull(.185,.125,.115,.312,.205),.300,.034,.013,.0055),eyes(pCho,.095,.395,.60),blush(pCho,.135,.335,'#EDB266',.55),
      two(m=>O('#C27F42',.10,.215,.075,m*.185,.385,.045,[0,.15,m*.30],1,14,10)),decal('kem',pCho,0,.455,.05,.085,.003,'#EDB266')],
    leg:[O('#EDB266',.085,.14,.085,0,-.045,0,null,1,10,7),O('kem',.09,.06,.105,0,-.09,.012,null,1,10,6)],legs:[[.075,.12,.03],[-.075,.12,.03],[.075,.12,-.20],[-.075,.12,-.20]],
    tail:{at:[0,.25,-.25],parts:[O('#EDB266',.065,.13,.07,0,.05,-.02,[-.4,0,0],1,12,8),O('#EDB266',.06,.10,.07,0,.115,.0,[.5,0,0],1,12,8),O('kem',.055,.06,.06,0,.135,.035,null,1,10,8)]}},
  vit:{y:.37,body:[O('#FFF9EC',.27,.23,.34,0,.165,-.03,null,1,20,14),two(m=>[O('#F1E6D0',.055,.14,.22,m*.135,.175,-.04,[.2,0,m*.2],1,16,10)]),O('#FFF9EC',.13,.09,.16,0,.235,-.19,[-.75,0,0],1,14,10),O('cana',.19,.055,.185,0,.262,.035,null,1,22,8),O('cana',.075,.10,.03,.02,.215,.135,[-.25,0,.25],1,12,8)],
    head:[round('#FFF9EC',pVit),eyes(pVit,.075,.395,.52),blush(pVit,.102,.345,'#FFF9EC'),O('cam',.125,.030,.105,0,.352,.198,[.06,0,0],1,20,8),O('#F07A24',.10,.022,.08,0,.330,.185,null,1,16,6),two(m=>O('#FFF9EC',.035,.08,.035,m*.012,.508,.045,[-.3,0,-m*.45],1,8,6))],
    leg:[K('cam',.016,.016,.06,0,-.06,0,null,8),O('cam',.095,.024,.115,0,-.060,.022,null,1,14,6)],legs:[[.068,.072,0],[-.068,.072,0]]},
  miu:{y:.35,body:[O('#4A4860',.215,.21,.33,0,.19,-.09,null,1,20,14),O('kem',.13,.16,.10,0,.185,.048,null,1,18,12),O('ngoc',.19,.042,.175,0,.258,.02,[.25,0,0],1,22,8),O('vang',.042,.045,.035,0,.228,.106,null,1,12,8)],
    head:[round('#4A4860',pMiu),two(m=>[K('#4A4860',.072,.012,.135,m*.112,.455,.045,[0,0,-m*.26],16),K('hong',.042,.006,.085,m*.112,.457,.078,[.12,0,-m*.26],12)]),glint(pMiu,.085,.365,.62,'#BFE36B'),two(m=>O('kem',.082,.064,.06,m*.032,.297,.197,null,1,16,10)),O('ma',.032,.023,.022,0,.323,.228,null,1,10,6),blush(pMiu,.132,.310,'#4A4860',.45)],
    leg:[O('#4A4860',.072,.14,.072,0,-.045,0,null,1,10,7),O('kem',.078,.055,.092,0,-.092,.012,null,1,10,6)],legs:[[.062,.12,.02],[-.062,.12,.02],[.062,.12,-.19],[-.062,.12,-.19]],
    tail:{at:[0,.23,-.24],parts:loop(7,i=>O(i===6?'kem':'#4A4860',.058,.075,.058,.028*Math.sin(i*.9),.012+i*.043,-.015-.05*Math.sin(i*.55),null,1,12,8))}},
  heo:{y:.33,body:[O('#FFC2C6',.31,.26,.36,0,.195,-.08,null,1,20,14),K('ngoc',.012,.012,.01,0,.2,-.08,null,6)],
    head:[round('#FFC2C6',pHeo),O('#FF9FAC',.135,.095,.07,0,.305,.215,null,1,22,12),two(m=>decal('#C75F73',skull(.135,.095,.07,.305,.215),m*.027,.307,.020,.032,.003)),eyes(pHeo,.105,.365,.56),blush(pHeo,.142,.300,'#FFC2C6',.55),two(m=>O('#FF9FAC',.10,.12,.035,m*.115,.475,.075,[.55,0,-m*.45],1,16,10)),O('las',.11,.022,.055,.045,.508,.05,[0,.4,.45],1,12,6),O('la',.08,.02,.045,-.03,.505,.05,[0,-.4,-.55],1,12,6)],
    leg:[O('#FFC2C6',.088,.12,.088,0,-.038,0,null,1,10,7),O('#D9808D',.080,.045,.084,0,-.088,.004,null,1,14,6)],legs:[[.088,.11,.03],[-.088,.11,.03],[.088,.11,-.18],[-.088,.11,-.18]],
    tail:{at:[0,.23,-.255],parts:loop(7,i=>O('#FF9FAC',.030,.030,.030,.030*Math.sin(i*1.05),.030*Math.cos(i*1.05)-.02,-.008-i*.009,null,1,8,6))}},
  rua:{y:.245,body:[O('kem',.36,.10,.40,0,.085,-.06,null,1,26,10),O('#3F9C7F',.43,.075,.47,0,.125,-.06,null,1,30,8),O('#5BBE94',.38,.29,.42,0,.155,-.06,null,1,24,14),
      (()=>{const d=skull(.38,.29,.42,.155,-.06),q=(x,z,r)=>{const y=.155+.145*Math.sqrt(Math.max(0,1-(x/.19)**2-((z+.06)/.21)**2)),n=[x/.19**2,(y-.155)/.145**2,(z+.06)/.21**2],l=Math.hypot(...n);return O('#A7E3B4',r,.018,r,x,y,z,[Math.atan2(n[2],n[1]),0,-Math.asin(n[0]/l)],1,6,4)};return[q(0,-.06,.13),loop(6,(i,a)=>q(.115*Math.sin(a),-.06+.127*Math.cos(a),.095))]})()],
    head:[round('#A9DE8F',pRua,24,16),eyes(pRua,.068,.265,.48),blush(pRua,.093,.220,'#A9DE8F',.42),smile(pRua,.211,.030,.012,.0048)],
    leg:[O('#8CCB7C',.16,.045,.11,.06,-.03,.01,[0,-.35,-.12],1,16,8)],legs:[[.14,.085,.10],[-.14,.085,.10],[.13,.085,-.21],[-.13,.085,-.21]],
    tail:{at:[0,.09,-.26],parts:[O('#8CCB7C',.05,.035,.09,0,0,-.02,null,1,10,6)]}},
};
for(const c of Object.values(CRITTERS))for(const p of c.head.flat(Infinity))tip(p,c.y,.2);

export { two, loop, decal, eyes, cheeks, smile, kid, tip, blossom, daisy, pearl, plank, hat, horn, shell, step, bead, spray };

// ----- khách ghé theo ngày
const gD = skull(.60, .54, .54, .74), gL = skull(.66, .54, .58, .72), gO = skull(.60, .52, .54, .74), DE = '#F3EBDD', LU = '#6F7480', SE = '#F0CFA0';
Object.assign(GUESTS, {
  de: [torso('#B5683A', DE, .38), O(DE, gD.w, gD.h, gD.d, 0, gD.y, 0, null, 1, 44, 28), O('#FBF6EC', .30, .22, .20, 0, .655, .20, null, 1, 24, 16), two((m) => [O(DE, .24, .10, .13, m * .36, .80, -.02, [0, 0, -m * .35], 1, 16, 10), O('hong', .14, .05, .06, m * .37, .80, .035, [0, 0, -m * .35], 1, 12, 8), loop(5, (i) => O('#C9A877', .11 - i * .014, .11 - i * .014, .11 - i * .014, m * (.15 + i * .030), 1.02 + i * .055 - i * i * .006, -.04 - i * .055, null, 1, 12, 8)), O('#7C5A3C', .035, .022, .02, m * .045, .69, .300, null, 1, 8, 6)]), eyes(gD, .150, .80, .95), cheeks(gD, .215, .70, '#F3EBDD'), K('#FBF6EC', .07, .012, .17, 0, .56, .24, [2.9, 0, 0], 14), O('#FBF6EC', .26, .15, .22, 0, 1.01, .05, null, 1, 18, 12),
    O('cana', .30, .10, .30, 0, .46, 0, null, 1, 26, 10), K('rom', .025, .025, 1.24, 0, .52, -.20, [0, 0, 1.571], 8), two((m) => [two((q) => plank('rom', .012, .30, .012, m * .58 + q * .05, .37, -.20, [0, 0, q * -.3])), K('romd', .12, .17, .16, m * .58, .08, -.20, null, 18), loop(3, (i) => B([['do', 'vang', 'tim'], ['ngoc', 'hong', 'cana']][(m + 1) / 2][i], .17, .09, .09, m * .58, .22 + (i % 2) * .05, -.26 + i * .06, [0, i * .5, 0], .5))])],
  lung: [torso('#C9763A', LU, .42), O(LU, gL.w, gL.h, gL.d, 0, gL.y, 0, null, 1, 46, 28), O('#F5F2EA', .17, .44, .30, 0, .80, .155, null, 1, 22, 18), O('#F5F2EA', .34, .24, .20, 0, .62, .215, null, 1, 24, 16), two((m) => [O('#2E3038', .15, .36, .16, m * .165, .77, .215, [0, 0, m * .22], 1, 18, 16), O(LU, .17, .17, .10, m * .25, .97, -.02, null, 1, 18, 12), O('#F5F2EA', .09, .09, .05, m * .25, .975, .03, null, 1, 12, 8), plank('#8C4E22', .05, .30, .03, m * .11, .36, .175, [-.25, 0, 0])]), eyes(gL, .165, .765, .95), O('muc', .10, .07, .06, 0, .68, .318, null, 1, 16, 10), smile(gL, .600, .08, .02),
    O('#8C4E22', .46, .09, .46, 0, .23, 0, null, 1, 30, 8), B('#A5602E', .20, .16, .07, 0, .24, .20, null, .3), plank('bac', .03, .20, .03, .17, .30, .235, [0, 0, .2]), B('sat', .10, .06, .06, .15, .39, .235, [0, 0, .2], .3), O('vang', .58, .14, .52, 0, .985, -.02, null, 1, 32, 10), O('vang', .48, .28, .46, 0, 1.02, -.02, null, 1, 30, 14), K('den', .06, .07, .05, 0, 1.06, .20, [1.35, 0, 0], 16)],
  sen: [O(SE, .40, .46, .38, 0, .25, .06, null, 1, 32, 20), O(SE, .34, .16, .86, 0, .08, -.10, null, 1, 28, 12), O('#FFF0D2', .26, .32, .10, 0, .26, .225, null, 1, 20, 14), O(SE, gO.w, gO.h, gO.d, 0, gO.y, 0, null, 1, 44, 28), two((m) => [K(SE, .035, .025, .22, m * .13, .95, .02, [0, 0, -m * .22], 12), O('#E58AA8', .085, .085, .085, m * .182, 1.18, .02, null, 1, 14, 10), O(SE, .11, .20, .12, m * .19, .34, .08, [0, 0, m * .5], 1, 16, 10)]), eyes(gO, .150, .755, 1.0), cheeks(gO, .22, .655, SE), smile(gO, .625, .07, .02),
    O('#B65F86', .44, .62, .60, 0, .46, -.34, [-.15, 0, 0], 1, 32, 22), loop(22, (i) => { const a = i * .46, q = .25 * Math.exp(-i * .075); return two((m) => bead(i % 2 ? '#F3B9CE' : '#E58AA8', .05, .075 - i * .002, .075 - i * .002, m * (.175 + i * .0035), .46 + q * Math.sin(a), -.34 + q * Math.cos(a))); }), loop(5, (i, a) => daisy(['vang', 'hong', 'co', 'tim', 'cam'][i], .11 * Math.cos(a), .99 + .01 * i, .04 + .10 * Math.sin(a), .085, true))],
});
