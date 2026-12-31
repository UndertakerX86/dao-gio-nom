// Lời trò chuyện của dân đảo. lv: thân tới bậc này mới kể. Một câu chuyện là chuỗi câu; `q` có câu hỏi thì mỗi lựa chọn kèm một câu đáp.
export const LEVEL = ['Mới quen', 'Quen mặt', 'Bạn', 'Bạn thân', 'Tri kỷ'];
export const TALK = {
  co: {
    chat: [
      { lv: 0, t: ['Bà bán hàng mấy chục năm, nhìn cái giỏ là biết khách câu được gì.', 'Còn con hả? Nhìn mặt là biết còn ham chơi, tốt lắm.'] },
      { lv: 0, t: ['Khoai mật lên giá xuống giá theo ngày đó con.', 'Bữa nào rẻ thì ôm vô, đợi được giá hẵng bán. Đừng bán lúc nóng ruột!'] },
      { lv: 0, q: 'Con thích ở biển hay ở ao hơn?', a: [['Biển ạ', 'Ừ, sóng rì rào dễ ngủ. Cá mú nằm ngoài đó, kiên nhẫn là gặp.'], ['Ao ạ', 'Ao thì hiền. Mà coi chừng cá lóc, nó giựt mạnh lắm nghen.']] },
      { lv: 1, t: ['Cô Mây với bà hay cãi nhau chuyện màu sắc.', 'Bà nói xanh đẹp, cổ nói tím đẹp. Cuối cùng mỗi người một cái mái.'] },
      { lv: 2, t: ['Kể con nghe, hồi mới ra đây đảo có mỗi mình bà với cái ao.', 'Rồi từng đứa dọn tới. Giờ bữa nào vắng tiếng thằng Cốm hát là bà lo.'] },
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
      { lv: 0, t: ['Nghé cứ rủ tớ đi bộ quanh ao.', 'Tớ đồng ý rồi. Tớ đi bằng mắt, từ trên gò nhìn xuống.'] },
      { lv: 1, t: ['Bí mật nhé: cá trê ở ao chỉ ra lúc trời sụp tối.', 'Tớ biết vì tớ thức cả đêm canh. Rồi tớ ngủ quên.'] },
      { lv: 2, t: ['Có hôm tớ thử câu cá thật. Con cá nhìn tớ, tớ nhìn nó.', 'Hai đứa thấy tội nhau quá nên huề.'] },
      { lv: 3, t: ['Cậu là người duy nhất tớ cho gãi cằm.', 'Mười giây thôi nha. Thôi, hai mươi giây.'] },
    ],
    mac: 'Tớ ngủ cũng mặc {x} cậu tặng. Không nhăn tí nào.', khen: ['Khoan, {x} kìa! Trông cậu như mèo thành phố.', '{x} nhìn êm ghê. Cho tớ nằm thử được không?'], nha: 'Nhà cậu có {n} món đồ rồi hả? Món nào nằm được, chỉ tớ với.',
    qua: ['À… cảm ơn. Tớ sẽ… ngửi nó.', 'Cá! Cậu hiểu tớ ghê!', 'Meo! À không, tớ là Mướp. Mà đây đúng là món tớ mơ đêm qua!'], roi: 'Hôm nay tớ no quà rồi, mai nha.',
    len: ['Cậu đủ tiêu chuẩn làm hội mèo rồi. Đeo cái này vô!', 'Tớ dọn ổ thì thấy đống xu này. Chia cậu, nặng quá nằm đau lưng.', 'Tớ tặng cậu ảnh lúc tớ đẹp trai nhất, tức là lúc nào cũng vậy.', 'Tớ chưa từng dậy sớm vì ai. Hôm nay tớ dậy vì cậu đó.'],
  },
  nghe: {
    chat: [
      { lv: 0, t: ['Bông cúc vàng nở, tui hay đứng nói chuyện với nó.', 'Nó không trả lời. Nhưng nó nghe giỏi lắm.'] },
      { lv: 0, q: 'Bạn thích trồng cây hay trồng hoa?', a: [['Trồng cây', 'Vậy là người biết chờ. Tui quý người biết chờ.'], ['Trồng hoa', 'Hoa mau nở, mau vui. Tui cũng mê hoa bìm tím lắm.']] },
      { lv: 0, t: ['Trái cây rung xong hai tiếng sau là sai lại.', 'Trong lúc đợi thì làm miếng nước, hít miếng gió.'] },
      { lv: 1, t: ['Thằng Mướp nói đi bộ bằng mắt.', 'Tui thấy vậy cũng được, miễn đừng ngủ gục té xuống ao.'] },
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
      { lv: 1, t: ['Tớ thấy Mướp với Nghé đứng nói chuyện cả buổi chiều.', 'Tớ lại gần nghe thử thì hai người đều đang ngủ!'] },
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
      { lv: 1, t: ['Cái khăn đầu của Bà Tư là cô may đó.', 'Bả chê đỏ quá, mà đội suốt mấy năm nay không gỡ.'] },
      { lv: 2, t: ['Hồi nhỏ cô vá cánh diều cho cả xóm.', 'Giờ thấy ai mặc đồ cô may chạy ngoài gió, cô vẫn thấy như diều bay.'] },
      { lv: 3, t: ['Cô có giữ số đo của con trong sổ, trang đầu tiên.', 'Trang đó cô chỉ để dành cho người nhà.'] },
    ],
    mac: 'Cô là thợ may mà được con sắm {x} cho, cưng gì đâu.', khen: ['{x} lên người con là khác liền! Mắt cô không lầm mà.', 'Phối {x} vậy là có gu đó nghen.'], nha: 'Nhà con được {n} món rồi hả? Bữa nào cô may cho tấm rèm.',
    qua: ['Cảm ơn con, cô để lên kệ vải cho vui mắt.', 'Màu này cô nhuộm vải được nè! Cảm ơn con.', 'Ôi, đẹp mê ly! Cô phải may hẳn một bộ theo màu này.'], roi: 'Hôm nay con tặng cô rồi. Giữ lại mà xài nghen.',
    len: ['Cô cắt riêng cho con cái này, không bày bán đâu.', 'Vải bán chạy quá, cô chia lời cho con vui.', 'Hình cô đó, cô tự may luôn cái nền phía sau.', 'Sau này con lớn cỡ nào, cô cũng nới áo cho con được hết.'],
  },
};
export const PAIR = ['…', '♪', '!', '?', 'ha ha']; // hai người gặp nhau thì tán gẫu
