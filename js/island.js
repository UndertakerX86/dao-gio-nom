import { t } from './tieng.js';
// Hình dạng đảo sinh từ một con số, nên mỗi người chơi có một đảo riêng mà chỉ cần lưu con số đó.
export const N = 50, MID = N / 2;
export const NATIVE = ['xoai', 'cam', 'thanhlong'], FAR = ['mangcut', 'chomchom']; // FAR: quả chỉ có ở đảo lạ
export const WILD = [null, { name: t`Đảo Rừng Quả`, n: [24, 4, 10, 10] }, { name: t`Đảo Đá Ngủ`, n: [13, 9, 9, 12] }, { name: t`Đảo Ngàn Hoa`, n: [12, 4, 10, 34] }]; // n: cây, đá, dừa, hoa

export function rng(a) { // mulberry32
  return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export function hash(text) { let h = 2166136261; for (const c of text) h = Math.imul(h ^ c.codePointAt(0), 16777619); return h >>> 0; }
export const key = (x, y) => y * N + x;

export const HOUSES = [ // góc trên trái, cỡ; cửa ở giữa mặt nam
  { id: 'home', x: MID - 6, y: MID - 8, w: 4, h: 3 }, { id: 'shop', x: MID + 2, y: MID - 8, w: 4, h: 3 },
  { id: 'meo', x: MID - 10, y: MID - 2, w: 2, h: 2 }, { id: 'nghe', x: MID + 8, y: MID - 1, w: 2, h: 2 }, { id: 'ech', x: MID + 4, y: MID + 6, w: 2, h: 2 },
  { id: 'tam', x: MID + 2, y: MID + 3, w: 2, h: 1 },
].map((b) => ({ ...b, door: [b.x + (b.w >> 1) - (b.w === 2 ? 1 : 0), b.y + b.h] }));

export function makeIsland(seed, wild = 0) { // wild: đảo hoang, không nhà cửa, không lối mòn
  const houses = wild ? [] : HOUSES, big = wild ? 14.5 : 15.6, bumpy = wild ? 1.35 : 1;
  const rnd = rng(seed), f = Array.from({ length: 6 }, () => rnd() * Math.PI * 2);
  const wob = (a, k) => 1.1 * Math.sin(2 * a + f[0]) * k + 0.7 * Math.sin(3 * a + f[1]) * k + 0.4 * Math.sin(5 * a + f[2]) * k;
  // Ba trường khoảng cách (đơn vị ô), dương là nằm trong
  const land = (x, z) => big + wob(Math.atan2(z - MID, x - MID), bumpy) - Math.hypot(x - MID, z - MID);
  const px = MID - 5.4, pz = MID + 5;
  const pond = (x, z) => { const dx = x - px, dz = (z - pz) * 1.25, a = Math.atan2(dz, dx); return 3.1 + 0.35 * Math.sin(2 * a + f[3]) + 0.25 * Math.sin(3 * a + f[4]) - Math.hypot(dx, dz); };
  let coast = MID; while (land(MID, coast + 1) > 0.6) coast++;
  const dock = { x: MID, y0: coast + 1, y1: coast + 6 };
  const lines = [[MID, wild ? coast - 2 : MID - 3.5, MID, coast]];
  for (const b of houses) { const [x, y] = b.door, jx = Math.abs(x - MID) < 1 ? MID : x, jy = Math.max(y, MID - 3.5); lines.push([x, y, jx, jy], [jx, jy, MID, jy]); }
  const path = (x, z) => {
    let d = 99;
    for (const [ax, az, bx, bz] of lines) { const vx = bx - ax, vz = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * vx + (z - az) * vz) / (vx * vx + vz * vz || 1))); d = Math.min(d, Math.hypot(x - ax - vx * t, z - az - vz * t)); }
    return 0.62 + 0.1 * Math.sin(x * 2.1 + f[5]) * Math.cos(z * 1.7) - d;
  };

  const tile = new Uint8Array(N * N), solid = new Uint8Array(N * N); // 0 nước, 1 cát, 2 cỏ, 3 cầu tàu
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const l = land(x, y), p = pond(x, y);
    tile[key(x, y)] = l < 0.6 || p > -0.5 ? 0 : l < 2.9 ? 1 : 2;
  }
  for (let y = dock.y0; y <= dock.y1; y++) tile[key(dock.x, y)] = 3;
  for (const b of houses) for (let y = b.y; y < b.y + b.h; y++) for (let x = b.x; x < b.x + b.w; x++) solid[key(x, y)] = 1;

  // Cây, đá, dừa: luôn cách nhau và cách nhà một ô nên không bao giờ bịt lối
  const free = (x, y, want) => {
    if (tile[key(x, y)] !== want || path(x, y) > -0.5 || pond(x, y) > -1.4) return false;
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) if (solid[key(x + i, y + j)]) return false;
    return !houses.some((b) => Math.abs(x - b.door[0]) < 2 && y >= b.door[1] && y < b.door[1] + 2);
  };
  const scatter = (n, want, mark) => {
    const out = [];
    for (let i = 0; i < 900 && out.length < n; i++) {
      const x = 3 + Math.floor(rnd() * (N - 6)), y = 3 + Math.floor(rnd() * (N - 6));
      if (free(x, y, want) && !out.some((o) => o[0] === x && o[1] === y)) { out.push([x, y]); if (mark) solid[key(x, y)] = 1; }
    }
    return out;
  };
  const [a, b, c, d] = wild ? WILD[wild].n : [15, 5, 8, 12], trees = scatter(a, 2, true), rocks = scatter(b, 2, true), palms = scatter(c, 1, true), flowers = scatter(d, 2, false);
  for (const [x, y] of trees) solid[key(x, y)] = 0; // cây ăn quả nằm trong tiến trình, Game tự đánh dấu
  return { seed, houses, land, pond, path, tile, solid, dock, trees, rocks, palms, flowers, native: NATIVE[seed % 3] };
}

// Đường đi ngắn nhất qua các ô; goal(x, y) trả về true ở ô đích. Trả về danh sách tâm ô.
export function findPath(open, sx, sy, goal, limit = N * N) {
  const from = new Map([[key(sx, sy), -1]]), q = [[sx, sy]];
  for (let i = 0; i < q.length && i < limit; i++) {
    const [x, y] = q[i];
    if (goal(x, y)) { const out = []; for (let k = key(x, y); k !== -1; k = from.get(k)) out.push([k % N, (k / N) | 0]); return out.reverse().slice(1); }
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) {
      const a = x + dx, b = y + dy;
      if (a < 0 || b < 0 || a >= N || b >= N || from.has(key(a, b)) || !open(a, b)) continue;
      if (dx && dy && !(open(a, y) && open(x, b))) continue; // không cắt góc
      from.set(key(a, b), key(x, y)); q.push([a, b]);
    }
  }
  return null;
}
