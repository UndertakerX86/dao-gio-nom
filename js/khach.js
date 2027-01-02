import { table } from './tieng.js';
// Khách ghé đảo: ai tới ngày nào thì tính từ số đảo và tuần đó, nên tải lại trang vẫn đúng người
import { hash, rng } from './island.js';

export const GHE = {
  ac: { id: 'ac', name: 'Marlowe', pitch: 1.2, tin: 'Marlowe ghé bến bán tranh. Nhớ soi kỹ rồi hãy mua.',
    hi: ['Chào người bạn có con mắt tinh đời! Tranh mới cập bến, mực còn thơm.', 'Lại đây, lại đây! Sóng đánh ướt hai bức, bốn bức này thì khô ráo.', 'Tranh tìm người, chớ người không tìm tranh. Mời xem.'],
    het: ['Hôm nay bán vậy đủ rồi. Để dành mấy bức cho đảo bên nữa chớ.', 'Cầm tranh về đi, treo lên rồi đứng xa ba bước mà ngắm.'] },
  de: { id: 'de', name: 'Bramble', pitch: 1.1, tin: 'Bramble gánh hàng vải lạ ghé bến!',
    hi: ['Gánh nặng quá trời! Mua giùm ta một món cho nhẹ vai coi.', 'Vải này chợ nào cũng không có, chỉ có trên vai ta thôi.', 'Lại sờ thử đi, mát tay lắm đó.'] },
  lung: { id: 'lung', name: 'Hobnail', pitch: 0.95, tin: 'Hobnail ghé bến, mang theo cách chế đồ mới.',
    hi: ['Chào bạn thợ! Ta đi khắp nơi, chỗ nào thiếu đồ nghề thì đổi.', 'Búa ta có, đinh ta có, chỉ thiếu đúng một thứ.'], het: ['Đồ bạn đưa tốt lắm! Lần sau ghé ta lại đổi tiếp.'] },
  sen: { id: 'sen', name: 'Dewdrop', pitch: 1.6, tin: 'Dewdrop bò tới bến với mấy chậu hoa lai hiếm.',
    hi: ['Ta đi… chậm… nên hoa nở dọc đường luôn rồi nè.', 'Hoa lai đó nha. Trồng cạnh nhau là tụi nó tự đẻ thêm.'], het: ['Chậu còn lại… ta để dành… cho đảo kế bên.'] },
  veo: { id: 'veo', name: 'Cicada', pitch: 1.45, tin: 'Cicada tới hát tối nay! Đang đợi gần bến tàu.',
    hi: ['Tối thứ bảy rồi đó! Gọi cả đảo ra nghe hát không?', 'Đèn đảo sáng quá, nhìn là muốn hát liền.'], het: ['Hát nữa là khản cổ mất! Hẹn bạn tối thứ bảy tới nha.'] },
};
const TUAN = ['ac', 'ac', 'de', 'lung', 'sen', '']; // thứ hai tới thứ sáu và chủ nhật
export function visitor(d, seed) { // mã người khách lúc d, '' là không có ai. Tối thứ bảy là của Cicada
  const day = (d.getDay() + 6) % 7, tuan = Math.floor((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5 - day) / 7); if (day === 5) return d.getHours() >= 18 ? 'veo' : '';
  const r = rng(hash('tuan' + tuan + seed)), L = [...TUAN], a = []; while (L.length) a.push(...L.splice(Math.floor(r() * L.length), 1)); return a[day === 6 ? 5 : day];
}

table(GHE, 'tin hi het');
