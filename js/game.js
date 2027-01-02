import { t } from './tieng.js';
// Luật chơi và tiến trình. Không đụng tới hình ảnh nên chạy thử được bằng node.
import { ITEMS, FOLK, STATS, SLOTS, PETS, TASKS, XP, SHOW, of } from './data.js';
import { fakes } from './tranh.js';
import { Yard, size, isTree, PLOTS, MOVERS } from './yard.js';
import { FEST, RACE, festOf, isDay } from './fest.js';
import { weather, starry, inMonths } from './season.js';
import { THU, CHAO } from './thu.js';
import { Story, readStory } from './truyen.js';
import { makeIsland, NATIVE, FAR, N, MID, key, rng, hash } from './island.js';

const KEY = 'daoGioNom.v1', MIN = 60e3;
export const RULE = { sprout: 15 * MIN, grown: 60 * MIN, refruit: 120 * MIN, bloom: 10 * MIN, perTree: 3, start: 300, heartGift: 3, giveBack: 2, maxPlants: 140, levels: [0, 20, 60, 130, 220], chat: 4, help: 12, host: 12, gift: [3, 6, 10], daily: 3, top: 50, make: 120 * MIN, hearts: [0, 10, 30, 70, 140], museum: { 3: 400, 8: 1000, 15: 2000, 25: 4000, 36: 10000, 50: 15000, 58: 20000, 68: 30000, 80: 30000, 100: 40000, 125: 50000, 150: 100000 }, tranh: 1980, mua: 2, day: 0.3, wish: 5, rock: 3, fare: 500, trips: 3, breed: 0.2, newborn: 6, gold: [20, 40, 60, 80, 100, 150, 200, 300] };
export const need = (lv) => 30 + 20 * lv; // điểm để từ cấp lv lên cấp kế
export const LOOKS = { da: 5, toc: 5, mau: 8, mat: 4 }; // số lựa chọn: màu da, kiểu tóc, màu tóc, màu mắt
const FIRST = { da: 1, toc: 0, mau: 0, mat: 0, mu: 'nonla', ao: 'aoba', quan: 'quankem', phu: 'khando' };
export const ROOM = { w: 8, d: 5, door: [3, 4] }; // phòng cỡ nhỏ nhất, cũng là cỡ phòng bảo tàng
const S0 = [8, 5], S1 = [10, 6], S2 = [12, 7]; // mỗi bậc nhà: cỡ từng phòng và tiền công, sáng hôm sau xong, trả dần
const ROOMS = [S2, S0, S0, S0, S1, S2], nhieu = (n) => ROOMS.slice(0, n);
export const PHONG = [t`Phòng khách`, t`Phòng sau`, t`Phòng trái`, t`Phòng phải`, t`Tầng trên`, t`Tầng hầm`];
export const NHA = [{ name: t`Nhà nhỏ`, rooms: [S0], cost: 0 }, { name: t`Nhà rộng`, rooms: [S1], cost: 9800, text: t`Nới phòng ra 10 × 6 ô` }, { name: t`Nhà lớn`, rooms: nhieu(1), cost: 19800, text: t`Nới phòng ra 12 × 7 ô` },
  { name: t`Nhà hai phòng`, rooms: nhieu(2), cost: 34800, text: t`Xây thêm phòng phía sau` }, { name: t`Nhà ba phòng`, rooms: nhieu(3), cost: 54800, text: t`Xây thêm phòng bên trái` }, { name: t`Nhà bốn phòng`, rooms: nhieu(4), cost: 75800, text: t`Xây thêm phòng bên phải` },
  { name: t`Nhà hai tầng`, rooms: nhieu(5), cost: 124800, text: t`Xây thêm tầng trên` }, { name: t`Nhà có tầng hầm`, rooms: nhieu(6), cost: 249800, text: t`Đào thêm tầng hầm` }];
const LOI = ([w, d]) => [{ x: (w >> 1) - 0.5, y: 0, k: 'sau' }, { x: 0, y: d >> 1, k: 'trai' }, { x: w - 1, y: d >> 1, k: 'phai' }, { x: w - 2, y: 0, k: 'len' }, { x: 1, y: 0, k: 'xuong' }]; // lối từ phòng khách sang phòng 1 đến 5
const VE = ([w, d]) => [{ x: (w >> 1) - 1, y: d - 1, k: 'truoc' }, { x: w - 1, y: d >> 1, k: 'phai' }, { x: 0, y: d >> 1, k: 'trai' }, { x: w - 2, y: 0, k: 'xuong' }, { x: 1, y: 0, k: 'len' }]; // lối từ phòng 1 đến 5 về phòng khách
const plans = {};

export const TIEM = [{ name: t`Tiệm nhỏ`, need: 0, n: 8, out: 5, wear: 8 }, { name: t`Tiệm lớn`, need: 12000, n: 11, out: 7, wear: 10 }, { name: t`Siêu thị đảo`, need: 50000, n: 14, out: 9, wear: 12 }]; // tiêu nhiều thì tiệm lớn dần
const QUA = ['mayhat', 'trong', 'ghita', 'aphich'], XIN = { canhgo: 8, dacuoi: 8, tre: 6, datset: 5, quangsat: 4 }; // quà của Cicada, đồ Hobnail cần

export function today(d = new Date()) { return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; }
export const inHours = ([a, b], h) => (a < b ? h >= a && h < b : h >= a || h < b);
const int = (v, max = 1e9) => (Number.isFinite(v) && v > 0 ? Math.min(max, Math.floor(v)) : 0);
const rows = (v, max) => (Array.isArray(v) ? v.slice(0, max).filter((o) => o && typeof o === 'object') : []);
const obj = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
export const nick = (v) => (typeof v === 'string' ? v.replace(/[\p{C}<>&"]/gu, '').trim().slice(0, 12) : '');
export function neat(o, has = () => true) { // ngoại hình đọc từ bản lưu hoặc từ máy bạn: sai chỗ nào thì về mặc định chỗ đó
  const look = { ...FIRST }; o = obj(o); for (const k in LOOKS) if (Number.isInteger(o[k]) && o[k] >= 0 && o[k] < LOOKS[k]) look[k] = o[k];
  for (const k in SLOTS) if (o[k] === null ? k === 'mu' || k === 'phu' : isWear(o[k]) && ITEMS[o[k]].slot === k && has(o[k])) look[k] = o[k]; return look;
}
const isWear = (id) => typeof id === 'string' && Object.hasOwn(ITEMS, id) && ITEMS[id].kind === 'wear', dressed = (o) => { const m = {}; o = obj(o); for (const k of ['mu', 'ao', 'phu']) if (isWear(o[k]) && ITEMS[o[k]].slot === k) m[k] = o[k]; return m; };
const KEEP = ['coins', 'bag', 'book', 'stat', 'folk', 'closet', 'look', 'prize', 'sound', 'music', 'name', 'xp', 'lv', 'task', 'pets', 'buddy', 'mus', 'uoc', 'vol', 'sn', 'cup', 'tr', 'ct'];
export const tint = (v) => [0, 1, 2].map((i) => int(v?.[i], 7)); // màu mái, tường, cửa
const str = (v) => (typeof v === 'string' ? v.slice(0, 60) : '');
const shop = (id) => typeof id === 'string' && Object.hasOwn(ITEMS, id) && ITEMS[id].kind !== 'wear';
const shows = (id) => typeof id === 'string' && Object.hasOwn(ITEMS, id) && ITEMS[id].kind in SHOW;
export const isPlant = (id) => ['fruit', 'flower'].includes(ITEMS[id]?.kind);

export class Game extends Yard {
  constructor(store, now = Date.now) {
    super(); this.store = store; this.now = now; this.ok = true; this.at = 0; this.rev = 0; // at: đang đứng ở phòng nào
    let raw = null;
    try { raw = JSON.parse(store.getItem(KEY)); } catch (e) { if (!(e instanceof SyntaxError)) this.ok = false; }
    this.load(raw);
  }

  load(o) { // dữ liệu có thể hỏng hoặc bị sửa tay, nên chỉ nhận những gì hợp lệ
    o = obj(o); const fresh = !int(o.seed), now = this.now(), when = (t) => Math.min(int(t, 1e15), now);
    const seed = int(o.seed, 2 ** 31) || 1 + Math.floor(Math.random() * 1e9);
    this.wild = int(o.hoang, 3); this.isle = makeIsland(seed, this.wild); const { trees, flowers, native } = this.isle;
    const d = this.d = {
      v: 1, seed, coins: fresh ? RULE.start : int(o.coins), bag: {}, book: {}, stat: {}, folk: {}, room: [], plants: [],
      day: typeof o.day === 'string' ? o.day : '', got: rows(o.got?.map?.((n) => ({ n })), 20).map((e) => int(e.n)), sound: o.sound !== false, music: o.music !== false, name: nick(o.name), prize: o.prize === true, met: o.met === true,
      pos: Array.isArray(o.pos) && o.pos.length === 2 && o.pos.every(Number.isFinite) ? o.pos : null,
    };
    for (const [id, n] of Object.entries(obj(o.bag))) if (Object.hasOwn(ITEMS, id) && int(n)) d.bag[id] = int(n, 999);
    d.mus = Array.isArray(o.mus) ? [...new Set(o.mus.filter(shows))] : []; d.dug = Array.isArray(o.dug) ? o.dug.slice(0, 9).map((n) => int(n)) : []; d.hit = this.isle.rocks.map((_, i) => int(o.hit?.[i], 99));
    for (const id of Object.keys(ITEMS).filter(shows)) if (Array.isArray(o.book?.[id])) d.book[id] = [int(o.book[id][0]), int(o.book[id][1])];
    d.ct = [...new Set((Array.isArray(o.ct) ? o.ct : []).filter((id) => typeof id === 'string' && Object.hasOwn(ITEMS, id) && ITEMS[id].hoc))]; d.chai = str(o.chai); d.ctn = str(o.ctn); d.tb = Array.isArray(o.tb) && typeof o.tb[0] === 'string' ? [str(o.tb[0]), ...o.tb.slice(1, 5).filter((id) => ITEMS[id]?.kind === 'tranh')] : ['']; // ct: công thức đã biết, chai: hôm nào nhặt chai rồi, ctn: hôm nào có người chỉ cách làm rồi, tb: tranh mua hôm đó
    d.gh = Array.isArray(o.gh) && typeof o.gh[0] === 'string' ? o.gh.slice(0, 9).map(str) : ['']; d.ti = int(o.ti); // gh: hôm nay đã mua hay đổi gì với khách, ti: đã tiêu ở tiệm bao nhiêu
    for (const k of STATS) d.stat[k] = int(o.stat?.[k]); d.tr = readStory(o.tr, !d.met, d.prize);
    for (const f of FOLK) { const s = obj(o.folk?.[f.id]); d.folk[f.id] = { heart: int(s.heart, 99), done: str(s.done), gift: s.gift === true, pt: int(s.pt, 9999), lv: int(s.lv, RULE.levels.length - 1), chat: str(s.chat), gave: str(s.gave), saw: str(s.saw), fit: str(s.fit), le: str(s.le), ghe: str(s.ghe), nho: (Array.isArray(s.nho) ? s.nho : []).filter((q) => Array.isArray(q) && ITEMS[q[0]]).slice(0, 3).map((q) => [q[0], int(q[1], 2), str(q[2])]), mac: dressed(s.mac) }; }
    d.closet = [...new Set([...of('wear').filter((id) => ITEMS[id].own), ...(Array.isArray(o.closet) ? o.closet.filter(isWear) : [])])];
    d.look = neat(o.look, (id) => d.closet.includes(id));
    d.xp = int(o.xp); d.lv = int(o.lv, RULE.top) || 1; const T = obj(o.task); d.task = { day: str(T.day), done: int(T.done), last: str(T.last), run: int(T.run, 9999), list: [] };
    for (const q of rows(T.list, 3)) if (typeof q.k === 'string' && Object.hasOwn(TASKS, q.k) && int(q.n) && !d.task.list.some((e) => e.k === q.k)) { const n = Math.min(int(q.n), TASKS[q.k].n[1]); d.task.list.push({ k: q.k, n, c: int(q.c, n) }); }
    d.pets = []; for (const p of rows(o.pets, 20)) if (typeof p.id === 'string' && Object.hasOwn(PETS, p.id) && !this.pet(p.id)) d.pets.push({ id: p.id, name: nick(p.name) || PETS[p.id].call, pt: int(p.pt, 9999), fed: str(p.fed), hug: str(p.hug), at: when(p.at) });
    d.uoc = [str(o.uoc?.[0]), int(o.uoc?.[1], 99)]; d.vol = int(o.vol, 3) || 2;
    d.san = []; this.settle(obj(o.dan)); d.di = MOVERS.includes(o.di) ? o.di : ''; d.ra = MOVERS.includes(o.ra) ? o.ra : ''; d.moi = MOVERS.includes(o.moi) ? o.moi : ''; d.doi = str(o.doi); this.news = []; this.guest = o.khach === true;
    d.sn = Array.isArray(o.sn) && o.sn.length === 2 && int(o.sn[0], 12) && int(o.sn[1], 31) ? [int(o.sn[0], 12), int(o.sn[1], 31)] : null; d.cup = { fish: int(o.cup?.fish, 9999), bug: int(o.cup?.bug, 9999) }; d.thu = rows(o.thu, 20).filter((l) => typeof l.v === 'string' && Object.hasOwn(THU, l.v) && ['ke', 'di', 'dap', 'chao'].includes(l.k)).map((l) => ({ v: l.v, k: l.k, i: int(l.i, 2), id: shop(l.id) ? l.id : '', n: int(l.n, 9), xu: int(l.xu, 5000), ngay: str(l.ngay), doc: int(l.doc, 1), tl: int(l.tl, 3), ra: int(l.ra, 1) })); d.thuN = int(o.thuN, 1e6); d.xa = [str(o.xa?.[0]), int(o.xa?.[1], 99), int(o.xa?.[2], 1)];
    d.buddy = this.pet(o.buddy) ? o.buddy : '';
    this.taken = new Map(); this.marks = null; this.landscape(o.dat, null);
    const src = fresh || !Array.isArray(o.plants) ? [...trees.map(([x, y]) => ({ id: native, x, y, t: 0, s: 0 })), ...flowers.map(([x, y], i) => ({ id: of('flower')[i % 3], x, y, t: 0, s: 0 }))] : rows(o.plants, 400);
    for (const p of src) {
      if (!isPlant(p.id) || !Number.isInteger(p.x) || !Number.isInteger(p.y) || !this.isGrass(p.x, p.y) || this.taken.has(key(p.x, p.y)) || (isTree(p) && this.isle.houses.some((h) => h.door[0] === p.x && h.door[1] === p.y))) continue;
      const q = { id: p.id, x: p.x, y: p.y, t: when(p.t), s: when(p.s) }; d.plants.push(q); this.taken.set(key(q.x, q.y), q);
    }
    d.nha = int(o.nha, NHA.length - 1); d.mau = tint(o.mau); d.xay = Array.isArray(o.xay) && str(o.xay[0]) && !this.guest && (!o.xay[1] || NHA[d.nha + 1]) ? [str(o.xay[0]), o.xay[1] ? 1 : 0, ...tint(o.xay.slice(2))] : null; d.no = int(o.no, NHA[d.nha + (d.xay?.[1] ?? 0)].cost);
    this.back = 0; this.furnish(o.room, !this.guest); this.landscape(d.dat, o.san);
    this.rollDay();
  }
  save() { try { this.store.setItem(KEY, JSON.stringify(this.d)); this.ok = true; } catch { this.ok = false; } return this.ok; }

  // ----- chơi chung: khách mang túi đồ của mình sang, còn đảo, cây, nhà là của chủ
  get world() { const { seed, plants, got, day, room, nha, mau, dat, san, dan, folk } = this.d; return { seed, plants, got, day, room, nha, mau, dat, san, dan, macs: Object.fromEntries(FOLK.map((v) => [v.id, folk[v.id].mac])) }; }
  trip(o) { // một hòn đảo khác mang theo túi đồ của mình: kiếm được gì thì ghi về đảo nhà
    const away = new Game({ getItem: () => JSON.stringify({ ...this.d, di: '', ra: '', moi: '', khach: true, pos: null, ...o }), setItem() {} }, this.now);
    away.save = () => { for (const k of KEEP) this.d[k] = away.d[k]; return (away.ok = this.save()); }; return away;
  }
  get trips() { return this.d.xa[0] === this.d.day ? this.d.xa[1] : 0; } // hôm nay đi mấy chuyến rồi
  get fare() { return this.trips ? RULE.fare : 0; } // chuyến đầu mỗi ngày miễn phí
  depart() { if (this.trips >= RULE.trips || this.d.coins < this.fare) return false; this.d.coins -= this.fare; this.d.xa = [this.d.day, this.trips + 1, 1]; this.tick('xa'); this.save(); return true; }
  voyage() { // mỗi vé một chuyến, mỗi chuyến một hòn đảo hoang khác nhau
    const x = this.d.xa; if (!x[2]) return null; x[2] = 0; this.save();
    const seed = 1 + (hash(`xa${x[0]}${x[1]}${this.d.seed}`) % 1e9), q = rng(seed), hoang = 1 + Math.floor(q() * 3), isle = makeIsland(seed, hoang), one = (a) => a[Math.floor(q() * a.length)], far = one(NATIVE.filter((n) => n !== this.isle.native)), odd = one(FAR), rare = of('flower').filter((id) => ITEMS[id].mix), plain = of('flower').filter((id) => !ITEMS[id].mix);
    const away = this.trip({ seed, hoang, got: [], dug: [], hit: [], day: '', room: [], dat: {}, san: [], plants: [...isle.trees.map(([x, y], i) => ({ id: i % 4 ? far : odd, x, y })), ...isle.flowers.map(([x, y]) => ({ id: q() < (hoang === 3 ? 0.2 : 0.07) ? one(rare) : one(plain), x, y }))] });
    away.camp = one(MOVERS.filter((id) => !this.lives(id))); away.tent = [MID, isle.dock.y0 - 2]; // có người cắm trại chờ bắt chuyện
    for (let i = 0; i < 300; i++) { const a = i * 0.7, e = 2 + i * 0.05, f = { id: 'leu', x: Math.round(MID + e * Math.cos(a)), y: Math.round(MID - 1 + e * Math.sin(a)), r: 0 }, fire = { id: 'bepcui', x: f.x + 2, y: f.y + 2, r: 0 }; if (away.open(f.x, f.y + 2) && away.fitsOut(f, null, []) && away.fitsOut(fire, null, [])) { away.landscape({}, [f, fire]); away.tent = [f.x, f.y + 2]; break; } }
    return away;
  }
  visit(w) {
    const { seed, plants, got, day, room, nha, mau, dat, san, dan } = obj(w), away = this.trip({ seed: int(seed, 2 ** 31) || 1, plants, got, day, room, nha, mau, xay: null, dat, san, dan });
    away.dressUp(obj(w).macs); return away;
  }
  dressUp(macs) { this.macs = Object.fromEntries(FOLK.map((v) => [v.id, dressed(obj(macs)[v.id])])); }
  mac(vid) { return this.macs?.[vid] ?? this.d.folk[vid]?.mac ?? {}; }
  apply(o, boss) { // việc người khác vừa làm trên cùng hòn đảo; boss: do chủ đảo làm, khách không được trồng hay nhổ
    const p = Number.isInteger(o.x) && Number.isInteger(o.y) ? this.taken.get(key(o.x, o.y)) : null;
    if (o.k === 'shake' && p && isTree(p) && this.stage(p) === 3) p.s = this.now();
    else if (o.k === 'shell') { const i = this.shells.findIndex((s) => s.n === o.n); if (i < 0) return false; this.shells.splice(i, 1); this.d.got.push(o.n); }
    else if (boss && o.k === 'pull' && p) { this.d.plants.splice(this.d.plants.indexOf(p), 1); this.taken.delete(key(o.x, o.y)); }
    else if (boss && o.k === 'plant' && !p && isPlant(o.id) && this.isGrass(o.x, o.y) && this.d.plants.length < 400) { const q = { id: o.id, x: o.x, y: o.y, t: this.now(), s: 0 }; this.d.plants.push(q); this.taken.set(key(q.x, q.y), q); }
    else return false; this.save(); return true;
  }
  furnish(room, back = false) { this.d.room = []; for (const f of rows(room, 150)) { const g = { id: f.id, x: f.x, y: f.y, r: f.r & 3, p: int(f.p, 5) }; if (Object.hasOwn(ITEMS, g.id) && ITEMS[g.id].kind === 'furn' && this.fits(g)) this.d.room.push(g); else if (back && ITEMS[g.id]?.kind === 'furn' && Object.hasOwn(ITEMS, g.id)) { this.add(f.id); this.back++; } } } // back: chỗ cũ nay là cửa thì trả đồ về túi

  rollDay() { // vỏ sò, hàng ở tiệm và lời nhờ đổi theo ngày thật
    const day = today(new Date(this.now())), d = this.d; let dawn = false;
    if (day === d.day && this.shells) return false;
    if (day !== d.day) { const first = !d.day; d.day = day; d.got = []; d.dug = []; d.hit = this.isle.rocks.map(() => 0); dawn = !first && !this.guest; if (dawn) { this.moving(); this.built(); } }
    const r = rng(hash(day + d.seed)), spots = [], kinds = of('shell');
    for (let i = 0; i < 600 && spots.length < 7; i++) {
      const x = Math.floor(r() * N), y = Math.floor(r() * N);
      if (this.isle.tile[key(x, y)] === 1 && !this.isle.solid[key(x, y)] && !this.blk.has(key(x, y)) && !spots.some((s) => Math.abs(s.x - x) + Math.abs(s.y - y) < 3)) spots.push({ n: spots.length + 1, x, y, id: kinds[Math.min(2, Math.floor(r() ** 1.6 * 3))] });
    }
    this.shells = spots.filter((s) => !d.got.includes(s.n));
    const e = rng(hash('dao' + day + d.seed)), marks = []; // chỗ đất có dấu chéo; chỗ đầu tiên là hũ xu
    for (let i = 0; i < 900 && marks.length < 5; i++) { const x = Math.floor(e() * N), y = Math.floor(e() * N); if (this.isGrass(x, y) && !this.code(x, y) && this.isle.path(x, y) < -0.6 && !this.taken.has(key(x, y)) && !this.d.san.some((f) => this.covers(f, x, y)) && !this.isle.houses.some((h) => Math.abs(h.door[0] - x) < 4 && y > h.door[1] - 8 && y < h.door[1] + 2) && !marks.some((s) => Math.hypot(s.x - x, s.y - y) < 4)) marks.push({ n: marks.length + 1, x, y, gold: !marks.length }); }
    const c = rng(hash('chai' + day + d.seed)), veil = (x, y) => { for (let j = 1; j < 6; j++) for (let i = -1; i < 2; i++) { const k = key(x + i, y + j), p = this.taken.get(k); if (this.isle.solid[k] || this.blk.has(k) || (p && isTree(p))) return true; } return false; }; this.spot = null; // chai trôi vào bãi cát, chỗ không bị cây hay mái nhà che
    for (let i = 0; i < 1500 && !this.spot; i++) { const x = Math.floor(c() * N), y = Math.floor(c() * N); if (this.isle.tile[key(x, y)] === 1 && this.open(x, y) && (i > 1100 || !veil(x, y)) && !spots.some((s) => Math.hypot(s.x - x, s.y - y) < 2)) this.spot = { x, y }; }
    const all = of('tranh'), miss = all.filter((id) => !d.mus.includes(id)), t = []; // bốn bức bán hôm nay, ít nhất một bức thật mà bảo tàng còn thiếu
    while (t.length < 4) { const L = (t.length ? all : miss.length ? miss : all).filter((id) => !t.some((e) => e.id === id)), id = L[Math.floor(c() * L.length)]; t.push({ id, gia: !!t.length && fakes.includes(id) && c() < 0.6 }); }
    this.gallery = t.sort((a, b) => hash(a.id + day) - hash(b.id + day));
    this.marks = marks.filter((s) => !d.dug.includes(s.n)); this.lucky = Math.floor(e() * this.isle.rocks.length);
    this.shelves(day);
    this.asks = {}; const month = new Date(this.now()).getMonth() + 1, easy = (id) => ITEMS[id].w >= 14 && !ITEMS[id].rain && inMonths(ITEMS[id].m, month);
    for (const v of FOLK) if (v.wants) { // chỉ xin thứ người chơi kiếm được trong hôm đó
      const pool = v.wants.flatMap(of).filter((id) => !ITEMS[id].mix && (ITEMS[id].kind === 'fish' ? easy(id) : ITEMS[id].kind === 'fruit' ? id === this.isle.native : ITEMS[id].kind === 'shell' ? spots.some((s) => s.id === id) : true));
      this.asks[v.id] = pool[Math.floor(r() * pool.length)];
    }
    const q = rng(hash('cho' + day + d.seed));
    const hot = [this.isle.native, ...of('flower').filter((id) => !ITEMS[id].mix), ...kinds, ...of('fish').filter(easy)]; this.hot = hot[Math.floor(q() * hot.length)]; this.refill(); this.born = dawn ? this.breed() : 0; if (!this.guest && (dawn || !d.thuN)) this.mail();
    return true;
  }

  // ----- nhiệm vụ và cấp đảo
  get rank() { let lv = 1, xp = this.d.xp; while (lv < RULE.top && xp >= need(lv)) xp -= need(lv++); return { lv, xp, need: need(lv) }; }
  ev(k, n = 1) { const q = this.d.task.list.find((e) => e.k === k); if (q) q.c = Math.min(q.n, Math.max(0, q.c + n)); if (n > 0) this.d.xp += (XP[k] ?? 0) * n; }
  room4(k) { // hôm nay còn làm được tối đa bao nhiêu lần, để không giao việc bất khả thi
    const { d } = this, L = this.folks, f = (fn) => L.filter((v) => fn(d.folk[v.id])).length;
    return { shake: () => d.plants.filter((p) => isTree(p) && this.stage(p) === 3).length, shell: () => this.shells.length, plant: () => RULE.maxPlants - d.plants.length, chat: () => f((s) => s.chat !== d.day), gift: () => f((s) => s.gave !== d.day), help: () => L.filter((v) => this.ask(v.id)).length, care: () => d.pets.filter((p) => this.hungry(p)).length, dig: () => this.marks.length, rock: () => this.isle.rocks.reduce((s, _, i) => s + this.left(i), 0), craft: () => (this.can('che') ? of('furn').filter((id) => this.canMake(id)).length : 0), dive: () => (this.can('ben') ? 99 : 0) }[k]?.() ?? 99;
  }
  refill(not = '') { const L = this.d.task.list; while (L.length < 3) { const ks = Object.keys(TASKS).filter((k) => k !== not && !L.some((e) => e.k === k) && this.room4(k) >= TASKS[k].n[0]), k = ks[Math.floor(Math.random() * ks.length)], [a, b] = TASKS[k].n; L.push({ k, n: Math.min(this.room4(k), a + Math.floor(Math.random() * (b - a + 1))), c: 0 }); } }
  get today() { return this.d.task.day === this.d.day ? this.d.task.done : 0; } // số việc đã nhận thưởng hôm nay
  prizeOf(q) { return TASKS[q.k].pay * q.n * (this.today < RULE.daily ? 2 : 1); }
  claim(k) { // nhận thưởng rồi có ngay việc mới; ba việc đầu mỗi ngày gấp đôi, đủ ba việc thì nối chuỗi ngày
    const t = this.d.task, i = t.list.findIndex((e) => e.k === k), q = t.list[i]; if (!q || q.c < q.n) return null;
    const coins = this.prizeOf(q); let streak = 0; t.done = this.today + 1; t.day = this.d.day;
    if (t.done === RULE.daily) { const y = new Date(this.now()); y.setDate(y.getDate() - 1); t.run = t.last === today(y) ? t.run + 1 : 1; t.last = t.day; streak = t.run; }
    const extra = 200 * Math.min(streak, 7); this.d.coins += coins + extra; this.d.xp += TASKS[k].xp * q.n; t.list.splice(i, 1); this.refill(k); this.save(); return { coins, streak, extra };
  }
  swap(k) { const L = this.d.task.list, i = L.findIndex((e) => e.k === k); if (i < 0) return false; L.splice(i, 1); this.refill(k); this.save(); return true; }
  rankUp() { // lên một cấp đảo thì có quà; gọi lại đến khi trả về null
    if (this.d.lv >= this.rank.lv) return null; const lv = ++this.d.lv, coins = 100 * lv, left = lv > 3 && lv % 2 === 0 ? of('wear').filter((id) => ITEMS[id].buy && !ITEMS[id].ganh && !this.d.closet.includes(id)) : [], id = left[Math.floor(Math.random() * left.length)] ?? null;
    this.d.coins += coins; if (id) this.own(id); this.save(); return { lv, coins, id, pet: Object.keys(PETS).find((p) => PETS[p].lv === lv) ?? null };
  }

  // ----- thú nuôi: mỗi loài một bé, ngày cho ăn một bữa, ăn xong một lúc thì kiếm quà về
  pet(id) { return this.d.pets.find((p) => p.id === id); }
  adopt(id) { const P = Object.hasOwn(PETS, id) && PETS[id]; if (!P || this.pet(id) || this.rank.lv < P.lv || this.d.coins < P.buy) return null; this.d.coins -= P.buy; const p = { id, name: P.call, pt: 0, fed: '', hug: '', at: 0 }; this.d.pets.push(p); this.d.buddy = id; this.save(); return p; }
  hungry(p) { return p.fed !== this.d.day && !p.at; }
  ready(p) { return p.at > 0 && this.now() - p.at >= RULE.make; }
  hearts(p) { return RULE.hearts.filter((n) => p.pt >= n).length; }
  food(p) { return Object.keys(this.d.bag).filter((id) => PETS[p.id].eat.includes(ITEMS[id].kind)); }
  feed(p, id) { if (!this.hungry(p) || !this.food(p).includes(id) || !this.take(id)) return false; p.fed = this.d.day; p.at = this.now(); p.pt += 5; this.ev('care'); this.save(); return true; }
  hug(p) { const first = p.hug !== this.d.day; if (first) { p.hug = this.d.day; p.pt += 2; this.save(); } return first; }
  collect(p) { if (!this.ready(p)) return null; p.at = 0; const id = PETS[p.id].make, n = this.hearts(p) >= 4 ? 2 : 1; this.add(id, n); this.save(); return { id, n }; }

  // ----- giá cả
  market(back = 0) { // giá một củ khoai buổi này, hoặc `back` buổi trước. Mỗi tuần một kiểu: lình xình, vọt lên, tuột dần, nhích nhẹ
    const t = new Date(this.now() - back * 432e5), s = new Date(t); s.setDate(s.getDate() - s.getDay()); const i = this.half(t), q = rng(hash('tuan' + today(s) + this.d.seed)), kind = q(), base = 90 + q() * 25, k = 3 + Math.floor(q() * 7), r = rng(hash(`buoi${today(t)}${i % 2}${this.d.seed}`))();
    const m = kind < 0.3 ? 0.75 + 0.5 * r : kind < 0.52 ? (i < k ? 0.95 - 0.05 * i : [1.4, 2.2, 3.7, 2.4, 1.5][i - k] ?? 0.5 + 0.2 * r) : kind < 0.7 ? 1 - 0.045 * i + 0.06 * r : i < k ? 0.92 - 0.04 * i : [1.1, 1.4, 1.75, 1.5, 1.2][i - k] ?? 0.6 + 0.2 * r;
    return Math.max(40, Math.min(420, Math.round(base * m * (0.96 + 0.08 * r))));
  }
  half(t = new Date(this.now())) { return t.getDay() * 2 + (t.getHours() >= 12); } // buổi thứ mấy trong tuần, tính từ sáng Chủ nhật
  price(id) { return id === 'khoai' ? this.market() : ITEMS[id].price * (id === this.hot ? 2 : 1); }
  cost(id) { return id === 'khoai' ? this.market() : ITEMS[id].buy; }

  // ----- trang phục
  wearable(slot, id) { return id === null ? slot === 'mu' || slot === 'phu' : typeof id === 'string' && this.d.closet.includes(id) && ITEMS[id].slot === slot; }
  wear(slot, id) { if (slot in LOOKS ? !(Number.isInteger(id) && id >= 0 && id < LOOKS[slot]) : !(slot in SLOTS && this.wearable(slot, id))) return false; this.d.look[slot] = id; this.save(); return true; }
  own(id) { if (ITEMS[id].kind !== 'wear') return this.add(id); if (!this.d.closet.includes(id)) this.d.closet.push(id); }

  // ----- bản đồ
  isGrass(x, y) { return x >= 0 && y >= 0 && x < N && y < N && this.isle.tile[key(x, y)] === 2 && !this.isle.solid[key(x, y)] && !(this.code(x, y) > 0 && this.code(x, y) < 5); } // ô đã lát thì thôi trồng
  get broken() { return !this.can('ben'); } // bến tàu chưa sửa: chỉ còn một khúc đầu
  open(x, y) { // đi vào được
    if (x === this.isle.dock.x && y > this.isle.dock.y0 + 1 && this.broken) return false; if (x < 0 || y < 0 || x >= N || y >= N) return false;
    const k = key(x, y), p = this.taken.get(k);
    return this.isle.tile[k] > 0 && !this.isle.solid[k] && !this.blk.has(k) && !(p && isTree(p));
  }
  water(x, z) { const { land, pond, dock } = this.isle; if (pond(x, z) > 0) return 'pond'; return land(x, z) < -0.1 && !(Math.abs(x - dock.x) < 0.7 && z < dock.y1 + 0.6 && z > dock.y0 - 1) ? 'sea' : null; }

  // ----- túi đồ
  add(id, n = 1) { this.d.bag[id] = Math.min(999, (this.d.bag[id] ?? 0) + n); }
  // ----- tiệm và khách ghé
  get tiem() { return TIEM.findLastIndex((t) => this.d.ti >= t.need); }
  shelves(day = this.d.day) { // bày hàng hôm nay; tiệm lên bậc thì bày thêm chứ không đổi món đang có
    const lv = this.tiem, T = TIEM[lv], pick = (tag, f, n) => f.map((id) => [hash(tag + day + this.d.seed + id), id]).sort((a, b) => a[0] - b[0]).slice(0, n).map((e) => e[1]), sort = (a) => a.sort((x, y) => ITEMS[x].buy - ITEMS[y].buy);
    const fill = (k, f) => { const thuong = f.filter((id) => !ITEMS[id].bac), xin = pick(k + 'bac', f.filter((id) => ITEMS[id].bac && ITEMS[id].bac <= lv), lv * 2); return sort([...pick(k, thuong, T[k] - xin.length), ...xin]); }, furn = of('furn').filter((id) => ITEMS[id].buy); // mỗi bậc thêm tới hai món xịn
    this.stock = fill('n', furn.filter((id) => !ITEMS[id].out)); this.stockOut = ['hangrao', 'tuongda', 'hangcay', 'lodat', ...fill('out', furn.filter((id) => ITEMS[id].out && ITEMS[id].buy > 90 && !ITEMS[id].lot))]; // rào và biển mời lúc nào cũng có
    const wear = of('wear').filter((id) => ITEMS[id].buy); this.wears = pick('wear', wear.filter((id) => !ITEMS[id].ganh), T.wear); this.ganh = pick('ganh', wear.filter((id) => ITEMS[id].ganh), 4);
    const r = rng(hash('xin' + day + this.d.seed)), x = Object.keys(XIN), i = Math.floor(r() * x.length); this.xin = [x[i], XIN[x[i]]]; this.lai = pick('lai', of('flower').filter((id) => ITEMS[id].mix), 2);
  }
  spend(c) { const lv = this.tiem; this.d.ti += c; if (this.tiem > lv) { this.shelves(); this.grew = TIEM[this.tiem]; } } // grew: vừa lên bậc, chờ báo
  get dealt() { return this.d.gh[0] === this.d.day ? this.d.gh.slice(1) : []; }
  deal(k) { this.d.gh = [this.d.day, ...this.dealt, k]; this.save(); }
  barter() { // đưa đồ cho Hobnail, học một cách làm; biết hết rồi thì lấy xu
    if (this.dealt.length || !this.take(...this.xin)) return null; const ct = this.learn(), coins = ct ? 0 : 1500; this.d.coins += coins; this.deal('lung'); return { ct, coins };
  }
  pot(id) { const c = ITEMS[id].price * 4; if (!this.lai.includes(id) || this.dealt.includes(id) || this.d.coins < c) return false; this.d.coins -= c; this.add(id); this.deal(id); return true; } // mua chậu hoa lai
  song() { if (this.dealt.length) return null; this.deal('veo'); const id = QUA[Math.floor(new Date(this.now()).getTime() / 6048e5) % 4]; this.add(id); this.save(); return id; } // quà sau buổi hát, mỗi tuần một món khác

  has(id) { return this.d.bag[id] ?? 0; }
  take(id, n = 1) { if (n < 1 || this.has(id) < n) return false; if (!(this.d.bag[id] -= n)) delete this.d.bag[id]; return true; }
  did(k) { this.d.stat[k]++; this.save(); }
  sell(id, n = 1) { if (!this.take(id, n)) return 0; const c = this.price(id) * n; this.d.coins += c; if (id !== 'khoai') this.ev('sell', n); this.did('sell'); return c; }
  buy(id, n = 1) {
    const it = ITEMS[id], c = it?.buy && this.cost(id) * n, wear = it?.kind === 'wear'; if (!c || !(n >= 1) || this.d.coins < c || (it.kind === 'furn' && !this.stock.includes(id) && !this.stockOut.includes(id)) || (wear && (!(this.wears.includes(id) || this.ganh.includes(id)) || this.d.closet.includes(id))) || (!wear && this.has(id) + n > 999)) return false;
    this.d.coins -= c; if (!it.ganh && id !== 'khoai') this.spend(c); if (wear) { this.own(id); this.d.look[it.slot] = id; this.did('dress'); } else { this.add(id, n); it.kind === 'furn' ? this.did('buy') : this.save(); } return true;
  }

  // ----- cây cối
  stage(p) { // cây: 0 mầm, 1 cây non, 2 lớn chưa có quả, 3 có quả. Hoa: 0 mầm, 3 nở
    const age = this.now() - p.t;
    if (!isTree(p)) return age < RULE.bloom ? 0 : 3;
    return age < RULE.sprout ? 0 : age < RULE.grown ? 1 : this.now() - p.s < RULE.refruit ? 2 : 3;
  }
  wait(p) { return Math.max(0, isTree(p) ? (this.stage(p) < 2 ? p.t + RULE.grown : p.s + RULE.refruit) - this.now() : p.t + RULE.bloom - this.now()); }
  shake(p) { if (!isTree(p) || this.stage(p) !== 3) return 0; p.s = this.now(); this.add(p.id, RULE.perTree); this.add('canhgo'); if (Math.random() < 0.6) this.add('tre'); this.ev('shake'); this.did('shake'); return RULE.perTree; }
  pull(p) { // hái hoa đã nở, hoặc nhổ mầm lấy lại giống
    const st = this.stage(p); if (isTree(p) && st > 1) return null;
    const back = isTree(p) || st === 3 ? p.id : of('seed').find((s) => ITEMS[s].grow === p.id) ?? p.id;
    this.d.plants.splice(this.d.plants.indexOf(p), 1); this.taken.delete(key(p.x, p.y)); this.add(back); if (st === 0) this.ev('plant', -1); this.save(); return back;
  }
  canPlant(id, x, y) {
    if (!this.isGrass(x, y) || this.taken.has(key(x, y)) || this.d.san.some((f) => this.covers(f, x, y)) || this.isle.path(x, y) > -0.2 || this.marks.some((s) => s.x === x && s.y === y)) return false;
    if (ITEMS[id].kind !== 'fruit') return true;
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const p = this.taken.get(key(x + i, y + j)); if (this.isle.solid[key(x + i, y + j)] || (p && isTree(p))) return false; }
    return true;
  }
  plant(id, x, y) {
    const kind = ITEMS[id]?.kind; if (!['fruit', 'seed', 'flower'].includes(kind) || !this.canPlant(id, x, y) || this.d.plants.length >= RULE.maxPlants || !this.take(id)) return null;
    const p = { id: kind === 'seed' ? ITEMS[id].grow : id, x, y, t: kind === 'flower' ? 0 : this.now(), s: 0 }; this.d.plants.push(p); this.taken.set(key(x, y), p); if (kind !== 'flower') { this.ev('plant'); this.did('plant'); } return p; // bụi hoa đã nở thì chỉ là dời chỗ
  }
  breed(rnd = Math.random) { // qua đêm, hai bụi hoa sát nhau có thể nảy mầm mới ở ô trống bên cạnh; trời mưa thì dễ gấp đôi
    const d = this.d, F = d.plants.filter((p) => !isTree(p) && this.stage(p) === 3), luck = RULE.breed * (this.weather === 'mua' ? 2 : 1), around = (p) => { const a = []; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) if (i || j) a.push([p.x + i, p.y + j]); return a; }; let n = 0;
    for (const p of F) { if (n >= RULE.newborn || d.plants.length >= RULE.maxPlants) break; if (rnd() > luck) continue; const near = around(p).map(([x, y]) => this.taken.get(key(x, y))).filter((o) => F.includes(o)), o = near[Math.floor(rnd() * near.length)], free = around(p).filter(([x, y]) => this.canPlant(p.id, x, y)), at = free[Math.floor(rnd() * free.length)]; if (!o || !at) continue;
      const id = of('flower').find((k) => ITEMS[k].mix?.includes(p.id) && ITEMS[k].mix.includes(o.id) && p.id !== o.id) ?? p.id, q = { id, x: at[0], y: at[1], t: this.now(), s: 0 }; d.plants.push(q); this.taken.set(key(q.x, q.y), q); n++; }
    return n;
  }
  pickShell(s) { const i = this.shells.indexOf(s); if (i < 0) return false; this.shells.splice(i, 1); this.d.got.push(s.n); this.add(s.id); this.ev('shell'); this.save(); return true; }

  // ----- trời mưa nắng, mùa nào loài nấy, ước với sao băng
  get weather() { return this.force ?? weather(new Date(this.now()), this.d.seed); }
  get starry() { return this.force === 'sao' || (!this.force && starry(new Date(this.now()), this.d.seed)); }
  live(id) { const f = ITEMS[id], t = new Date(this.now()); return inHours(f.h, t.getHours()) && inMonths(f.m, t.getMonth() + 1) && (!f.rain || this.weather === 'mua'); }
  wish() { const u = this.d.uoc; if (u[0] !== this.d.day) { u[0] = this.d.day; u[1] = 0; } if (u[1] >= RULE.wish) return false; u[1]++; this.add('manhsao'); this.save(); return true; }

  // ----- câu cá
  bite(at, rnd = Math.random) {
    const pool = Object.entries(ITEMS).filter(([id, f]) => f.w && (f.at === at || f.at === 'both') && this.live(id));
    let r = rnd() * pool.reduce((s, [, f]) => s + f.w, 0);
    return (pool.find(([, f]) => (r -= f.w) < 0) ?? pool[0])[0];
  }
  land(id, rnd = Math.random) {
    this.add(id); const { cm } = ITEMS[id]; if (!cm) { this.save(); return { id }; }
    const c = Math.round(cm[0] + (cm[1] - cm[0]) * (rnd() + rnd()) / 2), b = this.d.book[id] ?? [0, 0], first = !b[0], best = c > b[1];
    this.d.book[id] = [b[0] + 1, Math.max(b[1], c)]; this.ev('fish'); this.ev(ITEMS[id].at); if (c >= 40) this.ev('big'); if (first) this.d.xp += 10; this.did('fish'); return { id, cm: c, first, best };
  }

  // ----- bắt bọ, đào đất, gõ đá, chế đồ, quà trên diều
  log(id, c = 1) { const b = this.d.book[id] ?? [0, 0], first = !b[0], best = c > b[1]; this.d.book[id] = [b[0] + 1, Math.max(b[1], c)]; if (first) this.d.xp += 10; return { id, cm: ITEMS[id].cm ? c : 0, first, best }; }
  bug(at, rnd = Math.random) { const wet = this.weather === 'mua', w = (id) => ITEMS[id].w * (wet && ITEMS[id].fly ? 0.2 : 1), pool = of('bug').filter((id) => ITEMS[id].at === at && this.live(id)); let r = rnd() * pool.reduce((s, id) => s + w(id), 0); return pool.find((id) => (r -= w(id)) < 0) ?? null; } // trời mưa thì bướm trốn bớt
  net(id, rnd = Math.random) { const { cm } = ITEMS[id], r = this.log(id, Math.max(1, Math.round(cm[0] + (cm[1] - cm[0]) * (rnd() + rnd()) / 2))); this.add(id); this.ev('bug'); this.did('net'); return r; }
  sea(x, y) { const i = this.isle; return x > 1 && y > 1 && x < N - 2 && y < N - 2 && i.raw[key(x, y)] === 0 && i.land(x, y) < 0.6 && i.pond(x, y) < -1 && Math.hypot(x - MID, y - MID) < 23.4; } // chỗ bơi được
  deep(rnd = Math.random) { const pool = of('lan').filter((id) => this.live(id)); let r = rnd() * pool.reduce((s, id) => s + ITEMS[id].w, 0); return pool.find((id) => (r -= ITEMS[id].w) < 0) ?? pool[0]; }
  dive(id, rnd = Math.random) { const { cm } = ITEMS[id], r = this.log(id, Math.round(cm[0] + (cm[1] - cm[0]) * (rnd() + rnd()) / 2)); this.add(id); this.ev('dive'); this.save(); return r; }
  dig(s, rnd = Math.random) {
    const i = this.marks.indexOf(s); if (i < 0) return null; this.marks.splice(i, 1); this.d.dug.push(s.n); this.ev('dig');
    if (s.gold) { const coins = 300 + 50 * Math.floor(rnd() * 9); this.d.coins += coins; this.did('dig'); return { coins }; }
    const pool = of('relic').map((id) => [id, ITEMS[id].rare * (this.d.book[id] ? 1 : 2)]); let r = rnd() * pool.reduce((a, [, w]) => a + w, 0); const id = (pool.find(([, w]) => (r -= w) < 0) ?? pool[0])[0], out = this.log(id); this.add(id); this.did('dig'); return out; // món chưa gặp dễ ra gấp đôi
  }
  left(i) { return Math.max(0, (i === this.lucky ? RULE.gold.length : RULE.rock) - this.d.hit[i]); }
  knock(i, rnd = Math.random) { // mỗi ngày một hòn đá ra xu, càng gõ càng nhiều; các hòn khác ra đá cuội
    if (!this.left(i)) return null; const n = this.d.hit[i]++; this.ev('rock'); this.tick('rock'); if (i === this.lucky) { const coins = RULE.gold[n]; this.d.coins += coins; this.save(); return { coins }; }
    const id = rnd() < 0.06 ? 'thachanh' : 'dacuoi', e = rnd(), them = e < 0.16 ? 'quangsat' : e < 0.5 ? 'datset' : null; this.add(id); if (them) this.add(them); this.save(); return { id, them };
  }
  knows(id) { return !!ITEMS[id]?.make && (!ITEMS[id].hoc || this.d.ct.includes(id)); }
  learn(rnd = Math.random) { // học một cách làm chưa biết; biết hết rồi thì null
    const L = this.can('che') ? of('furn').filter((id) => ITEMS[id].hoc && !this.d.ct.includes(id)) : []; if (!L.length) return null; const id = L[Math.floor(rnd() * L.length)]; this.d.ct.push(id); this.d.xp += 6; this.save(); return id;
  }
  get bottle() { return !this.guest && !this.wild && this.d.chai !== this.d.day && this.can('che') ? this.spot : null; }
  openBottle(rnd = Math.random) { if (!this.bottle) return null; this.d.chai = this.d.day; const ct = this.learn(rnd); if (!ct) this.add('ngoctrai'); this.save(); return { ct, id: ct ?? 'ngoctrai' }; }
  teach(vid, rnd = Math.random) { // người quen chỉ cho một cách làm, cả đảo mỗi ngày nhiều nhất một lần
    if (!this.d.folk[vid].lv || this.d.ctn === this.d.day || rnd() >= RULE.day) return null; const id = this.learn(rnd); if (id) { this.d.ctn = this.d.day; this.save(); } return id;
  }
  get bought() { return this.d.tb[0] === this.d.day ? this.d.tb.slice(1) : []; }
  buyArt(id) { // mua rồi mới biết thật hay chép
    const t = this.gallery.find((e) => e.id === id), b = this.bought; if (!t || b.includes(id) || b.length >= RULE.mua || this.d.coins < RULE.tranh) return null;
    this.d.coins -= RULE.tranh; this.d.tb = [this.d.day, ...b, id]; const got = t.gia ? 'gia_' + id : id, out = t.gia ? { id: got } : this.log(id); this.add(got); this.save(); return { ...out, gia: t.gia };
  }
  canMake(id) { const m = this.knows(id) && ITEMS[id].make; return !!m && Object.entries(m).every(([k, n]) => this.has(k) >= n); }
  craft(id) { if (!this.canMake(id)) return false; for (const [k, n] of Object.entries(ITEMS[id].make)) this.take(k, n); this.add(id); this.ev('craft'); this.tick('craft'); this.save(); return true; }
  parcel(rnd = Math.random) { // quà rơi từ diều
    const r = rnd(), one = (a) => a[Math.floor(rnd() * a.length)]; let out; if (r >= 0.15 && r < 0.45) { const ct = this.learn(rnd); if (ct) return { ct, id: ct }; }
    if (r < 0.4) out = { coins: 100 + 50 * Math.floor(rnd() * 7) }; else if (r < 0.6) out = { id: 'canhgo', n: 4 }; else if (r < 0.75) out = { id: one(of('seed')), n: 3 }; else if (r < 0.92) out = { id: one(of('furn').filter((id) => ITEMS[id].buy && !ITEMS[id].bac)), n: 1 }; else { const w = of('wear').filter((id) => ITEMS[id].buy && !ITEMS[id].ganh && !this.d.closet.includes(id)); out = w.length ? { id: one(w), n: 1 } : { coins: 500 }; }
    if (out.coins) this.d.coins += out.coins; else if (ITEMS[out.id].kind === 'wear') this.own(out.id); else this.add(out.id, out.n); this.save(); return out;
  }
  donate(id) { // mỗi loại tặng một món, đủ mốc thì có thưởng
    if (!shows(id) || this.d.mus.includes(id) || !this.take(id)) return null; this.d.mus.push(id); this.d.xp += 8; const n = this.d.mus.length, coins = 50 + (RULE.museum[n] ?? 0); this.d.coins += coins; this.did('mus'); return { n, coins, big: n in RULE.museum };
  }

  // ----- hàng xóm đến và đi
  moving() { // gọi một lần mỗi ngày mới: ai đã chào tạm biệt thì nhường nhà, lô trống thì có người dọn tới
    const d = this.d, come = () => { const free = MOVERS.filter((id) => !this.lives(id) && id !== d.ra), id = free.includes(d.moi) ? d.moi : free[Math.floor(Math.random() * free.length)]; if (id === d.moi) d.moi = ''; if (id) this.news.push(id); return id ?? ''; };
    if (d.ra) { this.post(d.ra, 'di', { xu: 600 }); const k = PLOTS.find((k) => d.dan[k] === d.ra), f = this.d.san.find((f) => f.v === d.ra); if (k) d.dan[k] = come() || d.ra; else if (f) f.v = come(); d.ra = ''; d.doi = d.day; }
    for (const f of this.lots) if (!f.v) f.v = come();
    d.di = ''; const left = MOVERS.filter((id) => !this.lives(id)).length, far = !d.doi || (new Date(d.day) - new Date(d.doi)) / 864e5 >= 5; if (!d.doi) d.doi = d.day; else if (left && far && Math.random() < 0.25) { const L = this.homes.map((h) => h.id).filter((id) => id && !this.news.includes(id)); d.di = L[Math.floor(Math.random() * L.length)] ?? ''; d.doi = d.day; }
    this.rev++;
  }
  stay(yes) { const id = this.d.di; if (!id) return; this.d.di = ''; if (yes) this.d.folk[id].pt += 10; else this.d.ra = id; this.save(); }
  invite(id) { if (!MOVERS.includes(id) || this.lives(id)) return false; this.d.moi = id; const room = this.lots.some((f) => !f.v); this.save(); return room; } // true: có lô trống, mai dọn tới luôn

  // ----- thư trong hòm trước nhà
  post(v, k, o = {}) { const L = this.d.thu; L.unshift({ v, k, i: 0, id: '', n: 0, xu: 0, ngay: this.d.day, doc: 0, tl: 0, ra: 0, ...o }); this.d.thuN++; while (L.length > 20) this.open4(L.pop()); }
  mail(rnd = Math.random) { // mỗi sáng: thư đáp lại của người mình vừa trả lời, rồi thỉnh thoảng có ai đó nhớ tới mình
    const d = this.d; if (!d.thuN) return this.post('co', 'chao', { id: 'hattrang', n: 2 });
    for (const l of d.thu.filter((l) => l.tl && !l.ra)) { l.ra = 1; this.post(l.v, 'dap'); }
    if (rnd() > 0.55) return; const L = this.folks.flatMap((v) => Array(1 + d.folk[v.id].lv).fill(v)), v = L[Math.floor(rnd() * L.length)], lv = d.folk[v.id].lv, i = Math.floor(rnd() * THU[v.id].ke.length), gifts = [this.isle.native, ...of('shell'), ...of('seed'), ...(lv > 1 ? ['khoai', 'mangcut', 'chomchom'] : [])];
    this.post(v.id, 'ke', rnd() < 0.4 ? { i, xu: 50 + 50 * lv } : { i, id: gifts[Math.floor(rnd() * gifts.length)], n: 1 + (lv > 2) });
  }
  open4(l) { l.doc = 1; const got = l.id || l.xu ? { id: l.id, n: l.n || 1, xu: l.xu } : null; if (l.id) this.add(l.id, l.n || 1); this.d.coins += l.xu; l.id = ''; l.xu = l.n = 0; return got; } // đọc là nhận luôn quà kèm theo
  words(l) { return l.k === 'chao' ? CHAO : l.k === 'ke' ? THU[l.v].ke[l.i] : THU[l.v][l.k] ?? THU[l.v].dap; }
  answer(l, n) { if (l.tl || l.k === 'dap') return false; l.tl = n; this.d.folk[l.v].pt += 5; this.save(); return true; }
  get unread() { return this.d.thu.filter((l) => !l.doc).length; }

  // ----- lễ, sinh nhật, hội thi
  get fest() { return festOf(new Date(this.now()), this.d.sn); }
  party(vid) { return isDay(FOLK.find((f) => f.id === vid).sn, new Date(this.now())); }
  feast(vid) { // quà lễ: mỗi người một phần cho mỗi dịp
    const k = this.fest, F = FEST[k], s = this.d.folk[vid], y = new Date(this.now()).getFullYear(), mark = k + y; if (!F?.gifts || s.le === mark) return null; s.le = mark; const i = this.folks.findIndex((v) => v.id === vid), coins = F.coins ? F.coins[0] + Math.floor(Math.random() * 7) * 50 + s.lv * 50 : 0, id = F.coins && i % 2 ? null : F.gifts[Math.max(0, i) % F.gifts.length];
    this.d.coins += coins; if (id) this.add(id); this.save(); return { id, coins };
  }
  raced(kind, pts) { // hết giờ thi: tính thưởng, kỷ lục, lần đầu đạt mốc cao nhất thì có cúp
    let coins = 0, best = pts > this.d.cup[kind], cup = null; for (const [n, c] of RACE.marks) if (pts >= n) coins = c; const top = RACE.marks[RACE.marks.length - 1][0]; if (pts >= top && this.d.cup[kind] < top) { cup = Object.values(FEST).find((f) => f.race === kind).cup; this.add(cup); }
    if (best) this.d.cup[kind] = pts; this.d.coins += coins; this.save(); return { coins, best, cup };
  }

  // ----- dân đảo
  ask(vid) { return this.asks[vid] && this.d.folk[vid].done !== this.d.day ? this.asks[vid] : null; }
  give(vid) {
    const id = this.ask(vid); if (!id || !this.take(id)) return null;
    const s = this.d.folk[vid], v = FOLK.find((f) => f.id === vid), pay = ITEMS[id].price * RULE.giveBack + 50; let gift = null;
    s.done = this.d.day; s.heart++; s.pt += RULE.help; this.d.coins += pay;
    if (s.heart >= RULE.heartGift && !s.gift) { s.gift = true; gift = v.gift; this.add(gift); }
    this.ev('help');
    this.save(); return { pay, gift };
  }

  taste(vid, id) { const v = FOLK.find((f) => f.id === vid); return v.love.includes(id) ? 2 : v.like.includes(ITEMS[id].kind) ? 1 : 0; }
  chat(vid) { const s = this.d.folk[vid], first = s.chat !== this.d.day; if (first) { s.chat = this.d.day; s.pt += RULE.chat; this.ev('chat'); } this.did('chat'); return first; }
  gift(vid, id) { // mỗi người một món một ngày; trả về độ thích 0..2
    const s = this.d.folk[vid]; if (s.gave === this.d.day || !this.take(id)) return null;
    const like = this.taste(vid, id); s.gave = this.d.day; s.nho = [[id, like, this.d.day], ...s.nho].slice(0, 3); s.pt += RULE.gift[like] * (this.party(vid) ? 3 : 1); // sinh nhật thì quà quý gấp ba
    this.ev('gift'); this.save(); return like;
  }
  hosted(vid) { // tiếp bạn ở nhà mình: mỗi người một lần một ngày, về thì có quà
    const s = this.d.folk[vid]; if (s.ghe === this.d.day) return null; s.ghe = this.d.day; s.pt += RULE.host; const q = Math.random() < 0.5 ? [this.isle.native, 3] : [of('seed')[Math.floor(Math.random() * of('seed').length)], 1]; this.add(...q); this.save(); return q;
  }
  memory(vid) { return this.d.folk[vid].nho.filter((q) => q[2] !== this.d.day); } // quà tặng từ hôm trước
  away(vid) { const s = this.d.folk[vid].chat; return s ? Math.round((new Date(this.d.day) - new Date(s)) / 864e5) || 0 : 0; } // mấy ngày chưa nói chuyện
  fit(vid, id) { // dân đảo mặc món mình đưa, món đang mặc thì trả về tủ. Đồ sẵn có và quần thì không nhận
    const s = this.d.folk[vid], it = ITEMS[id]; if (!isWear(id) || it.own || it.slot === 'quan' || !this.d.closet.includes(id)) return false;
    this.d.closet.splice(this.d.closet.indexOf(id), 1); if (this.d.look[it.slot] === id) this.d.look[it.slot] = it.slot === 'ao' ? FIRST.ao : null;
    this.unfit(vid, it.slot); s.mac[it.slot] = id; if (s.fit !== this.d.day) { s.fit = this.d.day; s.pt += RULE.gift[1]; } this.save(); return true;
  }
  unfit(vid, slot) { const m = this.d.folk[vid].mac; if (!m[slot]) return false; this.own(m[slot]); delete m[slot]; this.save(); return true; }
  levelUp(vid) { // lên một bậc thân thiết thì có quà; gọi lại đến khi trả về null
    const s = this.d.folk[vid], v = FOLK.find((f) => f.id === vid); if (s.lv + 1 >= RULE.levels.length || s.pt < RULE.levels[s.lv + 1]) return null;
    s.lv++; const id = s.lv === 1 ? v.wear : s.lv === 3 ? 'anh' + vid : null, coins = s.lv === 2 ? 800 : s.lv === 4 ? 3000 : 0;
    if (id) this.own(id); this.d.coins += coins; this.save(); return { lv: s.lv, id, coins };
  }

  // ----- trong nhà
  get rooms() { return NHA[this.d.nha].rooms; }
  rm(p = this.at) {
    if (!this.rooms[p]) p = 0; return plans[this.d.nha + ' ' + p] ??= (() => {
      const q = this.rooms[p], [w, d] = q, gates = p ? [{ ...VE(q)[p - 1], to: 0 }] : LOI(q).slice(0, this.rooms.length - 1).map((e, i) => ({ ...e, to: i + 1 })), door = p ? [gates[0].x, gates[0].y] : [(w >> 1) - 1, d - 1];
      return { w, d, p, gates, door, keep: [door, ...gates.flatMap((e) => [[Math.floor(e.x), e.y], [Math.ceil(e.x), e.y]])] }; // keep: những ô phải chừa trống
    })();
  }
  expand(mau = this.d.mau) { // tiền công ghi nợ, trả hết mới xây tiếp được; thợ làm qua đêm
    const up = NHA[this.d.nha + 1]; if (this.d.no || this.d.xay || !up) return false; this.d.no = up.cost; this.d.xay = [this.d.day, 1, ...mau]; this.save(); return true;
  }
  repaint(mau) { if (this.d.no || this.d.xay || NHA[this.d.nha + 1]) return false; this.d.xay = [this.d.day, 0, ...mau]; this.save(); return true; } // nhà to nhất rồi thì sơn lại không mất tiền
  built() { // sáng ra là xong
    const d = this.d; if (!d.xay || d.xay[0] === d.day) return; const [, up, ...mau] = d.xay; d.xay = null; d.nha += up; d.mau = mau; this.rev++; this.news2 = up ? NHA[d.nha].name : 'son';
    for (const f of [...d.room]) if (!this.fits(f, f)) { this.stow(f); this.back++; }
  }
  pay(n) { n = Math.min(n, this.d.coins, this.d.no); if (n <= 0) return 0; this.d.coins -= n; this.d.no -= n; this.save(); return n; }
  fits(f, except = null) {
    if (!Number.isInteger(f.x) || !Number.isInteger(f.y)) return false;
    const [w, d] = size(f), flat = !!ITEMS[f.id].flat, q = (f.p ?? 0) < this.rooms.length && this.rm(f.p ?? 0);
    if (!q || f.x < 0 || f.y < 0 || f.x + w > q.w || f.y + d > q.d) return false;
    if (!flat && q.keep.some((c) => c[0] >= f.x && c[0] < f.x + w && c[1] >= f.y && c[1] < f.y + d)) return false; // chừa cửa và lối sang các phòng
    return !this.d.room.some((o) => { if (o === except || (o.p ?? 0) !== (f.p ?? 0) || !!ITEMS[o.id].flat !== flat) return false; const [a, b] = size(o); return f.x < o.x + a && o.x < f.x + w && f.y < o.y + b && o.y < f.y + d; });
  }
  put(id) { // đặt vào chỗ trống đầu tiên, sát tường trong trước
    if (ITEMS[id]?.kind !== 'furn' || ITEMS[id].lot || this.d.room.length >= 150) return null; const q = this.rm();
    for (let r = 0; r < 2; r++) for (let y = 0; y < q.d; y++) for (let x = 0; x < q.w; x++) { const f = { id, x, y, r, p: this.at }; if (this.fits(f)) { if (!this.take(id)) return null; this.d.room.push(f); this.did('place'); return f; } }
    return null;
  }
  move(f, x, y) { const g = { ...f, x, y }; if (!this.fits(g, f)) return false; f.x = x; f.y = y; this.save(); return true; }
  turn(f) { // xoay; nếu chạm đồ khác hay tường thì thử nhích một chút
    for (const n of [1, 2]) for (const [i, j] of [[0, 0], [-1, 0], [0, -1], [-1, -1], [1, 0], [0, 1], [-2, 0], [0, -2]]) { const g = { ...f, r: (f.r + n) & 3, x: f.x + i, y: f.y + j }; if (this.fits(g, f)) { Object.assign(f, g); this.save(); return true; } }
    return false;
  }
  stow(f) { const i = this.d.room.indexOf(f); if (i < 0) return false; this.d.room.splice(i, 1); this.add(f.id); this.save(); return true; }
  roomOpen(x, y) { const q = this.rm(); return x >= 0 && y >= 0 && x < q.w && y < q.d && !this.d.room.some((f) => { if ((f.p ?? 0) !== this.at || ITEMS[f.id].flat) return false; const [w, d] = size(f); return x >= f.x && x < f.x + w && y >= f.y && y < f.y + d; }); }
}
Object.defineProperties(Game.prototype, Object.getOwnPropertyDescriptors(Story));
export { size, isTree, KEY, NATIVE };
