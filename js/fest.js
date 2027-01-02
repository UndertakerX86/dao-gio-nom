import { table } from './tieng.js';
// Lễ trong năm, sinh nhật và hội thi. Ngày âm lịch ghi sẵn cho vài năm tới.
// shortcut: hết bảng ngày âm năm 2031 thì Tết và Trung Thu không hiện nữa, cần ghi thêm.
const TET = ['2027-02-06', '2028-01-26', '2029-02-13', '2030-02-03', '2031-01-23'], THU = ['2027-09-15', '2028-10-03', '2029-09-22', '2030-09-12', '2031-10-01'];
const near = (list, d, a, b) => list.some((s) => { const [y, m, n] = s.split('-').map(Number), k = Math.round((new Date(d.getFullYear(), d.getMonth(), d.getDate()) - new Date(y, m - 1, n)) / 864e5); return k >= a && k <= b; });
const nth = (d, k, n) => d.getDay() === k && Math.ceil(d.getDate() / 7) === n;
// coins: lì xì; gifts: quà chia vòng cho từng người; deco: món bày trước nhà, trước tiệm; fire: tối có pháo hoa; race: hội thi
export const FEST = {
  tet: { name: 'Tết', on: (d) => near(TET, d, -1, 3), coins: [200, 500], gifts: ['caydao', 'banhchung'], deco: 'caydao', fire: true, hi: ['Năm mới sức khỏe dồi dào, câu đâu trúng đó! Lì xì nè.', 'Chúc mừng năm mới! Ăn miếng bánh chưng lấy may nha.', 'Tết rồi, ai cũng thêm một tuổi. Cầm phong bao đỏ cho vui!'] },
  nammoi: { name: 'Năm mới', on: (d) => d.getMonth() === 0 && d.getDate() === 1, gifts: ['bongbay'], deco: 'bongbay', fire: true, hi: ['Ngày đầu năm, tối nay nhớ ra ngắm pháo hoa nha!', 'Năm mới vui vẻ! Chùm bóng này cho bạn treo trước nhà.', 'Năm cũ qua rồi, năm nay đảo mình còn vui hơn nữa!'] },
  trungthu: { name: 'Trung Thu', on: (d) => near(THU, d, -1, 1), gifts: ['denongsao', 'banhtrung'], deco: 'denongsao', hi: ['Trăng rằm tròn vo kìa! Cầm đèn đi rước với cả đảo nha.', 'Bánh nướng mới ra lò, ăn với trà là nhất.', 'Trung Thu vui vẻ! Ai cũng được làm con nít một bữa.'] },
  hoatrang: { name: 'Đêm hoá trang', on: (d) => d.getMonth() === 9 && d.getDate() === 31, gifts: ['bingo'], deco: 'bingo', hi: ['Hù! Giật mình chưa? Chưa hả… thôi cho quả bí nè.', 'Cho quà hay bị ghẹo? Thôi, cho quà trước cho chắc!', 'Đêm nay ai cũng giả làm ma, mà dễ thương quá trời.'] },
  noel: { name: 'Giáng Sinh', on: (d) => d.getMonth() === 11 && (d.getDate() === 24 || d.getDate() === 25), gifts: ['caythong', 'hopqua', 'nguoituyet'], deco: 'caythong', hi: ['Giáng Sinh ấm áp nha! Quà này để dưới gốc cây đó.', 'Đảo mình không có tuyết, nên tụi này làm người tuyết bằng bông.', 'Nghe tiếng chuông chưa? Ai ngoan là có quà liền!'] },
  sn: { name: 'Sinh nhật bạn', gifts: ['banhkem', 'hopqua', 'bongbay'], deco: 'bongbay', hi: ['Chúc mừng sinh nhật! Cả đảo nhớ ngày này từ lâu rồi.', 'Sinh nhật vui vẻ! Ước gì đi rồi hãy thổi nến nha.', 'Thêm một tuổi, thêm một năm vui. Quà của bạn nè!'] },
  hoi: { name: 'Đêm hội gió nồm', deco: 'longden', fire: true }, // đêm hội trong cốt truyện, không theo ngày nào
  thica: { name: 'Hội thi câu', on: (d) => nth(d, 6, 2), race: 'fish', cup: 'cupca' },
  thibo: { name: 'Hội bắt bọ', on: (d) => nth(d, 6, 4), race: 'bug', cup: 'cupbo' },
};
export const isDay = (s, d) => Array.isArray(s) && d.getMonth() + 1 === s[0] && d.getDate() === s[1];
export const festOf = (d, sn) => (isDay(sn, d) ? 'sn' : Object.keys(FEST).find((k) => FEST[k].on?.(d)) ?? null);
export const RACE = { time: 180, marks: [[10, 300], [20, 900], [32, 2000]] }; // giây mỗi lượt; đạt điểm nào thì được bấy nhiêu xu
export const racePts = (price) => Math.min(12, 2 + Math.round(price / 120));

table(FEST, 'name hi');
