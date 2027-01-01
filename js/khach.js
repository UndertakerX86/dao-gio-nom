// Khách ghé đảo: ai tới ngày nào thì tính từ số đảo và tuần đó, nên tải lại trang vẫn đúng người
import { hash, rng } from './island.js';

export const GHE = {
  ac: { id: 'ac', name: 'Marlowe', pitch: 1.2, tin: 'Marlowe ghé bến bán tranh. Nhớ soi kỹ rồi hãy mua.',
    hi: ['Chào người bạn có con mắt tinh đời! Tranh mới cập bến, mực còn thơm.', 'Lại đây, lại đây! Sóng đánh ướt hai bức, bốn bức này thì khô ráo.', 'Tranh tìm người, chớ người không tìm tranh. Mời xem.'],
    het: ['Hôm nay bán vậy đủ rồi. Để dành mấy bức cho đảo bên nữa chớ.', 'Cầm tranh về đi, treo lên rồi đứng xa ba bước mà ngắm.'] },
};
const TUAN = ['ac', 'ac', '', '', '', '']; // thứ hai tới thứ sáu và chủ nhật; thứ bảy để dành
export function visitor(d, seed) { // mã người khách của ngày d, '' là hôm nay không có ai
  const day = (d.getDay() + 6) % 7, tuan = Math.floor((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5 - day) / 7); if (day === 5) return '';
  const r = rng(hash('tuan' + tuan + seed)), L = [...TUAN], a = []; while (L.length) a.push(...L.splice(Math.floor(r() * L.length), 1)); return a[day === 6 ? 5 : day];
}
