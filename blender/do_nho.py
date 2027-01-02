# Đồ nhỏ: cổ vật, vật liệu, trái cây, vỏ sò, hạt, hoa, khung tranh, dụng cụ
from mon import *
from do_ngoai import da_, tre
from do_che import so, saob, oc, goc, VO, VOD, RUOT
DO_, XANH, XANHS, XANHD = '#8F7F6E', '#6FA58C', '#A9D0B6', '#4F7D69' # đá hoá thạch, đồng rỉ xanh
def phien(c, w=.60, d=.44, h=.17, s=1): da_(c, 0, h / 2, 0, w / 2, h / 2 * 1.1, d / 2, DO_, s, .1); da_(c, .02, h * .86, 0, w / 2 * .84, h * .16, d / 2 * .82, '#A99784', s + 1, .1)
@mon
def tienxu(): # đồng tiền lỗ vuông
    c = Mon(); P = tronv(28, .25); c.ban([P, hcn(.13, .13, .008, 1)], .045, 0, .25, 0, '#C99C4B', .010, g=9); vanh(c, 0, .25, .012, .228, .020, '#E6C27A', 'z', 28, 6, 9); vanh(c, 0, .25, -.012, .228, .020, '#E6C27A', 'z', 28, 6, 9); [c.ban([hcn(.18, .18, .01, 1), hcn(.13, .13, .008, 1)], .012, 0, .25, s * .024, '#E6C27A', .003, g=9) for s in S2]
    for s in S2:
        for a in np.arange(4) * pi / 2: x, y = math.sin(a) * .155, .25 + math.cos(a) * .155; [c.h(w, .012, .008, x + math.cos(a) * u + math.sin(a) * v, y - math.sin(a) * u + math.cos(a) * v, s * .026, '#8A6A30', .003, (0, 0, -a), chia=9) for w, u, v in ((.07, 0, .022), (.07, 0, -.022), (.05, 0, 0))]; c.h(.012, .065, .008, x, y, s * .026, '#8A6A30', .003, (0, 0, -a), chia=9)
    return c
@mon
def lahoa(): # lá hoá đá
    c = Mon(); phien(c, s=3); K = '#D9C4A1'; c.ov([(-.20, .178, .04), (0, .182, .0), (.20, .178, -.05)], [.012, .010, .004], K, 5)
    for i in range(6): x = -.14 + i * .056; [c.la((x, .183, .03 - i * .014), (.55, .02, s * 1), .125 - abs(i - 2) * .012, .045, K, .06, 3, .12, g=0) for s in S2]
    c.la((.19, .182, -.045), (1, 0, -.25), .09, .05, K, .04, 3, .1, g=0); return c
@mon
def cucda(): # ốc cúc đá
    c = Mon(); phien(c, .56, .46, s=5); t = np.linspace(0, 1, 46); a = t * 5.4 * pi; r = .012 + .165 * t ** 1.25; K = np.stack([np.cos(a) * r, .195 + .02 * (1 - t), np.sin(a) * r], 1); c.o(K, .010 + .034 * t, lambda V: np.where((np.floor((np.arctan2(V[:, 2], V[:, 0]) + 7) * 5) % 2 == 0)[:, None], hx('#D79B62'), hx('#EBC08C')), 7, 62, g=3); return c
@mon
def binhco(): # bình men lam
    c = Mon(); W, B_ = '#F7F8F4', '#3E66B0'; c.tien(bo([[0, 0], [.095, 0], [.10, .03], [.185, .18], [.15, .29], [.065, .35], [.062, .39], [.10, .43], [.075, .43], [.05, .39], [0, .38]], .03, 3), W, seg=24, g=3); [vanh(c, 0, y, 0, r, .006, B_, 'y', 24, 4) for y, r in ((.035, .103), (.245, .175), (.345, .070), (.425, .098))]; [(c.dan(vien_song(6, .045, .35), math.sin(a) * .180, .155, math.cos(a) * .180, B_, (.1, a, 0), up=.007), c.dan(tronv(7, .013), math.sin(a) * .180, .155, math.cos(a) * .180, W, (.1, a, 0), up=.009)) for a in np.arange(5) / 5 * 2 * pi]; [c.la((math.sin(a) * .174, .09, math.cos(a) * .174), (math.sin(a) * .5, 1, math.cos(a) * .5), .06, .03, B_, 0, 2, .05, (math.sin(a), 0, math.cos(a)), 0) for a in np.arange(5) / 5 * 2 * pi + .63]; return c
@mon
def riudong(): # lưỡi rìu đồng xoè
    c = Mon(); P = bo([[-.055, .42], [-.055, .22], [-.09, .17], [-.20, .10], [-.215, .06], [-.10, .02], [0, .01], [.10, .02], [.215, .06], [.20, .10], [.09, .17], [.055, .22], [.055, .42]], .03, 2, True); c.ban(P, .060, 0, 0, 0, XANH, .020, g=9); E_ = bo([[-.205, .062], [-.10, .034], [0, .024], [.10, .034], [.205, .062]], .05, 2); c.o(np.c_[E_, 0 * E_[:, 0]], .014, XANHS, 5, 9, g=9); c.h(.135, .05, .085, 0, .385, 0, XANHD, .015, g=9); [c.h(.10, .012, .068, 0, y, 0, XANHS, .004, g=9, chia=9) for y in (.33, .30)]; [c.dan(vien_song(1, .03, 0), 0, .17, s * .030, XANHD, (0, 0 if s > 0 else pi, 0), up=.003) for s in S2]; return c
@mon
def xuongca(): # xương cá cổ
    c = Mon(); phien(c, .70, .46, s=7); K = '#FFF6DF'; c.o([(-.20, .200, 0), (.0, .206, .0), (.16, .202, 0)], [.010, .016, .016], K, 6, 7)
    for i in range(6): x = -.15 + i * .052; L = .115 - abs(i - 3.2) * .017; [c.o([(x, .204, 0), (x - .018, .212, s * L * .55), (x - .05, .190, s * L)], [.011, .009, .004], K, 5, 5) for s in S2]
    c.ban(bo([[-.06, -.05], [-.06, .05], [.03, .062], [.11, .02], [.11, -.02], [.03, -.062]], .03, 2, True), .05, .215, .205, 0, K, .018, (-pi / 2, 0, 0)); c.t(.018, .018, .012, .235, .226, -.018, '#6B5A4A', .003, seg=9); [c.la((-.195, .202, 0), (-1, .02, s * .75), .10, .05, K, 0, 2, .05, g=0) for s in S2]; return c
@mon
def rangbien(): # răng thằn lằn biển
    c = Mon(); da_(c, 0, .07, 0, .17, .08, .12, '#9A7B58', 2); c.o([(.0, .08, 0), (.01, .22, .0), (.05, .36, 0), (.12, .47, 0)], [.095, .080, .048, .004], nen('#FFF7E0', '#E9D3A4', .1, .47), 12, 10, g=3); [c.o([(.0 + math.sin(a) * .09, .10, math.cos(a) * .09), (.01 + math.sin(a) * .080, .20, math.cos(a) * .080)], [.010, .003], '#D9BE8C', 4) for a in np.arange(7) / 7 * 2 * pi]; return c
@mon
def hophach(): # hổ phách có con kiến
    c = Mon(); f = U(.05, E((0, .20, 0), (.17, .19, .12)), E((.03, .26, .01), (.12, .13, .10))); c.khoi('g3', f, 420, '#F2A02A', [(am(E((-.02, .22, .12), (.12, .13, .06))), '#FFC65C')], (-.3, -.05, -.25), (.3, .5, .25), .02); D = (0, .1, 1); [c.mieng('g0', f, (x, y, .2), a, b, '#4A2A1A', .004, d=D, nu=10) for x, y, a, b in ((-.02, .285, .045, .045), (-.02, .245, .036, .042), (-.02, .190, .056, .070))]; [c.net('g0', f, [(-.02, .25 - i * .016, .2), (-.02 + s * .035, .262 - i * .025, .2), (-.02 + s * .058, .24 - i * .032, .2)], .0045, '#4A2A1A', d=D, n=5) for s in S2 for i in range(3)]; [c.net('g0', f, [(-.02, .30, .2), (-.02 + s * .03, .335, .2)], .004, '#4A2A1A', d=D, n=3) for s in S2]; c.mieng('g3', f, (-.085, .31, .2), .05, .085, '#FFF0C4', .005, turn=.5, d=(-.4, .4, 1), nu=10); return c
@mon
def vongngoc(): # vòng ngọc
    c = Mon(); vanh(c, 0, .24, 0, .185, .052, '#7CCBA2', 'z', 30, 11, 3); [c.la((math.sin(a) * .185, .24 + math.cos(a) * .185, .052), (math.cos(a), -math.sin(a), 0), .12, .03, '#D2F5E0', 0, 2, .03, (0, 0, 1), 3) for a in (.4, 2.3, 4.2)]; [c.o([(math.sin(a + k) * .185, .24 + math.cos(a + k) * .185, 0) for k in (-.10, 0, .10)], .060, '#DDB04E', 10, 5, g=9) for a in (pi / 2, -pi / 2)]; return c
@mon
def tuongde(): # tượng dê đất
    c = Mon(); q, d = '#CF8358', '#8F5233'; f = U(.05, E((0, .22, -.03), (.105, .10, .165)), Ca((0, .24, .10), (0, .36, .15), .062, .058), E((0, .375, .175), (.068, .066, .085)), *[Ca((s * .060, .18, z), (s * .066, .03, z * 1.06), .040, .034) for s in S2 for z in (.075, -.13)]); c.khoi('g0', f, 820, q, [((lambda P: .035 - P[:, 1]), d), (am(E((0, .345, .25), (.06, .045, .04))), '#E5A982')], (-.25, -.04, -.3), (.25, .55, .35), .014)
    for s in S2: c.o([(s * .030, .425, .155), (s * .050, .490, .120), (s * .080, .495, .070)], [.018, .014, .005], d, 6); c.la((s * .060, .395, .150), (s * 1, -.15, -.1), .085, .045, '#B0673F', .2, 2, .2, g=0); c.e(s * .050, .388, .225, .010, .014, .009, DEN, None, 3, 7, 5)
    c.o([(0, .315, .225), (0, .265, .215)], [.018, .005], d, 5); c.e(0, .27, -.20, .030, .034, .030, '#B0673F', None, 0, 7, 5); return c
@mon
def chuongdong(): # chuông đồng
    c = Mon(); q, d = '#BF9E55', '#806830'; c.tien(bo([[0, .0], [.20, .0], [.19, .05], [.155, .14], [.14, .28], [.09, .34], [0, .35]], .025, 3), q, seg=24, g=9); [vanh(c, 0, y, 0, r, .009, d, 'y', 24, 5, 9) for y, r in ((.045, .194), (.17, .153), (.285, .138))]; vanh(c, 0, .395, 0, .050, .018, d, 'z', 14, 6, 9); [c.e(math.cos(a) * .147, .23, math.sin(a) * .147, .017, .017, .017, '#E3C77F', None, 9, 7, 5) for a in np.arange(10) / 10 * 2 * pi]; [c.h(.035, .07, .01, math.sin(a) * .172, .105, math.cos(a) * .172, d, .004, (-.3, a, 0), g=9, chia=9) for a in np.arange(8) / 8 * 2 * pi]; return c
@mon
def trongdong(): # trống đồng có mặt trời giữa mặt
    c = Mon(); q, d, s_ = '#789C80', '#587860', '#A9C39A'; c.tien(bo([[0, 0], [.245, 0], [.20, .09], [.155, .14], [.165, .20], [.255, .25], [.265, .31], [.285, .32], [.285, .34], [0, .34]], .02, 2), q, seg=28, g=9); [vanh(c, 0, .342, 0, r, .006, d, 'y', 28, 4, 9) for r in (.262, .195, .125)]; c.dan(sao(12, .105, .045, .003), 0, .342, 0, '#F0DC98', (-pi / 2, 0, 0), g=9); c.e(0, .345, 0, .03, .010, .03, '#F0DC98', None, 9, 9, 4)
    for a in np.arange(10) / 10 * 2 * pi: x, z = math.cos(a) * .160, math.sin(a) * .160; t_ = A([-math.sin(a), 0, math.cos(a)]); c.la((x, .344, z), t_, .06, .024, d, 0, 2, .05, g=9); c.e(math.cos(a) * .228, .344, math.sin(a) * .228, .013, .006, .013, d, None, 9, 6, 3)
    [vanh(c, s * .195, .215, 0, .038, .012, d, 'z', 10, 5, 9) for s in S2]; [vanh(c, 0, y, 0, r, .006, d, 'y', 26, 4, 9) for y, r in ((.03, .236), (.275, .262))]; return c
@mon
def botham(): # bọ ba thuỳ
    c = Mon(); phien(c, .62, .46, s=9); q, d = '#6B6052', '#8C7F6E'; c.e(.115, .20, 0, .095, .050, .115, q, None, 0, 14, 7); [c.e(.145, .235, s * .052, .022, .022, .018, '#3A332C', None, 3, 7, 5) for s in S2]; c.e(.10, .232, 0, .055, .030, .034, d, None, 0, 9, 5)
    for i in range(7): x, k = .035 - i * .038, 1 - i * .075; [c.o([(x, .215, s * .02), (x - .012, .212, s * .065 * k), (x - .034, .186, s * .112 * k)], [.019, .018, .007], q if i % 2 else '#786C5D', 5, 5) for s in S2]; c.e(x, .218, 0, .023, .028, .034 * k, d, None, 0, 7, 5)
    c.la((-.22, .20, 0), (-1, 0, 0), .06, .06, q, .1, 2, .1, g=0); return c
@mon
def trungda(): # ổ trứng hoá đá
    c = Mon(); phien(c, .58, .46, .14, s=11); [c.o([(math.cos(a + k) * .215, .17 + .02 * math.sin(a * 5), math.sin(a + k) * .165) for k in (-.35, 0, .35)], [.012, .024, .012], ('#9A7B58', '#8A6C4B')[i % 2], 5, 5) for i, a in enumerate(np.arange(12) / 12 * 2 * pi)]
    for x, z, r, k in ((-.105, .015, .2, 1), (.095, -.045, -.18, 1.04), (.03, .09, .02, .95)): c.e(x, .255, z, .078 * k, .110 * k, .078 * k, '#D9C6A6', (.1, 0, r), 0, 12, 9); [c.e(x + math.cos(j * 2.4) * .066, .255 + (j % 5 - 2) * .030, z + math.sin(j * 2.4) * .066, .014, .014, .014, '#A38D6C', None, 0, 5, 4) for j in range(9)]
    return c
@mon
def dauchan(): # dấu chân hoá đá
    c = Mon(); phien(c, .70, .52, s=13); q = '#5E5348'; c.dan(bo([[-.12, -.05], [-.02, -.075], [.05, -.05], [.06, 0], [.05, .05], [-.02, .075], [-.12, .05]], .04, 2, True), 0, .188, 0, q, (-pi / 2, 0, 0))
    for i in (-1, 0, 1): a = -i * .55; M = lambda L: L @ A([[math.cos(a), -math.sin(a)], [math.sin(a), math.cos(a)]]); c.dan(bo(A([[.05, -.026], [.17, -.022], [.20, 0], [.17, .022], [.05, .026]]), .015, 2, True) @ A([[math.cos(-a), math.sin(-a)], [-math.sin(-a), math.cos(-a)]]), 0, .1885, 0, q, (-pi / 2, 0, 0)); c.la((math.cos(a) * .20, .191, -math.sin(a) * .20), (math.cos(a), 0, -math.sin(a)), .05, .028, '#473E35', 0, 2, .03, g=0)
    return c
@mon
def saohoa(): c = Mon(); phien(c, .58, .46, s=15); saob(c, (0, .180, 0), (0, 1, 0), .205, '#CDB48E', (0, 0, -1), .2); return c
@mon
def ngavoi(): # ngà ma mút
    c = Mon(); da_(c, -.02, .05, 0, .20, .06, .13, DO_, 4); K = [(.24, .07, 0), (.08, .10, 0), (-.06, .22, 0), (-.10, .40, .0), (-.02, .56, 0), (.08, .62, 0)]; c.o(K, [.072, .068, .058, .044, .026, .005], nen('#F3E6C8', '#FFF9E8', 0, .6), 12, 20, g=3); c.o([(.255, .067, 0), (.205, .075, 0)], .074, '#A98A62', 12); [c.o([(.255 - i * .04, .07 + i * .006 + .0, 0), (.25 - i * .04, .071 + i * .006, 0)], .075, '#D9C49C', 12) for i in (2, 4)]; return c
@mon
def daogam(): # dao găm đồng
    c = Mon(); c.ban(bo([[-.050, .36], [-.062, .22], [-.035, .08], [0, -.05], [.035, .08], [.062, .22], [.050, .36]], .03, 2, True), .030, 0, 0, 0, XANH, .012, g=9); [c.o([(0, .0, s * .012), (0, .34, s * .016)], [.005, .010], XANHS, 5, g=9) for s in S2]; c.ban(bo([[-.13, -.02], [.13, -.02], [.15, .03], [.10, .035], [-.10, .035], [-.15, .03]], .015, 2, True), .065, 0, .365, 0, XANHD, .014, g=9); c.t(.028, .026, .14, 0, .395, 0, '#7B5536', .008, seg=10); [vanh(c, 0, .42 + i * .033, 0, .030, .008, '#D9B45A', 'y', 10, 4, 9) for i in range(4)]; c.e(0, .565, 0, .046, .040, .046, XANHD, None, 9, 10, 7); c.e(0, .565, .042, .016, .016, .01, DO, None, 3, 7, 4); return c
@mon
def muiten(): # bốn mũi tên đồng
    c = Mon(); phien(c, .60, .46, s=17)
    for i in range(4): x = -.165 + i * .11; a = (i - 1.5) * .14; z = .03 * (-1) ** i; c.ban(bo([[0, .12], [-.042, -.03], [-.018, -.015], [-.014, -.06], [.014, -.06], [.018, -.015], [.042, -.03]], .006, 1, True), .026, x, .198, z, XANH if i % 2 else XANHS, .008, (-pi / 2, 0, a), g=9); c.ov([(x + math.sin(-a) * -.05, .198, z + .055), (x + math.sin(-a) * -.12, .196, z + .125)], .011, '#8C6A4F', 6)
    return c
@mon
def dendau(): # đèn dầu đất nung
    c = Mon(); q, d = '#CE865C', '#A96242'; c.tien(bo([[0, 0], [.085, 0], [.075, .03], [.155, .10], [.15, .17], [.06, .215], [0, .215]], .025, 3), q, seg=20, g=0, kz=.82); c.o([(.10, .14, 0), (.18, .17, 0), (.225, .205, 0)], [.050, .036, .030], q, 9, 7); c.e(.226, .222, 0, .022, .010, .022, '#4A2A1E', None, 0, 8, 4); c.o([(-.12, .17, 0), (-.22, .20, 0), (-.235, .11, 0), (-.13, .08, 0)], .018, d, 6, 10); c.tien(bo([[0, 0], [.05, 0], [.04, .025], [0, .03]], .008), d, 0, .212, 0, seg=14); c.e(0, .25, 0, .016, .016, .016, d, None, 0, 7, 5); [c.e(math.cos(a) * .145, .135, math.sin(a) * .120, .014, .014, .014, '#EBB48F', None, 0, 6, 4) for a in np.arange(10) / 10 * 2 * pi + .3]; c.tien(np.stack([.030 * A([0, .7, 1, .7, .2, 0]), .11 * A([0, .1, .3, .6, .88, 1])], 1), CAM, .228, .225, 0, seg=8); c.tien(np.stack([.018 * A([0, .7, 1, .7, .2, 0]), .07 * A([0, .1, .3, .6, .88, 1])], 1), '#FFF0A8', .228, .226, .016, seg=7); return c
@mon
def guongdong(): # gương đồng trên giá gỗ
    c = Mon(); q, d = '#8DA37A', '#6F8A62'; c.t(.215, .215, .035, 0, .28, 0, q, .010, (pi / 2, 0, 0), 9, 30); c.t(.165, .165, .012, 0, .28, .016, '#E2EEDC', .004, (pi / 2, 0, 0), 3, 28); vanh(c, 0, .28, .016, .190, .024, d, 'z', 28, 6, 9); [c.e(math.sin(a) * .190, .28 + math.cos(a) * .190, .036, .013, .013, .010, '#C9D8B6', None, 9, 6, 4) for a in np.arange(14) / 14 * 2 * pi]; c.dan(bo([[-.09, .05], [-.03, .11], [.05, .0], [0, -.05]], .02, 1, True), 0, .28, .024, TRANG); c.v(.30, .04, .17, 0, 0, 0, GOD, .014); c.o([(-.11, .03, .02), (-.13, .08, .03), (-.10, .12, .035)], .014, GOD, 6); c.o([(.11, .03, .02), (.13, .08, .03), (.10, .12, .035)], .014, GOD, 6); c.v(.05, .16, .035, 0, .03, -.045, GOD, .010); return c
@mon
def choe(): # choé rượu cần
    c = Mon(); q = '#7C5638'; c.tien(bo([[0, 0], [.11, 0], [.185, .13], [.19, .22], [.10, .33], [.10, .37], [0, .37]], .03, 3), nen('#5E3F2A', '#98693F', 0, .36), seg=22, g=3); [vanh(c, 0, y, 0, r, .008, '#B98A5A', 'y', 22, 5, 3) for y, r in ((.115, .180), (.255, .168))]; c.tien(bo([[0, 0], [.115, 0], [.12, .03], [.05, .085], [0, .09]], .02, 2), '#CC453D', 0, .355, 0, seg=16, g=8); vanh(c, 0, .362, 0, .108, .012, '#D9B45A', 'y', 18, 5); [c.o([(0, .40, 0), (x * .5, .54, .02), (x, .62, .05)], [.010, .009, .008], '#C9CF78', 5) for x in (-.16, .13)]; c.ban(hcn(.10, .10, .008, 1), .008, 0, .185, .188, '#F6E0A4', .002, (-.05, 0, pi / 4)); c.dan(vien_song(5, .030, .35), 0, .185, .194, '#CC453D'); return c
@mon
def ngoico(): # ngói mặt thú
    c = Mon(); q, s_, d = '#AD5A40', '#C97452', '#6A3022'; c.ban(tronv(26, .205), .065, 0, .22, 0, q, .016); vanh(c, 0, .22, .032, .178, .018, s_, 'z', 26, 6); [c.e(math.sin(a) * .178, .22 + math.cos(a) * .178, .050, .011, .011, .008, '#E0A07E', None, 0, 6, 4) for a in np.arange(16) / 16 * 2 * pi]; c.e(0, .21, .035, .095, .085, .040, s_, None, 0, 14, 8); [(c.e(s * .042, .238, .070, .020, .022, .012, '#FFF0D8', None, 3, 8, 5), c.e(s * .040, .236, .080, .009, .012, .006, d, None, 3, 6, 4), c.o([(s * .020, .262, .070), (s * .050, .275, .060), (s * .082, .258, .045)], [.010, .013, .006], d, 5), c.o([(s * .045, .285, .035), (s * .075, .325, .040), (s * .055, .350, .040)], [.018, .014, .004], s_, 6), c.e(s * .088, .205, .040, .030, .024, .018, s_, None, 0, 7, 5), c.ban(A([[-.008, 0], [.008, 0], [0, -.026]]), .01, s * .028, .168, .072, '#FFF0D8', .002)) for s in S2]; c.e(0, .208, .078, .024, .018, .016, d, None, 0, 9, 6); c.o([(-.055, .172, .058), (0, .160, .074), (.055, .172, .058)], .008, d, 5); c.ban(bo([[-.14, 0], [.14, 0], [.11, .05], [-.11, .05]], .015, 1, True), .16, 0, 0, -.04, '#8F4530', .012); return c
@mon
def laban(): # la bàn đi biển trong hộp gỗ
    c = Mon(); c.v(.42, .11, .42, 0, 0, 0, '#85593A', .022); c.v(.36, .012, .36, 0, .105, 0, '#A87550', .004); c.t(.165, .165, .035, 0, .10, 0, '#E0B956', .010, g=9, seg=28); c.t(.140, .140, .012, 0, .128, 0, '#FFF9E8', .003, seg=28, g=3); c.dan(sao(4, .11, .022, .002), 0, .141, 0, '#C9D0E4', (-pi / 2, 0, 0)); [c.h(.010, .004, .026 if i % 2 == 0 else .014, math.sin(a) * .118, .141, math.cos(a) * .118, '#3A3F63', .001, warp=(lambda V, a=a: V @ rot((0, a, 0)).T), chia=9) for i, a in enumerate(np.arange(8) / 8 * 2 * pi)]; D = A([math.sin(.6), 0, math.cos(.6)]); B_ = A([D[2], 0, -D[0]])
    for s, q in ((1, '#E2473F'), (-1, '#3A3F63')): o = A([0, .150, 0]); V = A([o + D * s * .105, o + B_ * .020, o - B_ * .020, o + A([0, .010, 0])]); c.dat(3, V, (lambda F: F if chuan(V, F)[3][1] > 0 else F[:, ::-1])(A([[0, 1, 3], [3, 2, 0]])), q)
    c.e(0, .160, 0, .014, .010, .014, '#E0B956', None, 9, 7, 4); c.v(.42, .05, .42, 0, .30, -.245, '#85593A', .018, (-1.32, 0, 0)); c.t(.135, .135, .012, 0, .305, -.213, '#FFF2CF', .003, (pi / 2 - .25, 0, 0), seg=24); c.dan(sao(8, .10, .035, .003), 0, .306, -.205, '#E58A5B', (-.25, 0, 0), up=.006); [c.h(.04, .03, .03, s * .12, .10, -.205, '#E0B956', .006, g=9, chia=9) for s in S2]; return c
# ---- vật liệu
def khuc(c, a, b, r, seed=1): # khúc cành hai đầu lộ ruột
    a, b = A(a, float), A(b, float); d = nrm(b - a); c.ov([a, (a + b) / 2 + A([0, .006, 0]), b], [r * 1.05, r, r * .92], VO, 9); [c.o([p - d * s * .002, p + d * s * .004], k, RUOT, 9) for p, s, k in ((a, -1, r * .84), (b, 1, r * .74))]
@mon
def canhgo(): # bó cành gỗ
    c = Mon(); khuc(c, (-.24, .050, .075), (.23, .046, .055), .046); khuc(c, (-.22, .048, -.045), (.24, .050, -.055), .044); khuc(c, (-.20, .128, .005), (.21, .126, .012), .042); c.ov([(.06, .14, .01), (.10, .20, .05)], [.020, .012], VO, 6); c.la((.10, .20, .05), (.6, .6, .5), .11, .07, LAS, .3, 3); c.la((.10, .20, .05), (-.3, .8, .4), .09, .06, LA, .3, 3); [c.o([(-.05 + math.cos(a) * .001, .088 + math.sin(a) * .085, .005 + math.cos(a) * .125) for a in np.arange(14) / 14 * 2 * pi], .010, '#E3C98A', 5, kin=True) for _ in (1,)]; return c
@mon
def dacuoi(): c = Mon(); da_(c, -.035, .10, -.01, .155, .105, .125, '#AEB4B3', 1); da_(c, .14, .065, .085, .095, .068, .085, '#CFD3CB', 2); da_(c, -.135, .05, .135, .075, .052, .065, '#929A9B', 3); [c.e(*p, .016, .006, .013, '#DDE1DA', None, 0, 6, 3) for p in ((-.06, .205, .0), (.0, .198, .03), (.15, .130, .09))]; return c
@mon
def thachanh(): # cụm thạch anh tím
    c = Mon(); da_(c, 0, .055, 0, .18, .065, .145, '#8F8A98', 4)
    for i, (x, z, rx, rz, h, r) in enumerate(((0, 0, 0, 0, .34, .062), (-.08, .03, .15, .42, .25, .050), (.085, .02, .1, -.42, .27, .050), (.03, .085, .5, -.1, .20, .044), (-.03, -.075, -.4, .15, .22, .044), (.10, -.06, -.3, -.5, .17, .036), (-.10, -.05, -.2, .6, .16, .036))):
        V = A([[0, 0]] + [[r, 0], [r, h * .70], [.0, h]]); a = np.arange(6) / 6 * 2 * pi; P = [[r * math.cos(t), yy, r * math.sin(t)] for yy in (0, h * .70) for t in a] + [[0, h, 0]]; F = [f for j in range(6) for f in ([j, 6 + j, (j + 1) % 6], [(j + 1) % 6, 6 + j, 6 + (j + 1) % 6], [6 + j, 12, 6 + (j + 1) % 6])]; P = A(P)[A(F)].reshape(-1, 3); T = np.arange(len(P)).reshape(-1, 3); q = ('#C9A2F7', '#B98CF0', '#D9BCFF')[i % 3]; M = rot((rx, 0, rz)); V = P @ M.T + A([x, .07, z]); sh = np.repeat(.84 + .22 * np.clip(chuan(P, T)[::3] @ nrm(A([-.4, .6, .6])), 0, 1), 3)[:, None] + .08 * (P[:, 1:2] / h); N_ = chuan(V, T); T = T if (N_ * (P @ M.T)).sum() > 0 else T[:, ::-1]; c.add('g3', V + N_ * 0 + (np.arange(len(V)) % 3)[:, None] * 1e-5, T, np.clip(hx(q) * sh, 0, 1), chuan(V, T))
    return c
@mon
def manhsao(): # mảnh sao
    c = Mon(); P = sao(5, .235, .115, .045); n = len(P); K = [(.0, 1.0), (.05, .86), (.085, .46), (.098, .01)]; G_ = np.concatenate([np.stack([np.c_[P * k, np.full(n, s * z)] for z, k in (K[::-1] if s < 0 else K[1:])]) for s in (-1, 1)]); V = G_.reshape(-1, 3); F = quads(7, n, True); F = F if (chuan(V, F) * V).sum() > 0 else F[:, ::-1]; c.dat(3, V, F, lambda V: mix('#FFFBD6', '#FFC93A', np.clip(np.hypot(V[:, 0], V[:, 1]) / .22, 0, 1)), 0, .235, 0, (0, 0, .15)); [c.ban(sao(4, r, r * .28, .002), .012, x, y, .05, '#FFFDEB', .003, g=3) for x, y, r in ((-.19, .40, .05), (.20, .09, .04), (.20, .38, .03))]; return c
@mon
def mtre(): # ống tre (id tre)
    c = Mon(); [tre(c, (-.235, y, z), (.235, y, z + k), .046, q, 2) for y, z, k, q in ((.046, .07, .02, '#B9C96B'), (.046, -.055, -.015, '#A9BC5C'), (.125, .005, .01, '#CBD582'))]; [c.o([(s * .234, y, z), (s * .238, y, z)], r, k, 9) for s in S2 for y, z in ((.046, .08), (.046, -.06), (.125, .01)) for r, k in ((.037, '#F4EEC4'),)]; c.o([(-.06, .086 + math.sin(a) * .088, .008 + math.cos(a) * .118) for a in np.arange(14) / 14 * 2 * pi], .010, '#E5705A', 5, kin=True); c.la((.10, .165, .02), (.7, .5, .4), .14, .04, LAS, .3, 3); return c
@mon
def datset(): # tảng đất sét
    c = Mon(); f = U(.05, E((-.01, .08, 0), (.175, .09, .135)), E((.045, .165, -.005), (.105, .085, .09)), E((-.15, .045, .10), (.075, .05, .065))); c.khoi('g0', f, 420, '#C67D56', [((lambda P: P[:, 1] - .17 + .02 * np.sin(P[:, 0] * 22)), '#DA9A72')], (-.3, -.03, -.25), (.3, .35, .25), .02); [c.e(x, y, z, .034, .010, .020, '#A9623F', (.3, r, 0), 0, 8, 4) for x, y, z, r in ((.03, .250, .02, .3), (-.08, .165, .06, -.2), (.10, .17, .075, .9))]; return c
@mon
def quangsat(): # quặng sắt
    c = Mon(); da_(c, -.01, .105, 0, .17, .11, .135, '#7E7C84', 6); da_(c, .135, .07, .09, .085, .07, .08, '#6A6872', 8); q = np.random.RandomState(3)
    for i in range(10): a = i * 2.4; e = .2 + (i % 4) * .33; p = A([-.01 + math.cos(a) * math.cos(e) * .155, .105 + math.sin(e) * .105, math.sin(a) * math.cos(e) * .125]); r = .020 + q.rand() * .014; c.tien(A([[0, -1], [.9, -.3], [.8, .5], [0, 1]]) * r, ('#E38A4E', '#F4BE86', '#C96F3A')[i % 3], *p, (q.rand() * 2, q.rand() * 3, 0), 9, 5)
    return c
# ---- đồ lặt vặt
@mon
def dep(): # chiếc dép trôi dạt
    c = Mon(); P = np.stack([np.concatenate([np.linspace(-.23, .23, 14), np.linspace(.23, -.23, 14)]), np.zeros(28)], 1); u = P[:, 0] / .23; w = (.075 + .028 * sm(u, -.2, .7)) * np.sqrt(np.clip(1 - np.abs(u) ** 5, 0, 1)) + .002; P[:, 1] = np.where(np.arange(28) < 14, -w, w); c.ban(bo(P, .02, 1, True), .045, 0, 0, 0, NGOC, .014, (-pi / 2, 0, 0)); c.ban(bo(P * A([.93, .88]), .02, 1, True), .016, 0, .025, 0, '#C9F0E6', .005, (-pi / 2, 0, 0)); [c.o([(.13, .035, 0), (.08, .075, s * .045), (-.02, .030, s * .088)], [.012, .020, .016], VANG, 7, 9) for s in S2]; c.e(.13, .045, 0, .016, .018, .016, VANG, None, 0, 7, 5); c.e(-.14, .045, .02, .03, .012, .025, LA, None, 4, 7, 4); return c
def trung_(c, x, y, z, k, q, ro=None): c.tien(np.stack([np.sin(np.linspace(0, pi, 11)) * .095 * (1 - .10 * np.cos(np.linspace(pi, 0, 11))), -np.cos(np.linspace(0, pi, 11)) * .125], 1) * k, q, x, y, z, ro, 3, 14)
def o_(c, r, n=16): # ổ rơm
    c.tien(bo([[0, .02], [r * .75, .0], [r, .09], [r * .92, .14], [r * .7, .07], [0, .05]], .02, 2), '#D9B45E', seg=18, g=8); q = np.random.RandomState(1); [c.o([(math.cos(a + k) * r * (.93 + q.rand() * .08), .05 + q.rand() * .09 + (.02 if k else 0), math.sin(a + k) * r * (.93 + q.rand() * .08)) for k in (-.32, 0, .32)], [.006, .012, .005], ('#EBCB7C', '#C99A48')[i % 2], 4, 4) for i, a in enumerate(np.arange(n) / n * 2 * pi)]
@mon
def trungga(): c = Mon(); o_(c, .25); trung_(c, -.075, .17, .03, 1, '#FFE9D2', (.2, 0, .25)); trung_(c, .08, .175, .035, 1.02, '#FFF6EA', (.15, 0, -.25)); trung_(c, .0, .185, -.08, 1, '#F7D9BB', (-.25, 0, 0)); return c
@mon
def trungvit(): c = Mon(); o_(c, .29); [trung_(c, x, .18, z, 1.15, q, r) for x, z, q, r in ((-.10, .03, '#D5EDE6', (.2, 0, .3)), (.10, .04, '#E6F5F0', (.15, 0, -.3)), (.0, -.09, '#C4E2DA', (-.25, 0, 0)))]; c.la((.18, .15, .12), (.5, .8, .3), .18, .05, TRANG, .2, 3, .2, g=0); return c
@mon
def colabon(): # cỏ bốn lá
    c = Mon(); c.o([(0, -.19, 0), (.03, .0, .01), (0, .30, 0)], [.014, .012, .012], LA, 6); o = A([0, .33, 0])
    for a in np.arange(4) * pi / 2 + pi / 4: M = (0, 0, -a); c.ban(timm(.20, 22) * A([1, 1.0]) + A([0, .145]), .022, 0, .33, 0, '#5DBB63', .008, M, g=4, mat='#74CE74', warp=lambda V: V + np.c_[0 * V[:, 0], 0 * V[:, 0], .9 * V[:, 0] ** 2]); c.o([(math.sin(a) * .04, .33 + math.cos(a) * .04, .014), (math.sin(a) * .17, .33 + math.cos(a) * .17, .014)], [.007, .003], '#C9F2B4', 4)
    c.e(0, .33, .012, .020, .020, .012, '#4FA85A', None, 4, 8, 5); return c
@mon
def cuonlen(): # cuộn len với hai que đan
    c = Mon(); q = '#F58CA4'; c.e(0, .20, 0, .205, .20, .205, q, None, 8, 18, 12)
    for ax, k in (((.5, .2, 1), .0), ((-.7, .5, .6), 1.0), ((.1, 1, .2), 2.0)): n = nrm(A(ax)); u = nrm(np.cross(n, [0.1, .3, 1])); v = np.cross(n, u); [c.o([A([0, .20, 0]) + n * h + math.sqrt(.208 ** 2 - h * h) * (math.cos(t) * u + math.sin(t) * v) for t in np.arange(20) / 20 * 2 * pi], .010, mix(q, '#FFFFFF', .22) if j % 2 else mix(q, '#C9506A', .25), 4, kin=True, g=8) for j, h in enumerate((-.06, -.02, .02, .06))]
    [(c.ov([(s * .20, .02, -.06), (-s * .24, .50, -.10)], [.012, .012], GOV, 6), c.e(-s * .245, .51, -.10, .026, .026, .026, VANG, None, 3, 8, 6)) for s in S2]; c.o([(.16, .08, .12), (.28, .012, .18), (.38, .012, .10), (.44, .012, .16)], .011, q, 5, 13, g=8); return c
@mon
def namrom(): # nấm rơm
    c = Mon()
    def n_(x, z, k, r, q='#E9CFA6'): c.tien(bo([[0, 0], [.055, 0], [.045, .10], [.05, .17], [0, .17]], .02, 1) * k, '#FFF7E6', x, 0, z, (0, 0, r) if 0 else None, seg=12); c.tien(bo([[0, -.01], [.10, -.02], [.135, .03], [.11, .11], [.05, .155], [0, .165]], .03, 2) * k, lambda V: mix('#B98A5A', q, np.clip(1 - V[:, 1] / (.15 * k), 0, 1)), x, .145 * k, z, (.06, 0, r), 3, 16); c.tien(A([[.045, .0], [.125, .004]]) * k, '#D9B98C', x, .142 * k, z, None, 0, 14)
    n_(0, 0, 1.25, 0); n_(-.20, .05, .95, .15); n_(.20, .03, 1.0, -.15); n_(-.07, .16, .70, .1); n_(.11, .17, .6, -.1); [c.o([(-.34 + i * .07, .012, .10 + (i % 3) * .04), (-.20 + i * .07, .020, .14 - (i % 2) * .08)], .008, ('#EBCB7C', '#D9B45E')[i % 2], 4) for i in range(8)]; return c
@mon
def ngoctrai(): # ngọc trai trong vỏ
    c = Mon(); q = '#8C7FA6'
    for s, o, n in ((0, (0, .06, .02), (0, 1, .25)), (1, (0, .24, -.19), (0, .25, 1))): so(c, o, n if s else (0, 1, .12), .27, '#FFE3DA' if s else '#FFF1EA', 7, 5)
    so(c, (0, .24, -.205), (0, -.25, -1), .285, q, 7, 5) if 0 else None; c.e(0, .135, .06, .085, .085, .085, '#FFFDFB', None, 3, 16, 11); c.e(-.028, .165, .125, .020, .024, .012, TRANG, None, 3, 7, 5); c.e(0, .055, -.13, .06, .035, .05, '#F7C6BC', None, 3, 9, 6); return c
# ---- trái cây: gốc ở giữa quả
@mon
def xoai(): c = Mon(); c.tien(np.stack([np.sin(np.linspace(0, pi, 10)) ** .9 * .098, -np.cos(np.linspace(0, pi, 10)) * .128], 1), lambda V: mix('#FFB52E', '#F27A4A', np.clip(.1 + V[:, 1] * 4 + V[:, 0] * 2.5, 0, 1)), ro=(0, 0, .30), g=3, seg=12, warp=lambda V: V + np.c_[.9 * V[:, 1] ** 2, 0 * V[:, 0], 0 * V[:, 0]]); c.o([(-.030, .115, 0), (-.030, .155, .005)], .009, GOD, 4); c.la((-.030, .14, 0), (.8, .35, .2), .13, .055, LA, .3, 3); return c
@mon
def cam(): c = Mon(); c.e(0, 0, 0, .112, .106, .112, '#FF9430', None, 3, 14, 10); c.e(0, .100, 0, .026, .010, .026, '#7FB45E', None, 0, 7, 4); c.o([(0, .10, 0), (.006, .125, 0)], .008, GOD, 4); c.la((0, .11, 0), (.8, .4, .3), .10, .05, LA, .3, 3); return c
@mon
def thanhlong(): # thanh long
    c = Mon(); c.tien(np.stack([np.sin(np.linspace(0, pi, 9)) * .100, -np.cos(np.linspace(0, pi, 9)) * .125], 1), '#F0508A', g=3, seg=12)
    for j, (y, n, r) in enumerate(((-.07, 4, .082), (-.01, 5, .098), (.055, 4, .088))): [c.la((math.cos(a) * r, y, math.sin(a) * r), (math.cos(a) * .55, 1, math.sin(a) * .55), .085, .045, lambda: 0, 0) if 0 else c.la((math.cos(a) * r, y, math.sin(a) * r), (math.cos(a) * .6, 1, math.sin(a) * .6), .080, .046, '#9CD764', -.3, 2, .2, g=0) for a in (np.arange(n) + .5 * (j % 2)) / n * 2 * pi]
    [c.la((0, .10, 0), (math.cos(a) * .4, 1, math.sin(a) * .4), .12, .04, '#8FD05F', -.2, 2, .2, g=0) for a in (0, 2.1, 4.2)]; return c
@mon
def mangcut(): # măng cụt
    c = Mon(); c.e(0, -.005, 0, .118, .108, .118, '#6B3A63', None, 3, 14, 10); [c.la((math.cos(a) * .010, .098, math.sin(a) * .010), (math.cos(a), .12, math.sin(a)), .085, .075, '#8FC46A', .25, 2, .1) for a in np.arange(4) * pi / 2]; c.o([(0, .10, 0), (0, .155, 0)], .014, '#6E8F3C', 6); return c
@mon
def chomchom(): # chôm chôm
    c = Mon(); c.e(0, 0, 0, .092, .096, .092, '#E5404F', None, 0, 12, 9); [c.o([p * .085, p * .118 + A([0, -.006, 0]), p * .135 + A([0, -.020, 0])], [.010, .007, .003], '#F58C4C' if i % 2 else '#F7B24E', 3, 3) for i, p in enumerate([A([math.cos(i * 2.4) * math.cos(e), math.sin(e), math.sin(i * 2.4) * math.cos(e)]) for i, e in enumerate(np.linspace(-1.2, 1.2, 30))])]; c.o([(0, .09, 0), (.005, .14, 0)], .009, GOD, 4); c.la((0, .11, 0), (.8, .4, .2), .10, .045, LA, .3, 2); return c
# ---- vỏ sò, hạt giống, khoai
@mon
def moc(): # ốc hương (id oc)
    c = Mon(); t = np.linspace(0, 1, 30); a = t * 5.2 * pi; r = .060 * (1 - t) ** 1.15; K = np.stack([np.cos(a) * r, t * .20, np.sin(a) * r], 1) @ rot((1.25, 0, .5)).T + A([.05, .065, .05]); c.o(K, (1 - t) * .055 + .005, lambda V: np.where((np.floor(V[:, 0] * 46 + V[:, 2] * 30) % 3 == 0)[:, None], hx('#E3A26A'), hx('#FFF0DC')), 7, 40, g=3); return c
@mon
def mso(): c = Mon(); so(c, (0, .03, .0), (0, 1, .25), .155, '#FFB3A6', 7, 5); return c
@mon
def msao(): c = Mon(); saob(c, (0, .015, .01), (0, 1, 0), .18, '#FF9A5C', (0, 0, -1), .2); return c
def hat_(c, q, t, k): # gói hạt giống
    c.h(.30, .36, .085, 0, 0, 0, '#FFF1D2', .020, g=0, n=1, warp=lambda V: V * np.c_[np.ones(len(V)), np.ones(len(V)), 1.25 - 1.5 * np.abs(V[:, 1])]); c.h(.31, .065, .05, 0, .33, 0, q, .012); c.h(.303, .035, .088, 0, .035, 0, q, .010, warp=lambda V: V * A([1, 1, .82])); c.dan(vien_song(k, .078, .35), 0, .19, .050, q, up=.006); c.dan(tronv(10, .026), 0, .19, .050, t, up=.010); [c.la((0, .11, .057), (s * .8, .35, 0), .07, .035, LAS, 0, 2, .05, (0, 0, 1)) for s in S2]; [c.e(x, y, .066, .008, .011, .005, '#8A5B3E', None, 0, 5, 3) for x, y in ((-.10, .29), (.09, .285), (.11, .10))]
@mon
def hatdo(): c = Mon(); hat_(c, '#E8485C', VANG, 5); return c
@mon
def hatvang(): c = Mon(); hat_(c, '#FFC93A', CAM, 8); return c
@mon
def hattim(): c = Mon(); hat_(c, '#8F6BE0', TRANG, 5); return c
@mon
def hattrang(): c = Mon(); hat_(c, '#BFD3DC', VANG, 8); return c
@mon
def khoai(): # khoai mật
    c = Mon(); K = [(-.34, .11, .08), (-.22, .135, .05), (0, .155, 0), (.20, .17, -.04), (.33, .20, -.08), (.40, .225, -.09)]; c.o(K, [.012, .085, .135, .110, .045, .006], '#AD4F72', 12, 16, warp=None) if 0 else c.o(K, [.012, .085, .135, .110, .045, .006], '#AD4F72', 12, 16); [c.o([(x - .03, .155 + y, .118 - abs(x) * .18), (x + .03, .153 + y, .120 - abs(x) * .18)], .005, '#84395A', 4) for x, y in ((-.12, .03), (.02, .06), (.10, .0), (-.03, -.03))]; c.o([(.38, .22, -.09), (.44, .27, -.07)], [.010, .004], '#84395A', 4); c.la((.39, .23, -.09), (.4, .9, .3), .10, .06, LAS, .3, 3); return c
# ---- hoa trồng ngoài vườn: bốn bông một bụi
def hoav(ten, q, t, k, kieu): # kieu 0: dâm bụt năm cánh to có nhuỵ dài; 1: cúc nhiều cánh; 2: bìm loa kèn
    def f():
        c = Mon(); [c.la((math.cos(a) * .04, .02, math.sin(a) * .04), (math.cos(a) * (.9 if i % 2 else .6), .8, math.sin(a) * (.9 if i % 2 else .6)), .27, .095, (LA, LAS, LAD)[i % 3], .45, 3, .2) for i, a in enumerate(np.arange(9) * 2.4)]
        for i in range(4):
            a = i * pi / 2 + .5; x, z = math.cos(a) * .16, math.sin(a) * .15; h = .28 + (i % 3) * .09; n = nrm(A([x * 2.2, .8, z * 2.2 + .35])); p = A([x, h, z]); c.o([(x * .35, .03, z * .35), (x * .9, h * .6, z * .9), tuple(p)], .010, LA, 4, 4)
            if kieu == 1: c.bong(p, n, .115, q, t, 9, 1, .18); c.e(*(p + n * .030), .034, .026, .034, t, None, 0, 8, 5)
            elif kieu == 0: c.bong(p, n, .125, q, mix(q, '#5A1A2A', .35), 5, 1, .30); c.o([p + n * .02, p + n * .085], [.010, .008], t, 5); c.e(*(p + n * .092), .017, .017, .017, t, None, 0, 6, 4)
            else:
                b = nrm(np.cross(n, [0, 1, .1])); u = np.cross(n, b); m = 15; th = np.arange(m) / m * 2 * pi; V = np.concatenate([[p + n * d + rr * (1 + (.10 if d > .07 else 0) * math.cos(t_ * 5)) * (b * math.cos(t_) + u * math.sin(t_)) for t_ in th] for d, rr in ((0, .012), (.045, .034), (.080, .095), (.075, .112))]); F = quads(4, m, True); N_ = chuan(V, F); F = F if (N_ @ n).sum() > 0 else F[:, ::-1]; C_ = np.concatenate([np.repeat(hx(w)[None], m, 0) for w in (t, mix(q, t, .55), q, q)]); c.add('g0', V, F, C_, chuan(V, F)); c.add('g0', V - n * .004, F[:, ::-1], C_ * .9, -chuan(V, F)); c.e(*(p + n * .030), .014, .014, .014, VANG, None, 0, 6, 4)
        return c
    AI[ten] = f
for _t, _q, _n, _k in (('hoado', '#EC4A5E', VANG, 0), ('hoavang', '#FFC93A', '#F28A3A', 1), ('hoatim', '#8F6BE0', TRANG, 2), ('hoatrang', '#FFFDF4', VANG, 1), ('hoacam', '#FF9A3D', '#FFE27A', 0), ('hoahong', '#FF9FC0', '#FFF0B8', 1), ('hoaxanh', '#6FB4F2', '#FFFDF4', 2), ('hoaden', '#6A2C50', '#F2C14E', 0), ('hoakim', '#FFD84A', '#FFFDF4', 1)): hoav(_t, _q, _n, 5, _k)
# ---- khung tranh, khung ảnh, dụng cụ cầm tay
@mon
def khungtranh(): # giá ba chân với khung, tranh vẽ riêng ở game: lòng tranh cao .72, rộng .88 x .62
    c = Mon(); [c.v(.05, 1.16, .05, s * .30, .56, -.10, GO, .014, (-.16, 0, s * -.05)) for s in S2]; c.v(.05, 1.05, .05, 0, .50, -.28, GOD, .014, (.28, 0, 0)); c.v(.84, .05, .12, 0, .345, .02, GOD, .018); c.ban([hcn(1.04, .78, .03), hcn(.86, .60, .01)], .075, 0, .72, 0, '#D9A74E', .020, g=5); c.ban([hcn(.90, .64, .015), hcn(.85, .59, .008)], .02, 0, .72, .030, '#F7DE9C', .005); [c.e(x * .50, .72 + y * .37, .035, .030, .030, .018, '#F2CC6E', None, 9, 9, 5) for x in S2 for y in S2]; return c
@mon
def khunganh(): # khung ảnh chân dung
    c = Mon(); c.ban([hcn(.90, .90, .07), hcn(.72, .72, .03)], .09, 0, .58, 0, GOS, .026, g=5); c.ban([hcn(.76, .76, .035), hcn(.70, .70, .025)], .02, 0, .58, .040, '#FFF1D2', .005); c.v(.52, .09, .34, 0, .05, 0, GOD, .03); [c.bong((s * .36, .22, .055), (0, 0, 1), .07, HONG) for s in (1,)]; [c.la((.36, .22, .055), (k, .5, .1), .09, .045, LAS, .1, 2, .1, (0, 0, 1)) for k in S2]; return c
@mon
def tvot(): # vợt bắt bọ: tay cầm ở gốc, đầu hướng lên
    c = Mon(); c.ov([(0, -.10, 0), (0, .84, 0)], [.024, .020], GOS, 8); c.o([(0, -.10, 0), (0, .07, 0)], .030, '#4FA79B', 8); vanh(c, 0, 1.04, 0, .205, .020, GOD, 'z', 24, 7); c.t(.030, .026, .06, 0, .80, 0, VANG, .008, g=9, seg=10); n, m = 7, 18; t = np.linspace(0, 1, n); a = np.arange(m) / m * 2 * pi; R_ = .195 * np.sqrt(np.clip(1 - t ** 2.2, 0, 1)); V = np.stack([np.cos(a) * R_[:, None], 1.04 + np.sin(a) * R_[:, None] - .10 * t[:, None] ** 2, -t[:, None] * .34 + 0 * a], -1).reshape(-1, 3)
    for i in range(1, n - 1): c.o(V.reshape(n, m, 3)[i], .0055, '#EAF4F7', 3, kin=True)
    [c.o(V.reshape(n, m, 3)[:, j], .0050, '#EAF4F7', 3, n) for j in range(0, m, 1)]; return c
@mon
def txeng(): # xẻng
    c = Mon(); c.ov([(0, -.06, 0), (0, .68, 0)], [.026, .024], GOS, 8); c.o([(-.085, -.12, 0), (.085, -.12, 0)], .026, '#E5525B', 8); [c.o([(s * .07, -.12, 0), (s * .05, -.06, 0), (0, -.02, 0)], .016, GOS, 6) for s in S2]; c.o([(0, .62, 0), (0, .74, 0)], [.032, .036], SAT, 8, g=9); P = bo([[-.115, .70], [.115, .70], [.125, .84], [.07, .96], [0, 1.0], [-.07, .96], [-.125, .84]], .035, 3, True); c.ban(P, .030, 0, 0, 0, '#B8C4D2', .010, g=9, warp=lambda V: V + np.c_[0 * V[:, 0], 0 * V[:, 0], 1.6 * V[:, 0] ** 2]); c.o([(0, .72, .016), (0, .90, .012)], [.014, .004], '#DDE6EE', 5, g=9); return c
@mon
def tbua(): # búa đá
    c = Mon(); c.ov([(0, -.10, 0), (0, .66, 0)], [.030, .024], GOS, 8); c.o([(0, -.10, 0), (0, .06, 0)], .034, '#4FA79B', 8); da_(c, 0, .62, .0, .092, .092, .175, '#A4ABAB', 7); [c.o([(math.cos(t) * .100, .62 + math.sin(t) * .100, s * .035) for t in np.arange(14) / 14 * 2 * pi], .014, '#E3C98A', 5, kin=True) for s in S2]; return c
KHONGSAN.update(('xoai', 'cam', 'thanhlong', 'mangcut', 'chomchom', 'colabon', 'tvot', 'txeng', 'tbua', 'dep', 'moc', 'mso', 'msao'))
