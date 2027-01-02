import assert from 'node:assert/strict';
import { ITEMS, FOLK, PETS, TASKS, SHOW, of } from './js/data.js';
import { makeIsland, findPath, HOUSES, N, key } from './js/island.js';
import { Pace } from './js/pace.js';
import { Game, RULE, ROOM, KEY, isTree, nick, neat } from './js/game.js';

const mem = (v) => ({ v, getItem() { return this.v ?? null; }, setItem(_, s) { this.v = s; } });
// 1) Đảo nào cũng đi tới được mọi cửa nhà, cầu tàu, cây, vỏ sò và mép nước
const seeds = +process.argv[2] || 300; let fewest = 99;
for (let s = 1; s <= seeds; s++) {
  const st = mem(JSON.stringify({ seed: s * 7919, plants: [] })), g = new Game(mem()); g.load(null);
  const orig = Math.random; Math.random = () => (s * 7919 - 0.5) / 1e9; const h = new Game(mem()); Math.random = orig;
  assert(h.broken && !h.open(h.isle.dock.x, h.isle.dock.y1), 'đảo mới thì bến còn gãy'); h.d.tr.mo = true;
  const { dock, tile } = h.isle, [sx, sy] = [N / 2, N / 2 - 3];
  assert(h.open(sx, sy), 'chỗ đứng đầu tiên'); for (const b of HOUSES) for (let y = b.y; y < b.y + b.h; y++) for (let x = b.x; x < b.x + b.w; x++) assert.equal(tile[key(x, y)], 2, `nhà ${b.id} phải nằm trên cỏ, đảo ${s}`);
  const reach = new Set(); { const q = [[sx, sy]]; reach.add(key(sx, sy)); for (const [x, y] of q) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (h.open(x + a, y + b) && !reach.has(key(x + a, y + b))) { reach.add(key(x + a, y + b)); q.push([x + a, y + b]); } }
  for (const b of HOUSES) assert(reach.has(key(...b.door)), `cửa ${b.id} đảo ${s}`);
  assert(reach.has(key(dock.x, dock.y1)), 'cầu tàu ' + s); assert.equal(h.water(dock.x, dock.y1 + 2), 'sea');
  const trees = h.d.plants.filter(isTree); fewest = Math.min(fewest, trees.length);
  for (const p of trees) assert([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => reach.has(key(p.x + a, p.y + b))), 'cây ' + s);
  assert(h.shells.length >= 5, 'vỏ sò ' + s); for (const q of h.shells) assert(reach.has(key(q.x, q.y)), 'vỏ sò tới được ' + s);
  let bank = 0; for (const k of reach) for (const a of [0, 1.57, 3.14, 4.71]) if (h.water((k % N) + Math.cos(a) * 1.8, ((k / N) | 0) + Math.sin(a) * 1.8) === 'pond') bank++; assert(bank > 5, 'bờ ao ' + s);
  for (const v of FOLK) if (v.wants) assert(ITEMS[h.asks[v.id]], 'lời nhờ ' + s);
}
assert(fewest >= 8, 'ít cây: ' + fewest);

// 2) Luật chơi, với đồng hồ giả
let t = new Date(2027, 0, 5, 10).getTime(); const st = mem(), g = new Game(st, () => t);
const tree = g.d.plants.find(isTree), fruit = tree.id;
assert.equal(g.shake(tree), 3); assert.equal(g.shake(tree), 0, 'rung lại ngay thì hết quả'); assert.equal(g.has(fruit), 3);
t += RULE.refruit; assert.equal(g.stage(tree), 3, 'quả mọc lại');
assert.equal(g.sell(fruit, 9), 0); assert.equal(g.sell(fruit, -1), 0); g.hot = null; assert.equal(g.sell(fruit, 1), ITEMS[fruit].price); assert.equal(g.d.coins, RULE.start + ITEMS[fruit].price); g.hot = fruit; assert.equal(g.price(fruit), 2 * ITEMS[fruit].price, 'món được giá');
let spot; for (let y = 0; y < N && !spot; y++) for (let x = 0; x < N; x++) if (g.canPlant(fruit, x, y)) { spot = [x, y]; break; }
const p = g.plant(fruit, ...spot); assert(p); assert(!g.open(...spot), 'cây chắn lối'); assert.equal(g.plant(fruit, spot[0] + 1, spot[1]), null, 'không trồng sát nhau');
assert.equal(g.stage(p), 0); t += RULE.sprout; assert.equal(g.stage(p), 1); t += RULE.grown; assert.equal(g.stage(p), 3); assert.equal(g.pull(p), null, 'cây lớn không nhổ được');
g.d.coins = 5000; assert(g.buy('hatdo')); let fs; for (let x = 0; x < N * N && !fs; x++) if (g.canPlant('hatdo', x % N, (x / N) | 0)) fs = [x % N, (x / N) | 0];
const fl = g.plant('hatdo', ...fs); assert.equal(fl.id, 'hoado'); assert(g.open(...fs)); t += RULE.bloom; assert.equal(g.pull(fl), 'hoado');
assert(!g.buy('goimeo'), 'quà không bán'); const no = of('furn').find((id) => ITEMS[id].buy && !g.stock.includes(id) && !g.stockOut.includes(id)); assert(!g.buy(no), 'hôm nay không bày');
for (let h = 0; h < 24; h++) { t = new Date(2027, 0, 5, h).getTime(); for (const at of ['pond', 'sea']) for (let r = 0; r < 1; r += 0.01) { const f = ITEMS[g.bite(at, () => r)]; assert(f.at === at || f.at === 'both'); } }
const c = g.land('cachep', () => 0.5); assert(c.first && c.cm > 25); assert(!g.land('cachep', () => 0.1).best);
const v = 'meo', want = g.ask(v); g.d.bag = {}; assert.equal(g.give(v), null); 
for (let i = 1; i <= 3; i++) { const w = g.ask(v); g.add(w); const r = g.give(v); assert(r.pay > ITEMS[w].price); assert.equal(!!r.gift, i === 3); assert.equal(g.ask(v), null, 'mỗi ngày một lần'); t += 864e5; assert(g.rollDay()); }
// thân thiết: trò chuyện, tặng quà mỗi ngày một lần, lên bậc có quà
{ const s = g.d.folk.ech; assert(g.chat('ech')); assert(!g.chat('ech')); g.add('dep', 2); assert.equal(g.gift('ech', 'dep'), 2); assert.equal(g.gift('ech', 'dep'), null); assert.equal(g.has('dep'), 1); assert.equal(g.levelUp('ech'), null);
  s.pt = 999; const got = []; for (let r; (r = g.levelUp('ech'));) got.push(r.id ?? r.coins); assert.deepEqual(got, ['muech', 800, 'anhech', 3000]); assert(g.d.closet.includes('muech') && g.has('anhech') === 1); g.d.bag = {}; }
for (const v of FOLK) { assert.equal(ITEMS[v.wear].kind, 'wear'); assert(ITEMS['anh' + v.id]); for (const id of v.love) assert(ITEMS[id], id); }
// dân đảo mặc đồ được tặng
{ g.own('mulen'); g.own('muluoi'); g.wear('mu', 'mulen'); assert(!g.fit('meo', 'nonla')); assert(!g.fit('meo', 'quanbo')); assert(!g.fit('meo', 'aodai')); const p = g.d.folk.meo.pt; assert(g.fit('meo', 'mulen')); assert(!g.d.closet.includes('mulen') && g.d.look.mu === null && g.d.folk.meo.pt === p + RULE.gift[1]);
  assert(g.fit('meo', 'muluoi')); assert(g.d.closet.includes('mulen') && g.mac('meo').mu === 'muluoi' && g.d.folk.meo.pt === p + RULE.gift[1]); assert(new Game(g.store, g.now).mac('meo').mu === 'muluoi', 'lưu đồ của dân đảo'); assert(g.unfit('meo', 'mu') && !g.unfit('meo', 'mu') && g.d.closet.includes('muluoi')); g.d.closet = g.d.closet.filter((id) => !id.startsWith('mul')); }
// sang đảo bạn: đảo của chủ, túi của mình; dữ liệu bậy từ máy bạn không làm hỏng gì
{ const mem = {}, box = (k) => ({ getItem: () => mem[k] ?? null, setItem: (_, v) => { mem[k] = v; } }), A = new Game(box('a'), g.now), B = new Game(box('b'), g.now); A.d.name = 'Lan'; B.add('oc', 2); B.save(); A.own('mulen'); A.fit('ech', 'mulen');
  const seedB = B.d.seed, V = B.visit(JSON.parse(JSON.stringify(A.world))); assert.equal(V.d.seed, A.d.seed); assert.equal(V.has('oc'), 2); assert.equal(V.mac('ech').mu, 'mulen'); assert.equal(V.d.plants.length, A.d.plants.length);
  const tree = V.d.plants.find((p) => isTree(p)), got = V.shake(tree); assert(got && A.apply({ k: 'shake', x: tree.x, y: tree.y })); assert.equal(A.stage(A.taken.get(key(tree.x, tree.y))), 2); assert(!A.apply({ k: 'pull', x: tree.x, y: tree.y }, false), 'khách không nhổ được cây'); assert(V.apply({ k: 'pull', x: tree.x, y: tree.y }, true));
  const sh = V.shells[0]; assert(V.pickShell(sh) && A.apply({ k: 'shell', n: sh.n }) && !A.apply({ k: 'shell', n: sh.n })); const back = new Game(box('b'), g.now); assert.equal(back.d.seed, seedB); assert.equal(back.has(tree.id), got); assert.equal(back.d.got.length, 0); assert.equal(back.mac('ech').mu, undefined);
  for (const bad of [null, 5, 'x', { seed: 'a', plants: [{ id: '__proto__' }], room: {}, macs: 3 }, { seed: -4, plants: 'zz', got: [{}], day: 7, room: [null], macs: { ech: { mu: 'aodai' } } }]) { const q = B.visit(bad); assert(q.d.plants.every((p) => ITEMS[p.id])); assert.deepEqual(q.mac('ech'), {}); for (const o of [{}, { k: 'plant', x: 1, y: 1, id: 'zz' }, { k: 'shell', n: {} }, { k: 'shake', x: 'a' }]) assert(!q.apply(o, true)); }
  assert.equal(nick('  <b>Lan&"\u0000 dài quá mười hai chữ'), 'bLan dài quá'); assert.deepEqual(neat({ mu: 'aodai', ao: null, da: 9, toc: 2, phu: null }), { ...neat({}), toc: 2, phu: null }); }
// trang phục và chợ khoai
{ g.d.coins = 1e5; const id = g.wears[0], slot = ITEMS[id].slot; assert(!g.wear(slot, id), 'chưa mua thì chưa mặc được'); assert(g.buy(id)); assert.equal(g.d.look[slot], id); assert(!g.buy(id), 'mỗi món mua một lần'); assert(!g.wear('ao', null)); assert(!g.wear('mu', 'aoba')); assert(g.wear('mu', null)); assert(!g.wear('da', 99)); assert(g.wear('toc', 2)); assert(!g.wear('__proto__', 'x'));
  assert.equal(g.has(id), 0); const p = g.market(), c = g.d.coins; assert(g.buy('khoai', 10)); assert.equal(g.d.coins, c - 10 * p); assert(!g.buy('khoai', -5)); assert(!g.buy('khoai', 995)); t += 864e5; g.rollDay(); assert.equal(g.market(2), p); assert.equal(g.sell('khoai', 10), 10 * g.market());
  const all = []; for (let i = 0; i < 400; i++) all.push(g.market(i)); assert(Math.min(...all) >= 40 && Math.max(...all) <= 420 && Math.max(...all) > 250); }
// nhiệm vụ, cấp đảo, thú nuôi
{ const box = mem(), q = new Game(box, () => t), D = q.d; for (let i = 0; i < 400; i++) { const L = D.task.list; assert.equal(new Set(L.map((e) => e.k)).size, 3); for (const e of L) assert(e.n >= 1 && e.n <= q.room4(e.k), e.k); q.swap(L[i % 3].k); }
  for (const e of Object.keys(TASKS)) assert(TASKS[e].text); assert(!D.task.list.some((e) => e.k === 'care'), 'chưa có thú thì không giao việc cho ăn');
  const set = (k, n) => { D.task.list = [{ k, n, c: 0 }]; q.refill(); }; set('fish', 2); assert.equal(q.claim('fish'), null); q.land('caro', () => 0); q.land('caro', () => 0); let c = D.coins, x = D.xp; assert.deepEqual(q.claim('fish'), { coins: 280, streak: 0, extra: 0 }); assert.equal(D.coins, c + 280); assert.equal(D.xp, x + 14); assert.equal(q.claim('fish'), null, 'không nhận hai lần');
  set('sell', 5); q.add('khoai', 9); q.sell('khoai', 9); assert.equal(D.task.list[0].c, 0, 'khoai không tính'); q.add('oc', 9); q.sell('oc', 9); assert.equal(q.claim('sell').coins, 250); set('big', 1); q.land('caduoi', () => 1); assert.deepEqual(q.claim('big'), { coins: 320, streak: 1, extra: 200 }); set('big', 1); q.land('caduoi', () => 1); assert.equal(q.claim('big').coins, 160, 'việc thứ tư không gấp đôi');
  const t0 = t; for (let day = 2; day < 4; day++) { t += 864e5; q.rollDay(); assert.equal(q.today, 0); for (let i = 0; i < 3; i++) { set('big', 1); q.land('caduoi', () => 1); const r = q.claim('big'); if (i === 2) assert.equal(r.streak, day); } } t += 2 * 864e5; q.rollDay(); for (let i = 0; i < 3; i++) { set('big', 1); q.land('caduoi', () => 1); assert.equal(q.claim('big').streak, i === 2 ? 1 : 0, 'nghỉ một ngày thì đếm lại'); }
  set('plant', 1); q.add('hatdo'); let s; for (let i = 0; !s; i++) if (q.canPlant('hatdo', i % N, (i / N) | 0)) s = [i % N, (i / N) | 0]; const pl = q.plant('hatdo', ...s); assert.equal(D.task.list[0].c, 1); q.pull(pl); assert.equal(D.task.list[0].c, 0, 'trồng rồi nhổ ngay thì không tính');
  D.xp = 49; D.lv = 1; assert.equal(q.rank.lv, 1); assert.equal(q.rankUp(), null); assert.equal(q.adopt('ga'), null, 'chưa đủ cấp'); D.xp = 50; assert.equal(q.rank.lv, 2); assert.equal(q.rankUp().pet, 'ga'); assert.equal(q.rankUp(), null); const ga = q.adopt('ga'); assert(ga && D.buddy === 'ga' && !q.adopt('ga') && !q.adopt('zz') && !q.adopt('__proto__'));
  D.bag = { caro: 1, xoai: 2 }; assert(!q.feed(ga, 'caro')); assert(q.feed(ga, 'xoai') && !q.feed(ga, 'xoai')); assert.equal(q.collect(ga), null); t += RULE.make; assert.deepEqual(q.collect(ga), { id: 'trungga', n: 1 }); assert.equal(q.collect(ga), null); assert(!q.hungry(ga), 'ngày một bữa'); t += 864e5; q.rollDay(); assert(q.hungry(ga) && q.hug(ga) && !q.hug(ga)); ga.pt = 70; q.feed(ga, 'xoai'); t += RULE.make; assert.equal(q.collect(ga).n, 2);
  D.xp = 1e9; let n = 0; while (q.rankUp()) n++; assert.equal(D.lv, RULE.top); assert.equal(n, RULE.top - 2); D.coins = 1e5; for (const id of Object.keys(PETS)) { if (id !== 'ga') assert(q.adopt(id)); assert(ITEMS[PETS[id].make]); } q.save(); assert.deepEqual(new Game(box, () => t).d, D);
  const z = new Game(mem(JSON.stringify({ seed: 5, xp: -4, lv: 'a', task: { list: [{ k: '__proto__', n: 1 }, { k: 'fish', n: 1e9, c: 1e9 }, null], run: {} }, pets: [{ id: 'ga', name: '<i>' }, { id: 'ga' }, { id: 'constructor' }, 5], buddy: 'toString' })), () => t); assert(z.d.lv === 1 && z.d.xp === 0 && z.d.pets.length === 1 && z.d.buddy === '' && z.d.task.list.length === 3 && z.d.task.list[0].n === 4); t = t0; }
// trong nhà
g.d.bag = { giuong: 1, tham: 1, ghe: 2, tu: 40 }; const bed = g.put('giuong'), rug = g.put('tham'); assert(bed && rug, 'thảm nằm dưới giường được');
assert(!g.move(bed, 7, 0)); assert(g.move(bed, 6, 0)); assert(g.turn(bed)); assert(g.fits(bed, bed)); while (g.put('tu')); assert(g.roomOpen(...ROOM.door), 'cửa luôn trống'); assert(g.stow(bed)); assert.equal(g.has('giuong'), 1);
// lưu rồi mở lại y nguyên; dữ liệu hỏng thì vẫn chơi được
g.save(); assert.deepEqual(new Game(st, () => t).d, g.d);
for (const bad of ['{', 'null', '[]', '7', '{"seed":5,"bag":{"__proto__":3,"xoai":-4,"zzz":2},"plants":[null,{"id":"xoai","x":1e9,"y":2},{"id":"giuong","x":20,"y":20}],"room":[{"id":"giuong","x":99,"y":0},{"id":"xoai","x":0,"y":0}],"coins":"x","got":{"a":1},"folk":[],"closet":["zz","aodai"],"look":{"ao":"aodai","mu":"aodai","quan":7,"da":-1,"toc":3},"pos":[null,1]}'])
  { const q = new Game(mem(bad)); assert(q.d.coins >= 0 && q.d.room.length === 0 && !q.has('zzz') && q.has('xoai') === 0); assert(q.save()); assert.equal(q.d.look.mu, 'nonla'); assert.equal(q.d.look.quan, 'quankem'); assert.equal(q.d.look.da, 1); if (bad.includes('aodai')) assert(q.d.look.ao === 'aodai' && q.d.look.toc === 3 && !q.d.closet.includes('zz')); }
{ const q = new Game({ getItem() { throw new Error('chặn'); }, setItem() { throw new Error('đầy'); } }); assert(!q.save()); assert(q.shake(q.d.plants.find(isTree))); }
for (const a of [...Array(30)].map(() => Math.random() * N | 0)) assert.equal(findPath(() => false, a, a, () => false), null);
{ // nhịp khung hình ở màn 60, 90, 120Hz, đồng hồ làm tròn từng mili giây
  const vsync = (hz) => { let a = 0; return () => { const b = a; a += 1000 / hz; return Math.round(a) - Math.round(b); }; };
  for (const hz of [60, 90, 120]) { const p = Object.assign(new Pace(), { cap: false }), f = vsync(hz); for (let i = 0; i < 600; i++) assert.equal(p.add(f()), false); assert(Math.abs(p.step - 1000 / hz) < 0.3, `màn ${hz}Hz đo ra ${p.step}`); const s = new Set(Array.from({ length: 60 }, () => p.even(f()).toFixed(3))); assert.equal(s.size, 1); assert(Math.abs(p.even(2000 / hz) - 2 * p.step) < 0.01); }
  { const p = new Pace(), f = vsync(120); for (let i = 0; i < 600; i++) p.add(p.div * f()); assert.deepEqual([p.div, p.level], [2, 0]); } // mặc định màn 120Hz vẽ 60 khung đều cho mát máy, vẫn nét nhất
  const play = (hz, load, sec = 60, force = () => 0) => { // máy giả: load(giây) là số mili giây chip hình cần cho một khung ở mức nét nhất
    const p = Object.assign(new Pace(), { cap: false }), v = 1000 / hz, log = []; let t = 0, free = 0, last = 0; const gaps = [];
    for (let k = 1; t < sec * 1000; k++) { t = k * Math.max(v, force(t / 1000)); if (t < free - v || p.skip(t - last)) continue; const ms = t - last; last = t; free = Math.max(free, t) + load(t / 1000) * [1, .72, .5, .55][p.level]; gaps.push([t, ms]); if (p.add(ms)) log.push([Math.round(t / 1000), p.rung]); }
    const end = gaps.filter(([at]) => at > (sec - 15) * 1000).map(([, ms]) => ms); return { p, log, even: Math.max(...end) - Math.min(...end), ms: end.reduce((a, b) => a + b) / end.length };
  };
  const heat = (cool, hot) => (s) => (s < 12 ? cool : hot);
  for (const [hz, cool, hot, most] of [[60, 12, 18, 1], [60, 12, 21, 1], [60, 14, 30, 1], [120, 7, 14, 2], [120, 8, 30, 4], [60, 16, 60, 3]]) { const r = play(hz, heat(cool, hot), 45); assert(r.log.length > 0 && r.log.length <= most, `${hz}Hz nóng lên ${hot}ms: đổi ${JSON.stringify(r.log)}`); assert(r.log.at(-1)[0] <= 24, 'chỉnh lâu quá ' + JSON.stringify(r.log)); if (hot < 60) assert(r.even < 1, `${hz}Hz ${hot}ms vẫn so le ${r.even.toFixed(1)}ms`); assert(r.ms < (hot < 60 ? 17 : 34)); }
  { let k = 0; const r = play(60, (s) => (s > 12 && ++k % 15 === 0 ? 40 : 12)); assert(r.log.length > 0, 'cứ 15 khung khựng một cái mà không nhận ra'); }
  { const r = play(120, (s) => (s > 12 && s < 18 ? 14 : 5), 150); assert(r.log.length > 1 && r.p.div === 1 && r.p.rung === 0, 'hết khựng mà không lên lại 120: ' + JSON.stringify(r.log)); }
  { const r = play(120, (s) => (s < 12 ? 5 : 10.5), 45); assert(r.p.div === 1 && r.p.level === 1, 'bớt nét là đủ 120 mà lại bỏ về 60: ' + JSON.stringify(r.log)); }
  { const r = play(120, () => 14, 600); assert(r.log.length < 14, 'máy không nổi 120 mà thử lại hoài: ' + JSON.stringify(r.log)); }
  { const p = new Pace(); p.cap = false; for (let i = 1, t = 0; i < 400; i++) { const n = Math.round(i * 1000 / 120); p.add(n - t); t = n; } assert(Math.abs(1000 / p.step - 120) < .1 && p.rung === 0, 'đồng hồ làm tròn mà đọc ra ' + 1000 / p.step + 'Hz'); p.fixed = 0; p.step = 0; for (let i = 0; i < 80; i++) p.add(8 + (i % 3 === 0)); assert(Math.abs(1000 / p.step - 120) < .1); }
  { let k = 0; const r = play(120, (s) => (s < 8 ? 14 : ++k % 14 === 0 ? 17 : 7), 60); assert(r.p.div === 1 && r.ms < 9.6, 'chừng 110 khung mà lại kéo về 60: ' + JSON.stringify(r.log) + r.ms); } // đúng ca iPhone gửi ảnh ở bản 27
  { const p = Object.assign(new Pace(), { cap: false }); for (let i = 0; i < 400; i++) p.add([8, 8, 9, 11, 11][i % 5]); assert(Math.abs(1000 / p.step - 120) < .1, 'khung không đều mà đo ra ' + 1000 / p.step + 'Hz'); const q = Object.assign(new Pace(), { cap: false }); for (let i = 0; i < 400; i++) q.add(10); assert(Math.abs(q.step - 10) < .1, 'màn 100Hz thật'); }
  { const { readFileSync } = await import('node:fs'), at = (f) => readFileSync(new URL(f, import.meta.url), 'utf8').match(/(?:BAN = |gio-nom-)(\d+)/)[1]; assert.equal(at('./js/main.js'), at('./sw.js'), 'số bản trong bảng đo khác bản phát hành'); }
  { const p = Object.assign(new Pace(), { cap: false }), at = [0, 0, 0, 0]; for (let i = 0; i < 9000; i++) { p.add(i < 200 ? 8 : i % 3 ? 8 : 17); assert.equal(p.div, 1, 'chừng 90 khung mà về 60'); at[p.level]++; } assert(at[0] > 7000, 'nghẽn chỗ khác mà cứ bớt nét: ' + at); } // ca iPhone ở bản 29: bớt nét không nhanh thêm
  { const p = Object.assign(new Pace(), { cap: false }); for (let i = 0; i < 2000; i++) { p.add(i % 2 ? 10 : 6.6); assert(!p.step || p.step > 8.3, 'gọi bù mà tưởng màn nhanh hơn: ' + 1000 / p.step + 'Hz'); } assert.equal(p.div, 1); }
  { const r = play(120, () => 5, 60, (s) => (s > 10 ? 12.5 : 0)); assert(r.p.div === 1 && r.ms < 13, 'máy chạy đều 80 mà lại hạ về 60: ' + JSON.stringify(r.log)); }
  { const r = play(120, (s) => 5 + (s % 9 < .7 ? 12 : 0), 90); assert.deepEqual(r.log, [], 'mở bảng khựng chưa tới một giây mà đã bỏ 120'); }
  assert.deepEqual(play(60, () => 12, 300).log, []); assert.deepEqual(play(120, () => 7, 300).log, []);
  const saver = play(60, () => 9, 120, (s) => (s > 5 ? 33.3 : 0)); assert.equal(saver.p.level, 0, 'tiết kiệm pin thì trả lại độ nét: ' + JSON.stringify(saver.log)); assert(saver.log.length <= 2);
  assert.deepEqual(play(60, () => 9, 60, () => 33.3).log, []);
}
{ // tạo tài khoản mà câu trả lời rớt giữa đường: gọi lại, và nhận ra tài khoản mình vừa tạo
  const { Cloud } = await import('./js/cloud.js'), box = new Map(), store = { getItem: (k) => box.get(k) ?? null, setItem: (k, v) => box.set(k, v), removeItem: (k) => box.delete(k) }, acc = {}; let drop = 0;
  const go = async (u, { body }) => { const q = JSON.parse(body), a = acc[q.p_slug], r = q.p_moi ? (a ? { loi: 'trung' } : (acc[q.p_slug] = { mk: q.p_mk }, {})) : a?.mk === q.p_mk ? {} : { loi: 'sai' }; if (drop-- > 0) throw new TypeError('Load failed'); return { ok: true, json: async () => (r.loi ? r : { uid: q.p_slug, ten: q.p_ten, ma: 'm' }) }; };
  const c = new Cloud({ url: 'x', key: 'k' }, store, 'dao', go); c.on = true;
  drop = 1; await c.enter('Gia Linh', 'matkhau1', true); assert.equal(c.me.name, 'Gia Linh'); store.removeItem('daoGioNom.tk');
  drop = 2; await assert.rejects(c.enter('Bé Mận', 'matkhau1', true), /Chưa nối được/); await c.enter('Bé Mận', 'matkhau1', true); assert.equal(c.me.uid, 'beman'); store.removeItem('daoGioNom.tk');
  await assert.rejects(c.enter('Gia Linh', 'matkhau2', true), /người dùng rồi/); assert.equal(c.me, null);
}
{ // khoá máy giữa lúc gửi: đảo tới nơi mà máy không nghe trả lời, gửi lại vẫn nhận ra là của mình; máy khác chơi thật thì vẫn báo
  const { Cloud } = await import('./js/cloud.js'), box = new Map([['daoGioNom.tk', JSON.stringify({ uid: 'u', name: 'U', rt: 'm', ban: 'a', h: 0, next: null })]]), store = { getItem: (k) => box.get(k) ?? null, setItem: (k, v) => box.set(k, v) }, sv = { ban: 'a', save: null }; let fate = [];
  const go = async (u, { body }) => { const q = JSON.parse(body), f = fate.shift(); let r = sv.ban ? { ...sv } : {}; if (f === 'mất') throw new TypeError('Load failed'); if (u.endsWith('luu')) { r = { ok: q.p_cu === sv.ban }; if (r.ok) Object.assign(sv, { ban: q.p_ban, save: q.p_save }); } if (f === 'rớt') throw new TypeError('Load failed'); return { ok: true, json: async () => r }; };
  const c = new Cloud({ url: 'x', key: 'k' }, store, 'dao', go), put = (n) => store.setItem('dao', JSON.stringify({ met: 1, n }));
  put(1); fate = ['rớt']; await assert.rejects(c.push()); put(2); fate = ['mất']; await assert.rejects(c.push()); put(3); await c.push(); assert.equal(sv.save.n, 3, 'lần gửi lại phải đưa bản mới nhất lên'); assert(!c.dirty() && c.me.next === null);
  put(4); fate = ['rớt']; await assert.rejects(c.push()); put(5); fate = ['mất']; await assert.rejects(c.push()); assert.equal(c.what(await c.pull()), 'gui', 'mở lại game không được hỏi chọn đảo');
  sv.ban = 'may-khac'; await assert.rejects(c.push(), (e) => e.clash); assert.equal(c.what(await c.pull()), 'hoi');
}
{ // bắt bọ, đào, gõ đá, chế đồ, bảo tàng
  let raw = null, t = new Date(2026, 5, 10, 10).getTime(); const store = { getItem: () => raw, setItem: (_, v) => { raw = v; } }, q = new Game(store, () => t), again = () => new Game(store, () => t);
  for (let h = 0; h < 24; h++) { t = new Date(2026, 5, 10, h).getTime(); let any = 0; for (const at of ['flower', 'tree', 'pond', 'grass', 'sand']) { const id = q.bug(at); if (id) { any++; assert(ITEMS[id].at === at); } } assert(any >= 2, `${h} giờ quá ít bọ`); }
  t = new Date(2026, 5, 10, 10).getTime(); const c = q.net('vesau', () => 0.5); assert(c.first && c.cm === 5 && q.has('vesau') === 1 && !q.net('vesau', () => 0.4).best);
  for (let s = 1; s < 60; s++) { const w = new Game({ getItem: () => JSON.stringify({ seed: s }), setItem() {} }, () => t); assert(w.marks[0]?.gold, `đảo ${s} không có hũ xu`); assert(w.marks.length >= 3, `đảo ${s} chỉ có ${w.marks.length} chỗ đào`); for (const m of w.marks) { assert(w.open(m.x, m.y) && !w.canPlant('hatdo', m.x, m.y)); assert(findPath((a, b) => w.open(a, b), 22, 21, (a, b) => Math.hypot(a - m.x, b - m.y) < 1.2), `đảo ${s} có chỗ đào không tới được`); } }
  const n = q.marks.length, coins = q.d.coins, gold = q.marks.find((m) => m.gold); assert(q.dig(gold).coins >= 300 && q.d.coins > coins && q.dig(gold) === null); const dug = q.dig(q.marks[0]); assert(ITEMS[dug.id].kind === 'relic' && dug.first); assert.equal(again().marks.length, n - 2, 'tải lại không đào lại được');
  const L = q.lucky, other = (L + 1) % q.isle.rocks.length, sum = q.d.coins; let k = 0; while (q.knock(L)) k++; assert(k === 8 && q.d.coins === sum + 950); assert(q.knock(other, () => 0.5).id === 'dacuoi' && q.left(other) === 2 && again().left(L) === 0);
  assert(!q.craft('ghegoc')); q.add('canhgo', 4); assert(q.craft('ghegoc') && q.has('ghegoc') === 1 && !q.has('canhgo')); assert(!q.craft('giuong')); assert(!q.canMake('constructor'));
  const m = q.d.coins; assert.equal(q.donate('vesau').n, 1); assert(q.d.coins === m + 50 && q.donate('vesau') === null && q.donate('xoai') === null && q.donate('__proto__') === null); q.add('caro'); q.donate('caro'); assert(q.donate(dug.id).big); assert.deepEqual(again().d.mus, ['vesau', 'caro', dug.id]);
  for (const r of [0, 0.5, 0.7, 0.8, 0.95]) { const o = q.parcel(() => r); assert(o.coins || ITEMS[o.id]); }
  t += 864e5; q.rollDay(); assert(q.marks.length >= 3 && q.left(q.lucky) === 8); raw = JSON.stringify({ ...JSON.parse(raw), mus: ['vesau', 'vesau', 'xoai', 5, '__proto__'], dug: 'x', hit: { 0: 'a' } }); assert.deepEqual(again().d.mus, ['vesau']);
}
{ // công thức, chai trôi, tranh thật tranh chép, khách ghé đảo
  const { TRANH, shapes, fakes } = await import('./js/tranh.js'), { visitor, GHE } = await import('./js/khach.js'); assert.equal(Object.keys(SHOW).flatMap(of).length, 150); assert(of('furn').filter((id) => ITEMS[id].make).length >= 40); assert(RULE.museum[150]);
  for (const id in ITEMS) for (const k in ITEMS[id].make ?? {}) assert(ITEMS[k], `${id} cần ${k}`); for (const id of fakes) assert.notDeepEqual(shapes(id), shapes(id, true), id + ' chép phải khác bản thật'); for (const id in TRANH) assert(shapes(id).every((s) => s.p.length > 2 && s.p.flat().every(Number.isFinite) && /^#/.test(s.c)), id);
  let raw = JSON.stringify({ seed: 777, met: true, prize: true, coins: 9e4 }), t = new Date(2027, 5, 14, 9).getTime(); const store = { getItem: () => raw, setItem: (_, v) => { raw = v; } }, g = new Game(store, () => t), again = () => new Game(store, () => t);
  g.add('tre', 20); assert(!g.knows('ketre') && !g.craft('ketre') && g.knows('ghegoc') && !g.knows('giuong') && !g.knows('constructor')); const b = g.bottle; assert(b && g.open(b.x, b.y)); const r = g.openBottle(() => 0); assert(r.ct && g.knows(r.ct) && !g.bottle && !g.openBottle() && again().knows(r.ct) && !again().bottle);
  while (g.learn()); assert(of('furn').filter((id) => ITEMS[id].make).every((id) => g.knows(id))); assert(g.craft('ketre') && g.has('tre') === 14); t += 864e5; g.rollDay(); assert.equal(g.openBottle().id, 'ngoctrai'); assert(g.parcel(() => 0.3).coins);
  g.d.ct = []; g.d.folk.meo.lv = 0; assert(!g.teach('meo', () => 0)); g.d.folk.meo.lv = 1; assert(!g.teach('meo', () => 0.9)); assert(g.teach('meo', () => 0) && !g.teach('ech', () => 0)); assert(g.parcel(() => 0.3).ct);
  let real = 0, fake = 0; for (let d = 0; d < 60; d++) { t += 864e5; g.rollDay(); assert.equal(new Set(g.gallery.map((e) => e.id)).size, 4); assert(g.gallery.some((e) => !e.gia && !g.d.mus.includes(e.id)) || of('tranh').every((id) => g.d.mus.includes(id))); g.d.coins = 1e5; for (const e of g.gallery.slice(0, 3)) { const c = g.d.coins, out = g.buyArt(e.id); if (g.bought.length === 2 && !out) { assert.equal(g.d.coins, c); continue; } assert(out && g.d.coins === c - RULE.tranh && !g.buyArt(e.id)); if (out.gia) { fake++; assert(ITEMS[out.id].kind === 'furn' && g.donate(out.id) === null); } else { real++; g.donate(e.id); } } } assert(real > 20 && fake > 20);
  g.d.coins = 10; t += 864e5; g.rollDay(); assert(!g.buyArt(g.gallery[0].id)); raw = JSON.stringify({ ...JSON.parse(raw), ct: ['ketre', 'x', '__proto__', 'ghegoc', 5], tb: 7, chai: {} }); assert.deepEqual(again().d.ct, ['ketre']); assert(again().bought.length === 0);
  for (let w = 0; w < 30; w++) { const L = Array.from({ length: 7 }, (_, i) => visitor(new Date(2027, 0, 4 + w * 7 + i, 12), 777)); assert.equal(L.filter((v) => v === 'ac').length, 2); assert(L.every((v) => !v || GHE[v])); assert.deepEqual([...L].sort(), ['', '', 'ac', 'ac', 'de', 'lung', 'sen']); assert.equal(visitor(new Date(2027, 0, 9 + w * 7, 19), 777), 'veo'); }
  { // tiệm lớn dần, hàng của khách
    const mem = {}, st = { getItem: (k) => mem[k] ?? null, setItem: (k, v) => { mem[k] = v; } }, t0 = new Date(2027, 5, 14, 10).getTime(); mem['daoGioNom.v1'] = JSON.stringify({ seed: 777, met: true, prize: true, coins: 9e5 }); let g = new Game(st, () => t0); g.rollDay();
    const s0 = [...g.stock], w0 = [...g.wears]; assert.deepEqual([g.tiem, s0.length, g.stockOut.length, w0.length, g.ganh.length], [0, 8, 9, 8, 4]); assert([...s0, ...g.stockOut].every((id) => !ITEMS[id].bac)); assert(w0.every((id) => !ITEMS[id].ganh) && g.ganh.every((id) => ITEMS[id].ganh));
    g.spend(12000); assert.deepEqual([g.tiem, g.stock.length, g.stockOut.length, g.wears.length, g.grew.name], [1, 11, 11, 10, 'Tiệm lớn']); assert(s0.every((id) => g.stock.includes(id)) && w0.every((id) => g.wears.includes(id))); assert(g.stock.some((id) => ITEMS[id].bac === 1)); g.spend(38000); assert.deepEqual([g.tiem, g.stock.length, g.stockOut.length], [2, 14, 13]); assert.equal(new Set(g.stock).size, 14); assert(s0.every((id) => g.stock.includes(id)));
    const c = g.d.coins, id = g.ganh[0]; assert(g.buy(id) && g.d.closet.includes(id) && !g.buy(id)); assert.equal(g.d.coins, c - ITEMS[id].buy); assert.equal(g.d.ti, 50000); // hàng của Bramble không tính cho tiệm
    assert(!g.barter()); g.add(...g.xin); const q = g.barter(); assert(ITEMS[q.ct].hoc && g.d.ct.includes(q.ct) && !g.has(g.xin[0])); g.add(...g.xin); assert(!g.barter()); // mỗi ngày một lần
    assert(g.lai.length === 2 && g.pot(g.lai[0]) && !g.pot(g.lai[0]) && g.has(g.lai[0]) === 1 && !g.pot('hoado')); g.d.gh = ['']; assert(ITEMS[g.song()].name && !g.song());
    g.save(); const h = new Game(st, () => t0); h.rollDay(); assert.deepEqual([h.tiem, h.stock, h.dealt], [2, g.stock, ['veo']]);
  }
}
{ // đổi việc thì việc cũ phải đi, và không lớp nào có hai hàm trùng tên (hàm sau đè mất hàm trước)
  const { readFileSync } = await import('node:fs'), g = new Game(mem()); for (let n = 0; n < 30; n++) { const k = g.d.task.list[0].k; assert(g.swap(k)); assert(g.d.task.list.length === 3 && !g.d.task.list.some((q) => q.k === k)); }
  for (const f of ['game', 'view']) { const ten = [...readFileSync(new URL(`./js/${f}.js`, import.meta.url), 'utf8').matchAll(/^  (?!if|for|while|switch)(\w+)\([^)]*\) \{/gm)].map((m) => m[1]); assert.deepEqual(ten.filter((t, i) => ten.indexOf(t) !== i), [], f); }
}
{ // con nào cũng có hình Blender, mở ra không hỏng
  const V = await import('./js/convat.js'), { CON } = await import('./js/luoi.js'), ids = ['fish', 'bug', 'lan'].flatMap((k) => of(k)); assert.deepEqual(Object.keys(CON).sort(), [...ids].sort());
  const lanh = (m, id, it = 20, sang = 1) => { const n = m.p.length / 3; assert(n > it && m.k.length === n * 3 && m.i.every((v) => v >= 0 && v < n) && m.p.every((v) => Math.abs(v) < 1.6) && m.k.every((v) => v >= 0 && v <= sang) && m.n.every(Number.isFinite), id); return m.i.length / 3; };
  for (const id of ids) lanh(V.FISH[id] ?? V.BUGS[id] ?? V.SEA[id], id, 100);
  for (const v of FOLK) assert(V.FOLKS[v.id], v.id);
  for (const [id, { body, feet }] of [...Object.entries(V.FOLKS), ...Object.entries(V.GUESTS)]) { // đủ mắt để chớp, hai chân để bước, không quá nặng
    assert(body.filter((p) => p.eye).length === 1 && feet.length === 2 && feet.every((f) => f.length) && feet[1][0].p[0] > 0 && feet[0][0].p[0] < 0, id); assert([body, feet].flat(2).reduce((s, p) => s + lanh(p, id), 0) < 9000, id + ' nặng quá');
    if (V.FOLKS[id]) assert(body.some((p) => p.vest), id + ' thiếu áo cởi được');
  }
  for (const [id, c] of Object.entries(V.CRITTERS)) { assert(c.body.some((p) => p.eye) && c.leg.length && !!c.duoi === !!c.tail.length, id); for (const p of [c.body, c.leg, c.tail].flat()) lanh(p, id); }
  const W = await import('./js/wear.js'), base = { ao: 'aoba', quan: 'quanreu', mu: '', phu: '', da: 1, toc: 0, mau: 0, mat: 0 }, soi = (look) => { const d = W.dress({ ...base, ...look }), ten = JSON.stringify(look); assert(d.body.flat(Infinity).filter((p) => p.eye).length === 2, ten + ' phải có mắt để chớp'); let n = 0; for (const p of [d.body, d.leg, d.arm].flat(Infinity)) n += p.k ? lanh(p, ten, 5, 1.05) : p.i.length / 3; assert(d.leg.flat().length > 1 && d.arm.flat().length > 1 && n < 16000, ten + ' ' + n); return d.body.flat(Infinity).length; }, tran = soi({}); // người chơi: món nào mặc vào cũng ra hình
  for (let i = 0; i < 5; i++) soi({ toc: i, da: i, mat: i % 4, quan: 'quandui' }); for (const id in ITEMS) { const s = ITEMS[id].slot; if (!s) continue; assert(soi({ [s]: id }) >= tran - (s === 'mu' ? 1 : 0), id); if (s === 'mu' && id !== 'nonla') assert(soi({ mu: id }) >= tran, id + ' không hiện'); assert(W.piece(id).flat(Infinity).length, id); if (s !== 'quan') for (const v of ['meo', 'ech', 'co']) assert(W.outfit(v, { [s]: id }).length, id); }
}
console.log(`OK · ${seeds} đảo đều đi được hết, ít nhất ${fewest} cây; luật chơi và lưu đều đúng`);
{ // mùa, thời tiết, sao băng
  const { weather, starry, inMonths } = await import('./js/season.js'), { ICONS } = await import('./js/icons.js'), { PETS } = await import('./js/data.js');
  assert(inMonths([11, 4], 1) && inMonths([11, 4], 11) && !inMonths([11, 4], 6) && inMonths([5, 9], 9) && !inMonths([5, 9], 10) && inMonths(undefined, 3));
  const sum = { nang: 0, may: 0, mua: 0 }; let sao = 0; for (let h = 0; h < 24 * 365; h++) { const d = new Date(2027, 0, 1, h); sum[weather(d, 777)]++; if (starry(d, 777)) { sao++; assert.equal(weather(d, 777), 'nang'); } } assert(sum.mua > 1100 && sum.mua < 2600 && sum.may > 1100 && sao > 500, JSON.stringify([sum, sao]));
  let t = 0; const store = { getItem: () => null, setItem() {} }, q = new Game(store, () => t);
  for (let m = 0; m < 12; m++) for (const h of [2, 9, 14, 21]) for (const sky of ['nang', 'mua']) { t = new Date(2027, m, 10, h).getTime(); q.force = sky; for (const at of ['pond', 'sea']) for (let i = 0; i < 40; i++) { const f = ITEMS[q.bite(at, () => i / 40)]; assert(inMonths(f.m, m + 1) && (!f.rain || sky === 'mua')); } let any = 0; for (const at of ['flower', 'tree', 'pond', 'grass', 'sand']) if (q.bug(at, () => 0.5)) any++; assert(any >= 2, `tháng ${m + 1}, ${h} giờ, ${sky}: quá ít bọ`); }
  t = new Date(2027, 2, 10, 21).getTime(); q.rollDay(); let n = 0; while (q.wish()) n++; assert(n === RULE.wish && q.has('manhsao') === n); t += 864e5; q.rollDay(); assert(q.wish());
  assert.deepEqual(ICONS, [...Object.keys(ITEMS), ...Object.keys(PETS).map((id) => 'pet:' + id)], 'thêm món mới thì nướng lại icons/do.webp');
}
{ // nâng cấp nhà: nới phòng, vay, trả dần, thêm phòng
  const { NHA } = await import('./js/game.js'); let saved = null; const store = { getItem: () => saved, setItem: (_, v) => { saved = v; } }; saved = JSON.stringify({ seed: 777, coins: 1000, bag: { ghe: 200, tham: 9, tu: 3 }, room: [{ id: 'ghe', x: 7, y: 4, r: 0 }] });
  let hom = new Date(2027, 2, 1, 9).getTime(); const gio = () => hom, mai = (k) => { hom += 864e5; k.rollDay(); }; // mai: ngủ một đêm
  let q = new Game(store, gio); assert.equal(q.d.room[0].p, 0); assert(q.expand([1, 0, 0]) && !q.expand()); assert.equal(q.d.nha, 0, 'thợ làm qua đêm'); assert.equal(q.d.no, 9800); assert.equal(q.pay(5e5), 1000); assert.equal(q.d.coins, 0); assert.equal(q.pay(10), 0); q = new Game(store, gio); assert.deepEqual([q.d.nha, q.d.no, q.d.xay.slice(1)], [0, 8800, [1, 1, 0, 0]]);
  hom += 864e5; q = new Game(store, gio); assert.deepEqual([q.d.nha, q.d.no, q.d.xay, q.d.mau, q.rm().w, q.rm().door], [1, 8800, null, [1, 0, 0], 10, [4, 5]]); assert(q.news2); assert(!q.expand(), 'còn nợ thì chưa xây tiếp');
  for (const k of [2, 3, 4, 5, 6, 7]) { q.d.coins = 9e5; q.pay(9e5); if (k === 3) { const f = { id: 'tu', x: 5, y: 0, r: 0, p: 0 }; assert(q.fits(f)); q.d.room.push(f); } assert(q.expand()); mai(q); assert.equal(q.d.nha, k); } assert.equal(q.has('tu'), 4, 'đồ chắn lối sang phòng mới được trả về túi'); assert.equal(q.back, 1); q.d.coins = 9e5; assert(!q.repaint([2, 3, 4]), 'còn nợ'); q.pay(9e5); assert(!q.expand()); assert(q.repaint([2, 3, 4]) && !q.repaint([0, 0, 0])); mai(q); assert.deepEqual([q.d.nha, q.d.mau], [7, [2, 3, 4]]);
  for (let p = 0; p < 6; p++) { q.at = p; for (let i = 0; i < 90 && q.put('ghe'); i++); const m = q.rm(); assert(m.keep.every(([x, y]) => q.roomOpen(x, y)), 'lối đi luôn trống'); for (const e of m.gates) { q.at = e.to; assert(q.rm().gates.some((b) => b.to === p), 'đi được cả hai chiều'); q.at = p; } } const n = q.d.room.length; assert(n > 100); q.save(); assert.equal(new Game(store, gio).d.room.length, n); const v = new Game(store, gio).visit(q.world); assert.equal(v.d.room.length, n); assert.deepEqual(v.d.mau, [2, 3, 4]);
  { const o = { seed: 777, nha: 4, no: 120000, bag: {}, room: [{ id: 'giuong', x: 5, y: 0, r: 0, p: 0 }, { id: 'ghe', x: 3, y: 3, r: 0, p: 2 }] }, c = new Game({ getItem: () => JSON.stringify(o), setItem() {} }, gio); assert.deepEqual([c.d.nha, c.d.no, c.has('giuong'), c.back, c.d.room.length, c.d.room[0].p], [4, 54800, 1, 1, 1, 2], 'bản lưu cũ: món nằm ở cửa mới về túi, không mất'); }
}
{ // vườn: lát, đào, cầu, đồi, đồ ngoài trời
  const st = mem(JSON.stringify({ seed: 777, plants: [] })), g = new Game(st, () => t); g.d.coins = 1e5; g.d.plants = []; g.taken.clear(); g.marks = []; const all = [], wide = (x, y) => [-2, -1, 0, 1, 2].every((j) => [-2, -1, 0, 1, 2].every((i) => g.ground(x + i, y + j, 7)));
  for (let y = 3; y < 47; y++) for (let x = 3; x < 47; x++) if (wide(x, y)) all.push([x, y]); const [x, y] = all[0], put = (i, j, c) => g.brush(x + i, y + j, c, []);
  assert.equal(put(0, 0, 2), null); assert(!g.isGrass(x, y)); assert.equal(put(0, 0, 2), ''); assert.equal(put(0, 0, 0), null); assert.equal(g.d.coins, 1e5 - 20);
  assert.equal(put(0, 0, 5), null); assert(!g.open(x, y)); assert.equal(g.water(x, y), 'pond'); assert.equal(put(0, 0, 6), null); assert(g.open(x, y)); assert(put(1, 0, 7), 'đồi không được sát nước'); put(0, 0, 0); assert.equal(g.code(x, y), 5); put(0, 0, 0); assert.equal(g.water(x, y), null);
  assert.equal(put(0, 0, 7), null); assert.equal(put(0, 0, 7), null); assert(put(0, 0, 7), 'đỉnh cao cần chân rộng'); assert(Math.abs(g.high(x, y) - 0.84) < 1e-9 && Math.abs(g.high(x + 0.5, y) - 0.42) < 1e-9 && !g.high(x + 1, y)); put(0, 0, 0); put(0, 0, 0); assert.equal(g.hills, 0);
  g.add('tuongda', 200); const door = g.isle && [HOUSES[0].door[0], HOUSES[0].door[1]]; g.add('gieng'); const f = g.putOut('gieng', x, y, [door]); assert(f && !g.open(f.x, f.y)); assert(!g.canPlant('hathong', f.x, f.y)); assert(put(f.x - x, f.y - y, 5), 'không đào dưới đồ');
  let walls = 0; for (let n = 0; n < 199; n++) if (g.putOut('tuongda', door[0], door[1] + 2, [door])) walls++; assert(g.reach([door]), 'rào không bao giờ bít lối'); assert(walls > 30); g.save();
  const h = new Game(st, () => t); assert.deepEqual([h.d.san, h.d.dat], [g.d.san, g.d.dat]); h.load({ ...JSON.parse(st.getItem()), dat: { 5: 99, 60: 'x', 99999: 2, [-4]: 1 }, san: [{ id: 'cam', x: 1, y: 1 }, null, { id: 'gieng', x: 1e9, y: 0 }] }); assert.deepEqual([h.d.san, h.d.dat], [[], {}]);
  const v = new Game(mem(), () => t).visit(JSON.parse(JSON.stringify(g.world))); assert.deepEqual([v.d.san, v.d.dat], [g.d.san, g.d.dat], 'khách thấy đúng vườn của chủ');
}
{ // hàng xóm đến đi, lễ, sinh nhật, hội thi
  const { FEST, festOf } = await import('./js/fest.js'), { MOVERS, PLOTS } = await import('./js/yard.js'); let now = new Date(2027, 6, 1, 10).getTime(); const st = mem(), g = new Game(st, () => now), ids = () => g.homes.map((h) => h.id);
  assert.deepEqual(ids(), ['meo', 'nghe', 'ech']); assert.deepEqual(g.folks.map((v) => v.id), ['co', 'tam', 'meo', 'nghe', 'ech']); const next = () => { now += 864e5; return g.rollDay(); };
  g.d.coins = 1e6; assert(g.buy('lodat')); let f = null; for (let y = 5; y < 45 && !f; y++) for (let x = 5; x < 45 && !f; x++) f = g.putOut('lodat', x, y, []); assert(f && f.v === ''); next(); assert(f.v && !PLOTS.includes(f.v)); assert.deepEqual(g.news, [f.v]); assert.equal(g.folks.length, 6); assert(!g.stowOut(f), 'nhà có người thì không cất được'); assert(g.keep(f.x, f.y + 2));
  g.d.di = 'nghe'; g.stay(true); assert.equal(g.d.folk.nghe.pt, 10); g.d.di = 'nghe'; g.stay(false); const other = MOVERS.find((id) => !g.lives(id)); assert(!g.invite(other)); next(); assert(!g.lives('nghe')); assert.equal(g.d.dan.nghe, other, 'người được mời tới trước'); g.save();
  const h = new Game(st, () => now); assert.deepEqual(h.homes.map((e) => e.id), ids()); assert.deepEqual(new Game(mem(), () => now).visit(JSON.parse(JSON.stringify(g.world))).folks.map((v) => v.id), g.folks.map((v) => v.id), 'khách thấy đúng hàng xóm');
  let asked = 0; for (let i = 0; i < 90; i++) { next(); if (g.d.di) { asked++; assert(g.lives(g.d.di)); } } assert(asked > 3 && asked < 20, 'thỉnh thoảng mới có người muốn đi: ' + asked); assert.equal(new Set(ids()).size, 4);
  h.load({ seed: 777, dan: { meo: 'co', nghe: 'meo', ech: 'meo' }, san: 5, sn: [13, 40], cup: 'x' }); assert.equal(new Set(Object.values(h.d.dan)).size, 3); assert(Object.values(h.d.dan).every((id) => MOVERS.includes(id))); assert(!h.d.sn || h.d.sn[0] <= 12);
  const at = (y, m, d, sn) => festOf(new Date(y, m - 1, d, 9), sn); assert.deepEqual([at(2027, 2, 5), at(2027, 2, 9), at(2027, 2, 11), at(2027, 9, 15), at(2027, 12, 25), at(2027, 1, 1), at(2027, 7, 10), at(2027, 7, 24), at(2027, 7, 12), at(2027, 7, 12, [7, 12])], ['tet', 'tet', null, 'trungthu', 'noel', 'nammoi', 'thica', 'thibo', null, 'sn']);
  now = new Date(2027, 1, 6, 9).getTime(); g.rollDay(); const c = g.d.coins, q = g.feast('co'); assert(q.coins >= 200 && g.d.coins === c + q.coins && ITEMS[q.id]); assert.equal(g.feast('co'), null, 'lì xì một lần thôi'); for (const k in FEST) for (const id of [...(FEST[k].gifts ?? []), FEST[k].deco ?? 'ghe', FEST[k].cup ?? 'ghe']) assert(ITEMS[id], id);
  assert.deepEqual(g.raced('fish', 33), { coins: 2000, best: true, cup: 'cupca' }); assert.deepEqual(g.raced('fish', 40), { coins: 2000, best: true, cup: null }); assert.deepEqual(g.raced('fish', 5), { coins: 0, best: false, cup: null });
}
{ // đảo lạ, lặn biển, lai hoa, giá khoai
  let now = new Date(2027, 5, 14, 9).getTime(); const st = mem(JSON.stringify({ seed: 777, coins: 1200, met: true })), g = new Game(st, () => now); g.rollDay(); const names = new Set(), odd = new Set(), rare = new Set(); let camps = 0;
  assert.equal(g.voyage(), null, 'chưa có vé thì không đi được'); assert.equal(g.fare, 0); assert(g.depart()); assert.equal(g.d.coins, 1200); assert.equal(g.fare, RULE.fare); const a = g.voyage(); assert(a && a.wild && a.guest); assert.equal(g.voyage(), null, 'mỗi vé một chuyến');
  a.add('mangcut'); a.d.coins += 77; a.dive('tomhum'); a.save(); const h = new Game(st, () => now); assert.equal(h.has('mangcut'), 1); assert.equal(h.has('tomhum'), 1); assert.equal(h.d.coins, 1277); assert.equal(h.d.seed, 777); assert.equal(h.wild, 0); assert.equal(h.d.plants.length, g.d.plants.length, 'vườn nhà không đổi'); assert.deepEqual(h.d.san, g.d.san);
  assert(g.depart()); assert.equal(g.d.coins, 777); g.d.coins = 499; assert(!g.depart()); g.d.coins = 9e6; assert(g.depart()); assert(!g.depart(), 'ba chuyến một ngày'); now += 864e5; g.rollDay(); assert.equal(g.fare, 0);
  for (let i = 0; i < 150; i++) { g.d.xa = ['ngay' + i, 1, 1]; const w = g.voyage(), { dock } = w.isle; w.rollDay(); names.add(w.wild); const seen = new Set([key(dock.x, dock.y0)]), q = [[dock.x, dock.y0]]; assert(w.open(...q[0])); for (const [x, y] of q) for (const [p, o] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (w.open(x + p, y + o) && !seen.has(key(x + p, y + o))) { seen.add(key(x + p, y + o)); q.push([x + p, y + o]); }
    const beside = (x, y) => [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([p, o]) => seen.has(key(x + p, y + o))); assert(seen.size > 250, 'đảo lạ quá chật: ' + seen.size); assert(seen.has(key(dock.x, dock.y1 - 1)), 'ra được thuyền'); assert(seen.has(key(...w.tent)), 'tới được lều'); if (w.d.san.length === 2) camps++; assert.equal(w.folks.length, 1); assert(!g.lives(w.camp));
    const T = w.d.plants.filter(isTree); assert(T.length >= 10); for (const p of T) assert(beside(p.x, p.y), 'cây tới được'); assert(!T.some((p) => p.id === g.isle.native)); for (const p of w.d.plants) { if (['mangcut', 'chomchom'].includes(p.id)) odd.add(p.id); if (ITEMS[p.id].mix) rare.add(p.id); } for (const m of w.marks) assert(seen.has(key(m.x, m.y)) || beside(m.x, m.y)); assert([[2, 0], [-2, 0], [2, -1], [0, 2]].some(([p, o]) => w.sea(dock.x + p, dock.y1 + o)), 'xuống nước được'); }
  assert.equal(names.size, 3); assert.equal(odd.size, 2); assert(rare.size >= 4); assert(camps > 140, 'lều dựng được: ' + camps);
  g.d.plants = []; g.taken.clear(); g.marks = []; g.force = 'nang'; let at = null; for (let y = 8; y < 42 && !at; y++) for (let x = 8; x < 42 && !at; x++) { let ok = true; for (let j = -1; j < 3; j++) for (let i = -1; i < 4; i++) ok &&= g.canPlant('hoado', x + i, y + j); if (ok) at = [x, y]; } assert(at);
  const put = (id, i) => { const p = { id, x: at[0] + i, y: at[1], t: 0, s: 0 }; g.d.plants.push(p); g.taken.set(key(p.x, p.y), p); }; put('hoado', 0); put('hoavang', 2); assert.equal(g.breed(() => 0), 0, 'xa nhau thì không lai'); put('hoatrang', 1); assert(g.breed(() => 0) > 0); const kid = g.d.plants.at(-1); assert(['hoahong', 'hoacam'].includes(kid.id) || ITEMS[kid.id].kind === 'flower'); assert(g.stage(kid) < 3, 'mầm mới phải chờ nở');
  g.d.plants.length = 3; for (let i = 0; i < 400; i++) { g.taken.clear(); g.d.plants.length = 3; for (const p of g.d.plants) g.taken.set(key(p.x, p.y), p); assert(g.breed() <= RULE.newborn); for (const p of g.d.plants.slice(3)) rare.add(p.id); } assert(rare.has('hoahong')); g.d.plants.length = 3; const fl = g.d.plants[0], back = g.pull(fl); assert.equal(back, 'hoado'); assert(g.has('hoado')); const run = g.d.stat?.plant ?? 0, re = g.plant('hoado', fl.x, fl.y); assert.equal(g.stage(re), 3); assert.equal(g.d.stat?.plant ?? 0, run, 'dời hoa không tính là trồng');
  for (const id of of('flower')) for (const m of ITEMS[id].mix ?? []) assert(ITEMS[m].kind === 'flower', id); const sea = new Set(); for (const mo of [0, 3, 6, 9]) for (const hh of [2, 10, 19]) { now = new Date(2027, mo, 9, hh).getTime(); for (let i = 0; i < 400; i++) sea.add(g.deep()); } assert.equal(sea.size, of('lan').length, 'con nào cũng có lúc gặp'); assert(g.sea(N / 2, 48) === false);
  const top = []; for (let w = 0; w < 200; w++) { now = new Date(2027, 0, 3 + w * 7, 23).getTime(); const v = Array.from({ length: 14 }, (_, i) => g.market(13 - i)); assert(v.every((p) => p >= 40 && p <= 420)); assert.equal(v[13], g.market()); top.push(Math.max(...v)); } assert(top.filter((p) => p > 250).length > 15 && top.filter((p) => p < 140).length > 30, 'tuần được tuần mất'); now = new Date(2027, 5, 14, 9).getTime(); const m = g.market(); now += 3 * 36e5 + 6e4; assert.equal(g.market(1), m);
  g.load({ seed: 777, xa: 'x', hoang: 9 }); assert(g.wild <= 3); g.load({ seed: 777, xa: [1, -4, 7] }); assert(g.d.xa[1] >= 0);
}
{ // thư từ
  const { THU } = await import('./js/thu.js'); for (const v of FOLK) { const t = THU[v.id]; assert(t.ke.length === 3 && t.dap && (v.shop || t.di), v.id); }
  let now = new Date(2027, 5, 14, 9).getTime(); const st = mem(), g = new Game(st, () => now); assert.equal(g.d.thu.length, 1); assert.equal(g.d.thu[0].k, 'chao'); const c0 = g.d.coins; assert.deepEqual(g.open4(g.d.thu[0]), { id: 'hattrang', n: 2, xu: 0 }); assert.equal(g.has('hattrang'), 2); assert.equal(g.open4(g.d.thu[0]), null, 'quà chỉ nhận một lần'); assert.equal(g.d.coins, c0); assert.equal(g.unread, 0);
  const pt = g.d.folk.co.pt; assert(g.answer(g.d.thu[0], 2)); assert(!g.answer(g.d.thu[0], 1)); assert.equal(g.d.folk.co.pt, pt + 5); now += 864e5; g.rollDay(); assert.equal(g.d.thu.filter((l) => l.k === 'dap').length, 1); now += 864e5; g.rollDay(); assert.equal(g.d.thu.filter((l) => l.k === 'dap').length, 1, 'đáp một lần thôi');
  g.d.ra = 'nghe'; now += 864e5; g.rollDay(); const bye = g.d.thu.find((l) => l.k === 'di'); assert.equal(bye.v, 'nghe'); assert(g.words(bye).length > 20); let n = 0; for (let i = 0; i < 120; i++) { const a = g.d.thuN; now += 864e5; g.rollDay(); n += g.d.thuN - a; for (const l of g.d.thu) assert(typeof g.words(l) === 'string' && g.words(l).length > 20); } assert(n > 40 && n < 110, 'thư vừa phải: ' + n); assert.equal(g.d.thu.length, 20); assert(g.d.coins > c0, 'thư cũ bị bỏ thì quà vẫn về túi'); g.save();
  const h = new Game(st, () => now); assert.deepEqual(h.d.thu, g.d.thu); assert(st.v.length < 60000); h.load({ seed: 777, thuN: 5, thu: [{ v: '__proto__', k: 'ke' }, { v: 'meo', k: 'x' }, { v: 'meo', k: 'ke', i: 99, id: 'aodai', xu: -5 }, null, 7] }); assert.equal(h.d.thu.length, 1); assert.equal(h.d.thu[0].i, 2); assert.equal(h.d.thu[0].id, '');
}
{ // ghi chú giữa dòng mà còn mã đằng sau thì mã đó không chạy: đã dính hai lần ở bản 21
  const { readdirSync, readFileSync } = await import('node:fs'); for (const f of readdirSync('js')) readFileSync('js/' + f, 'utf8').split('\n').forEach((l, n) => assert(!/(?<!:)\/\/ [^'"`]*?(\bconst \w+ =|\blet \w+ =|for \(let|\$\('\w+'\)\.)/.test(l), `js/${f}:${n + 1} có mã nằm sau ghi chú`));
}
{ // cốt truyện: người mới mở dần từng thứ, người cũ giữ nguyên
  const { STORY, stars } = await import('./js/truyen.js'); let now = new Date(2027, 5, 14, 9).getTime(); const st = mem(), g = new Game(st, () => now), ok = (k) => g.steps.find((s) => s.k === k).ok, all = () => { for (const s of g.steps) if (!s.ok && !s.give) { if (s.k in g.d.stat) g.did(s.k); else for (let i = s.at; i < s.n; i++) g.tick(s.k); } };
  for (const k of ['ben', 'che', 'nha', 'vuon', 'dao']) assert(!g.can(k), k); assert.equal(g.turnPage(), null); assert.equal(g.goal.k, 'nghe'); assert(g.opening()); assert.equal(g.opening(), null); assert.equal(g.goal.k, 'di');
  const c0 = g.d.coins; all(); const t1 = g.turnPage(); assert.equal(t1.no, 1); assert.equal(g.d.coins, c0 + 500); assert.equal(g.turnPage(), null); assert(g.can('che') && !g.can('ben')); assert(!g.leap(), 'qua chương 1 rồi thì thôi bỏ qua');
  assert(g.opening().gift); assert.equal(g.has('canhgo'), 4); g.add('canhgo', 4); g.add('dacuoi', 4); assert(!g.gop(), 'thiếu đá'); assert(!g.can('ben')); g.add('dacuoi', 3); assert(g.goal.k === 'rock'); assert(g.gop()); assert.equal(g.has('canhgo'), 2); assert.equal(g.has('dacuoi'), 2); assert(!g.gop()); assert(g.can('ben') && !g.broken && g.open(g.isle.dock.x, g.isle.dock.y1)); all(); assert(ok('xa') && g.turnPage());
  assert(g.can('vuon')); g.opening(); assert(g.has('lodat')); const grass = []; for (let i = 0; i < N * N; i++) if (g.canPlant('hatdo', i % N, (i / N) | 0)) grass.push([i % N, (i / N) | 0]);
  g.d.coins = 1e5; let n = 0; for (const [x, y] of grass) if (n < 40 && g.brush(x, y, 1) === null) n++; assert(ok('lat')); g.add('ghego', 12); g.add('longden', 8); g.add('hoden', 6); for (let i = 0; i < 12; i++) assert(g.putOut('ghego', 25, 20, []));  const lot = g.putOut('lodat', 25, 22, []); assert(lot && ok('lot') && !ok('dan')); now += 864e5; g.rollDay(); assert(ok('dan')); all(); assert(g.turnPage());
  g.opening(); assert(!ok('sao3')); const s0 = stars(g); for (const id of ['longden', 'hoden']) while (g.has(id)) assert(g.putOut(id, 25, 24, [])); for (const [x, y] of grass) if (g.canPlant('hoado', x, y) && g.d.plants.length < 90) { g.add('hoado'); g.plant('hoado', x, y); } for (const v of g.folks) g.d.folk[v.id].lv = 2; const s1 = stars(g); assert(s0.n < s1.n && s1.n >= 3 && s1.pts <= 100, JSON.stringify([s0.pts, s1.pts])); assert(g.starUp().coins > 0); assert.equal(g.starUp(), null); assert(g.turnPage());
  g.opening(); assert(!g.can('dao') && !g.festive); g.add('longden', 6); while (g.has('longden')) g.putOut('longden', 25, 26, []); g.add('thanhlong', 9); g.add('cachep', 3); g.d.bag.xoai = 2; assert(g.gop()); assert.equal(g.has('cachep'), 0); for (const id of ['meo', 'nghe', 'ech', 'tam']) assert(g.invited(id)); assert(!g.invited('meo')); assert(g.festive); g.tick('hoi'); const t5 = g.turnPage(); assert.equal(t5.no, 5); assert(g.has('cupdao') && g.can('dao') && !g.chapter && !g.goal); assert.equal(g.turnPage(), null);
  g.save(); const h = new Game(st, () => now); assert.deepEqual(h.d.tr, g.d.tr); assert(new Game(mem(), () => now).leap());
  const old = new Game(mem(JSON.stringify({ seed: 777, met: true, prize: true, coins: 5 })), () => now); for (const k of ['ben', 'che', 'nha', 'vuon', 'dao']) assert(old.can(k), 'người cũ vẫn mở ' + k); assert.equal(old.d.tr.c, 2); assert(!old.broken); assert(stars(old).n < 3); console.log('sao của đảo mới tinh:', stars(old).pts);
  old.load({ seed: 777, tr: { c: 99, n: { di: -4, x: 9 }, moi: [1, 'meo', 'meo'], sao: 'a' } }); assert.equal(old.d.tr.c, 6); assert.deepEqual(old.d.tr.moi, ['meo']); assert.equal(old.d.tr.sao, 1); assert.equal(old.d.tr.mo, false); for (const s of STORY) for (const e of s.steps) assert(e.text && e.how, e.k);
}

// nếp sống: giờ nào cũng biết làm gì, nói gì; câu trong bong bóng đủ ngắn; nhớ quà và tiếp khách lưu lại được
{
  const { NEP, CHUYEN, CHUNG, RAIN, doing, banter } = await import('./js/nep.js');
  assert.deepEqual(Object.keys(NEP).sort(), FOLK.filter((v) => !v.shop).map((v) => v.id).sort());
  for (const [id, n] of Object.entries(NEP)) { assert.match(n.gio, /^[ztcvdhans.]{24}$/, id); for (const c of n.gio) assert(c === 'z' || c === '.' || n.lam[c], `${id} thiếu câu ${c}`); assert(n.nho.length === 3 && n.nho.every((t) => t.includes('{x}')) && n.lau.includes('{n}') && n.ngam.length === 3 && !n.ngam[2].includes('{x}') && n.day && n.vao && n.ve && n.tinh); }
  for (let h = 7; h < 23; h++) assert(Object.keys(NEP).filter((id) => doing(id, h) !== 'z').length >= 5, `${h} giờ vắng quá`);
  for (const k in CHUYEN) assert(k.split(' ').every((id) => NEP[id]), k); for (const t of [...Object.values(CHUYEN).flat(), ...CHUNG, ...RAIN].flat()) assert(t.length < 44, t);
  assert.deepEqual(banter('lua', 'buoi', 'An', false, () => 0)[0], 'buoi'); assert(!banter('lua', 'tep', '', true, () => 0.99)[1].join().includes('{'));
  const g = new Game(mem(), () => Date.UTC(2027, 0, 5, 3)); g.add('xoai', 2); g.gift('meo', 'xoai'); assert.equal(g.memory('meo').length, 0); assert(g.hosted('meo')); assert.equal(g.hosted('meo'), null);
  const h = new Game(mem(JSON.stringify(g.d)), () => Date.UTC(2027, 0, 9, 3)); assert.deepEqual(h.memory('meo')[0].slice(0, 2), ['xoai', g.taste('meo', 'xoai')]); h.d.folk.meo.chat = '2027-01-05'; assert(h.away('meo') >= 3 && h.away('meo') <= 5); assert(h.hosted('meo'));
}

{
  const { readdirSync, readFileSync } = await import('node:fs'), read = (file) => readFileSync(new URL(file, import.meta.url), 'utf8');
  const { default: en } = await import('./js/en.js'), { lang, t, table } = await import('./js/tieng.js');
  assert.equal(lang, 'vi'); assert.equal(t`Thiếu ${7} ${'a'}`, 'Thiếu 7 a');
  const used = new Set(), take = (key) => { used.add(key); return key; };
  // Check the actual display fields before generated painting names are added.
  const { SLOTS, EMOTES, PHRASES } = await import('./js/data.js'), { TRANH } = await import('./js/tranh.js');
  const { NEP, CHUYEN, CHUNG, RAIN } = await import('./js/nep.js'), { STORY } = await import('./js/truyen.js');
  const { THU, DAP } = await import('./js/thu.js'), { TALK, LEVEL } = await import('./js/talk.js');
  const { FEST } = await import('./js/fest.js'), { GHE } = await import('./js/khach.js');
  for (const rows of [SLOTS, SHOW, PHRASES, THU, DAP, TALK, LEVEL, CHUYEN, CHUNG, RAIN]) table(rows, null, take);
  table(Object.values(ITEMS).filter((v) => !v.gia && v.kind !== 'tranh'), 'name note', take);
  table(TRANH, 'name by note soi', take); table(FOLK, 'hi night ask', take); table(EMOTES, 'name face re', take);
  table(PETS, 'name call cry', take); table(TASKS, 'text', take); table(NEP, 'tinh lam day nho lau vao ngam ve', take);
  table(FEST, 'name hi', take); table(GHE, 'tin hi het', take);
  table(STORY, 'name open close', take); for (const s of STORY) table(s.steps, 'text how', take);

  // Skip balanced expressions, including nested template literals and quoted braces.
  function template(s, start) {
    let i = start, key = '', n = 0;
    function expression() {
      let depth = 1;
      while (depth && i < s.length) {
        const c = s[i++];
        if (c === '{') depth++;
        if (c === '}') depth--;
        if (c === '`') i = template(s, i).end;
        if (c === '"' || c === "'") while (i < s.length && s[i++] !== c) if (s[i - 1] === '\\') i++;
      }
    }
    while (i < s.length) {
      const c = s[i++];
      if (c === '`') return { key, end: i };
      if (c === '$' && s[i] === '{') { i++; expression(); key += '{' + n++ + '}'; }
      else if (c === '\\') { const e = s[i++]; key += e === 'n' ? '\n' : e; }
      else key += c;
    }
    assert.fail('Unclosed template ' + s.slice(start, start + 70));
  }
  for (const file of readdirSync(new URL('./js/', import.meta.url)).filter((f) => f.endsWith('.js') && f !== 'en.js')) {
    const s = read('js/' + file);
    for (const m of s.matchAll(/(?<![\p{L}\w$])t`/gu)) take(template(s, m.index + 2).key);
    assert(!/\b(?:id|k|kind|slot|at): t`|[!=]==? t`|\bnhom\([^)]*\bt`/.test(s), file);
  }
  const html = read('index.html').split('<noscript>')[0].replace(/<script>[\s\S]*?<\/script>|<h1>.*?<\/h1>/g, '');
  for (const m of html.matchAll(/(?:>|aria-label="|alt="|placeholder="|content=")([^<>"]+)(?=<|"|$)/g)) {
    const v = m[1].trim();
    if (/[À-ỹ]/.test(v) || v === 'Xong') take(v);
  }
  const slots = (s) => (s.match(/\{(?:\d+|[nxp])\}/g) ?? []).sort();
  assert.deepEqual([...used].filter((k) => !Object.hasOwn(en, k) || !en[k].trim()), [], 'Missing English');
  assert.deepEqual(Object.keys(en).filter((k) => !used.has(k)), [], 'Unused English');
  for (const [key, line] of Object.entries(en)) {
    assert.deepEqual(slots(line), slots(key), key);
    for (const m of line.matchAll(/\[(?:(\d+):)?[^/\]]+\/[^\]]+\]/g)) assert(key.includes('{' + (m[1] ?? 0) + '}') || key.includes('{n}'), key);
    assert(!/[À-ÖØ-öø-ỹ]/.test(line), line);
  }
  globalThis.window = { localStorage: { getItem: (key) => key === 'daoGioNom.lang' ? 'en' : null } };
  try {
    const { t, lang, count, forms, table, shortDate } = await import('./js/tieng.js?english');
    assert.equal(lang, 'en'); assert.equal(t`Thiếu ${7} ${'a'}`, 'Thiếu 7 a');
    assert.equal(t`Chào ${'{0}'}!`, 'Hi, {0}!');
    assert.equal(t`+${1} xu`, '+1 coin'); assert.equal(t`+${1200} xu`, '+1,200 coins');
    assert.equal(shortDate(), ''); assert.equal(shortDate(2, 14), 'Feb 14'); assert.equal(forms.article('cam', 'orange'), 'an orange');
    assert.equal(forms.quantity('canhgo', 'Branch', 8), '8 branches');
    const tasks = structuredClone(TASKS); table(tasks, 'text');
    assert.equal(count(tasks.shell.text, 1), 'Pick up 1 shell on the beach'); assert.equal(count(tasks.shell.text, 2), 'Pick up 2 shells on the beach');
    for (const row of Object.values(tasks)) for (const n of row.n) assert(!/[{\[]/.test(count(row.text, n)));
    const cast = structuredClone(FOLK); table(cast, 'hi night ask');
    for (const [i, v] of cast.entries()) {
      const { hi, night, ask, ...fixed } = v, { hi: a, night: b, ask: c, ...original } = FOLK[i];
      assert.deepEqual(fixed, original); assert.equal(hi[0], en[a[0]]); assert.equal(night[0], en[b[0]]); assert.equal(ask, en[c]);
    }
  } finally { delete globalThis.window; }
  console.log('English · ' + used.size + ' keys');
}
