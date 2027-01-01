// Mọi món đồ, dân đảo và câu thoại. Giá là giá bán lại cho tiệm; đồ mua có thêm `buy`. Lời trò chuyện nằm ở talk.js.
const list = {
  // Cá: at = nơi sống, h = [giờ bắt đầu, giờ hết], w = độ dễ gặp, cm = cỡ
  caro: { name: 'Cá rô đồng', kind: 'fish', at: 'pond', h: [0, 24], w: 30, price: 90, cm: [9, 20] },
  cachep: { name: 'Cá chép', kind: 'fish', at: 'pond', h: [5, 19], w: 22, price: 160, cm: [25, 60] },
  catre: { name: 'Cá trê', kind: 'fish', at: 'pond', h: [17, 6], w: 22, price: 220, cm: [22, 50] },
  caloc: { name: 'Cá lóc', kind: 'fish', at: 'pond', h: [0, 24], w: 9, price: 380, cm: [30, 80] },
  cakoi: { name: 'Cá koi vàng', kind: 'fish', at: 'pond', h: [6, 18], w: 3, price: 1100, cm: [35, 70] },
  canuc: { name: 'Cá nục', kind: 'fish', at: 'sea', h: [0, 24], w: 30, price: 80, cm: [15, 32] },
  cabong: { name: 'Cá bống biển', kind: 'fish', at: 'sea', h: [0, 24], w: 22, price: 110, cm: [8, 18] },
  cathu: { name: 'Cá thu', kind: 'fish', at: 'sea', h: [5, 19], w: 14, price: 260, cm: [40, 95] },
  muc: { name: 'Mực ống', kind: 'fish', at: 'sea', h: [18, 5], w: 18, price: 350, cm: [18, 40] },
  caduoi: { name: 'Cá đuối', kind: 'fish', at: 'sea', h: [8, 18], w: 7, price: 480, cm: [50, 120] },
  camu: { name: 'Cá mú', kind: 'fish', at: 'sea', h: [0, 24], w: 6, price: 640, cm: [40, 110] },
  catrang: { name: 'Cá trăng', kind: 'fish', at: 'sea', h: [20, 4], w: 2, price: 2400, cm: [90, 210] },
  // m = tháng bắt được, rain = chỉ lúc trời mưa
  cadiec: { name: 'Cá diếc', kind: 'fish', at: 'pond', h: [0, 24], m: [11, 4], w: 20, price: 120, cm: [10, 26] },
  cabay: { name: 'Cá bảy màu', kind: 'fish', at: 'pond', h: [6, 18], m: [3, 9], w: 12, price: 190, cm: [3, 6] },
  luon: { name: 'Lươn đồng', kind: 'fish', at: 'pond', h: [18, 5], m: [5, 10], w: 12, price: 420, cm: [30, 75] },
  tomcang: { name: 'Tôm càng xanh', kind: 'fish', at: 'pond', h: [17, 7], m: [8, 1], w: 10, price: 460, cm: [12, 30] },
  cachach: { name: 'Cá chạch', kind: 'fish', at: 'pond', h: [0, 24], rain: true, w: 24, price: 340, cm: [10, 22] },
  catrich: { name: 'Cá trích', kind: 'fish', at: 'sea', h: [0, 24], m: [9, 3], w: 22, price: 100, cm: [12, 26] },
  cahe: { name: 'Cá hề', kind: 'fish', at: 'sea', h: [6, 18], m: [4, 9], w: 14, price: 240, cm: [6, 11] },
  canoc: { name: 'Cá nóc', kind: 'fish', at: 'sea', h: [7, 20], m: [4, 10], w: 10, price: 330, cm: [12, 32] },
  cachim: { name: 'Cá chim', kind: 'fish', at: 'sea', h: [5, 20], m: [10, 4], w: 12, price: 390, cm: [20, 45] },
  cangua: { name: 'Cá ngựa', kind: 'fish', at: 'sea', h: [0, 24], m: [5, 11], w: 5, price: 760, cm: [6, 17] },
  cangu: { name: 'Cá ngừ', kind: 'fish', at: 'sea', h: [4, 20], m: [11, 5], w: 5, price: 980, cm: [80, 210] },
  cakiem: { name: 'Cá kiếm', kind: 'fish', at: 'sea', h: [0, 24], rain: true, w: 4, price: 2000, cm: [150, 320] },
  dep: { name: 'Chiếc dép trôi', kind: 'junk', at: 'both', h: [0, 24], w: 6, price: 5 },

  // Bọ: at = chỗ hay đậu, fly = bay lượn chứ không bò
  buomcam: { name: 'Bướm cam', kind: 'bug', at: 'flower', fly: true, h: [6, 18], w: 28, price: 90, cm: [4, 9] },
  borua: { name: 'Bọ rùa', kind: 'bug', at: 'flower', h: [6, 19], w: 24, price: 80, cm: [1, 2] },
  bongua: { name: 'Bọ ngựa', kind: 'bug', at: 'flower', h: [8, 19], w: 9, price: 320, cm: [5, 11] },
  buomlua: { name: 'Bướm lụa xanh', kind: 'bug', at: 'flower', fly: true, h: [9, 17], w: 3, price: 1300, cm: [8, 14] },
  ngai: { name: 'Ngài trăng', kind: 'bug', at: 'flower', fly: true, h: [19, 5], w: 14, price: 420, cm: [8, 16] },
  vesau: { name: 'Ve sầu', kind: 'bug', at: 'tree', h: [7, 19], w: 26, price: 130, cm: [3, 7] },
  canhcam: { name: 'Cánh cam', kind: 'bug', at: 'tree', h: [0, 24], w: 16, price: 240, cm: [2, 5] },
  chuonot: { name: 'Chuồn chuồn ớt', kind: 'bug', at: 'pond', fly: true, h: [7, 19], w: 26, price: 160, cm: [4, 8] },
  domdom: { name: 'Đom đóm', kind: 'bug', at: 'pond', fly: true, h: [18, 5], w: 26, price: 210, cm: [1, 2] },
  demen: { name: 'Dế mèn', kind: 'bug', at: 'grass', h: [17, 8], w: 26, price: 120, cm: [2, 5] },
  bohung: { name: 'Bọ hung sừng', kind: 'bug', at: 'grass', h: [18, 7], w: 6, price: 900, cm: [4, 9] },
  conggio: { name: 'Còng gió', kind: 'bug', at: 'sand', h: [0, 24], w: 26, price: 110, cm: [2, 6] },

  buomtrang: { name: 'Bướm trắng', kind: 'bug', at: 'flower', fly: true, h: [6, 18], m: [1, 5], w: 24, price: 90, cm: [4, 7] },
  ongmat: { name: 'Ong mật', kind: 'bug', at: 'flower', fly: true, h: [7, 17], m: [2, 7], w: 16, price: 200, cm: [1, 2] },
  buomphuong: { name: 'Bướm phượng', kind: 'bug', at: 'flower', fly: true, h: [8, 17], m: [5, 9], w: 5, price: 980, cm: [9, 15] },
  boque: { name: 'Bọ que', kind: 'bug', at: 'tree', h: [5, 19], m: [7, 12], w: 12, price: 380, cm: [9, 22] },
  gongvo: { name: 'Gọng vó', kind: 'bug', at: 'pond', h: [7, 19], m: [3, 10], w: 20, price: 140, cm: [2, 4] },
  chauchau: { name: 'Châu chấu', kind: 'bug', at: 'grass', h: [7, 19], m: [7, 12], w: 28, price: 130, cm: [3, 7] },
  detrui: { name: 'Dế trũi', kind: 'bug', at: 'grass', h: [19, 6], m: [10, 3], w: 14, price: 360, cm: [3, 5] },
  cuonchieu: { name: 'Cuốn chiếu', kind: 'bug', at: 'grass', h: [0, 24], m: [4, 10], w: 10, price: 260, cm: [5, 13] },
  ocsen: { name: 'Ốc sên', kind: 'bug', at: 'grass', h: [0, 24], rain: true, w: 60, price: 250, cm: [3, 9] },
  ghecon: { name: 'Ghẹ con', kind: 'bug', at: 'sand', h: [0, 24], m: [10, 4], w: 16, price: 300, cm: [4, 9] },

  // Đồ cổ dưới đất: note là lời ghi trong bảo tàng
  tienxu: { name: 'Đồng tiền lỗ vuông', kind: 'relic', rare: 26, price: 180, note: 'Ngày xưa người ta xâu cả chuỗi đeo ngang lưng đi chợ.' },
  lahoa: { name: 'Lá hóa đá', kind: 'relic', rare: 24, price: 160, note: 'Chiếc lá rơi xuống bùn từ thuở đảo còn chưa có tên.' },
  cucda: { name: 'Ốc cúc đá', kind: 'relic', rare: 22, price: 260, note: 'Con ốc cuộn tròn này sống trước cả khủng long.' },
  binhco: { name: 'Bình men lam', kind: 'relic', rare: 16, price: 420, note: 'Hoa văn vẽ tay, nứt một đường mà vẫn đựng được nước.' },
  riudong: { name: 'Rìu đồng', kind: 'relic', rare: 14, price: 460, note: 'Lưỡi rìu xòe như bàn chân, vừa làm rẫy vừa làm lễ.' },
  xuongca: { name: 'Xương cá cổ', kind: 'relic', rare: 14, price: 380, note: 'Con cá này to bằng cái ghe. May mà giờ nó chỉ còn xương.' },
  rangbien: { name: 'Răng thằn lằn biển', kind: 'relic', rare: 10, price: 620, note: 'Một chiếc răng thôi đã dài bằng gang tay.' },
  hophach: { name: 'Hổ phách', kind: 'relic', rare: 9, price: 780, note: 'Nhựa cây đông lại, giữ luôn một con kiến đang đi dở.' },
  vongngoc: { name: 'Vòng ngọc', kind: 'relic', rare: 8, price: 820, note: 'Chạm vào vẫn thấy mát, dù nằm dưới đất cả ngàn năm.' },
  tuongde: { name: 'Tượng dê đất', kind: 'relic', rare: 8, price: 700, note: 'Trẻ con nặn chơi rồi bỏ quên. Quên hơi lâu.' },
  chuongdong: { name: 'Chuông đồng', kind: 'relic', rare: 5, price: 1200, note: 'Gõ nhẹ một cái, tiếng ngân tới tận bến tàu.' },
  trongdong: { name: 'Trống đồng', kind: 'relic', rare: 3, price: 2200, note: 'Giữa mặt trống là mặt trời, quanh là đàn chim bay.' },

  // Vật liệu để chế đồ
  canhgo: { name: 'Cành gỗ', kind: 'mat', price: 15 },
  dacuoi: { name: 'Đá cuội', kind: 'mat', price: 20 },
  thachanh: { name: 'Thạch anh', kind: 'mat', price: 650 },

  manhsao: { name: 'Mảnh sao', kind: 'mat', price: 300 },

  // Quà thú nuôi kiếm về mỗi ngày
  trungga: { name: 'Trứng gà', kind: 'goods', price: 110 },
  colabon: { name: 'Cỏ bốn lá', kind: 'goods', price: 150 },
  trungvit: { name: 'Trứng vịt', kind: 'goods', price: 180 },
  cuonlen: { name: 'Cuộn len', kind: 'goods', price: 240 },
  namrom: { name: 'Nấm rơm', kind: 'goods', price: 320 },
  ngoctrai: { name: 'Ngọc trai', kind: 'goods', price: 520 },

  xoai: { name: 'Xoài', kind: 'fruit', price: 40 },
  cam: { name: 'Cam', kind: 'fruit', price: 55 },
  thanhlong: { name: 'Thanh long', kind: 'fruit', price: 75 },

  oc: { name: 'Ốc hương', kind: 'shell', price: 60 },
  so: { name: 'Sò điệp', kind: 'shell', price: 90 },
  sao: { name: 'Sao biển', kind: 'shell', price: 150 },

  hatdo: { name: 'Hạt dâm bụt', kind: 'seed', grow: 'hoado', price: 5, buy: 25 },
  hatvang: { name: 'Hạt cúc vàng', kind: 'seed', grow: 'hoavang', price: 5, buy: 25 },
  hattim: { name: 'Hạt bìm tím', kind: 'seed', grow: 'hoatim', price: 5, buy: 40 },
  hoado: { name: 'Dâm bụt', kind: 'flower', price: 65 },
  hoavang: { name: 'Cúc vàng', kind: 'flower', price: 65 },
  hoatim: { name: 'Bìm tím', kind: 'flower', price: 95 },

  // Đồ trong nhà: s = [rộng, sâu] theo ô; flat = trải sàn, đồ khác đặt chồng lên được
  giuong: { name: 'Giường tre', kind: 'furn', s: [2, 3], buy: 1200 },
  ghe: { name: 'Ghế mây', kind: 'furn', s: [1, 1], buy: 260 },
  bantra: { name: 'Bàn trà', kind: 'furn', s: [2, 1], buy: 340 },
  kesach: { name: 'Kệ sách', kind: 'furn', s: [2, 1], buy: 720 },
  tu: { name: 'Tủ gỗ', kind: 'furn', s: [1, 1], buy: 820 },
  longden: { name: 'Lồng đèn đỏ', kind: 'furn', s: [1, 1], buy: 420 },
  chaucay: { name: 'Chậu trầu bà', kind: 'furn', s: [1, 1], buy: 240 },
  tham: { name: 'Thảm dệt', kind: 'furn', s: [3, 2], flat: true, buy: 560 },
  chieu: { name: 'Chiếu cói', kind: 'furn', s: [2, 2], flat: true, buy: 300 },
  tivi: { name: 'Ti vi cũ', kind: 'furn', s: [1, 1], buy: 1500 },
  beca: { name: 'Bể cá', kind: 'furn', s: [2, 1], buy: 1900 },
  quat: { name: 'Quạt cây', kind: 'furn', s: [1, 1], buy: 760 },
  dai: { name: 'Đài cát-xét', kind: 'furn', s: [1, 1], buy: 640 },
  truong: { name: 'Trường kỷ', kind: 'furn', s: [2, 1], buy: 980 },
  // Đồ tự chế: make = vật liệu cần có
  ghegoc: { name: 'Ghế gốc cây', kind: 'furn', s: [1, 1], price: 160, make: { canhgo: 4 } },
  bonhoa: { name: 'Bồn hoa đá', kind: 'furn', s: [2, 1], price: 420, make: { dacuoi: 5, hoado: 1, hoavang: 1 } },
  guongso: { name: 'Gương vỏ sò', kind: 'furn', s: [1, 1], price: 520, make: { canhgo: 3, so: 2, sao: 1 } },
  dendom: { name: 'Đèn đom đóm', kind: 'furn', s: [1, 1], price: 700, make: { canhgo: 2, domdom: 2 } },
  bandacuoi: { name: 'Bàn mặt đá', kind: 'furn', s: [2, 1], price: 480, make: { canhgo: 4, dacuoi: 6 } },
  tuongrua: { name: 'Tượng rùa đá', kind: 'furn', s: [1, 1], price: 1500, make: { dacuoi: 10, thachanh: 1 } },
  densao: { name: 'Đèn ngôi sao', kind: 'furn', s: [1, 1], price: 1400, make: { manhsao: 3, canhgo: 2 } },
  goimeo: { name: 'Nệm Mướp', kind: 'furn', s: [1, 1], price: 400 },
  binhgom: { name: 'Bình gốm Nghé', kind: 'furn', s: [1, 1], price: 400 },
  dentrang: { name: 'Đèn trăng', kind: 'furn', s: [1, 1], price: 400 },
  anhco: { name: 'Ảnh Bà Tư Cò', kind: 'furn', s: [1, 1], price: 10 },
  anhmeo: { name: 'Ảnh Mướp', kind: 'furn', s: [1, 1], price: 10 },
  anhnghe: { name: 'Ảnh Nghé', kind: 'furn', s: [1, 1], price: 10 },
  anhech: { name: 'Ảnh Cốm', kind: 'furn', s: [1, 1], price: 10 },
  anhtam: { name: 'Ảnh Cô Mây', kind: 'furn', s: [1, 1], price: 10 },

  khoai: { name: 'Khoai mật', kind: 'khoai', price: 100, buy: 100 }, // giá thật đổi theo ngày, xem Game.market

  // Đồ mặc: slot = chỗ mặc; không có `buy` là đồ sẵn có (own) hoặc quà của dân đảo
  nonla: { name: 'Nón lá', kind: 'wear', slot: 'mu', own: true },
  muluoi: { name: 'Mũ lưỡi trai', kind: 'wear', slot: 'mu', buy: 220 },
  mulen: { name: 'Mũ len bông', kind: 'wear', slot: 'mu', buy: 380 },
  mutaibeo: { name: 'Mũ tai bèo', kind: 'wear', slot: 'mu', buy: 340 },
  vonghoa: { name: 'Vòng hoa', kind: 'wear', slot: 'mu', buy: 450 },
  lasen: { name: 'Lá sen che đầu', kind: 'wear', slot: 'mu', buy: 260 },
  taimeo: { name: 'Bờm tai mèo', kind: 'wear', slot: 'mu' },
  sungnghe: { name: 'Bờm sừng nghé', kind: 'wear', slot: 'mu' },
  muech: { name: 'Mũ ếch xanh', kind: 'wear', slot: 'mu' },
  aoba: { name: 'Áo bà ba chàm', kind: 'wear', slot: 'ao', own: true },
  aosoc: { name: 'Áo thun sọc', kind: 'wear', slot: 'ao', buy: 240 },
  aodai: { name: 'Áo dài vàng', kind: 'wear', slot: 'ao', buy: 980 },
  damhoa: { name: 'Đầm hoa hồng', kind: 'wear', slot: 'ao', buy: 640 },
  aomua: { name: 'Áo mưa vàng', kind: 'wear', slot: 'ao', buy: 420 },
  aolen: { name: 'Áo len rêu', kind: 'wear', slot: 'ao', buy: 520 },
  aoyem: { name: 'Quần yếm bò', kind: 'wear', slot: 'ao', buy: 560 },
  quankem: { name: 'Quần vải kem', kind: 'wear', slot: 'quan', own: true },
  quanbo: { name: 'Quần bò', kind: 'wear', slot: 'quan', buy: 260 },
  quandui: { name: 'Quần đùi', kind: 'wear', slot: 'quan', buy: 180 },
  quantim: { name: 'Quần nhung tím', kind: 'wear', slot: 'quan', buy: 320 },
  khando: { name: 'Khăn đỏ', kind: 'wear', slot: 'phu', own: true },
  kinhtron: { name: 'Kính tròn', kind: 'wear', slot: 'phu', buy: 300 },
  kinhram: { name: 'Kính râm', kind: 'wear', slot: 'phu', buy: 480 },
  tuicoi: { name: 'Túi cói', kind: 'wear', slot: 'phu', buy: 360 },
  canhchuon: { name: 'Cánh chuồn chuồn', kind: 'wear', slot: 'phu', buy: 1600 },
  khanran: { name: 'Khăn rằn', kind: 'wear', slot: 'phu' },
  nolua: { name: 'Nơ lụa', kind: 'wear', slot: 'phu' },
};
for (const it of Object.values(list)) it.price ??= Math.floor((it.buy ?? 0) / 4);
export const SLOTS = { mu: 'Nón mũ', ao: 'Áo', quan: 'Quần', phu: 'Phụ kiện' }; // mu và phu có thể để trống
export const ITEMS = list;
export const SHOW = { fish: 'Cá', bug: 'Bọ', relic: 'Đồ cổ' }; // những loại có trong sổ và trong bảo tàng
export const of = (kind) => Object.keys(ITEMS).filter((id) => ITEMS[id].kind === kind);

export const FOLK = [
  { id: 'co', name: 'Bà Tư Cò', pitch: 0.8, shop: true, love: ['cakoi', 'bantra', 'hoado'], like: ['flower', 'fruit'], wear: 'khanran',
    hi: ['Vào coi hàng đi con, bữa nào bà cũng đổi đồ mới.', 'Cá tươi, trái chín, vỏ sò, bà mua hết. Không trả giá nghen!', 'Hồi trẻ bà bay từ đất liền ra đây một mạch. Giờ đi bộ cho khỏe.'],
    night: ['Khuya rồi mà còn ghé, bà vẫn mở cửa nè.', 'Đêm xuống ra biển thả câu đi con. Cá trăng chỉ lên lúc này thôi.'] },
  { id: 'meo', name: 'Mướp', pitch: 1.35, wants: ['fish'], love: ['catre', 'cathu', 'cakoi'], like: ['fish'], wear: 'taimeo', gift: 'goimeo',
    hi: ['Tớ đang tập thể dục đó. Nằm yên cũng là một bài tập.', 'Cậu có ngửi thấy mùi cá không? Không hả? Tiếc ghê.', 'Nắng trưa mà có cái nệm thì nhất đảo luôn.', 'Tớ đếm được bảy con cá trong ao. Rồi tớ ngủ quên.'],
    night: ['Suỵt, đêm là lúc mắt tớ sáng nhất.', 'Cá trê hay ra lúc trời tối lắm, cậu thử ở ao xem.'],
    ask: 'Bụng tớ kêu từ sáng. Cậu câu giúp tớ một {x} được không?' },
  { id: 'nghe', name: 'Nghé', pitch: 0.62, wants: ['fruit', 'flower'], love: ['hoatim', 'thanhlong', 'chaucay', 'cucda'], like: ['fruit', 'flower', 'seed', 'relic'], wear: 'sungnghe', gift: 'binhgom',
    hi: ['Đất đảo mình tơi lắm. Cắm trái nào xuống cũng lên cây.', 'Tui đi vòng quanh ao mỗi ngày một trăm bước. Bước thứ một trăm là ngồi nghỉ.', 'Trồng cây nhớ chừa chỗ cho rễ nghen, sát quá nó giận.', 'Gió nồm về là sắp mưa đó.'],
    night: ['Đom đóm bữa nay đi đâu hết trơn.', 'Tui ngồi canh cho mấy cái cây ngủ.'],
    ask: 'Tui đang nặn cái bình, thiếu một {x} để ngắm cho ra dáng. Bạn kiếm giúp tui nghen?' },
  { id: 'ech', name: 'Cốm', pitch: 1.75, wants: ['shell', 'flower'], love: ['dep', 'sao', 'longden', 'domdom'], like: ['shell', 'flower', 'junk', 'bug'], wear: 'muech', gift: 'dentrang',
    hi: ['Ộp! Cậu biết gì chưa? Tớ cũng chưa. Nhưng chắc chắn có chuyện!', 'Sáng nào sóng cũng đẩy vỏ sò mới lên bãi. Tớ kiểm tra rồi!', 'Tớ nhảy từ bến tàu xuống nước được ba vòng. Hai vòng rưỡi. Thôi, một vòng.', 'Bà Tư đổi hàng mỗi ngày đó, coi kẻo lỡ!'],
    night: ['Trăng đêm nay tròn hơn tối qua đúng một xíu!', 'Tớ hát ban đêm nghe hay hơn. Ai cũng nói vậy. Tớ nói vậy.'],
    ask: 'Tớ đang gom đồ làm đèn mà thiếu đúng một {x}! Cậu tìm giúp tớ nha, nha?' },
  { id: 'tam', name: 'Cô Mây', pitch: 1.18, shop: true, tailor: true, love: ['oc', 'hoavang', 'tham'], like: ['flower', 'shell'], wear: 'nolua',
    hi: ['Đứng yên để cô ngắm coi. Dáng này mặc gì cũng xinh!', 'Vải mới về nè con, sờ thử coi mát chưa.', 'Cô may bằng chỉ gió nồm đó, giặt mấy cũng không phai.', 'Mặc thử thoải mái, ưng rồi hẵng mua.'],
    night: ['Tối rồi mà sạp cô vẫn sáng đèn, chờ khách quen thôi.', 'Đêm yên, cô may được nhiều hơn ban ngày.'] },
];

export const GOALS = [
  { key: 'shake', text: 'Rung một cây ăn quả' },
  { key: 'fish', text: 'Câu một con cá ở ao hoặc biển' },
  { key: 'sell', text: 'Đem đồ bán cho Bà Tư Cò ở tiệm mái xanh' },
  { key: 'plant', text: 'Trồng một trái cây hoặc hạt giống từ túi đồ' },
  { key: 'buy', text: 'Mua một món đồ gỗ ở tiệm' },
  { key: 'place', text: 'Vào nhà mái đỏ, đặt món đồ vừa mua' },
  { key: 'chat', text: 'Trò chuyện với một người trên đảo' },
  { key: 'dress', text: 'Mua một món đồ mặc ở sạp vải Cô Mây' },
  { key: 'net', text: 'Lại gần từ từ, bắt một con bọ' },
  { key: 'dig', text: 'Đào chỗ đất có dấu chéo' },
  { key: 'mus', text: 'Tặng một món cho thuyền bảo tàng ở cầu tàu' },
];
export const GOAL_PRIZE = 500;

// Biểu cảm: face là bong bóng trên đầu, t là số giây (0: giữ tới khi bước đi), re là dân đảo đứng gần đáp lại
export const EMOTES = {
  vay: { name: 'Vẫy tay', face: 'Chào!', t: 2.2, re: 'Chào!' }, cuoi: { name: 'Cười', face: 'Ha ha', t: 2.2, re: 'Hi hi' }, votay: { name: 'Vỗ tay', face: '♪', t: 2.4, re: '♪' }, nhay: { name: 'Nhảy múa', face: '♪ ♪', t: 0, re: '♪' }, yeu: { name: 'Thích mê', face: '♥\uFE0E', t: 2.4, re: '♥\uFE0E' },
  giatminh: { name: 'Giật mình', face: '!', t: 1.4, re: '?' }, ngoi: { name: 'Ngồi nghỉ', face: '', t: 0, re: '…' }, ngu: { name: 'Ngủ gật', face: 'z z z', t: 0, re: 'Suỵt' }, buon: { name: 'Buồn', face: '…', t: 2.8, re: '♥\uFE0E' }, gian: { name: 'Giận dỗi', face: 'Hừm!', t: 2.2, re: '!' },
};
export const PHRASES = ['Chào nha!', 'Đi theo tớ!', 'Câu cá không?', 'Lại đây nè!', 'Đẹp quá!', 'Cảm ơn nha!', 'Chờ tớ xíu', 'Tớ về nha!'];

// Thú nuôi: lv = cấp đảo cần có, buy = giá đón về (con đầu tiên được tặng), eat = loại đồ ăn, make = quà mỗi ngày
export const PETS = {
  ga: { name: 'Gà con', call: 'Bông', lv: 2, buy: 0, eat: ['fruit', 'seed'], make: 'trungga', cry: 'Chíp chíp!' },
  cho: { name: 'Cún vàng', call: 'Vàng', lv: 3, buy: 1200, eat: ['fish'], make: 'colabon', cry: 'Gâu!' },
  vit: { name: 'Vịt con', call: 'Lạch Bạch', lv: 5, buy: 2200, eat: ['fish', 'seed'], make: 'trungvit', cry: 'Cạp cạp!' },
  miu: { name: 'Mèo mun', call: 'Mun', lv: 7, buy: 3800, eat: ['fish'], make: 'cuonlen', cry: 'Meo~' },
  heo: { name: 'Heo sữa', call: 'Ụt Ịt', lv: 9, buy: 5500, eat: ['fruit', 'khoai'], make: 'namrom', cry: 'Ụt ịt!' },
  rua: { name: 'Rùa biển', call: 'Chậm', lv: 12, buy: 9000, eat: ['fruit', 'shell'], make: 'ngoctrai', cry: '…' },
};

// Nhiệm vụ: n = [ít nhất, nhiều nhất], pay và xp tính cho mỗi lần làm. XP là điểm được ngay khi làm việc đó, kể cả khi không có nhiệm vụ
export const TASKS = {
  shake: { n: [2, 4], pay: 40, xp: 5, text: 'Rung {n} cây ăn quả' }, fish: { n: [2, 4], pay: 70, xp: 7, text: 'Câu {n} con cá' }, pond: { n: [1, 3], pay: 90, xp: 8, text: 'Câu {n} con cá ở ao' }, sea: { n: [1, 3], pay: 80, xp: 8, text: 'Câu {n} con cá ở biển' },
  big: { n: [1, 1], pay: 160, xp: 16, text: 'Câu một con cá dài từ 40 cm' }, shell: { n: [2, 4], pay: 60, xp: 6, text: 'Nhặt {n} vỏ sò ngoài bãi' }, plant: { n: [1, 3], pay: 60, xp: 6, text: 'Trồng {n} cây hoặc hoa' }, sell: { n: [4, 10], pay: 25, xp: 2, text: 'Bán {n} món cho Bà Tư Cò' },
  chat: { n: [1, 3], pay: 50, xp: 6, text: 'Trò chuyện với {n} người' }, gift: { n: [1, 2], pay: 90, xp: 10, text: 'Tặng quà cho {n} người' }, help: { n: [1, 1], pay: 150, xp: 18, text: 'Giúp một người có dấu “!” trên đầu' }, care: { n: [1, 2], pay: 60, xp: 8, text: 'Cho {n} bé thú nuôi ăn' },
  bug: { n: [2, 4], pay: 70, xp: 7, text: 'Bắt {n} con bọ' }, dig: { n: [1, 3], pay: 90, xp: 9, text: 'Đào {n} chỗ có dấu chéo' }, rock: { n: [3, 6], pay: 25, xp: 3, text: 'Gõ đá {n} lần' }, craft: { n: [1, 1], pay: 160, xp: 16, text: 'Tự chế một món đồ' },
};
export const XP = { shake: 1, fish: 4, shell: 2, chat: 3, gift: 5, help: 10, care: 4, bug: 4, dig: 5, rock: 1, craft: 6 };
