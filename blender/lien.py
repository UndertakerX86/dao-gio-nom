# Khối liền: hình mô tả bằng khoảng cách (âm là bên trong), các khối tan vào nhau rồi mới đúc thành lưới. Cắt màu đúng đường ranh nên nét.
import bpy, math, numpy as np, openvdb
from khoi import rot, hx, nrm, cur, frames
pi = math.pi; A = np.array
def E(c, r, ro=None): # bầu dục
    c, r, M = A(c, float), A(r, float), rot(ro) if ro else None
    def f(P):
        q = P - c; q = q @ M if M is not None else q; a = np.linalg.norm(q / r, axis=1); return a * (a - 1) / np.maximum(np.linalg.norm(q / r ** 2, axis=1), 1e-9)
    return f
def Ca(a, b, ra, rb, fl=(1, 1, 1)): # thanh tròn đầu, to ở a nhỏ ở b; fl: ép dẹt từng chiều quanh a
    a, b, fl = A(a, float), A(b, float), A(fl, float); u = (b - a) / fl
    def f(P):
        q = (P - a) / fl; h = np.clip(q @ u / (u @ u), 0, 1); return (np.linalg.norm(q - h[:, None] * u, axis=1) - ra - (rb - ra) * h) * fl.min()
    return f
def mn(a, b, k): h = np.maximum(k - np.abs(a - b), 0) / k; return np.minimum(a, b) - h * h * k * .25
def U(k, *fs):
    def f(P):
        d = fs[0](P)
        for g in fs[1:]: d = mn(d, g(P), k)
        return d
    return f
def tru(k, a, b): return lambda P: -mn(-a(P), b(P), k) # a khoét đi b
def giao(k, a, b): return lambda P: -mn(-a(P), -b(P), k)
def xoay(prof, y0, y1): # áo: thân tròn xoay, prof: bán kính theo chiều cao
    Y = np.linspace(y0, y1, len(prof)); prof = A(prof, float)
    return lambda P: -mn(-(np.hypot(P[:, 0], P[:, 2]) - cur(prof, (P[:, 1] - y0) / (y1 - y0))[:, 0]) * .93, -np.maximum(y0 - P[:, 1], P[:, 1] - y1), .035)
def grad(f, P, e=2e-3):
    g = np.stack([f(P + A(d) * e) - f(P - A(d) * e) for d in np.eye(3)], 1) / (2 * e); return g
def mesh(f, lo, hi, n, h=.013): # đúc, giảm mặt còn n, rồi kéo đỉnh về đúng mặt cong
    lo, hi = A(lo, float), A(hi, float); k = np.ceil((hi - lo) / h).astype(int) + 1; ax = [lo[i] + np.arange(k[i]) * h for i in range(3)]; P = np.stack(np.meshgrid(*ax, indexing='ij'), -1).reshape(-1, 3)
    d = np.concatenate([f(q) for q in np.array_split(P, max(1, len(P) // 200000))]).reshape(k); g = openvdb.FloatGrid(1.); g.copyFromArray(np.clip(d / h, -3, 3).astype(np.float32)); V, T, Q = g.convertToPolygons(0., 0.); V = V * h + lo; F = np.concatenate([T.astype(int).reshape(-1, 3), Q[:, [0, 1, 2]].astype(int), Q[:, [0, 2, 3]].astype(int)])
    me = bpy.data.meshes.new('t'); me.from_pydata(V.tolist(), [], F.tolist()); o = bpy.data.objects.new('t', me); bpy.context.scene.collection.objects.link(o); m = o.modifiers.new('d', 'DECIMATE'); m.ratio = min(1, n / len(F)); m.use_collapse_triangulate = True; e = o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); V = np.zeros(len(e.vertices) * 3); e.vertices.foreach_get('co', V); V = V.reshape(-1, 3); e.calc_loop_triangles(); F = np.zeros(len(e.loop_triangles) * 3, int); e.loop_triangles.foreach_get('vertices', F); F = F.reshape(-1, 3); bpy.data.objects.remove(o); bpy.data.meshes.remove(me)
    for _ in range(4): g = grad(f, V); V = V - g * np.clip(f(V) / np.maximum((g * g).sum(1), .2), -h, h)[:, None]
    q = V[F]; w = np.einsum('ij,ij->i', np.cross(q[:, 1] - q[:, 0], q[:, 2] - q[:, 0]), grad(f, q.mean(1))); F = np.where((np.median(w) < 0), F[:, ::-1], F) if True else F
    return V, F
def son(f, V, F, nen, vung=()): # tô: nen là màu hoặc hàm(V); vung: [(trường dương là bên trong, màu)]; nhiều trường thì phải nằm trong tất cả, cắt lần lượt nên sọc mảnh vẫn nét
    V, F, nhan, mau, khoa = V.copy(), F, np.zeros(len(F), int), [nen], np.zeros(len(V), bool)
    for gs, c in vung:
        trong = np.ones(len(F), bool)
        for g in gs if isinstance(gs, tuple) else (gs,):
            s = g(V); L = np.linalg.norm(V[F[:, 0]] - V[F[:, 1]], axis=1).mean(); gr = grad(g, V); nn = nrm(grad(f, V)); gr = gr - nn * (gr * nn).sum(1, keepdims=True); q = (gr * gr).sum(1); gan = (np.abs(s) < .3 * L * np.sqrt(q)) & (q > 1e-4); keo = gan & ~khoa; V[keo] -= gr[keo] * (s[keo] / q[keo])[:, None]; s = g(V); s[gan & (np.abs(s) < .08 * L) | keo] = 0; khoa |= s == 0
            dau = np.sign(np.where(np.abs(s) < 1e-7, 0, s)).astype(int); z = dau[F]; cat = trong & (z.max(1) > 0) & (z.min(1) < 0); cache, VV = {}, []
            for t in F[cat]:
                for x in range(3):
                    i, j = sorted((t[x], t[(x + 1) % 3]))
                    if dau[i] * dau[j] < 0 and (i, j) not in cache: k = s[i] / (s[i] - s[j]); cache[i, j] = len(V) + len(VV); VV.append(V[i] * (1 - k) + V[j] * k)
            if VV: # đỉnh mới: kéo về đúng mặt và đúng ranh
                W = A(VV)
                for _ in range(2): W = W - grad(f, W) * f(W)[:, None]; gr = grad(g, W); nn = nrm(grad(f, W)); gr = gr - nn * (gr * nn).sum(1, keepdims=True); q = (gr * gr).sum(1); W = W - gr * np.clip(g(W) / np.maximum(q, .05), -.2 * L, .2 * L)[:, None]
                V = np.concatenate([V, W]); dau = np.concatenate([dau, np.zeros(len(W), int)]); khoa = np.concatenate([khoa, np.ones(len(W), bool)])
            FF, NN, TT = [], [], []
            for t, n, tr in zip(F, nhan, trong):
                e = [cache.get((min(t[x], t[(x + 1) % 3]), max(t[x], t[(x + 1) % 3]))) for x in range(3)]
                if e == [None] * 3: FF.append(t); NN.append(n); TT.append(tr and dau[t].sum() > 0 or tr and not dau[t].any() and g(V[t].mean(0)[None])[0] > 0); continue
                vong = [w for x in range(3) for w in (t[x], e[x]) if w is not None]; ms = [(1, [w for w in vong if dau[w] >= 0]), (-1, [w for w in vong if dau[w] <= 0])] if tr and dau[t].max() > 0 and dau[t].min() < 0 else [(0, vong)]
                for m, p in ms:
                    k = next(x for x, w in enumerate(p) if w in e); p = p[k:] + p[:k]; FF += [[p[0], p[x], p[x + 1]] for x in range(1, len(p) - 1)]; NN += [n] * (len(p) - 2); TT += [m > 0 or m == 0 and tr and dau[t].sum() > 0] * (len(p) - 2)
            F, nhan, trong = A(FF), A(NN), A(TT, bool)
        nhan[trong] = len(mau); mau.append(c)
    VS, FS, CS, n = [], [], [], 0
    for m, c in enumerate(mau):
        if (nhan == m).any(): u, iv = np.unique(F[nhan == m], return_inverse=True); VS.append(V[u]); FS.append(iv.reshape(-1, 3) + n); CS.append(np.clip(np.broadcast_to(c(V[u]) if callable(c) else hx(c), (len(u), 3)), 0, 1)); n += len(u)
    V = np.concatenate(VS); return V, np.concatenate(FS), np.concatenate(CS), nrm(grad(f, V))
def cham(f, O, d, xa=.7): # chiếu điểm xuống mặt theo hướng d (nhìn từ ngoài vào)
    d = nrm(d); O = A(O, float); t = np.linspace(xa, -xa, 90); D = np.stack([f(O + d * k) for k in t], 1); i = np.argmax(D < 0, 1); i = np.where((D < 0).any(1), np.maximum(i, 1), len(t) // 2); a, b = t[i - 1], t[i]
    for _ in range(18): m = (a + b) / 2; s = f(O + d * m[:, None]) < 0; a, b = np.where(s, a, m), np.where(s, m, b)
    return O + d * b[:, None]
def mieng(f, c, w, h, col, lift=.004, turn=0., d=(0, 0, 1), nu=18, vong=2, la=0., tan=None): # miếng vẽ ôm sát mặt: tròn, hoặc nhọn hai đầu (la)
    d = nrm(A(d, float)); a = nrm(np.cross([0, 1., 0], d)); b = np.cross(d, a); th = np.arange(nu) / nu * 2 * pi; r = np.linspace(0, 1, vong + 1)[1:]; x = np.cos(th) * (1 - la * np.abs(np.sin(th)) ** 1.6) * w / 2; y = np.sin(th) * h / 2
    Q = np.concatenate([[[0, 0]], *[np.stack([x, y], 1) * k for k in r]]); c_, s_ = math.cos(turn), math.sin(turn); O = A(c, float) + np.outer(Q[:, 0] * c_ - Q[:, 1] * s_, a) + np.outer(Q[:, 0] * s_ + Q[:, 1] * c_, b); P = cham(f, O, d); n = nrm(grad(f, P)); k = np.concatenate([[0], np.repeat(r, nu)])
    j = np.arange(nu); j2 = (j + 1) % nu; F = [np.stack([0 * j, 1 + j, 1 + j2], 1)]
    for v in range(vong - 1): p, q = 1 + v * nu, 1 + (v + 1) * nu; F += [np.stack([p + j, q + j, q + j2], 1), np.stack([p + j, q + j2, p + j2], 1)]
    C = np.repeat(hx(col)[None], len(P), 0); C = C if tan is None else C + (hx(tan) - C) * (k ** 2)[:, None]; return P + n * lift, np.concatenate(F), C, n
def net(f, pts, r, col, lift=.005, d=(0, 0, 1), n=14): # nét mực theo đường, hai đầu thon
    d = nrm(A(d, float)); P = cham(f, cur(pts, np.linspace(0, 1, n)), d); N = nrm(grad(f, P)); T = nrm(np.gradient(P, axis=0)); S = np.cross(N, T); w = r * (.45 + .55 * np.sin(np.linspace(.08, .92, n) * pi) ** .5)[:, None]; V = np.stack([P + S * w, P - S * w], 1).reshape(-1, 3) + np.repeat(N, 2, 0) * lift; i = np.arange(n - 1) * 2; F = np.concatenate([np.stack([i, i + 1, i + 2], 1), np.stack([i + 1, i + 3, i + 2], 1)]); q = V[F[len(F) // 2]]
    if np.cross(q[1] - q[0], q[2] - q[0]) @ N[n // 2] < 0: F = F[:, ::-1]
    return V, F, np.repeat(hx(col)[None], len(V), 0), np.repeat(N, 2, 0)
def phap(V, F): # pháp tuyến trung bình cho lưới thường, đỉnh trùng chỗ thì gộp
    _, iv = np.unique(np.round(V, 5), axis=0, return_inverse=True); iv = iv.ravel(); q = V[F]; w = np.cross(q[:, 1] - q[:, 0], q[:, 2] - q[:, 0]); n = np.zeros((iv.max() + 1, 3))
    for k in range(3): np.add.at(n, iv[F[:, k]], w)
    return nrm(n[iv])
def ong(K, r, doan, seg=10, n=16, flat=1.): # ống nhiều khúc màu, ranh màu sắc nét. doan: [(t kết thúc, màu)]
    K = A(K, float); t = np.unique(np.concatenate([np.linspace(0, 1, n), [e for e, _ in doan]])); P = cur(K, t); rr = cur(np.atleast_1d(r), t)[:, 0]; T, X, Y = frames(P); th = np.arange(seg) / seg * 2 * pi; ring = lambda p, x, y, q: p + q * (np.cos(th)[:, None] * x + flat * np.sin(th)[:, None] * y); V, F, C = [], [], []; k = 0; dau = 0.
    def them(R, c):
        nonlocal k
        m = len(R); V.append(np.concatenate(R)); C.append(np.repeat(hx(c)[None], m * seg, 0)); j = np.arange(seg); j2 = (j + 1) % seg
        for i in range(m - 1): p, q = k + i * seg, k + (i + 1) * seg; F.extend([np.stack([p + j, p + j2, q + j], 1), np.stack([p + j2, q + j2, q + j], 1)])
        k += m * seg
    for idx, (e, c) in enumerate(doan):
        s = [i for i in range(len(t)) if dau - 1e-9 <= t[i] <= e + 1e-9]; R = [ring(P[i], X[i], Y[i], rr[i]) for i in s]; w = [0, .5, .85]
        if idx == 0: R = [ring(P[0] - T[0] * rr[0] * math.cos(math.asin(v)) * .9, X[0], Y[0], rr[0] * v + 1e-4) for v in w] + R
        if idx == len(doan) - 1: R += [ring(P[-1] + T[-1] * rr[-1] * math.cos(math.asin(v)) * .9, X[-1], Y[-1], rr[-1] * v + 1e-4) for v in w[::-1]]
        them(R, c); dau = e
    V, F, C = np.concatenate(V), np.concatenate(F), np.concatenate(C); N = phap(V, F); m = V[F].mean(1); i = np.argmin(np.abs(t[:, None] - .5), 0)[0]; near = np.argmin(np.linalg.norm(m - P[i], axis=1)); q = V[F[near]]
    if np.cross(q[1] - q[0], q[2] - q[0]) @ (m[near] - P[i]) < 0: F = F[:, ::-1]; N = -N
    return V, F, C, N
