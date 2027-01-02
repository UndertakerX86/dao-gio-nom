# Nón, kính, khăn, cánh, túi người chơi đeo: đầu là khối tròn .705 x .612 x .62 tâm cao .80, thân áo bán kính Rt(y)
from mon import *
from do_che import da_
Rt = lambda y: .235 - .2917 * (y - .22)
@mon
def nonla(): # nón lá: chóp lợp lá, vành trúc, quai lụa
    c = Mon(); P = [(0, 1.335), (.045, 1.305), (.20, 1.205), (.38, 1.085), (.545, .985), (.555, .972), (.535, .975), (.36, 1.065), (.18, 1.17), (0, 1.27)]; c.tien(A(P[::-1]), lambda V: np.clip(hx('#F3DCA4') * (1 + .035 * np.sin(np.arctan2(V[:, 2], V[:, 0]) * 20))[:, None] * np.where(V[:, 1] > 1.29, .80, 1)[:, None], 0, 1), seg=40, g=8); [vanh(c, 0, y, 0, r, .0065, '#CFA65E', 'y', 36, 4) for y, r in ((1.246, .139), (1.160, .271), (1.072, .404))]; vanh(c, 0, .978, 0, .550, .013, '#C8975A', 'y', 40, 5); c.e(0, 1.338, 0, .026, .022, .026, '#C8975A', None, 0, 8, 5)
    [c.o([(s * .395, .99, .02), (s * .372, .80, .05), (s * .22, .535, .17)], .010, '#F58CA4', 5, 9, g=8) for s in S2]; return c
@mon
def vuongmien(): # vương miện vàng đính ngọc
    c = Mon(); n = 8; m = n * 6; a = np.arange(m) / m * 2 * pi; t = (np.arange(m) % 6) / 6; h = .045 + .15 * np.abs(1 - 2 * t) ** 1.3; L = [(0, 0, .0), (.022, 0, .0), (.030, .02, 0), (.020, .05, 0), (.026, 0, 1), (.010, .008, 1), (.0, .05, 0), (-.004, 0, 0), (0, 0, 0)]; V = np.concatenate([np.stack([(.318 + r) * np.cos(a), 1.035 + y + k * (h + .05), (.288 + r) * np.sin(a)], 1) for r, y, k in L]); F = quads(len(L), m, True); ng = V - np.tile(A([0, 1.1, 0]), (len(V), 1)); F = F if (chuan(V, F)[m:m * 2] * ng[m:m * 2]).sum() > 0 else F[:, ::-1]; c.dat(9, V, F, '#F2BC3A')
    for i in range(n): q = i / n * 2 * pi; c.e(.340 * math.cos(q), 1.285, .310 * math.sin(q), .030, .030, .030, '#FFF6D0', None, 3, 9, 6); p = q + pi / n; c.e(.350 * math.cos(p), 1.072, .320 * math.sin(p), .026, .030, .014, ('#E5525B', '#4BA3E3', '#58BE8A', '#9A7BE0')[i % 4], (0, pi / 2 - p, 0), 3, 9, 6)
    return c
@mon
def tainghe(): # tai nghe chụp
    c = Mon(); c.o([(.415 * math.sin(a), .80 + .365 * math.cos(a), 0) for a in np.linspace(-1.5, 1.5, 15)], .030, '#FFF7E8', 8, 25, g=3); c.o([(.392 * math.sin(a), .80 + .340 * math.cos(a), 0) for a in np.linspace(-.9, .9, 9)], .026, '#F0604D', 7, 15, g=8)
    for s in S2: R = (0, 0, s * pi / 2); c.t(.118, .105, .075, s * .425, .80, .01, '#F0604D', .026, R, 3, 20, 2); vanh(c, s * .378, .80, .01, .085, .034, '#3A3F52', 'x', 18, 8, 8); c.t(.055, .050, .02, s * -0 + s * .468, .80, .01, '#FFF3B0', .006, R, 3, 14); c.o([(s * .44, .86, .01), (s * .435, .95, .0)], .020, '#FFF7E8', 7, g=3)
    return c
@mon
def vonghoa(): # vòng hoa
    c = Mon(); H = ('#FF9FB8', VANG, '#FFFDF4', '#A58BEA', '#F2708C'); n = 11; c.o([(.365 * math.cos(a), .985, .33 * math.sin(a)) for a in np.arange(22) / 22 * 2 * pi], .026, LAD, 6, kin=True)
    for i in range(n): a = i / n * 2 * pi; d = A([math.cos(a), .55, math.sin(a)]); p = A([.375 * math.cos(a), 1.0, .34 * math.sin(a)]); c.bong(p + nrm(d) * .012, d, .088 if i % 2 else .102, H[i % 5], '#FFF0B8' if H[i % 5] == VANG else VANG, 5, 1, .30); b = a + pi / n; q = A([.372 * math.cos(b), .985, .335 * math.sin(b)]); [c.la(q, (math.cos(b) * .8 - s * math.sin(b), .25 + .3 * s, math.sin(b) * .8 + s * math.cos(b)), .115, .06, (LAS, LA)[i % 2], .15, 3) for s in S2]
    return c
@mon
def lasen(): # lá sen úp trên đầu
    c = Mon(); m = 30; a = np.arange(m) / m * 2 * pi; w = np.sin(a * 5) + .5 * np.sin(a * 3 + 1); cat = 1 - .55 * np.exp(-((a - pi * 1.5) / .10) ** 2)
    L = [(.0, 1.165, 0), (.05, 1.160, 0), (.20, 1.168, .1), (.36, 1.135, .5), (.49, 1.075, 1.), (.53, 1.035, 1.3)]
    V = np.concatenate([np.stack([(r if r < .3 else r * cat) * np.cos(a) + (0 if r else 0), y + .020 * k * w, (r if r < .3 else r * cat) * np.sin(a) * .95], 1) for r, y, k in L]); F = quads(len(L), m, True); F = F if chuan(V, F)[:, 1].sum() > 0 else F[:, ::-1]; f = np.hypot(V[:, 0], V[:, 2]); K = mix('#A5DC74', '#58AE5C', np.clip(f / .34, 0, 1)) * (1 + .05 * np.cos(np.arctan2(V[:, 2], V[:, 0]) * 10))[:, None]; c.add('g0', V, F, np.clip(K, 0, 1), chuan(V, F)); c.add('g0', V - A([0, .012, 0]), F[:, ::-1], np.clip(K * .88, 0, 1), -chuan(V, F))
    for i in range(10): q = (i + .5) / 10 * 2 * pi; c.o([(.04 * math.cos(q), 1.166, .04 * math.sin(q)), (.20 * math.cos(q), 1.174, .19 * math.sin(q)), (.40 * math.cos(q), 1.118 + .012 * math.sin(q * 5), .38 * math.sin(q))], [.008, .007, .003], '#B9E58C', 4, 5)
    c.o([(0, 1.16, 0), (.01, 1.25, 0), (.05, 1.32, .01)], [.022, .018, .016], '#7CC667', 7); [c.e(x, y, z, .020, .012, .020, '#E3F8FF', None, 3, 8, 4) for x, y, z in ((.16, 1.178, .12), (-.20, 1.172, .10), (.05, 1.182, -.15))]; return c
def zd(x, y): return .31 * math.sqrt(max(.02, 1 - (x / .3525) ** 2 - ((y - .80) / .306) ** 2))
def kinh_(c, mau, kieng=None, r=.098, vuong=False, g=3, day=.012): # gọng kính ôm theo mặt
    for s in S2:
        z = zd(.151, .79) + .036; P = [(s * (.151 + r * 1.02 * math.cos(a)) if not vuong else s * (.151 + r * 1.04 * np.sign(math.cos(a)) * abs(math.cos(a)) ** .6), .785 + (r * .95 if not vuong else r * .80) * (math.sin(a) if not vuong else np.sign(math.sin(a)) * abs(math.sin(a)) ** .6), z - .32 * max(0, r * math.cos(a)) * .9) for a in np.arange(22) / 22 * 2 * pi]; c.o(P, day, mau, 6, kin=True, g=g)
        if kieng: Q = A(P); V = np.concatenate([[Q.mean(0) + A([0, 0, .016])], Q]); m = len(Q); F = A([[0, 1 + i, 1 + (i + 1) % m] for i in range(m)]); F = F if chuan(V, F)[:, 2].sum() > 0 else F[:, ::-1]; c.dat(3, V, F, (lambda V: mix(kieng, '#FFFFFF', np.where((V[:, 0] * .6 + V[:, 1]) > .785 + s * .09 + .035, .22, 0))))
        x1 = s * (.151 + r); c.o([(x1, .80, z - .03), (s * .335, .81, .10), (s * .362, .80, -.04)], [.011, .010, .008], mau, 5, 7, g=g)
    c.o([(-.056, .80, zd(.05, .8) + .036), (0, .815, zd(0, .8) + .040), (.056, .80, zd(.05, .8) + .036)], .011, mau, 5, 5, g=g)
@mon
def kinhtron(): c = Mon(); kinh_(c, '#B98340', g=9, day=.0105); return c
@mon
def kinhram(): c = Mon(); kinh_(c, '#2E2C38', '#3B3946', .100, True, day=.014); return c
@mon
def kinhlan(): # kính bơi có dây quàng
    c = Mon(); kinh_(c, '#3F86D0', '#A6E3F0', .102, True, day=.020); c.o([(.372 * math.sin(a), .80 + .01 * math.cos(a), .332 * math.cos(a)) for a in np.linspace(.95, 2 * pi - .95, 15)], .022, '#3F86D0', 6, 29, g=8); c.h(.07, .05, .03, 0, .80, -.34, '#FFD053', .010, (0, 0, 0), g=3); return c
def khan_(c, q, q2, ke=None): # khăn quàng cổ: vòng phồng, nút thắt, hai đuôi
    m = 26; a = np.arange(m) / m * 2 * pi; c.o(np.stack([.180 * np.sin(a), .545 - .018 * np.cos(a), .020 + .176 * np.cos(a)], 1), .058, q2, 9, kin=True, g=8) ; c.o(np.stack([.190 * np.sin(a), .505 - .020 * np.cos(a), .022 + .186 * np.cos(a)], 1), .044, q, 8, kin=True, g=8); c.e(.10, .500, .222, .062, .056, .046, q, (0, .3, .2), 8, 11, 7)
    for (x, y, z, rz, L) in ((.125, .375, .232, .20, .25), (.045, .400, .245, -.12, .19)):
        W = lambda V: V + np.c_[0 * V[:, 0], 0 * V[:, 0], .012 * np.sin(V[:, 1] * 22)]; c.h(.105, L, .036, x, y, z, q2 if rz < 0 else q, .016, (-.12, .1, rz), g=8, n=1, warp=W, chia=.09)
        M = rot((-.12, .1, rz)); [c.o([A([x, y, z]) + M @ A([u, -L / 2, 0]), A([x, y, z]) + M @ A([u * 1.1, -L / 2 - .035, .004])], .010, ke or mix(q, '#FFFFFF', .35), 4) for u in (-.036, -.012, .012, .036)]
        if ke: [c.h(.108, .014, .041, *(A([x, y, z]) + M @ A([0, u * L, 0])), ke, .004, (-.12, .1, rz), g=8, chia=9) for u in (-.36, -.22)]
@mon
def khando(): c = Mon(); khan_(c, '#D93A45', '#F0595C', '#FFE9CF'); return c
@mon
def khanxanh(): c = Mon(); khan_(c, '#4B8FC9', '#74B3E3', '#FFF6E4'); return c
@mon
def khanran(): # khăn rằn kẻ ô đen trắng
    c = Mon(); khan_(c, '#F4F1E8', '#FFFDF6', '#2F2D39'); m = 30; a = np.arange(m) / m * 2 * pi
    for i in range(0, m, 2): t = a[i]; c.o([(.180 * math.sin(t) + math.sin(t) * .060 * math.cos(u), .545 - .018 * math.cos(t) + .060 * math.sin(u), .020 + .176 * math.cos(t) + math.cos(t) * .060 * math.cos(u)) for u in np.linspace(-.9, 1.5, 6)], .006, '#2F2D39', 4, 6, g=8)
    [c.o(np.stack([(.180 + .060 * math.cos(u)) * np.sin(a), .545 - .018 * np.cos(a) + .060 * math.sin(u), .020 + (.176 + .060 * math.cos(u)) * np.cos(a)], 1), .006, '#2F2D39', 4, kin=True, g=8) for u in (.0, .7)]; return c
@mon
def nolua(): # nơ lụa ở cổ
    c = Mon(); q, d = '#F2647F', '#D64665'
    for s in S2:
        c.goi(.135, .125, .062, s * .083, .517, .222, q, (0, s * .28, s * .16)); c.o([(s * .03, .517, .256), (s * .080, .527, .254)], [.008, .003], d, 4); c.ban(bo([[-.022, 0], [.022, 0], [.034, -.125], [.0, -.105], [-.034, -.125]], .006, 1, True), .016, s * .030, .500, .232, d, .006, (-.16, 0, s * .28), g=8)
    c.goi(.062, .066, .050, 0, .515, .242, q, (1.57, 0, 0)); return c
@mon
def baloech(): # ba lô hình ếch
    c = Mon(); q, d = '#7CC968', '#5DAE52'; f = U(.05, E((0, .335, -.265), (.185, .185, .115)), *hai(lambda s: E((s * .095, .500, -.255), (.062, .062, .055)))); c.khoi('g8', f, 900, q, [(am(E((0, .255, -.37), (.135, .095, .09))), '#C9EEA6')], (-.3, .1, -.45), (.3, .62, -.08), .018)
    for s in S2:
        c.e(s * .095, .512, -.303, .040, .042, .018, TRANG, None, 3, 11, 6); c.e(s * .095, .510, -.318, .020, .026, .010, DEN, None, 3, 9, 5); c.e(s * .125, .385, -.362, .022, .015, .010, '#FF9F9F', None, 0, 8, 4); c.o([(s * .125, .505, -.165), (s * .140, .530, .0), (s * .135, .43, .175), (s * .125, .27, .19), (s * .165, .22, .0), (s * .12, .22, -.17)], .022, d, 6, 15, g=8)
    c.o([(-.055, .395, -.376), (0, .378, -.384), (.055, .395, -.376)], .006, '#3E7A37', 4, 7); c.h(.20, .085, .05, 0, .235, -.372, d, .022, (0, 0, 0), g=8); c.e(0, .245, -.402, .016, .016, .010, VANG, None, 9, 8, 4); return c
@mon
def tuicoi(): # túi cói đeo chéo
    c = Mon(); c.o([(Rt(.40 - .15 * math.cos(a)) * 1.07 * math.sin(a + 1.571), .41 - .15 * math.cos(a), Rt(.40 - .15 * math.cos(a)) * 1.07 * math.cos(a + 1.571)) for a in np.arange(26) / 26 * 2 * pi], .016, '#B9783F', 6, kin=True, g=8); X = .300; c.h(.095, .205, .225, X, .255, .03, '#E8C682', .036, (0, 0, 0), g=8, n=2, chia=.3)
    for j in range(5): c.o([(X + (.052 - .006 * abs(j - 2)) * math.cos(a) * 1.0, .175 + j * .035, .03 + .116 * math.sin(a)) for a in np.arange(14) / 14 * 2 * pi], .0095, ('#D9B066', '#F0D69A')[j % 2], 4, kin=True, g=8)
    c.h(.108, .085, .235, X + .002, .325, .03, '#C99148', .026, (0, 0, 0), g=8, n=2); c.e(X + .058, .300, .03, .014, .022, .022, DO, None, 3, 9, 6); return c
@mon
def canhchuon(): # cánh chuồn chuồn
    c = Mon(); c.o([(0, .60, -.215), (0, .46, -.215), (0, .33, -.225)], [.030, .038, .016], '#5A9BD8', 8, g=3)
    for s in S2:
        for y, w, h, r in ((.545, .47, .150, .36), (.430, .37, .130, -.22)):
            n = 20; t = np.arange(n) / n * 2 * pi; P = np.stack([(w / 2) * (1 - np.cos(t)) * 1.0, h / 2 * np.sin(t) * (.55 + .45 * (1 - np.cos(t)) / 2) ** .7], 1) * A([s, 1]); R = (0, s * .30, s * r); c.ban(P, .012, 0, y, -.225, '#CDEFF7', .004, R, g=3); M = rot(R); [c.o([A([0, y, -.225]) + M @ A([s * w * .04, 0, z]), A([0, y, -.225]) + M @ A([s * w * u, v * h, z])], [.006, .002], '#8FC4DC', 3) for z in (.007, -.007) for u, v in ((.92, .0), (.72, .28), (.70, -.28))]; c.e(*(A([0, y, -.225]) + M @ A([s * w * .88, h * .18, 0])), .026, .012, .010, '#5A9BD8', R, 0, 7, 4)
    return c
@mon
def canhbuom(): # cánh bướm
    c = Mon(); c.o([(0, .61, -.215), (0, .46, -.215), (0, .31, -.225)], [.028, .036, .014], '#3A3560', 8, g=8)
    TR = A([[0, .02], [.12, .17], [.28, .255], [.405, .235], [.43, .14], [.37, .03], [.23, -.045], [0, -.03]]); DU = A([[0, .03], [.20, .035], [.31, -.03], [.315, -.13], [.235, -.20], [.19, -.245], [.15, -.195], [.07, -.12]])
    for s in S2:
        R = (0, s * .30, 0); M = rot(R)
        for P, y, q, q2, tam in ((TR, .50, '#5FA8F0', '#CFE8FF', (.22, .115)), (DU, .46, '#8F6BE0', '#E3D5FF', (.17, -.07))):
            P = bo(P, .05, 3, True); tam = A(tam); c.ban(P * A([s, 1]), .016, 0, y, -.225, '#2F2B4A', .005, R, g=8); o = A([0, y, -.225])
            for z, e in ((1, .003), (-1, .003)): I = (tam + (P - tam) * .84) * A([s, 1]); J = (tam + (P - tam) * .42) * A([s, 1]); [c.dan(K * A([z, 1]), *(o + M @ A([0, 0, z * .008])), w, (0, s * .30 + (0 if z > 0 else pi), 0), up=u) for K, w, u in ((I, q, .002), (J, q2, .004))]
            [c.e(*(o + M @ A([s * u, v, 0])), .014, .014, .014, '#FFF3B0', None, 0, 6, 4) for u, v in (((.385, .205), (.405, .145), (.365, .065)) if y == .50 else ((.290, -.05), (.290, -.12)))]
    return c
@mon
def aochoang(): # áo choàng sao
    c = Mon(); n, m = 9, 25; t = np.linspace(0, 1, n); a = np.linspace(-1.62, 1.62, m) + pi; r = .215 + .155 * t ** .8; y = .545 - t * .42; k = 1 + .075 * np.sin(a * 9)[None] * t[:, None] ** 1.3; V = np.stack([r[:, None] * np.sin(a) * k, y[:, None] + .0 * a - .012 * np.cos(a * 9) * t[:, None], r[:, None] * np.cos(a) * k], -1).reshape(-1, 3); F = quads(n, m, False); N_ = chuan(V, F); F = F if (N_ * V * A([1, 0, 1])).sum() > 0 else F[:, ::-1]; C_ = mix('#3E52A6', '#27336F', np.repeat(t, m)); C_[-m:] = hx('#F2C14E'); c.add('g8', V, F, C_, chuan(V, F)); c.add('g8', V - chuan(V, F) * .012, F[:, ::-1], np.repeat(hx('#C4505E')[None], len(V), 0), -chuan(V, F))
    c.o([(.205 * math.sin(q), .548, .012 + .200 * math.cos(q)) for q in np.arange(24) / 24 * 2 * pi], .034, '#3E52A6', 7, kin=True, g=8); c.t(.030, .030, .018, 0, .530, .242, VANG, .005, (pi / 2, 0, 0), 9, 12); c.e(0, .530, .254, .015, .015, .008, DO, None, 3, 8, 4)
    for i in range(8): b = pi + (i - 3.5) * .33; h = .20 + (i * 5 % 4) * .078; rr = np.interp(.545 - h, .42 * t, r) * (1 + .075 * math.sin(b * 9) * ((.545 - h) / .42) ** 1.3) + .004; c.dan(sao(5, .032, .014, .003), rr * math.sin(b), h, rr * math.cos(b), '#FFE08A', (0, b, .2), up=.004)
    return c
KHONGSAN.update('nonla vuongmien tainghe vonghoa lasen kinhtron kinhram kinhlan khando khanxanh khanran nolua baloech tuicoi canhchuon canhbuom aochoang'.split())
