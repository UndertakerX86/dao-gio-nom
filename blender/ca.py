# Cá: thân là một mặt liền, nhìn về +x
from khoi import *
import khoi
FL = { # dáng: (lưng, bụng, bề ngang) theo t = 0 mũi .. 1 gốc đuôi
 'chep': ([.30,.62,.90,1,.92,.72,.48,.30,.24], [.30,.62,.82,.90,.86,.68,.44,.28,.22], [.34,.72,.95,1,.94,.76,.5,.28,.16]),
 'thon': ([.20,.52,.80,.96,1,.90,.68,.40,.16], [.20,.55,.82,.98,1,.86,.60,.34,.14], [.24,.66,.92,1,.98,.82,.56,.28,.12]),
 'dai':  ([.34,.72,.94,1,1,.96,.86,.70,.50], [.34,.70,.90,.96,.96,.90,.80,.64,.46], [.44,.86,1,.96,.9,.8,.64,.44,.24]),
 'tron': ([.26,.66,.96,1.06,1,.84,.56,.30,.24], [.26,.66,.94,1.04,1,.82,.54,.28,.22], [.34,.74,.98,1,.92,.72,.46,.24,.14]),
 'tre':  ([.30,.50,.66,.80,.86,.80,.68,.54,.40], [.34,.58,.78,.96,1,.88,.70,.52,.38], [.62,1,1.05,.94,.80,.64,.46,.30,.18]),
 'map':  ([.14,.46,.74,.94,1,.86,.58,.32,.18], [.20,.50,.70,.84,.84,.66,.42,.24,.14], [.34,.74,.94,1,.94,.74,.46,.24,.12]),
 'bep':  ([.24,.60,.92,1.08,1.06,.90,.62,.34,.22], [.24,.56,.84,1,1,.86,.60,.32,.20], [.40,.80,1,1,.86,.64,.40,.22,.12]),
}
class Than:
    def __init__(s, L, H, W, kind): s.L, s.H, s.W = L, H, W; s.a, s.b, s.w = FL[kind] if isinstance(kind, str) else kind
    def pr(s, t):
        t = np.asarray(t, float); sh = t.shape; q = t.ravel(); e = np.sqrt(np.clip(1 - (1 - np.clip(q / .09, 0, 1)) ** 2, .0004, 1)); return [(cur(k, q)[:, 0] * e).reshape(sh) for k in (s.a, s.b, s.w)]
    def pt(s, t, a): # a: góc quanh thân, 0 là bên +z, pi/2 là lưng
        t, a = np.broadcast_arrays(np.asarray(t, float), np.asarray(a, float)); u, d, w = s.pr(t); y = np.sin(a); return np.stack([s.L * (.5 - t), np.where(y > 0, u, d) * y * s.H / 2, w * np.cos(a) * s.W / 2], -1)
    def no(s, t, a): e = 1e-3; g = s.pt(t + e, a) - s.pt(t - e, a); h = s.pt(t, a + e) - s.pt(t, a - e); v = nrm(np.cross(h, g)); p = s.pt(t, a); c = np.array([p[..., 0] * 0 + p[..., 0], 0 * p[..., 0], 0 * p[..., 0]]); return v if np.sum(v * (p - np.moveaxis(c, 0, -1))) > 0 else -v
def ca(M, L=.66, H=.30, W=None, kind='chep', lung='#4F6A46', hong='#7E9A62', bung='#F4EBCB', vay=None, duoi='che', dl=.22, dh=.34, lungvay=(.28, .78, (.5, 1, .8, .55, .35)), hau=(.66, .86, (.7, 1, .5)), nguc=.17, mat=(.15, .42, .038), iris='#E9C25A', hoa=None, cuts=(), vay2=None, vy=None, mom=True, mang=True, rau=0, seg=14, n=20):
    W = W or H * .56; B = Than(L, H, W, kind); vay = vay or lung; vy = vy or vay
    n = N(n); t = (1 - np.cos(np.linspace(.10, pi * .965, n))) / 2; t = np.sort(np.concatenate([t] + [[c - .002, c + .002] for c in cuts])) if R < 3 and len(cuts) else t; m = N(seg); a = np.arange(m) / m * 2 * pi + pi / 2
    T, A = np.meshgrid(t, a, indexing='ij'); P = B.pt(T, A); s = np.sin(A)
    C = mix(mix(bung, hong, sm(s, -.62, -.12)), lung, sm(s, .18, .78))
    if R > 3: # vảy
        q = .036 * (H / .3); u = P[..., 0] / q; v = A * H * .42 / q; k = np.floor(v); f = np.hypot((u + .5 * (k % 2)) % 1 - .32, (v % 1 - .5) * .9); C = C * (1 - .15 * sm(f, .42, .66) * sm(T, .26, .32) * (1 - sm(T, .93, .98)) * sm(s, -.7, -.3))[..., None]
    if hoa: C = hoa(C, T, s, P, A)
    if mang: g = .285 - .045 * s ** 2; C = C * (1 - .30 * np.exp(-((T - g) / (.010 if R > 3 else .022)) ** 2) * (1 - sm(np.abs(s), .55, .8)))[..., None]
    if mom: k = np.exp(-((s + .22 + T * 1.2) / (.07 if R > 3 else .16)) ** 2) * (1 - sm(T, .055, .085)); C = mix(C, '#5A3238', k * .8); P = P - B.no(T, A) * (k * H * .035)[..., None]
    closed(M, P, C)
    r0 = B.pt(.985, pi / 2) * .9 + B.pt(.985, -pi / 2) * .1; r1 = B.pt(.985, -pi / 2) * .9 + B.pt(.985, pi / 2) * .1; X = -L / 2; h = H * dh / .34 * .62; D = dl * L / .66
    tip = {'che': [(-.95, 1), (-.86, .78), (-.50, .36), (-.42, 0), (-.50, -.36), (-.86, -.78), (-.95, -1)], 'tron': [(-.42, .74), (-.74, .68), (-.94, .36), (-1, 0), (-.94, -.36), (-.74, -.68), (-.42, -.74)], 'quat': [(-.72, .92), (-.88, .66), (-.92, .33), (-.90, 0), (-.92, -.33), (-.88, -.66), (-.72, -.92)], 'liem': [(-.92, 1.28), (-.60, .84), (-.32, .34), (-.26, 0), (-.32, -.34), (-.60, -.84), (-.92, -1.28)], 'map': [(-1.15, 1.25), (-.72, .74), (-.40, .22), (-.42, -.1), (-.52, -.34), (-.68, -.62), (-.72, -.84)]}.get(duoi)
    if tip: fin(M, [r0 + [.012, 0, 0], (r0 + r1) / 2 + [.012, 0, 0], r1 + [.012, 0, 0]], [(X + x * D, y * h, 0) for x, y in tip], vay2 or vay, rays=11, n=13, m=5)
    def doc(t0, t1, hs, a, c, lean=.55): # vây chạy dọc lưng hoặc bụng
        k = len(hs); q = np.linspace(t0, t1, k); b = B.pt(q, np.full(k, a)) * [1, .93, 0]; g = np.sign(math.sin(a)); z = np.array(hs) * H * .34; fin(M, b, b + np.stack([-z * lean - .01, g * z, 0 * z], 1), c, rays=max(5, int((t1 - t0) * 22)), m=4)
    for f, a_ in ((lungvay, pi / 2), (hau, -pi / 2)):
        for g in ([f] if f and not isinstance(f[0], tuple) else f or []): doc(*g[:3], a_, vay, *(g[3:4]))
    for z in S2:
        if nguc:
            a0 = -.30 if z > 0 else pi + .30; p, q = B.pt(.31, a0), B.pt(.40, a0 - z * .22); l = nguc * L / .66; fin(M, [p, q], [p + [-l * .75, -l * .10, z * l * .55], p + [-l * .98, -l * .38, z * l * .50], q + [-l * .42, -l * .52, z * l * .28]], vy, rays=6, m=4)
            p = B.pt(.40, -pi / 2 + z * .5); fin(M, [p, p + [-.05 * L, 0, 0]], [p + [-.07 * L, -H * .20, z * .02], p + [-.13 * L, -H * .15, z * .018]], vy, rays=4, m=3)
        te, ae, re = mat; a0 = ae if z > 0 else pi - ae; p, d = B.pt(te, a0), B.no(te, a0); eye(M, p - d * re * .35, nrm(d + [.25, 0, 0]), re, iris, lid='#FFFFFF')
        for i in range(rau): p = B.pt(.03, (-.35 - i * .3) if z > 0 else pi + .35 + i * .3); tube(M, [p, p + [.05, -.03, z * .05], p + [.03 - i * .03, -.09, z * (.10 + i * .02)]], [.008, .006, .002], lung, seg=5, n=5)
    return B
def soc(ts, c, w=.022, lo=-1.1, hi=2): return lambda C, T, s, P, A: mix(C, c, np.max([band(T + .03 * s, k - w, k + w, .012) for k in ts], 0) * sm(s, lo, lo + .25) * (1 - sm(s, hi, hi + .1)))
def dom(seed, n, c, r=.03, lo=-.2, t=(.3, .95)):
    g = np.random.default_rng(seed); q = np.stack([g.uniform(*t, n), np.arcsin(g.uniform(lo, .98, n)) * 1, g.choice([0, 1], n)], 1)
    def f(C, T, s, P, A, L=1):
        x = P[..., 0]; y = P[..., 1]; z = np.sign(P[..., 2]); k = np.zeros_like(x); Lx = np.ptp(x); Hy = np.ptp(y); cx = x.max() - q[:, 0] * Lx; cy = np.sin(q[:, 1]) * Hy * .46
        for a, b in zip(cx, cy): k = np.maximum(k, 1 - sm(np.hypot(x - a, y - b), r * .7, r * 1.15))
        return mix(C, c, k)
    return f
def noi(*fs):
    def f(*a):
        C = a[0]
        for g in fs: C = g(C, *a[1:])
        return C
    return f
def soi(c, a, b, w=.05): return lambda C, T, s, P, A: mix(C, c, band(s, a, b, w) * sm(T, .22, .3))
CON = {}
def con(f): CON[f.__name__] = f; return f
def reg(k, **o): CON[k] = lambda M: ca(M, **o)
L9 = (.5, 1, .8, .55, .35)
reg('caro', L=.50, H=.28, lung='#46603C', hong='#7C9658', bung='#F1E6BC', vay='#5A4B33', duoi='tron', lungvay=(.26, .88, (.55, .7, .75, 1, .9, .6)), hau=(.58, .88, (.5, .8, 1, .7)), hoa=soc((.42, .54, .66, .78), '#3C4A2E', .018, -.4), iris='#D8572E')
reg('cachep', L=.66, H=.30, lung='#A8641F', hong='#E39A3C', bung='#FFEFC4', vay='#C7512B', dl=.24, dh=.40, rau=1, lungvay=(.30, .76, (1, .85, .62, .5, .4)))
reg('catre', L=.72, H=.22, W=.17, kind='tre', lung='#3E4450', hong='#5E6672', bung='#DAD8CF', vay='#343843', duoi='tron', dl=.15, lungvay=(.30, .95, (.5, .55, .55, .5, .4), .3), hau=(.52, .95, (.5, .55, .5, .4), .3), rau=3, mat=(.10, .55, .020), hoa=dom(4, 26, '#2F343E', .016))
reg('caloc', L=.80, H=.20, W=.15, kind='dai', lung='#3A2F26', hong='#7A6242', bung='#EFE3C2', vay='#4A3B2C', duoi='tron', dl=.16, lungvay=(.28, .94, (.5, .7, .75, .7, .6), .4), hau=(.52, .92, (.5, .65, .6, .5), .4), hoa=noi(soc((.36, .46, .56, .66, .76, .86), '#2B231C', .026, -.5), dom(2, 20, '#2B231C', .014)), mat=(.09, .55, .024))
@con
def cakoi(M):
    def h(C, T, s, P, A): x, z = P[..., 0] * 9, P[..., 2] * 9; k = sm(np.sin(x * 1.25 + 1.0 + .7 * np.sin(A * 2)) + .35 * np.sin(x * 2.3 + z), .05, .30) * sm(s, -.15, .2); return mix(C, '#F0762A', k)
    ca(M, L=.68, H=.28, W=.19, lung='#FFF6E4', hong='#FFFDF6', bung='#FFFFFF', vay='#FFE9C8', dl=.28, dh=.44, rau=1, hoa=h, nguc=.22, iris='#3A3340')
reg('canuc', L=.62, H=.18, kind='thon', lung='#2C5688', hong='#8FB3D2', bung='#FBFCFC', vay='#5C7FA3', duoi='liem', dl=.16, dh=.34, lungvay=((.28, .46, (1, .7, .3)), (.60, .86, (.7, .4, .25))), hau=(.62, .86, (.7, .4, .25)), hoa=soi('#E8C95A', .10, .22))
reg('cabong', L=.44, H=.20, W=.16, kind='tre', lung='#B98D52', hong='#E3C288', bung='#FFF6DD', vay='#D7AE6C', duoi='tron', dl=.15, lungvay=((.26, .46, (1, .9, .5)), (.52, .92, (.9, .95, .8, .6))), hau=(.54, .9, (.7, .8, .6)), nguc=.20, hoa=noi(soc((.34, .50, .66, .82), '#A87A42', .030, -.3), dom(7, 22, '#8C6434', .012)), mat=(.11, .80, .034))
reg('cathu', L=.84, H=.20, kind='thon', lung='#31506F', hong='#A9BDCE', bung='#FFFFFF', vay='#41607E', duoi='liem', dl=.17, dh=.36, lungvay=((.26, .54, (1, .7, .55, .5)), (.60, .70, (1.2, .3), .8), (.74, .92, (.25, .3, .25, .2))), hau=((.62, .72, (1.1, .3), .8), (.76, .92, (.25, .3, .2))), hoa=soc([.34 + i * .055 for i in range(10)], '#3E5C7A', .009, -.35), nguc=.12)
@con
def muc(M):
    def c(t, a, P): return mix(mix('#F9C9C4', '#E9857F', sm(np.sin(a), -.3, .9)), '#B9504F', .55 * (np.sin(t * 46 + 3 * np.sin(a * 3)) * np.sin(a * 5 + t * 20) > .62) * (R > 3))
    tube(M, [(-.44, 0, 0), (-.34, 0, 0), (-.20, 0, 0), (-.04, 0, 0), (.08, 0, 0)], [.006, .055, .098, .112, .098], c, seg=14, n=12); tube(M, [(.06, 0, 0), (.13, 0, 0), (.19, 0, 0)], [.070, .078, .062], c, seg=12, n=5)
    for z in S2:
        fin(M, [(-.43, 0, z * .004), (-.32, .0, z * .05), (-.18, 0, z * .088)], [(-.45, .0, z * .03), (-.36, .01, z * .20), (-.17, 0, z * .10)], '#F2A09A', rays=8, m=5, th=.012); eye(M, (.135, .012, z * .062), (.15, .15, z), .036, '#F4D98A')
        for i in range(4): a = (i - 1.5) * .42; y, w = math.sin(a) * .05, .030 + .016 * math.cos(a); tube(M, [(.18, y * .7, z * w), (.27, y * 1.5 - .01, z * (w + .03)), (.34, y * 1.9 + .02, z * (w + .026)), (.40, y * 2.1 + .035 * (i % 2 * 2 - 1), z * (w + .05))], [.019, .016, .011, .004], c, seg=6, n=8)
        tube(M, [(.19, 0, z * .015), (.34, -.03, z * .03), (.48, .01, z * .05), (.53, .03, z * .05)], [.011, .008, .009, .004], c, seg=6, n=8); ell(M, (.535, .035, z * .05), (.040, .018, .020), '#E9857F', (0, 0, .4), 8, 6)
@con
def caduoi(M): # nhìn nghiêng hơi từ trên xuống
    n, m = N(15), N(20); u = np.linspace(-1, 1, n); v = np.linspace(0, 1, m); U, W = np.meshgrid(u, v, indexing='ij'); g = np.abs(U); xf = .30 - .30 * g ** 1.5; xb = -.26 + .22 * g ** 1.3; x = xf * (1 - W) + xb * W; z = U * .43; b = np.sqrt(np.clip(np.sin(W * pi), 0, 1)) * (1 - g ** 1.7); y = .075 * b + .09 * g ** 2 * np.sin(1.2)
    k = .5 + .5 * np.sin(x * 34) * np.sin(z * 30); C = mix(mix('#6E7FA0', '#4D5B7C', b), '#A9C4E0', (sm(k, .80, .92) if R > 3 else 0 * k)); F = quads(n, m, False); M.add(np.stack([x, y, z], -1), F[:, ::-1], C.reshape(-1, 3)); M.add(np.stack([x, y - .10 * b - .004, z], -1), F, hx('#F2F0EA') * np.ones((n * m, 3)))
    tube(M, [(-.20, .01, 0), (-.40, .0, 0), (-.58, .03, 0), (-.74, .09, 0)], [.030, .016, .010, .003], '#4D5B7C', seg=7, n=9); tube(M, [(-.42, .01, 0), (-.48, .055, 0)], [.008, .002], '#EFE8D8', seg=5, n=3)
    for z in S2: ell(M, (.17, .075, z * .075), (.040, .032, .032), '#5B6A8C', seg=9, ring=6); eye(M, (.185, .090, z * .086), (.35, .35, z), .025, '#F0D27A')
reg('camu', L=.74, H=.34, W=.22, kind='bep', lung='#B0382F', hong='#DB6A4E', bung='#FBDCC0', vay='#9C3430', duoi='tron', lungvay=(.26, .86, (.6, .75, .7, .9, .95, .7)), hau=(.64, .84, (.6, 1, .7)), hoa=dom(11, 46, '#FFE3C2', .015, -.6), mat=(.17, .55, .036), nguc=.2)
@con
def catrang(M):
    FL['trang'] = ([.30, .70, .94, 1.04, 1.04, .98, .88, .72, .5], [.30, .70, .94, 1.04, 1.04, .98, .88, .72, .5], [.5, .9, 1, .96, .84, .66, .46, .30, .2])
    def h(C, T, s, P, A): d = np.hypot(P[..., 0] * 1.05, P[..., 1]); C = mix(C, '#F6D98A', .55 * (1 - sm(d, .05, .22))); k = 0 * d
    def h(C, T, s, P, A):
        k = 0 * T
        for x, y, r in ((.02, .10, .045), (-.10, -.04, .06), (.06, -.12, .035), (-.16, .13, .03)): k = np.maximum(k, 1 - sm(np.hypot(P[..., 0] - x, P[..., 1] - y), r * .7, r * 1.1))
        return mix(C, '#E4D3A4', k * .8)
    ca(M, L=.58, H=.56, W=.17, kind='trang', lung='#E9DDB6', hong='#FBF4DA', bung='#FFFFFF', vay='#D9C78F', duoi=None, lungvay=(.76, .93, (.5, 1.1, .6), .35), hau=(.76, .93, (.5, 1.1, .6), .35), nguc=.12, mat=(.15, .25, .036), hoa=h, seg=20)
    fin(M, [(-.24, .17, 0), (-.285, 0, 0), (-.24, -.17, 0)], [(-.28, .20, 0), (-.35, .10, 0), (-.345, 0, 0), (-.35, -.10, 0), (-.28, -.20, 0)], '#D9C78F', rays=10, m=3)
reg('cadiec', L=.48, H=.25, lung='#6E7C80', hong='#B4BFC2', bung='#FFFFFF', vay='#7A868A', dl=.20, dh=.38, lungvay=(.30, .74, (1, .9, .7, .5)))
@con
def cabay(M):
    ca(M, L=.38, H=.13, W=.09, kind='thon', lung='#2F8F98', hong='#62D0CB', bung='#F3FBF4', vay='#F2789A', duoi=None, lungvay=(.46, .62, (1.2, 2.2, 1.4), 1.2), hau=(.56, .68, (.8, 1, .5)), nguc=.11, mat=(.13, .35, .024), hoa=noi(dom(3, 5, '#F2789A', .018, -.3), dom(8, 4, '#F7C548', .013, -.3)))
    def c(u, v): a = np.abs(u - .5) * 2; k = np.sin(v * 15 + np.sin(u * 15) * 1.5); return mix(mix(mix('#F7C548', '#F26A8D', sm(v, .15, .5)), '#7B4FC0', sm(v, .72, .95)), '#3A3F73', (sm(k, .72, .9) * sm(v, .3, .4) if R > 3 else 0 * k))
    fin(M, [(-.175, .018, 0), (-.18, 0, 0), (-.175, -.018, 0)], [(-.33, .20, .02), (-.46, .15, -.01), (-.52, .06, .02), (-.50, -.03, -.02), (-.52, -.11, .01), (-.44, -.18, -.01), (-.32, -.19, .02)], c, rays=14, n=17, m=8, wave=.018)
def chinh(M, lung, bung, hoa=None, L=.9, r=.050, vay='#6A5A30'):
    K = [(.44, .05, 0), (.34, .03, .01), (.20, -.03, .03), (.04, -.02, -.02), (-.12, .05, -.03), (-.28, .03, .02), (-.44, -.04, .02)]; rr = [r * .72, r * 1.0, r * 1.05, r, r * .85, r * .6, r * .15]
    def c(t, a, P): s = np.sin(a); C = mix(bung, lung, sm(s, -.45, .15)); return hoa(C, t, a) if hoa else C
    tube(M, K, rr, c, seg=10, n=24); u = np.linspace(.28, 1, 12); P = cur(K, u); q = cur(rr, u)[:, 0]
    for g in S2: fin(M, P + np.stack([0 * u, g * q * .8, 0 * u], 1), P + np.stack([0 * u - .012, g * (q + .030 * np.sin(u * pi) + .010), 0 * u], 1), vay, rays=20, n=20, m=3, th=.006)
    for z in S2: eye(M, (.435, .072, z * r * .55), (.35, .35, z), .016, '#E9C25A'); fin(M, [(.325, .03, z * r * .85), (.30, .02, z * r * .9)], [(.28, .035, z * (r + .035)), (.25, .0, z * (r + .035)), (.27, -.015, z * (r + .015))], vay, rays=4, m=3)
    for z in S2: tube(M, [(.476, .032, 0), (.455, .030, z * r * .5), (.42, .024, z * r * .74)], [.004, .004, .002], '#4A3530', seg=4, n=5)
CON['luon'] = lambda M: chinh(M, '#5E5930', '#E0B95E', lambda C, t, a: mix(C, '#3F3C22', .6 * sm(np.sin(t * 90 + 4 * np.sin(a)) * np.sin(a * 3 + t * 30), .55, .7) * (np.sin(a) > -.2) * (R > 3)))
CON['cachinh'] = lambda M: chinh(M, '#8C7A42', '#F4EBC8', lambda C, t, a: mix(C, '#4A3F22', sm(np.sin(t * 52 + 2 * np.sin(a)) * np.sin(a * 2.0 + t * 17), .30, .45) * sm(np.sin(a), -.35, -.05)), r=.062)
def tom(M, a1, a2, cang, K, rr, seg=10): # thân tôm: các đốt gối lên nhau
    k = 7
    def b(t, a): return .10 * np.abs(np.sin(t * pi * k)) - .05
    def c(t, a, P): return mix(mix('#F7E6D2', a1, sm(np.sin(a), -.7, -.1)), a2, sm(np.abs(np.sin(t * pi * k)), .30, .05) * .9)
    tube(M, K, rr, c, seg=seg, n=22, bump=b)
@con
def tomcang(M):
    tom(M, '#5FA9C9', '#2F6F94', '', [(.18, .02, 0), (.05, .04, 0), (-.10, .035, 0), (-.24, .0, 0), (-.36, -.06, 0)], [.062, .066, .058, .046, .028]); c = lambda t, a, P: mix('#CFE6EE', '#4C93B8', sm(np.sin(a), -.7, 0))
    tube(M, [(.06, .02, 0), (.16, .03, 0), (.27, .035, 0), (.34, .05, 0)], [.070, .074, .056, .020], c, seg=12, n=9); tube(M, [(.30, .075, 0), (.40, .095, 0), (.50, .13, 0)], [.016, .010, .002], '#2F6F94', seg=6, n=6, flat=2.)
    for i, a in enumerate((-.8, -.3, .3, .8)): fin(M, [(-.35, -.055, a * .02), (-.355, -.07, a * .03)], [(-.45, -.07, a * .12), (-.50, -.10, a * .13), (-.44, -.11, a * .09)], '#3E86AC', rays=4, m=4)
    for z in S2:
        tube(M, [(.29, .07, z * .035), (.315, .10, z * .055)], [.010, .010], '#3E86AC', seg=6, n=3); bot(M, (.325, .11, z * .062), .022); tube(M, [(.33, .03, z * .02), (.46, .12, z * .05), (.52, .30, z * .10), (.44, .42, z * .14)], [.005, .004, .003, .0015], '#E2865A', seg=4, n=10)
        tube(M, [(.18, -.03, z * .05), (.26, -.10, z * .10), (.40, -.07, z * .115), (.50, -.03, z * .11)], [.014, .016, .017, .018], '#2F5FA0', seg=7, n=9); [tube(M, [(.50, -.03, z * .11), (.57, -.02 + g * .030, z * .105), (.66, -.005 + g * .006, z * .10)], [.017, .012, .003], '#2F5FA0', seg=6, n=6) for g in S2]
        for i in range(4): x = .17 - i * .05; leg(M, [(x, -.03, z * .045), (x + .02, -.09, z * .11), (x - .01, -.17, z * .12)], .009, '#4C93B8')
        for i in range(4): x = -.06 - i * .065; fin(M, [(x, -.02, z * .025), (x - .03, -.02, z * .025)], [(x - .02, -.085, z * .045), (x - .05, -.08, z * .045)], '#7FBCD6', rays=3, m=3)
reg('cachach', L=.64, H=.12, W=.10, kind='dai', lung='#7E5B2C', hong='#C99C52', bung='#FBEFCB', vay='#B98A48', duoi='tron', dl=.12, dh=.30, lungvay=(.52, .66, (.9, 1, .6)), hau=(.72, .84, (.8, .9, .5)), rau=3, mat=(.10, .6, .015), nguc=.10, hoa=soc([.28 + i * .065 for i in range(11)], '#6B4A22', .015, -.15))
reg('catrich', L=.54, H=.15, kind='thon', lung='#3C6F9E', hong='#C6D8E4', bung='#FFFFFF', vay='#86A6BF', dl=.17, dh=.30, lungvay=(.42, .60, (1.1, .9, .4)), hau=(.72, .88, (.5, .5, .3)), nguc=.11, hoa=lambda C, T, s, P, A: mix(C, '#2C4F72', np.max([1 - sm(np.hypot((T - k) * .54, (s - .25) * .05), .006, .011) for k in np.linspace(.34, .86, 8)], 0)))
@con
def cahe(M):
    def h(C, T, s, P, A):
        for k, w in ((.27, .040), (.55, .048), (.885, .028)): q = T + (.05 * (1 - s ** 2) if k == .55 else 0) * -1; C = mix(C, '#2A2430', band(q, k - w - .018, k + w + .018, .006)); C = mix(C, '#FFFFFF', band(q, k - w, k + w, .006))
        return C
    def f(u, v): return mix(mix('#F47A2C', '#FF9A45', v), '#2A2430', sm(v, .76, .84))
    ca(M, L=.50, H=.25, W=.15, lung='#E8641F', hong='#F9823A', bung='#FFA25C', vay=f, duoi='tron', dl=.16, lungvay=(.28, .84, (.6, .8, .6, .95, .7)), hau=(.62, .82, (.6, 1, .6)), nguc=.17, hoa=h, cuts=(.212, .23, .31, .328, .484, .50, .598, .616, .84, .857, .913, .93), iris='#F08A3A', n=14)
@con
def canoc(M):
    FL['noc'] = ([.36, .74, 1, 1.06, .98, .80, .54, .34, .26], [.36, .82, 1.1, 1.2, 1.12, .88, .54, .30, .22], [.44, .84, 1.05, 1.08, 1, .78, .48, .26, .18]); B = ca(M, L=.50, H=.36, W=.36, kind='noc', lung='#C79A3E', hong='#EBC867', bung='#FFFFFF', vay='#F2B84A', duoi='quat', dl=.14, dh=.26, lungvay=(.74, .84, (.7, .8, .4)), hau=(.76, .84, (.6, .7, .3)), nguc=.15, mat=(.17, .55, .046), hoa=dom(5, 26, '#8C6424', .020, .15), iris='#5FB8C4', mom=False)
    g = [(t, a) for i, t in enumerate(np.linspace(.27, .80, 8)) for a in np.arange(9) / 9 * 2 * pi + i * .35]
    for t, a in g: p, d = B.pt(t, a), B.no(t, a); tube(M, [p - d * .01, p + d * .018 + [-.008, 0, 0], p + d * .042 + [-.022, 0, 0]], [.011, .006, .001], '#F7EBC4' if math.sin(a) < .2 else '#E0B656', seg=4, n=3, cap=False)
    for g in S2: ell(M, (.243, -.006 + g * .014, 0), (.020, .016, .036), '#F2B5A0', seg=8, ring=5)
reg('cachim', L=.50, H=.44, W=.12, kind=([.24, .56, .86, 1.04, 1.06, .88, .54, .24, .16], [.24, .56, .86, 1.04, 1.06, .88, .54, .24, .16], [.4, .84, 1, .98, .88, .68, .42, .22, .14]), lung='#8FA0AE', hong='#D3DCE3', bung='#FFFFFF', vay='#7C8C9A', duoi='liem', dl=.20, dh=.30, lungvay=(.40, .88, (.5, 1.1, .5, .3, .2), 1.1), hau=(.40, .88, (.5, 1.1, .5, .3, .2), 1.1), nguc=.15, mat=(.15, .22, .034), seg=16)
@con
def cangua(M): # đứng thẳng, mặt về +x
    c = lambda t, a, P: mix(mix('#F9D27A', '#F0A03A', sm(np.sin(a * 1), -.6, .6)), '#C9702A', .55 * sm(np.cos(t * pi * 2 * 15), .55, .9)); b = lambda t, a: .07 * np.cos(t * pi * 2 * 15) + .05 * np.cos(a * 6)
    th = np.linspace(0, 2 * pi * 1.25, 9); sp = [(.005 + (.085 - .0085 * i) * math.sin(q) * 1.0, -.285 - (.085 - .0085 * i) * (1 - math.cos(q)) * .9 + .0, 0) for i, q in enumerate(th)]
    tube(M, [(.04, .205, 0), (-.01, .165, 0), (-.01, .08, 0), (.02, -.01, 0), (.02, -.10, 0), (-.005, -.19, 0)] + sp, [.046, .050, .066, .078, .062, .042, .034, .031, .028, .025, .022, .019, .016, .012, .007], c, seg=10, n=40, bump=b)
    ell(M, (.045, .235, 0), (.070, .060, .050), '#F3AE4A', (0, 0, -.35), 12, 8); tube(M, [(.09, .225, 0), (.15, .195, 0), (.205, .175, 0)], [.028, .019, .022], '#F6BE62', seg=9, n=6); ell(M, (.215, .172, 0), (.010, .016, .016), '#8C4A22', seg=7, ring=4)
    for i in range(5): a = 1.0 + i * .42; tube(M, [(.04 + .05 * math.cos(a), .24 + .05 * math.sin(a), 0), (.03 + .095 * math.cos(a + .1), .25 + .10 * math.sin(a), 0)], [.013, .003], '#E5814C', seg=5, n=3)
    fin(M, [(-.060, .06, 0), (-.055, .0, 0), (-.045, -.05, 0)], [(-.13, .085, 0), (-.155, .02, 0), (-.13, -.05, 0), (-.08, -.085, 0)], '#F7D58C', rays=9, m=4)
    for z in S2: eye(M, (.062, .252, z * .040), (.3, .1, z), .020, '#FFF3C8'); fin(M, [(.0, .215, z * .035), (-.012, .195, z * .038)], [(-.05, .235, z * .055), (-.06, .20, z * .06), (-.045, .18, z * .055)], '#F7D58C', rays=4, m=3)
reg('cangu', L=.86, H=.30, W=.22, kind='thon', lung='#16315C', hong='#6F8FB4', bung='#F8FBFD', vay='#F4C23A', vy='#2A4A78', vay2='#22406C', duoi='liem', dl=.18, dh=.42, lungvay=((.28, .46, (1, .7, .35)), (.52, .64, (1.1, .5), 1.1), (.68, .92, (.20, .24, .2, .16))), hau=((.56, .68, (1.1, .5), 1.1), (.70, .92, (.2, .24, .16))), nguc=.17, mat=(.13, .28, .030))
@con
def cakiem(M):
    ca(M, L=.86, H=.23, W=.17, kind='thon', lung='#26365C', hong='#5B76A0', bung='#F4F7FA', vay='#31456F', duoi='liem', dl=.20, dh=.40, lungvay=((.20, .40, (1.9, 1.7, 1.0, .5), .6), (.84, .92, (.4, .2))), hau=(.64, .76, (.9, .3), 1.), nguc=.16, mat=(.085, .28, .028)); tube(M, [(.37, .006, 0), (.52, .010, 0), (.70, .012, 0), (.86, .014, 0)], [.034, .020, .012, .002], '#31456F', seg=8, n=8, flat=.6)
# ----- đợt sưu tầm thứ hai
reg('catram', L=.78, H=.25, kind='dai', lung='#3E4F3C', hong='#7B8C66', bung='#EFE7C4', vay='#4C5A46', dl=.20, dh=.36, lungvay=(.42, .62, (1.1, .9, .5)), hau=(.68, .82, (.8, .8, .4)))
reg('came', L=.62, H=.32, W=.15, lung='#7F929E', hong='#D2DCE2', bung='#FFFFFF', vay='#90A2AE', dl=.22, dh=.40, lungvay=(.42, .62, (1.1, .8, .4)), hau=(.60, .88, (.9, .7, .5, .3)), mat=(.14, -.02, .030))
reg('cadieu', L=.54, H=.30, W=.16, kind='bep', lung='#D9605A', hong='#F59A88', bung='#FFEBDD', vay='#E77A6E', duoi='quat', dl=.17, lungvay=(.26, .86, (.6, .75, .8, .95, 1.1, .7)), hau=(.62, .84, (.6, 1, .8)), iris='#8C2F2C')
reg('calang', L=.86, H=.22, W=.18, kind='tre', lung='#5B6070', hong='#9096A2', bung='#F3F1EA', vay='#6A6F7F', duoi='che', dl=.20, dh=.34, lungvay=((.30, .44, (1.3, .8, .4)), (.58, .86, (.3, .45, .4))), hau=(.64, .84, (.7, .7, .4)), rau=3, mat=(.10, .62, .020))
reg('cataituong', L=.60, H=.46, W=.20, kind='bep', lung='#6B523A', hong='#B2906A', bung='#F2DFBF', vay='#7C6044', duoi='tron', dl=.15, dh=.26, lungvay=(.34, .88, (.4, .6, .8, 1, .7)), hau=(.44, .9, (.4, .7, .9, 1, .7)), hoa=soc((.38, .50, .62, .74), '#59432E', .018, -.5), nguc=.20, mat=(.16, .35, .032), seg=16)
@con
def baba(M):
    def sh(P, U): P = P.copy(); P[..., 1] *= np.where(U[..., 1] < 0, .35, 1); return P
    def c(U): r = np.hypot(U[..., 0], U[..., 2]); k = np.sin(U[..., 0] * 17) * np.sin(U[..., 2] * 17); return mix(mix(mix('#6F7C4C', '#98A56C', sm(r, .5, .92)), '#4B5733', sm(k, .55, .75) * (1 - sm(r, .7, .82)) * (R > 3)), '#F1E7C4', sm(-U[..., 1], .1, .3))
    ell(M, (-.03, .085, 0), (.27, .125, .225), c, None, 20, 11, sh); tube(M, [(.18, .085, 0), (.27, .11, 0), (.33, .135, 0)], [.050, .044, .048], '#7E8B5A', seg=9, n=6); ell(M, (.365, .145, 0), (.065, .046, .048), '#8B9866', (0, 0, -.1), 11, 7); tube(M, [(.41, .145, 0), (.445, .145, 0)], [.018, .012], '#8B9866', seg=7, n=3); tube(M, [(-.27, .07, 0), (-.34, .06, 0)], [.022, .004], '#7E8B5A', seg=6, n=3)
    for z in S2:
        eye(M, (.38, .168, z * .032), (.35, .5, z), .016, '#E8C95A'); tube(M, [(.425, .125, z * .010), (.39, .118, z * .040)], [.004, .003], '#4B5733', seg=4, n=3)
        for x, d in ((.13, 1), (-.17, -1)): tube(M, [(x, .06, z * .15), (x + d * .05, .045, z * .25), (x + d * .11, .018, z * .29)], [.046, .040, .034], '#7E8B5A', seg=8, n=6, flat=.7); [tube(M, [(x + d * .12, .015, z * (.29 + (i - 1) * .025)), (x + d * .165, .006, z * (.30 + (i - 1) * .035))], [.008, .002], '#F1E7C4', seg=4, n=2) for i in range(3)]
@con
def cachuon(M):
    ca(M, L=.62, H=.16, W=.12, kind='thon', lung='#2C5594', hong='#8FB4DC', bung='#FFFFFF', vay='#5E86B8', duoi='liem', dl=.18, dh=.34, lungvay=(.66, .86, (.8, .5, .3)), hau=(.68, .86, (.7, .4, .2)), nguc=None, mat=(.12, .35, .032))
    for z in S2: fin(M, [(.12, .03, z * .045), (.05, .025, z * .05), (.0, .01, z * .05)], [(-.02, .17, z * .36), (-.16, .15, z * .38), (-.24, .09, z * .28), (-.20, .03, z * .13)], lambda u, v: mix(mix('#5B8CC8', '#BFE0F4', sm(v, .1, .7)), '#3E6CA8', .8 * sm(np.cos(u * 2 * pi * 9), .6, .9) * (R > 3)), rays=9, n=12, m=6, th=.007)
reg('cabop', L=.92, H=.21, W=.17, kind='dai', lung='#37424E', hong='#6B7884', bung='#FFFFFF', vay='#333D48', duoi='che', dl=.20, dh=.38, lungvay=(.46, .86, (1.1, .7, .5, .35)), hau=(.56, .86, (.9, .6, .35)), hoa=soi('#F0F3F2', .02, .16), mat=(.09, .3, .022))
reg('cahong', L=.66, H=.32, W=.18, kind='bep', lung='#C23F3A', hong='#EC7A66', bung='#FFE6D8', vay='#D4554A', duoi='che', dl=.20, dh=.36, lungvay=(.26, .84, (.7, .95, .8, .7, .7, .5)), hau=(.62, .82, (.8, .9, .5)), iris='#F4D45A')
@con
def cabuom(M):
    def h(C, T, s, P, A):
        C = mix(C, '#FFFFFF', 1 - sm(T, .22, .30)); C = mix(C, '#241F2E', band(T, .135, .195, .012)); k = P[..., 0] + P[..., 1] * .75; C = mix(C, '#E98A1E', .65 * sm(np.sin(k * 75), .5, .8) * sm(T, .34, .42) * (R > 3)); C = mix(C, '#241F2E', 1 - sm(np.hypot(P[..., 0] + .10, P[..., 1] - .085), .030, .040)); return C
    ca(M, L=.46, H=.40, W=.12, kind=([.12, .34, .80, 1.04, 1.08, .96, .70, .34, .18], [.12, .32, .76, 1, 1.04, .92, .66, .32, .16], [.24, .6, .94, 1, .9, .7, .46, .26, .16]), lung='#F6BE2C', hong='#FFD54A', bung='#FFE88E', vay='#F2A71E', vay2='#FFD54A', duoi='quat', dl=.12, dh=.20, lungvay=(.34, .90, (.5, .55, .6, .8, .8)), hau=(.48, .90, (.4, .7, .9, .7)), hoa=h, cuts=(.135, .195), mat=(.165, .18, .030), iris='#241F2E', seg=16); tube(M, [(.20, -.005, 0), (.27, -.012, 0)], [.026, .013], '#FFFFFF', seg=8, n=4)
def nham(M, L, H, W, lung, hong, hoa=None, **o):
    return ca(M, L=L, H=H, W=W, kind='map', lung=lung, hong=hong, bung='#FFFFFF', vay=lung, duoi='map', dl=.20, dh=.40, lungvay=((.38, .50, (1.5, .9, .1), .7), (.80, .86, (.4, .1), .8)), hau=(.78, .84, (.35, .1), .8), nguc=.20, hoa=hoa, mat=o.pop('mat', (.14, .25, .020)), iris='#C9D6DE', mang=False, **o)
def kemang(M, B, c): # năm khe mang
    for z in S2:
        for i in range(4): q = np.linspace(-.35, .45, 5); t = .27 + i * .022; P = np.array([B.pt(t, a if z > 0 else pi - a) for a in q]); tube(M, P * [1, 1, 1.01], [.002, .004, .002], c, seg=4, n=5)
@con
def canham(M):
    B = nham(M, .94, .22, .18, '#66788A', '#A3B3C0', mom=False, mat=(.5, .0, .001)); kemang(M, B, '#3E4D5C'); K = [(.40, .012, -.27), (.44, .016, -.16), (.455, .018, 0), (.44, .016, .16), (.40, .012, .27)]
    tube(M, K, [.046, .056, .062, .056, .046], lambda t, a, P: mix('#8496A5', '#FFFFFF', 1 - sm(P[..., 1], -.02, .005)), seg=10, n=14, flat=.46)
    for z in S2: eye(M, (.405, .014, z * .292), (.25, .1, z), .024, '#E9C25A')
    tube(M, [(.37, -.045, -.05), (.395, -.050, 0), (.37, -.045, .05)], [.004, .006, .004], '#5A3238', seg=5, n=6)
@con
def camapvoi(M):
    def h(C, T, s, P, A): x, z = P[..., 0] / .062, A * .13 / .05; k = np.hypot(x % 1 - .5, (z + .5 * (np.floor(x) % 2)) % 1 - .5); return mix(C, '#F2F7FA', (1 - sm(k, .20, .28)) * sm(s, -.05, .15) * (1 if R > 3 else .55))
    B = nham(M, 1.0, .30, .26, '#35526C', '#56758F', hoa=h, mat=(.06, .10, .018), mom=False, n=26, seg=18); kemang(M, B, '#22384C'); tube(M, [(.462, -.03, -.085), (.497, -.02, 0), (.462, -.03, .085)], [.006, .010, .006], '#3A2A34', seg=5, n=8)
@con
def calongden(M):
    FL['den'] = ([.50, .86, 1.02, 1.06, .98, .80, .54, .32, .24], [.56, 1.0, 1.16, 1.14, 1.0, .78, .5, .28, .2], [.6, .96, 1.06, 1.02, .9, .7, .46, .26, .18]); B = ca(M, L=.50, H=.36, W=.27, kind='den', lung='#2E2640', hong='#4B3F66', bung='#7A6A98', vay='#7C68A8', duoi='tron', dl=.15, dh=.28, lungvay=(.70, .86, (.7, .9, .6)), hau=(.72, .86, (.6, .8, .5)), nguc=.13, mat=(.20, .62, .030), iris='#8FE8D8', mom=False, mang=False)
    q = np.linspace(-1, 1, 9); K = [(.232 - .085 * k * k, -.035 - .030 * (1 - k * k), .112 * k) for k in q]; tube(M, K, [.010, .016, .018, .016, .010], '#1A1426', seg=7, n=12)
    for i, k in enumerate(np.linspace(-.85, .85, 9)): p = np.array([.236 - .085 * k * k, -.035 - .030 * (1 - k * k), .114 * k]); d = 1 if i % 2 else -1; tube(M, [p + [0, -d * .012, 0], p + [.006, d * .042, 0]], [.009, .001], '#FFF8E4', seg=5, n=3, cap=False)
    tube(M, [(.06, .17, 0), (.10, .28, 0), (.19, .34, 0), (.28, .31, 0), (.30, .25, 0)], [.012, .009, .007, .006, .005], '#4B3F66', seg=6, n=12); ell(M, (.302, .222, 0), (.040, .042, .040), lambda U: mix('#FFE07A', '#FFFCE8', sm(U[..., 1], -.5, .6)), seg=11, ring=8)
@con
def cabohom(M):
    n, m = N(14), N(20); t = np.linspace(0, 1, n); X = .20 - .40 * t; h = np.array([.45, .80, .95, 1, 1, .98, .9, .6]); q = cur(h, t)[:, 0]; a = np.arange(m) / m * 2 * pi; ca_, sa = np.cos(a), np.sin(a); p = .55; sq = np.stack([np.sign(sa) * np.abs(sa) ** p, np.sign(ca_) * np.abs(ca_) ** p], -1); P = np.zeros((n, m, 3)); P[..., 0] = X[:, None]; P[..., 1] = sq[:, 0] * q[:, None] * .145; P[..., 2] = sq[:, 1] * q[:, None] * .125
    u, v = P[..., 0] / .078, (P[..., 1] + P[..., 2] * .9) / .075; k = np.hypot((u + .5 * (np.floor(v) % 2)) % 1 - .5, v % 1 - .5); C = mix(mix('#FFE483', '#F7C52E', sm(P[..., 1], -.12, .05)), '#2C2F4A', (1 - sm(k, .17, .25)) * (1 if R > 3 else .7)); closed(M, P, C)
    ell(M, (.215, -.03, 0), (.040, .038, .045), '#F4A63C', seg=10, ring=6); [ell(M, (.248, -.03 + g * .011, 0), (.013, .011, .026), '#E88A5A', seg=8, ring=4) for g in S2]; tube(M, [(-.19, 0, 0), (-.25, 0, 0)], [.055, .030], '#F7C52E', seg=9, n=4); fin(M, [(-.25, .026, 0), (-.255, 0, 0), (-.25, -.026, 0)], [(-.34, .075, 0), (-.37, .03, 0), (-.37, -.03, 0), (-.34, -.075, 0)], '#F4A63C', rays=7, m=4)
    fin(M, [(-.10, .135, 0), (-.16, .12, 0)], [(-.15, .205, 0), (-.20, .19, 0), (-.21, .15, 0)], '#F4A63C', rays=4, m=4); fin(M, [(-.12, -.13, 0), (-.17, -.11, 0)], [(-.17, -.19, 0), (-.21, -.17, 0), (-.215, -.13, 0)], '#F4A63C', rays=4, m=4)
    for z in S2: eye(M, (.13, .055, z * .112), (.3, .15, z), .036, '#8FD8E8'); fin(M, [(.045, -.01, z * .12), (.03, -.05, z * .12)], [(-.04, .02, z * .19), (-.06, -.03, z * .20), (-.03, -.07, z * .18)], '#F4A63C', rays=5, m=4)
