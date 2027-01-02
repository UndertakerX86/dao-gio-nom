// Khối hình của đợt sưu tầm thứ hai: cá, bọ, đồ biển, cổ vật, tranh và đồ chế theo công thức nhặt được
import { O, B, K, polygon, plank, bead, pearl, loop, two, spray, daisy } from './models.js';
import { mon, lazy } from './convat.js';
import { slab, star } from './finds.js';
import { TRANH, shapes, fakes } from './tranh.js';
const PI = Math.PI, H = PI / 2, { sin, cos } = Math;

const shift = (parts, x) => parts.flat(9).map((q) => ({ ...q, p: q.p.map((v, i) => (i % 3 ? v : v + x)) }));

function abs(v) { return Math.abs(v); }



// Tranh đặt trên giá ba chân: khung dựng bằng Blender, rồi từng lớp hình nổi lên một chút
const easel = (id, gia) => [mon('khungtranh'), shapes(id, gia).map(({ c, p }, i) => polygon(c, p.map(([x, y]) => [Math.max(-.44, Math.min(.44, x * .0088)), .72 + Math.max(-.31, Math.min(.31, y * .0088))]), .004 + i * .0022))];
export const TRANH3 = lazy([...Object.keys(TRANH), ...fakes.map((id) => 'gia_' + id)], (id) => id.startsWith('gia_') ? easel(id.slice(4), true) : easel(id));

const bamboo = (x, z, h, y = 0, c = '#B9C46A', rot = null, r = .035) => [K(c, r, r, h, x, y, z, rot, 9), ...(rot ? [] : loop(Math.max(1, Math.round(h / .28)), (i) => K('#8FA04A', r * 1.18, r * 1.18, .022, x, y + .12 + i * .28, z, null, 9)))];
const log = (x, y, z, w, r, rot = [0, 0, H]) => [K('than', r, r, w, x, y, z, rot, 16), two((s) => K('rom', r * .86, r * .86, .012, x + s * w / 2, y, z, rot, 16))];
export const CHAI = [K('#8FD0B8', .085, .085, .26, 0, .09, 0, [1.35, 0, .5], 14), K('#8FD0B8', .085, .035, .07, 0, .11, 0, [1.35, 0, .5], 12), K('#FFF2D8', .045, .045, .20, 0, .10, .005, [1.35, 0, .5], 10)];
