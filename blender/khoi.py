# Khối dựng hình chung. Toạ độ theo game: x phải, y lên, z ra trước. R = độ mịn (1: bản trong game, 5: bản chụp ảnh)
import numpy as np, math
R = 1.0
def setR(r):
    global R; R = r
pi = math.pi
def hx(c): return np.array([int(c[i:i+2], 16) / 255 for i in (1, 3, 5)]) if isinstance(c, str) else np.asarray(c, float)
def mix(a, b, k):
    a, b = hx(a), hx(b); k = np.asarray(k, float)[..., None]; return a * (1 - k) + b * k
def sm(x, a, b): # 0 -> 1 khi x đi từ a tới b
    t = np.clip((np.asarray(x, float) - a) / (b - a + 1e-12), 0, 1); return t * t * (3 - 2 * t)
def band(x, a, b, s=.015): return sm(x, a - s, a + s) * (1 - sm(x, b - s, b + s))
def nrm(v): v = np.asarray(v, float); return v / (np.linalg.norm(v, axis=-1, keepdims=True) + 1e-12)
def rot(r): # giống game: quay z, rồi x, rồi y
    a, b, c = r; cx, sx, cy, sy, cz, sz = math.cos(a), math.sin(a), math.cos(b), math.sin(b), math.cos(c), math.sin(c)
    return np.array([[cy, 0, sy], [0, 1, 0], [-sy, 0, cy]]) @ np.array([[1, 0, 0], [0, cx, -sx], [0, sx, cx]]) @ np.array([[cz, -sz, 0], [sz, cz, 0], [0, 0, 1]])
def cur(K, t): # đường cong mượt qua các điểm K (k x d), t trong 0..1
    K = np.asarray(K, float); K = K[:, None] if K.ndim == 1 else K; n = len(K)
    if n == 1: return np.repeat(K, len(t), 0)
    x = np.clip(np.asarray(t, float), 0, 1) * (n - 1); i = np.minimum(x.astype(int), n - 2); f = (x - i)[:, None]
    m = np.gradient(K, axis=0); a, b, ma, mb = K[i], K[i + 1], m[i], m[i + 1]
    return (2*f**3 - 3*f**2 + 1) * a + (f**3 - 2*f**2 + f) * ma + (3*f**2 - 2*f**3) * b + (f**3 - f**2) * mb
class Mau: # gom các mảnh của một con
    def __init__(s): s.V, s.F, s.C, s.n = [], [], [], 0
    def add(s, V, F, C):
        V = np.asarray(V, float).reshape(-1, 3); C = np.broadcast_to(np.asarray(C, float), V.shape); s.V.append(V); s.C.append(np.clip(C, 0, 1)); s.F.append(np.asarray(F, int).reshape(-1, 3) + s.n); s.n += len(V)
    def done(s): return np.concatenate(s.V), np.concatenate(s.F), np.concatenate(s.C)
def quads(n, m, wrap):
    i, j = np.meshgrid(np.arange(n - 1), np.arange(m if wrap else m - 1), indexing='ij'); i, j = i.ravel(), j.ravel(); k = (j + 1) % m
    a, b, c, d = i * m + j, i * m + k, (i + 1) * m + j, (i + 1) * m + k; return np.concatenate([np.stack([a, c, b], 1), np.stack([b, c, d], 1)])
def closed(M, P, C, poles=True): # P: n vòng x m điểm, khép vòng; đầu cuối chụm lại
    n, m, _ = P.shape; V = P.reshape(-1, 3); F = quads(n, m, True); C = np.broadcast_to(C, P.shape).reshape(-1, 3)
    if poles:
        V = np.concatenate([V, P[0].mean(0)[None], P[-1].mean(0)[None]]); C = np.concatenate([C, C[:m].mean(0)[None], C[-m:].mean(0)[None]]); j = np.arange(m); k = (j + 1) % m; a, b = n * m, n * m + 1
        F = np.concatenate([F, np.stack([np.full(m, a), j, k], 1), np.stack([np.full(m, b), (n-1)*m + k, (n-1)*m + j], 1)])
    q = V - V.mean(0); vol = np.einsum('ij,ij->', q[F[:, 0]], np.cross(q[F[:, 1]], q[F[:, 2]]))
    M.add(V, F if vol > 0 else F[:, ::-1], C)
def N(v, lo=3): return max(lo, int(round(v * (R ** .8 if R > 1 else R))))
def ell(M, c, r, col, ro=None, seg=12, ring=8, warp=None): # khối bầu dục; col là màu hoặc hàm(điểm trên cầu đơn vị)
    n, m = N(ring), N(seg, 5); th = (np.arange(n) + .5) / n * pi if n < 5 else np.linspace(.18 * 6 / n, pi - .18 * 6 / n, n); a = np.arange(m) / m * 2 * pi
    U = np.stack([np.sin(th)[:, None] * np.cos(a), np.repeat(np.cos(th)[:, None], m, 1), np.sin(th)[:, None] * np.sin(a)], -1)
    P = U * np.asarray(r, float); P = warp(P, U) if warp else P; P = P @ rot(ro).T if ro else P; closed(M, P + np.asarray(c, float), col(U) if callable(col) else hx(col))
def frames(P):
    T = nrm(np.gradient(P, axis=0)); up = np.array([0, 1., 0]) if abs(T[0][1]) < .92 else np.array([0, 0, 1.]); u = nrm(np.cross(up, T[0])); A = [u]
    for i in range(1, len(P)): v = A[-1] - T[i] * (A[-1] @ T[i]); A.append(nrm(v))
    A = np.array(A); return T, A, np.cross(T, A)
def tube(M, K, r, col, seg=8, n=None, flat=1., cap=True, bump=None): # ống theo đường cong; r: bán kính từng chặng; flat: tỉ lệ bề dày theo chiều đứng
    K = np.asarray(K, float); n = N(n or (len(K) * 2 + 1), 2); m = N(seg, 4); t = np.linspace(0, 1, n); P = cur(K, t); r = np.maximum(cur(np.atleast_1d(r), t)[:, 0], .0008)
    T, A, B = frames(P)
    if cap:
        q = np.linspace(0, 1, 3 if R < 2 else 6)[:-1]; e0 = [(P[0] - T[0] * r[0] * math.cos(x * pi / 2) * .9, r[0] * math.sin(x * pi / 2) + 1e-4) for x in q]; e1 = [(P[-1] + T[-1] * r[-1] * math.cos(x * pi / 2) * .9, r[-1] * math.sin(x * pi / 2) + 1e-4) for x in q[::-1]]
        k0, k1 = len(e0), len(e1); P = np.concatenate([[e[0] for e in e0], P, [e[0] for e in e1]]); r = np.concatenate([[e[1] for e in e0], r, [e[1] for e in e1]]); A = np.concatenate([A[:1].repeat(k0, 0), A, A[-1:].repeat(k1, 0)]); B = np.concatenate([B[:1].repeat(k0, 0), B, B[-1:].repeat(k1, 0)]); t = np.concatenate([np.zeros(k0), t, np.ones(k1)])
    a = np.arange(m) / m * 2 * pi; rr = r[:, None] * (1 + bump(t[:, None], a[None]) if bump else 1); S = P[:, None] + A[:, None] * (rr * np.cos(a))[..., None] + B[:, None] * (rr * np.sin(a) * flat)[..., None]
    closed(M, S, col(t[:, None] + 0 * a, 0 * t[:, None] + a, S) if callable(col) else hx(col))
def fin(M, base, tip, col, rays=7, th=.010, n=None, m=4, wave=0.): # màng có gân: từ đường gốc tới đường mép
    n, m = N(n or max(5, rays + 2)), N(m); u, v = np.linspace(0, 1, n), np.linspace(0, 1, m); b, e = cur(base, u), cur(tip, u); P = b[:, None] * (1 - v)[None, :, None] + e[:, None] * v[None, :, None]
    nn = nrm(np.cross(np.gradient(P, axis=0), np.gradient(P, axis=1))); U, W = np.meshgrid(u, v, indexing='ij'); P = P + nn * (wave * np.sin(U * pi * 3) * W)[..., None]
    h = th * (1 - .85 * W) * (.25 + .75 * np.sin(np.clip(U, .02, .98) * pi)) * (1 + (.45 * np.cos(U * 2 * pi * rays) if R > 1.5 else 0)); C = col(U, W) if callable(col) else hx(col) * (.86 + .14 * np.cos(U * 2 * pi * rays) if R > 1.5 else np.ones_like(U))[..., None] * (.82 + .24 * W)[..., None]
    F = quads(n, m, False)
    M.add(P + nn * h[..., None], F, C.reshape(-1, 3)); M.add(P - nn * h[..., None], F[:, ::-1], C.reshape(-1, 3))
def eye(M, c, d, r, iris='#E9B949', lid='#FFFFFF', pupil='#1C1B28', glint=True): # mắt: con ngươi, tròng, viền; d là hướng nhìn
    d = nrm(d); a = nrm(np.cross([0, 1., 0], d)) if abs(d[1]) < .95 else np.array([1., 0, 0]); b = np.cross(d, a); m = N(10, 8); th = np.array([.12, .40, .62, .625, .86, .865, 1.15, 1.5, 1.9]); cs = [pupil, pupil, pupil, iris, iris, lid, lid, lid, lid]; w = np.arange(m) / m * 2 * pi
    P = np.asarray(c, float) + r * (np.cos(th)[:, None, None] * d + np.sin(th)[:, None, None] * (np.cos(w)[:, None] * a + np.sin(w)[:, None] * b)); closed(M, P, np.stack([hx(q) for q in cs])[:, None] * np.ones((1, m, 1)))
    if glint: ell(M, np.asarray(c) + r * .93 * nrm(d + .32 * b + .22 * np.array([1, 0, 0]) * (abs(d[0]) < .9)), (r * .22,) * 3, '#FFFFFF', seg=6, ring=4)
def bot(M, c, r, k=1.): # mắt hột nhãn của bọ: đen bóng
    ell(M, c, (r, r * 1.12, r * .9), '#1C1B28', seg=9, ring=6); ell(M, np.asarray(c) + np.array([.28, .5, .72]) * r, (r * .27,) * 3, '#FFFFFF', seg=5, ring=4)
def leg(M, pts, r, col, seg=5): tube(M, pts, [r, r * .85, r * .35] if len(pts) == 3 else [r, r * .9, r * .7, r * .3], col, seg=seg, n=len(pts) * 2 - 1)
S2 = (1, -1)
