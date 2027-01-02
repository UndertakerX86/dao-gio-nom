import { t, table } from './tieng.js';
// Thư trong hòm trước nhà. ke: thư thường, di: gửi về sau khi dọn đi, dap: đáp lại thư của người chơi
export const THU = {
  co: { ke: ['Bà dọn kho thấy món này, để không cũng uổng. Con cầm lấy xài nghen.', 'Bữa nay vắng khách, bà ngồi viết thư cho vui. Con nhớ ăn cơm đúng bữa đó.', 'Hồi xưa bà cũng nhận thư vầy nè, đọc đi đọc lại tới rách giấy. Giờ tới phiên bà gởi cho con.'],
    dap: 'Bà đọc thư con rồi, đeo kính đọc hai lần. Chữ con đẹp lắm.' },
  tam: { ke: ['Cô cắt vải còn dư một khúc xinh lắm, mà may gì cho vừa con đây ta. Mai ghé cô đo lại nghen.', 'Gió đổi chiều rồi đó con, sáng sớm nhớ khoác thêm áo.', 'Cô nằm mơ thấy con mặc áo bay như diều. Dậy là cô viết liền cho khỏi quên.'],
    dap: 'Thư con cô ép vô sổ mẫu vải rồi. Trang đó đẹp nhất sổ.' },
  meo: { ke: ['Tớ viết thư này lúc đang nằm. Viết xong chắc tớ ngủ luôn. Cậu ngủ ngon nha.', 'Hôm qua tớ câu được một con cá to. Trong mơ. Nhưng mà to thiệt.', 'Tớ tìm ra chỗ nắng ấm nhất đảo rồi. Chỉ nói mình cậu biết: trước cửa nhà cậu đó.'],
    dap: 'Tớ nhận được thư cậu rồi. Tớ gối đầu lên nó ngủ một giấc ngon ơi là ngon.', di: 'Chỗ mới có cái thềm gỗ nằm êm lắm. Mà không có ai đánh thức tớ bằng mùi cá như cậu. Nhớ cậu đó.' },
  nghe: { ke: ['Mấy cái cây bạn trồng dạo này xanh ghê. Tui đi ngang là tui chào từng đứa.', 'Tui nặn hư ba cái bình, cái thứ tư nhìn giống bạn. Chắc là điềm tốt.', 'Đất sau mưa thơm lắm. Tui tính gói một ít gởi bạn mà nó rớt hết dọc đường.'],
    dap: 'Thư bạn tui dán lên vách rồi. Sáng nào cũng đọc trước khi tưới cây.', di: 'Đất ở đây cứng hơn đảo mình. Tui đang trồng thử mấy hột giống mang theo. Ra trái đầu mùa tui gởi bạn.' },
  ech: { ke: ['Ộp! Thư này tớ tự bỏ vô hòm, nhảy ba cái mới tới!', 'Tớ nhặt được cái này ngoài bãi, sóng nói là của cậu. Thiệt mà!', 'Cậu biết gì chưa? Viết thư vui ghê! Tớ viết mười lá, mà chín lá quên ghi chữ.'],
    dap: 'Thư cậu tới rồi! Tớ đọc to cho cả ao nghe luôn! Cá vỗ tay á!', di: 'Ở đây có cái ao to gấp đôi! Mà không có bến tàu để nhảy, cũng không có cậu. Nên thua đảo mình rồi!' },
  tep: { ke: ['Tớ lặn được cái này dưới đáy, lau khô rồi mới gởi cậu đó.', 'Nước sáng nay trong lắm, thấy cả chân mình. Cậu xuống bơi với tớ đi!', 'Cục đá mới của tớ chưa có tên. Tớ tính đặt theo tên cậu, được không?'],
    dap: 'Thư cậu hơi ướt vì tớ đọc lúc đang bơi. Mà tớ thuộc lòng rồi, khỏi lo!', di: 'Tớ bơi tới nơi an toàn rồi. Biển bên này cũng mặn y vậy. Chắc là chung một biển với cậu đó.' },
  sim: { ke: ['Mình không giỏi nói, nên mình viết. Cảm ơn bạn vì hôm trước đã đứng lại nghe.', 'Mình thấy một con bọ cánh xanh rất lạ. Mình ngồi yên một tiếng cho nó khỏi sợ. Ước gì có bạn xem cùng.', 'Chương mới của mình có đoạn bạn đi dưới mưa. Mình cho bạn một cái ô rồi.'],
    dap: 'Mình đọc thư bạn ba lần. Lần thứ tư thì mình khóc một chút. Chuyện vui thôi.', di: 'Phòng mới của mình có cửa sổ nhìn ra biển. Mình để bàn viết ở đó, hướng về phía đảo.' },
  gung: { ke: ['Trong phong bì này có một món quà vô hình. Còn món nhìn thấy được là phụ thôi.', 'Tôi đoán cậu đang cầm thư bằng tay phải. Sai hả? Vậy là tay trái. Tôi giỏi chưa!', 'Đêm qua tôi tập biến mất thành công. Không ai thấy hết, nên cũng không ai khen.'],
    dap: 'Thư cậu tôi giấu sau tai rồi. Lúc nào cần can đảm là tôi lấy ra đọc.', di: 'Khán giả chỗ mới vỗ tay cũng to. Nhưng tôi vẫn chừa một ghế trống hàng đầu cho cậu.' },
  buoi: { ke: ['Bác nấu dư một nồi, mà nghĩ tới cháu là bác biết dư cho ai rồi.', 'Trời trở gió, cháu nhớ uống gì ấm ấm nhé. Bác gửi chút quà cho cháu.', 'Bác tìm lại được cuốn sổ nấu ăn cũ. Trang nào cũng dính nước mắm, thơm lắm cháu.'],
    dap: 'Bác đọc thư cháu lúc đang canh nồi cá. Cá hơi cháy, mà bác vui cả buổi.', di: 'Bếp mới của bác rộng lắm. Cái chén của cháu bác vẫn mang theo, rửa mỗi ngày.' },
  lua: { ke: ['Báo cáo sếp! Hôm nay em chạy mười hai vòng đảo, không rớt hạt lúa nào!', 'Em gom được chút đỉnh nè sếp. Đếm tám lần rồi, đủ á!', 'Sếp ơi em viết chữ to cho sếp dễ đọc. Mà to quá nên hết giấy rồ'],
    dap: 'Em nhận thư sếp rồi! Em đọc xong em chạy thêm ba vòng vì mừng quá!', di: 'Em tới nơi rồi sếp! Ở đây em cũng khoe sếp của em là giỏi nhất. Ai cũng ghen tị á!' },
};
export const CHAO = t`Chào con tới đảo. Cái hòm thư này từ nay là của con, ai nhớ con thì người ta viết. Bà gởi kèm gói hạt cúc trắng. Trồng sát bên hoa màu khác, sáng hôm sau coi có gì lạ không nghen.`;
export const DAP = ['Cảm ơn nhiều!', 'Mai gặp nha!', 'Nhớ bạn ghê!'];

table(THU); table(DAP);
