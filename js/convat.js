// Cá, bọ, sinh vật biển dựng bằng Blender (xem blender/). Mỗi con chỉ được bung ra lúc cần vẽ.
import { CON } from './luoi.js';
import { of } from './data.js';
const lin = Array.from({ length: 128 }, (_, i) => { const c = i / 127; return c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4; });
export function con(id) {
  const s = atob(CON[id]); let at = 0;
  const num = () => { let v = 0, k = 1, b; do { b = s.charCodeAt(at++); v += (b & 127) * k; k *= 128; } while (b > 127); return v % 2 ? -(v + 1) / 2 : v / 2; };
  const nv = num(), nf = num(), q = num() / 1e7, run = (n, step) => { const a = new Array(n); for (let j = 0; j < n; j++) a[j] = num() + (j >= step ? a[j - step] : 0); return a; };
  const p = run(nv * 3, 3).map((v) => v * q), k = run(nv * 3, 3).map((v) => lin[v]), i = run(nf * 3, 1), n = new Array(nv * 3).fill(0);
  for (let t = 0; t < i.length; t += 3) {
    const [a, b, c] = [i[t] * 3, i[t + 1] * 3, i[t + 2] * 3], ux = p[b] - p[a], uy = p[b + 1] - p[a + 1], uz = p[b + 2] - p[a + 2], vx = p[c] - p[a], vy = p[c + 1] - p[a + 1], vz = p[c + 2] - p[a + 2];
    const x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx; for (const e of [a, b, c]) { n[e] += x; n[e + 1] += y; n[e + 2] += z; }
  }
  for (let e = 0; e < n.length; e += 3) { const l = Math.hypot(n[e], n[e + 1], n[e + 2]) || 1; n[e] /= l; n[e + 1] /= l; n[e + 2] /= l; }
  return { p, n, k, i };
}
const lazy = (ids) => Object.defineProperties({}, Object.fromEntries(ids.map((id) => [id, { enumerable: true, get: () => con(id) }])));
export const FISH = lazy(of('fish')), BUGS = lazy(of('bug')), SEA = lazy(of('lan'));
