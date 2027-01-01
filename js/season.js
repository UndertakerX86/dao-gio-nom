// Mùa, thời tiết và đêm sao băng. Tính ra từ ngày giờ và đảo, không lưu gì, nên khách sang chơi cũng thấy đúng trời đó.
import { rng, hash } from './island.js';
const day = (d) => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
export const inMonths = (m, k) => !m || (m[0] <= m[1] ? k >= m[0] && k <= m[1] : k >= m[0] || k <= m[1]);
export const season = (d) => ['dong', 'xuan', 'xuan', 'xuan', 'ha', 'ha', 'ha', 'thu', 'thu', 'thu', 'dong', 'dong'][d.getMonth()];
const RAIN = { xuan: 0.2, ha: 0.28, thu: 0.24, dong: 0.14 };
const dark = (d) => d.getHours() >= 19 || d.getHours() < 5;
export function starry(d, seed) { // đêm có sao băng: cứ ba bốn đêm một lần, kéo dài từ tối tới gần sáng
  if (!dark(d)) return false; const e = new Date(d); e.setHours(e.getHours() - 6); return rng(hash('saobang' + day(e) + seed))() < 0.3;
}
export function weather(d, seed) { // 'nang' | 'may' | 'mua', đổi ba tiếng một lần
  if (starry(d, seed)) return 'nang'; const r = rng(hash(`troi${day(d)}-${Math.floor(d.getHours() / 3)}-${seed}`))(), p = RAIN[season(d)]; return r < p ? 'mua' : r < p + 0.24 ? 'may' : 'nang';
}
