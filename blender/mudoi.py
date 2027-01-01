# Mũ và bờm cho người chơi, dân đảo đội cùng. Dựng quanh đầu đứng thẳng, ôm ra ngoài lớp tóc; game tự ngả và co theo cỡ đầu.
from nv import *
TOC = E((0, .80, -.01), (.386, .340, .345)) # đầu kể cả tóc
L0, H0 = (-.72, .72, -.66), (.72, 1.56, .66)
def moi(): c = Nguoi(); c.khoi('_dau', TOC, 500, XAM, (), (-.45, .4, -.42), (.45, 1.2, .42), .022); return c
def mep(P, truoc_=.955, sau_=.865): return truoc_ + (sau_ - truoc_) * np.clip((.34 - P[:, 2]) / .68, 0, 1) # vành mũ thấp dần ra sau gáy
def vom(rx=.408, ry=.362, rz=.368, ho=0., k=.018, them=(), a=.955, b=.865, kk=.03): # chỏm mũ
    d = E((0, .80, -.01), (rx, ry, rz)); d = U(kk, d, *them) if them else d; return lambda P: -mn(-d(P), -(mep(P, a, b) + ho - P[:, 1]) * .96, k)
def mu(c, f, n, mau, vung=(), lo=L0, hi=H0, h=.0135): c.khoi('mu', f, n, mau, vung, lo, hi, h); return f
def el(P, z=.90): return np.hypot(P[:, 0], (P[:, 2] + .01) / z)
def dai_mu(w=.034, day=.020, r=.404, ho=.010, a=.955, b=.865): return lambda P: np.hypot((np.hypot(P[:, 0], (P[:, 2] + .01) / .90) - r) / day, (P[:, 1] - mep(P, a, b) - ho) / w) * min(day, w) - min(day, w) # dải quấn quanh vành
def vanh(r0, r1, y, cong, day=.013, z=.90): # vành rộng, cong(P, t): nâng hạ theo hướng
    def f(P):
        q = el(P, z); t = np.clip((q - r0) / (r1 - r0), 0, 1); return np.maximum(np.hypot((P[:, 1] - y(P) - cong(P, t)) * .86, np.maximum(q - r1, 0)) - day, (r0 - .06 - q) * .9) 
    return f
def bang(c, mau, n=330, r=.406): # bờm
    f = lambda P: np.maximum(np.abs(np.hypot(P[:, 0] / r, (P[:, 1] - .80) / .352) - 1) * .37 - .013, np.maximum(np.abs(P[:, 2] + .005) - .027, .80 - P[:, 1])) - .004; return mu(c, f, n, mau, (), (-.5, .74, -.08), (.5, 1.22, .08), .0095)
def muluoi():
    c = moi(); ghe = lambda P: .007 * (1 - np.abs(np.sin(np.arctan2(P[:, 0], P[:, 2] + .01) * 3))) ** 8; v = vom(); f = mu(c, lambda P: v(P) + ghe(P), 900, '#5B8BC9', [(va(lambda P: P[:, 2] - .05, lambda P: .80 - np.abs(np.arctan2(P[:, 0], P[:, 2] + .01))), '#FFF4D6')])
    mu(c, lambda P: np.maximum(np.hypot(P[:, 1] - .985 + .62 * P[:, 0] ** 2 + .10 * np.maximum(P[:, 2] - .34, 0), np.maximum(np.hypot(P[:, 0] / .262, (P[:, 2] - .30) / .235) - 1, 0) * .24) - .015, .24 - P[:, 2]), 520, '#FFD24A', (), (-.34, .82, .2), (.34, 1.02, .64), .0105)
    c.ell('mu', (0, 1.166, -.01), (.032, .020, .032), '#FFD24A', None, 12, 7); c.hoa('mu', cham(f, A([[0, 1.045, 0]]), (0, .15, 1))[0], .062, '#5B8BC9', '#FFD24A', (-.55, 0, 0)); return c
def mulen():
    c = moi(); v = vom(.410, .395, .372); g = lambda P: .008 * (1 - np.abs(np.cos(np.arctan2(P[:, 0], P[:, 2] + .01) * 11))) ** 2 * np.clip((1.19 - P[:, 1]) / .1, 0, 1); mu(c, lambda P: v(P) + g(P), 1300, '#6A8CC2', [((*dai(1.045, .030),), '#FFF4D6'), ((*dai(1.095, .016),), '#E8485C')])
    d = dai_mu(.052, .030, .402, .022); mu(c, lambda P: d(P) + .006 * np.abs(np.sin(np.arctan2(P[:, 0], P[:, 2] + .01) * 20)) ** .7, 1000, '#FFF4D6'); R = []
    for i in range(26): y = 1 - 2 * (i + .5) / 26; a = i * 2.39996; r = math.sqrt(1 - y * y); R.append(E((.066 * r * math.cos(a), 1.235 + .060 * y, -.01 + .066 * r * math.sin(a)), (.030, .030, .030)))
    mu(c, U(.018, E((0, 1.235, -.01), (.072, .068, .072)), *R), 420, '#FFFFFF', (), (-.14, 1.12, -.15), (.14, 1.35, .13), .0098); return c
def mutaibeo():
    c = moi(); g = lambda P: -mn(-(el(P) - (.408 - .085 * np.clip((P[:, 1] - .95) / .2, 0, 1) ** 1.6)) * .95, -(P[:, 1] - 1.150 - .012 * np.cos(el(P) * 8)), .045); v = vanh(.40, .548, lambda P: mep(P, .972), lambda P, t: -.058 * t ** 1.2 + .010 * np.cos(np.arctan2(P[:, 0], P[:, 2]) * 3) * t, .014); f = U(.022, lambda P: np.maximum(g(P), mep(P) - .01 - P[:, 1]), v)
    mu(c, f, 1500, '#7FA068', [((lambda P: .47 - el(P), lambda P: el(P) - .33, lambda P: P[:, 1] - mep(P) - .022, lambda P: mep(P) + .064 - P[:, 1]), '#7C4E35'), ((*giua(lambda P: el(P) - .525, .007), lambda P: P[:, 1] - mep(P) + .11), '#5F8050')]); c.hoa('mu', (.285, 1.005, .262), .050, '#FFF4D6', '#FFD24A', (-.1, .85, 0)); return c
def mat_mu(c, f, x, y, r, mau_='#2A2938', d=(.15, .1, 1)):
    for s in S2: D = (s * d[0], d[1], d[2]); c.mieng('mu', f, (s * x, y, .4), r * 1.5, r * 1.56, '#FFFFFF', .003, d=D, nu=20); c.mieng('mu', f, (s * (x - .006), y - .004, .4), r * .86, r * 1.05, mau_, .006, d=D, nu=16); c.mieng('mu', f, (s * (x - .006) + r * .14, y + r * .24, .4), r * .30, r * .34, '#FFFFFF', .009, d=D, nu=9, vong=1)
def muech():
    c = moi(); f = vom(.410, .358, .372, them=[E((s * .205, 1.095, .135), (.112, .112, .108)) for s in S2], kk=.05); mu(c, f, 1250, '#8FD460', [(lambda P: mep(P) + .034 - P[:, 1], '#64B04B')]); mat_mu(c, f, .208, 1.112, .100)
    c.net('mu', f, [(x * .120, 1.022 + .022 * x * x, .5) for x in np.linspace(-1, 1, 7)], .0085, '#3F7A34', .004, n=14)
    for s in S2: c.mieng('mu', f, (s * .215, 1.005, .4), .085, .050, '#FF9FB6', .004, d=(s * .5, 0, 1), nu=14)
    return c
def mucaoboi():
    c = moi(); D, S = '#A86E45', '#6E4630'; than_ = E((0, .945, -.01), (.345, .295, .325)); ng = khoet(than_, .05, Ca((0, 1.285, -.22), (0, 1.262, .16), .070, .050), *[E((s * .215, 1.17, .27), (.075, .105, .085)) for s in S2])
    v = vanh(.38, .640, lambda P: mep(P, .955, .900), lambda P, t: .190 * t ** 1.6 * np.clip(np.abs(P[:, 0]) / .62, 0, 1) ** 1.5 + .012 * t, .016, .84); f = U(.028, lambda P: np.maximum(ng(P), .92 - P[:, 1]), v)
    mu(c, f, 2200, D, [((lambda P: P[:, 1] - mep(P, .955, .900) - .026, lambda P: mep(P, .955, .900) + .080 - P[:, 1], lambda P: .425 - el(P)), S)]); p = (0, 1.008, .333)
    for i in range(5): a = i / 5 * 2 * pi; c.ell('mu', (p[0] + .024 * math.sin(a), p[1] + .024 * math.cos(a), p[2]), (.014, .030, .010), '#FFD24A', (-.1, 0, -a), 8, 5)
    c.ell('mu', (0, p[1], p[2] + .006), (.018, .018, .012), '#FFF3B0', None, 8, 5); return c
def mudaubep():
    c = moi(); b = lambda P: np.maximum(np.abs(el(P) - .385 - .02 * np.clip((P[:, 1] - .95) / .12, 0, 1)) - .020, np.maximum(mep(P, .95, .89) - P[:, 1], P[:, 1] - 1.085)) - .006; mu(c, lambda P: b(P) + .005 * np.abs(np.sin(np.arctan2(P[:, 0], P[:, 2]) * 11)) ** 6, 800, '#F4F1E8'); R = [E((0, 1.185, -.01), (.36, .17, .335))]
    for i in range(9): a = i / 9 * 2 * pi; R.append(E((.285 * math.sin(a), 1.160 + .016 * (i % 2), -.01 + .262 * math.cos(a)), (.150, .135, .145)))
    for i in range(5): a = (i + .5) / 5 * 2 * pi; R.append(E((.125 * math.sin(a), 1.280, -.01 + .115 * math.cos(a)), (.125, .088, .125)))
    mu(c, U(.022, *R), 1300, '#FFFFFF', (), (-.55, .95, -.52), (.55, 1.45, .5)); return c
def muhaitac():
    c = moi(); K_, G = '#2F3145', '#FFD24A'; canh = lambda P: 1.255 - .62 * P[:, 0] ** 2 + .035 * np.cos(P[:, 0] * 9); q = lambda P: np.hypot(P[:, 0] / 1.50, P[:, 2] + .01); vat = lambda P: np.maximum(np.abs(q(P) - .372 - .20 * np.clip(P[:, 1] - .95, 0, 1) - .03 * np.clip(np.abs(P[:, 0]) - .3, 0, 1)) - .014, np.maximum((P[:, 1] - canh(P)) * .8, mep(P, .955, .93) - P[:, 1])) - .005
    mu(c, vom(.404, .400, .362, a=.96, b=.93), 420, K_); f = mu(c, vat, 1700, K_, [(lambda P: P[:, 1] - canh(P) + .028, G)], lo=(-.8, .84, -.6), hi=(.8, 1.36, .6)); d = (0, .18, 1)
    c.mieng('mu', f, (0, 1.120, .5), .150, .128, '#FFF8EC', .004, d=d, nu=22); c.mieng('mu', f, (0, 1.066, .5), .086, .062, '#FFF8EC', .005, d=d, nu=16)
    for s in S2: c.mieng('mu', f, (s * .032, 1.116, .5), .040, .046, K_, .008, d=d, nu=12); c.net('mu', f, [(-s * .155, 1.000, .5), (0, 1.038, .5), (s * .155, 1.076 - .05, .5)], .012, '#FFF8EC', .004, d=d, n=10)
    c.mieng('mu', f, (0, 1.090, .5), .016, .018, K_, .008, d=d, nu=8, vong=1); return c
def murong():
    c = moi(); X_, L_ = '#3FA65A', '#57C274'; f = vom(.410, .362, .374, kk=.045, them=[E((0, .992, .350), (.155, .066, .125)), *[E((s * .075, 1.030, .420), (.046, .036, .046)) for s in S2], *[E((s * .195, 1.110, .170), (.090, .088, .085)) for s in S2], *[Ca((s * .33, 1.02, .02), (s * .475, 1.075, -.06), .060, .018, (1, 1, .5)) for s in S2]])
    mu(c, f, 1650, X_, [(lambda P: mep(P) + .030 - P[:, 1] - np.clip(P[:, 2] - .3, 0, 1) * .15, '#FFE9A3'), (E((0, 0, 0), (.001, .001, .001)), X_)]); mat_mu(c, f, .198, 1.128, .078, d=(.2, .15, 1))
    for s in S2:
        c.mieng('mu', f, (s * .070, 1.030, .6), .030, .022, '#1F6B3A', .003, d=(s * .1, .2, 1), nu=10, vong=1); c.ong('mu', [(s * .215, 1.13, -.02), (s * .275, 1.235, -.05), (s * .255, 1.335, -.105), (s * .300, 1.395, -.15)], [.036, .030, .020, .007], [(.25, '#D9C59A'), (1, '#FBF0D4')], 9, 12); c.ong('mu', [(s * .10, .985, .455), (s * .215, .965, .475), (s * .290, 1.015, .435)], [.010, .008, .003], [(1, '#FFD24A')], 6, 9)
    for i in range(6): a = .55 - i * .42; p = A([0, .80 + .362 * math.cos(a), -.01 + .374 * math.sin(a)]); q = A([0, math.cos(a), math.sin(a) - .35]); c.khoi('mu', Ca(p - q * .01, p + q * (.100 - .006 * i), .046, .008, (.55, 1, 1)), 90, '#FFD24A', (), tuple(p - .15), tuple(p + .15), .0100)
    c.net('mu', f, [(x * .135, .972 + .014 * x * x, .6) for x in np.linspace(-1, 1, 7)], .008, '#C7363F', .004, n=12); return c
def mugai():
    c = moi(); r = A([.404, .356, .366]); o_ = A([0, .80, -.01]); R = []
    for b, n, o in ((1.45, 1, 0), (1.10, 7, .3), (.74, 12, 0), (.42, 15, .5)):
        for a in np.arange(n) / n * 2 * pi + o * 2 * pi / n: u = A([math.sin(a) * math.cos(b), math.sin(b), math.cos(a) * math.cos(b)]); p = o_ + u * r; q = nrm(u + A([0, .30, -.40])); R.append(Ca(p - q * .05, p + q * .095, .070, .010))
    d = U(.014, E(tuple(o_), tuple(r)), *R); mu(c, lambda P: -mn(-d(P), -(mep(P, .965, .865) - P[:, 1]), .02), 1800, lambda P: khoi.mix('#6B4C3D', '#C39B78', sm(np.linalg.norm((P - o_) / r, axis=1), .98, 1.30))); mu(c, dai_mu(.026, .022, .404, .012), 420, '#F6E2C5'); return c
def murom():
    c = moi(); R_, D_ = '#F2D793', '#E0BC6C'; cv = lambda P, t: -.030 * t + .020 * np.cos(np.arctan2(P[:, 0], P[:, 2]) * 5 + .6) * t ** 2 + .05 * t * np.clip(P[:, 2], 0, .5); v = vanh(.38, .680, lambda P: mep(P, .965, .905), cv, .015); ch = E((0, .90, -.01), (.378, .285, .345)); f = U(.03, lambda P: np.maximum(ch(P), .92 - P[:, 1]), v)
    mu(c, f, 2300, R_, [((*giua(lambda P: el(P) - .58, .008), lambda P: 1.02 - P[:, 1]), D_), ((*giua(lambda P: el(P) - .49, .008), lambda P: 1.02 - P[:, 1]), D_), ((lambda P: el(P) - .665,), D_), ((lambda P: P[:, 1] - mep(P, .955, .905) - .024, lambda P: mep(P, .955, .905) + .086 - P[:, 1], lambda P: .44 - el(P)), '#E4505A')]); e = A([.300, .995, .225])
    for s in S2: c.ell('mu', e + A([s * .045 * .7, .012, -s * .045 * .8]), (.058, .036, .024), '#E4505A', (0, .85, s * .35), 12, 7); c.ell('mu', e + A([s * .022, -.052, -s * .02 + .012]), (.022, .046, .012), '#C93446', (0, .85, s * .35), 9, 6)
    c.ell('mu', e + A([.012, .004, .012]), (.022, .022, .020), '#C93446', None, 9, 6); return c
def tai_(c, f, n, mau, vung=()): mu(c, f, n, mau, vung, (-.62, .95, -.22), (.62, 1.72, .22), .0105)
def taimeo():
    c = moi(); D = '#F0A052'; bang(c, '#CB7231'); f = U(.01, *hai(lambda s: nhon(s, .225, 1.075, .292, 1.265, .100, .020))); f = khoet(f, .022, *hai(lambda s: Ca((s * .232, 1.095, .062), (s * .287, 1.220, .040), .046, .010))); tai_(c, f, 620, D, [(hoac(*hai(lambda s: long_tai(s, .231, 1.085, .289, 1.235, .064, .012, .0))), '#FFABB9')]); return c
def taicao():
    c = moi(); D, T, K = '#F08A45', '#FFF5E6', '#4A3038'; bang(c, '#D06A2C'); f = U(.01, *hai(lambda s: nhon(s, .225, 1.080, .318, 1.330, .108, .018))); f = khoet(f, .024, *hai(lambda s: Ca((s * .236, 1.105, .068), (s * .309, 1.285, .042), .050, .010))); tai_(c, f, 680, D, [(hoac(*hai(lambda s: long_tai(s, .234, 1.095, .312, 1.290, .070, .010, .0))), T), (lambda P: P[:, 1] - 1.235, K)]); return c
def tai_tron(D, T, x, y, r, n):
    c = moi(); cong, kh, vg = taitron(x, y, r, -.005); bang(c, D); tai_(c, khoet(U(.01, *cong), .020, *kh), n, D, [(vg, T)]); return c
def taigau(): return tai_tron('#8C5D40', '#E3BE93', .255, 1.155, .118, 640)
def taichuot(): return tai_tron('#C9B79F', '#FFC9CE', .290, 1.185, .170, 800)
def taitho():
    c = moi(); bang(c, '#FFFFFF'); f = U(.01, *hai(lambda s: U(.05, Ca((s * .140, 1.13, -.01), (s * .195, 1.36, -.03), .062, .078, (1, 1, .55)), Ca((s * .195, 1.36, -.03), (s * .250, 1.58, -.06), .078, .030, (1, 1, .55))))); f = khoet(f, .02, *hai(lambda s: Ca((s * .160, 1.20, .045), (s * .228, 1.50, .012), .034, .020))); tai_(c, f, 900, '#FFFFFF', [(hoac(*hai(lambda s: long_tai(s, .158, 1.18, .232, 1.52, .046, .018, -.02))), '#FF9FB6')]); return c
def sungnghe():
    c = moi(); bang(c, '#6A7489')
    for s in S2: c.ong('mu', [(s * .215, 1.085, .0), (s * .335, 1.120, .01), (s * .415, 1.210, .025), (s * .405, 1.320, .05)], [.066, .060, .044, .010], [(.26, '#D9C59A'), (1, '#FBF0D4')], 12, 16)
    return c
def notoc():
    c = moi(); bang(c, '#E8485C'); D, S = '#E8485C', '#C93446'; f = U(.02, *hai(lambda s: khoet(U(.05, E((s * .175, 1.255, .02), (.125, .085, .062), (0, 0, s * .28)), E((s * .085, 1.215, .02), (.070, .045, .046))), .02, E((s * .190, 1.250, .085), (.070, .040, .038), (0, 0, s * .28))))); tai_(c, f, 900, D, [(hoac(*hai(lambda s: vmin(am(E((s * .190, 1.250, .07), (.072, .044, .06), (0, 0, s * .28))), lambda P: P[:, 2] - .03))), S)])
    for s in S2: tai_(c, U(.02, Ca((s * .03, 1.19, .03), (s * .105, 1.105, .055), .024, .044, (1, 1, .45))), 120, D)
    c.ell('mu', (0, 1.215, .035), (.046, .050, .050), S, None, 12, 8); return c
AI = {k: v for k, v in globals().items() if k in ('muluoi', 'mulen', 'mutaibeo', 'muech', 'mucaoboi', 'mudaubep', 'muhaitac', 'murong', 'mugai', 'murom', 'taimeo', 'taicao', 'taigau', 'taichuot', 'taitho', 'sungnghe', 'notoc')}
