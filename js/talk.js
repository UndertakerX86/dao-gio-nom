import { table } from './tieng.js';
// Lời trò chuyện của dân đảo. lv: thân tới bậc này mới kể. Một câu chuyện là chuỗi câu; `q` có câu hỏi thì mỗi lựa chọn kèm một câu đáp.
export const LEVEL = ['Mới quen', 'Quen mặt', 'Bạn', 'Bạn thân', 'Tri kỷ'];
export const TALK = {
  co: {
    chat: [
      { lv: 0, t: ['Bà bán hàng mấy chục năm, nhìn cái giỏ là biết khách câu được gì.', 'Còn con hả? Nhìn mặt là biết còn ham chơi, tốt lắm.'] },
      { lv: 0, t: ['Khoai mật lên giá xuống giá theo ngày đó con.', 'Bữa nào rẻ thì ôm vô, đợi được giá hẵng bán. Đừng bán lúc nóng ruột!'] },
      { lv: 0, q: 'Con thích ở biển hay ở ao hơn?', a: [['Biển ạ', 'Ừ, sóng rì rào dễ ngủ. Cá mú nằm ngoài đó, kiên nhẫn là gặp.'], ['Ao ạ', 'Ao thì hiền. Mà coi chừng cá lóc, nó giựt mạnh lắm nghen.']] },
      { lv: 1, t: ['Miss Velvet với bà hay cãi nhau chuyện màu sắc.', 'Bà nói xanh đẹp, cổ nói tím đẹp. Cuối cùng mỗi người một cái mái.'] },
      { lv: 2, t: ['Kể con nghe, hồi mới ra đây đảo có mỗi mình bà với cái ao.', 'Rồi từng đứa dọn tới. Giờ bữa nào vắng tiếng Pickle hát là bà lo.'] },
      { lv: 3, t: ['Bà để dành cho con cái ghế cạnh quầy đó. Không bán đâu.', 'Mỏi chân thì ghé ngồi, khỏi mua gì cũng được.'] },
    ],
    mac: 'Con coi, bà mặc {x} con cho, cả đảo ai cũng khen.', khen: ['{x} hợp với con quá ta! Để bà ngắm cái coi.', 'Bữa nay diện {x} ha. Sáng cả cái tiệm!'], nha: 'Nghe nói nhà con sắm được {n} món rồi. Ấm cúng dữ!',
    qua: ['Ờ… bà cất vô tủ nghen. Tấm lòng là quý rồi.', 'Khéo chọn ghê, bà đang cần đúng thứ này!', 'Trời đất, thứ bà mê nhất trên đời! Con làm bà mát lòng quá.'], roi: 'Bữa nay con cho bà quà rồi, để dành mai nghen.',
    len: ['Bà coi con như người nhà rồi. Cầm cái này đi!', 'Tiệm bà có ngày hôm nay cũng nhờ con. Bà gởi chút lộc.', 'Bà mới chụp tấm hình, treo trong nhà cho đỡ nhớ bà nghen.', 'Con là đứa cháu bà thương nhất đảo. Đừng nói ai nghe.'],
  },
  meo: {
    chat: [
      { lv: 0, t: ['Tớ có một kế hoạch lớn cho hôm nay.', 'Bước một: nằm. Bước hai: chưa nghĩ ra.'] },
      { lv: 0, q: 'Nếu được chọn, cậu ngủ trưa ở đâu?', a: [['Dưới gốc cây', 'Chuẩn! Nhớ chọn cây hết quả, rụng trúng đầu là tỉnh luôn.'], ['Trên cầu tàu', 'Ồ, có gió, có mùi cá. Cậu có tố chất làm mèo đó.']] },
      { lv: 0, t: ['Hudson cứ rủ tớ đi bộ quanh ao.', 'Tớ đồng ý rồi. Tớ đi bằng mắt, từ trên gò nhìn xuống.'] },
      { lv: 1, t: ['Bí mật nhé: cá trê ở ao chỉ ra lúc trời sụp tối.', 'Tớ biết vì tớ thức cả đêm canh. Rồi tớ ngủ quên.'] },
      { lv: 2, t: ['Có hôm tớ thử câu cá thật. Con cá nhìn tớ, tớ nhìn nó.', 'Hai đứa thấy tội nhau quá nên huề.'] },
      { lv: 3, t: ['Cậu là người duy nhất tớ cho gãi cằm.', 'Mười giây thôi nha. Thôi, hai mươi giây.'] },
    ],
    mac: 'Tớ ngủ cũng mặc {x} cậu tặng. Không nhăn tí nào.', khen: ['Khoan, {x} kìa! Trông cậu như mèo thành phố.', '{x} nhìn êm ghê. Cho tớ nằm thử được không?'], nha: 'Nhà cậu có {n} món đồ rồi hả? Món nào nằm được, chỉ tớ với.',
    qua: ['À… cảm ơn. Tớ sẽ… ngửi nó.', 'Cá! Cậu hiểu tớ ghê!', 'Meo! À không, tớ là Waffles. Mà đây đúng là món tớ mơ đêm qua!'], roi: 'Hôm nay tớ no quà rồi, mai nha.',
    len: ['Cậu đủ tiêu chuẩn làm hội mèo rồi. Đeo cái này vô!', 'Tớ dọn ổ thì thấy đống xu này. Chia cậu, nặng quá nằm đau lưng.', 'Tớ tặng cậu ảnh lúc tớ đẹp trai nhất, tức là lúc nào cũng vậy.', 'Tớ chưa từng dậy sớm vì ai. Hôm nay tớ dậy vì cậu đó.'],
  },
  nghe: {
    chat: [
      { lv: 0, t: ['Bông cúc vàng nở, tui hay đứng nói chuyện với nó.', 'Nó không trả lời. Nhưng nó nghe giỏi lắm.'] },
      { lv: 0, q: 'Bạn thích trồng cây hay trồng hoa?', a: [['Trồng cây', 'Vậy là người biết chờ. Tui quý người biết chờ.'], ['Trồng hoa', 'Hoa mau nở, mau vui. Tui cũng mê hoa bìm tím lắm.']] },
      { lv: 0, t: ['Trái cây rung xong hai tiếng sau là sai lại.', 'Trong lúc đợi thì làm miếng nước, hít miếng gió.'] },
      { lv: 1, t: ['Waffles nói đi bộ bằng mắt.', 'Tui thấy vậy cũng được, miễn đừng ngủ gục té xuống ao.'] },
      { lv: 2, t: ['Cái bình đầu tiên tui nặn méo xẹo. Tui giữ tới giờ.', 'Để nhớ là cái gì cũng bắt đầu méo xẹo hết.'] },
      { lv: 3, t: ['Bữa nào buồn thì ra bờ ao ngồi với tui.', 'Khỏi nói gì hết. Tui rành khoản im lặng lắm.'] },
    ],
    mac: '{x} bạn đưa, tui giữ kỹ lắm. Ra ruộng còn không nỡ mặc.', khen: ['{x} coi được à nghen. Hợp với gió đảo mình.', 'Ủa, bạn đổi {x} hả? Đẹp, như bông mới nở.'], nha: 'Nhà bạn được {n} món rồi ha. Nhớ chừa một góc cho cái cây.',
    qua: ['Ừm, để tui coi dùng vô việc gì. Cảm ơn bạn nghen.', 'Tươi quá! Tui để ngay cửa sổ.', 'Trời ơi, đúng thứ tui đi kiếm cả tuần! Bạn tốt quá chừng.'], roi: 'Hôm nay bạn cho rồi mà. Giữ mai đi nghen.',
    len: ['Cái này tui làm theo sừng tui đó. Đội vô là anh em!', 'Bán được mấy cái bình, tui chia bạn một phần.', 'Tui gởi bạn tấm hình. Chụp hơi mờ tại tui cười rung quá.', 'Có bạn, đảo này đủ đầy như ruộng tới mùa vậy.'],
  },
  ech: {
    chat: [
      { lv: 0, t: ['Tớ đang soạn một bài hát! Lời là: ộp.', 'Đoạn điệp khúc thì: ộp ộp. Cậu thấy sao, dữ dội không?'] },
      { lv: 0, q: 'Đố cậu, con gì biết hát mà không cần học?', a: [['Con ếch', 'Đúng! Sao cậu biết? Ai mách cậu hả?'], ['Con dế', 'Ơ… cũng đúng. Nhưng đáp án là tớ!']] },
      { lv: 0, t: ['Có người bảo chiếc dép trôi dạt là đồ bỏ đi.', 'Sai rồi! Đó là thuyền cho người tí hon. Gặp thì cho tớ nha!'] },
      { lv: 1, t: ['Tớ thấy Waffles với Hudson đứng nói chuyện cả buổi chiều.', 'Tớ lại gần nghe thử thì hai người đều đang ngủ!'] },
      { lv: 2, t: ['Tớ hay sợ tiếng sấm, nên tớ hát to hơn nó.', 'Giờ cậu biết bí mật của tớ rồi. Cậu cũng hát to lên nha!'] },
      { lv: 3, t: ['Tớ đặt tên một ngôi sao theo tên cậu rồi!', 'Mà tớ quên ngôi nào. Nên giờ cả trời là của cậu luôn!'] },
    ],
    mac: 'Nhìn {x} của tớ nè! Tớ kể với hai mươi con ốc rồi!', khen: ['Oa, {x}! Cậu đi diễn văn nghệ hả?', '{x} kìa! Tớ cũng muốn, tớ cũng muốn!'], nha: 'Nhà cậu có tận {n} món! Tớ nhảy vòng quanh được không?',
    qua: ['Ủa, cái này ăn được không? Không hả? Vậy tớ treo lên!', 'Đẹp ghê! Tớ khoe cả đảo luôn!', 'ỘP! Cái này đỉnh nhất trên đời! Tớ ôm nó ngủ luôn!'], roi: 'Hôm nay tớ nhận quà rồi! Mai tặng nữa nha, nha?',
    len: ['Cậu là thành viên danh dự hội ếch! Đây là mũ hội!', 'Tớ hát ở cầu tàu được cho nhiều xu lắm. Chia cậu nè!', 'Ảnh này tớ nhảy đúng lúc bấm máy. Đẹp nhất trong ba trăm tấm!', 'Cậu là bạn thân nhất của tớ. Nhất nhất nhất luôn!'],
  },
  tam: {
    chat: [
      { lv: 0, t: ['Mỗi ngày cô bày tám món thôi, để còn nhớ mặt từng món.', 'Không thấy món con thích thì mai ghé lại nghen.'] },
      { lv: 0, q: 'Con thích màu nào? Để cô còn nhuộm vải.', a: [['Màu nắng', 'Vàng ươm! Mặc ra bãi cát là lẫn luôn vô nắng.'], ['Màu biển', 'Xanh mát! Cô phải nhuộm ba nước mới ra đúng màu đó.']] },
      { lv: 0, t: ['Tai cô dài nên nghe được hết chuyện trên đảo.', 'Mà cô không kể đâu. Trừ khi con hỏi.'] },
      { lv: 1, t: ['Cái khăn đầu của Granny Heron là cô may đó.', 'Bả chê đỏ quá, mà đội suốt mấy năm nay không gỡ.'] },
      { lv: 2, t: ['Hồi nhỏ cô vá cánh diều cho cả xóm.', 'Giờ thấy ai mặc đồ cô may chạy ngoài gió, cô vẫn thấy như diều bay.'] },
      { lv: 3, t: ['Cô có giữ số đo của con trong sổ, trang đầu tiên.', 'Trang đó cô chỉ để dành cho người nhà.'] },
    ],
    mac: 'Cô là thợ may mà được con sắm {x} cho, cưng gì đâu.', khen: ['{x} lên người con là khác liền! Mắt cô không lầm mà.', 'Phối {x} vậy là có gu đó nghen.'], nha: 'Nhà con được {n} món rồi hả? Bữa nào cô may cho tấm rèm.',
    qua: ['Cảm ơn con, cô để lên kệ vải cho vui mắt.', 'Màu này cô nhuộm vải được nè! Cảm ơn con.', 'Ôi, đẹp mê ly! Cô phải may hẳn một bộ theo màu này.'], roi: 'Hôm nay con tặng cô rồi. Giữ lại mà xài nghen.',
    len: ['Cô cắt riêng cho con cái này, không bày bán đâu.', 'Vải bán chạy quá, cô chia lời cho con vui.', 'Hình cô đó, cô tự may luôn cái nền phía sau.', 'Sau này con lớn cỡ nào, cô cũng nới áo cho con được hết.'],
  },
  tep: {
    chat: [
      { lv: 0, t: ['Tớ lặn một hơi là tới gần bến tàu luôn.', 'Dưới đó có bông nhìn như hoa mà chạm vô là nó rụt lại!'] },
      { lv: 0, q: 'Cậu bơi kiểu gì?', a: [['Bơi chó', 'Kiểu đó bền lắm! Tớ hay bơi kiểu rái cá, gần giống.'], ['Chưa biết bơi', 'Để tớ dạy! Bài một: đừng sợ. Bài hai: quên bài một rồi cứ vùng vẫy.']] },
      { lv: 0, t: ['Cục đá này tên là Bánh Bao. Cục kia là Bánh Bao Hai.', 'Tớ hơi bí tên.'] },
      { lv: 1, t: ['Tớ thi bơi với Pickle. Nó nhảy, tớ lặn.', 'Hai đứa cãi nhau ai thắng tới tối, rồi rủ nhau ăn cơm.'] },
      { lv: 2, t: ['Ngày xưa tớ sống một mình ngoài ghềnh đá.', 'Yên tĩnh lắm. Yên quá nên tớ dọn vô đây.'] },
      { lv: 3, t: ['Cục đá đẹp nhất của tớ, tớ tính để dành cho cậu.', 'Mà nó chìm mất rồi. Nên tớ tặng cậu cả cái biển nha.'] },
    ],
    mac: '{x} cậu tặng, tớ mặc đi bơi luôn. Ướt mà vẫn đẹp!', khen: ['{x} đẹp ghê! Có chống nước không?', 'Ủa {x} mới hả? Nhìn cậu như vừa trúng mẻ cá to!'], nha: 'Nhà cậu có {n} món rồi. Có món nào nổi trên nước không?',
    qua: ['Ờm… để tớ coi nó nổi hay chìm.', 'Ngon… à nhầm, đẹp! Cảm ơn cậu nha!', 'Trời ơi, tớ ôm cái này ngủ thay cục đá luôn!'], roi: 'Hôm nay tớ có quà rồi. Mai cậu quay lại nha!',
    len: ['Cậu vô đội bơi của tớ rồi đó! Đeo cái này vô.', 'Tớ mò được mớ xu dưới đáy, chia cậu một nửa.', 'Ảnh này tớ chụp dưới nước. Hơi nhiều bong bóng.', 'Đi bơi với ai tớ cũng vui, mà với cậu là vui nhất.'],
  },
  sim: {
    chat: [
      { lv: 0, t: ['Mình đọc được là mỗi vỏ ốc đều xoắn về một phía.', 'Mình ra bãi kiểm tra tới chiều. Sách nói đúng thật.'] },
      { lv: 0, q: 'Bạn thích sách có hình hay toàn chữ?', a: [['Có hình', 'Mình cũng vậy. Hình con bọ là mình ngắm lâu nhất.'], ['Toàn chữ', 'Vậy là bạn tự vẽ hình trong đầu được. Giỏi ghê.']] },
      { lv: 0, t: ['Mình ngại chỗ đông. Mà bảo tàng thì mình đi hoài.', 'Ở đó ai cũng nói khẽ như mình.'] },
      { lv: 1, t: ['Có lần mình lỡ làm xẹp cái phao của Pickle.', 'Pickle cười suốt. Mình xin lỗi bảy lần.'] },
      { lv: 2, t: ['Mình đang viết một cuốn sách về đảo này.', 'Bạn có ở chương hai. Và chương ba. Thật ra chương nào cũng có.'] },
      { lv: 3, t: ['Người ta hay giữ khoảng cách vì gai của mình.', 'Bạn thì không. Mình nhớ điều đó lắm.'] },
    ],
    mac: '{x} bạn đưa không vướng gai tẹo nào. Bạn để ý kỹ ghê.', khen: ['{x}… ừm, hợp với bạn lắm.', 'Mình tính giả vờ không thấy {x}, mà đẹp quá nên phải nói.'], nha: 'Nhà bạn có {n} món rồi nhỉ. Chừa cho mình góc đọc sách nhé.',
    qua: ['Cảm ơn bạn. Mình sẽ tra xem nó là gì.', 'Đẹp quá. Mình ép vào sổ nhé?', 'Ơ… sao bạn biết mình mong món này từ lâu rồi?'], roi: 'Hôm nay bạn tặng mình rồi mà. Mình còn đang vui nè.',
    len: ['Mình làm cái này theo gai của mình. Mềm thôi, đừng lo.', 'Sách mình viết bán được vài cuốn. Phần này là của bạn.', 'Ảnh này mình cười đó. Nhìn kỹ là thấy.', 'Trang cuối cuốn sách mình để trống. Để tụi mình viết tiếp.'],
  },
  gung: {
    chat: [
      { lv: 0, t: ['Ảo thuật là nghệ thuật làm người ta nhìn chỗ khác.', 'Ví dụ, nhìn kìa! Thấy chưa, cậu vừa nhìn đó.'] },
      { lv: 0, q: 'Cậu có tin chuyện kho báu không?', a: [['Tin chứ', 'Người như cậu mới đào trúng được. Mai nhớ coi dấu chéo nha.'], ['Không tin', 'Hay! Vậy để tôi đào hết phần cậu.']] },
      { lv: 0, t: ['Người ta cứ nói cáo là gian.', 'Tôi chỉ gian lúc chơi bài thôi, mà chơi với chính tôi.'] },
      { lv: 1, t: ['Tôi bán cho Waffles cái gối ngủ trong mơ giá hai xu.', 'Nó ngủ xong khen êm. Giờ tôi thấy áy náy quá.'] },
      { lv: 2, t: ['Hồi trước tôi diễn ở đất liền, rạp to lắm.', 'Mà hết diễn là không ai biết tên tôi. Ở đây thì ai cũng kêu Jasper ơi.'] },
      { lv: 3, t: ['Tôi kể cậu nghe bí mật của màn đồng xu.', 'Là tôi lúc nào cũng để dành một đồng cho cậu.'] },
    ],
    mac: '{x} này mà lên sân khấu là khán giả đứng dậy hết.', khen: ['Khoan, {x}! Phép màu gì vậy, sao hợp dữ?', '{x} đẹp đó. Tôi chưa hề nghĩ tới chuyện mượn luôn đâu.'], nha: '{n} món đồ trong nhà cậu hả? Tôi chỉ nghe nói thôi, chưa vô đếm đâu.',
    qua: ['Ồ. Tôi sẽ làm nó biến mất… vào tủ.', 'Đẹp đấy! Cậu có mắt thẩm mỹ của cáo.', 'Cái này… tôi hết biết nói khéo luôn. Cảm ơn cậu thật lòng.'], roi: 'Một ngày một món thôi, kẻo tôi hư mất.',
    len: ['Trợ diễn của tôi phải có cái này. Đội lên đi!', 'Đêm diễn đầu cháy vé! Phần cậu đây.', 'Ảnh tôi đó. Ba góc đều đẹp, góc thứ tư còn đẹp hơn.', 'Tôi biến được mọi thứ, trừ chuyện tụi mình là bạn. Cái đó là thật.'],
  },
  buoi: {
    chat: [
      { lv: 0, t: ['Cá kho phải để lửa riu riu, tới khi nước sánh lại.', 'Người cũng vậy cháu ạ, cứ từ từ là ngon.'] },
      { lv: 0, q: 'Cháu thích ăn ngọt hay ăn mặn?', a: [['Ngọt', 'Vậy để bác nấu chè. Xoài chín trên đảo ngọt lắm.'], ['Mặn', 'Cá kho, cơm nóng. Cháu nói đúng ý bác rồi.']] },
      { lv: 0, t: ['Bác trồng bưởi mà lại không mê bưởi.', 'Bác mê cái mùi hoa của nó thôi.'] },
      { lv: 1, t: ['Granny Heron chê bác nấu lạt. Bác nêm thêm thì bà chê mặn.', 'Hai người già cãi nhau vì muỗng muối, vui lắm.'] },
      { lv: 2, t: ['Bác từng có quán ăn nhỏ. Khách đông mà không ai ngồi lâu.', 'Ở đây mỗi bữa ăn kéo dài hết buổi chiều.'] },
      { lv: 3, t: ['Lúc nào bếp bác cũng có thêm một cái chén.', 'Của cháu đó. Không tới thì bác vẫn để đấy.'] },
    ],
    mac: '{x} cháu cho ấm ghê, bác mặc đứng bếp luôn.', khen: ['{x} đẹp lắm cháu. Nhưng trời gió, nhớ giữ ấm nhé.', 'Cháu mặc {x} à? Trông như cái bánh mới ra lò.'], nha: 'Nhà cháu {n} món rồi, mà có cái bếp chưa?',
    qua: ['Cảm ơn cháu. Bác để lên kệ bếp nhé.', 'Ôi tươi thế này, tối nay có món mới rồi!', 'Bác mong món này lâu lắm rồi! Lại đây bác xoa đầu cái.'], roi: 'Hôm nay cháu cho rồi. Giữ mà ăn, gầy quá.',
    len: ['Bác đan theo tai của bác đó. Đội cho ấm đầu.', 'Nồi chè bán chạy quá, bác chia cháu một phần.', 'Ảnh bác đây. Bụng hơi to, tại ống kính đó.', 'Bác không có con cháu gì. Giờ thì có rồi.'],
  },
  lua: {
    chat: [
      { lv: 0, t: ['Em chạy từ bến tàu lên tiệm hết một trăm mười hai bước.', 'Tại chân em ngắn đó sếp.'] },
      { lv: 0, q: 'Sếp ơi, sáng sớm với chiều tối, sếp thích cái nào?', a: [['Sáng sớm', 'Em cũng vậy! Sương còn đọng, hạt nào cũng căng mọng.'], ['Chiều tối', 'Lúc đó gió nồm lên, em đứng dang tay là muốn bay luôn.']] },
      { lv: 0, t: ['Em từng khiêng trái xoài to bằng em.', 'Lăn thôi chứ khiêng gì nổi. Mà tính là khiêng nha sếp.'] },
      { lv: 1, t: ['Anh Hudson nói em nói nhiều bằng cả cánh đồng.', 'Em mừng quá trời. Cánh đồng lớn lắm đó sếp!'] },
      { lv: 2, t: ['Hồi bão tới, cả nhà em mất kho lúa.', 'Nhờ hàng xóm mỗi người một nắm mà qua được. Nên giờ em hay chạy giúp người ta.'] },
      { lv: 3, t: ['Em hết kêu sếp là sếp nha.', 'Kêu là… thôi, em kêu sếp quen rồi. Sếp của em!'] },
    ],
    mac: 'Em mặc {x} sếp cho đi khoe ba vòng đảo rồi!', khen: ['Sếp! {x}! Sếp! Đẹp quá sếp ơi!', '{x} là hàng hiếm phải không sếp? Em nhìn phát biết liền!'], nha: 'Nhà sếp {n} món rồi! Em lau bụi phụ cho, em lau được dưới gầm luôn.',
    qua: ['Em nhận! Em chưa biết để làm gì nhưng em nhận!', 'Đã quá sếp! Em đem cất chỗ thứ tám!', 'Sếp ơi em muốn khóc! Cái này nhất đời em luôn!'], roi: 'Hôm nay em nhận rồi sếp, mai em nhận tiếp!',
    len: ['Đồng phục của đội chạy việc đó sếp! Sếp là đội trưởng!', 'Em gom đủ xu rồi, chia sếp nè. Em đếm năm lần rồi!', 'Ảnh em đó sếp. Em nhảy lên mới lọt vô khung.', 'Em nhỏ xíu mà thương sếp to đùng!'],
  },
};

table(LEVEL); table(TALK);
