import { ITEMS, FOLK, SLOTS, EMOTES, PHRASES, PETS, TASKS, SHOW, of } from './data.js';
import { BRUSH } from './yard.js';
import { FEST, RACE, racePts } from './fest.js';
import { HOUSES, WILD, findPath, key, N, MID } from './island.js';
import { Game, ROOM, NHA, TIEM, KEY, isTree, size, RULE, nick, neat } from './game.js';
import { TALK, LEVEL } from './talk.js';
import { NEP, doing, banter } from './nep.js';
import { GHE, visitor } from './khach.js';
import { svg } from './tranh.js';
import { DAP } from './thu.js';
import { STORY, stars } from './truyen.js';
import { SKIN, HAIR, EYES, HAIRS } from './wear.js';
import { View, turnTo, HALL, GUIDE, NEXT } from './view.js';
import { sound, unlock, hush, play, waves, music, rain, volume } from './audio.js';
import { season } from './season.js';
import { host, visit as sail, newCode, CODE } from './net.js';
import { Pace } from './pace.js';
import { Cloud } from './cloud.js';
import { CLOUD } from './config.js';

const $ = (id) => document.getElementById(id), canvas = $('c'), wait = (ms) => new Promise((r) => setTimeout(r, ms));
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), pickOne = (a) => a[Math.floor(Math.random() * a.length)];
let store; try { store = localStorage; } catch { store = { getItem() { throw new Error('chặn'); }, setItem() { throw new Error('chặn'); } }; }
const cloud = new Cloud(CLOUD, store, KEY), mine = new Game(store), byHash = location.hash.slice(1).toUpperCase(); let net = null, full = true;
const g = byHash === 'SANG' || CODE.test(byHash) ? await travel(CODE.test(byHash) ? byHash : '') : byHash === 'DAO' ? mine.voyage() ?? mine : mine, wild = WILD[g.wild], guest = g !== mine && !wild; let view; // wild: đang ở một hòn đảo hoang
if (byHash === 'DAO') history.replaceState(null, '', location.pathname + location.search); // tải lại trang là về nhà
try { view = new View(canvas, g); } catch (e) { window.broken('Trình duyệt này chưa bật được đồ họa WebGL. Hãy cập nhật trình duyệt hoặc mở bằng Chrome, Safari mới.'); throw e; }
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const home = HOUSES[0], START = wild ? [g.isle.dock.x, g.isle.dock.y0] : [home.door[0] + 3, home.door[1] + 1.4];

// ----- trạng thái
let show = null; // đêm hội đang diễn ra: chỗ đứng hát và ai nhảy theo
let hall = null, kite = null, box = null, kiteT = 40, bugT = 0; const bugs = []; // hall: đang ở phòng nào của thuyền bảo tàng
let mode = 'title', place = 'out', panel = null, fish = null, edit = null, busy = false, target = null, clockShift = 0;
const pl = { x: START[0], z: START[1], yaw: 0, speed: 0, step: 0, path: [], then: null };
const doorOf = (id) => (wild ? { door: g.tent } : HOUSES.find((h) => h.id === (id === 'co' ? 'shop' : id === 'tam' ? id : '')) ?? g.homes.find((h) => h.id === id)).door;
const folk = g.folks.map(born); function born(v) { const b = { door: doorOf(v.id) }; return { ...v, x: b.door[0], z: b.door[1] + (v.shop ? 0 : 0.4), at: b.door, yaw: 0, speed: 0, step: 0, path: [], rest: 1 + Math.random() * 3, hop: 0, talk: false, emo: '', emoT: 0, di: NEP[v.id]?.di ?? 1.25, noi: '', noiT: 0, act: '', job: '.', nook: null, home: false }; }
function census() { // có người dọn đến, dọn đi hay dời nhà
  const old = new Map(folk.map((v) => [v.id, v])), list = g.folks.map((v) => { const o = old.get(v.id); old.delete(v.id); if (o) o.at = doorOf(v.id); return o ?? born(v); }); for (const v of old.values()) unbub(v); folk.splice(0, folk.length, ...list); for (const v of folk) { v.mate = v.visit = null; v.path = []; v.nook = null; v.act = ''; v.job = '.'; v.home = false; if (!g.open(Math.round(v.x), Math.round(v.z))) [v.x, v.z] = v.at; }
}
if (g.d.pos && free(...g.d.pos)) [pl.x, pl.z] = g.d.pos;
const now = () => new Date(Date.now() + clockShift);
const hourNow = () => { if (show) return 20.5; const d = now(); return d.getHours() + d.getMinutes() / 60; };
g.now = () => Date.now() + clockShift;

// ----- chơi chung. Chủ đảo giữ hòn đảo và chuyển lời giữa các khách; mọi thứ nhận từ máy khác đều phải kiểm lại
const petOf = (m) => (typeof m.pet === 'string' && Object.hasOwn(PETS, m.pet) ? m.pet : '');
const crew = new Map(), num = (v, a, b) => (Number.isFinite(v) ? clamp(v, a, b) : 0), dec = (v) => Math.round(v * 100) / 100;
function person(id, m) { return { id, name: nick(m.name) || 'Bạn', look: neat(m.look), pet: petOf(m), x: START[0], z: START[1], yaw: 0, speed: 0, in: 0, fishing: false, at: [START[0], START[1], 0], emo: '', emoT: 0, emote: null }; }
async function travel(code) { // màn sang đảo bạn: chờ nối xong mới dựng cảnh, vì đảo là của bạn
  const f = $('go'), note = $('goNote'); $('start').hidden = $('toFriend').hidden = $('acc').hidden = true; f.hidden = false; $('goName').value = mine.d.name; $('goCode').value = code; $('goHome').onclick = goHome; document.body.classList.add('empty');
  for (;;) {
    await new Promise((r) => { f.onsubmit = (e) => { e.preventDefault(); r(); }; }); const to = $('goCode').value.trim().toUpperCase(); mine.d.name = nick($('goName').value); mine.save();
    if (!CODE.test(to)) { note.textContent = 'Mã đảo gồm 5 chữ và số, ví dụ K7M2P.'; continue; }
    sound.on = mine.d.sound; unlock(); wide(); $('goBtn').disabled = true; note.textContent = 'Đang chèo thuyền sang…';
    try { net = await sail(to, { name: mine.d.name || 'Khách', look: mine.d.look, pet: mine.d.buddy }, { msg: (_, m) => hear(m, null), end: () => away('Đảo của bạn đã đóng hoặc mất mạng. Mình đưa bạn về nhà nhé.') }); } catch (e) { note.textContent = e.message; $('goBtn').disabled = false; continue; }
    f.hidden = true; document.body.classList.remove('empty'); return mine.visit(net.world.world);
  }
}
function goHome() { net?.close(); net = null; location.replace(location.pathname + location.search); }
let leaving = false; function away(text) { if (leaving) return; leaving = true; toast(text); setTimeout(goHome, 2600); }
async function openGate() {
  if (net) return; const code = newCode();
  net = await host(code, {
    join(l, m) { const c = person(l.id, m); l.send({ t: 'world', id: l.id, name: g.d.name || 'Chủ đảo', look: g.d.look, pet: g.d.buddy, world: g.world, crew: [...crew.values()].map((o) => ({ id: o.id, name: o.name, look: o.look, pet: o.pet })) }); crew.set(l.id, c); net.send({ t: 'who', id: l.id, name: c.name, look: c.look, pet: c.pet }, l); hello(c); },
    msg: (l, m) => hear(m, l), gone(l) { net.send({ t: 'out', id: l.id }); bye(l.id); } });
}
function shutGate() { net?.close(); net = null; for (const id of [...crew.keys()]) bye(id, true); }
function hello(c) { play('win'); toast(`${c.name} vừa tới đảo!`); if (panel === 'friend') drawPanel(); }
function bye(id, quiet) { const c = crew.get(id); if (!c) return; c.tag?.remove(); c.b?.remove(); crew.delete(id); view.leave(id); if (!quiet) toast(`${c.name} về nhà rồi.`); if (panel === 'friend') drawPanel(); }
function hear(m, l) { // l: khách gửi tới (khi mình là chủ); khách thì chỉ nghe chủ đảo
  const boss = !l, c = crew.get(boss ? m.id : l.id), pass = (o) => { if (!boss) net.send({ ...o, id: l.id }, l); }, spot = (c, a) => { if (!Array.isArray(a)) return; c.at = [num(a[0], -5, 55), num(a[1], -5, 55), num(a[2], -7, 7)]; const inside = num(a[3], 0, 3) | 0; if (c.in !== inside || Math.hypot(c.at[0] - c.x, c.at[1] - c.z) > 5) [c.x, c.z, c.yaw] = c.at; c.in = inside; c.fishing = !!a[4]; };
  if (m.t === 'p' && !boss) spot(c, m.a);
  else if (m.t === 'ps' && boss && Array.isArray(m.a)) { for (const a of m.a) if (Array.isArray(a) && crew.has(a[0])) spot(crew.get(a[0]), a.slice(1)); if (Array.isArray(m.f)) folk.forEach((v, i) => { const a = m.f[i]; if (Array.isArray(a)) { v.to = [num(a[0], 0, 50), num(a[1], 0, 50), num(a[2], -7, 7)]; v.home = a[3] === 'z'; v.act = typeof a[3] === 'string' && a[3].length === 1 ? a[3] : ''; } }); }
  else if (m.t === 'who' && boss && Number.isInteger(m.id) && crew.size < 8 && m.id !== net.world.id) { const n = person(m.id, m); if (c) { c.look = n.look; c.name = n.name; c.pet = n.pet; } else { crew.set(m.id, n); hello(n); } }
  else if (m.t === 'out' && boss) bye(m.id);
  else if (!c && !(m.t === 'op' && boss)) return;
  else if (m.t === 'look') { c.look = neat(m.look); c.pet = petOf(m); if (!boss) net.send({ t: 'who', id: l.id, name: c.name, look: c.look, pet: c.pet }, l); }
  else if (m.t === 'e') { const e = Object.hasOwn(EMOTES, m.e) ? m.e : null; feel(c, e); pass({ t: 'e', e }); }
  else if (m.t === 's' && PHRASES[m.n]) { emote(c, PHRASES[m.n], 3.4); play('talk', [1.2, 70 + m.n]); pass({ t: 's', n: m.n }); }
  else if (m.t === 'op' && m.o && typeof m.o === 'object') {
    const o = m.o; if (boss && o.k === 'room') { g.d.nha = num(o.nha, 0, 4) | 0; g.furnish(o.room); if (place === 'in') view.refreshRoom(); return; } if (boss && o.k === 'land') { g.settle(o.dan); g.landscape(o.dat, o.san); return reroute(); } if (boss && o.k === 'macs') { g.dressUp(o.macs); for (const v of folk) view.suit(v.id); return; }
    const p = g.taken.get(key(o.x, o.y)); if (!g.apply(o, boss)) return; if (o.k === 'shake') { view.shake(p); if (Math.hypot(p.x - pl.x, p.y - pl.z) < 9) play('shake'); view.burst(p.x, 1.4, p.y + 0.4, 7, { up: 0.6, size: 0.09, life: 0.6 }); } if (!boss) net.send({ t: 'op', o }, l);
  }
}
const share = (o) => net?.send({ t: 'op', o }), seen = {};
function sync(k, v, send) { const j = JSON.stringify(v); if (seen[k] === undefined || seen[k] !== j) { if (seen[k] !== undefined) send(v); seen[k] = j; } } // chỉ gửi khi có thay đổi
setInterval(() => { // tám lần mỗi giây; máy bên kia tự nối các điểm lại cho mượt
  if (!net || mode !== 'play') return; const me = hall ? [0, 55, 0, 1, 0] : [dec(pl.x), dec(pl.z), dec(pl.yaw), here(), +!!fish];
  if (guest) net.send({ t: 'p', a: me }); else if (crew.size) net.send({ t: 'ps', a: [[0, ...me], ...[...crew.values()].map((c) => [c.id, ...c.at.map(dec), +c.in, +c.fishing])], f: folk.map((v) => [dec(v.x), dec(v.z), dec(v.yaw), v.home ? 'z' : v.act]) });
  sync('look', [g.d.look, g.d.buddy], ([look, pet]) => net.send(guest ? { t: 'look', look, pet } : { t: 'who', id: 0, name: g.d.name || 'Chủ đảo', look, pet })); if (!guest) { if (!edit) sync('room', [g.d.room, g.d.nha], ([room, nha]) => share({ k: 'room', room, nha })); if (!yard?.drag) sync('land', g.rev, () => share({ k: 'land', dat: g.d.dat, san: g.d.san, dan: g.d.dan })); sync('macs', g.world.macs, (macs) => share({ k: 'macs', macs })); }
}, 125);
function deck(x, z) { const k = g.isle.tile[key(Math.round(x), Math.round(z))]; return k === 3 ? 0.03 : k || !g.sea(Math.round(x), Math.round(z)) ? 0 : -0.52; } // cầu tàu thì nhô lên, dưới biển thì ngập nửa người
function follow(c, dt) { // đi mượt tới vị trí mới nhất nhận được
  const [x, z, yaw] = c.at, dx = x - c.x, dz = z - c.z, d = Math.hypot(dx, dz), s = d < 0.02 ? 0 : Math.min(d / 0.16, 6), k = d ? Math.min(1, s * dt / d) : 0; c.x += dx * k; c.z += dz * k; c.speed += (s - c.speed) * (1 - Math.exp(-dt / 0.08)); c.yaw = turnTo(c.yaw, yaw, 1 - Math.exp(-dt / 0.08));
  c.y = c.in ? 0 : deck(c.x, c.z); if (!c.in) c.y += g.high(c.x, c.z); c.emoT = Math.max(0, c.emoT - dt);
}

// ----- biểu cảm
function feel(p, id) { const e = EMOTES[id]; p.emote = e ? { id, t: e.t || Infinity } : null; if (e) emote(p, e.face, e.face ? e.t || 3 : 0); }
function express(id) {
  if (busy || fish || !EMOTES[id]) return; stop(); pl.toYaw = 0; feel(pl, id); play({ votay: 'clap', buon: 'miss', gian: 'shake' }[id] ?? 'pick'); net?.send({ t: 'e', e: id }); if (place !== 'out') return;
  folk.filter((v) => !v.talk && !v.home && Math.hypot(v.x - pl.x, v.z - pl.z) < 4.5).slice(0, 3).forEach((v, i) => setTimeout(() => { if (v.talk) return; v.path = []; v.rest = 2.5; v.toYaw = Math.atan2(pl.x - v.x, pl.z - v.z); if (!['ngu', 'buon'].includes(id)) v.hop = 1; emote(v, EMOTES[id].re, 1.8); }, 500 + i * 260)); // hàng xóm đứng gần đáp lại
}
function speak(n) { emote(pl, PHRASES[n], 3.4); play('talk', [1.2, 70 + n]); net?.send({ t: 's', n }); }

// ----- đi lại
const here = () => (hall ? 9 : place === 'in' ? 1 + g.at : 0); // 0: ngoài trời, 1 trở lên: phòng trong nhà, 9: bảo tàng
const inOpen = (a, b) => (hall ? a >= 0 && b >= 0 && a < ROOM.w && b < ROOM.d && ![...HALL, GUIDE, NEXT].some(([x, y]) => x === a && y === b) : g.roomOpen(a, b));
function outOpen(a, b) { return g.open(a, b) || (!!pl.swim && g.sea(a, b)); } // đang bơi thì mặt biển cũng đi được
function free(x, z) { const o = place === 'in' ? inOpen : outOpen; for (const i of [-0.24, 0.24]) for (const j of [-0.24, 0.24]) if (!o(Math.round(x + i), Math.round(z + j))) return false; return true; }
function clear(ax, az, bx, bz) { const n = Math.ceil(Math.hypot(bx - ax, bz - az) / 0.2); for (let i = 1; i <= n; i++) if (!free(ax + (bx - ax) * i / n, az + (bz - az) * i / n)) return false; return true; }
function goTo(x, z, reach, then) { // chỉ dùng để bước tới chỗ trồng cây; chạm màn hình không làm nhân vật tự đi
  const open = place === 'in' ? inOpen : outOpen, sx = Math.round(pl.x), sz = Math.round(pl.z);
  if (Math.hypot(pl.x - x, pl.z - z) <= reach) { pl.path = []; pl.then = then; pl.face = [x, z]; arrive(); return true; }
  const path = findPath((a, b) => (a === sx && b === sz) || open(a, b), sx, sz, (a, b) => Math.hypot(a - x, b - z) <= Math.max(reach - 0.1, 0.72));
  if (!path) return false;
  pl.path = path; pl.then = then; pl.face = [x, z]; if (!path.length) arrive(); return true;
}
function arrive() { if (pl.face) pl.toYaw = Math.atan2(pl.face[0] - pl.x, pl.face[1] - pl.z); const t = pl.then; pl.then = null; pl.face = null; t?.(); }
const stop = () => { pl.path = []; pl.then = null; pl.speed = 0; };

function nudge(dt) { // đang lấn vào cây vừa trồng hay góc nhà thì nhích ra chỗ trống gần nhất, không thì hướng nào cũng bị chặn
  for (let r = 0.04; r < 3; r += 0.04) for (let a = 0; a < 16; a++) { const dx = r * Math.sin(a * Math.PI / 8), dz = r * Math.cos(a * Math.PI / 8); if (!free(pl.x + dx, pl.z + dz)) continue; const k = Math.min(1, 4 * dt / r); pl.x += dx * k; pl.z += dz * k; return; }
}
function walk(dt) {
  let vx = 0, vz = 0; const locked = mode !== 'play' || busy || (panel && panel !== 'yard') || (fish && fish.state !== 'wait' && fish.state !== 'cast') || edit;
  if (!locked) {
    let jx = stick.x, jz = stick.y; if (keys.size) { jx = +keys.has('right') - +keys.has('left'); jz = +keys.has('down') - +keys.has('up'); const l = Math.hypot(jx, jz) || 1; jx /= l; jz /= l; }
    const m = Math.hypot(jx, jz);
    if (m > 0.18) { if (fish) endFish(); pl.path = []; pl.then = null; const s = (pl.swim ? 2.9 : 4.3) * Math.min(1, m) / m; vx = jx * s; vz = jz * s; }
    else if (pl.path.length) {
      while (pl.path.length > 1 && clear(pl.x, pl.z, ...pl.path[1])) pl.path.shift();
      const [tx, tz] = pl.path[0], d = Math.hypot(tx - pl.x, tz - pl.z), s = pl.swim ? 2.8 : 4.0;
      if (d < s * dt + 0.02) { pl.x = tx; pl.z = tz; pl.path.shift(); if (!pl.path.length) arrive(); } else { vx = (tx - pl.x) / d * s; vz = (tz - pl.z) / d * s; }
    }
  }
  if (pl.slide) { const q = pl.slide, dx = q.x - pl.x, dz = q.z - pl.z, d = Math.hypot(dx, dz), s = Math.min(3.6, d / dt); if ((q.t -= dt) < 0 || d < 0.03) { pl.slide = null; pl.toYaw = q.yaw; } else { vx = dx / d * s; vz = dz / d * s; } }
  pl.emoT = Math.max(0, (pl.emoT ?? 0) - dt); if (pl.emote && (Math.hypot(vx, vz) > 0.1 || (busy && !show) || fish || (pl.emote.t -= dt) < 0)) { if (pl.emote.t > 1e9) pl.emoT = 0; pl.emote = null; net?.send({ t: 'e', e: null }); }
  const auto = pl.path.length > 0, ox = pl.x, oz = pl.z;
  if (auto) { pl.x += vx * dt; pl.z += vz * dt; } else if (!free(pl.x, pl.z)) nudge(dt); else { if (free(pl.x + vx * dt, pl.z)) pl.x += vx * dt; if (free(pl.x, pl.z + vz * dt)) pl.z += vz * dt; }
  if (g.d.tr.c === 1 && !g.d.tr.n.di && !guest && (pl.far = (pl.far ?? 0) + Math.hypot(pl.x - ox, pl.z - oz)) > 4) { g.tick('di'); prize(); }
  const real = Math.hypot(pl.x - ox, pl.z - oz) / Math.max(dt, 1e-4), want = Math.hypot(vx, vz); pl.speed += ((want > 0.1 ? Math.max(real, 0.6) : 0) - pl.speed) * (1 - Math.exp(-dt / 0.05));
  if (want > 0.1) pl.toYaw = Math.atan2(vx, vz); if (pl.toYaw !== undefined) pl.yaw = turnTo(pl.yaw, pl.toYaw, 1 - Math.exp(-dt / 0.06));
  const beat = Math.floor((pl.step ?? 0) * 2 / Math.PI); if (beat !== pl.beat) { pl.beat = beat; if (pl.speed > 1 && !pl.swim) play('step', place === 'out' && g.isle.tile[key(Math.round(pl.x), Math.round(pl.z))] === 1); }
  const y = place === 'out' ? deck(pl.x, pl.z) + g.high(pl.x, pl.z) : 0; if (pl.swim) { if (pl.sink) pl.sink = Math.max(0, pl.sink - dt); pl.y += (y + 0.03 * Math.sin(performance.now() / 420) - 1.5 * Math.sin(Math.PI * (pl.sink ?? 0)) - pl.y) * (1 - Math.exp(-dt / 0.09)); if (y > -0.1) ashore(); } else pl.y = y;
}

function roam(dt) { // dân đảo đi dạo quanh nhà, thấy người chơi thì đứng lại nhìn
  if (show) return sway(dt);
  const near = [...(place === 'out' ? [pl] : []), ...[...crew.values()].filter((c) => !c.in)], hour = hourNow(); routed = false;
  for (const v of folk) {
    v.hop = Math.max(0, v.hop - dt * 2.4); let who = null, d = 99, go = false; for (const p of near) { const q = Math.hypot(p.x - v.x, p.z - v.z); if (q < d) { d = q; who = p; } }
    v.emoT = Math.max(0, v.emoT - dt); v.noiT = Math.max(0, v.noiT - dt); if (guest) { const [x, z, yaw] = v.to ?? [v.x, v.z, v.yaw], q = Math.hypot(x - v.x, z - v.z), k = q ? Math.min(1, Math.min(q / 0.16, 3) * dt / q) : 0; v.x += (x - v.x) * k; v.z += (z - v.z) * k; v.speed = q > 0.05 ? 1.25 : 0; if (v.speed) v.step += dt; const m = v.talk ? Math.atan2(pl.x - v.x, pl.z - v.z) * (busy ? 0.55 : 1) : yaw; v.yaw = turnTo(v.yaw, m, 1 - Math.exp(-dt / 0.12)); continue; } if (v.mate && (v.talk || v.mate.talk || (v.chatT -= dt) < 0)) { v.mate.rest = v.rest = 3 + Math.random() * 6; v.mate.mate = null; v.mate = null; }
    if (!v.mate && !v.talk) turnUp(v, hour); if (v.home) { v.speed = 0; continue; } if (d < 4.5 && v.hailed !== g.d.day) hail(v);
    if (v.talk || (d < 1.7 && !v.act)) { if (v.talk || !who) who = pl; v.toYaw = Math.atan2(who.x - v.x, who.z - v.z) * (busy ? 0.55 : 1); if (d < 1.7 && !v.near) v.hop = 1; } else if (v.mate) { v.toYaw = Math.atan2(v.mate.x - v.x, v.mate.z - v.z); if (v.lead) { const i = Math.floor((v.said += dt) / 2.5); if (i !== v.line && i < v.lines.length) { v.line = i; line(i % 2 ? v.mate : v, v.lines[i], 2.35); } }
    } else if (v.path.length) {
      const [tx, tz] = v.path[0], q = Math.hypot(tx - v.x, tz - v.z), s = v.di * (v.path.length > 12 ? 1.5 : 1); go = true; v.toYaw = Math.atan2(tx - v.x, tz - v.z);
      if (q < s * dt + 0.02) { v.x = tx; v.z = tz; v.path.shift(); if (!v.path.length) { v.rest = 2 + Math.random() * 6; const m = v.visit; v.visit = null; if (m && !m.talk && !m.mate && Math.hypot(m.x - v.x, m.z - v.z) < 2.6) { m.path = []; const [first, lines] = banter(v.id, m.id, g.d.name, view.toWet), t = lines.length * 2.5 + 0.4; for (const [a, b] of [[v, m], [m, v]]) Object.assign(a, { mate: b, chatT: t, lead: a.id === first, lines, line: -1, said: 0 }); } } } else { v.x += (tx - v.x) / q * s * dt; v.z += (tz - v.z) / q * s * dt; }
    } else if ((v.rest -= dt) < 0) {
      v.rest = 2; if (v.nook) atWork(v); else if (v.shop) v.toYaw = (Math.random() - 0.5) * 1.6; else if (Math.random() < 0.3 && visit(v)) { /* đi thăm hàng xóm */ } else { const x = Math.round(v.at[0] + (Math.random() - 0.5) * 9), y = Math.round(v.at[1] + (Math.random() - 0.5) * 9), sx = Math.round(v.x), sy = Math.round(v.z); if (g.open(x, y) && g.isle.tile[key(x, y)] === 2) v.path = findPath((a, b) => (a === sx && b === sy) || g.open(a, b), sx, sy, (a, b) => a === x && b === y, 260) ?? []; }
    }
    v.near = d < 1.9; v.speed = go ? v.di : 0; if (go) { v.act = ''; v.step += dt * v.di / 1.25; } v.yaw = turnTo(v.yaw, v.toYaw ?? 0, 1 - Math.exp(-dt / 0.12));
  }
}

// ----- thú nuôi: bé được chọn thì lẽo đẽo theo sau, mấy bé khác chơi quanh nhà
const pets = new Map();
function petAt(k, id, x, z) { let p = pets.get(k); if (!p || p.id !== id) { p?.b?.remove(); p = { key: k, id, x, z, yaw: 0, speed: 0, step: 0, hop: 0, y: 0, rest: 1, path: [], trail: [], emo: '', emoT: 0, sleep: false }; pets.set(k, p); } return p; }
function tail(p, who, dt) { // đi đúng vết chân chủ nên không bao giờ xuyên cây hay lội nước
  const T = p.trail, e = T[T.length - 1] ?? [p.x, p.z], far = Math.hypot(who.x - p.x, who.z - p.z); if (far > 5) { p.x = who.x - Math.sin(who.yaw) * 0.2; p.z = who.z - 0.2; T.length = 0; p.speed = 0; return; }
  if (Math.hypot(who.x - e[0], who.z - e[1]) > 0.2) T.push([who.x, who.z]); const v = far > 1.05 ? Math.min(5.2, 1.6 + T.length * 0.42) : 0; let left = v * dt;
  while (left > 0 && T.length) { const dx = T[0][0] - p.x, dz = T[0][1] - p.z, d = Math.hypot(dx, dz); if (d > 0.02) p.toYaw = Math.atan2(dx, dz); if (d <= left) { [p.x, p.z] = T.shift(); left -= d; } else { p.x += dx / d * left; p.z += dz / d * left; left = 0; } }
  p.speed += (v - p.speed) * (1 - Math.exp(-dt / 0.08)); if (!v) p.toYaw = Math.atan2(who.x - p.x, who.z - p.z);
}
function petStep(dt) {
  const live = new Set(), night = hourNow() >= 21 || hourNow() < 6; 
  for (const q of g.d.pets) { const mate = q.id === g.d.buddy; if (!mate && (place === 'in' || guest || wild)) continue; live.add(q.id); const p = petAt(q.id, q.id, mate ? pl.x : home.door[0] + 1 + Math.random(), mate ? pl.z : home.door[1] + 1 + Math.random()); p.pet = q; p.sleep = !mate && night && !p.path.length; p.in = here();
    if (mate) { if (p.wasIn !== p.in) { p.wasIn = p.in; const s = [0.75, -0.75].find((s) => free(pl.x + s, pl.z)) ?? 0; p.x = pl.x + s; p.z = pl.z + (s ? 0 : 0.5); p.trail = []; } p.path = []; tail(p, pl, dt); }
    else if (p.path.length) { const [tx, tz] = p.path[0], dx = tx - p.x, dz = tz - p.z, d = Math.hypot(dx, dz), s = 1.3; p.toYaw = Math.atan2(dx, dz); p.speed = s; if (d < s * dt + 0.02) { p.x = tx; p.z = tz; p.path.shift(); } else { p.x += dx / d * s * dt; p.z += dz / d * s * dt; } }
    else { p.speed = 0; p.trail = []; const sx = Math.round(p.x), sy = Math.round(p.z), lost = Math.hypot(sx - home.door[0], sy - home.door[1]) > 9; if (lost && Math.hypot(p.x - pl.x, p.z - pl.z) > 12) { p.x = home.door[0] + 1; p.z = home.door[1] + 1; } else if ((!night || lost) && (p.rest -= dt) < 0) { p.rest = 2 + Math.random() * 6; const x = Math.round(home.door[0] + (Math.random() - 0.5) * 7), y = Math.round(home.door[1] + 1 + Math.random() * 3); if (g.open(x, y)) p.path = findPath((a, b) => (a === sx && b === sy) || g.open(a, b), sx, sy, (a, b) => a === x && b === y, 400) ?? []; } } }
  for (const c of crew.values()) if (c.pet) { const k = 'c' + c.id; live.add(k); const p = petAt(k, c.pet, c.x, c.z); p.in = c.in; tail(p, c, dt); }
  for (const [k, p] of pets) { if (!live.has(k)) { p.b?.remove(); pets.delete(k); continue; } p.hop = Math.max(0, p.hop - dt * 2); p.emoT = Math.max(0, p.emoT - dt); if (p.speed > 0.1) p.step += dt; p.yaw = turnTo(p.yaw, p.toYaw ?? 0, 1 - Math.exp(-dt / 0.1)); p.y = p.in ? 0 : Math.max(-0.16, deck(p.x, p.z)); }
}
const petsHere = () => [...pets.values()].filter((p) => p.in === here());
function joy(id) { const p = pets.get(id), P = PETS[id]; play('talk', [{ rua: 0.7, heo: 0.9, cho: 1.1 }[id] ?? 1.9, 97 + id.length * 7]); if (!p) return; p.hop = 1; emote(p, P.cry === '…' ? '♥\uFE0E' : P.cry, 2); if (!p.in) view.burst(p.x, 0.7, p.z, 8, { up: 1.1, size: 0.06 }); }
async function petPlay(q) {
  joy(q.id); g.hug(q); pl.reach = 0.3; if (gather(q)) return prize(); if (!g.hungry(q)) return;
  if (await say(null, [`${q.name} dụi đầu vào tay bạn, bụng kêu rột rột.`], ['Cho ăn', 'Lát nữa nhé']) === 0) { petSel = q.id; openPanel('pet'); }
}
function gather(q) { const r = g.collect(q); if (r) { play('pick'); toast(`${q.name} tặng bạn ${r.n > 1 ? r.n + ' ' : ''}${low(r.id)}`, r.id); } return r; }

let routed = false; // mỗi khung chỉ tìm đường cho một người, khỏi khựng
function line(v, t, s = 2.6) { v.noi = t; v.noiT = s; }
function jobOf(v, hour) { if (wild || guest || v.shop || g.party(v.id)) return '.'; let k = doing(v.id, hour); if (k === 'z' && v.up > performance.now()) k = '.'; return view.toWet && 'tnd'.includes(k) ? '.' : k; }
function veiled(x, z) { for (let j = 1; j < 5; j++) for (let i = -1; i < 2; i++) if (g.isle.tile[key(x + i, z + j)] && !g.open(x + i, z + j)) return true; return false; } // có cây hay mái nhà che trước mặt thì đứng đó chẳng ai thấy
function nook(v, k) { // chỗ làm việc k: [x, z, hướng nhìn]
  const T = g.isle.tile, [hx, hz] = v.at, from = (x, z, r, n, ok) => { for (let i = 0; i < n; i++) { const a = Math.round(x + (Math.random() - 0.5) * 2 * r), b = Math.round(z + (Math.random() - 0.5) * 2 * r); if (g.open(a, b) && !veiled(a, b) && !folk.some((o) => o !== v && o.nook && Math.hypot(o.nook[0] - a, o.nook[1] - b) < 1.4)) { const y = ok(a, b); if (y !== null) return [a, b, y]; } } return null; };
  if (k === 't') return from(MID, MID - 2, 3, 40, () => 0); const grass = (r) => from(hx, hz + 1.5, r, 40, (a, b) => (T[key(a, b)] === 2 ? (Math.random() - 0.5) * 0.9 : null));
  if (k === 's') return v.act ? from(v.x, v.z, 3, 20, (a, b) => (T[key(a, b)] === 1 ? 0 : null)) ?? v.nook : from(MID, MID, 17, 200, (a, b) => (T[key(a, b)] === 1 ? 0 : null));
  if (k === 'c') return from(MID, MID, 17, 240, (a, b) => { if (T[key(a, b)] === 3) return null; for (const y of [0, 0.8, -0.8, 1.57, -1.57, 2.4, -2.4]) if (g.water(a + Math.sin(y) * 1.05, b + Math.cos(y) * 1.05)) return y; return null; });
  if (k === 'v' || k === 'n') { const L = g.d.plants.filter((p) => isTree(p) === (k === 'n') && Math.hypot(p.x - hx, p.y - hz) < 14); for (let i = 0; i < 12 && L.length; i++) { const p = pickOne(L), q = from(p.x, p.y + (k === 'n' ? 1 : 0), 1, 6, (a, b) => (a === p.x && b === p.y ? null : k === 'n' ? 0 : Math.atan2(p.x - a, p.y - b))); if (q) return q; } }
  return grass(3.5);
}
function turnUp(v, hour) { // sang giờ mới thì đổi việc
  const k = jobOf(v, hour); if (k === v.job) return; if (v.home) { v.home = false; [v.x, v.z] = v.at; v.hop = 1; } v.job = k; v.act = ''; v.path = []; v.visit = null; v.nook = k === '.' ? null : k === 'z' ? [...v.at, 0] : nook(v, k); v.rest = Math.random();
}
function atWork(v) { // tới chỗ chưa thì đi, tới rồi thì làm
  const [x, z, yaw] = v.nook, q = Math.hypot(v.x - x, v.z - z);
  if (q > 0.3) { if (routed) { v.rest = 0.05; return; } routed = true; const sx = Math.round(v.x), sy = Math.round(v.z), p = findPath((a, b) => (a === sx && b === sy) || g.open(a, b), sx, sy, (a, b) => a === x && b === z); if (p?.length) v.path = p; else if (Math.hypot(v.x - pl.x, v.z - pl.z) > 12 && Math.hypot(x - pl.x, z - pl.z) > 12) { v.x = x; v.z = z; } else v.nook = null; return; }
  if (v.job === 'z') { v.home = true; v.noiT = v.emoT = 0; return; } v.toYaw = yaw; if (v.act && v.job === 's' && Math.random() < 0.4) v.nook = nook(v, 's'); v.act = v.job; if (Math.random() < 0.5 && !v.noiT) emote(v, { n: 'z z', h: '♪', a: '♥\uFE0E' }[v.job] ?? '', 1.5);
}
function settleIn() { const h = hourNow(); for (const v of folk) { turnUp(v, h); if (v.nook) { [v.x, v.z] = v.nook; v.yaw = v.toYaw = v.nook[2]; atWork(v); } } } // vừa mở game: ai đang làm gì thì đã ở đó rồi
function hail(v) { // gặp lần đầu trong ngày thì cất tiếng chào
  if (mode !== 'play' || busy || v.act === 'n' || v.mate || guest || wild) return; v.hailed = g.d.day; if (g.d.folk[v.id].chat === g.d.day || !g.d.stat.chat) return; v.hop = 1; line(v, `Chào ${v.shop ? 'con' : g.d.name || 'bạn'}!`, 2);
}
function greet(v, night) { // câu mở đầu: lâu ngày mới gặp, đang dở việc, nhớ món quà hôm trước, hoặc chuyện thường ngày
  const T = NEP[v.id], usual = pickOne(night ? v.night : v.hi); if (!T || guest || wild) return usual; if (v.woke) { v.woke = false; return T.day; }
  const n = g.away(v.id), old = g.memory(v.id); if (n > 2 && v.missed !== g.d.day) { v.missed = g.d.day; return T.lau.replaceAll('{n}', n); }
  if (T.lam[v.act] && (v.asked !== v.act || Math.random() < 0.3)) { v.asked = v.act; return T.lam[v.act]; }
  if (old.length && Math.random() < 0.35) { const q = pickOne(old); return upper(T.nho[q[1]].replaceAll('{x}', low(q[0]))); } return usual;
}
async function rouse(v) { // gõ cửa lúc người ta ngủ
  if (busy) return; play('door'); if (guest) return toast(`${v.name} đang ngủ.`); if (await say(null, [`Trong nhà có tiếng ngáy khò khò. ${v.name} đang ngủ.`], ['Gọi dậy', 'Để yên cho ngủ'])) return;
  v.up = performance.now() + 6e5; turnUp(v, hourNow()); v.woke = true; v.rest = 3; v.yaw = 0; await wait(350); await talk(v);
}

// ----- hàng xóm sang nhà mình chơi
let khach = null, bellT = 25; // khach: người đang ngồi chơi trong nhà, là bản sao nên ngoài đảo không thấy nữa
function usher(v) { const [x, z] = g.rm().door; if (khach) unbub(khach); khach = { ...v, b: null, c: null, tag: null, x: x + (x > 0 ? -1 : 1), z, yaw: Math.PI, path: [], act: '', mate: null, nook: null, rest: 1.2, seen: 0, real: v }; if (!inOpen(khach.x, Math.round(khach.z))) khach.x = x; }
async function invite(v) { await say(v, ['Được chớ! Đi liền luôn!']); await fade(() => { indoors(); usher(v); hud(); }); await say(khach, [NEP[v.id].vao]); }
function hostStep(dt) {
  if (hall || mode !== 'play' || net || wild) return; const idle = !busy && !panel && !edit;
  if (!khach) { if (!idle || (bellT -= dt) > 0) return; bellT = 90; const h = hourNow(), L = h > 7 && h < 21.5 && !folk.some((v) => g.d.folk[v.id].ghe === g.d.day) ? folk.filter((v) => !v.shop && g.d.folk[v.id].lv && jobOf(v, h) !== 'z') : []; if (L.length && Math.random() < 0.6) knocked(pickOne(L)); return; }
  const v = khach; v.hop = Math.max(0, v.hop - dt * 2.4); v.emoT = Math.max(0, v.emoT - dt); v.noiT = Math.max(0, v.noiT - dt); v.speed = 0;
  if (v.talk) v.toYaw = Math.atan2(pl.x - v.x, pl.z - v.z);
  else if (v.path.length) { const [x, z] = v.path[0], q = Math.hypot(x - v.x, z - v.z), s = v.di; v.toYaw = Math.atan2(x - v.x, z - v.z); if (q < s * dt + 0.02) { v.x = x; v.z = z; v.path.shift(); if (!v.path.length) look(v); } else { v.x += (x - v.x) / q * s * dt; v.z += (z - v.z) / q * s * dt; v.speed = s; v.step += dt * s / 1.25; } }
  else if ((v.rest -= dt) < 0) { v.rest = 1.5; if (v.seen > 5) { if (idle) seeOff(); } else { const L = g.d.room.filter((f) => (f.p ?? 0) === g.at && !ITEMS[f.id].flat), f = pickOne(L), sx = Math.round(v.x), sy = Math.round(v.z), [w, d] = f ? size(f) : [1, 1]; v.f = f; v.path = findPath((a, b) => (a === sx && b === sy) || inOpen(a, b), sx, sy, f ? (a, b) => a >= f.x - 1 && a <= f.x + w && b >= f.y - 1 && b <= f.y + d && !(a === sx && b === sy) : (a, b) => Math.hypot(a - sx, b - sy) > 2) ?? []; if (!v.path.length) look(v); } }
  v.yaw = turnTo(v.yaw, v.toYaw ?? 0, 1 - Math.exp(-dt / 0.12));
}
function look(v) { // đứng ngắm một món, gặp món mê thì mừng rỡ
  const f = v.f; v.seen++; v.rest = 3.6; if (f) { const [w, d] = size(f); v.toYaw = Math.atan2(f.x + (w - 1) / 2 - v.x, f.y + (d - 1) / 2 - v.z); } const love = f && g.taste(v.id, f.id) === 2, L = NEP[v.id].ngam; if (love) { v.hop = 1; emote(v, '♥\uFE0E', 3.2); } else line(v, upper(f ? pickOne(L).replace('{x}', low(f.id)) : L[2]), 3);
}
async function knocked(v) { play('put'); await wait(180); play('put'); if (busy || panel || place !== 'in') return; if (await say(null, [`Cốc, cốc! ${v.name} đứng ngoài cửa, hình như muốn vô chơi.`], ['Mời vào', 'Để bữa khác nhé'])) { bellT = 1e9; return; } play('door'); usher(v); await say(khach, [NEP[v.id].vao]); }
async function hostTalk() { const v = khach, n = g.d.room.length, i = await say(v, [n ? TALK[v.id].nha.replace('{n}', n) : 'Nhà còn trống ghê, mà trống thì tha hồ chạy!'], ['Trò chuyện', 'Tiễn bạn về', 'Cứ tự nhiên nhé']); if (!i) await chat(v.real); else if (i === 1) await seeOff(); }
async function seeOff() { const v = khach; if (!v) return; await say(v, [NEP[v.id].ve]); const q = g.hosted(v.id); await fade(() => { unbub(v); khach = null; const o = v.real; [o.x, o.z] = [home.door[0], home.door[1] + 0.6]; o.job = '.'; o.nook = null; o.act = ''; }); if (q) { play('pick'); toast(`${v.name} tặng bạn ${q[1] > 1 ? q[1] + ' ' : ''}${low(q[0])}`, q[0]); } await closer(v.real); hud(); }

function visit(v) { // đi tới gần một người khác để tán gẫu; xa nhà quá thì lần sau đi dạo sẽ quay về
  const m = pickOne(folk.filter((o) => o !== v && !o.mate && !o.talk && !o.home && !o.visit && o.act !== 'n' && o.act !== 'c' && Math.hypot(o.x - v.x, o.z - v.z) < 15)), sx = Math.round(v.x), sy = Math.round(v.z); if (!m) return false;
  const path = findPath((a, b) => (a === sx && b === sy) || g.open(a, b), sx, sy, (a, b) => { const d = Math.hypot(a - m.x, b - m.z); return d > 1.1 && d < 2; }); if (!path?.length) return false; v.path = path; v.visit = m; return true;
}
function emote(v, text, t = 1.6) { v.emo = text; v.emoT = t; }
const bub = (v, k, cls = '') => (v[k] ??= $('emotes').appendChild(Object.assign(document.createElement('span'), { className: cls, hidden: true })));
function unbub(v) { for (const k of ['b', 'c', 'tag']) { v[k]?.remove(); v[k] = null; } }
function put(b, text, x, y, z) { // không đọc innerWidth ở đây: mỗi lần đọc là trình duyệt phải tính lại bố cục cả trang
  if (!text && b.off) return; const [a, q] = text ? view.screen(x, y, z) : [0, 0], on = !!text && a > 20 && a < view.w - 20 && q > 40 && q < view.h; if (b.off !== !on) b.hidden = b.off = !on;
  if (on) { if (b.said !== text) b.textContent = b.said = text; b.style.transform = `translate(${a.toFixed(1)}px, ${q.toFixed(1)}px) translate(-50%, -100%)`; }
}
function drawEmotes() { // tên và bong bóng trên đầu: "!" là đang có chuyện nhờ mình
  const off = mode !== 'play' || panel || busy || hall, inside = place === 'in';
  for (const v of khach && inside ? [khach] : folk) if (v.home) { put(bub(v, 'c', 'say len'), '', 0, 0, 0); put(bub(v, 'tag', 'tag'), '', 0, 0, 0); put(bub(v, 'b', 'len'), off || inside || Math.hypot(v.x - pl.x, v.z - pl.z) > 7 ? '' : 'z z z', v.at[0] + 0.5, 2.2, v.at[1] - 0.6); } else { const far = off || (inside && v !== khach) || Math.hypot(v.x - pl.x, v.z - pl.z) > 9, top = v.id === 'tam' ? 2.05 : v.id === 'buoi' || v.id === 'gung' ? 1.9 : 1.75, says = !far && v.noiT > 0; put(bub(v, 'tag', 'tag'), far ? '' : v.name, v.x, top, v.z); put(bub(v, 'c', 'say len'), says ? v.noi : '', v.x, top, v.z); put(bub(v, 'b', 'len'), far || says ? '' : v.emoT > 0 ? v.emo : v !== khach && g.ask(v.id) && v.told !== g.d.day ? '!' : '', v.x, top, v.z); }
  for (const v of callers) { const far = off || inside || Math.hypot(v.x - pl.x, v.z - pl.z) > 9; put(bub(v, 'tag', 'tag'), far ? '' : v.name, v.x, 1.8, v.z); put(bub(v, 'b', 'len'), far ? '' : v.emoT > 0 ? v.emo : '♪', v.x, 1.8, v.z); }
  for (const p of pets.values()) put(bub(p, 'b', 'say'), off || p.in !== here() ? '' : p.emoT > 0 ? p.emo : p.sleep ? 'z z' : p.pet && g.ready(p.pet) && Math.hypot(p.x - pl.x, p.z - pl.z) < 9 ? '♥\uFE0E' : '', p.x, 0.85, p.z);
  put(bub(pl, 'b', 'say'), !off && pl.emoT > 0 ? pl.emo : '', pl.x, 1.95, pl.z);
  for (const c of crew.values()) { const near = !off && c.in === here(), talk = near && c.emoT > 0; put(bub(c, 'b', 'say'), talk ? c.emo : '', c.x, 1.95, c.z); put(bub(c, 'tag', 'tag'), near && !talk ? c.name : '', c.x, 1.95, c.z); }
}

// ----- những thứ chạm vào được. h: chiều cao điểm để ngắm khi chạm, r: đứng cách bao xa thì với tới
function things() {
  const out = []; for (const p of petsHere()) if (p.pet) out.push({ x: p.x, z: p.z, h: 0.3, r: 0.9, label: g.ready(p.pet) ? 'Nhận quà' : 'Vuốt ve', act: () => petPlay(p.pet), low: true, tight: true });
  if (hall) {
    hall.ids.forEach((id, i) => out.push({ x: HALL[i][0], z: HALL[i][1], h: 0.9, r: 1.3, label: 'Ngắm', act: () => admire(id) }));
    out.push({ x: GUIDE[0], z: GUIDE[1], h: 0.5, r: 1.5, label: 'Nói chuyện', act: turtle, who: RUA }, { x: NEXT[0], z: NEXT[1], h: 0.5, r: 1.3, label: 'Phòng kế', act: nextHall });
  }
  if (place === 'in') {
    const q = hall ? ROOM : g.rm(), back = !hall && g.at; out.push({ x: q.door[0], z: q.door[1] + 0.3, h: 0, r: 0.8, label: back ? 'Phòng trước' : 'Ra ngoài', act: back ? () => goRoom(g.at - 1) : leaveHome });
    if (q.next) out.push({ x: q.next[0], z: q.next[1], h: 0.5, r: 1.2, label: 'Phòng bên', act: () => goRoom(g.at + 1) }); if (khach && !hall) out.push({ x: khach.x, z: khach.z, h: 0.7, r: 1.5, label: 'Nói chuyện', act: hostTalk, who: khach }); return out;
  }
  if (pl.swim) return out.concat(subs.map((b) => ({ x: b.x, z: b.z, h: 0, r: 1.1, label: 'Lặn bắt', act: () => plunge(b) })));
  for (const p of g.d.plants) {
    if (Math.abs(p.x - pl.x) > 13 || Math.abs(p.y - pl.z) > 13) continue; const st = g.stage(p), tree = isTree(p);
    if (tree && st === 3) out.push({ x: p.x, z: p.y, h: 1.0, top: 2.4, r: 1.45, label: 'Rung cây', act: () => shakeTree(p) });
    else if (guest && !tree) continue; // hoa trong vườn là của chủ đảo
    else if (!tree && st === 3) out.push({ x: p.x, z: p.y, h: 0.2, r: 0.9, label: 'Hái hoa', act: () => pullPlant(p) });
    else out.push({ x: p.x, z: p.y, h: tree && st === 2 ? 1.0 : 0.2, top: tree && st === 2 && 2.4, r: tree ? 1.45 : 0.9, label: 'Xem cây', act: () => lookPlant(p), low: true });
  }
  for (const s of g.shells) out.push({ x: s.x, z: s.y, h: 0, r: 0.8, label: 'Nhặt', act: () => takeShell(s) });
  for (const b of bugs) if (!b.flee) out.push({ x: b.x, z: b.z, h: b.y + 0.15, r: 1.9, label: 'Vụt vợt', act: () => swing(b), bug: true });
  if (!guest) {
    for (const s of g.marks) out.push({ x: s.x, z: s.y, h: 0, r: 0.9, label: 'Đào', act: () => digUp(s) });
    g.isle.rocks.forEach(([x, z], i) => g.left(i) && out.push({ x, z, h: 0.4, r: 1.5, label: 'Gõ đá', act: () => knock(i) }));
    if (g.broken) out.push({ x: g.isle.dock.x, z: g.isle.dock.y0 + 1.7, h: 0.1, r: 1.2, label: 'Xem bến tàu', act: wreck }); else out.push({ x: g.isle.dock.x + 0.5, z: g.isle.dock.y1 - 1, h: 0.5, r: 0.95, label: 'Lên thuyền', act: wild ? sailHome : harbour });
    if (box?.still) out.push({ x: box.x, z: box.z, h: 0.2, r: 0.9, label: 'Mở quà', act: openBox }); if (kite) out.push({ x: kite.x, z: kite.z, h: 2.6, r: 3, label: 'Bắn diều', act: popKite });
  }
  if (g.bottle) out.push({ x: g.bottle.x, z: g.bottle.y, h: 0.1, r: 0.9, label: 'Mở chai', act: popBottle }); for (const v of callers) out.push({ x: v.x, z: v.z, h: 0.7, r: 1.6, label: 'Nói chuyện', act: () => meet(v), who: v });
  for (const v of folk) if (v.home) out.push({ x: v.at[0], z: v.at[1] - 0.5, h: 0.6, r: 1.1, label: 'Gõ cửa', act: () => rouse(v), low: true }); else out.push({ x: v.x, z: v.z, h: 0.7, r: 1.6, label: 'Nói chuyện', act: () => talk(v), who: v });
  if (!wild && !guest && g.d.thu.length) out.push({ x: home.door[0] - 0.97, z: home.door[1] - 0.3, h: 0.9, r: g.unread ? 1 : 0.75, label: 'Đọc thư', act: () => { mailAt = null; openPanel('thu'); if (g.d.thu.length === 1 || g.unread === 1) readMail(g.d.thu.findIndex((l) => !l.doc)); } });
  if (!wild) out.push({ x: home.door[0], z: home.door[1] - 0.5, h: 0.6, r: 1.1, label: guest ? 'Vào chơi' : 'Vào nhà', act: enterHome });
  return out;
}
function waterNear(x, z, max = 2.4) { // mép nước gần nhất, ưu tiên hướng đang nhìn
  let best = null; for (let i = 0; i < 16; i++) { const a = pl.yaw + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * Math.PI / 8; for (let d = 0.9; d <= max; d += 0.3) if (g.water(x + Math.sin(a) * d, z + Math.cos(a) * d)) { const s = d + Math.ceil(i / 2) * 0.22; if (!best || s < best.s) { const e = d + 0.95, ex = x + Math.sin(a) * e, ez = z + Math.cos(a) * e, at = g.water(ex, ez); if (at) best = { s, x: ex, z: ez, at }; } break; } }
  return best;
}
function findTarget() {
  if (mode !== 'play' || panel || busy || edit) return null;
  if (star > 0 && place === 'out') return { label: 'Ước', x: pl.x, z: pl.z + 1, act: wish };
  let best = null, bd = 9; for (const t of things()) { const d = Math.hypot(t.x - pl.x, t.z - pl.z); if (d > t.r + 0.15) continue; const a = Math.abs(Math.atan2(Math.sin(Math.atan2(t.x - pl.x, t.z - pl.z) - pl.yaw), Math.cos(Math.atan2(t.x - pl.x, t.z - pl.z) - pl.yaw))), s = d + a * 0.35 + (t.low ? 0.8 : t.who ? -0.6 : t.bug ? -0.9 : 0); if (s < bd) { bd = s; best = t; } }
  if (pl.swim) return best ?? { label: 'Lên bờ', x: pl.x, z: pl.z + 1, act: () => fade(() => { [pl.x, pl.z] = [g.isle.dock.x, g.isle.dock.y1 - 1]; ashore(); }) };
  if (place === 'out' && (!best || best.low)) { const w = waterNear(pl.x, pl.z); if (w) return { label: 'Câu cá', x: w.x, z: w.z, r: 9, act: () => castAt(w) }; }
  return best;
}
function useTarget(t = target) { if (fish) return pull(); if (!t) return; stop(); pl.toYaw = Math.atan2(t.x - pl.x, t.z - pl.z); t.act(); }
function tapAt(sx, sy) {
  if (yard) return hop(sx, sy);
  if (fish) return pull(); if (mode !== 'play' || busy || panel) return;
  if (kite) { const [x, y] = view.screen(kite.x, kite.y + 0.5, kite.z); if (Math.hypot(x - sx, y - sy) < 70) return popKite(); }
  let best = null, bd = 46, veil = -99; const hits = [];
  for (const t of things()) {
    const [x, y] = view.screen(t.x, t.h, t.z), near = Math.hypot(t.x - pl.x, t.z - pl.z) <= t.r + 0.15; let d = Math.hypot(x - sx, y - sy) * (t.tight ? 2 : t.low ? 1.4 : 1);
    if (t.top) { // chạm vào tán lá cũng là chạm vào cây. k: lệch mấy ô so với cây; tán rộng, gốc hẹp
      const top = view.screen(t.x, t.top, t.z)[1], k = Math.min(Math.hypot(x - sx, y - sy) / 42, Math.hypot(x - sx, sy - clamp(sy, top, top + (y - top) * 0.6)) / ((y - top) / (t.top - t.h))); if (k < 0.9) veil = Math.max(veil, t.z);
      if (near || !t.low) d = k > 1.1 ? 99 : near ? 12 + 16 * k : 30 + 14 * k;
    }
    hits.push([d, t]);
  }
  for (const [d, t] of hits) if (d < bd && t.z >= veil) { bd = d; best = t; } // khuất sau tán cây, mắt không thấy thì thôi
  if (best) return Math.hypot(best.x - pl.x, best.z - pl.z) <= best.r + 0.15 ? useTarget(best) : toast('Lại gần hơn nhé.');
  const p = view.ground(sx, sy); if (!p) return; const [x, z] = p;
  if (place !== 'out' || pl.swim || !g.water(x, z)) return; const d = Math.hypot(x - pl.x, z - pl.z); if (d > 2.7) return toast('Nước ở đó xa quá, lại gần bờ hơn nhé.');
  const k = clamp(d, 1.7, 2.8) / d, wx = pl.x + (x - pl.x) * k, wz = pl.z + (z - pl.z) * k, at = g.water(wx, wz), w = at ? { x: wx, z: wz, at } : waterNear(pl.x, pl.z); if (w) useTarget({ x, z, act: () => castAt(w) });
}

// ----- hành động
async function shakeTree(p) {
  if (busy) return; busy = true; pl.reach = 0.55; view.shake(p); play('shake'); view.burst(p.x, 1.4, p.y + 0.4, 7, { up: 0.6, size: 0.09, life: 0.6 }); await wait(520);
  const n = g.shake(p); if (n) share({ k: 'shake', x: p.x, y: p.y }); view.burst(p.x, 0.1, p.y + 0.6, 6); play('pick'); busy = false; if (n) toast(`+${n} ${low(p.id)}`, p.id); prize();
}
function takeShell(s) { if (g.pickShell(s)) { share({ k: 'shell', n: s.n }); play('pick'); pl.reach = 0.2; toast(`+1 ${low(s.id)}`, s.id); prize(); } }
function pullPlant(p) { const id = g.pull(p); if (id) { share({ k: 'pull', x: p.x, y: p.y }); play('pick'); pl.reach = 0.2; view.burst(p.x, 0.1, p.y, 5); toast(`+1 ${low(id)}`, id); } }
const mins = (ms) => { const m = Math.max(1, Math.ceil(ms / 60e3)); return m < 60 ? `${m} phút` : `${Math.floor(m / 60)} giờ${m % 60 ? ` ${m % 60} phút` : ''}`; };
async function lookPlant(p) {
  const st = g.stage(p), tree = isTree(p), left = mins(g.wait(p));
  if (tree && st === 2) return say(null, [`Cây ${low(p.id)} vừa hái hết quả. Khoảng ${left} nữa lại sai trĩu.`]);
  const i = await say(null, [tree ? `Cây ${low(p.id)} con đang lớn, còn khoảng ${left} nữa là ra quả.` : `Mầm ${low(p.id)} còn khoảng ${left} nữa là nở.`], guest ? null : ['Để yên cho nó lớn', 'Nhổ lên']);
  if (i === 1 && !guest) pullPlant(p);
}
function startPlant(id) {
  closePanel(); if (guest || wild) return toast(wild ? 'Đảo này cứ để hoang vậy thôi. Về nhà rồi trồng nhé.' : 'Đất này của bạn mình. Về đảo nhà rồi trồng nhé.'); if (pl.swim) return toast('Lên bờ rồi trồng nhé.'); const f = [pl.x + Math.sin(pl.yaw), pl.z + Math.cos(pl.yaw)], c = [];
  for (let y = -4; y <= 4; y++) for (let x = -4; x <= 4; x++) { const a = Math.round(pl.x) + x, b = Math.round(pl.z) + y; if ((x || y) && g.canPlant(id, a, b)) c.push([Math.hypot(a - f[0], b - f[1]), a, b]); }
  c.sort((a, b) => a[0] - b[0]); if (place === 'in') return toast('Ra ngoài bãi cỏ rồi trồng nhé.');
  if (g.d.plants.length >= RULE.maxPlants) return toast('Đảo kín cây rồi, hái bớt hoa rồi trồng tiếp nhé.');
  for (const [, x, y] of c.slice(0, 5)) if (goTo(x, y, 1.05, () => { const p = g.plant(id, x, y); if (p) { share({ k: 'plant', x, y, id }); pl.reach = 0.3; play('plant'); view.burst(x, 0.05, y, 8, { up: 1.2 }); toast(`Đã trồng ${low(p.id)}. Khoảng ${mins(g.wait(p))} nữa ${isTree(p) ? 'ra quả' : 'nở hoa'}.`, p.id); prize(); } })) return;
  toast('Chỗ này chật quá, ra bãi cỏ trống rồi trồng nhé.');
}

// ----- câu cá
function castAt(w) {
  stop(); pl.toYaw = Math.atan2(w.x - pl.x, w.z - pl.z); const n = Math.floor(Math.random() * 3), at = 1.6 + n * 1.0 + Math.random() * 1.8;
  fish = { state: 'cast', t: 0, x: w.x, z: w.z, at: w.at, dip: 0, pull: 0, bite: at, nib: Array.from({ length: n }, (_, i) => 0.9 + i * 1.0 + Math.random() * 0.4) }; play('cast');
}
function endFish() { fish = null; view.hold(null); $('catch').hidden = true; }
function fishing(dt) {
  const f = fish; if (!f) return; f.t += dt; f.dip = Math.max(0, f.dip - dt * (f.state === 'bite' ? 0 : 3));
  if (f.state === 'cast' && f.t > 0.57) { f.state = 'wait'; f.t = 0; play('plop'); view.burst(f.x, 0, f.z, 7, { up: 1.4, size: 0.07 }); }
  else if (f.state === 'wait') { if (f.nib.length && f.t > f.nib[0]) { f.nib.shift(); f.dip = 0.45; play('nibble'); } if (f.t > f.bite) { f.state = 'bite'; f.t = 0; f.dip = 1; play('bite'); navigator.vibrate?.(60); view.burst(f.x, 0, f.z, 10, { up: 2, size: 0.09 }); } }
  else if (f.state === 'bite' && f.t > 1.0) { endFish(); play('miss'); toast('Cá nhả mồi mất rồi. Phao chìm hẳn là kéo ngay nhé!'); }
  else if (f.state === 'pull') { f.pull = Math.min(1, f.t / 0.2); if (f.t > 0.38) landFish(); }
}
function pull() {
  const f = fish; if (!f) return;
  if (f.state === 'wait') { if (f.t < 0.3) return; endFish(); play('miss'); toast('Kéo sớm quá, cá giật mình bơi mất.'); }
  else if (f.state === 'bite') { f.state = 'pull'; f.t = 0; play('cast'); view.burst(f.x, 0, f.z, 14, { up: 3, size: 0.11 }); }
  else if (f.state === 'show' && f.t > 0.5) { endFish(); prize(); }
}
function landFish() {
  calmDown(); const id = g.bite(fish.at), c = g.land(id), it = ITEMS[id]; if (c.cm) score(id); fish.state = 'show'; fish.t = 0; fish.id = id; pl.toYaw = 0; view.hold(id); play(c.cm ? 'win' : 'miss'); if (c.cm) navigator.vibrate?.([30, 40, 30]);
  $('catch').innerHTML = `<b>${it.name}</b><span>${c.cm ? `${c.cm} cm · bán được ${it.price} xu` : 'Ai đánh rơi thế này…'}</span>${c.first ? '<i>Con đầu tiên!</i>' : c.best && c.cm ? '<i>To nhất từ trước tới giờ!</i>' : ''}`; $('catch').hidden = false; hud();
}

// ----- bắt bọ: chạy ào tới thì nó giật mình bay mất, đi chậm thì đứng yên
function hideout(at) { // một chỗ bọ hay đậu, [x, z, độ cao]
  const near = (a) => a.filter(([x, z]) => { const d = Math.hypot(x - pl.x, z - pl.z); return d > 3.5 && d < 17; }), spot = (want) => { for (let i = 0; i < 12; i++) { const x = Math.round(pl.x + Math.random() * 30 - 15), y = Math.round(pl.z + Math.random() * 26 - 13); if (g.open(x, y) && g.isle.tile[key(x, y)] === want && !g.taken.has(key(x, y))) return [x, y, 0.02]; } };
  if (at === 'grass') return spot(2); if (at === 'sand') return spot(1);
  return pickOne(near(at === 'pond' ? shore.map(([x, y]) => [x, y, 0.6]) : g.d.plants.filter((p) => (at === 'tree' ? isTree(p) && g.stage(p) > 1 : !isTree(p) && g.stage(p) === 3)).map((p) => (at === 'tree' ? [p.x, p.y + 0.27, 0.8] : [p.x, p.y + 0.05, 0.52]))));
}
function spawnBug(at = pickOne(['flower', 'flower', 'tree', 'grass', 'grass', 'pond', 'sand']), id = g.bug(at)) { // chỉ hiện ở ngoài khung hình, đi tới mới gặp
  const s = id && hideout(at); if (!s || view.near(s[0], s[1], 1, 2.5) || bugs.some((b) => Math.hypot(b.x - s[0], b.z - s[1]) < 3)) return null;
  const tree = at === 'tree', b = { id, at, x: s[0], z: s[1], y: s[2], home: s, yaw: tree ? Math.PI : Math.random() * 6, tilt: tree ? Math.PI / 2 : 0, t: Math.random() * 9, fear: 0, size: 1 }; bugs.push(b); return b;
}
function bugStep(dt) {
  if (place !== 'out') return; if ((bugT -= dt) < 0) { bugT = 0.5; if (bugs.length < 6) spawnBug(); }
  for (let i = bugs.length - 1; i >= 0; i--) {
    const b = bugs[i], it = ITEMS[b.id], d = Math.hypot(b.x - pl.x, b.z - pl.z); b.t += dt;
    if (b.flee) { const s = (it.fly || b.at === 'tree' || b.at === 'flower' ? 1 : 0), v = s ? 2.6 : 4.2; b.x += b.dx * v * dt; b.z += b.dz * v * dt; b.tilt = 0; if (s) b.y += 2.6 * dt; else b.size = Math.max(0, b.size - dt * 1.3); if (b.y > 7 || !b.size) bugs.splice(i, 1); continue; }
    if (d > 20 && !view.near(b.x, b.z, 1, 2)) { bugs.splice(i, 1); continue; }
    if (it.fly) { const x = b.home[0] + 0.4 * Math.sin(b.t * 0.9), z = b.home[1] + 0.28 * Math.cos(b.t * 1.3); if (Math.hypot(x - b.x, z - b.z) > 1e-4) b.yaw = turnTo(b.yaw, Math.atan2(x - b.x, z - b.z), 1 - Math.exp(-dt / 0.3)); b.x = x; b.z = z; b.y = b.home[2] + 0.18 + 0.12 * Math.sin(b.t * 2.1); }
    else if (b.at === 'grass' || b.at === 'sand') { const k = Math.floor(b.t / 2.4), q = b.t % 2.4; if (q < 0.5) { if (b.k !== k) { b.k = k; b.go = Math.hypot(b.x - b.home[0], b.z - b.home[1]) > 0.6 ? Math.atan2(b.home[0] - b.x, b.home[1] - b.z) : Math.random() * 6.3; } b.yaw = turnTo(b.yaw, b.go, 1 - Math.exp(-dt / 0.08)); b.x += Math.sin(b.go) * 0.7 * dt; b.z += Math.cos(b.go) * 0.7 * dt; } }
    b.fear = d < 2 && pl.speed > 2.9 ? b.fear + dt : Math.max(0, b.fear - dt); if (b.fear > 0.4) { const l = d || 1; Object.assign(b, { flee: true, dx: (b.x - pl.x) / l, dz: (b.z - pl.z) / l, yaw: Math.atan2(b.x - pl.x, b.z - pl.z) }); }
  }
}
async function swing(b) {
  if (busy) return; busy = true; stop(); pl.toYaw = Math.atan2(b.x - pl.x, b.z - pl.z); pl.tool = { id: 'vot', t: 0 }; play('cast'); await wait(310); busy = false; const i = bugs.indexOf(b);
  if (i < 0 || b.y > 1.8 || Math.hypot(b.x - pl.x, b.z - pl.z) > 2.4) { play('miss'); return toast('Hụt mất rồi! Đi thật chậm lại gần nhé.'); }
  bugs.splice(i, 1); view.burst(b.x, b.y, b.z, 8, { up: 1, size: 0.06 }); await wait(160); present(b.id, g.net(b.id)); score(b.id);
}
function present(id, c) { // giơ món vừa kiếm được lên khoe
  calmDown(); const it = ITEMS[id], add = g.d.mus.includes(id) || guest ? '' : ', bảo tàng chưa có'; fish = { state: 'show', t: 0, id, x: pl.x, z: pl.z, at: '', dip: 0, pull: 0, nib: [] }; pl.toYaw = 0; view.hold(id); play('win'); navigator.vibrate?.([30, 40, 30]);
  $('catch').innerHTML = `<b>${it.name}</b><span>${c.cm ? `${c.cm} cm · ` : ''}bán được ${it.price} xu${add}</span>${c.first ? `<i>${it.kind === 'bug' ? 'Con' : 'Món'} đầu tiên!</i>` : c.best && c.cm ? '<i>To nhất từ trước tới giờ!</i>' : ''}`; $('catch').hidden = false; hud();
}

// ----- đào đất, gõ đá, diều chở quà
async function digUp(s) {
  if (busy) return; busy = true; stop(); pl.toYaw = Math.atan2(s.x - pl.x, s.y - pl.z); pl.tool = { id: 'xeng', t: 0 }; await wait(300); play('plant'); view.burst(s.x, 0.1, s.y, 12, { up: 2, size: 0.10 }); await wait(260); busy = false;
  const r = g.dig(s); if (!r) return; if (r.id) return present(r.id, r); play('coin'); hud(true); view.burst(s.x, 0.3, s.y, 14, { up: 2.4, size: 0.08 }); toast(`Hũ xu ai chôn! +${r.coins} xu`); prize();
}
async function knock(i) {
  if (busy) return; busy = true; stop(); const [x, z] = g.isle.rocks[i]; pl.toYaw = Math.atan2(x - pl.x, z - pl.z); pl.tool = { id: 'bua', t: 0 }; await wait(290); busy = false; const r = g.knock(i); if (!r) return;
  play('put'); view.burst(x, 0.6, z + 0.2, 8, { up: 1.8, size: 0.07 }); if (r.coins) { play('coin'); hud(true); toast(`+${r.coins} xu${g.left(i) ? ', gõ tiếp đi!' : ', hết xu rồi'}`); } else { play('pick'); toast(`+1 ${low(r.id)}${r.them ? `, +1 ${low(r.them)}` : ''}`, r.them ?? r.id); } prize();
}
function kiteStep(dt) {
  if (box && !box.still) { box.v += 9 * dt; box.y -= box.v * dt; const k = 1 - Math.exp(-dt / 0.15); box.x += (box.to[0] - box.x) * k; box.z += (box.to[1] - box.z) * k; if (box.y <= 0) { Object.assign(box, { x: box.to[0], z: box.to[1], y: 0, still: true }); play('put'); view.burst(box.x, 0.05, box.z, 8); } }
  if (guest || place !== 'out' || mode !== 'play') return; if (kite) { kite.x += 1.25 * dt; kite.y = 1.75 + 0.15 * Math.sin((kite.t += dt) * 1.7); if (kite.t > 22 && !view.near(kite.x, kite.z, 1, 4)) { kite = null; kiteT = 150 + Math.random() * 120; } return; }
  if (box || busy || panel || fish || (kiteT -= dt) > 0) return; kite = { x: pl.x - 12, z: pl.z - 1.4, y: 1.75, t: 0 }; play('open'); toast('Có diều chở quà bay ngang! Chạm vào diều nhé.');
}
function popKite() {
  if (!kite) return; const { x, y, z } = kite; let to = [pl.x, pl.z], bd = 7; for (let j = -5; j <= 5; j++) for (let i = -5; i <= 5; i++) { const a = Math.round(x) + i, b = Math.round(z) + j, d = Math.hypot(a - x, b - z); if (d < bd && g.open(a, b)) { bd = d; to = [a, b]; } }
  kite = null; kiteT = 180 + Math.random() * 120; box = { x, y: y - 0.42, z, v: 0, to, still: false }; play('bite'); view.burst(x, y + 0.9, z, 16, { up: 1.2, size: 0.09 });
}
function learned(id) { play('win'); toast(`Học được cách chế ${low(id)}! Mở Túi, mục Chế đồ.`, id); hud(); }
const THUCHAI = ['Ai nhặt được thì giữ lấy. Tao làm cái này cho đứa nhỏ nhà tao, giờ nó lớn rồi.', 'Ngồi buồn trên thuyền, vẽ lại cách làm món này. Mong nó trôi tới chỗ có người khéo tay.', 'Nếu bạn đọc được chữ này thì gió nồm đã thổi đúng hướng.', 'Đừng tìm tôi. Cứ làm thử món này, rồi kê cạnh cửa sổ.', 'Lần thứ bảy thả chai. Sáu chai trước không thấy ai trả lời.', 'Hòn đảo của tôi nhỏ lắm, chỉ đủ để một cái ghế. Đảo bạn có rộng không?', 'Bà tôi dạy món này. Bà dặn làm chậm thôi, gỗ không thích bị hối.', 'Chữ nhòe hết rồi, chỉ còn bản vẽ là đọc được.'];
async function popBottle() {
  const r = g.openBottle(); if (!r) return; play('pick'); pl.reach = 0.2; hud(); await say(null, ['Trong chai có mảnh giấy cuộn tròn.', `“${pickOne(THUCHAI)}”`]);
  if (r.ct) learned(r.ct); else { play('win'); toast('Cách làm này biết rồi, nhưng đáy chai có viên ngọc trai!', r.id); } prize();
}

// ----- khách ghé đảo
let ganh = false; const callers = []; // ganh: đang coi hàng của Bramble chứ không phải của Miss Velvet
 let callDay = '';
function callIn() { // mỗi ngày xem lại một lần; người mới tới đứng đợi gần bến tàu
  const id = visitor(now(), g.d.seed), who = id === 'veo' && g.d.tr.c <= STORY.length ? '' : id, k = g.d.day + who + +g.can('ben'); if (k === callDay || guest || wild || show) return; callDay = k; callers.forEach(unbub); callers.length = 0; const V = g.can('ben') && GHE[who]; if (!V) return;
  const d = g.isle.dock; let at = null; for (let i = 0; i < 400 && !at; i++) { const a = i * 0.7, r = 1.6 + i * 0.03, x = Math.round(d.x - 2 + r * Math.cos(a)), z = Math.round(d.y0 - 1.5 + r * Math.sin(a)); if (g.open(x, z) && !g.water(x, z) && g.open(x, z + 1) && Math.abs(x - d.x) > 1) at = [x, z]; }
  if (at) { const v = V.id === 'veo' ? VEO : { speed: 0, step: 0, hop: 0, talk: false, emo: '', emoT: 0 }; Object.assign(v, V, { x: at[0], z: at[1], yaw: 0, at }); callers.push(v); view.hire(V.id); if (V.id === 'veo' && mode === 'play') toast(V.tin); }
}
function callStep(dt) { for (const v of callers) { const a = Math.hypot(pl.x - v.x, pl.z - v.z) < 4 ? Math.atan2(pl.x - v.x, pl.z - v.z) : 0; v.yaw = turnTo(v.yaw, a, 1 - Math.exp(-dt / 0.2)); v.hop = Math.max(0, v.hop - dt * 2.4); v.emoT = Math.max(0, v.emoT - dt); } }
async function meet(v) { if (busy) return; aside(v); await MEET[v.id](v); prize(); }
const MEET = {
  async ac(v) {
    const left = RULE.mua - g.bought.length; if (left <= 0) return say(v, [pickOne(v.het)]);
    const i = await say(v, [pickOne(v.hi)], ['Xem tranh', 'Làm sao biết tranh thật?', 'Để khi khác']);
    if (i === 1) { await say(v, ['Suỵt… Tôi chỉ chở tranh, ai vẽ sao tôi bán vậy. Bức thật, bức chép nằm lẫn lộn hết.', 'Ông Professor Moss có ghi sổ từng bức. Cứ soi cho kỹ, lệch một nét là đồ chép.']); openPanel('tranh'); } else if (i === 0) openPanel('tranh');
  },
  async de(v) { if (await say(v, [pickOne(v.hi)], ['Coi hàng vải', 'Để khi khác']) === 0) { ganh = true; openPanel('try'); } },
  async lung(v) {
    if (g.dealt.length) return say(v, [pickOne(v.het)]); const [id, n] = g.xin, du = g.has(id) >= n, hoc = g.d.ct.length < of('furn').filter((k) => ITEMS[k].hoc).length;
    const i = await say(v, [pickOne(v.hi), `Đưa ta ${n} ${low(id)}, ta ${hoc ? 'chỉ cho một cách chế đồ mới' : 'trả 1.500 xu'}. Bạn đang có ${g.has(id)}.`], du ? [`Đưa ${n} ${low(id)}`, 'Để tính đã'] : ['Để con đi kiếm']); if (!du || i !== 0) return;
    const q = g.barter(); if (!q) return; v.hop = 1; emote(v, '♥\uFE0E', 2); if (q.ct) learned(q.ct); else { play('coin'); toast(`+${vnd(q.coins)} xu`); } hud(true);
  },
  async sen(v) {
    const L = g.lai.filter((id) => !g.dealt.includes(id)); if (!L.length) return say(v, [pickOne(v.het)]);
    const i = await say(v, [pickOne(v.hi)], [...L.map((id) => `${ITEMS[id].name}, ${vnd(ITEMS[id].price * 4)} xu`), 'Để khi khác']), id = L[i]; if (!id) return;
    if (g.pot(id)) { play('coin'); hud(true); v.hop = 1; toast(`Đã mua ${low(id)}. Mở Túi để trồng nhé.`, id); } else toast('Chưa đủ xu.');
  },
  async veo(v) {
    if (g.dealt.length) return say(v, [pickOne(v.het)]); if (await say(v, [pickOne(v.hi)], ['Gọi cả đảo ra nghe!', 'Lát nữa nha']) !== 0) return;
    if (net) return toast('Đang có bạn chơi cùng. Đóng đảo rồi mình nghe hát nhé.'); await concert(true); const id = g.song(); if (id) await receive({ id });
  },
};
function openBox() { if (!box) return; const { x, z } = box, r = g.parcel(); box = null; play('win'); pl.reach = 0.2; view.burst(x, 0.4, z, 16, { up: 2, size: 0.08 }); hud(true); if (r.ct) return learned(r.ct); toast(r.coins ? `Trong hộp có ${r.coins} xu!` : `Trong hộp có ${r.n > 1 ? r.n + ' ' : ''}${low(r.id)}!`, r.id); prize(); }

// ----- trời mưa, sao băng
let sky = '', star = 0, starT = 6;
function skyStep() { // gọi mỗi nhịp đồng hồ
  const w = show ? '' : g.weather, night = g.starry, k = w + night; view.toWet = +(w === 'mua'); view.toGloom = { mua: 1, may: 0.6 }[w] ?? 0; rain(view.toWet, place === 'in'); if (k === sky || mode !== 'play') return;
  if (w === 'mua') toast('Mưa rồi! Có loài chỉ ra lúc mưa thôi đó.'); else if (night) toast('Đêm sao băng! Thấy sao rơi thì bấm Ước nhé.'); sky = k;
}
function starStep(dt) {
  if (star > 0 && (star -= dt) <= 0) gaze(0); if (!g.starry || place !== 'out' || mode !== 'play' || panel || busy || fish || (starT -= dt) > 0) return;
  starT = 14 + Math.random() * 22; star = 4; gaze(-0.15); view.fall(); play('star');
}
const gaze = (v) => { if (!busy || v) view.toLift = v; }; // ngước lên một chút cho thấy trời
function wish() { star = 0; gaze(0); stop(); pl.toYaw = 0; play('win'); view.burst(pl.x, 1.9, pl.z, 14, { up: 1.6, size: 0.07 }); emote(pl, '♥\uFE0E', 2.4); toast(g.wish() ? 'Điều ước đã bay lên. +1 mảnh sao' : 'Đêm nay ước nhiều rồi, mai ước tiếp nhé.', 'manhsao'); }

// ----- bến tàu: bảo tàng, đảo lạ, lặn biển
const subs = []; let subT = 0; // những chỗ nước sủi bọt
const wreck = () => say(null, [g.d.tr.c < 2 ? 'Ván cầu gãy hết rồi, thuyền không ghé vô được. Chắc phải hỏi Granny Heron.' : 'Ván cầu gãy hết rồi. Đem 6 cành gỗ và 5 đá cuội cho Granny Heron, bà lo thợ sửa.']);
async function harbour() {
  const left = RULE.trips - g.trips, far = left > 0 ? `Ra đảo lạ · ${g.fare ? g.fare + ' xu' : 'miễn phí'}` : 'Ra đảo lạ · mai đi tiếp', i = await say(RUA, ['Thuyền bảo tàng của ta đậu đây. Con muốn vô coi, ra đảo lạ một chuyến, hay xuống tắm biển?'], ['Vào bảo tàng', far, 'Lặn biển', 'Ở lại bờ']);
  if (i === 0) enterHall('fish'); else if (i === 2) swim(); else if (i === 1) { if (net) return toast('Đang có bạn chơi cùng. Đóng đảo rồi hãy đi xa nhé.'); if (!left) return toast('Hôm nay đi đủ ba chuyến rồi, để biển nghỉ nhé.'); g.d.pos = null; if (!g.depart()) return toast('Chưa đủ xu đi chuyến nữa.'); play('coin'); await fade(() => { location.hash = 'dao'; location.reload(); }); }
}
async function sailHome() { if (await say(null, ['Về nhà thì không quay lại đảo này được nữa. Đồ kiếm được đã nằm trong túi rồi.'], ['Về đảo nhà', 'Chơi thêm chút']) === 0) { g.save(); await fade(goHome); } }
function swim() { fade(() => { const { x, y1 } = g.isle.dock; let at = [x + 2, y1]; for (const a of [[x + 2, y1], [x - 2, y1], [x + 2, y1 - 1], [x, y1 + 2]]) if (g.sea(...a)) { at = a; break; } stop(); [pl.x, pl.z] = at; pl.swim = true; pl.y = -0.52; pl.yaw = pl.toYaw = 0; subs.length = 0; subT = 0; hud(); }).then(() => { play('plop'); view.burst(pl.x, 0.05, pl.z, 16, { up: 2, size: 0.08 }); toast('Bơi tới chỗ nước sủi bọt rồi bấm Lặn bắt.'); }); }
function ashore() { pl.swim = false; pl.sink = 0; subs.length = 0; hud(); }
function swimStep(dt) {
  if (!pl.swim) return; for (const b of subs) { b.t += dt; b.x = b.home[0] + 0.5 * Math.sin(b.t * 0.5); b.z = b.home[1] + 0.4 * Math.cos(b.t * 0.37); } for (let i = subs.length - 1; i >= 0; i--) if (Math.hypot(subs[i].x - pl.x, subs[i].z - pl.z) > 16) subs.splice(i, 1);
  if ((subT -= dt) > 0 || subs.length > 4) return; subT = 0.4; const a = Math.random() * 6.3, d = 3.5 + Math.random() * 8, x = Math.round(pl.x + d * Math.sin(a)), z = Math.round(pl.z + d * Math.cos(a)); if (g.sea(x, z) && g.sea(x + 1, z) && g.sea(x - 1, z) && g.sea(x, z + 1) && !subs.some((b) => Math.hypot(b.x - x, b.z - z) < 3)) subs.push({ x, z, home: [x, z], t: Math.random() * 9, id: g.deep() });
}
async function plunge(b) {
  if (busy) return; busy = true; stop(); pl.toYaw = Math.atan2(b.x - pl.x, b.z - pl.z); const splash = () => { play('plop'); view.burst(pl.x, 0.05, pl.z, 14, { up: 1.9, size: 0.08 }); }; splash(); pl.sink = 1; await wait(880); busy = false; const i = subs.indexOf(b); if (i < 0 || !pl.swim) return; subs.splice(i, 1); splash();
  if (Math.random() < 0.12) { play('miss'); return toast('Nó lủi mất rồi! Tìm chỗ bọt khác nhé.'); } present(b.id, g.dive(b.id));
}
// Gặp người cắm trại trên đảo lạ: rủ về ở được
async function stranger(v) {
  const i = await say(v, [pickOne(hourNow() >= 19 || hourNow() < 5 ? v.night : v.hi), 'Mình dựng lều ở đây ít bữa cho biết đó biết đây.'], ['Qua đảo mình ở đi', 'Trò chuyện', 'Chào nhé']);
  if (i === 1) return chat(v); if (i !== 0) return; const room = mine.invite(v.id); v.hop = 1; emote(v, '♥\uFE0E', 3); play('win'); await say(v, [room ? 'Thiệt hả! Vậy tối nay mình cuốn lều, mai có mặt bên đó liền!' : 'Chịu liền! Mà đảo bạn đang kín nhà. Bạn cắm thêm cái Biển mời hàng xóm, hôm sau mình dọn qua ngay.']);
}

// ----- thuyền bảo tàng của Professor Moss
const RUA = { id: 'rua', name: 'Professor Moss', pitch: 0.5 }, HALLS = Object.keys(SHOW).flatMap((k) => { const a = of(k), n = Math.ceil(a.length / HALL.length); return Array.from({ length: n }, (_, i) => ({ k, name: SHOW[k] + (n > 1 ? ` ${i + 1}` : ''), ids: a.slice(i * HALL.length, (i + 1) * HALL.length) })); }), shelf = () => hall.ids.map((id) => [id, g.d.mus.includes(id)]), gifts = () => Object.keys(g.d.bag).filter((id) => ITEMS[id].kind in SHOW && !g.d.mus.includes(id));
function enterHall(k) { fade(() => { const first = !hall; place = 'in'; hall = HALLS.find((h) => h === k || h.k === k); if (first) { pl.x = ROOM.door[0]; pl.z = ROOM.door[1]; pl.yaw = pl.toYaw = Math.PI; } stop(); view.setPlace('in'); view.showHall(shelf()); hud(); }).then(() => toast(`Phòng ${hall.name}: ${shelf().filter((s) => s[1]).length}/${hall.ids.length}`)); }
const nextHall = () => enterHall(HALLS[(HALLS.indexOf(hall) + 1) % HALLS.length]);
const where = { deep: 'lúc lặn ở bến tàu', pond: 'ở ao', sea: 'ở biển', flower: 'quanh bụi hoa', tree: 'trên thân cây ăn quả', grass: 'trên bãi cỏ', sand: 'ngoài bãi cát' }, about1 = (f) => `${where[f.at]}, ${hours(f.h)}${f.m ? `, từ tháng ${f.m[0]} đến tháng ${f.m[1]}` : ''}${f.rain ? ', lúc trời mưa' : ''}`;
function admire(id) { const it = ITEMS[id], b = g.d.book[id]; return say(null, [g.d.mus.includes(id) ? `${it.name}. ${it.note ?? `Món quà của ${g.d.name || 'bạn'}, to nhất từng gặp là ${b?.[1] ?? '?'} cm.`}` : it.kind === 'tranh' ? 'Giá này còn trống. Marlowe hay ghé bến bán tranh, mua trúng bản thật thì đem tới đây.' : it.kind === 'relic' ? 'Kệ này còn trống. Đào những chỗ đất có dấu chéo xem sao.' : `Kệ này còn trống. Tìm ${about1(it)} nhé.`]); }
async function turtle() {
  const n = g.d.mus.length, all = HALLS.flatMap((h) => h.ids).length, mile = Object.keys(RULE.museum).find((m) => +m > n), i = await say(RUA, [n ? pickOne([`Bảo tàng có ${n} trên ${all} món rồi. Ta đi chậm mà vẫn kịp thấy nó đầy lên.`, 'Mỗi món nằm đây đều có người cúi xuống nhặt. Nhớ vậy thôi.', mile ? `Đủ ${mile} món, ta có phần thưởng ${RULE.museum[mile].toLocaleString('vi-VN')} xu.` : 'Đủ hết rồi. Ta ngắm cả trăm năm cũng chưa chán.']) : 'Chào con. Cá, bọ, đồ cổ, con tặng ta mỗi thứ một món, ta giữ cho cả đảo cùng xem.'], ['Tặng hiện vật', 'Sang phòng kế', 'Con xem tiếp ạ']);
  if (i === 1) return nextHall(); if (i) return; if (!gifts().length) return say(RUA, ['Trong túi con chưa có món nào ta còn thiếu. Cứ thong thả, ta đợi được.']); openPanel('mus');
}

// ----- trò chuyện
const low = (id) => ITEMS[id].name[0].toLowerCase() + ITEMS[id].name.slice(1);
const one = (id) => `${{ fish: 'con', fruit: 'quả', flower: 'bông', shell: 'con' }[ITEMS[id].kind] ?? 'món'} ${low(id)}`.replace('con sò', 'vỏ sò').replace(/con (cá)/, 'con $1');
let skip = null;
async function say(who, lines, choices = null) { // trả về số thứ tự lựa chọn
  calmDown(); const box = $('talk'), was = busy; busy = true; stop(); box.hidden = false; document.body.classList.add('talking'); box.dataset.who = who?.id ?? ''; $('who').textContent = who?.name ?? ''; $('who').hidden = !who; $('picks').replaceChildren(); if (who) who.talk = true; view.toSide = who ? 0.4 : 0; view.toLift = who ? 0.13 : 0;
  let got = 0;
  for (let i = 0; i < lines.length; i++) {
    const text = lines[i], last = i === lines.length - 1; $('words').textContent = ''; $('next').hidden = true; let full = false; skip = () => { full = true; };
    const chars = [...text]; for (let n = 1; n <= chars.length && !full; n++) { $('words').textContent = chars.slice(0, n).join(''); if (n % 2 && /\p{L}/u.test(chars[n - 1])) play('talk', [who?.pitch ?? 1, chars[n - 1].codePointAt(0)]); await wait(/[.!?…]/.test(chars[n - 1]) ? 130 : 24); }
    $('words').textContent = text; if (who) who.talk = false;
    if (last && choices) { skip = null; got = await new Promise((r) => choices.forEach((c, n) => { const b = document.createElement('button'); b.textContent = c; b.onclick = () => { play('tap'); r(n); }; $('picks').append(b); })); }
    else { $('next').hidden = false; await new Promise((r) => { skip = r; }); play('tap'); }
    if (who) who.talk = !last;
  }
  skip = null; box.hidden = true; document.body.classList.remove('talking'); if (who) who.talk = false; view.toSide = view.toLift = 0; busy = was; return got;
}
function aside(v) { // bước sang bên cạnh để cả hai cùng thấy mặt, không ai che ai
  const s0 = pl.x < v.x ? -1 : 1; for (const s of [s0, -s0]) { const x = v.x + s * 1.2, z = v.z + 0.42; if (!free(x, z)) continue; pl.slide = { x, z, t: 0.7, yaw: -s * 1.1 }; return; }
}
async function talk(v) {
  if (busy) return; const night = hourNow() >= 19 || hourNow() < 5; aside(v);
  if (wild) return stranger(v); if (!guest && g.d.di === v.id) return parting(v);
  const want = g.ask(v.id), F = FEST[g.fest], treat = F?.gifts && g.feast(v.id), hi = treat ? pickOne(F.hi) : g.party(v.id) ? `Hôm nay là sinh nhật ${v.name} đó! ${g.d.folk[v.id].gave === g.d.day ? 'Quà của bạn là vui nhất luôn.' : 'Có bạn tới là vui rồi.'}` : greet(v, night), lines = [v.id === 'co' && !g.d.stat.sell ? v.hi[1] : hi], menu = [];
  if (treat) { await say(v, [hi]); await receive(treat); lines[0] = pickOne(night ? v.night : v.hi); }
  if (v.id === 'co' && F?.race && !race) { lines.push(`Hôm nay có ${low2(F.name)}! Mỗi lượt ba phút, ${F.race === 'fish' ? 'câu' : 'bắt'} được càng nhiều con quý càng nhiều điểm. Kỷ lục của con là ${g.d.cup[F.race]} điểm.`); menu.push(['Vào thi luôn', () => startRace(F)]); }
  if (!guest && v.id === 'co') {
    const s = g.goal; if (s?.k === 'nghe') menu.push(['Bà gọi con hả?', open4]); if (g.steps.some((s) => s.give && s.ready) && s?.k !== 'nghe') menu.push([g.d.tr.c === 2 ? 'Đưa gỗ với đá' : 'Góp đồ ăn', () => giveAll()]); if (g.festive) menu.push(['Mở hội thôi bà!', concert]);
  } else if (!guest && g.d.tr.c === 5 && g.d.tr.nghe === 5 && !g.d.tr.moi.includes(v.id)) menu.push(['Mời dự đêm hội', async () => { g.invited(v.id); v.hop = 1; emote(v, '♥\uFE0E', 3); play('win'); await say(v, [pickOne(['Đêm hội hả? Mình tới liền, tới sớm nhất luôn!', 'Lâu lắm rồi đảo mới có hội. Mình đem thêm đồ ăn nha!', 'Cho mình nhảy một bài được không? Không cho cũng nhảy.'])]); }]);
  if (v.id === 'co') menu.push(['Bán đồ', () => openPanel('sell')], ['Mua đồ', () => openPanel('buy')]); if (v.tailor) menu.push(['Thử đồ mới', () => { ganh = false; openPanel('try'); }], ['Mở tủ đồ', () => openPanel('wear')]);
  if (want) { lines.push(v.ask.replace('{x}', one(want))); v.told = g.d.day; if (g.has(want)) menu.push([`Đưa ${one(want)}`, () => help(v, want)]); }
  if (!guest && !net && NEP[v.id] && g.d.folk[v.id].lv && g.d.folk[v.id].ghe !== g.d.day) menu.push(['Qua nhà mình chơi', () => invite(v)]);
  menu.push(['Trò chuyện', () => chat(v)], ['Tặng quà', () => { giftTo = v; if (g.d.folk[v.id].gave === g.d.day && !clothes(v).length) return say(v, [TALK[v.id].roi]); openPanel('gift'); }], [v.shop ? 'Con chào ạ' : want && !g.has(want) ? 'Để mình đi kiếm' : 'Chào nhé', () => {}]);
  await menu[await say(v, lines, menu.map((m) => m[0]))][1](); prize();
}
let giftTo = null; const VIEC = { t: 'đang tập thể dục', c: 'đang câu cá', v: 'đang tưới hoa', d: 'đang đọc sách', h: 'đang hát', a: 'đang ăn', n: 'đang nằm nghỉ', s: 'đang nhặt vỏ sò' };
function awake() { return folk.filter((v) => !v.home); }

// ----- cốt truyện: bà Heron kể mở đầu từng chương, góp đồ, rồi đêm hội
async function open4() { const s = g.opening(); if (!s) return; await say(folk[0], s.open); play('win'); if (s.gift) toast(`${ITEMS[s.gift[0]].name}${s.gift[1] > 1 ? ' ×' + s.gift[1] : ''} đã vào túi`, s.gift[0]); cheer(`Chương ${g.d.tr.c}: ${s.name}`, s.steps[0].text, 'Chạm ô việc ở góc trên để xem hết'); hud(); }
async function giveAll() {
  const fix = g.broken; if (!g.gop()) return; play('win'); hud(); await say(folk[0], [fix ? 'Đủ rồi đó con! Thợ đang đợi sẵn, làm cái rụp là xong.' : 'Chừng này nấu đãi cả đảo cũng dư. Con giỏi quá!']);
  if (fix) { play('put'); await wait(260); play('put'); cheer('Bến tàu sửa xong rồi!', 'Thuyền bảo tàng và đường ra đảo lạ đã mở'); }
}
const VEO = { id: 'veo', name: 'Cicada', pitch: 1.45, yaw: 0, speed: 0, step: 0, hop: 0, talk: false, emo: '', emoT: 0 };
const LYRIC = ['Gió nồm về, sóng ru bờ cát', 'Ai nhặt vỏ sò còn ấm trong tay', 'Bến tàu cũ nay đông người tới', 'Đèn treo lên, sáng hết đêm này', 'Mình từ đâu, rồi mình đi đâu nhỉ', 'Hỏi làm chi, cứ ngồi xuống đây', 'Đảo nhỏ thôi mà lòng rộng lắm', 'Còn thương nhau, còn gió nồm bay'];
async function concert(quen = false) { // cả đảo tụ lại nghe Cicada hát; chạm màn hình để qua nhanh
  if (net) return toast('Đang có bạn chơi cùng. Đóng đảo rồi mình mở hội nhé.'); const [dx, dz] = folk[0].at, room = (x, z) => { let n = 0; for (let j = -2; j <= 5; j++) for (let i = -4; i <= 4; i++) n += g.open(x + i, z + j); return n - Math.hypot(x - dx, z - dz) * 0.3; };
  let best = null; for (let j = 2; j < 16; j++) for (let i = -12; i <= 12; i++) { const x = dx + i, z = dz + j, s = room(x, z); if (g.open(x, z) && (!best || s > best[0])) best = [s, x, z]; } const [, cx, cz] = best;
  const seats = [[-1.8, 0.1], [1.8, 0.1], [1.9, 1.5], [-2.9, 0.9], [-1.2, -1.3], [1.2, -1.3], [3, 1], [0, -1.7], [-2.5, -0.9], [2.5, -0.9], [-3.4, 2], [3.4, 2.1]].map(([i, j]) => [cx + i, cz + j]).filter((s) => free(...s));
  await fade(() => { closePanel(); stop(); show = { t: 0, beat: 0, x: cx, z: cz }; folk.forEach((v, i) => { const s = seats[i]; v.home = false; v.act = ''; v.job = '.'; v.nook = null; v.noiT = 0; v.path = []; v.mate = v.visit = null; if (s) [v.x, v.z] = s; v.yaw = Math.atan2(cx - v.x, cz - v.z); }); Object.assign(VEO, { x: cx, z: cz }); pl.x = cx - 1.2; pl.z = cz + 1.7; if (!free(pl.x, pl.z)) { pl.x = cx - 0.9; pl.z = cz + 1; } pl.yaw = pl.toYaw = Math.PI * 0.8; view.toZoom = 0.82; bugs.length = 0; view.jump = true; holiday(); hud(); });
  await say(VEO, quen ? ['Chào cả đảo! Lại là mình, Cicada đây.', 'Vẫn bài cũ, nhưng tối nay gió khác rồi nha!'] : ['Chào cả đảo! Mình là Cicada, đi đâu cũng nghe người ta nhắc tên đảo này.', 'Bài này mình viết trên thuyền, lúc thấy đèn đảo từ xa. Hát cho mọi người nghe nha!']);
  busy = true; VEO.talk = true; show.on = true; document.body.classList.add('talking'); feel(pl, 'nhay'); pl.emote.t = Infinity; let over = false; const end = new Promise((r) => { skip = () => { if (show.t > 1) { over = true; r(); } }; });
  for (const l of LYRIC) { toast('♪ ' + l); await Promise.race([wait(5100), end]); if (over) break; } skip = null; VEO.talk = show.on = false; feel(pl, 'votay'); play('clap'); for (const v of folk) { v.hop = 1; emote(v, '♥\uFE0E', 3); } await wait(1500);
  await say(VEO, quen ? ['Vui quá trời! Có món này mình đem theo, tặng đảo nè.'] : ['Cảm ơn nha! Lâu rồi mình mới hát mà thấy gió thơm vậy.', 'Tối thứ bảy nào rảnh mình ghé hát tiếp. Giữ đèn sáng cho mình nha!']);
  await fade(() => { show = null; view.folk.veo.visible = false; if (quen) [VEO.x, VEO.z] = VEO.at; view.toZoom = 1; for (const v of folk) { [v.x, v.z] = v.at; v.rest = 1; } pl.emote = null; view.jump = true; holiday(); }); if (!quen) g.tick('hoi'); g.save();
}
function sway(dt) { // nghe hát: cả đảo nhún theo nhịp
  show.t += dt; const beat = Math.floor(show.t / 0.652), now = beat !== show.beat && show.on; show.beat = beat; for (const v of [VEO, ...folk]) { v.hop = Math.max(0, v.hop - dt * 2.4); v.emoT = Math.max(0, v.emoT - dt); v.speed = 0; if (v !== VEO) v.yaw = turnTo(v.yaw, Math.atan2(show.x - v.x, show.z - v.z) + (show.on ? 0.3 * Math.sin(show.t * 4.8 + v.x) : 0), 1 - Math.exp(-dt / 0.1)); } if (now) folk.forEach((v, i) => { if ((i + beat) % 2) v.hop = 1; if ((i * 3 + beat) % 9 === 0) emote(v, '♪', 1.3); });
}
const low2 = (t) => t[0].toLowerCase() + t.slice(1);
async function receive({ id, coins }) { play('win'); hud(true); if (coins) toast(`+${coins} xu`); if (!id) return; view.hold(id); showing = id; pl.toYaw = 0; busy = true; toast(`${ITEMS[id].name} đã vào túi`, id); await wait(1500); busy = false; view.hold(null); showing = null; }
async function parting(v) { // có người đang tính dọn đi: giữ lại hay tiễn là do mình
  const i = await say(v, ['Mình nói chuyện này chút nha… Mình đang tính dọn đi nơi khác ở thử.', 'Mà thấy bạn là lại phân vân. Bạn nghĩ sao?'], ['Ở lại đi mà', 'Đi mạnh giỏi nhé', 'Để mình nghĩ đã']);
  if (i === 0) { g.stay(true); emote(v, '♥\uFE0E', 3); v.hop = 1; await say(v, ['Nghe bạn nói vậy là mình hết muốn đi luôn. Dỡ đồ ra lại thôi!']); await closer(v); } else if (i === 1) { g.stay(false); emote(v, '…', 3); await say(v, ['Ừ. Mai mình đi sớm. Cảm ơn bạn vì những ngày ở đây, mình nhớ hoài.']); }
}

// ----- hội thi: ba phút, mỗi con bắt được tính điểm theo độ quý
let mailAt = null; // lá thư đang mở
function readMail(i) { const l = g.d.thu[i]; if (!l) return; mailAt = l; const q = !l.doc ? g.open4(l) : null; g.save(); play(q ? 'win' : 'open'); if (q) { hud(true); toast(`Trong thư có ${[q.id && `${q.n > 1 ? q.n + ' ' : ''}${low(q.id)}`, q.xu && `${q.xu} xu`].filter(Boolean).join(' và ')}`, q.id || null); } drawPanel(); }
let race = null;
function startRace(F) { race = { F, t: RACE.time, pts: 0, n: 0 }; play('star'); toast(F.race === 'fish' ? 'Bắt đầu! Câu thật nhanh tay nhé.' : 'Bắt đầu! Nhẹ chân mà lẹ tay nhé.'); hud(); }
function score(id) { const k = ITEMS[id].kind; if (race?.F.race !== k) return; race.n++; race.pts += racePts(ITEMS[id].price); hud(); }
function raceStep(dt) { if (!race) return; const s = Math.ceil(race.t); race.t -= dt; if (Math.ceil(race.t) !== s) hud(); if (race.t > 0 || fish || busy || panel) return; const { F, pts, n } = race; race = null; const q = g.raced(F.race, pts); play('win'); hud(true); cheer(`${F.name}: ${pts} điểm`, `${n} con${q.coins ? `, thưởng ${q.coins} xu` : ', lượt sau ráng thêm nhé'}`, q.cup ? 'Giành được cúp, đã vào túi!' : q.best ? 'Kỷ lục mới của bạn!' : ''); }
const clothes = (v) => (guest ? [] : [...g.d.closet.filter((id) => !ITEMS[id].own && ITEMS[id].slot !== 'quan'), ...Object.values(g.d.folk[v.id].mac)]); // món có thể đưa hoặc lấy lại
const upper = (t) => t.replace(/^./u, (c) => c.toUpperCase());
async function wearIt(v, id) { // đưa đồ cho mặc luôn, hoặc lấy lại món đang mặc
  const slot = ITEMS[id].slot; if (g.d.folk[v.id].mac[slot] === id) { g.unfit(v.id, slot); view.suit(v.id); play('pick'); toast(`${ITEMS[id].name} đã về lại tủ đồ`, id); return; }
  if (!g.fit(v.id, id)) return; view.dress(g.d.look); view.suit(v.id); v.hop = 1; play('win'); view.burst(v.x, 1.5, v.z, 14, { up: 1.4, size: 0.08 }); emote(v, '♥\uFE0E', 3); await say(v, [upper(TALK[v.id].mac.replace('{x}', low(id)))]); await closer(v);
}
const worn = () => { const { mu, ao, quan, phu } = g.d.look; return [mu, ao, quan, phu].join(); };
async function chat(v) { // mỗi lần một chuyện: khen đồ mới, nhắc tới nhà cửa, hoặc kể chuyện theo độ thân
  const s = g.d.folk[v.id], T = TALK[v.id], now = worn(), old = s.saw.split(','), fresh = s.saw && now.split(',').find((id, i) => id && id !== old[i]); g.chat(v.id); s.saw = now; g.save();
  const n = g.d.room.length; if (fresh) { emote(v, '♪'); await say(v, [pickOne(T.khen).replace('{x}', low(fresh)).replace(/^./u, (c) => c.toUpperCase())]); }
  else if (!guest && Object.values(s.mac).length && Math.random() < 0.2) await say(v, [upper(T.mac.replace('{x}', low(pickOne(Object.values(s.mac)))))]);
  else if (n > 3 && Math.random() < 0.18) await say(v, [T.nha.replace('{n}', n)]);
  else {
    const pool = T.chat.filter((c) => c.lv <= s.lv), c = pool[v.turn = ((v.turn ?? Math.floor(Math.random() * pool.length)) + 1) % pool.length];
    if (c.q) { const i = await say(v, [c.q], c.a.map((a) => a[0])); emote(v, '♪'); await say(v, [c.a[i][1]]); } else await say(v, c.t);
  }
  const ct = !guest && g.teach(v.id); if (ct) { v.hop = 1; await say(v, [pickOne(['À, mình mới nghĩ ra cách làm {x}. Chỉ bạn luôn nè, dễ ợt!', 'Bữa trước mình tự đóng {x}, ai cũng khen. Để mình vẽ lại cách làm cho.', 'Bạn khéo tay mà, thử làm {x} coi. Mình ghi ra giấy rồi đây.']).replace('{x}', low(ct))]); learned(ct); }
  await closer(v);
}
async function gave(v, id) { // tặng quà: thích hay không tùy từng người
  const like = g.gift(v.id, id); if (like === null) return; hud(); v.hop = like ? 1 : 0; play(like ? 'win' : 'pick'); if (like) view.burst(v.x, 1.5, v.z, like * 8, { up: 1.4, size: 0.08 }); emote(v, ['…', '♪', '♥\uFE0E'][like], 3);
  await say(v, [TALK[v.id].qua[like]]); await closer(v);
}
async function closer(v) { // vừa thân thêm một bậc
  for (let r; (r = g.levelUp(v.id));) {
    v.hop = 1; await say(v, [TALK[v.id].len[r.lv - 1]]); play('win'); hud(true); emote(v, '♥\uFE0E', 3);
    if (r.id) { view.hold(r.id); showing = r.id; pl.toYaw = 0; busy = true; toast(`${ITEMS[r.id].name}${ITEMS[r.id].kind === 'wear' ? ' đã vào tủ đồ' : ' đã vào túi'}`, r.id); await wait(1600); busy = false; view.hold(null); showing = null; } else toast(`+${r.coins.toLocaleString('vi-VN')} xu`);
    toast(`${v.name} giờ là: ${LEVEL[r.lv]}`);
  }
}
async function help(v, want) {
  const r = g.give(v.id); if (!r) return; v.hop = 1; play('win'); hud(true); toast(`+${r.pay} xu`);
  await say(v, [pickOne(['Trời ơi, đúng cái mình cần luôn! Cảm ơn nha.', 'Đẹp quá chừng! Cầm chút xu này cho vui nha.', 'Biết ngay là nhờ đúng người mà!']), ...(r.gift ? [`Bạn giúp nhiều quá, nên có món này tặng bạn: ${low(r.gift)}. Tự tay làm đó!`] : [])]);
  if (r.gift) { view.hold(r.gift); showing = r.gift; pl.toYaw = 0; play('win'); await wait(1500); view.hold(null); showing = null; }
  await closer(v);
}
let showing = null;

// ----- vào nhà, trang trí
async function fade(fn) { busy = true; $('fade').classList.add('on'); play('door'); await wait(230); fn(); await wait(60); $('fade').classList.remove('on'); busy = false; }
function atDoor() { const [x, z] = g.rm().door; pl.x = x; pl.z = z; pl.yaw = pl.toYaw = Math.PI; stop(); }
function indoors() { place = 'in'; hall = null; g.at = 0; view.showHall(null); atDoor(); view.refreshRoom(); view.setPlace('in'); bellT = Math.min(bellT, 1e9) > 1e8 ? bellT : 18 + Math.random() * 20; }
function enterHome() { fade(() => { indoors(); hud(); }); }
function goRoom(p) { const back = p < g.at; fade(() => { g.at = p; atDoor(); if (back) { [pl.x, pl.z] = g.rm().next; pl.yaw = pl.toYaw = -Math.PI / 2; } view.refreshRoom(); view.jump = true; if (khach) { const n = khach.seen; usher(khach.real); khach.seen = n; } }); }
async function leaveHome() { if (khach && !hall) await seeOff(); fade(() => { place = 'out'; [pl.x, pl.z] = hall ? [g.isle.dock.x, g.isle.dock.y1 - 1] : [home.door[0], home.door[1] + 0.2]; hall = null; view.showHall(null); pl.yaw = pl.toYaw = 0; stop(); view.setPlace('out'); hud(); }); }
function startEdit() { if (place === 'out') return startYard(); atDoor(); edit = { f: null, drag: null }; openPanel('edit'); }

// ----- trang trí ngoài vườn: bày đồ, lát đường, đào nước, đắp đồi. Kéo tay trên đất trống thì vẫn đi lại được
let yard = null; // tab: do | lat | dao; tool: mã trong BRUSH, null là đi lại
const stand = () => [pl, ...folk.filter((v) => !v.home), ...[...crew.values()].filter((c) => !c.in)].map((q) => [Math.round(q.x), Math.round(q.z)]);
function startYard() { yard = { tab: 'do', tool: null, f: null, drag: null }; openPanel('yard'); }
function pickOut(f) { yard.f = view.holding = f; if (f) view.aim(f.x, f.y, ...size(f)); else view.aim(); drawPanel(); }
function outAt(sx, sy) { const p = view.ground(sx, sy); if (!p) return null; const [x, y] = p.map(Math.round), on = g.d.san.filter((f) => g.covers(f, x, y)).sort((a, b) => !!ITEMS[a.id].flat - !!ITEMS[b.id].flat)[0]; if (on) return on;
  let best = null, bd = 34; for (const f of g.d.san) { const [w, d] = size(f), q = view.screen(f.x + (w - 1) / 2, ITEMS[f.id].flat ? 0 : 0.5, f.y + (d - 1) / 2), s = Math.hypot(q[0] - sx, q[1] - sy); if (s < bd) { bd = s; best = f; } } return best; }
function reroute() { census(); for (const p of pets.values()) p.path = []; banks(); }
function paint(e) {
  const p = view.ground(e.clientX, e.clientY); if (!p) return; const [x, y] = p.map(Math.round), d = yard.drag; if (d.x === x && d.y === y) return; d.x = x; d.y = y; view.aim(x, y);
  const why = g.brush(x, y, yard.tool, stand()); if (why === null) { d.did = true; play(yard.tool === 5 || yard.tool === 6 ? 'plop' : 'plant'); view.burst(x, 0.05, y, 5, { up: 1 }); hud(); } else if (why && why !== d.why) { d.why = why; play('miss'); toast(why); }
}
const cham = { t: 0, x: 0, y: 0 }; function twice(e) { const t = performance.now(), two = t - cham.t < 350 && Math.hypot(e.clientX - cham.x, e.clientY - cham.y) < 40; Object.assign(cham, { t: two ? 0 : t, x: e.clientX, y: e.clientY }); return two; }
function settle() { const f = (edit ?? yard)?.f; if (!f) return false; play('put'); edit ? selectF(null) : pickOut(null); toast(f.v ? 'Nhà đã nằm đúng chỗ mới.' : `Đã đặt ${low(f.id)}.`, f.v ? undefined : f.id); return true; } // chốt món đang cầm
function onIt(f, e) { // chạm trúng thân món đang cầm, kể cả phần cao phía trên
  const [w, d] = size(f), x = f.x + (w - 1) / 2, z = f.y + (d - 1) / 2, [ax, ay] = view.screen(x, 0, z), [, by] = view.screen(x, f.v ? 1.5 : view.topOf(f.id), z); return Math.hypot(e.clientX - ax, e.clientY - clamp(e.clientY, by, ay)) < 26;
}
function hop(sx, sy) { // chạm chỗ nào, món đang cầm dời tới đó. Cả căn nhà thì chỉ kéo, lỡ tay là đi xa
  const o = edit ?? yard, f = o.f, p = view.ground(sx, sy); if (!f || f.v || !p) return; const [w, d] = size(f), x = Math.round(p[0] - (w - 1) / 2), y = Math.round(p[1] - (d - 1) / 2); if (x === f.x && y === f.y) return;
  if (edit ? g.move(f, x, y) : g.moveOut(f, x, y, stand())) { play('put'); if (edit) view.refreshRoom(f); else { view.aim(x, y, w, d); reroute(); } } else { cham.t = 0; play('miss'); toast('Chỗ đó không đặt được.'); }
}
function yardDown(e) { // trả về true nếu cú chạm này là để trang trí
  if (yard.tab !== 'do' && yard.tool !== null) { if (yard.drag) return true; yard.drag = { id: e.pointerId }; canvas.setPointerCapture(e.pointerId); paint(e); return true; }
  const f = yard.tab !== 'do' ? null : yard.f && onIt(yard.f, e) ? yard.f : outAt(e.clientX, e.clientY); if (!f) return false; if (f !== yard.f) { play('tap'); pickOut(f); } const p = view.ground(e.clientX, e.clientY); yard.drag = { id: e.pointerId, dx: p ? p[0] - f.x : 0, dz: p ? p[1] - f.y : 0 }; canvas.setPointerCapture(e.pointerId); return true;
}
function yardMove(e) {
  if (yard.tab !== 'do') return paint(e); const p = view.ground(e.clientX, e.clientY), f = yard.f, d = yard.drag; if (!p || !f) return;
  const x = Math.round(p[0] - d.dx), y = Math.round(p[1] - d.dz); if ((x !== f.x || y !== f.y) && g.moveOut(f, x, y, stand())) { play('put'); view.aim(x, y, ...size(f)); reroute(); }
}
function yardUp() { if (yard.drag.did) { g.save(); reroute(); } yard.drag = null; if (yard.tab !== 'do') view.aim(); }
function selectF(f) { edit.f = f; view.refreshRoom(f); drawPanel(); }
function furnAt(sx, sy) {
  const p = view.ground(sx, sy); let best = null, bd = 44;
  for (const f of g.d.room) { if (f.p !== g.at) continue; const [w, d] = size(f), cx = f.x + (w - 1) / 2, cz = f.y + (d - 1) / 2, flat = ITEMS[f.id].flat, [x, y] = view.screen(cx, flat ? 0 : 0.5, cz), on = p && Math.abs(p[0] - cx) < w / 2 && Math.abs(p[1] - cz) < d / 2, s = (on ? 0 : Math.hypot(x - sx, y - sy)) + (flat ? 30 : 0); if (s < bd) { bd = s; best = f; } }
  return best;
}

// ----- bảng bên phải
const icon = (id, n = '') => `<span class="ico" style="${view.iconAt(id)}">${n ? `<em>${n}</em>` : ''}</span>`;
let sel = null, part = 'mu', page = 'fish', note = '', petSel = 'ga';
const DRESS = ['wear', 'try'];
function pose() { const on = DRESS.includes(panel); view.toClose = on ? 1 : 0; if (on) pl.toYaw = 0; view.dress(g.d.look); } // mở tủ đồ thì máy quay lại gần, người chơi quay mặt ra
let lot = {}; const lotSum = () => Object.entries(lot).reduce(([n, c], [id, k]) => [n + k, c + g.price(id) * k], [0, 0]), spare = () => sorted((i, id) => !['furn', 'khoai', 'seed'].includes(i.kind) && !(i.kind in SHOW && !g.d.mus.includes(id))); // lot: các món đang chọn để bán; spare: món bán đi không tiếc
function openPanel(name) { calmDown(); panel = name; sel = null; lot = {}; pose(); stop(); play('open'); view.toSide = 0.46; $('panel').hidden = false; document.body.classList.add('paneled'); drawPanel(); hud(); }
function closePanel() { if (g.grew) { cheer('Tiệm của Waffles lên đời!', g.grew.name, 'Từ nay bày nhiều hàng hơn'); g.grew = null; } if (!panel) return; if (edit) { edit = null; view.refreshRoom(); } if (yard) { if (yard.drag) yardUp(); yard = view.holding = null; view.aim(); stop(); } panel = null; pose(); view.toSide = 0; $('panel').hidden = true; document.body.classList.remove('paneled'); play('close'); hud(); prize(); }
const KINDS = ['fish', 'bug', 'lan', 'relic', 'tranh', 'mat', 'goods', 'fruit', 'flower', 'seed', 'shell', 'khoai', 'furn', 'junk'], sorted = (f = () => true) => Object.keys(g.d.bag).filter((id) => f(ITEMS[id], id)).sort((a, b) => KINDS.indexOf(ITEMS[a].kind) - KINDS.indexOf(ITEMS[b].kind));
const grid = (ids, badge = (id) => (g.has(id) > 1 ? g.has(id) : '')) => `<div class="grid">${ids.map((id) => `<button class="cell" data-id="${id}" aria-pressed="${panel === 'sell' ? id in lot : id === sel}" aria-label="${ITEMS[id].name}">${icon(id, badge(id))}</button>`).join('')}</div>`;
const none = (t) => `<p class="none">${t}</p>`;
const tabs = (list) => `<nav>${list.map(([k, t]) => `<button data-tab="${k}" aria-selected="${k === panel}">${t}</button>`).join('')}</nav>`;
const hours = ([a, b]) => (b - a === 24 ? 'cả ngày' : `${a} giờ đến ${b} giờ`);
function chart() { // giá khoai từng buổi từ sáng Chủ nhật tới giờ
  const n = g.half(), v = Array.from({ length: n + 1 }, (_, i) => g.market(n - i)), top = Math.max(150, ...v), at = (p, i) => `${(12 + i * 20).toFixed(0)},${(50 - p / top * 42).toFixed(1)}`, [x, y] = at(v[n], n).split(',');
  return `<svg class="gia" viewBox="0 0 284 66" role="img" aria-label="Giá khoai tuần này: ${v.join(', ')}"><path d="M12 50H272" stroke="var(--giay2)" stroke-width="2"/><polyline points="${v.map(at).join(' ')}" fill="none" stroke="var(--san)" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"/><circle cx="${x}" cy="${y}" r="5" fill="var(--san)"/>${['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'].map((t, i) => `<text x="${22 + i * 40}" y="63">${t}</text>`).join('')}</svg>`;
}
function drawPanel() {
  const p = $('panel'), y = p.querySelector('.scroll')?.scrollTop ?? 0; let head = '', body = '', foot = ''; if (sel && !(['buy', 'book', 'try', 'craft', 'tranh'].includes(panel) ? ITEMS[sel] : g.has(sel) || (panel === 'gift' && clothes(giftTo).includes(sel)))) sel = null; const it = sel && ITEMS[sel];
  if (['bag', 'wear', 'book', 'pals'].includes(panel)) head = tabs([['bag', 'Túi'], ['wear', 'Tủ đồ'], ['book', 'Sổ'], ['pals', 'Bạn bè']]); else if (panel === 'set') head = '<h2>Cài đặt</h2>'; else if (panel === 'thu') head = `<h2>${mailAt ? 'Thư' : 'Hòm thư'}</h2>`; else if (['sell', 'buy', 'nha'].includes(panel)) head = tabs([['sell', 'Bán'], ['buy', 'Mua'], ...(guest || !g.can('nha') ? [] : [['nha', 'Xây nhà']])]); else if (panel === 'tranh') head = '<h2>Tranh của Marlowe</h2>'; else if (panel === 'try' && ganh) head = '<h2>Gánh hàng của Bramble</h2>'; else if (panel === 'try') head = tabs([['try', 'Hàng mới'], ['wear', 'Tủ đồ của con']]); else if (panel === 'gift') head = `<h2>Tặng ${giftTo.name}</h2>`; else if (['task', 'sao', 'pet'].includes(panel)) head = tabs([['task', 'Nhiệm vụ'], ...(guest || wild ? [] : [['sao', 'Đảo']]), ['pet', 'Thú nuôi']]); else if (panel === 'craft') head = tabs([['bag', 'Túi'], ['craft', 'Chế đồ']]); else if (panel === 'mus') head = '<h2>Tặng bảo tàng</h2>'; else if (panel === 'emote') head = '<h2>Biểu cảm</h2>'; else if (panel === 'friend') head = '<h2>Chơi cùng bạn</h2>'; else head = '<h2>Trang trí nhà</h2>';
  if (panel === 'bag') {
    const ids = sorted(); body = `${g.can('che') ? `<div class="chips"><button data-tab="craft">Chế đồ${of('furn').some((id) => g.canMake(id)) ? ' ●' : ''}</button></div>` : ''}${ids.length ? grid(ids) : none('Túi còn trống. Rung cây, câu cá, bắt bọ hoặc nhặt vỏ sò ngoài bãi nhé.')}`;
    if (it) foot = info(sel, it.kind === 'furn' ? (place === 'in' ? 'Bấm “Trang trí” để đặt món này.' : 'Vào nhà mái đỏ rồi bấm “Trang trí” để đặt.') : `Bán được ${g.price(sel)} xu${it.kind === 'mat' ? ', hoặc để chế đồ' : it.kind in SHOW && !g.d.mus.includes(sel) ? ', bảo tàng chưa có' : ''}`, ['fruit', 'seed', 'flower'].includes(it.kind) ? '<button class="main" data-do="plant">Trồng</button>' : '');
  } else if (panel === 'thu') {
    const who = (l) => FOLK.find((v) => v.id === l.v).name, day = (l) => l.ngay.split('-').slice(1).reverse().map(Number).join('/');
    if (mailAt) { const l = mailAt; body = `<div class="la"><p>Gửi ${g.d.name || 'bạn'},</p><p>${g.words(l)}</p><p>${who(l)}<small>${day(l)}</small></p></div>${l.tl ? `<p class="hint">Bạn đã trả lời: “${DAP[l.tl - 1]}”</p>` : l.k === 'dap' ? '' : `<h3>Viết trả lời</h3><div class="chips">${DAP.map((t, i) => `<button data-dap="${i + 1}">${t}</button>`).join('')}</div>`}`; foot = '<div></div><div class="do"><button class="main" data-do="thuLai">Xem thư khác</button></div>'; }
    else body = g.d.thu.map((l, i) => `<button class="pal thu" data-thu="${i}">${icon('anh' + l.v)}<div><b>${who(l)}</b><small>${l.doc ? g.words(l).slice(0, 34) + '…' : l.id || l.xu ? 'Thư mới, có quà kèm theo' : 'Thư mới'}</small></div><small>${day(l)}</small></button>`).join('');
  } else if (panel === 'book') {
    const ids = of(page), n = ids.filter((id) => g.d.book[id]?.[0]).length; if (!ids.includes(sel)) sel = ids[0]; const b = g.d.book[sel]?.[0] ? g.d.book[sel] : null;
    body = `<div class="chips">${Object.entries(SHOW).map(([k, t]) => `<button data-page="${k}" aria-pressed="${k === page}">${t}</button>`).join('')}</div><div class="grid">${ids.map((id) => `<button class="cell ${g.d.book[id]?.[0] ? '' : 'dark'}" data-id="${id}" aria-pressed="${id === sel}" aria-label="${g.d.book[id]?.[0] ? ITEMS[id].name : 'Chưa gặp'}">${icon(id, g.d.mus.includes(id) ? '✓' : '')}</button>`).join('')}</div>`;
    const f = ITEMS[sel]; foot = info(sel, page === 'tranh' ? (f.soi ? `Bản thật: ${f.soi}.` : 'Bức này không ai chép nổi.') : page === 'relic' ? (b ? `${f.note} Đã đào ${b[0]} món.` : 'Đào ở chỗ đất có dấu chéo') : `${upper(about1(f))}${b ? `. Đã bắt ${b[0]} con, to nhất ${b[1]} cm` : ''}`, `<span class="count">${n}/${ids.length}</span>`, b || page === 'tranh' ? f.name : 'Chưa gặp bao giờ');
  } else if (panel === 'craft') {
    const all = of('furn').filter((id) => ITEMS[id].make), ids = all.filter((id) => g.knows(id)).sort((a, b) => g.canMake(b) - g.canMake(a)); sel ??= ids[0]; const ok = g.canMake(sel); body = `<p class="hint">Biết ${ids.length}/${all.length} cách làm. ${ids.length < all.length ? 'Cách mới nằm trong chai trôi vào bãi, hộp quà dưới diều, hoặc người quen chỉ cho. ' : ''}Rung cây ra gỗ với tre, gõ đá ra đá cuội, đất sét, quặng sắt.</p>${grid(ids, (id) => (g.canMake(id) ? '✓' : ''))}`;
    foot = info(sel, Object.entries(ITEMS[sel].make).map(([k, n]) => `${ITEMS[k].name} ${Math.min(g.has(k), n)}/${n}`).join(', '), `<button class="main" data-do="craft" ${ok ? '' : 'disabled'}>${ok ? 'Chế ngay' : 'Còn thiếu'}</button>`);
  } else if (panel === 'tranh') {
    const L = g.gallery, mua = g.bought; sel ??= L.find((e) => !mua.includes(e.id)).id; const e = L.find((q) => q.id === sel), f = ITEMS[sel], off = mua.includes(sel) || mua.length >= RULE.mua || g.d.coins < RULE.tranh;
    body = `<div class="xem"><div>${L.map((q) => `<button data-id="${q.id}" aria-pressed="${q.id === sel}" aria-label="${ITEMS[q.id].name}" ${mua.includes(q.id) ? 'class="ban"' : ''}>${svg(q.id, q.gia)}</button>`).join('')}</div><div class="to">${svg(sel, e.gia)}</div></div><p class="hint"><b>Sổ của Professor Moss:</b> ${f.soi ? `bản thật thì ${f.soi}.` : 'bức này không ai chép nổi.'}${g.d.mus.includes(sel) ? ' Bảo tàng có rồi.' : ''}</p>`;
    foot = `<div><b>${f.name}</b><small>${f.by} vẽ. ${RULE.tranh.toLocaleString('vi-VN')} xu, còn mua được ${RULE.mua - mua.length} bức</small></div><div class="do"><button class="main" data-do="art" ${off ? 'disabled' : ''}>${mua.includes(sel) ? 'Đã mua' : g.d.coins < RULE.tranh ? 'Chưa đủ xu' : 'Mua'}</button></div>`;
  } else if (panel === 'mus') {
    const ids = gifts(); body = ids.length ? grid(ids, () => '') : none('Hết món bảo tàng còn thiếu rồi. Đi tìm thêm nhé.'); if (it) foot = info(sel, 'Tặng rồi thì để lại đây luôn, được 50 xu', '<button class="main" data-do="donate">Tặng</button>');
  } else if (panel === 'wear') {
    const slot = part, look = g.d.look, sw = (k, list) => `<div class="dots">${list.map((c, i) => `<button data-look="${k}" data-v="${i}" aria-pressed="${look[k] === i}" aria-label="Màu ${i + 1}" style="--c:${c}"></button>`).join('')}</div>`;
    body = `<div class="chips">${Object.entries({ ...SLOTS, toc: 'Tóc', mat: 'Mặt' }).map(([k, t]) => `<button data-part="${k}" aria-pressed="${k === slot}">${t}</button>`).join('')}</div>`;
    if (slot === 'toc') body += `<div class="chips soft">${HAIRS.map((t, i) => `<button data-look="toc" data-v="${i}" aria-pressed="${look.toc === i}">${t}</button>`).join('')}</div><h3>Màu tóc</h3>${sw('mau', HAIR)}`;
    else if (slot === 'mat') body += `<h3>Màu da</h3>${sw('da', SKIN)}<h3>Màu mắt</h3>${sw('mat', EYES)}`;
    else body += `<div class="grid">${slot === 'mu' || slot === 'phu' ? `<button class="cell bare" data-wear="" aria-pressed="${!look[slot]}">Không</button>` : ''}${g.d.closet.filter((id) => ITEMS[id].slot === slot).map((id) => `<button class="cell" data-wear="${id}" aria-pressed="${look[slot] === id}" aria-label="${ITEMS[id].name}">${icon(id)}</button>`).join('')}</div>`;
    if (SLOTS[slot]) foot = `<div><b>${look[slot] ? ITEMS[look[slot]].name : 'Để trống'}</b><small>${g.d.closet.length} món trong tủ. Mua thêm ở sạp vải Miss Velvet.</small></div>`;
  } else if (panel === 'try') {
    const mine = (id) => g.d.closet.includes(id); body = `<h3>Hôm nay có</h3>${grid(ganh ? g.ganh : g.wears, (id) => (mine(id) ? '✓' : ITEMS[id].buy))}<p class="hint">Chạm để mặc thử. ${ganh ? 'Hàng này Miss Velvet không có.' : 'Mai cô đổi hàng khác.'}</p>`;
    if (it) foot = info(sel, mine(sel) ? 'Đã có trong tủ' : `${SLOTS[it.slot]}, ${it.buy} xu`, mine(sel) ? '' : `<button class="main" data-do="buy" ${g.d.coins < it.buy ? 'disabled' : ''}>${g.d.coins < it.buy ? 'Chưa đủ xu' : 'Mua'}</button>`);
  } else if (panel === 'gift') {
    const v = giftTo, done = g.d.folk[v.id].gave === g.d.day, ids = done ? [] : sorted((i, id) => !id.startsWith('anh')), mac = Object.values(g.d.folk[v.id].mac), mine = clothes(v).filter((id) => !mac.includes(id));
    body = ids.length ? grid(ids) : none(done ? `Hôm nay tặng ${v.name} rồi, mai tặng tiếp nhé.` : 'Túi trống trơn. Kiếm món gì hay hay rồi quay lại nhé.');
    if (mac.length && !guest) body += `<h3>${v.name} đang mặc</h3>${grid(mac, () => '')}`; if (mine.length) body += `<h3>Đồ trong tủ, đưa là mặc luôn</h3>${grid(mine, () => '')}`;
    if (it) foot = it.kind === 'wear' ? info(sel, mac.includes(sel) ? `${v.name} đang mặc món này` : `${SLOTS[it.slot]}, lấy lại lúc nào cũng được`, `<button class="main" data-do="gift">${mac.includes(sel) ? 'Lấy lại' : 'Đưa mặc'}</button>`) : info(sel, 'Mỗi ngày tặng mỗi người một món', '<button class="main" data-do="gift">Tặng</button>');
  } else if (panel === 'pals') {
    body = folk.map((v) => { const s = g.d.folk[v.id], a = RULE.levels[s.lv], b = RULE.levels[s.lv + 1], w = b ? clamp((s.pt - a) / (b - a), 0.04, 1) : 1; return `<div class="pal">${icon('anh' + v.id)}<div><b>${v.name}</b><small>${NEP[v.id] ? `${NEP[v.id].tinh} · ${v.home ? 'đang ngủ' : VIEC[v.act] ?? 'đang đi dạo'}<br>` : ''}${LEVEL[s.lv]}${s.chat === g.d.day ? ' · đã trò chuyện' : ''}${s.gave === g.d.day ? ' · đã tặng quà' : ''}${g.party(v.id) ? ' · hôm nay sinh nhật!' : ` · sinh nhật ${v.sn[1]}/${v.sn[0]}`}</small><i style="--w:${Math.round(w * 100)}%"></i><small>Thích ${v.like.map((k) => ({ fish: 'cá', fruit: 'trái cây', flower: 'hoa', shell: 'vỏ sò', seed: 'hạt giống', junk: 'đồ lạ', bug: 'bọ', relic: 'đồ cổ', mat: 'vật liệu', lan: 'đồ biển' })[k]).join(', ')}</small></div></div>`; }).join('');
  } else if (panel === 'task') {
    const r = g.rank, T = g.d.task, left = RULE.daily - g.today, bar = (a, b) => `<i style="--w:${Math.round(clamp(a / b, 0, 1) * 100)}%"></i>`;
    body = `<div class="pal lv"><em>${r.lv}</em><div><b>Cấp đảo ${r.lv}</b>${bar(r.xp, r.need)}<small>${r.lv < RULE.top ? `Còn ${r.need - r.xp} điểm nữa lên cấp ${r.lv + 1}` : 'Cấp cao nhất rồi!'}</small></div></div>${guest || wild || !g.chapter ? '' : story()}
      <h3>${left > 0 ? `${left} việc nữa hôm nay còn được thưởng gấp đôi` : `Đủ việc hôm nay rồi, làm thêm vẫn có thưởng`}${T.run > 1 ? ` · Chuỗi ${T.run} ngày` : ''}</h3>${T.list.map((q) => `<div class="job"><div><b>${job(q)}</b>${bar(q.c, q.n)}<small>${q.c}/${q.n} · thưởng ${g.prizeOf(q)} xu</small></div>${q.c >= q.n ? `<button class="main" data-claim="${q.k}">Nhận</button>` : `<button data-swap="${q.k}">Đổi việc</button>`}</div>`).join('')}`;
  } else if (panel === 'sao') {
    const s = stars(g); body = `<div class="pal sao"><span>${'★'.repeat(s.n)}<s>${'★'.repeat(5 - s.n)}</s></span><div><b>${s.pts} điểm</b><small>${s.next ? `Còn ${s.next - s.pts} điểm nữa lên ${s.n + 1} sao` : 'Đảo đẹp nhất vùng rồi!'}</small></div></div><div class="job"><div><b>Cả đảo góp ý</b><small>${s.next ? s.tip : 'Không còn gì để chê. Ngồi xuống uống trà thôi!'}</small></div></div>${s.parts.map((p) => `<div class="mat"><b>${p.name}</b><i style="--w:${Math.round(p.v * 100)}%"></i><small>${Math.min(p.at, p.top)}/${p.top}</small></div>`).join('')}`;
  } else if (panel === 'pet') {
    const lv = g.rank.lv, P = PETS[petSel], q = g.pet(petSel), h = q && g.hearts(q), foods = q ? g.food(q) : []; const eats = P.eat.map((k) => ({ fish: 'cá', fruit: 'trái cây', seed: 'hạt giống', shell: 'vỏ sò', khoai: 'khoai mật' })[k]).join(', ');
    body = `<div class="grid herd">${Object.keys(PETS).map((id) => `<button class="cell ${g.pet(id) || lv >= PETS[id].lv ? '' : 'dark'}" data-pet="${id}" aria-pressed="${id === petSel}" aria-label="${PETS[id].name}">${icon('pet:' + id)}</button>`).join('')}</div>`;
    if (!q) { const ok = lv >= P.lv, rich = g.d.coins >= P.buy; body += `<h3>${P.name}</h3><p class="hint">Thích ăn ${eats}. Ăn no sẽ kiếm ${low(P.make)} về tặng.</p>`; foot = `<div><b>${P.name}</b><small>${ok ? (P.buy ? `${P.buy.toLocaleString('vi-VN')} xu` : 'Tặng bạn đó') : `Lên cấp đảo ${P.lv} là đón được`}</small></div>${ok ? `<div class="do"><button class="main" data-do="adopt" ${rich ? '' : 'disabled'}>${rich ? 'Đón về nhà' : 'Chưa đủ xu'}</button></div>` : ''}`; }
    else {
      const wait = q.at && !g.ready(q) ? q.at + RULE.make - now().getTime() : 0;
      body += `<div class="job"><div><b>${q.name}</b><span class="tim">${'♥\uFE0E'.repeat(h)}<s>${'♥\uFE0E'.repeat(5 - h)}</s></span><small>${g.ready(q) ? 'Có quà cho bạn nè!' : wait ? `Ăn no rồi, khoảng ${mins(wait)} nữa có quà` : g.hungry(q) ? 'Đang đói bụng' : 'No nê, mai lại cho ăn nhé'}</small></div></div>`;
      if (g.hungry(q)) body += foods.length ? `<h3>Chạm một món để cho ăn</h3><div class="grid">${foods.map((id) => `<button class="cell" data-feed="${id}" aria-label="${ITEMS[id].name}">${icon(id, g.has(id))}</button>`).join('')}</div>` : `<p class="hint">Trong túi chưa có món bé thích: ${eats}.</p>`;
      body += `<div class="opts"><label>Đặt tên cho bé<input id="petName" maxlength="12" autocomplete="off" value="${q.name}"></label></div>`; // tên đã lọc ký tự HTML trong nick()
      foot = `<div><b>${P.name}</b><small>${h < 4 ? 'Đủ 4 tim thì quà gấp đôi' : 'Quà gấp đôi mỗi lần'}</small></div><div class="do">${g.ready(q) ? '<button class="main" data-do="gather">Nhận quà</button>' : ''}<button data-do="buddy">${g.d.buddy === petSel ? 'Cho ở nhà' : 'Dẫn theo'}</button></div>`;
    }
  } else if (panel === 'set') {
    body = `<div class="sets"><button class="main" data-do="home">${guest || wild ? 'Về đảo nhà' : 'Về trang chủ'}</button>${guest || wild || !cloud.on ? '' : `<button data-do="acc">${cloud.me ? 'Tài khoản' : 'Đăng nhập'}</button>`}${wild ? '' : '<button data-do="friend">Chơi cùng bạn</button>'}<button data-do="sound">Âm thanh: ${g.d.sound ? 'Bật' : 'Tắt'}</button>${g.d.sound ? `<button data-do="vol">Âm lượng: ${['', 'Nhỏ', 'Vừa', 'To'][g.d.vol]}</button><button data-do="music">Nhạc nền: ${g.d.music ? 'Bật' : 'Tắt'}</button>` : ''}${document.documentElement.requestFullscreen ? `<button data-do="full">${document.fullscreenElement ? 'Thoát toàn màn hình' : 'Toàn màn hình'}</button>` : ''}${canApp() ? '<button data-do="app">Cài như một app</button>' : ''}<label class="sn">Sinh nhật bạn <select id="snD" aria-label="Ngày sinh"><option value="0">ngày</option>${Array.from({ length: 31 }, (_, i) => `<option ${g.d.sn?.[1] === i + 1 ? 'selected' : ''}>${i + 1}</option>`).join('')}</select><select id="snM" aria-label="Tháng sinh"><option value="0">tháng</option>${Array.from({ length: 12 }, (_, i) => `<option ${g.d.sn?.[0] === i + 1 ? 'selected' : ''}>${i + 1}</option>`).join('')}</select></label><button data-do="hinh">Hình: ${HINH[may.m]}</button><button data-do="khung">Khung hình: ${may.f ? '60' : 'tối đa 120'}</button><button data-do="meter">Số đo máy: ${stats ? 'Bật' : 'Tắt'}</button><p>${cloud.me?.rt ? 'Đảo tự lưu trên máy này và lên tài khoản của bạn.' : 'Tiến trình tự lưu trong trình duyệt của máy này. Xóa dữ liệu trang web thì đảo cũng mất.'}</p>${g.ok ? '' : '<p class="bad">Trình duyệt đang chặn lưu. Tắt chế độ ẩn danh rồi mở lại để giữ tiến trình.</p>'}</div>`;
  } else if (panel === 'emote') {
    body = `<button class="main anh" data-do="anh">Chụp ảnh</button>${net && crew.size ? `<h3>Nói với bạn</h3><div class="chips">${PHRASES.map((t, i) => `<button data-say="${i}">${t}</button>`).join('')}</div><h3>Làm điệu bộ</h3>` : ''}<div class="chips">${Object.entries(EMOTES).map(([k, e]) => `<button data-emote="${k}">${e.name}</button>`).join('')}</div>`;
  } else if (panel === 'friend') {
    const list = crew.size ? `<h3>Đang có mặt</h3><p>${[...crew.values()].map((c) => c.name).join(', ')}</p>` : ''; // tên đã lọc ký tự HTML trong nick()
    if (guest) body = `<div class="opts">${list}<p>Bạn đang ở đảo ${crew.get(0)?.name ?? ''}. Rung cây, nhặt vỏ sò, câu cá thoải mái, đồ kiếm được mang về túi của mình.</p><button class="main" data-do="home">Về đảo nhà</button></div>`;
    else if (net) body = `<div class="opts"><p>Mã đảo của bạn</p><b class="code">${net.code}</b><button class="main" data-do="send">Gửi cho bạn</button>${list || '<p>Chưa có ai tới. Giữ game mở trong lúc đợi nhé, tối đa 3 người.</p>'}<button data-do="shut">Đóng đảo</button></div>`;
    else body = `<div class="opts"><label>Tên của bạn<input id="myName" maxlength="12" autocomplete="off" value="${g.d.name}"></label><button class="main" data-do="open" ${note.endsWith('…') ? 'disabled' : ''}>Mở đảo đón bạn</button>${note ? `<p class="${note.endsWith('…') ? '' : 'bad'}">${note}</p>` : ''}<button data-do="visit">Sang đảo bạn</button><p>Hai máy nối thẳng với nhau nên có thể biết địa chỉ mạng của nhau. Chỉ đưa mã cho người quen nhé.</p></div>`;
  } else if (panel === 'sell') {
    const ids = sorted(), easy = spare(), full = easy.length && easy.every((id) => lot[id] === g.has(id)); for (const id in lot) { lot[id] = Math.min(lot[id], g.has(id)); if (!lot[id]) delete lot[id]; } body = `<p class="hint hot">${icon(g.hot)}<span>Bữa nay bà mua <b>${low(g.hot)}</b> giá gấp đôi!</span></p>${g.has('khoai') ? `<h3>Khoai mật: buổi này ${g.market()} xu</h3>${chart()}` : ''}${ids.length ? `<div class="chips"><button data-do="lotAll" ${easy.length ? '' : 'disabled'}>${full ? 'Bỏ chọn hết' : 'Chọn hết'}</button></div>${grid(ids, (id) => (lot[id] && lot[id] < g.has(id) ? `${lot[id]}/${g.has(id)}` : g.has(id) > 1 ? g.has(id) : ''))}<p class="hint">“Chọn hết” chừa lại nội thất, hạt giống, khoai và món bảo tàng chưa có.</p>` : none('Không còn gì để bán. Đi dạo một vòng rồi quay lại nhé con.')}`;
    const [n, c] = lotSum(); if (n) foot = `<div><b>${n} món, ${vnd(c)} xu</b><small>${sel in lot ? `${it.name} ${lot[sel]}/${g.has(sel)}, ${vnd(g.price(sel))} xu một món` : 'Chạm thêm món khác để bán cùng'}</small></div><div class="do">${sel in lot && g.has(sel) > 1 ? `<button data-do="less" aria-label="Bớt một" ${lot[sel] > 1 ? '' : 'disabled'}>−</button><button data-do="more" aria-label="Thêm một" ${lot[sel] < g.has(sel) ? '' : 'disabled'}>+</button>` : ''}<button class="main" data-do="sellall">Bán</button></div>`; else if (ids.length) foot = '<div><b>Chạm những món muốn bán</b><small>Chọn bao nhiêu món cũng được</small></div>';
  } else if (panel === 'nha') {
    const { nha, no } = g.d, now = NHA[nha], up = NHA[nha + 1]; body = `<h3>${now.name}, ${now.rooms.map(([w, d]) => `${w} × ${d} ô`).join(' và ')}</h3>`;
    if (no) { body += `<div class="job"><div><b>Còn nợ bà ${vnd(no)} xu</b><i style="--w:${Math.round((1 - no / now.cost) * 100)}%"></i><small>Trả lúc nào cũng được, bà không tính lời. Trả hết thì xây tiếp.</small></div></div>`; foot = `<div><b>Trả tiền nhà</b><small>Bạn có ${vnd(g.d.coins)} xu</small></div><div class="do">${[1000, 10000].filter((n) => n < no && n <= g.d.coins).map((n) => `<button data-pay="${n}">${vnd(n)}</button>`).join('')}<button class="main" data-pay="${no}" ${g.d.coins ? '' : 'disabled'}>${g.d.coins < no ? 'Trả hết túi' : 'Trả hết nợ'}</button></div>`; }
    else if (up) { body += `<div class="job"><div><b>${up.name}</b><small>${up.text}. Bà cho nợ hết, xây xong rồi trả dần.</small></div></div>`; foot = `<div><b>${up.name}</b><small>${vnd(up.cost)} xu, trả dần</small></div><div class="do"><button class="main" data-do="build">Xây luôn</button></div>`; }
    else body += none('Nhà to nhất đảo rồi đó con. Giờ lo trang trí thôi!');
  } else if (panel === 'buy') {
    const cost = (id) => g.cost(id), k = g.market(), T = TIEM[g.tiem], up = TIEM[g.tiem + 1]; body = `<p class="hint"><b>${T.name}.</b> ${up ? `Mua thêm ${vnd(up.need - g.d.ti)} xu nữa là thành ${up.name}, nhiều hàng hơn.` : 'Tiệm lớn nhất vùng rồi đó!'}</p><h3>Hàng hôm nay</h3>${grid(g.stock, cost)}<h3>Đồ ngoài trời</h3>${grid(g.stockOut, cost)}<h3>Khoai mật: buổi này ${k} xu</h3>${chart()}${grid(['khoai'], cost)}<h3>Hạt giống</h3>${grid(of('seed'), cost)}`;
    if (it) { const c = cost(sel); foot = info(sel, `${c} xu${g.has(sel) ? `, trong túi có ${g.has(sel)}` : ''}`, `${sel === 'khoai' && g.d.coins >= c * 10 ? '<button data-do="buy10">Mua 10</button>' : ''}<button class="main" data-do="buy" ${g.d.coins < c ? 'disabled' : ''}>${g.d.coins < c ? 'Chưa đủ xu' : 'Mua'}</button>`); }
  } else if (panel === 'yard') {
    head = `<nav>${[['do', 'Đồ'], ['lat', 'Lát đường'], ['dao', 'Đào đắp']].map(([k, t]) => `<button data-yard="${k}" aria-selected="${k === yard.tab}">${t}</button>`).join('')}</nav>`;
    if (yard.tab === 'do') { const ids = sorted((i) => i.kind === 'furn'), f = yard.f; body = (ids.length ? `<h3>Trong túi, chạm để đặt</h3>${grid(ids)}` : none('Hết đồ trong túi rồi. Tiệm Granny Heron có hàng rào, đèn đường, giếng làng… món trong nhà cũng bày ngoài vườn được.')); foot = f ? info(f.id, f.v ? 'Kéo để dời cả căn nhà' : ITEMS[f.id].lot ? 'Mai sẽ có hàng xóm mới dọn tới' : 'Chạm hoặc kéo để dời', '<button data-do="turnOut">Xoay</button><button data-do="stowOut">Cất</button><button class="main" data-do="dat">Đặt</button>', f.v ? `Nhà ${FOLK.find((v) => v.id === f.v).name}` : undefined) : ''; }
    else { const list = yard.tab === 'lat' ? [1, 2, 3, 4, 0] : [5, 6, 7, 0], t = yard.tool; body = yard.tab === 'dao' && !g.can('dao') ? none('Đào sông, đắp đồi là chuyện lớn. Xong đêm hội gió nồm thì cả đảo giao đất cho bạn sửa.') : `<div class="chips"><button data-tool="" aria-pressed="${t === null}">Đi lại</button>${list.map((c) => `<button data-tool="${c}" aria-pressed="${t === c}">${BRUSH[c].name}${BRUSH[c].cost ? ` · ${BRUSH[c].cost}` : ''}</button>`).join('')}</div><p class="bare">${t === null ? 'Chọn một kiểu rồi chạm hoặc kéo tay trên mặt đất. Số bên cạnh là xu cho mỗi ô.' : { 0: 'Chạm ô đã lát, đã đào hay đồi để trả lại như cũ. San không mất xu.', 5: 'Kéo tay để đào ao, đào suối. Câu cá ở đó được luôn.', 6: 'Chạm mặt nước để bắc cầu qua.', 7: 'Chạm nhiều lần để đắp cao tới ba nấc. Chân đồi rộng thì đỉnh mới cao được.' }[t] ?? 'Kéo tay trên mặt đất để lát.'}</p>`; }
  } else {
    const ids = sorted((i) => i.kind === 'furn' && !i.lot), f = edit.f; body = (ids.length ? `<h3>Trong túi, chạm để đặt</h3>${grid(ids)}` : none(g.d.room.length ? 'Hết đồ trong túi. Chạm món trong phòng để dời chỗ.' : 'Chưa có đồ nào. Mua ở tiệm mái xanh của Granny Heron nhé.'));
    foot = f ? info(f.id, 'Chạm hoặc kéo để dời', '<button data-do="turn">Xoay</button><button data-do="stow">Cất</button><button class="main" data-do="dat">Đặt</button>') : '';
  }
  p.innerHTML = `<header>${head}<button class="x" data-do="close" aria-label="Đóng">${panel === 'edit' || panel === 'yard' ? 'Xong' : '✕'}</button></header><div class="scroll">${body}</div>${foot ? `<footer>${foot}</footer>` : ''}`; p.querySelector('.scroll').scrollTop = y;
}
function story() { // chương đang làm: từng việc, việc nào chưa xong thì chỉ cách làm
  const c = g.d.tr.c, s = g.chapter, now = g.goal; if (now?.k === 'nghe') return `<div class="job first"><div><b>Chương ${c}: ${s.name}</b><small>Granny Heron có chuyện muốn kể. Ghé tiệm mái xanh gặp bà nhé.</small></div></div>`;
  return `<div class="job first"><div><b>Chương ${c}: ${s.name}</b><small>Xong hết được ${vnd(s.prize)} xu</small>${g.steps.map((e) => `<p class="viec ${e.ok ? 'ok' : ''} ${e.k === now?.k ? 'now' : ''}">${e.text}${e.n > 1 && !e.ok ? ` (${e.at}/${e.n})` : ''}${e.k === now?.k ? `<small>${e.how}</small>` : ''}</p>`).join('')}${c === 1 ? '<div class="chips"><button data-do="leap">Bỏ qua phần làm quen</button></div>' : ''}</div></div>`;
}
const info = (id, note, buttons = '', name = ITEMS[id].name) => `<div><b>${name}</b><small>${note}</small></div><div class="do">${buttons}</div>`;
const vnd = (n) => n.toLocaleString('vi-VN');
const job = (q) => TASKS[q.k].text.replace('{n}', q.n);
const DO = {
  leap: () => { if (!g.leap()) return; closePanel(); open4(); },
  adopt: () => { const p = g.adopt(petSel); if (p) { petStep(0); joy(p.id); play('win'); hud(true); toast(`${p.name} về nhà với bạn rồi!`, 'pet:' + p.id); } }, gather: () => gather(g.pet(petSel)), buddy: () => { g.d.buddy = g.d.buddy === petSel ? '' : petSel; g.save(); play('pick'); },
  craft: () => { if (g.craft(sel)) { play('win'); toast(`Chế xong ${low(sel)}! Vào nhà đặt nhé.`, sel); } },
  art: () => { const r = g.buyArt(sel); if (!r) return; closePanel(); hud(true); if (!r.gia) return present(r.id, r); play('pick'); toast('Ơ, tranh chép rồi! Thôi treo trong nhà cho vui vậy.', r.id); },
  donate: () => { const id = sel, r = g.donate(id); if (!r) return; hall = HALLS.find((h) => h.ids.includes(id)); view.showHall(shelf()); play(r.big ? 'win' : 'coin'); hud(true); toast(r.big ? `Đủ ${r.n} hiện vật! Professor Moss thưởng ${r.coins.toLocaleString('vi-VN')} xu` : `Đã tặng ${low(id)}, +${r.coins} xu`, id); },
  thuLai: () => { mailAt = null; }, anh: () => { closePanel(); camera(true); }, close: closePanel, plant: () => startPlant(sel),
  sound: () => { g.d.sound = sound.on = !g.d.sound; sound.on ? unlock() : hush(); g.save(); }, full: () => { full = !document.fullscreenElement; full ? wide() : document.exitFullscreen(); }, app: howTo, meter, khung: () => { may.f = 1 - may.f; may.r = may.s = 0; setHinh(); wipe = true; keepPace(); }, hinh: () => { may.m = (may.m + 1) % 3; may.r = may.s = 0; setHinh(); wipe = true; keepPace(); },
  build: () => { if (!g.expand()) return; play('win'); hud(true); toast(`Xây xong ${NHA[g.d.nha].name.toLowerCase()} rồi, vào coi đi con!`); },
  less: () => { lot[sel]--; play('tap'); }, more: () => { lot[sel]++; play('tap'); }, lotAll: () => { const e = spare(), full = e.every((id) => lot[id] === g.has(id)); lot = full ? {} : { ...lot, ...Object.fromEntries(e.map((id) => [id, g.has(id)])) }; sel = null; play('tap'); },
  sellall: () => { let c = 0; for (const [id, n] of Object.entries(lot)) c += g.sell(id, n); lot = {}; sel = null; paid(c); },
  buy: () => bought(1), buy10: () => bought(10), gift: () => { const v = giftTo, id = sel; closePanel(); (ITEMS[id].kind === 'wear' ? wearIt : gave)(v, id).then(prize); },
  vol: () => { volume(g.d.vol = g.d.vol % 3 + 1); g.save(); play('coin'); }, music: () => { g.d.music = sound.music = !g.d.music; g.save(); }, friend: () => { panel = 'friend'; }, home: goHome, acc: () => { location.hash = 'tk'; location.reload(); }, visit: () => { net?.close(); location.hash = 'sang'; location.reload(); }, shut: shutGate,
  open: async () => { g.d.name = nick($('myName').value); g.save(); note = 'Đang mở đảo…'; drawPanel(); try { await openGate(); note = ''; play('win'); } catch (e) { note = e.message; } if (panel === 'friend') drawPanel(); },
  send: async () => { const url = `${location.origin}${location.pathname}#${net.code}`, text = `Sang đảo ${g.d.name || 'của mình'} chơi nè! Mã đảo: ${net.code}`; try { if (navigator.share) await navigator.share({ title: 'Đảo Gió Nồm', text, url }); else { await navigator.clipboard.writeText(`${text}\n${url}`); toast('Đã chép lời mời, dán gửi cho bạn nhé.'); } } catch (e) { if (e.name !== 'AbortError') toast(`Chưa gửi được, đọc mã ${net.code} cho bạn nhé.`); } },
  turnOut: () => { if (g.turnOut(yard.f, stand())) { play('put'); reroute(); pickOut(yard.f); } else toast('Chật quá, không xoay được.'); }, stowOut: () => { if (!g.stowOut(yard.f)) return toast('Nhà đang có người ở, chỉ dời chỗ được thôi.'); play('pick'); reroute(); pickOut(null); },
  dat: settle, turn: () => { if (g.turn(edit.f)) { play('put'); view.refreshRoom(edit.f); } else toast('Chật quá, không xoay được.'); }, stow: () => { g.stow(edit.f); play('pick'); selectF(null); },
};
function bought(n) { if (g.buy(sel, n)) { play('coin'); toast(`Đã mua ${n > 1 ? n + ' ' : ''}${low(sel)}`, sel); hud(true); if (ITEMS[sel].kind === 'wear') { view.dress(g.d.look); } } }
function paid(c) { if (c) { play('coin'); hud(true); toast(`+${vnd(c)} xu`); } }
$('panel').addEventListener('click', (e) => {
  const b = e.target.closest('button'); if (!b) return; const { id, tab } = b.dataset, act = b.dataset.do;
  if (act) { DO[act](); if (panel) drawPanel(); return; }
  if (b.dataset.emote) { closePanel(); return express(b.dataset.emote); } if (b.dataset.say) { closePanel(); return speak(+b.dataset.say); }
  if (b.dataset.pay) { const n = g.pay(+b.dataset.pay); if (n) { play('coin'); hud(true); toast(g.d.no ? `Đã trả ${vnd(n)} xu` : 'Trả hết nợ rồi! Con giỏi ghê.'); } return drawPanel(); }
  if (b.dataset.claim) { const r = g.claim(b.dataset.claim); if (r) { play('coin'); hud(true); toast(r.streak ? `+${r.coins} xu, thêm ${r.extra} xu vì đủ 3 việc hôm nay!` : `+${r.coins} xu`); } return drawPanel(); }
  if (b.dataset.feed) { const q = g.pet(petSel); if (g.feed(q, b.dataset.feed)) { joy(q.id); hud(); toast(`${q.name} ăn ngon lành!`, b.dataset.feed); } return drawPanel(); }
  if (b.dataset.yard) { play('tap'); Object.assign(yard, { tab: b.dataset.yard, tool: null }); return pickOut(null); } if (b.dataset.tool !== undefined) { play('tap'); yard.tool = b.dataset.tool === '' ? null : +b.dataset.tool; stop(); return drawPanel(); }
  if (b.dataset.thu) return readMail(+b.dataset.thu); if (b.dataset.dap) { if (g.answer(mailAt, +b.dataset.dap)) { play('coin'); toast('Đã gửi thư trả lời.'); } return drawPanel(); }
  if (b.dataset.page) { play('tap'); page = b.dataset.page; sel = null; return drawPanel(); }
  play('tap'); if (b.dataset.swap) g.swap(b.dataset.swap); if (b.dataset.pet) petSel = b.dataset.pet; if (b.dataset.part) { part = b.dataset.part; $('panel').querySelector('.scroll').scrollTop = 0; } if (b.dataset.look && g.wear(b.dataset.look, +b.dataset.v)) view.dress(g.d.look); if (b.dataset.wear !== undefined && g.wear(part, b.dataset.wear || null)) { play('put'); view.dress(g.d.look); }
  if (tab) { panel = tab; sel = null; lot = {}; pose(); $('panel').querySelector('.scroll').scrollTop = 0; }
  if (id) { if ((edit || yard) && twice(e) && settle()) return; if (panel === 'yard') { const f = g.putOut(id, Math.round(pl.x + Math.sin(pl.yaw) * 1.5), Math.round(pl.z + Math.cos(pl.yaw) * 1.5), stand()); if (f) { play('put'); reroute(); pickOut(f); } else toast('Quanh đây hết chỗ rồi, đi ra chỗ thoáng hơn nhé.'); return; } if (panel === 'edit') { const f = g.put(id); if (f) { play('put'); selectF(f); } else toast('Phòng hết chỗ cho món này rồi.'); return; } if (panel === 'sell') { if (id in lot) { delete lot[id]; sel = null; } else { lot[id] = g.has(id); sel = id; } return drawPanel(); } sel = id; if (panel === 'try') view.dress({ ...g.d.look, [ITEMS[id].slot]: id }); }
  drawPanel();
});

$('panel').addEventListener('change', (e) => { if (e.target.id === 'snD' || e.target.id === 'snM') { const a = [+$('snM').value, +$('snD').value]; g.d.sn = a[0] && a[1] ? a : null; g.save(); if (g.d.sn) { play('pick'); toast(`Đã nhớ ngày ${a[1]}/${a[0]}. Tới ngày đó cả đảo có quà.`); } return; } const n = nick(e.target.value), q = g.pet(petSel); if (e.target.id !== 'petName' || !q) return; if (n) { q.name = n; g.save(); } drawPanel(); });

// ----- chụp ảnh: giấu hết nút, chọn dáng, chọn cỡ hình, lưu hoặc gửi
let shoot = null; const CO = [['Vừa', 1, 0], ['Gần', 0.66, 0], ['Chân dung', 1, 0.8], ['Xa', 1.4, 0]]; // tên, độ xa, độ lại gần
function camera(on) {
  if (on) { shoot = { c: 0, snap: 0 }; calmDown(); stop(); pl.toYaw = 0; play('open'); $('dang').innerHTML = Object.entries(EMOTES).map(([k, e]) => `<button data-dang="${k}">${e.name}</button>`).join(''); $('toast').classList.remove('on'); }
  else { shoot = null; feel(pl, null); play('close'); }
  $('anh').hidden = !on; $('tam').hidden = true; document.body.classList.toggle('chup', on); frameUp();
}
function frameUp() { const [t, z, c] = CO[shoot?.c ?? 0]; $('co').textContent = t; view.toZoom = z; view.toClose = c; }
function develop() { // dán hình lên tấm giấy trắng có ghi tên đảo và ngày
  const w = canvas.width, h = canvas.height, m = Math.round(w * 0.022), b = Math.round(w * 0.062), c = Object.assign(document.createElement('canvas'), { width: w + 2 * m, height: h + m + b }), x = c.getContext('2d'), d = now();
  x.fillStyle = '#FFFBEF'; x.fillRect(0, 0, c.width, c.height); x.drawImage(canvas, m, m); x.fillStyle = '#33405C'; x.textBaseline = 'middle'; x.font = `700 ${Math.round(b * 0.5)}px 'Baloo 2', sans-serif`; const y = h + m + b * 0.54; x.fillText('Đảo Gió Nồm' + (g.d.name ? ' của ' + g.d.name : ''), m * 1.4, y); x.textAlign = 'right'; x.fillText(`${d.getDate()}/${d.getMonth() + 1}/${d.getFullYear()}`, c.width - m * 1.4, y);
  c.toBlob((f) => { if (!f || !shoot) return; shoot.file = new File([f], `dao-gio-nom-${Date.now()}.jpg`, { type: 'image/jpeg' }); URL.revokeObjectURL($('hinh').src); $('hinh').src = URL.createObjectURL(f); $('tam').hidden = false; $('anh').hidden = true; }, 'image/jpeg', 0.92);
}
$('anh').onclick = (e) => { const b = e.target.closest('button'); if (!b || !shoot) return; if (b.dataset.dang) { feel(pl, b.dataset.dang); pl.emote.t = Infinity; pl.toYaw = 0; return play('pick'); } if (b.id === 'co') { shoot.c = (shoot.c + 1) % CO.length; play('tap'); return frameUp(); } if (b.id === 'xongAnh') return camera(false); if (b.id === 'bam' && !shoot.snap) { shoot.snap = 1; play('pick'); } };
$('chupLai').onclick = () => { $('tam').hidden = true; $('anh').hidden = false; }; $('boAnh').onclick = () => camera(false);
$('luuAnh').onclick = async () => { const f = shoot?.file; if (!f) return; if (navigator.canShare?.({ files: [f] })) { try { await navigator.share({ files: [f] }); return; } catch (e) { if (e.name === 'AbortError') return; } } Object.assign(document.createElement('a'), { href: $('hinh').src, download: f.name }).click(); toast('Đã lưu ảnh vào máy.'); };

// ----- chữ trên màn
let coinShown = g.d.coins, toastId = 0, aimed = null; // aimed: việc cốt truyện đang làm
function hud(pop) {
  $('coins').textContent = g.d.coins.toLocaleString('vi-VN'); if (pop && coinShown !== g.d.coins) { $('purse').classList.remove('pop'); void $('purse').offsetWidth; $('purse').classList.add('pop'); } coinShown = g.d.coins;
  const out = place === 'out'; $('edit').hidden = !!hall || !!panel || guest || !!wild || !!pl.swim || (out && !g.can('vuon')); if ($('edit').classList.contains('vuon') !== out) { $('edit').classList.toggle('vuon', out); $('edit').innerHTML = out ? icon('hangrao') : 'Trang trí'; $('edit').ariaLabel = out ? 'Trang trí vườn' : 'Trang trí'; } // ngoài trời nút nhỏ lại cho đỡ che đường
  const goal = aimed = guest || wild ? null : g.goal, L = g.d.task.list, done = goal && g.d.tr.c === 1 ? null : L.find((q) => q.c >= q.n), q = done ?? [...L].sort((a, b) => b.c / b.n - a.c / a.n)[0]; $('goal').hidden = !!panel; $('goal').classList.toggle('xong', !!done); $('lv').textContent = g.rank.lv; $('lv').style.setProperty('--w', `${g.rank.xp / g.rank.need * 360}deg`); $('goalText').textContent = race ? `${race.F.name} ${Math.floor(Math.max(0, race.t) / 60)}:${String(Math.ceil(Math.max(0, race.t)) % 60).padStart(2, '0')} · ${race.pts} điểm` : done ? 'Xong việc rồi, chạm để nhận thưởng' : goal ? goal.ready ? 'Đủ đồ rồi, đem cho Granny Heron' : `${goal.text}${goal.n > 1 ? ` (${goal.at}/${goal.n})` : ''}` : `${job(q)} (${q.c}/${q.n})`;
  $('goalHow').textContent = goal && g.d.tr.c === 1 && !race ? goal.how : '';
}
function toast(text, id = null) { const t = $('toast'); t.innerHTML = (id ? icon(id) : '') + '<span></span>'; t.lastChild.textContent = text; t.classList.add('on'); clearTimeout(toastId); toastId = setTimeout(() => t.classList.remove('on'), 1500 + text.length * 28); }
let cheerId = 0; // bảng mừng hiện vài giây rồi tự tắt, không chặn đường đi
function cheer(title, text, tag) { const c = $('catch'); c.replaceChildren(...[['b', title], ['span', text], ['i', tag]].filter((e) => e[1]).map(([k, t]) => Object.assign(document.createElement(k), { textContent: t }))); c.hidden = false; document.body.classList.add('cheer'); clearTimeout(cheerId); cheerId = setTimeout(calmDown, 4200); }
function calmDown() { clearTimeout(cheerId); if (!document.body.classList.contains('cheer')) return; document.body.classList.remove('cheer'); $('catch').hidden = true; }
async function prize() { hud(); if (busy || fish || panel || shoot) return; let up = null, sum = 0; for (let r; (r = g.rankUp());) { sum += r.coins; up = { ...r, pet: r.pet ?? up?.pet, id: r.id ?? up?.id }; }
  if (up) { play('win'); hud(true); if (place === 'out') view.burst(pl.x, 1.6, pl.z, 18, { up: 1.8, size: 0.09 }); if (up.pet) petSel = up.pet; cheer(`Lên cấp đảo ${up.lv}!`, `+${sum.toLocaleString('vi-VN')} xu${up.id ? ` và ${low(up.id)}, đã vào tủ đồ` : ''}`, up.pet ? `Đón được ${PETS[up.pet].name} rồi, xem mục Thú nuôi` : ''); }
  if (guest || wild) return; const s = g.starUp(); if (s) { play('win'); hud(true); cheer(`Đảo lên ${s.n} sao rồi!`, `+${vnd(s.coins)} xu cả đảo góp tặng`, '★'.repeat(s.n)); }
  const t = g.turnPage(); if (!t) return; play('win'); hud(true); if (t.cup) await say(folk[0], ['Đêm qua vui quá con ơi. Bà già rồi mà còn nhảy được ba bài.', 'Cái cúp này cả đảo góp nhau đúc tặng con. Từ nay con muốn đào sông, đắp đồi gì cứ làm, đảo này giao cho con đó!']); else await say(folk[0], t.close);
  hud(true); cheer(`Xong chương ${t.no}: ${t.name}`, `+${vnd(t.prize)} xu${t.cup ? ` và ${low(t.cup)}` : ''}`, t.cup ? 'Đã mở: đào sông, đắp đồi' : ''); if (g.chapter) { await wait(1800); if (!busy && !panel && !fish) await open4(); } }
let tick = 0, aim = '';
function holiday() { view.fest = show ? 'hoi' : g.fest; view.party = folk.filter((v) => g.party(v.id) && !v.shop).map((v) => v.at); }
function morning() { // tin đầu ngày: ai mới tới, hôm nay có gì
  if (guest || wild || mode !== 'play') return; const F = FEST[g.fest], b = folk.filter((v) => g.party(v.id)), L = [...g.news.map((id) => `${FOLK.find((v) => v.id === id).name} vừa dọn tới đảo! Qua chào một tiếng nhé.`), ...callers.map((v) => v.tin), ...(F ? [F.race ? `Hôm nay có ${low2(F.name)}, tìm Granny Heron để vào thi.` : `Hôm nay là ${F.name}! Ghé chơi từng nhà đi, ai cũng có quà.`] : []), ...b.map((v) => `Hôm nay là sinh nhật ${v.name}. Nhớ tặng quà nhé!`), ...(g.born ? [`Đêm qua vườn hoa nảy thêm ${g.born} mầm mới!`] : []), ...(g.unread ? ['Có thư mới trong hòm trước nhà.'] : [])];
  g.news = []; g.born = 0; L.forEach((t, i) => setTimeout(() => toast(t), 900 + i * 4200));
}
function clock() {
  const d = now(), t = `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; skyStep(); if ($('time').textContent !== t || $('date').dataset.k !== sky) { $('date').dataset.k = sky; view.season(season(d)); $('time').textContent = t; $('date').textContent = `${['Chủ nhật', 'Thứ hai', 'Thứ ba', 'Thứ tư', 'Thứ năm', 'Thứ sáu', 'Thứ bảy'][d.getDay()]}, ${d.getDate()}/${d.getMonth() + 1}${{ mua: ' · Mưa', may: ' · Mây' }[g.weather] ?? (g.starry ? ' · Sao băng' : '')}`; if (g.rollDay()) { g.save(); census(); callIn(); morning(); } holiday(); } callIn();
  const a = goalSpot(); $('goalArrow').hidden = !a; if (a) { const r = Math.atan2(a[0] - pl.x, -(a[1] - pl.z)).toFixed(1); if (r !== aim) $('goalArrow').style.rotate = `${aim = r}rad`; }
}
function goalSpot() { // chỗ cần tới cho việc đang làm: [x, z, độ cao mũi tên]
  let k = aimed?.k; if (!k || guest || wild || pl.swim || show || place === 'in' || mode !== 'play') return null; const s = folk[0], close = (a) => a.reduce((b, v) => (!b || Math.hypot(v.x - pl.x, v.z - pl.z) < Math.hypot(b.x - pl.x, b.z - pl.z) ? v : b), null);
  if (k === 'nghe' || k === 'hoi' || aimed.ready) return [s.x, s.z, 1.65]; if (k === 'xa') k = 'mus'; if (k === 'gop5') k = 'shake'; if (k === 'gop2') k = g.has('canhgo') < 6 ? 'shake' : 'rock';
  if (k === 'rock') { const b = close(g.isle.rocks.filter((_, i) => g.left(i)).map(([x, z]) => ({ x, z }))); return b && [b.x, b.z, 1.1]; } if (k === 'quen' || k === 'moi') { const v = close(awake().filter((v) => (k === 'quen' ? !g.d.folk[v.id].lv : v.id !== 'co' && !g.d.tr.moi.includes(v.id)))); return v && [v.x, v.z, 1.9]; }
  if (k === 'sell' || k === 'buy') return [s.x, s.z, 1.65]; if (k === 'dress') return [folk[1].x, folk[1].z, 2.0]; if (k === 'chat') { const L = awake().filter((v) => !v.shop), v = (L.length ? L : folk.slice(0, 2)).sort((a, b) => Math.hypot(a.x - pl.x, a.z - pl.z) - Math.hypot(b.x - pl.x, b.z - pl.z))[0]; return [v.x, v.z, 1.9]; } if (k === 'place') return [home.door[0], home.door[1] - 0.1, 1.5];
  if (k === 'net') { const b = bugs.filter((b) => !b.flee).sort((a, b) => Math.hypot(a.x - pl.x, a.z - pl.z) - Math.hypot(b.x - pl.x, b.z - pl.z))[0]; return b && [b.x, b.z, b.y + 0.6]; }
  if (k === 'dig') { const m = g.marks.reduce((a, b) => (!a || Math.hypot(b.x - pl.x, b.y - pl.z) < Math.hypot(a.x - pl.x, a.y - pl.z) ? b : a), null); return m && [m.x, m.y, 0.6]; } if (k === 'mus') return [g.isle.dock.x + 0.5, g.isle.dock.y1 - 1, 1.3];
  if (k === 'fish') { const i = g.isle; let b = null; for (const q of pondSide) { const d = Math.hypot(q[0] - pl.x, q[1] - pl.z); if (!b || d < b[0]) b = [d, ...q]; } return b && i ? [b[1], b[2], 0.5] : null; }
  if (k === 'shake') { let b = null; for (const p of g.d.plants) if (isTree(p) && g.stage(p) === 3) { const d = Math.hypot(p.x - pl.x, p.y - pl.z); if (!b || d < b[0]) b = [d, p.x, p.y]; } return b && [b[1], b[2], 2.05]; }
  return null;
}
const pondSide = [], shore = []; function banks() { pondSide.length = shore.length = 0; for (let y = 0; y < 50; y++) for (let x = 0; x < 50; x++) if (g.isle.pond(x, y) > 0.3 && g.isle.pond(x, y) < 1.3) pondSide.push([x, y]);
  shore.push(...pondSide.filter(([x, y]) => { for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if (Math.hypot(i, j) < 1.7 && g.open(x + i, y + j)) return true; return false; })); } // mặt nước còn với vợt tới từ bờ
banks();

// ----- điều khiển: kéo để đi, chạm vật ở gần để làm việc
const stick = { x: 0, y: 0, id: null }, keys = new Set();
canvas.addEventListener('touchstart', (e) => e.preventDefault(), { passive: false }); // không thì cú chạm nút ngay sau khi kéo bị trình duyệt nuốt mất
canvas.addEventListener('pointerdown', (e) => {
  unlock(); if (skip) return skip(); if (mode !== 'play' || busy) return;
  if ((edit || yard?.tab === 'do') && twice(e) && settle()) return;
  if (edit) { const f = edit.f && onIt(edit.f, e) ? edit.f : furnAt(e.clientX, e.clientY); if (!f) return hop(e.clientX, e.clientY); if (f !== edit.f) { play('tap'); selectF(f); } { const p = view.ground(e.clientX, e.clientY); edit.drag = { id: e.pointerId, dx: p[0] - f.x, dz: p[1] - f.y }; canvas.setPointerCapture(e.pointerId); } return; }
  if (yard) { if (yardDown(e)) return; } else if (panel) return closePanel(); if (stick.id !== null) return;
  Object.assign(stick, { id: e.pointerId, ox: e.clientX, oy: e.clientY, t: performance.now(), on: false }); canvas.setPointerCapture(e.pointerId);
});
canvas.addEventListener('pointermove', (e) => {
  if (yard?.drag?.id === e.pointerId) return yardMove(e);
  if (edit?.drag?.id === e.pointerId) { const p = view.ground(e.clientX, e.clientY), f = edit.f, d = edit.drag; if (p && f) { const x = Math.round(p[0] - d.dx), y = Math.round(p[1] - d.dz); if ((x !== f.x || y !== f.y) && g.move(f, x, y)) { play('put'); view.refreshRoom(f); } } return; }
  if (e.pointerId !== stick.id) return; let dx = e.clientX - stick.ox, dy = e.clientY - stick.oy; const d = Math.hypot(dx, dy), R = 52;
  if (!stick.on && d > 12) { stick.on = true; const s = $('stick'); s.hidden = false; s.style.translate = `${stick.ox}px ${stick.oy}px`; }
  if (stick.on) { if (d > R) { const over = d - R; stick.ox += dx / d * over; stick.oy += dy / d * over; dx *= R / d; dy *= R / d; $('stick').style.translate = `${stick.ox}px ${stick.oy}px`; } stick.x = dx / R; stick.y = dy / R; $('knob').style.translate = `${dx}px ${dy}px`; }
});
const lift = (e) => { if (yard?.drag?.id === e.pointerId) return yardUp(); if (edit?.drag?.id === e.pointerId) edit.drag = null; if (e.pointerId !== stick.id) return; const tap = !stick.on && e.type === 'pointerup' && performance.now() - stick.t < 600; dropStick(); if (!tap || shoot) return;
  const b = !panel && [...document.querySelectorAll('.keys button')].find((b) => { const r = b.getBoundingClientRect(); return r.width && e.clientX > r.left - 12 && e.clientX < r.right + 12 && e.clientY > r.top - 12 && e.clientY < r.bottom + 12; }); // bấm hụt mép nút, hay nút làm xong vừa biến mất: đừng hiểu là bảo đi tới đó
  if (!b) tapAt(e.clientX, e.clientY); else if (b.id === 'act') useTarget();
};
function dropStick() { Object.assign(stick, { x: 0, y: 0, id: null, on: false }); $('stick').hidden = true; }
canvas.addEventListener('pointerup', lift); canvas.addEventListener('pointercancel', lift);
const MAP = { ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down', ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right' };
addEventListener('keydown', (e) => {
  if (e.target.tagName === 'INPUT') return;
  if (e.ctrlKey || e.metaKey || e.altKey) return; unlock(); if (mode === 'title') { if (['Enter', 'Space'].includes(e.code) && e.target.tagName !== 'BUTTON') start(); return; }
  if (MAP[e.code]) { keys.add(MAP[e.code]); e.preventDefault(); } if (e.repeat || e.target.tagName === 'BUTTON') return;
  if (['Enter', 'Space', 'KeyE'].includes(e.code)) { e.preventDefault(); skip ? skip() : shoot || useTarget(); } if (e.code === 'Escape') shoot ? camera(false) : closePanel(); if (e.code === 'KeyB' && !busy && !fish && !shoot) panel ? closePanel() : openPanel('bag');
});
addEventListener('keyup', (e) => keys.delete(MAP[e.code])); addEventListener('blur', () => { keys.clear(); dropStick(); });
$('act').addEventListener('pointerdown', (e) => { e.preventDefault(); unlock(); if (mode === 'play' && !busy) useTarget(); }); // pointerdown để kéo cần không bị trễ
$('act').addEventListener('click', (e) => { if (!e.detail && !busy) useTarget(); }); // bàn phím, trình đọc màn hình
$('goal').onclick = () => { if (!busy && !fish && mode === 'play') openPanel('task'); }; $('cog').onclick = () => { if (fish) toast('Câu xong rồi mở cài đặt nhé.'); else if (!busy) openPanel('set'); }; $('bag').onclick = () => { if (!busy && !fish) openPanel('bag'); }; $('emo').onclick = () => { if (!busy && !fish) openPanel('emote'); }; $('edit').onclick = () => { if (!busy) startEdit(); };
$('talk').addEventListener('pointerdown', (e) => { if (!e.target.closest('button')) skip?.(); });
$('catch').addEventListener('pointerdown', () => pull());

// ----- toàn màn hình như app
function solo() { return matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches || navigator.standalone === true; }
async function wide() { if (solo() || document.fullscreenElement) return; try { await document.documentElement.requestFullscreen({ navigationUI: 'hide' }); await screen.orientation.lock('landscape'); } catch { /* iPhone không cho trang web làm việc này, phải thêm vào màn hình chính */ } }
// Android thoát toàn màn hình mỗi khi chuyển ứng dụng hay vuốt cạnh: chạm lại là vào lại, trừ khi người chơi tự tắt
addEventListener('pointerup', (e) => { if (full && mode === 'play' && e.pointerType === 'touch') wide(); }, true);
let ask = null; const iphone = !document.documentElement.requestFullscreen && navigator.standalone === false, canApp = () => !solo() && (!!ask || iphone);
addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); ask = e; $('app').hidden = solo(); });
async function howTo() { if (ask) { const e = ask; ask = null; $('app').hidden = true; e.prompt(); return; } $('how').hidden = false; }
$('app').hidden = !canApp(); $('app').onclick = howTo; $('howOk').onclick = () => { $('how').hidden = true; };
async function start() {
  if (mode !== 'title' || gone) return; unlock(); wide();
  if (looking) { $('start').disabled = true; await Promise.race([looking, wait(3500)]); $('start').disabled = false; if (gone || pickRow || mode !== 'title') return; } // chờ xem tài khoản có đảo mới hơn không, mạng yếu thì cứ vào chơi
  mode = 'play'; document.body.dataset.mode = 'play'; view.toZoom = 1; play('win'); hud(); if (guest) return toast(`Tới đảo của ${crew.get(0).name} rồi!`); if (wild) return toast(`${wild.name}! Đồ ở đây cứ lấy thoải mái, xong thì ra thuyền về.`); if (!g.d.met) { g.d.met = true; g.opening(); g.save(); hud(); if (await say(folk[0], ['A, người mới đây rồi! Bà là Granny Heron, coi cái tiệm mái xanh kế bên.', 'Cái nhà mái đỏ là của con. Trống trơn hà, từ từ mình sắm.', 'Mới tới chắc còn lạ. Để bà chỉ từng chút nghen?'], ['Dạ, bà chỉ con với', 'Con tự khám phá']) === 1) { g.leap(); await open4(); } else toast('Làm theo ô việc và mũi tên ở góc trên nhé.'); } else morning();
}
// ----- tài khoản
let looking = null, gone = false, pickRow = null, clash = false; const tkNote = (t) => { $('tkNote').textContent = t; };
function reborn() { gone = true; mine.save = () => true; location.reload(); } // đảo trên máy vừa bị thay: không để bản đang mở ghi đè lên
function drawAcc() {
  const me = cloud.me, busyPick = !!pickRow; $('acc').hidden = !cloud.on || guest || !!wild; $('acc').textContent = me ? 'Tài khoản' : 'Đăng nhập'; document.querySelector('.welcome').textContent = `Welcome ${me ? me.name + ' ' : ''}to Claude Entertainment`;
  const open = !$('tk').hidden; if (open || busyPick) for (const id of ['start', 'toFriend', 'acc', 'app']) $(id).hidden = true; else { $('start').hidden = false; $('toFriend').hidden = !!wild; $('app').hidden = !canApp() || !!wild; if (wild) $('start').textContent = 'Lên bờ'; }
  const need = !me?.rt; for (const e of document.querySelectorAll('.tkIn')) e.hidden = !need || busyPick; $('tkNew').hidden = !need || !!me || busyPick; $('tkOut').hidden = !me || busyPick; $('tkBack').hidden = busyPick; $('tkPick').hidden = !busyPick; $('tkName').readOnly = !!me; if (me) $('tkName').value = me.name;
}
const peek = (on) => { $('tkPass').type = on ? 'text' : 'password'; $('tkEye').textContent = on ? 'Ẩn' : 'Hiện'; $('tkEye').ariaLabel = on ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'; };
function openAcc() { peek(false); $('tk').hidden = false; const me = cloud.me; tkNote(!me ? 'Có tài khoản thì đảo được cất trên mạng, đổi máy vẫn chơi tiếp. Nhớ kỹ mật khẩu, quên là không lấy lại được.' : me.rt ? `Đang chơi bằng tài khoản ${me.name}. Đảo tự lưu lên mạng.` : 'Phiên đăng nhập đã hết. Đăng nhập lại để lưu tiếp lên mạng.'); drawAcc(); }
const about = (d, when) => { const q = new Game({ getItem: () => JSON.stringify(d), setItem() {} }); return `cấp ${q.rank.lv}, ${q.d.coins.toLocaleString('vi-VN')} xu${when ? `, lưu ${new Date(when).toLocaleString('vi-VN', { hour: '2-digit', minute: '2-digit', day: 'numeric', month: 'numeric' })}` : ''}`; };
async function match(raw) { // so đảo trên máy với đảo trên tài khoản
  const row = await cloud.pull(), k = cloud.what(row, raw); if (k === 'lay') { cloud.take(row); reborn(); } else if (k === 'gui') await cloud.push(); else if (k === 'hoi') return row;
  return null;
}
async function lookUp(raw) { const row = await match(raw); if (!row) return; if (mode !== 'title') { clash = true; return toast('Đảo này vừa được chơi ở máy khác. Mở lại game để chọn đảo nhé.'); } pickRow = row; $('tk').hidden = false; $('pickNet').textContent = `Đảo trên tài khoản: ${about(row.save, row.luc)}`; $('pickHere').textContent = `Đảo trên máy này: ${about(mine.d)}`; tkNote('Hai nơi đang có hai đảo khác nhau. Chọn đảo muốn chơi tiếp, đảo kia sẽ được thay.'); drawAcc(); }
async function tryAcc(fn) { const all = $('tk').querySelectorAll('button'); all.forEach((b) => { b.disabled = true; }); tkNote('Đợi chút nhé…'); try { await fn(); } catch (e) { tkNote(e.clash ? 'Đảo này vừa được chơi ở máy khác. Tải lại trang rồi chọn đảo nhé.' : e.message); } all.forEach((b) => { b.disabled = false; }); drawAcc(); }
const enter = (fresh) => tryAcc(async () => { await cloud.enter($('tkName').value, $('tkPass').value, fresh); $('tkPass').value = ''; peek(false); await lookUp(); if (!gone && !pickRow) { $('tk').hidden = true; toast(`Đã vào tài khoản ${cloud.me.name}. Đảo đã lưu lên mạng.`); } });
$('tkEye').onpointerdown = (e) => e.preventDefault(); $('tkEye').onclick = () => peek($('tkPass').type === 'password'); // không cướp con trỏ của ô nhập, bàn phím khỏi sập
$('acc').onclick = openAcc; $('tk').onsubmit = (e) => { e.preventDefault(); enter(false); }; $('tkNew').onclick = () => enter(true); $('tkBack').onclick = () => { $('tk').hidden = true; drawAcc(); };
$('tkOut').onclick = () => tryAcc(async () => { mine.save(); await cloud.leave(); reborn(); });
$('pickNet').onclick = () => { cloud.take(pickRow); reborn(); }; $('pickHere').onclick = () => tryAcc(async () => { cloud.spare(JSON.stringify(pickRow.save)); cloud.patch({ ban: pickRow.ban, h: 0, next: null }); await cloud.push(); pickRow = null; $('tk').hidden = true; });
const upload = (hide) => { if (cloud.me?.rt && !clash && !pickRow && !gone && !looking) cloud.push(hide).catch((e) => { if (e.clash) { clash = true; toast('Đảo này vừa được chơi ở máy khác. Mở lại game để chọn đảo nhé.'); } }); }; // lỗi mạng thì lần sau gửi lại
if (cloud.me?.rt && !guest && !wild) looking = lookUp(cloud.boot).catch(() => {}).finally(() => { looking = null; }); cloud.find().then((ok) => { if (!ok) return; drawAcc(); if (byHash === 'TK') { history.replaceState(null, '', location.pathname + location.search); if (mode === 'title' && !pickRow) openAcc(); } }); setInterval(() => { if (!document.hidden && cloud.me?.rt) { mine.save(); upload(); } }, 45e3);
drawAcc();
const wake = () => { if (cloud.me?.rt && !guest && !wild && !net && !gone && !pickRow && !looking) { const raw = cloud.raw(); looking = lookUp(raw).catch(() => {}).finally(() => { looking = null; }); } }; // mở lại sau khi đã chơi ở máy khác
$('start').onclick = start; $('turnMe').onclick = wide; $('toFriend').onclick = DO.visit;
const leave = () => { if (pl.swim) g.d.pos = [g.isle.dock.x, g.isle.dock.y0]; else if (place === 'out' && mode === 'play') g.d.pos = [+pl.x.toFixed(2), +pl.z.toFixed(2)]; else if (place === 'in') g.d.pos = [home.door[0], home.door[1] + 0.2]; g.save(); hush(); };
addEventListener('pagehide', () => { leave(); net?.close(); upload(true); }); document.addEventListener('visibilitychange', () => { if (document.hidden) { leave(); upload(true); } else { if (mode === 'play') unlock(); wake(); } });
addEventListener('storage', (e) => { if (e.key === KEY && document.hidden && !net) location.reload(); }); // chơi ở thẻ khác thì thẻ này đọc lại
let fit = true; const sized = new ResizeObserver(() => { fit = true; }); sized.observe(canvas); sized.observe(document.body);
function cover() { // iPhone mở từ màn hình chính có lúc báo trang thấp hơn màn thật (lỗi WebKit 313800), đáy lòi ra một dải nền xanh: lấy chiều cao của chính màn hình
  canvas.style.height = ''; const s = Math.min(screen.width, screen.height), h = canvas.clientHeight; if (navigator.standalone === true && canvas.clientWidth > h && s > h && s - h < 90) canvas.style.height = s + 'px';
} canvas.addEventListener('contextmenu', (e) => e.preventDefault()); canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); location.reload(); });
for (const k of ['gesturestart', 'dblclick']) document.addEventListener(k, (e) => e.preventDefault(), { passive: false }); // iPhone: chụm hai ngón hay chạm hai lần đều không phóng to trang

// ----- vòng lặp
let last = 0, label = '', hot = false;
let stats = null; const pace = new Pace(), steps = [], jolts = [], MAY = 'daoGioNom.may', BAN = 41, HINH = ['Tự động', 'Nét nhất', 'Nhẹ máy']; let began = 0, may = {}; // may: mức hình hợp với chính máy này, lần sau vào khỏi phải dò lại
try { may = JSON.parse(store.getItem(MAY)) ?? {}; } catch { /* chưa có thì dò từ đầu */ } may = { m: [1, 2].includes(may.m) ? may.m : 0, f: may.f === 1 ? 1 : 0, v: BAN, ...(may.v === BAN ? { r: [1, 2, 3, 4, 5, 6].includes(may.r) ? may.r : 0, s: may.s > 4 && may.s < 40 ? may.s : 0 } : { r: 0, s: 0 }) }; // f: 1 là chỉ vẽ 60 khung; v: bản này nhẹ hơn nên mức đã nhớ từ bản cũ thì bỏ, dò lại
function keepPace() { may.r = pace.rung; may.s = Math.round(pace.step * 10) / 10; try { store.setItem(MAY, JSON.stringify(may)); } catch { /* bị chặn lưu thì thôi */ } }
function setHinh() { Object.assign(pace, { cap: may.f === 1, fixed: may.m - 1 < 0 ? -1 : (may.m - 1) * 2, step: may.s, div: 1, level: 0, rung: 0, late: 0, trial: 0, back: 0, calm: 0 }); pace.w.length = 0; if (pace.fixed >= 0) pace.level = pace.fixed; else if (may.r > (pace.fast ? 3 : 1)) pace.go(Math.min(may.r - 1, pace.rungs.length - 1)); view.ease(pace.level); }
const gl = view.r.getContext(); let calls = 0;
function tune(ms) { const l = pace.level; if (!pace.add(ms)) return; if (l !== pace.level) view.ease(pace.level); if (!may.m) keepPace(); steps.push(`${Math.round((last - began) / 1000)}s→${pace.rung}(${pace.load.toFixed(1)})`); if (steps.length > 8) steps.shift(); }
// Safari chờ chip hình vẽ xong rồi mới gửi khung đi, và trên iPhone khung trước chưa đi thì chưa gọi khung sau. Vẽ ngay trong nhịp là mọi thứ nối đuôi nhau trong 8 mili giây;
// vẽ sẵn khung kế ngay sau nhịp thì chip hình làm song song, tới nhịp chỉ còn việc đưa lên. wipe: vừa đổi cỡ hình (khung bị xoá trắng) thì phải vẽ liền
const later = new MessageChannel(); let due = 0, wipe = false; later.port1.onmessage = () => { const t = due; due = 0; step(t); };
function frame(t) {
  requestAnimationFrame(frame); calls++; if (due) return; if (wipe || fit) return step(t); due = t; later.port2.postMessage(0);
}
function step(t) {
  const must = fit || wipe; wipe = false; if (fit) { fit = false; cover(); view.resize(); } const ms = t - last; if (ms <= 0 || mode === 'play' && !must && pace.skip(ms)) return; last = t; if (mode === 'play' && !document.hidden) { began ||= t; tune(ms); if (ms > 30 && ms < 2000 && ms > pace.step * pace.div * 1.7) { const k = (t - began) / 60000 | 0; jolts[k] = (jolts[k] ?? 0) + 1; } } const t0 = performance.now(); const dt = Math.min(0.05, pace.even(ms) / 1000); if (upright.matches) return;
  walk(dt); if (place === 'out' || net) roam(dt); else hostStep(dt); for (const c of crew.values()) follow(c, dt); petStep(dt); fishing(dt); callStep(dt); bugStep(dt); kiteStep(dt); starStep(dt); raceStep(dt); swimStep(dt); if ((tick += dt) > 0.12) { tick = 0; clock(); target = findTarget(); waves(place === 'in' ? 0.1 : clamp(1.15 - g.isle.land(pl.x, pl.z) / 11, 0.15, 1)); if (mode === 'play') music(show?.on ? 'hoi' : hourNow()); }
  const f = fish, text = f ? (f.state === 'show' ? 'Cất đi' : 'Kéo!') : target?.label ?? ''; if (text !== label) { label = text; $('act').textContent = text; $('act').hidden = !text; } if (hot !== (hot = f?.state === 'bite')) $('act').classList.toggle('hot', hot);
  if (shoot?.snap === 2) { shoot.snap = 0; if (pace.level) view.ease(pace.level); }
  if (mode === 'title') view.warm();
  if (shoot?.snap === 1 && pace.level) view.ease(0); // tấm ảnh thì lấy nét nhất
  view.draw(dt, { mail: g.unread, pl, folk: place === 'in' ? (khach && !hall ? [khach] : []) : show ? [VEO, ...folk] : callers.length ? [...folk, ...callers] : folk, wet: view.toWet, fish, crew: hall ? [...crew.values()].map((c) => ({ ...c, in: null })) : [...crew.values()], bugs, subs, kite, box, pets: petsHere(), mark: goalSpot(), hour: hourNow(), calm: calm.matches, held: showing ?? fish?.id }); if (shoot?.snap === 1) { develop(); shoot.snap = 2; } gl.flush(); drawEmotes(); if (stats) stats(ms, performance.now() - t0);
}
function meter() { // số đo thật của máy, để biết chậm ở đâu
  const box = $('stats'); box.textContent = 'Đang đo…'; if (box.hidden = !!stats) { stats = null; return; }
  let n = 0, sum = 0, top = 0, js = 0;
  stats = (ms, run) => { n++; sum += ms; top = Math.max(top, ms); js += run; if (sum < 1000) return; box.textContent = `gio-nom-${BAN} · màn ${Math.round(1000 / (pace.step || 16.7))}Hz · ${Math.round(n / sum * 1000)} khung/giây (máy gọi ${Math.round(calls / sum * 1000)})\nchậm nhất ${Math.round(top)}ms · mã ${(js / n).toFixed(1)}ms · bậc ${pace.rung} · ${canvas.width}×${canvas.height} \nđổi: ${steps.join(' ') || 'chưa'}\nkhựng từng phút: ${Array.from({ length: Math.min(12, ((last - began) / 60000 | 0) + 1) }, (_, i) => jolts[Math.max(0, ((last - began) / 60000 | 0) - 11) + i] ?? 0).join(' ')}`; n = sum = top = js = calls = 0; };
}
const upright = matchMedia('(orientation: portrait) and (max-width: 700px)');
setHinh(); sound.on = g.d.sound; sound.music = g.d.music; sound.vol = g.d.vol; view.setPlace('out'); view.toZoom = view.zoom = 1.25; hud(); clock(); if (!g.save()) toast('Trình duyệt đang chặn lưu, tiến trình sẽ mất khi đóng trang.');
if (guest) { const w = net.world; crew.set(0, person(0, w)); if (Array.isArray(w.crew)) for (const c of w.crew.slice(0, 6)) if (c && Number.isInteger(c.id)) crew.set(c.id, person(c.id, c)); pl.x += num(w.id, 0, 9) % 3 * 0.7; if (!free(pl.x, pl.z)) pl.x = START[0]; view.toZoom = view.zoom = 1; start(); }
if (guest) g.marks = []; if (!guest && !wild) settleIn(); for (let i = 0; i < 24 && bugs.length < 5; i++) spawnBug();
requestAnimationFrame((t) => { last = t; frame(t); });
if (location.search.includes('test')) window.__t = { g, camera, readMail, mine, wild, swim, subs, plunge, harbour, view, pl, folk, pets, stick, crew, guest, express, speak, get net() { return net; }, get fish() { return fish; }, get target() { return target; }, get mode() { return mode; }, get place() { return place; }, get yard() { return yard; }, get edit() { return edit; }, get panel() { return panel; }, get busy() { return busy; }, shift(ms) { clockShift += ms; view.hour = -1; g.rollDay(); }, things, bugs, spawnBug, bugNow: bugStep, enterHall, get hall() { return hall; }, get kite() { return kite; }, get box() { return box; }, kiteNow() { kiteT = 0; }, starNow() { starT = 0; }, get star() { return star; }, goTo, free, openPanel, closePanel, get yard() { return yard; }, get race() { return race; }, startRace, talk, census, morning, settleIn, invite, get khach() { return khach; }, bell() { bellT = 0; }, usher, castAt, waterNear, callers, callIn, meet, popBottle, learned };
if ('serviceWorker' in navigator && isSecureContext) { // có bản mới: đang ở trang chủ thì lên luôn, đang chơi thì chỉ nhắc
  const sw = navigator.serviceWorker; sw.register('sw.js').then((reg) => document.addEventListener('visibilitychange', () => { if (!document.hidden) reg?.update().catch(() => {}); })).catch(() => {});
  if (sw.controller) sw.addEventListener('controllerchange', () => { if (mode === 'title' && $('tk').hidden && !guest) location.reload(); else toast('Có bản mới rồi! Vào Cài đặt, bấm Về trang chủ là lên.'); });
}
