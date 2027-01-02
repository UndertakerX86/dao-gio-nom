import { t, table } from './tieng.js';
// Nếp sống của dân đảo: giờ nào làm gì, đang làm thì nói gì, gặp nhau thì tán chuyện gì, nhớ quà ra sao, sang nhà chơi thì khen gì.
// gio: 24 chữ, mỗi giờ một chữ. z ngủ trong nhà, t thể dục, c câu cá, v tưới hoa, d đọc sách, h hát, a ăn, n nằm nghỉ, s nhặt vỏ sò, chấm là đi dạo.
// di: bước nhanh chậm. Hai chủ tiệm không có ở đây: tiệm lúc nào cũng có người trông.
export const NEP = {
  meo: { tinh: 'Lười mà vui', di: 0.95, gio: '.c.zzzzzzzann.nc..a.cch.', lam: { c: 'Suỵt… cá đang ngửi mồi. Tớ thì đang ngửi cá.', a: 'Bữa sáng của tớ đó. Ừ, giờ này mới sáng.', n: 'Tớ không lười đâu. Tớ đang sạc pin.', h: 'Meo~ à không, tớ đang luyện giọng đó.' },
    day: 'Oáp… năm phút nữa thôi… Ủa, cậu hả? Thôi được, tớ dậy.', nho: ['{x} cậu tặng hôm nọ tớ đem kê chân giường. Hết cập kênh luôn!', '{x} cậu tặng, tớ để cạnh gối đó. Ngủ ngon hẳn.', 'Tớ vẫn nhớ {x} cậu tặng. Nằm mơ còn thấy!'], lau: 'Cậu đi đâu {n} ngày vậy? Tớ thức đợi… được mười phút.',
    vao: 'Tớ sang chơi nè. Nhà cậu có chỗ nào nằm êm không?', ngam: ['{x} này nằm được không ta?', 'Tớ thích {x} nha.', 'Ấm ghê. Buồn ngủ quá…'], ve: 'Vui ghê. Tớ về ngủ bù đây, cầm cái này nha.' },
  nghe: { tinh: 'Chậm mà chắc', di: 1.05, gio: 'zzzzzttvv.van..vv.ad..zz', lam: { t: 'Một, hai. Một, hai. Già mà dẻo lắm nghen!', v: 'Tưới sáng với chiều thôi, tưới trưa là nó khóc.', a: 'Trái nhà trồng đó, ngọt lịm. Bạn ăn hông?', n: 'Nghỉ trưa chút. Trâu cũng cần bóng mát.', d: 'Cuốn này dạy ủ phân. Hay hết biết!' },
    day: 'Ai đó… à bạn hả. Gà chưa gáy mà, có chuyện gì hông?', nho: ['{x} bạn cho, tui ủ làm phân rồi. Cây mừng lắm!', '{x} bạn tặng tui để ngay cửa sổ, sáng nào cũng ngó.', '{x} bữa trước đó, tui khoe khắp xóm rồi nghen!'], lau: '{n} ngày rồi mới thấy bạn. Cây cối nó hỏi thăm hoài.',
    vao: 'Tui qua chơi nè. Nhà bạn có thiếu chậu cây nào hông?', ngam: ['{x} coi chắc chắn à nghen.', 'Chà, {x} này khéo tay lắm mới làm được.', 'Để thêm chậu cây góc này là đẹp.'], ve: 'Thôi tui về tưới cây. Gởi bạn chút quà vườn nghen.' },
  ech: { tinh: 'Ham vui, nhiều chuyện', di: 1.6, gio: 'zzzzzzztss.ha.c.sha.hh..', lam: { t: 'Nhảy! Nhảy! Cái này tớ giỏi nhất đảo!', s: 'Sóng vừa giấu cái gì ở đây! Tớ thấy rõ ràng mà!', h: 'Ộp ộp là lá la! Cậu bè giọng hai nha?', a: 'Ăn mau rồi đi chơi tiếp! Nuốt cái ực!', c: 'Tớ với con cá đang thi nhìn nhau. Tớ sắp thắng!' },
    day: 'Ộp?! Có chuyện hả? Chuyện gì? Kể tớ nghe liền đi!', nho: ['{x} cậu tặng tớ đội lên đầu đi chơi. Ai cũng cười!', '{x} cậu tặng tớ đem khoe với ốc. Ốc khen đó!', '{x}! Cậu nhớ không? Tớ ôm ngủ luôn đó!'], lau: 'Trời ơi {n} ngày! Tớ có {n} chuyện chưa kể cho cậu!',
    vao: 'Tớ tới rồi! Nhà cậu có gì vui? Cho tớ coi hết nha!', ngam: ['Oa, {x}! Nhảy lên được không?', '{x} này kêu không ta?', 'Nhà cậu vang ghê, hát đã lắm!'], ve: 'Về đây! Mai tớ kể cả đảo nghe nhà cậu đẹp! Tặng cậu nè!' },
  tep: { tinh: 'Mê nước, khéo tay', di: 1.3, gio: 'zzzzzzttccs.ansscca..h.z', lam: { t: 'Khởi động kỹ mới xuống nước được nha!', c: 'Thật ra tớ bắt bằng tay nhanh hơn. Mà câu vui hơn.', s: 'Cục đá này tên Bống. Cục kia chưa có tên.', a: 'Ăn xong phải chờ ba mươi phút mới được bơi đó.', n: 'Nằm ngửa vầy là y như nổi trên nước luôn.', h: 'Bài này tớ học của sóng đó.' },
    day: 'Ưm… tớ đang mơ thấy biển. Cậu cần tớ hả?', nho: ['{x} cậu tặng tớ thả xuống nước thử. Nó chìm.', '{x} cậu tặng nằm trong bộ sưu tập của tớ rồi!', '{x} tớ đặt tên rồi đó. Tên giống tên cậu!'], lau: '{n} ngày không gặp! Nước lên xuống bao nhiêu lần rồi đó.',
    vao: 'Chào! Tớ lau chân kỹ rồi mới vào đó nha.', ngam: ['{x} mà thả xuống nước thì nổi không?', '{x} trơn láng ghê, thích thật.', 'Góc này để hồ cá là hết ý.'], ve: 'Tớ về kẻo nước rút. Cậu giữ cái này nha!' },
  sim: { tinh: 'Nhút nhát, mê đọc', di: 1.15, gio: 'dzzzzzzzzadd.dvv.dad.dd.', lam: { d: 'Suỵt… sắp tới đoạn hay. Bạn ngồi cạnh cũng được.', a: 'Mình ăn hơi chậm. Bạn đừng nhìn nhé.', v: 'Mình tưới mà gai cứ vướng vào lá hoài.' },
    day: 'Á… mình chưa chải gai! Khoan hãy nhìn nhé…', nho: ['{x} bạn tặng… mình ép vào sổ rồi. Hơi khó ép.', '{x} bạn tặng, mình ghi vào nhật ký hôm đó đấy.', '{x}… mình vẫn giữ kỹ lắm. Cảm ơn bạn lần nữa.'], lau: '{n} ngày rồi… mình tưởng bạn quên mình.',
    vao: 'Mình… vào được chứ? Mình sẽ đi thật nhẹ.', ngam: ['{x} đẹp quá…', 'Mình mà có {x} chắc vui lắm.', 'Ngồi đây đọc sách là nhất.'], ve: 'Hôm nay vui lắm. Mình… có cái này cho bạn.' },
  gung: { tinh: 'Khéo miệng, thích diễn', di: 1.25, gio: 'h..dzzzzzzza.t.ss.ahh..h', lam: { d: 'Sách ảo thuật đó. Trang cuối tự biến mất rồi.', a: 'Nhìn kỹ nhé: trái cây biến mất! Vào bụng tôi.', t: 'Ảo thuật gia phải dẻo. Một, hai, xoạc!', s: 'Tôi tìm đồng xu hôm qua lỡ biến mất thật.', h: 'Kính thưa quý khán giả! À, có mình cậu. Cũng được.' },
    day: 'Hừm, ai gọi ngôi sao dậy giờ này? À, khán giả ruột!', nho: ['{x} cậu tặng… tôi làm nó biến mất rồi. Lỡ tay.', '{x} cậu tặng đang là đạo cụ chính của tôi đó.', '{x} đó hả? Món duy nhất tôi không dám biến mất.'], lau: 'Cậu biến mất {n} ngày! Chỉ tôi chiêu đó đi.',
    vao: 'Khách quý tới! Trải thảm đỏ chưa? Thôi, đùa đó.', ngam: ['{x} này giấu thỏ được đó.', 'Tôi chỉ ngắm {x} thôi. Thật mà.', 'Ánh sáng đẹp, diễn ở đây được!'], ve: 'Màn cuối: món quà hiện ra trong túi cậu. Ta-đa!' },
  buoi: { tinh: 'Hiền, lo người khác đói', di: 0.95, gio: 'zzzzzvttaccaanv.caa.dzzz', lam: { v: 'Rau thơm đó cháu. Chiều nấu canh là hết ý.', t: 'Tập cho tiêu bữa sáng, để còn ăn bữa sáng thứ hai.', a: 'Ngồi xuống ăn với bác miếng, còn nhiều lắm!', c: 'Cá này mà kho tiêu thì… thôi bác đói rồi.', n: 'Gấu ngủ trưa là chuyện thường, cháu ạ.', d: 'Sách nấu ăn đó. Bác đọc mà chảy cả nước miếng.' },
    day: 'Hả, cháu đói à? Khuya mà đói là phải gọi bác đúng rồi.', nho: ['{x} cháu cho, bác thử nấu rồi… thôi đừng hỏi.', '{x} cháu tặng làm bác vui cả tuần.', 'Nhờ {x} của cháu mà bếp bác ấm hẳn lên!'], lau: '{n} ngày rồi, cháu có ăn uống đàng hoàng không đó?',
    vao: 'Bác qua chơi đây. Bếp đâu, để bác coi bếp trước!', ngam: ['{x} tốt đó cháu.', 'Có {x} là ra dáng nhà cửa rồi.', 'Thoang thoảng mùi gì ngon ngon…'], ve: 'Bác về nấu cơm. Cháu cầm chút này ăn cho chóng lớn.' },
  lua: { tinh: 'Lanh lẹ, chịu khó', di: 1.9, gio: 'zzzzzttt.sv.a.sv.ta.h.zz', lam: { t: 'Hai trăm linh một! Hai trăm linh hai! Sếp đếm phụ em!', s: 'Em gom vỏ sò cho sếp nè! À mà… cái này em xin nha.', v: 'Em tưới lẹ lắm sếp, ướt em nhiều hơn ướt hoa!', a: 'Em ăn có năm giây thôi, rồi làm tiếp liền!', h: 'Chít chít! Bài này không có lời đâu sếp!' },
    day: 'Dạ có em! Em dậy rồi! Em chưa hề ngủ! …Khò.', nho: ['{x} sếp cho, em cất kỹ tới mức quên chỗ luôn rồi!', '{x} sếp tặng em lau mỗi ngày ba lần đó!', 'Em kể ai cũng nghe: sếp tặng em {x} đó!'], lau: 'Sếp! {n} ngày! Em tưởng sếp bỏ tụi em rồi chớ!',
    vao: 'Em tới phụ việc! À không, tới chơi. Em quen miệng.', ngam: ['{x} to gấp ba em luôn!', 'Để em lau {x} cho sếp nha!', 'Gầm bàn sạch ghê, em ưng!'], ve: 'Em về trực đây sếp! Quà của em, sếp cất kỹ nha!' },
};
export const doing = (id, h) => NEP[id]?.gio[Math.floor(h) % 24] ?? '.';

// Hai người gặp nhau thì nói qua nói lại, người đứng trước trong tên mở lời. Câu phải ngắn vì hiện trong bong bóng.
export const CHUYEN = {
  'meo nghe': [['Cậu đi bộ nữa hả?', 'Đi chớ. Bạn đi hông?', 'Tớ đi bằng mắt rồi.', 'Vậy tui đi thay phần bạn.']],
  'meo ech': [['Cậu nhảy nhỏ tiếng được không?', 'Được! Ộp! Ộp! Ộp!', '…Tớ đi chỗ khác nằm vậy.']],
  'meo tep': [['Cậu bắt cá giỏi ghê.', 'Chia cậu một con nha?', 'Cậu là bạn tốt nhất đời tớ.']],
  'nghe buoi': [['Bữa nay vườn có rau mới nghen.', 'Để bác nấu nồi canh!', 'Tui đem thêm trái mướp.']],
  'nghe lua': [['Chạy chi mà chạy dữ vậy?', 'Em đang đi chậm đó bác!', 'Ờ… vậy lúc nhanh ra sao?']],
  'ech sim': [['Cậu đọc gì vậy? Kể đi!', 'Ơ… chuyện con ếch.', 'Có tớ trong đó hả?!']],
  'ech gung': [['Cậu biến ra kẹo được không?', 'Được. Nhắm mắt lại.', 'Ủa, cậu đi đâu rồi?']],
  'tep lua': [['Xuống bơi không?', 'Em nhỏ, sóng nó tha em mất!', 'Nắm tay tớ là được mà.']],
  'sim gung': [['Bạn… cho mình xem lại trò hôm qua nhé?', 'Riêng cậu thì mười lần cũng được.', 'Mình biết đồng xu ở đâu rồi đó.']],
  'buoi lua': [['Ăn chậm thôi cháu.', 'Em ăn xong rồi bác!', 'Bác còn chưa múc mà?']],
  'meo buoi': [['Bác nấu gì mà thơm vậy?', 'Cá kho. Cháu ăn không?', 'Tớ tới từ hôm qua rồi.']],
  'nghe sim': [['Hoa sim bữa nay nở đẹp ha.', 'Dạ… bác tưới khéo quá.', 'Nó nghe bạn đọc sách đó.']],
};
export const CHUNG = [
  ['Bữa nay trời đẹp ghê.', 'Ừ, gió nồm mát quá.'], ['Nghe nói tiệm có đồ mới.', 'Lát mình ghé coi nha.'], ['Hôm qua cậu ngủ ngon không?', 'Ngon, mà mơ thấy cá bay.'],
  ['{p} dễ thương ghê ha.', 'Ừ, từ hồi {p} tới đảo vui hẳn.'], ['Cậu thấy sao băng chưa?', 'Chưa, mà tớ ước sẵn rồi.'], ['Có ai thấy cái giỏ của mình không?', 'Cậu đang cầm đó.'],
  ['{p} mới sửa nhà phải không?', 'Bữa nào rủ nhau qua coi!'], ['Đố cậu đảo mình mấy cây dừa?', 'Tám! À… hay chín?'], ['Chiều ra bến tàu ngồi không?', 'Ừ, rủ thêm {p} nữa.'],
];
export const RAIN = [['Mưa vầy ở nhà ngủ là nhất.', 'Mà ra đây rồi, tắm luôn!'], ['Lá sen này che được ghê.', 'Cho tớ núp ké với.']];
export function banter(a, b, name, wet, r = Math.random) { // trả về [ai mở lời, các câu]
  const k = [`${a} ${b}`, `${b} ${a}`].find((k) => CHUYEN[k]), pool = k && r() < 0.6 ? CHUYEN[k] : wet && r() < 0.5 ? RAIN : CHUNG, L = pool[Math.floor(r() * pool.length)];
  return [pool === CHUYEN[k] ? k.split(' ')[0] : a, L.map((line) => line.replaceAll('{p}', name || t`Bạn nhà bên`).replace(/^./u, (c) => c.toUpperCase()))];
}

table(NEP, 'tinh lam day nho lau vao ngam ve'); table(CHUYEN); table(CHUNG); table(RAIN);
