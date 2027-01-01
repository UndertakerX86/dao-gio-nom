# Dân đảo và khách. Mỗi người: dau (đầu), mu (mũ, hoa, chỏm tóc: bỏ ra khi được tặng mũ), mat (mắt, chớp được), ao (đồ sẵn có, cởi ra khi được tặng áo), than (tay, đuôi), ct và cp (hai chân)
from lien import *
import khoi
X, Y, Z = (lambda P: P[:, 0]), (lambda P: P[:, 1]), (lambda P: P[:, 2])
def am(f, k=0.): return lambda P: k - f(P) # trong khối f (nới thêm k)
va = lambda *g: g # nằm trong tất cả
def vmin(*g): return lambda P: np.minimum.reduce([q(P) for q in g])
def hoac(*g): return lambda P: np.maximum.reduce([q(P) for q in g])
def hai(f): return [f(1), f(-1)]
MA, MUC = '#FF9485', '#2A2938'
class Nguoi:
    def __init__(s): s.p = {}
    def add(s, k, V, F, C, N): s.p.setdefault(k, []).append((A(V, float), A(F, int), A(C, float), A(N, float)))
    def khoi(s, k, f, n, nen, vung=(), lo=(-.62, .3, -.5), hi=(.62, 1.5, .5), h=.0135): V, F = mesh(f, lo, hi, n, h); s.add(k, *son(f, V, F, nen, vung)); return f
    def ell(s, k, c, r, col, ro=None, seg=12, ring=8): # khối nhỏ
        th = np.linspace(0, pi, ring + 1); a = np.arange(seg) / seg * 2 * pi; U = np.concatenate([[[0, 1., 0]], np.stack([np.sin(th[1:-1])[:, None] * np.cos(a), np.repeat(np.cos(th[1:-1])[:, None], seg, 1), np.sin(th[1:-1])[:, None] * np.sin(a)], -1).reshape(-1, 3), [[0, -1., 0]]]); r = A(r, float); V, N = U * r, nrm(U / r); j = np.arange(seg); j2 = (j + 1) % seg; F = [np.stack([0 * j, 1 + j2, 1 + j], 1)]
        for v in range(ring - 2): p, q = 1 + v * seg, 1 + (v + 1) * seg; F += [np.stack([p + j, p + j2, q + j], 1), np.stack([p + j2, q + j2, q + j], 1)]
        e = len(V) - 1; p = 1 + (ring - 2) * seg; F.append(np.stack([p + j, p + j2, 0 * j + e], 1)); M = rot(ro) if ro else np.eye(3); s.add(k, V @ M.T + A(c, float), np.concatenate(F), np.repeat(hx(col)[None], len(V), 0), N @ M.T)
    def mieng(s, k, *a, **b): s.add(k + '*', *mieng(*a, **b)); return s
    def net(s, k, *a, **b): s.add(k + '*', *net(*a, **b))
    def ong(s, k, *a, **b): s.add(k, *ong(*a, **b))
    def hoa(s, k, c, r, col, tam='#FF8B2C', ro=(0, 0, 0)):
        M = rot(ro); c = A(c, float)
        for i in range(5): a = i / 5 * 2 * pi; s.ell(k, c + M @ A([math.sin(a) * r * .62, math.cos(a) * r * .62, 0]), (r * .44, r * .62, r * .24), col, None if not any(ro) and not a else (ro[0], ro[1], ro[2] - a), 7, 4)
        s.ell(k, c + M @ A([0, 0, r * .16]), (r * .32, r * .32, r * .26), tam, ro, 7, 4)
    def hoad(s, k, f, x, y, r, col, tam='#FF8B2C', ro=(-.25, 0, 0), d=(0, 0, 1), up=.006): d = nrm(A(d, float)); s.hoa(k, cham(f, A([[x, y, 0]]) if d[2] > .9 else A([[x, y, 0]]), d)[0] + d * up, r, col, tam, ro) # hoa gắn lên mặt
    def nga(s, tam, g=.23): # ngửa mặt lên chút cho người chơi nhìn thấy, khớp với chỗ đội mũ trong game
        c, n = math.cos(g), math.sin(g); M = A([[1, 0, 0], [0, c, n], [0, -n, c]]); o = A([0, tam, 0])
        for k in [q for q in s.p if q[:3] in ('dau', 'mat', 'mu', 'mu*')]: s.p[k] = [((V - o) @ M.T + o, F, C, N @ M.T) for V, F, C, N in s.p[k]]
    def done(s): # gộp từng nhóm
        R = {}
        for k, L in s.p.items():
            n = 0; FF = []
            for V, F, C, N in L: FF.append(F + n); n += len(V)
            R[k] = (np.concatenate([q[0] for q in L]), np.concatenate(FF), np.concatenate([q[2] for q in L]), np.concatenate([q[3] for q in L]))
        return R
def mat(c, f, x, y, k=1., iris='#7A5236', mi=None, d=.10, vien=None): # mắt: đen, tròng sáng dần xuống dưới, hai đốm sáng; mi: màu lông mi
    for s in S2:
        D = (s * d, 0, 1); q = lambda dx, dy: (s * x + dx * k, y + dy * k, .25)
        if vien: c.mieng('mat', f, q(0, .002), .150 * k, .202 * k, vien, .0015, d=D, nu=24)
        c.mieng('mat', f, q(0, 0), .120 * k, .170 * k, MUC, .0035, d=D, nu=22); c.mieng('mat', f, q(0, -.030), .088 * k, .086 * k, iris, .0055, d=D, nu=16, vong=2, tan=MUC)
        c.mieng('mat', f, q(.016, .040), .048 * k, .060 * k, '#FFFFFF', .008, d=D, nu=12, vong=1); c.mieng('mat', f, q(-.020, -.046), .024 * k, .024 * k, '#FFFFFF', .008, d=D, nu=8, vong=1)
        if mi:
            for i in range(2): c.net('mat', f, [q(s * .046, .040 - i * .030), q(s * .068, .052 - i * .026), q(s * .088, .072 - i * .024)], .0075 * k, mi, .006, d=D, n=6)
S2 = (1, -1)
def ma(c, f, x, y, nen, k=1., mau=MA):
    for s in S2: c.mieng('dau', f, (s * x, y, .2), .150 * k, .098 * k, mau, .0025, d=(s * .45, 0, 1), nu=18, vong=3, tan=nen)
def mom(c, f, y, w=.05, z0=.026, mau='#6B3A3C', mui=None): # miệng mèo: hai vòng cung, có nét nối lên mũi
    for s in S2: k = min(1, w / .042); c.net('dau', f, [(0, y + .010 * k, .3), (s * w * .35, y - .010 * k, .3), (s * w * .80, y - .006 * k, .3), (s * w * 1.15, y + .014 * k, .3)], .0070 * k, mau, n=9)
    if mui: c.net('dau', f, [(0, y + .008, .3), (0, mui, .3)], .0055, mau, n=4)
def cuoi(c, f, y, w, len_, r=.0085, mau='#6B3A3C', n=18): c.net('dau', f, [(x * w, y + len_ * x * x, .3) for x in np.linspace(-1, 1, 7)], r, mau, n=n)
def rau(c, f, x, y, mau='#6B5148', n=2, k=1.):
    for s in S2:
        for i in range(n): P = cham(f, A([[s * x, y - i * .042 * k, .2]]), (s * .5, 0, 1))[0]; c.ong('dau', [P, P + A([s * .075, .010 - i * .016, .012]) * k, P + A([s * .150, .012 - i * .032, -.014]) * k], [.0042 * k, .0036 * k, .0015], [(1, mau)], seg=4, n=4)
def so(y, w, h, d, ma_=1.): # sọ: hơi phính ở má
    return U(.10, E((0, y, 0), (w / 2, h / 2, d / 2)), *hai(lambda s: E((s * w * .20, y - h * .17, d * .06), (w * .285 * ma_, h * .30, d * .37))))
def than(c, w, da, ao, vung=(), tay=True, gau='#FFFFFF00', dai=.0, n=620, them=(), taymau=None):
    b = w / 2; f = xoay([b * .99, b * 1.0, b * .90, b * .76, b * .64, b * .55], .112 - dai, .48); tays = hai(lambda s: Ca((s * (b - .115), .425, -.005), (s * (b + .040), .318, .028), .058, .073)) if tay else []
    f = U(.045, f, *tays, *them); c.khoi('ao', f, n, ao, vung, (-.42, .05, -.34), (.42, .60, .34), .0115)
    for s in S2: g = U(.03, Ca((s * (b - .07), .400, 0), (s * (b + .066), .238, .050), .052, .053), E((s * (b + .078), .218, .058), (.058, .060, .058))); c.khoi('than', g, 150, da, [] if not taymau else [(lambda P: .262 - P[:, 1], taymau)], (s * .25 - .25, .10, -.15), (s * .25 + .25, .5, .22), .0115)
    return f
def chan(c, da, ban=None, to=1.): # bàn chân mập, ban: màu bàn chân
    for k, s in (('ct', 1), ('cp', -1)):
        g = giao(.02, U(.035, Ca((s * .092, .092, 0), (s * .098, .050, .005), .052, .056), E((s * .102, .046, .036), (.074 * to, .050, .104 * to))), lambda P: .003 - P[:, 1]); c.khoi(k, g, 190, da, [] if not ban else [(lambda P: .062 - P[:, 1] + .10 * np.maximum(P[:, 2] - .02, 0), ban)], (s * .1 - .13, -.02, -.12), (s * .1 + .13, .17, .19), .0105)
def nhon(s, x, y, x2, y2, r, r2, z=-.02, dep=.62): return Ca((s * x, y, z), (s * x2, y2, z), r, r2, (1, 1, dep)) # tai nhọn
def long_tai(s, x, y, x2, y2, r, r2, z): # lòng tai: dải thon ở mặt trước
    a, b = A([s * x, y]), A([s * x2, y2]); u = b - a
    def g(P): q = P[:, :2] - a; h = np.clip(q @ u / (u @ u), 0, 1); return np.minimum(r + (r2 - r) * h - np.linalg.norm(q - h[:, None] * u, axis=1), (P[:, 2] - z) * 2)
    return g
def tron(s, x, y, r, z=-.02, dep=.5): return E((s * x, y, z), (r, r, r * dep))
def lom(s, x, y, r, z=-.02, dep=.5): return E((s * x, y, z + r * dep * 1.02), (r * .64, r * .64, r * dep * .62)) # chỗ lõm trong tai tròn
def taitron(x, y, r, z=-.02, dep=.5): # hai tai tròn có lòng lõm: (khối cộng, khối khoét, vùng màu)
    return hai(lambda s: tron(s, x, y, r, z, dep)), hai(lambda s: lom(s, x, y, r, z, dep)), hoac(*[vmin(lambda P, s=s: r * .64 - np.hypot(P[:, 0] - s * x, P[:, 1] - y), lambda P: (P[:, 2] - z) * 2, lambda P: (z + r * dep * 1.1 - P[:, 2]) * 2) for s in S2])
def khoet(f, k, *gs):
    for g in gs: f = tru(k, f, g)
    return f
def mui(c, y, z, r=.042, mau='#4A2F33', k=.72): c.ell('dau', (0, y, z), (r, r * k, r * .62), mau, None, 14, 9); c.ell('dau', (-r * .22, y + r * k * .50, z + r * .40), (r * .30, r * .16, r * .14), '#B9A3A6', (-.5, 0, .1), 8, 5)

def meo(): # Waffles: mèo mướp cam
    c = Nguoi(); D, S = '#F0A052', '#CB7231'; f = U(.045, so(.715, .74, .555, .60), *hai(lambda s: nhon(s, .215, .915, .292, 1.145, .125, .030)), *hai(lambda s: E((s * .050, .618, .235), (.095, .070, .090)))); f = khoet(f, .03, *hai(lambda s: Ca((s * .225, .935, .085), (s * .286, 1.090, .055), .052, .012)))
    kem = va(lambda P: am(E((0, .592, .22), (.172, .098, .30)))(P), Z); tai = hoac(*hai(lambda s: long_tai(s, .224, .925, .288, 1.100, .074, .016, -.005)))
    c.khoi('dau', f, 1700, D, [(kem, '#FFF6E2'), (tai, '#FFABB9')])
    for x in (-.105, 0, .105): c.mieng('dau', f, (x, .895 - x * x * 1.8, .2), .050, .150 if x == 0 else .118, S, .003, -x * 2.2, (x, .45, 1), 16, 2, .55)
    for s in S2:
        for i in range(2): c.mieng('dau', f, (s * (.325 - i * .010), .742 - i * .066, .1), .115, .034, S, .003, s * (.16 - i * .32), (s * 1.3, 0, 1), 14, 2, 0.)
    mui(c, .668, .322, .034, '#E8707F'); mom(c, f, .610, .052, mui=.650); mat(c, f, .178, .758, 1.06, '#5E8F3E'); ma(c, f, .268, .655, D); c.nga(.72)
    g = than(c, .40, D, '#2FA69B', [(lambda P: .142 - P[:, 1], '#1F857F'), (lambda P: P[:, 1] - .435, '#1F857F')], taymau='#FFF6E2')
    for i in range(3): c.ell('ao', (0, .205 + i * .078, .196 - i * .020), (.052, .012, .016), '#F4DDA0', (-.2, 0, 0), 10, 6); c.ell('ao', (.058, .205 + i * .078, .190 - i * .020), (.017, .017, .014), '#F4DDA0', None, 8, 6)
    chan(c, D, '#FFF6E2'); c.ong('than', [(.05, .20, -.16), (.17, .17, -.25), (.30, .26, -.26), (.345, .42, -.22), (.30, .55, -.19)], [.044, .050, .054, .056, .050], [(.22, D), (.34, S), (.48, D), (.60, S), (.74, D), (.85, S), (1, '#FFF6E2')], 12, 20); return c
def nghe(): # Hudson: nghé xám
    c = Nguoi(); D, S, M = '#8A94A8', '#626C82', '#D6DFEA'; f = U(.05, so(.725, .70, .575, .58), E((0, .605, .215), (.222, .128, .150)), *hai(lambda s: Ca((s * .30, .815, 0), (s * .475, .770, .015), .055, .050, (1, 1, .55)))); f = khoet(f, .025, *hai(lambda s: Ca((s * .37, .800, .058), (s * .465, .773, .050), .024, .020)))
    c.khoi('dau', f, 1700, D, [(va(am(E((0, .600, .24), (.232, .124, .26))), lambda P: P[:, 2] - .05), M), (hoac(*hai(lambda s: vmin(lambda P, s=s: am(Ca((s * .37, .800, .03), (s * .470, .772, .03), .034, .030, (1, 1, 3)))(P), lambda P: P[:, 2] - .012))), '#FFABB9')])
    for s in S2:
        c.mieng('dau', f, (s * .085, .632, .35), .046, .060, S, .003, s * .35, (s * .2, .2, 1), 14, 2)
        c.ong('dau', [(s * .190, .945, .00), (s * .310, .985, .01), (s * .385, 1.075, .03), (s * .370, 1.175, .06)], [.066, .058, .042, .010], [(.24, '#D9C59A'), (1, '#FBF0D4')], 12, 16)
    t = U(.022, E((0, .985, .06), (.105, .050, .080)), Ca((-.03, 1.0, .08), (-.120, .905, .215), .050, .012), Ca((.0, 1.0, .09), (-.030, .885, .245), .052, .012), Ca((.04, 1.0, .08), (.075, .905, .225), .050, .012)); c.khoi('mu', t, 240, '#4E3A3C', lo=(-.2, .82, -.06), hi=(.2, 1.1, .29), h=.010)
    cuoi(c, f, .548, .070, .018); mat(c, f, .180, .800, 1.0, '#6C7FA8'); ma(c, f, .285, .715, D); c.nga(.72)
    than(c, .44, D, '#FFD24A', [(lambda P: .155 - P[:, 1], '#C24A41'), (va(lambda P: P[:, 1] - .178, lambda P: .196 - P[:, 1]), '#C24A41')], taymau=S); th = np.linspace(0, 2 * pi, 20); c.ong('ao', [(.150 * math.sin(a), .438 - .035 * math.cos(a), .150 * math.cos(a) + .012) for a in th], [.026], [(1, '#E4505A')], 8, 28); c.khoi('ao', U(.01, E((0, .352, .190), (.050, .052, .046)), E((0, .318, .190), (.058, .016, .052))), 200, '#FFC937', [(am(E((0, .322, .24), (.016, .018, .04))), '#8A5A1E')], (-.09, .27, .1), (.09, .44, .27), .0075); chan(c, D, '#4A4250')
    c.ong('than', [(0, .22, -.19), (.05, .16, -.27), (.10, .12, -.30)], [.022, .017, .014], [(1, D)], 7, 7); c.ell('than', (.112, .100, -.305), (.030, .048, .030), '#4E3A3C', (0, 0, .4), 9, 6); return c
def ech(): # Pickle: ếch
    c = Nguoi(); D, B = '#8BD159', '#F3F7C4'; f = U(.055, U(.10, E((0, .655, 0), (.385, .245, .305)), E((0, .575, .08), (.330, .165, .245))), *hai(lambda s: E((s * .200, .895, .070), (.132, .130, .122))))
    c.khoi('dau', f, 1700, D, [(va(lambda P: .600 + .135 * (P[:, 0] / .33) ** 2 * .6 - P[:, 1], lambda P: P[:, 2] - .02 + .0 * P[:, 0]), B)])
    for s in S2:
        q = lambda dx, dy: (s * .200 + dx, .905 + dy, .25); c.mieng('mat', f, q(0, 0), .192, .200, '#FFFFFF', .004, nu=26, vong=4, d=(s * .1, .05, 1)); c.mieng('mat', f, q(-s * .008, -.004), .112, .150, MUC, .0055, nu=20, d=(s * .1, .05, 1)); c.mieng('mat', f, q(-s * .008, -.030), .080, .076, '#4E7F33', .0072, nu=14, tan=MUC, d=(s * .1, .05, 1)); c.mieng('mat', f, q(.010, .032), .042, .052, '#FFFFFF', .0095, nu=12, vong=1, d=(s * .1, .05, 1))
        c.mieng('dau', f, (s * .034, .716, .3), .018, .014, '#4F9A3A', .003, nu=8, vong=1)
        for (x, y, r) in ((.300, .770, .046), (.335, .700, .030), (.262, .800, .024)): c.mieng('dau', f, (s * x, y, 0), r, r * .9, '#6DBB42', .003, d=(s * 1.4, .7, .7), nu=12)
    cuoi(c, f, .600, .205, .085, .0095, n=26); ma(c, f, .285, .668, D); c.nga(.66)
    than(c, .40, D, '#E8485C', [(lambda P: .145 - P[:, 1], '#FFF6E2'), (va(lambda P: P[:, 1] - .225, lambda P: .262 - P[:, 1]), '#FFF6E2'), (va(lambda P: P[:, 1] - .335, lambda P: .372 - P[:, 1]), '#FFF6E2')]); chan(c, D, None, 1.12)
    l = E((.0, .955, -.045), (.150, .026, .140), (.10, 0, .10)); c.khoi('mu', l, 200, '#3F9A52', lo=(-.2, .86, -.25), hi=(.2, 1.05, .15), h=.009)
    for i in range(8): b = i / 8 * 2 * pi + .2; c.net('mu', l, [(.022 * math.sin(b), .8, -.045 + .022 * math.cos(b)), (.118 * math.sin(b), .8, -.045 + .110 * math.cos(b))], .0055, '#8ACB74', .004, d=(0, 1, 0), n=5)
    c.hoa('mu', (.045, 1.010, -.015), .070, '#FFD7E4', '#FFC937', (-.8, 0, .2)); return c
def co(): # Granny Heron: cò trắng đội khăn đỏ, đeo kính
    c = Nguoi(); D, K = '#FAF8F2', '#E4505A'; f = U(.06, E((0, 1.005, 0), (.236, .232, .236)), E((0, .945, .055), (.190, .140, .180)), Ca((0, .60, -.01), (0, .86, -.005), .098, .092))
    c.khoi('dau', f, 900, D, lo=(-.35, .5, -.35), hi=(.35, 1.35, .35)); k = khoet(U(.03, E((0, 1.045, -.030), (.268, .226, .258)), E((0, .930, -.145), (.170, .180, .130))), .012, lambda P: np.minimum(1, (P[:, 2] * .80 - (P[:, 1] - 1.085) * .62 - .098)) * -1)
    k = giao(.02, k, lambda P: (P[:, 2] * .86 - (P[:, 1] - 1.065) * .52 - .125)); c.khoi('dau', k, 800, K, [], (-.36, .7, -.36), (.36, 1.33, .36), .012)
    for b, m, o in ((-.25, 9, .35), (.22, 9, 0), (.66, 7, .4)):
        for a in np.arange(m) / m * 2 * pi + o:
            q = A([math.sin(a) * math.cos(b), math.sin(b), math.cos(a) * math.cos(b)])
            if k(A([0, 1.045, -.03])[None] + q * .30)[0] < .07 and q[2] < .30 + .6 * max(0, q[1]): c.mieng('dau', k, (0, 1.045, -.03), .034, .034, '#FFF1DC', .003, d=q, nu=10, vong=1)
    n = U(.02, E((0, 1.265, -.075), (.050, .042, .050)), *hai(lambda s: E((s * .095, 1.300, -.085), (.092, .052, .050), (0, 0, s * .45)))); c.khoi('dau', n, 320, K, lo=(-.24, 1.18, -.18), hi=(.24, 1.42, .02), h=.010)
    m = giao(.02, Ca((0, .965, .185), (0, .900, .560), .066, .008, (1, .78, 1)), lambda P: P[:, 2] * 0 - 1); c.khoi('dau', m, 340, '#F2913A', [(lambda P: P[:, 2] - .455, '#5A4038')], (-.12, .82, .1), (.12, 1.07, .62), .0105)
    for s in S2: c.net('dau', m, [(s * .0, .955 - .046 * t, .23 + .26 * t) for t in np.linspace(0, 1, 5)], .0042, '#B9622A', d=(s, 0, 0), n=9)
    mat(c, f, .112, 1.030, .74, '#6A86A8', '#4A4048'); ma(c, f, .168, .950, D, .85)
    for s in S2: th = np.linspace(0, 2 * pi, 25); c.ong('dau', [(s * .118 + .092 * math.sin(a), 1.030 + .084 * math.cos(a), .236 - .55 * (abs(s * .118 + .092 * math.sin(a)) - .03) ** 2 * 2) for a in th], [.0078], [(1, '#8A5A2C')], 5, 30)
    c.ong('dau', [(-.030, 1.040, .242), (0, 1.050, .250), (.030, 1.040, .242)], [.0075], [(1, '#8A5A2C')], 5, 5); c.hoa('dau', (.190, 1.165, .130), .060, '#FFD24A', '#FF8B2C', (-.5, .75, 0)); c.nga(1.)
    b = .23; g = U(.03, xoay([.228, .232, .215, .185, .145, .108], .245, .665), E((0, .30, -.02), (.222, .10, .220))); c.khoi('ao', g, 620, '#5B8BC9', [(lambda P: .292 - P[:, 1], '#1F857F'), (va(lambda P: P[:, 1] - .306, lambda P: .318 - P[:, 1]), '#FFF1DC')], (-.3, .16, -.3), (.3, .74, .3)); c.hoad('ao', g, -.080, .440, .050, '#FFD24A', '#FF8B2C', (-.2, -.4, 0)); c.hoad('ao', g, .070, .370, .042, '#FFF1DC', '#FF8B2C', (-.2, .3, 0))
    th = np.linspace(0, 2 * pi, 20); c.ong('ao', [(.118 * math.sin(a), .655 - .016 * math.cos(a), .116 * math.cos(a)) for a in th], [.040], [(1, '#FFF1DC')], 9, 26); c.ong('ao', [(.122 * math.sin(a), .640 - .016 * math.cos(a), .120 * math.cos(a)) for a in th], [.026], [(1, K)], 8, 26)
    for s in S2: w = U(.025, E((s * .232, .470, -.010), (.058, .172, .112), (.10, 0, s * .30)), *[E((s * (.258 + .006 * i), .335 - i * .022, -.03 - i * .040), (.030, .075, .045), (.5, 0, s * .20)) for i in range(3)]); c.khoi('than', w, 360, D, [(lambda P: .345 - P[:, 1] - .6 * (P[:, 2] + .05), '#4F5B73')], (s * .25 - .18, .18, -.26), (s * .25 + .18, .70, .18), .012)
    t = U(.014, *[Ca((x * .7, .340, -.150), (x * 1.9, .270 - abs(x) * .3, -.375), .046, .026) for x in (-.06, 0, .06)]); c.khoi('than', t, 220, D, [(lambda P: -.300 - P[:, 2], '#4F5B73')], (-.2, .18, -.45), (.2, .42, -.05))
    for k, s in (('ct', 1), ('cp', -1)):
        g = U(.02, Ca((s * .09, .242, 0), (s * .09, .035, 0), .021, .021), Ca((s * .09, .028, -.01), (s * .090, .018, .125), .022, .014), Ca((s * .09, .028, 0), (s * .145, .018, .100), .020, .013), Ca((s * .09, .028, 0), (s * .035, .018, .100), .020, .013), Ca((s * .09, .028, 0), (s * .09, .020, -.07), .018, .012)); c.khoi(k, g, 260, '#F2913A', [], (s * .09 - .12, -.01, -.12), (s * .09 + .12, .28, .17), .0095)
    return c
def tam(): # Miss Velvet: thỏ trắng thợ may
    c = Nguoi(); D = '#F8F3EC'; f = U(.045, so(.725, .66, .565, .58), *hai(lambda s: Ca((s * .130, .965, -.025), (s * .205, 1.415, -.045), .074, .066, (1, 1, .62))), *hai(lambda s: E((s * .042, .632, .228), (.075, .060, .075)))); f = khoet(f, .025, *hai(lambda s: Ca((s * .148, 1.045, .052), (s * .200, 1.385, .030), .036, .030)))
    c.khoi('dau', f, 1900, D, [(hoac(*hai(lambda s: long_tai(s, .146, 1.040, .201, 1.390, .046, .038, -.02))), '#FFABB9')], hi=(.62, 1.56, .5)); mui(c, .682, .302, .027, '#EE7F92'); mom(c, f, .618, .042, mui=.662); mat(c, f, .165, .758, 1.02, '#9A5C7A', '#5A3F4E'); ma(c, f, .248, .660, D); c.hoa('mu', (-.235, .985, .135), .072, '#FF9FB6', '#FFD24A', (-.35, -.5, .2)); c.nga(.72)
    than(c, .42, D, '#8E79C6', [(lambda P: .150 - P[:, 1], '#FFF1DC'), (va(lambda P: P[:, 1] - .164, lambda P: .174 - P[:, 1]), '#FFF1DC')]); th = np.linspace(0, 2 * pi, 20); c.ong('ao', [(.145 * math.sin(a), .462 - .030 * math.cos(a), .140 * math.cos(a) + .012) for a in th], [.019], [(1, '#FFD24A')], 7, 26)
    g = c and xoay([.208, .210, .189, .160, .134, .116], .112, .48)
    for s in S2:
        for i in range(1): V = [(s * (.060 + .012 * t), .440 - .24 * t, .3) for t in np.linspace(0, 1, 5)]; c.add('ao*', *net(g, V, .026, '#FFD24A', .012, n=10))
        for i in range(5): c.add('ao*', *net(g, [(s * .050 + .012 * i / 5 * s, .410 - i * .043, .3), (s * .072 + .012 * i / 5 * s, .410 - i * .043, .3)], .0035, '#5B4636', .016, n=3))
    c.hoa('ao', (.0, .300, .172), .034, '#E8485C', '#FFD24A', (-.25, 0, 0)); chan(c, D); c.ell('than', (0, .205, -.225), (.078, .074, .070), '#FFFFFF', None, 14, 10); return c
def tep(): # Pebble: rái cá
    c = Nguoi(); D, M = '#A06C48', '#F4E1C4'; cong, tr_, tai = taitron(.285, .905, .078, 0., .55); f = U(.045, so(.715, .72, .545, .60), *cong, U(.05, *hai(lambda s: E((s * .072, .622, .222), (.118, .092, .098))))); f = khoet(f, .02, *tr_)
    c.khoi('dau', f, 1700, D, [(va(am(U(.05, *hai(lambda s: E((s * .078, .600, .25), (.140, .110, .30))))), lambda P: P[:, 2] - .03), M), (tai, '#7A4D33')]); mui(c, .700, .318, .046, '#3E2A2E'); mom(c, f, .600, .056, mui=.672); mat(c, f, .176, .782, 1.0, '#A0662F', vien='#F4E1C4'); ma(c, f, .275, .668, D); rau(c, f, .165, .640); c.nga(.72)
    than(c, .40, D, '#4F86C6', [(lambda P: .145 - P[:, 1], '#FFFFFF')] + [(va(lambda P, y=y: P[:, 1] - y, lambda P, y=y: y + .024 - P[:, 1]), '#FFFFFF') for y in (.205, .275, .345)] + [(lambda P: P[:, 1] - .432, '#2F4E8C')]); c.hoa('ao', (.0, .415, .165), .03, '#FFD24A', '#FF8B2C', (-.3, 0, 0)); chan(c, D, '#7A4D33', 1.05); c.ong('than', [(0, .19, -.13), (0, .13, -.27), (.02, .085, -.42), (.06, .085, -.58)], [.095, .082, .058, .018], [(1, D)], 12, 13, .72); return c
def sim(): # Juniper: nhím
    c = Nguoi(); D, G = '#F6E2C5', '#8C6A56'; f = U(.045, so(.705, .70, .545, .575), E((0, .640, .225), (.098, .078, .125)), *hai(lambda s: E((s * .288, .845, .085), (.066, .066, .038)))); f = khoet(f, .016, *hai(lambda s: E((s * .292, .845, .124), (.038, .038, .020))))
    c.khoi('dau', f, 1300, D, [(hoac(*hai(lambda s: vmin(lambda P, s=s: .040 - np.hypot(P[:, 0] - s * .290, P[:, 1] - .845), lambda P: P[:, 2] - .09))), '#FFABB9')]); vo = E((0, .775, -.085), (.392, .330, .320)); R = []; T = []
    for j, (b, n, o) in enumerate(((1.45, 1, 0), (1.12, 7, .3), (.78, 12, 0), (.44, 15, .5), (.12, 16, 0), (-.20, 15, .5), (-.52, 12, 0))):
        for a in np.arange(n) / n * 2 * pi + o * 2 * pi / n:
            u = A([math.sin(a) * math.cos(b), math.sin(b), -math.cos(a) * math.cos(b)])
            if u[2] > .46 and u[1] < .80 or u[2] > .10 and u[1] < .10: continue
            p = A([0, .775, -.085]) + u * A([.392, .330, .320]); q = nrm(u + A([0, .28, -.35])); R.append(Ca(p - q * .05, p + q * .105, .074, .010))
    vof = U(.014, khoet(vo, .03, E((0, .630, .33), (.365, .320, .42))), *R); c.khoi('dau', giao(.02, vof, lambda P: P[:, 2] * .95 - .165 + (P[:, 1] - .9) * -.25), 2100, lambda P: khoi.mix('#6B4C3D', '#C39B78', khoi.sm(np.linalg.norm((P - A([0, .775, -.085])) / A([.392, .330, .320]), axis=1), .98, 1.34)), lo=(-.60, .38, -.60), hi=(.60, 1.32, .36), h=.0135)
    mui(c, .668, .350, .038, '#3E2A2E'); mom(c, f, .602, .040, mui=.642); mat(c, f, .162, .740, .96, '#7A5236', '#5A3F3A'); ma(c, f, .248, .640, D); c.nga(.72)
    g = than(c, .40, D, '#7A9CC6', [(lambda P: .142 - P[:, 1], '#FFF6E2')]); 
    c.mieng('ao', g, (0, .275, .2), .215, .215, '#FFF6E2', .003, nu=26, vong=3)
    for i in range(11): a = i / 11 * 2 * pi; c.ell('ao', (.140 * math.sin(a), .458 - .024 * math.cos(a), .140 * math.cos(a) + .008), (.033, .030, .033), '#E8485C', None, 9, 6)
    c.hoad('ao', g, .0, .275, .044, '#FF9FB6', '#FFD24A', (-.18, 0, 0)); chan(c, D, '#8C6A56'); return c
def gung(): # Jasper: cáo
    c = Nguoi(); D, T, K = '#F08A45', '#FFF5E6', '#4A3038'; f = U(.045, so(.710, .72, .535, .575), *hai(lambda s: nhon(s, .225, .900, .320, 1.175, .135, .022)), E((0, .622, .225), (.105, .078, .135)), *hai(lambda s: Ca((s * .25, .640, .03), (s * .425, .555, -.01), .105, .018))); f = khoet(f, .03, *hai(lambda s: Ca((s * .238, .935, .088), (s * .312, 1.110, .055), .054, .010)))
    c.khoi('dau', f, 1900, D, [(va(lambda P: -P[:, 1] + .640 + .32 * np.maximum(np.abs(P[:, 0]) - .10, 0) + .05 * np.cos(np.abs(P[:, 0]) * 9), lambda P: P[:, 2] + .05), T), (hoac(*hai(lambda s: long_tai(s, .238, .930, .314, 1.110, .080, .010, .0))), T), (va(lambda P: P[:, 1] + .30 * np.abs(P[:, 0]) * 0 - 1.060, lambda P: P[:, 1] - 1.0), K)]); mui(c, .668, .352, .040, '#33232B'); mom(c, f, .594, .050, mui=.638); mat(c, f, .180, .758, 1.0, '#B3672A'); ma(c, f, .285, .640, T)
    c.nga(.72); g = than(c, .40, D, '#5B4A8A', [(lambda P: .140 - P[:, 1], '#FFD24A')], taymau=K)
    c.mieng('ao', g, (0, .315, .2), .150, .270, T, .003, nu=26, vong=3)
    for s in S2: c.khoi('ao', U(.02, E((s * .072, .442, .165), (.066, .046, .030), (0, 0, s * .28))), 110, '#E8485C', lo=(s * .07 - .1, .35, .1), hi=(s * .07 + .1, .53, .23), h=.010)
    c.ell('ao', (0, .440, .182), (.026, .028, .024), '#FFD24A', None, 10, 7); chan(c, K)
    t = U(.05, Ca((.03, .20, -.17), (.16, .18, -.30), .050, .085), E((.265, .285, -.335), (.115, .150, .115), (0, 0, -.55)), Ca((.30, .34, -.33), (.400, .530, -.30), .090, .015)); c.khoi('than', t, 620, D, [(lambda P: P[:, 1] - .345 + .5 * (P[:, 0] - .30) + .018 * np.sin(P[:, 2] * 40) + .012 * np.sin(P[:, 0] * 55), T)], (-.1, .03, -.52), (.55, .62, -.05)); return c
def buoi(): # Uncle Barley: gấu đầu bếp
    c = Nguoi(); D, M = '#8C5D40', '#E6C49B'; cong, tr_, tai = taitron(.275, .990, .105, -.01, .52); f = U(.05, so(.735, .76, .60, .62), *cong, E((0, .642, .235), (.165, .118, .115))); f = khoet(f, .025, *tr_)
    c.khoi('dau', f, 1700, D, [(va(am(E((0, .638, .28), (.172, .122, .22))), lambda P: P[:, 2] - .1), M), (tai, M)]); mui(c, .712, .342, .050, '#3A2528'); mom(c, f, .612, .054, mui=.680); mat(c, f, .176, .808, .92, '#8A5230', vien='#F7E3C4'); ma(c, f, .288, .695, D)
    for s in S2: c.net('dau', f, [(s * .125, .925, .2), (s * .175, .940, .2), (s * .225, .922, .2)], .013, '#5F3D2A', d=(s * .2, .3, 1), n=8)
    mu_ = U(.045, xoay([.185, .188, .192], .965, 1.13), *[E((.135 * math.sin(a), 1.205, -.0 + .135 * math.cos(a)), (.115, .100, .115)) for a in np.arange(6) / 6 * 2 * pi], E((0, 1.250, 0), (.14, .105, .14))); mu2 = lambda P: mu_(P - A([0, 0, -.02])); c.khoi('mu', mu2, 760, '#FFFFFF', [(lambda P: 1.055 - P[:, 1], '#F1EBDD')], (-.32, .92, -.34), (.32, 1.42, .30)); c.nga(.72)
    than(c, .48, D, '#E8C25A', [(va(lambda P: P[:, 2] - .035, lambda P: .400 - P[:, 1], lambda P: .185 - np.abs(P[:, 0]) + .0 * P[:, 1]), '#FFFFFF'), (lambda P: P[:, 1] - .440, '#FFFFFF')], n=760); g = xoay([.238, .240, .216, .182, .154, .132], .112, .48)
    c.mieng('ao', g, (0, .225, .3), .150, .090, '#F4E2B8', .006, nu=18); c.net('ao', g, [(x, .262, .3) for x in np.linspace(-.072, .072, 5)], .006, '#D9A94A', .010); c.net('ao', g, [(x, .405, .3) for x in np.linspace(-.125, .125, 9)], .012, '#FFFFFF', .006, n=16); chan(c, D, '#6B452E', 1.08); c.ell('than', (0, .20, -.262), (.060, .058, .055), D, None, 12, 8); return c
def lua(): # Tilly: chuột
    c = Nguoi(); D, M = '#CDBBA2', '#FFD5CC'; cong, tr_, tai = taitron(.292, .985, .165, -.015, .30); f = U(.04, so(.695, .655, .52, .555), *cong, E((0, .618, .225), (.088, .066, .110))); f = khoet(f, .03, *tr_)
    c.khoi('dau', f, 1800, D, [(tai, M), (va(am(E((0, .590, .26), (.120, .080, .22))), lambda P: P[:, 2] - .1), '#FFF8EE')]); mui(c, .650, .335, .032, '#EE7F92'); mom(c, f, .594, .040, mui=.630)
    c.khoi('dau', U(.004, *hai(lambda s: E((s * .014, .566, .306), (.014, .022, .008)))), 90, '#FFFFFF', lo=(-.05, .52, .28), hi=(.05, .61, .33), h=.006); mat(c, f, .160, .735, 1.02, '#7A5A44', '#5A4540'); ma(c, f, .242, .632, D); rau(c, f, .135, .632, '#8A7666')
    c.ong('mu', [(.02, .94, .0), (.04, 1.03, .01), (.09, 1.12, .02)], [.010, .008, .006], [(1, '#6CC468')], 6, 7); c.hoa('mu', (.105, 1.150, .030), .066, '#FFD24A', '#FF8B2C', (-.2, .2, 0)); c.ell('mu', (.005, 1.030, .015), (.042, .010, .022), '#6CC468', (0, 0, -.5), 8, 5); c.nga(.72)
    g = than(c, .36, D, '#79C56F', [(lambda P: .142 - P[:, 1], '#4FA05A')]); th = np.linspace(0, 2 * pi, 20); c.ong('ao', [(.128 * math.sin(a), .458 - .026 * math.cos(a), .128 * math.cos(a) + .010) for a in th], [.034], [(1, '#E8485C')], 8, 26); c.mieng('ao', g, (0, .272, .2), .190, .205, '#FFF6E2', .003, nu=26, vong=3); c.khoi('ao', Ca((.06, .435, .155), (.095, .300, .185), .030, .036, (1, 1, .5)), 110, '#E8485C', [(lambda P: .290 - P[:, 1], '#FFF6E2')], (-.02, .22, .1), (.17, .5, .25), .010); chan(c, M); c.ong('than', [(0, .17, -.15), (-.05, .09, -.28), (-.16, .10, -.38), (-.24, .22, -.38), (-.22, .33, -.36)], [.024, .020, .016, .013, .009], [(1, M)], 7, 20); return c

def ac(): # Marlowe: chim én bán tranh
    c = Nguoi(); D, T, N_ = '#3A4A80', '#FBF6EC', '#C4623A'; f = U(.05, so(.735, .63, .545, .56), *hai(lambda s: Ca((s * .18, .97, -.10), (s * .22, 1.04, -.20), .05, .010)))
    c.khoi('dau', f, 1200, D, [(va(lambda P: .690 + .30 * np.maximum(np.abs(P[:, 0]) - .08, 0) * 0 + .055 * np.cos(P[:, 0] * 10) - P[:, 1], lambda P: P[:, 2] - .03), T), (va(lambda P: .528 + .022 * np.cos(P[:, 0] * 9) - P[:, 1], lambda P: P[:, 2] - .03), N_)])
    m = Ca((0, .682, .235), (0, .650, .400), .074, .010, (1, .74, 1)); c.khoi('dau', m, 260, '#F2B04A', [(lambda P: .664 - .17 * (P[:, 2] - .27) - P[:, 1], '#D9892E')], (-.1, .58, .15), (.1, .78, .44), .010)
    mat(c, f, .162, .785, 1.0, '#5C77B5', vien='#FFFFFF'); ma(c, f, .238, .668, T)
    b = U(.03, E((.045, 1.010, -.02), (.285, .085, .255), (0, 0, -.16)), E((.10, .985, -.02), (.20, .07, .20), (0, 0, -.3))); c.khoi('dau', b, 420, '#D94A57', lo=(-.35, .85, -.35), hi=(.45, 1.2, .35)); c.ong('dau', [(.05, 1.085, -.02), (.065, 1.13, -.02)], [.014, .010], [(1, '#A83442')], 7, 4); c.nga(.72)
    than(c, .38, D, T, [(lambda P: .140 - P[:, 1], '#DDD3C2')], tay=False)
    k = xoay([.195, .197, .178, .150, .128, .112], .15, .485); k = khoet(k, .01, lambda P: -(-P[:, 2] * .9 + .03 + np.abs(P[:, 0]) * .9 - .0) * -1 if False else np.abs(P[:, 0]) * 1.0 - P[:, 2] * .55 + .0); c.khoi('ao', k, 420, '#4A6FC0', lo=(-.3, .1, -.3), hi=(.3, .55, .3))
    th = np.linspace(0, 2 * pi, 20); c.ong('ao', [(.132 * math.sin(a), .462 - .026 * math.cos(a), .132 * math.cos(a) + .006) for a in th], [.033], [(1, '#FFC23C')], 8, 26); c.khoi('ao', U(.01, Ca((.04, .44, .160), (.085, .315, .185), .030, .036, (1, 1, .5)), E((.03, .445, .175), (.030, .030, .020))), 130, '#FFC23C', [(lambda P: .305 - P[:, 1], '#FFF6E2')], lo=(-.04, .24, .1), hi=(.16, .5, .25), h=.010)
    for s in S2: w = U(.02, E((s * .222, .325, -.01), (.050, .130, .085), (.1, 0, s * .45)), *[Ca((s * .245, .28 - i * .01, -.03 - i * .02), (s * (.285 - i * .012), .16 + i * .012, -.09 - i * .035), .035, .012) for i in range(3)]); c.khoi('than', w, 300, D, [(lambda P: .215 - P[:, 1], '#4A5C96')], (s * .25 - .2, .08, -.28), (s * .25 + .2, .5, .15), .0115)
    for s in S2: c.ong('than', [(s * .03, .26, -.14), (s * .05, .17, -.30), (s * .11, .07, -.50), (s * .17, .05, -.60)], [.045, .042, .028, .006], [(1, D)], 9, 10, .4)
    for k_, s in (('ct', 1), ('cp', -1)): g = U(.02, Ca((s * .08, .125, 0), (s * .08, .035, 0), .020, .020), *[Ca((s * .08, .026, 0), (s * .08 + x, .018, z), .020, .013) for x, z in ((0, .10), (.05, .08), (-.05, .08), (0, -.06))]); c.khoi(k_, g, 200, '#8A7688', [], (s * .08 - .1, -.01, -.1), (s * .08 + .1, .16, .14), .0095)
    return c
def veo(): # Cicada: ve sầu ôm đàn
    c = Nguoi(); D, L = '#7BCB6B', '#3F8F55'; f = so(.715, .67, .54, .575, 1.05); c.khoi('dau', f, 1200, D, [(va(lambda P: P[:, 1] - .865 - .25 * np.abs(P[:, 0]), lambda P: P[:, 2] + 1), '#62B458')])
    for s in S2: c.ong('dau', [(s * .12, .94, .02), (s * .15, 1.06, .01), (s * .215, 1.17, -.01)], [.016, .012, .010], [(1, L)], 7, 8); c.ell('dau', (s * .225, 1.195, -.015), (.046, .046, .046), '#FFB52E', None, 12, 9)
    mat(c, f, .165, .748, 1.10, '#B5543A', '#3E5A3C'); ma(c, f, .250, .645, D); cuoi(c, f, .600, .062, .022); c.hoa('dau', (.215, .955, .150), .070, '#E8485C', '#FFD24A', (-.35, .5, 0))
    for i in range(3): c.mieng('dau', f, (0, .905 + i * .0, .2), .05, .05, '#FFD24A', .003, d=(0, .7, 1), nu=12) if i == 0 else None
    c.nga(.72); than(c, .37, D, '#8F6BE0', [(lambda P: .145 - P[:, 1], '#FFD24A'), (lambda P: P[:, 1] - .440, '#FFD24A')])
    for s in S2:
        for cc, rr, ro in (((s * .225, .440, -.215), (.145, .330, .013), (.22, 0, s * .34)), ((s * .165, .300, -.190), (.100, .215, .012), (.20, 0, s * .22))):
            w = E(cc, rr, ro); c.ell('than', cc, rr, '#D9F3EA', ro, 26, 12); M = rot(ro); O_ = lambda u, v: tuple(A(cc) + M @ A([u * rr[0], v * rr[1], 0]))
            for m in S2:
                for V in ([O_(s * -.3, .80), O_(s * .05, .1), O_(s * .10, -.75)], [O_(s * -.2, .60), O_(s * .45, .25), O_(s * .62, -.35)], [O_(s * -.3, .45), O_(s * -.45, -.1), O_(s * -.40, -.60)]): c.net('than', w, V, .0075, '#8FCBB6', .003, d=(0, 0, m), n=9)
    d = U(.03, E((-.035, .285, .236), (.120, .112, .040), (-.12, 0, .5)), E((.075, .350, .228), (.088, .082, .038), (-.12, 0, .5))); c.khoi('ao', d, 380, '#C77B3F', [(am(E((.010, .312, .275), (.040, .040, .03))), '#3A2528')], (-.22, .12, .15), (.22, .48, .31), .0095); c.ong('ao', [(.11, .372, .262), (.24, .450, .262), (.37, .525, .262)], [.021], [(1, '#7C4E35')], 7, 5, .6); c.khoi('ao', E((.405, .545, .262), (.050, .036, .020), (0, 0, .52)), 80, '#7C4E35', lo=(.33, .49, .22), hi=(.48, .60, .30), h=.0095)
    for k in (-1, 0, 1): a = A([-.085, .255, .283]) + A([-.5, .87, 0]) * k * .012; b_ = A([.385, .535, .284]) + A([-.5, .87, 0]) * k * .007; c.ong('ao', [a, (a + b_) / 2, b_], [.0026], [(1, '#FFF6E2')], 3, 2)
    chan(c, D, L); return c
def de(): # Bramble: dê gánh hàng
    c = Nguoi(); D, S = '#F7F1E4', '#C7A26C'; f = U(.045, so(.730, .60, .55, .54), E((0, .630, .205), (.135, .100, .125)), *hai(lambda s: Ca((s * .25, .815, -.01), (s * .445, .735, .01), .050, .052, (1, 1, .55)))); f = khoet(f, .022, *hai(lambda s: Ca((s * .33, .790, .050), (s * .435, .742, .046), .022, .022)))
    c.khoi('dau', f, 1500, D, [(va(am(E((0, .615, .26), (.142, .096, .2))), lambda P: P[:, 2] - .1), '#FFFBF3'), (hoac(*hai(lambda s: vmin(lambda P, s=s: am(Ca((s * .33, .790, .03), (s * .440, .740, .03), .032, .032, (1, 1, 3)))(P), lambda P: P[:, 2] - .010))), '#FFABB9')])
    for s in S2:
        K = [(s * .130, .950, -.01), (s * .165, 1.085, -.055), (s * .245, 1.175, -.130), (s * .345, 1.195, -.180)]; c.ong('dau', K, [.056, .050, .038, .012], [((i + 1) / 9, S if i % 2 else '#DDBE8B') for i in range(9)], 11, 19); c.mieng('dau', f, (s * .040, .668, .3), .026, .018, '#8A6446', .003, s * .5, nu=10, vong=1)
    c.khoi('dau', U(.02, *[E((x, .985 + y, .075 + z), (.060, .048, .056)) for x, y, z in ((0, .03, .02), (.07, .01, 0), (-.07, .01, 0), (.035, -.02, .065), (-.035, -.02, .065), (0, .02, -.06))]), 340, '#FFFBF3', lo=(-.2, .88, -.08), hi=(.2, 1.1, .24), h=.0105); c.khoi('dau', U(.02, Ca((0, .530, .215), (0, .400, .235), .050, .010)), 130, '#FFFBF3', lo=(-.1, .36, .12), hi=(.1, .6, .32), h=.010)
    mom(c, f, .598, .046, mui=.640); mat(c, f, .150, .785, .96, '#A8813A'); ma(c, f, .215, .690, D); c.nga(.72)
    than(c, .38, D, '#B5683A', [(lambda P: .145 - P[:, 1], '#F4E2B8'), (va(lambda P: P[:, 1] - .158, lambda P: .170 - P[:, 1]), '#F4E2B8'), (lambda P: P[:, 1] - .425, '#5B8BC9')]); c.khoi('ao', E((.02, .405, .165), (.075, .060, .028), (-.3, 0, .5)), 110, '#5B8BC9', lo=(-.1, .3, .1), hi=(.14, .5, .23), h=.010); chan(c, D, '#8A6446'); c.ell('than', (0, .22, -.205), (.045, .060, .045), '#FFFBF3', (-.5, 0, 0), 10, 7)
    c.ong('than', [(-.64, .505, -.20), (-.3, .535, -.20), (0, .545, -.20), (.3, .535, -.20), (.64, .505, -.20)], [.021], [(1, '#D9B36C')], 7, 11)
    for s, cs in ((1, ('#E8485C', '#FFD24A', '#8F6BE0')), (-1, ('#2FA69B', '#FF9FB6', '#5B8BC9'))):
        r = lambda P, s=s: giao(.02, lambda Q: (np.hypot(Q[:, 0], Q[:, 2]) - (.108 + .36 * (Q[:, 1] - .07))) * .92, lambda Q: np.maximum(.155 - Q[:, 1] - .085, Q[:, 1] - .205))(P - A([s * .60, 0, -.20])); c.khoi('than', r, 260, '#C99A55', [(lambda P: P[:, 1] - .185, '#E8C98A'), (va(lambda P: P[:, 1] - .118, lambda P: .136 - P[:, 1]), '#E8C98A')], (s * .6 - .2, .04, -.4), (s * .6 + .2, .24, 0))
        for i, col in enumerate(cs): c.khoi('than', E((s * .60 + (i - 1) * .055, .215 + (i == 1) * .030, -.20 + (i == 1) * .03), (.040, .040, .100), (0, (i - 1) * .5, 0)), 100, col, [(am(E((s * .60 + (i - 1) * .055, .215 + (i == 1) * .030, -.20), (.1, .1, .014))), '#FFF6E2')], (s * .6 - .2, .14, -.36), (s * .6 + .2, .31, 0), .011)
        for a in (0, 2.1, 4.2): c.ong('than', [(s * .60 + .150 * math.sin(a), .200, -.20 + .150 * math.cos(a)), (s * .60, .50, -.20)], [.0055], [(1, '#E8C98A')], 4, 3)
    return c
def lung(): # Hobnail: lửng thợ rèn
    c = Nguoi(); D, T, K = '#727886', '#F8F5EE', '#34363F'; cong, tr_, tai = taitron(.255, .935, .080, -.01, .55); f = U(.045, so(.710, .67, .545, .575), *cong, E((0, .635, .225), (.108, .086, .135))); f = khoet(f, .02, *tr_)
    c.khoi('dau', f, 1700, D, [(va(lambda P: P[:, 2] + .02, lambda P: .300 - np.abs(P[:, 0]) - .2 * np.maximum(P[:, 1] - .7, 0), lambda P: P[:, 1] - .40), T), (va(hoac(*hai(lambda s: am(Ca((s * .105, .665, .2), (s * .215, .985, .0), .050, .062, (1, 1, 6))))), lambda P: P[:, 2] + .06), K), (tai, T)]); mui(c, .672, .345, .043, '#2A2028'); mom(c, f, .600, .048, mui=.644); mat(c, f, .160, .768, .94, '#C08A48', vien='#FFFFFF'); ma(c, f, .255, .645, T)
    m = U(.012, giao(.02, E((0, .955, -.02), (.272, .225, .265)), lambda P: .945 - P[:, 1]), giao(.01, E((0, .955, .01), (.315, .030, .325)), lambda P: -1 + 0 * P[:, 0])); c.khoi('dau', m, 620, '#FFC93C', [(va(lambda P: .030 - np.abs(P[:, 0]), lambda P: P[:, 1] - .99), '#F2A52E')], (-.38, .88, -.38), (.38, 1.24, .40)); c.khoi('dau', giao(.012, Ca((0, 1.065, .20), (0, 1.070, .275), .062, .062), lambda P: P[:, 2] - .275), 180, '#66707F', [(lambda P: P[:, 2] - .268, '#FFF1B0')], (-.1, .97, .1), (.1, 1.17, .32), .010); c.nga(.72)
    than(c, .42, D, '#D0803E', [(lambda P: .195 - P[:, 1] - .0, '#8C4E22'), (va(lambda P: P[:, 2] - .03, lambda P: .105 - np.abs(P[:, 0]), lambda P: .375 - P[:, 1]), '#8C4E22'), (hoac(*[vmin(lambda P, s=s: .017 - np.abs(P[:, 0] - s * (.075 - .0)), lambda P: P[:, 1] - .36, lambda P: P[:, 2]) for s in S2]), '#8C4E22')], taymau=K); g = xoay([.208, .210, .189, .160, .134, .116], .112, .48)
    c.mieng('ao', g, (-.02, .225, .3), .140, .085, '#A5602E', .008, nu=16); c.net('ao', g, [(x, .262, .3) for x in np.linspace(-.085, .045, 5)], .006, '#F4E2B8', .012); c.ong('ao', [(.045, .20, .215), (.052, .33, .212)], [.011], [(1, '#C9D6E2')], 6, 4); c.khoi('ao', U(.008, E((.054, .345, .212), (.050, .026, .026))), 90, '#8FA0B5', lo=(-.02, .29, .16), hi=(.13, .40, .26), h=.009); c.mieng('ao', g, (.0, .395, .3), .03, .03, '#FFD24A', .01, nu=10, vong=1); chan(c, K); c.khoi('than', Ca((0, .19, -.19), (0, .15, -.31), .055, .020), 110, D, [(lambda P: -.275 - P[:, 2], T)], (-.1, .05, -.4), (.1, .3, -.08)); return c
def sen(): # Dewdrop: ốc sên cõng vỏ
    c = Nguoi(); D, B = '#F4D6A6', '#FFF1D8'; f = so(.730, .61, .525, .545, 1.05); g = U(.045, f, *hai(lambda s: Ca((s * .125, .92, .03), (s * .185, 1.135, .03), .034, .024)), *hai(lambda s: E((s * .190, 1.165, .030), (.050, .050, .050)))); c.khoi('dau', g, 1500, D, [(hoac(*hai(lambda s: am(E((s * .192, 1.170, .030), (.056, .046, .056))))), '#F08FB0')])
    mat(c, f, .150, .762, 1.02, '#A5617A', '#6B4A46'); ma(c, f, .222, .658, D); cuoi(c, f, .618, .060, .020)
    for i, col in enumerate(('#FFD24A', '#FF9FB6', '#FFFFFF', '#B79BF2', '#FF9A5A')): x = -.14 + i * .07; c.hoa('dau', (x, .985 - abs(x) * .30, .120 - abs(x) * .2), .056, col, '#FFF1B0' if i else '#FF8B2C', (-.55, x * 2, 0))
    c.nga(.72); b = U(.06, Ca((0, .46, .02), (0, .22, .05), .115, .185), Ca((0, .085, .10), (0, .060, -.52), .100, .030, (1.5, .8, 1)), *hai(lambda s: Ca((s * .15, .38, .03), (s * .245, .255, .085), .045, .052)))
    c.khoi('than', giao(.02, b, lambda P: .004 - P[:, 1]), 1100, D, [(lambda P: .040 - P[:, 1], '#E3BE88')], (-.36, -.02, -.62), (.36, .62, .34))
    n, m = 84, 16; t = np.linspace(0, 1, n); a = -t * 2.7 * 2 * pi - 1.9; r = .215 * np.exp(-t * 2.7 * .78); ro = r * .46; dx = np.abs(1.55 + 1.1 * t); K = np.stack([0 * t, .395 + r * np.sin(a), -.345 + r * np.cos(a)], 1); th = np.arange(m) / m * 2 * pi; ra = nrm(K - A([0, .395, -.345])); Xx = A([1., 0, 0])
    vongs = [K[i] + ro[i] * (np.cos(th)[:, None] * Xx * dx[i] + np.sin(th)[:, None] * ra[i]) for i in range(n)]; T0 = nrm(K[0] - K[1]); dau_ = [K[0] + T0 * ro[0] * math.sqrt(1 - q * q) * .9 + (vongs[0] - K[0]) * q for q in (.02, .5, .85)]; V = np.concatenate(dau_ + vongs); k = len(dau_) + n; j = np.arange(m); j2 = (j + 1) % m; F = np.concatenate([np.concatenate([np.stack([i * m + j, i * m + j2, (i + 1) * m + j], 1), np.stack([i * m + j2, (i + 1) * m + j2, (i + 1) * m + j], 1)]) for i in range(k - 1)]); N = phap(V, F); tamk = np.repeat(np.concatenate([K[:1]] * 3 + [K]), m, 0)
    if (N * (V - tamk)).sum() < 0: N = -N; F = F[:, ::-1]
    tt = np.repeat(np.concatenate([[0] * 3, t]), m); ng = np.tile(.5 + .5 * np.sin(th), k); c.add('than', V, F, khoi.mix(khoi.mix('#D9668F', '#FBC6D8', ng), '#FFF0F4', .55 * (np.sin(tt * 74) > .55)), N); c.mieng('than', b, (0, .255, .2), .235, .330, B, .003, nu=28, vong=3); th2 = np.linspace(0, 2 * pi, 20); c.ong('than', [(.135 * math.sin(x), .462 - .022 * math.cos(x), .130 * math.cos(x) + .018) for x in th2], [.026], [(1, '#79C56F')], 7, 24); c.hoa('than', (.05, .440, .160), .042, '#FFFFFF', '#FFD24A', (-.3, .3, 0)); c.p['ao'] = []
    del c.p['ao']
    for k_, s in (('ct', 1), ('cp', -1)): c.ell(k_, (s * .09, .03, .15), (.05, .024, .05), B, None, 8, 5)
    return c
AI = dict(meo=meo, nghe=nghe, ech=ech, co=co, tam=tam, tep=tep, sim=sim, gung=gung, buoi=buoi, lua=lua, ac=ac, veo=veo, de=de, lung=lung, sen=sen)
