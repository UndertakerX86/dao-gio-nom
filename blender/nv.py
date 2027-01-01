# Người chơi: nv (mặt, tay, chân), toc0..4, và từng cái áo. Màu da, tóc, mắt, tay áo do game tô: kênh đỏ giữ độ sáng, kênh lục / đỏ là tỉ lệ pha giữa hai màu.
# Nhóm bắt đầu bằng _ chỉ để đổ bóng, không gói vào game. Đầu dựng thẳng đứng, game tự ngả.
from nguoi import *
from khoi import sm
XAM, KHONG = (.9, .9, .9), (.9, 0, 0) # pha hết màu một, hoặc hết màu hai
SO = E((0, .80, 0), (.3525, .306, .31))
def giua(f, r): return lambda P: r - f(P), lambda P: r + f(P) # dải hẹp quanh đường f = 0, cắt từng mép nên không đứt
def dai(y, h): return giua(lambda P: P[:, 1] - y, h / 2)
truoc, sau = (lambda P: P[:, 2]), (lambda P: -P[:, 2])
def doc(w, x=0., doi=0.): return (truoc, *giua(lambda P: P[:, 0] - x - doi * (P[:, 1] - .4), w / 2))
def o(x, y, w, h): return (truoc, *giua(lambda P: P[:, 0] - x, w / 2), *dai(y, h))
B0 = lambda y: .235 - .2917 * (y - .22)
def tron_(fn, y0, y1, k=.03, s=.9): return lambda P: -mn(-(np.hypot(P[:, 0], P[:, 2]) - fn(P[:, 1], np.arctan2(P[:, 0], P[:, 2]))) * s, -np.maximum(y0 - P[:, 1], P[:, 1] - y1), k) # khối tròn xoay, bán kính tuỳ độ cao và hướng
def bung(y, a): return B0(y) + .004 * np.sin(np.clip((y - .22) / .34, 0, 1) * pi) # thân áo, bụng tròn nhẹ
def ao(c, n, mau, vung=(), fn=bung, y0=.205, y1=.575, them=(), k=.03, h=.0115, s=.9): return c.khoi('ao', U(.02, tron_(fn, y0, y1, k, s), *them) if them else tron_(fn, y0, y1, k, s), n, mau, vung, (-.46, min(y0, .2) - .03, -.46), (.46, .68, .46), h)
def nut(c, f, x, y, col, r=.016): p = cham(f, A([[x, y, 0]]), (0, 0, 1))[0]; c.ell('ao', p, (r, r, r * .6), col, (-.28, x * 3, 0), 9, 5)
def co_be(c, mau, n=240, y=.548, w=.088, xa=.052): # ve cổ bẻ hai bên
    for s in S2: c.khoi('ao', E((s * xa, y, .105), (w, .020, .056), (.55, s * .55, -s * .30)), n // 2, mau, (), (s * .07 - .13, .46, -.02), (s * .07 + .13, .62, .24), .0085)
def vong(c, mau, r=.135, y=.560, day=.024, n=260, dep=.8, z=.0): c.khoi('ao', lambda P: np.hypot(np.hypot(P[:, 0], P[:, 2] - z) - r, (P[:, 1] - y) / dep) * dep - day, n, mau, (), (-.24, .48, -.24), (.24, .64, .24), .0095) # cổ tròn
def hoav(c, f, a, y, r, mau, tam='#FF8B2C'): d = (math.sin(a), 0, math.cos(a)); p = cham(f, A([[0, y, 0]]), d)[0]; c.hoa('ao', p + A(d) * .004, r, mau, tam, (-.28, a, 0))

# ----- mặt, tay, chân
def nv():
    c = Nguoi(); tai = hai(lambda s: E((s * .338, .765, -.01), (.034, .052, .040), (0, s * .35, 0)))
    f = U(.05, SO, *hai(lambda s: E((s * .165, .700, .075), (.150, .125, .190)))); g = U(.012, U(.022, f, *tai), E((0, .735, .300), (.024, .019, .022)))
    c.khoi('da', g, 1050, XAM, (), (-.45, .44, -.38), (.45, 1.15, .4), .0125)
    for s in S2: c.mieng('ma', g, (s * .232, .700, .2), .150, .098, (.9, .9, 0), .0025, d=(s * .45, 0, 1), nu=18, vong=3, tan=(.9, 0, 0))
    for s in S2:
        D = (s * .12, 0, 1); q = lambda dx, dy: (s * .151 + dx, .792 + dy, .25)
        c.mieng('mat', g, q(0, 0), .124, .176, MUC, .0035, d=D, nu=24); c.mieng('trong', g, q(0, -.032), .092, .090, (.9, .9, 0), .0055, d=D, nu=16, tan=(.9, 0, 0))
        c.mieng('mat', g, q(.017, .042), .050, .062, '#FFFFFF', .008, d=D, nu=12, vong=1); c.mieng('mat', g, q(-.021, -.048), .025, .025, '#FFFFFF', .008, d=D, nu=8, vong=1)
    c.net('mieng', g, [(x * .052, .662 + .020 * x * x, .3) for x in np.linspace(-1, 1, 7)], .0085, '#7A3B3C', n=14); return c
def chi(): # tay gốc ở vai, chân gốc ở hông; hai bên dùng chung nên đối xứng trái phải
    c = Nguoi(); L, H = (-.14, -.30, -.14), (.14, .09, .19)
    c.khoi('tay', U(.018, Ca((0, -.02, 0), (0, -.18, .002), .043, .045), E((0, -.216, .004), (.056, .057, .056)), Ca((0, -.195, .040), (0, -.212, .062), .019, .018)), 260, XAM, (), L, H, .0085)
    c.khoi('dai', U(.02, Ca((0, .004, 0), (0, -.135, .002), .066, .062), lambda P: np.maximum(np.hypot(P[:, 0], P[:, 2]) - .067, np.abs(P[:, 1] + .140) - .030)), 230, XAM, (), L, H, .0095); c.khoi('daic', lambda P: np.hypot(np.hypot(P[:, 0], P[:, 2]) - .057, (P[:, 1] + .166) * .8) - .014, 150, XAM, (), L, H, .0080)
    c.khoi('ngan', U(.03, E((0, -.012, 0), (.076, .066, .076)), Ca((0, -.02, 0), (0, -.062, .002), .066, .068)), 170, XAM, (), L, H, .0095); c.khoi('nganc', lambda P: np.hypot(np.hypot(P[:, 0], P[:, 2]) - .058, (P[:, 1] + .102) * .9) - .012, 140, XAM, (), L, H, .0080)
    ong_ = lambda y1, r0, r1, k=.02: lambda P: -mn(-(np.hypot(P[:, 0], P[:, 2]) - (r0 + (r1 - r0) * np.clip((.03 - P[:, 1]) / (.03 - y1), 0, 1))), -np.maximum(y1 - P[:, 1], P[:, 1] - .04), k)
    c.khoi('quan', ong_(-.168, .092, .101), 190, XAM, (), L, H, .0095); c.khoi('quanc', lambda P: np.maximum(np.abs(np.hypot(P[:, 0], P[:, 2]) - .094) - .012, np.abs(P[:, 1] + .156) - .017), 150, XAM, (), L, H, .0075)
    c.khoi('dui', ong_(-.095, .093, .106), 170, XAM, (), L, H, .0095); c.khoi('bap', Ca((0, -.02, 0), (0, -.19, 0), .066, .064), 90, XAM, (), L, H, .0105)
    g = giao(.012, U(.030, Ca((0, -.165, -.004), (0, -.20, .0), .070, .078), E((0, -.212, .036), (.088, .054, .122))), lambda P: -.257 - P[:, 1]); c.khoi('giay', g, 420, '#8A5A3C', [(lambda P: -.231 - P[:, 1], '#4B3028'), (dai(-.150, .024), '#A8714C'), (va(lambda P: P[:, 2] - .118 + .35 * np.abs(P[:, 0]), lambda P: P[:, 1] + .231), '#A8714C')], L, H, .0088)
    for i in range(2): z = .062 + i * .028; c.net('giay', g, [(x * .030, 0, z) for x in (-1, 0, 1)], .0062, '#F4E7C8', .004, d=(0, 1, 0), n=6)
    return c

# ----- tóc: khối ôm đầu, chia lọn theo góc quanh xoáy, mép dưới nhọn theo từng lọn
def goc(P, xoan=1.15, cx=.05, cz=-.06): return np.arctan2(P[:, 0] - cx, P[:, 2] - cz) + xoan * np.clip((1.08 - P[:, 1]) / .5, 0, 1) # góc quanh xoáy, lượn dần xuống
def lon(a, n): return np.abs(np.cos(a * n / 2)) # 1 giữa lọn, 0 ở khe
def mai(a, ben, sau_): # đường chân tóc theo góc: mái chéo trước trán, rồi xuống bên và sau
    s = sm(np.abs(a), .92, 1.22); return (.60 - .42 * (a - .3) ** 2) * (1 - s) + s * (ben + (sau_ - ben) * sm(np.abs(a), 1.6, 2.4))
def toc(c, ben, sau_, n=13, rang=.16, day=.017, khoi=None, them=(), mat_=1750, k=.022, xoan=1.15, h=.0125, lo=(-.5, .2, -.55), hi=(.5, 1.25, .46)):
    v = khoi or U(.06, E((0, .803, -.006), (.3525 * 1.085, .306 * 1.10, .31 * 1.10)), E((0, .80, -.05), (.3525 * 1.07, .29, .31 * 1.06)))
    def f(P):
        a = np.arctan2(P[:, 0], P[:, 2]); g = lon(goc(P, xoan), n); mo = np.clip((1.10 - P[:, 1]) / .16, .15, 1); d = v(P) + day * (1 - g) ** 2 * mo * 1.2
        m = .80 + .306 * (mai(a, ben, sau_) + rang * (1 - g) - rang * .25); return -mn(-d, -(m - P[:, 1]) * .8, k)
    c.khoi('toc', U(.02, f, *them) if them else f, mat_, XAM, (), lo, hi, h)
def dau_(c): c.khoi('_dau', SO, 500, XAM, (), (-.45, .44, -.38), (.45, 1.15, .4), .02)
def hoa_(c): c.hoa('hoa', (-.292, .925, .212), .052, '#FFD24A', '#FF8B2C', (-.1, -.85, 0))
def nghieng(y): return max(0., .74 - y) * -.277 # phần tóc dài kéo lùi trước, game ngả đầu xong thì thẳng xuống lưng
def toc0(): # bob cụp
    c = Nguoi(); dau_(c); hoa_(c); toc(c, -.78, -.86, 13, .15, khoi=U(.07, E((0, .803, -.006), (.3525 * 1.085, .306 * 1.10, .31 * 1.10)), E((0, .690, -.045), (.392, .190, .335))), mat_=1900); return c
def toc1(): # ngắn, hơi xù
    c = Nguoi(); dau_(c); hoa_(c); toc(c, -.12, -.58, 11, .30, .020, them=[U(.02, Ca((.05, 1.09, -.05), (.035, 1.165, -.085), .050, .034), Ca((.035, 1.165, -.085), (.095, 1.215, -.120), .034, .010)), *[Ca((s * .30, .80, -.10), (s * .375, .735, -.13), .065, .015) for s in S2]], mat_=1900); return c
def toc2(): # dài, đuôi lượn
    c = Nguoi(); dau_(c); hoa_(c); L = []
    for i, x in enumerate((-.225, -.115, 0, .115, .225)):
        ye = .335 + .020 * (i % 2) + .25 * abs(x); L.append(U(.03, Ca((x * 1.05, .78, -.215), (x * 1.12, .55, -.225 + nghieng(.55)), .100, .092, (1, 1, .80)), Ca((x * 1.12, .55, -.225 + nghieng(.55)), (x * 1.05 + .02, ye, -.205 + nghieng(ye)), .092, .030, (1, 1, .80))))
    for s in S2: L.append(U(.03, Ca((s * .325, .78, .035), (s * .345, .60, .045), .060, .055, (.8, 1, 1)), Ca((s * .345, .60, .045), (s * .315, .435, .020), .055, .014, (.8, 1, 1))))
    toc(c, -.66, -.80, 13, .12, khoi=None, them=L, mat_=2300); return c
def bim(x, y, z, s): # một bím tết: hai hàng múi so le
    L = []; 
    for i in range(5): t = i / 4; r = .066 - .018 * t; cx, cy = s * (x + .035 * math.sin(t * 2.2)), y - .066 * i; L += [E((cx + s * .020, cy, z), (r * .80, r * .72, r * .86), (0, 0, s * .65)), E((cx - s * .020, cy - .033, z), (r * .80, r * .72, r * .86), (0, 0, -s * .65))]
    return L
def toc3(): # hai bím tết
    c = Nguoi(); dau_(c); hoa_(c); toc(c, -.16, -.66, 13, .16, mat_=1500)
    for s in S2:
        c.khoi('toc', U(.010, *bim(.425, .765, -.03, s)), 620, XAM, (), (s * .42 - .15, .35, -.16), (s * .42 + .15, .88, .1), .0092); e = (s * .440, .425, -.03); c.khoi('toc', U(.015, *[Ca(e, (e[0] + d, .335, -.03 + q), .034, .010) for d, q in ((0, .02), (.028, -.01), (-.028, -.01))]), 130, XAM, (), (s * .44 - .1, .29, -.13), (s * .44 + .1, .48, .07), .0092)
        for yy, r in ((.805, .060), (.440, .036)): c.khoi('day', lambda P, yy=yy, r=r: np.hypot(np.hypot(P[:, 0] - s * (.385 if yy > .6 else .440), P[:, 2] + .03) - r * .62, P[:, 1] - yy) - r * .36, 130, '#E4505A', (), (s * .41 - .14, yy - .06, -.15), (s * .41 + .14, yy + .06, .09), .0085)
    return c
def toc4(): # đuôi ngựa cao
    c = Nguoi(); dau_(c); hoa_(c); toc(c, -.14, -.62, 13, .16, mat_=1500, xoan=.5); K = [(0, 1.02, -.34), (0, 1.045, -.455), (0, .88, -.555), (.01, .67, -.560), (.02, .50, -.490)]; R_ = [.046, .104, .118, .092, .020]
    L = [U(.03, *[Ca(A(K[i]) + A([x * (R_[i] / .118), 0, zz * abs(x)]), A(K[i + 1]) + A([x * (R_[i + 1] / .118), 0, zz * abs(x)]), R_[i] * .72, R_[i + 1] * .72) for i in range(4)]) for x, zz in ((-.058, .5), (0, -.1), (.058, .5))]
    c.khoi('toc', U(.010, *L), 900, XAM, (), (-.24, .42, -.72), (.24, 1.16, -.24), .0125); c.khoi('day', lambda P: np.hypot(np.hypot(P[:, 0], P[:, 1] - 1.022) - .066, P[:, 2] + .352) - .028, 220, '#E4505A', (), (-.13, .9, -.42), (.13, 1.14, -.28), .0095); return c

# ----- áo
def bong_(c): c.khoi('_dau', SO, 400, XAM, (), (-.45, .44, -.38), (.45, 1.15, .4), .022); return c
def aobien():
    c = bong_(Nguoi()); f = ao(c, 760, '#2FA9B8', [(doc(.026), '#E8F6F4'), (dai(.222, .016), '#1F8797')])
    for a, y, r, m in ((-.55, .300, .044, '#FF9FB6'), (.62, .345, .046, '#FFD24A'), (-.95, .430, .038, '#FFD24A'), (1.35, .270, .042, '#FF9FB6'), (-1.75, .310, .044, '#FFF4D6'), (2.3, .400, .042, '#FF9FB6'), (-2.7, .290, .044, '#FFD24A')): hoav(c, f, a, y, r, m, '#E8485C' if m == '#FFD24A' else '#FFD24A')
    for y in (.27, .35, .43): nut(c, f, 0, y, '#FFFFFF', .012)
    co_be(c, '#E8F6F4'); return c
def aobo():
    c = bong_(Nguoi()); f = ao(c, 860, '#4B74AE', [(dai(.232, .044), '#3C5F92'), (dai(.258, .007), '#F2C14E'), (doc(.022), '#F2C14E')] + [(o(s * .112, .405, .088, .078), '#3C5F92') for s in S2] + [(o(s * .112, .434, .094, .018), '#5C87C4') for s in S2])
    for s in S2: nut(c, f, s * .112, .428, '#FFD24A', .011)
    c.khoi('ao', U(.014, *[E((.140 * math.sin(i * pi / 6), .556 - .012 * math.cos(i * pi / 6), .132 * math.cos(i * pi / 6) + .006), (.046, .036, .046)) for i in range(12)]), 420, '#F3E4C2', (), (-.24, .48, -.24), (.24, .64, .24), .0105); return c
def aogam():
    c = bong_(Nguoi()); D, G = '#C8323F', '#FFD24A'; f = ao(c, 860, D, [(dai(.222, .026), G), ((truoc, *giua(lambda P: P[:, 0] - .004 - .62 * np.maximum(P[:, 1] - .44, 0), .010)), G)])
    for i in range(9): a = (i + .5) / 9 * 2 * pi; y = .315 + .105 * (i % 2); d = (math.sin(a), 0, math.cos(a)); c.mieng('ao', f, (0, y, 0), .066, .066, G, .0025, d=d, nu=16, vong=1); c.mieng('ao', f, (0, y, 0), .047, .047, D, .0045, d=d, nu=14, vong=1); c.mieng('ao', f, (0, y, 0), .030, .030, G, .0065, d=d, nu=4, vong=1)
    for y in (.27, .36): c.net('ao', f, [(-.030, y, .3), (0, y + .006, .3), (.034, y, .3)], .008, G, .006, n=7); nut(c, f, .030, y, G, .013)
    vong(c, G, .118, .566, .022, 240, 1.1); return c
def xoe(c, y0, y1, r0, r1, n, song, bien, mau, vung=(), h=.0125, k=.014): # chân váy xòe, gợn sóng về phía gấu
    fn = lambda y, a: (r1 + (r0 - r1) * np.clip((y1 - y) / (y1 - y0), 0, 1) ** .85) * (1 + bien * np.cos(a * song) * np.clip((y1 - y) / (y1 - y0), 0, 1)); return ao(c, n, mau, vung, fn, y0, y1, k=k, h=h, s=.72)
def vayxoe():
    c = bong_(Nguoi()); f = ao(c, 420, '#B94F9C', [(dai(.352, .030), '#FFD24A')], y0=.30)
    for i, (m, v) in enumerate((('#F7B6DC', '#FFDDF0'), ('#E58AC6', '#F9C0E4'), ('#C965AE', '#EFA0D4'))): y0 = .070 + i * .082; xoe(c, y0, y0 + .135, .385 - i * .062, .215 - i * .018, 620 - i * 90, 15 - i * 2, .050, m, [(lambda P, y0=y0: y0 + .020 - P[:, 1], v)], h=.0118)
    c.khoi('ao', U(.012, *[E((.118 * math.sin(i * pi / 5), .545, .112 * math.cos(i * pi / 5)), (.040, .026, .040)) for i in range(10)]), 260, '#F7B6DC', (), (-.2, .49, -.2), (.2, .6, .2), .0105); hoav(c, f, 0, .440, .040, '#FFD24A', '#FFF4D6'); return c
def aoba():
    c = bong_(Nguoi()); f = ao(c, 780, '#264983', [(dai(.224, .022), '#FFD24A'), (doc(.014), '#36578A'), (o(-.108, .285, .096, .086), '#36578A'), (o(.108, .285, .096, .086), '#36578A'), (o(-.108, .324, .100, .010), '#FFD24A'), (o(.108, .324, .100, .010), '#FFD24A')])
    for y in (.285, .365, .445): nut(c, f, 0, y, '#FFD24A', .0155)
    vong(c, '#36578A', .122, .560, .020, 220, 1.); hoav(c, f, -.58, .290, .036, '#FFD24A'); return c
def aosoc(): c = bong_(Nguoi()); ao(c, 720, '#F8F8F2', [(dai(y, .042), '#E8485C') for y in (.262, .346, .430, .514)]); vong(c, '#E8485C', .120, .562, .020, 220); return c
def aodai():
    c = bong_(Nguoi()); V_ = '#F2B53C'; fn = lambda y, a: np.where(y > .24, bung(y, a), .228 + .075 * np.clip((.24 - y) / .2, 0, 1)); xe = [E((s * .30, .08, 0), (.125, .165, .036)) for s in S2]; g = tron_(fn, .045, .575, .018, .85); f = khoet(g, .012, *xe); c.khoi('ao', f, 980, V_, [(lambda P: .072 - P[:, 1], '#FFE08A')], (-.36, .01, -.36), (.36, .62, .36), .0112)
    for a, y, r in ((.30, .150, .044), (.10, .235, .036), (.42, .320, .034), (.62, .415, .028), (.20, .105, .028), (2.9, .17, .042), (3.3, .28, .034)): hoav(c, f, a, y, r, '#E8485C', '#FFF4D6')
    c.net('ao', f, [(.25, .10, .3), (.14, .17, .3), (.06, .26, .3), (.10, .34, .3), (.12, .43, .3)], .0065, '#7FA04B', .003, n=18); vong(c, '#FFD97A', .112, .575, .020, 230, 1.5); c.net('ao', f, [(.0, .535, .3), (.06, .50, .3), (.12, .46, .3)], .006, '#FFF4D6', .004, n=10); return c
def damhoa():
    c = bong_(Nguoi()); H_ = '#F28FAB'; f = ao(c, 420, H_, [(dai(.352, .034), '#FFF4D6')], y0=.30); g = xoe(c, .085, .355, .335, .195, 900, 12, .045, H_, [(lambda P: .120 + .010 * np.cos(np.arctan2(P[:, 0], P[:, 2]) * 24) - P[:, 1], '#FFF4D6')])
    for r_ in range(2):
        for i in range(10): a = (i + .5 * r_ + .25) / 10 * 2 * pi; c.mieng('ao', g, (0, .190 + .085 * r_, 0), .038, .038, '#FFF4D6', .003, d=(math.sin(a), 0, math.cos(a)), nu=10, vong=1)
    for s in S2: c.ell('ao', cham(f, A([[s * .036, .362, 0]]), (0, 0, 1))[0] + A([0, 0, .008]), (.038, .026, .016), '#E8607F', (0, s * .2, s * .35), 10, 6)
    c.ell('ao', cham(f, A([[0, .360, 0]]), (0, 0, 1))[0] + A([0, 0, .014]), (.014, .015, .012), '#C94A68', None, 8, 5); co_be(c, '#FFF4D6'); return c
def aomua():
    c = bong_(Nguoi()); V_ = '#FFC93C'; fn = lambda y, a: .272 - .300 * np.clip(y - .15, 0, 1) + .006 * np.sin(np.clip((y - .15) / .4, 0, 1) * pi); mu = tru(.02, E((0, .535, -.120), (.172, .098, .105), (-.25, 0, 0)), E((0, .600, -.090), (.118, .070, .070), (-.25, 0, 0)))
    f = ao(c, 1000, V_, [(dai(.158, .018), '#EFAE22'), (doc(.010, .030), '#EFAE22')] + [(o(s * .140, .285, .100, .020), '#EFAE22') for s in S2], fn, .145, .575, them=[mu])
    for y in (.245, .335, .425): nut(c, f, 0, y, '#FFFFFF', .019)
    co_be(c, '#FFD765', w=.080); return c
def aothuy():
    c = bong_(Nguoi()); N_ = '#2F4E8C'; yem = lambda P: np.maximum(np.abs(P[:, 0]) - .128, np.maximum(.405 - P[:, 1], np.abs(np.hypot(P[:, 0], P[:, 2]) - B0(P[:, 1]) - .004) - .010)) * .9 # khăn vuông sau lưng
    f = ao(c, 720, '#FFFFFF', [(dai(.240, .024), N_), (dai(.278, .012), N_)]); c.khoi('ao', lambda P: np.maximum(yem(P), P[:, 2] + .01), 330, N_, [(giua(lambda P: np.maximum(np.abs(P[:, 0]) - .106, .428 - P[:, 1]), .006), '#FFFFFF')], (-.18, .38, -.24), (.18, .58, .03), .0085); co_be(c, N_, 260, .545, .098, .056)
    for s in S2: c.khoi('ao', U(.014, E((s * .050, .466, .205), (.050, .036, .022), (0, s * .25, s * .35)), Ca((s * .012, .45, .205), (s * .044, .372, .222), .016, .020, (1, 1, .6))), 170, '#E8485C', (), (s * .05 - .08, .34, .15), (s * .05 + .08, .53, .26), .0085)
    c.ell('ao', (0, .462, .215), (.020, .022, .018), '#C7363F', None, 10, 6); return c
def aophao():
    c = bong_(Nguoi()); fn = lambda y, a: B0(y) + .002 + .036 * np.abs(np.sin((y - .212) / .0875 * pi)) ** .55; f = ao(c, 1150, '#F58A42', [(doc(.020), '#FFF0D2')], fn, .212, .562, k=.02, h=.0105); vong(c, '#FFD27A', .128, .572, .034, 280, .9); c.ell('ao', cham(f, A([[0, .505, 0]]), (0, 0, 1))[0] + A([0, -.012, .006]), (.010, .022, .008), '#FFD24A', None, 8, 5); return c
def aolen():
    c = bong_(Nguoi()); K_, X_ = '#FFF4D6', '#4E7D5E'; f = ao(c, 900, '#5F9270', [(dai(.226, .040), X_), (dai(.384, .088), K_), (giua(lambda P: P[:, 1] - .384 - .022 * (2 / pi) * np.arcsin(np.sin(np.arctan2(P[:, 0], P[:, 2]) * 9)), .008), '#E4505A')]); vong(c, X_, .118, .565, .034, 280, .95)
    return c
def aoyem():
    c = bong_(Nguoi()); J, T_ = '#5B8BC9', '#3F6CA8'; f = tron_(bung, .205, .575); vat = lambda P: np.maximum(np.maximum(.355 - P[:, 1], P[:, 1] - .475), np.maximum(np.abs(P[:, 0]) - .100 + .12 * (P[:, 1] - .36), -P[:, 2]))
    c.khoi('ao', f, 620, '#F8F8F2', [(dai(.515, .030), '#E8485C')], (-.46, .17, -.46), (.46, .68, .46), .0115); day = lambda s: lambda P: np.maximum(np.maximum(np.abs(P[:, 0] - s * (.083 - .10 * (P[:, 1] - .45))) - .017, .33 - P[:, 1]), P[:, 1] - .60)
    vo = lambda P: np.minimum(P[:, 1] - .370, np.minimum(np.minimum(day(1)(P), day(-1)(P)), vat(P))); g = lambda P: np.maximum(f(P) - .010, vo(P)) * .9
    c.khoi('ao', g, 1000, J, [(dai(.215, .026), T_), (dai(.366, .010), T_), (o(0, .420, .086, .060), T_), (o(0, .445, .092, .010), '#F2C14E')], (-.46, .17, -.46), (.46, .68, .46), .0095)
    for s in S2: nut(c, g, s * .078, .458, '#FFD24A', .016)
    return c
AI = {k: v for k, v in globals().items() if k in ('nv', 'chi', 'toc0', 'toc1', 'toc2', 'toc3', 'toc4', 'aobien', 'aobo', 'aogam', 'vayxoe', 'aoba', 'aosoc', 'aodai', 'damhoa', 'aomua', 'aothuy', 'aophao', 'aolen', 'aoyem')}
