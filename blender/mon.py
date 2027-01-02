# Đồ nghề dựng đồ vật. x phải, y lên, z ra trước; một ô = 1. Nhóm gN là kiểu bề mặt trong game: g0 lì, g3 men bóng, g4 lá, g5 g6 g7 gỗ có vân dọc theo x y z, g8 vải dệt, g9 kim loại
from nguoi import *
from khoi import quads, frames, cur, mix, sm, hx
from mathutils import Vector
from mathutils.geometry import tessellate_polygon
GO, GOS, GOD, GOV, KEM, TRANG, DO, NGOC, NGOCD, CANA, VANG, CAM, HONG, TIM, DEN, LA, LAS, LAD, NON, SAT, BAC, DA, DAS, DAD, ROM, DONG = '#B5794B', '#D39A64', '#85553A', '#E6BC84', '#FFF4D9', '#FFFFFF', '#E5525B', '#3DA79B', '#2A857D', '#5F8FCB', '#FFD053', '#FF9A3D', '#FFA9BD', '#9A7BE0', '#3A3A48', '#58AE5C', '#7CC667', '#3E8E55', '#A5DC74', '#77808F', '#C6D0DB', '#B2B6B4', '#D2D5CF', '#8C9292', '#E8C682', '#D9A441'
def chuan(V, F): # pháp tuyến như trong game: cộng theo diện tích
    n = np.cross(V[F[:, 1]] - V[F[:, 0]], V[F[:, 2]] - V[F[:, 0]]); N = np.zeros_like(V)
    for i in range(3): np.add.at(N, F[:, i], n)
    return nrm(N)
def han(V, F): # gộp đỉnh trùng chỗ, bỏ mặt dẹt
    _, i, j = np.unique(np.round(V * 2e4), axis=0, return_index=True, return_inverse=True); F = j.ravel()[F]; V = V[i]; return V, F[(F[:, 0] != F[:, 1]) & (F[:, 1] != F[:, 2]) & (F[:, 0] != F[:, 2])]
def bo(P, r=.02, s=2, kin=False): # bo góc đường gấp khúc
    P = A(P, float); n = len(P); O = []
    for i in range(n):
        if not kin and i in (0, n - 1): O.append(P[i]); continue
        a, b, c = P[i - 1], P[i], P[(i + 1) % n]; la, lc = np.linalg.norm(a - b), np.linalg.norm(c - b); k = min(r, la * .46, lc * .46)
        if k < 1e-4: O.append(b); continue
        p, q = b + (a - b) / la * k, b + (c - b) / lc * k
        for t in np.linspace(0, 1, s + 1): O.append((1 - t) ** 2 * p + 2 * t * (1 - t) * b + t * t * q)
    return A(O)
tronv = lambda n, r, r2=None: A([[r * math.cos(i / n * 2 * pi), (r2 or r) * math.sin(i / n * 2 * pi)] for i in range(n)])
hcn = lambda w, h, r=.05, s=3: bo([[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]], r, s, True)
sao = lambda n, r, r2, b=.02: bo([[(r2 if i % 2 else r) * math.sin(i * pi / n), (r2 if i % 2 else r) * math.cos(i * pi / n)] for i in range(n * 2)][::-1], b, 2, True)
timm = lambda r, n=18: A([[r * .062 * 16 * math.sin(t) ** 3, r * .062 * (13 * math.cos(t) - 5 * math.cos(2 * t) - 2 * math.cos(3 * t) - math.cos(4 * t))] for t in -np.arange(n) / n * 2 * pi])
def vien_song(n, r, k=.06, m=4): a = np.arange(n * m) / (n * m) * 2 * pi; q = r * (1 + k * np.abs(np.sin(a * n / 2)) ** .7); return np.stack([q * np.cos(a), q * np.sin(a)], 1) # mép lượn kiểu vỏ sò
class Mon(Nguoi):
    def dat(s, g, V, F, c, x=0, y=0, z=0, ro=None, warp=None):
        V = A(V, float); V, F = han(V, A(F, int)); V = warp(V) if warp else V; M = rot(ro) if ro else np.eye(3); N = chuan(V, F); C = c(V) if callable(c) else np.repeat(hx(c)[None], len(V), 0); s.add('g%d' % g, V @ M.T + A([x, y, z], float), F, C, N @ M.T)
    def h(s, w, h, d, x, y, z, c, r=.03, ro=None, g=0, n=1, warp=None, chia=.42): # hộp bo cạnh; không xoay thì y là đáy, có xoay thì y là tâm
        a = A([w, h, d], float) / 2; r = min(r, *(a * .96)); ts = [math.tan(k / n * pi / 4) for k in range(n + 1)]; X_ = []; V, F, m = [], [], 0
        for L in a: q = L - r; k = int(2 * q / chia); X_.append(A([-q - r * t for t in ts[::-1]] + list(np.linspace(-q, q, k + 2)[1:-1]) + [q + r * t for t in ts]))
        for i in range(3):
            j, k = (i + 1) % 3, (i + 2) % 3; U_, W_ = np.meshgrid(X_[j], X_[k], indexing='ij'); nu, nv = U_.shape; Q = quads(nu, nv, False)
            for sg in S2: P = np.zeros((nu * nv, 3)); P[:, i] = sg * a[i]; P[:, j] = U_.ravel(); P[:, k] = W_.ravel(); I = np.clip(P, r - a, a - r); P = I + r * nrm(P - I); V.append(P); F.append((Q[:, ::-1] if sg > 0 else Q) + m); m += nu * nv
        V, F = np.concatenate(V), np.concatenate(F); e = V[F]; F = F if np.einsum('ij,ij->', e[:, 0], np.cross(e[:, 1], e[:, 2])) > 0 else F[:, ::-1]; s.dat(g, V, F, c, x, y + (0 if ro else h / 2), z, ro, warp)
    def v(s, w, h, d, x, y, z, c=GO, r=.022, ro=None, **k): u = (rot(ro) if ro else np.eye(3))[:, int(np.argmax([w, h, d]))]; s.h(w, h, d, x, y, z, c, r, ro, 5 + int(np.argmax(np.abs(u))), **k) # thanh gỗ: vân chạy theo chiều dài
    def tien(s, P, c, x=0, y=0, z=0, ro=None, g=0, seg=16, warp=None, kx=1, kz=1): # tiện tròn quanh trục đứng theo mặt cắt (bán kính, cao) từ dưới lên
        P = A(P, float); a = np.arange(seg) / seg * 2 * pi; V = np.stack([P[:, :1] * np.cos(a) * kx, np.repeat(P[:, 1:], seg, 1), P[:, :1] * np.sin(a) * kz], -1).reshape(-1, 3); s.dat(g, V, quads(len(P), seg, True), c, x, y, z, ro, warp)
    def t(s, r0, r1, h, x, y, z, c, b=.012, ro=None, g=0, seg=14, n=1, **k): s.tien(bo([[0, 0], [r0, 0], [r1, h], [0, h]], b, n) - (A([0, h / 2]) if ro else 0), c, x, y, z, ro, g, seg, **k) # trụ bo mép, quy ước y như hộp
    def tv(s, *a, **k): s.t(*a, g=6, **k)
    def e(s, x, y, z, a, b, c_, c, ro=None, g=0, seg=14, ring=9): th = np.linspace(0, pi, ring + 1); s.tien(np.stack([np.sin(th[::-1]), np.cos(th[::-1])], 1), c, x, y, z, ro, g, seg, lambda V: V * A([a, b, c_])) if not callable(c) else s.tien(np.stack([np.sin(th[::-1]), np.cos(th[::-1])], 1), c, x, y, z, ro, g, seg, lambda V: V * A([a, b, c_]))
    def goi(s, w, h, d, x, y, z, c, ro=None, g=8, phong=.30, vien=None, n=2): # đệm, gối: mặt phồng, mép có viền chỉ
        W = lambda V: np.stack([V[:, 0], V[:, 1] * (1 - phong + phong * 2 * (1 - (2 * V[:, 0] / w) ** 2 * .5 - (2 * V[:, 2] / d) ** 2 * .5)), V[:, 2]], 1); s.h(w, h, d, x, y, z, c, min(w, h, d) * .46, ro, g, n, W, .24)
        if vien: P = hcn(w * .985, d * .985, min(w, d) * .2, 3); Q = np.stack([P[:, 0], 0 * P[:, 0], P[:, 1]], 1); M = rot(ro) if ro else np.eye(3); s.o(Q @ M.T + A([x, y + (0 if ro else h / 2), z]), .015, vien, 5, kin=True)
    def o(s, K, r, c, seg=7, n=None, kin=False, cong=True, g=0, xoan=0): # ống theo đường; r: số hoặc bán kính từng chặng
        K = A(K, float)
        if kin:
            k = len(K); P = K; T = nrm(np.roll(P, -1, 0) - np.roll(P, 1, 0)); w = nrm(np.cross(P - P.mean(0), T)).mean(0) if k > 2 else A([0, 1, 0]); w = nrm(w); Bn = nrm(np.cross(T, w)); R = np.full(k, r)
        else:
            n = n or (len(K) * 2 + 1 if cong and len(K) > 2 else len(K)); t = np.linspace(0, 1, n); P = cur(K, t) if cong and len(K) > 2 else A([K[min(int(q * (len(K) - 1)), len(K) - 2)] * (1 - (q * (len(K) - 1) - min(int(q * (len(K) - 1)), len(K) - 2))) + K[min(int(q * (len(K) - 1)), len(K) - 2) + 1] * (q * (len(K) - 1) - min(int(q * (len(K) - 1)), len(K) - 2)) for q in t]); R = cur(np.atleast_1d(r), t)[:, 0]; T, Bn, w = frames(P)
        a = np.arange(seg) / seg * 2 * pi; w = np.broadcast_to(w, P.shape); S = P[:, None] + R[:, None, None] * (Bn[:, None] * np.cos(a)[None, :, None] + w[:, None] * np.sin(a)[None, :, None]); m = len(P)
        if kin: S = np.concatenate([S, S[:1]]); m += 1
        else: S = np.concatenate([np.repeat(P[:1, None], seg, 1), S, np.repeat(P[-1:, None], seg, 1)]); m += 2
        V = S.reshape(-1, 3); F = quads(m, seg, True); q = V - V.mean(0); e = (q if not kin else V)[F]; nn = np.cross(e[:, 1] - e[:, 0], e[:, 2] - e[:, 0]); ct = np.repeat(np.concatenate([P, P[:1]]) if kin else np.concatenate([P[:1], P, P[-1:]]), seg, 0); F = F if (nn * (V[F].mean(1) - ct[F].mean(1))).sum() > 0 else F[:, ::-1]; s.dat(g, V, F, c)
    def ov(s, K, r, c=GO, seg=7, **k): d = np.abs(A(K[-1], float) - A(K[0], float)); s.o(K, r, c, seg, g=5 + int(np.argmax(d)), **k)
    def ban(s, L, d, x, y, z, c, r=.015, ro=None, g=0, mat=None, warp=None): # tấm cắt theo hình, dày d, nằm trong mặt xy rồi mới xoay; L: một đường hoặc [ngoài, lỗ...]
        L = [A(q, float) for q in (L if isinstance(L, list) and np.ndim(L[0]) == 2 else [L])]; V, F, m = [], [], 0; r = min(r, d * .48); cap = []
        for i, P in enumerate(L):
            ar = (P[:, 0] * np.roll(P[:, 1], -1) - P[:, 1] * np.roll(P[:, 0], -1)).sum(); P = P if (ar > 0) == (i == 0) else P[::-1]; n = len(P); T = nrm(np.roll(P, -1, 0) - np.roll(P, 1, 0)); Nn = np.stack([T[:, 1], -T[:, 0]], 1); q = P - Nn * r
            S = np.stack([np.c_[q, np.full(n, -d / 2)], np.c_[P - Nn * r * .3, np.full(n, -d / 2 + r * .3)], np.c_[P, np.full(n, -d / 2 + r)], np.c_[P, np.full(n, d / 2 - r)], np.c_[P - Nn * r * .3, np.full(n, d / 2 - r * .3)], np.c_[q, np.full(n, d / 2)]] if r > .012 else [np.c_[q, np.full(n, -d / 2)], np.c_[P, np.full(n, -d / 2 + r)], np.c_[P, np.full(n, d / 2 - r)], np.c_[q, np.full(n, d / 2)]]); V.append(S.reshape(-1, 3)); F.append(quads(len(S), n, True)[:, ::-1] + m); cap.append((m, m + (len(S) - 1) * n, q)); m += len(S) * n
        T = tessellate_polygon([[Vector((*p, 0)) for p in q] for _, _, q in cap]); lo = np.concatenate([np.arange(len(q)) + a for a, _, q in cap]); hi = np.concatenate([np.arange(len(q)) + b for _, b, q in cap]); T = A(T, int); Q = np.concatenate([q for _, _, q in cap])
        k = np.cross(Q[T[:, 1]] - Q[T[:, 0]], Q[T[:, 2]] - Q[T[:, 0]]); T[k < 0] = T[k < 0][:, ::-1]; V = np.concatenate(V); F = np.concatenate(F); e = V[F]; nx = np.cross(e[:, 1] - e[:, 0], e[:, 2] - e[:, 0]); F = F if np.einsum('ij,ij->', V[F].mean(1), nx) > 0 else F[:, ::-1]; cm = c if mat is None else (lambda P: np.where((np.abs(P[:, 2]) > d / 2 - 1e-5)[:, None], hx(mat), hx(c))); s.dat(g, V, np.concatenate([F, hi[T], lo[T][:, ::-1]]), cm, x, y, z, ro, warp)
    def dan(s, P, x, y, z, c, ro=None, g=0, up=.004): # miếng hình phẳng dán lên mặt, nhìn về +z rồi mới xoay
        P = A(P, float); T = A(tessellate_polygon([[Vector((*p, 0)) for p in P]]), int); k = np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]); T[k < 0] = T[k < 0][:, ::-1]; s.dat(g, np.c_[P, np.full(len(P), up)], T, c, x, y, z, ro)
    def la(s, p, d, L, W, c, cong=.35, n=4, gap=.18, len_=(0, 1, 0), g=4, nhon=1.): # lá, cánh hoa: đi theo hướng d, cong xuống, gập nhẹ ở gân giữa
        p, d = A(p, float), nrm(A(d, float)); up = A(len_, float); b = nrm(np.cross(d, up)) if abs(d @ up) < .97 else nrm(np.cross(d, A([0, 0, 1.]))); u = nrm(np.cross(b, d)); t = np.linspace(0, 1, n + 1); w = W / 2 * np.sin(np.clip(t ** (.62 * nhon), 0, 1) * pi) ** .8 + .002; m = p + np.outer(t * L, d) - np.outer(cong * L * t ** 2, u if u @ up > 0 or True else -u); S = np.stack([m - b * w[:, None] + u * (gap * w)[:, None], m, m + b * w[:, None] + u * (gap * w)[:, None]], 1); V = S.reshape(-1, 3); F = quads(n + 1, 3, False); C = hx(c); k = (.90 + .16 * t)[:, None, None] * np.ones((1, 3, 1)); k[:, 1] *= .93; col = np.clip(C * k, 0, 1).reshape(-1, 3)
        N = chuan(V, F); sg = 1 if (N @ up).sum() > 0 else -1; F = F if sg > 0 else F[:, ::-1]; N = N * sg; s.add('g%d' % g, V, F, col, N); s.add('g%d' % g, V - N * .003, F[:, ::-1], col * .90, -N)
    def bong(s, p, n, r, c, tam=VANG, k=5, tang=1, mo=.30): # bông hoa: n hướng mặt hoa
        p, n = A(p, float), nrm(A(n, float)); a = nrm(np.cross(n, A([0, 1., 0]) if abs(n[1]) < .9 else A([1., 0, 0]))); b = np.cross(n, a)
        for j in range(tang):
            for i in range(k): q = (i + j * .5) / k * 2 * pi; d = math.cos(q) * a + math.sin(q) * b; s.la(p + n * j * r * .10, d + n * (mo + j * .5), r * (1 - j * .28), r * 1.28 * 5 / k * (1 - j * .2), c if j % 2 == 0 else mix(c, '#FFFFFF', .22), -.10, 2, .10, n, g=0, nhon=1.35)
        s.e(*(p + n * r * .16), r * .24, r * .24, r * .24, tam, None, 0, 6, 4)
    def sach(s, x0, x1, y, z, d=.34, hc=.34, seed=1, mau=(DO, CANA, VANG, NGOC, HONG, TIM, KEM, CAM, '#7C9A5C')): # một hàng sách, có gáy, có cuốn nghiêng
        q = np.random.RandomState(seed); x = x0
        while x < x1 - .05:
            w = .062 + q.rand() * .05; k = hc * (.78 + q.rand() * .22); c = mau[q.randint(len(mau))]
            if x + w > x1: break
            s.h(w - .006, k, d, x + w / 2, y, z, c, .008, chia=9); [s.dan(hcn(w - .016, .016, .001, 1), x + w / 2, y + k * q_, z + d / 2, mix(c, '#FFF6DC', .65), up=.003) for q_ in (.74, .18)]; x += w
    def chan(s, x, z, h, r=.045, c=GO, xoe=0, vuong=False): # bốn chân
        for i in S2:
            for j in S2: s.v(r * 2, h, r * 2, i * x, 0, j * z, c, .018, warp=(lambda V, i=i, j=j: V * A([1, 1, 1]) * (1 - .22 * (.5 - V[:, 1:2] / h)) ** A([1, 0, 1]) + np.c_[i * xoe * (.5 - V[:, 1] / h), 0 * V[:, 0], j * xoe * (.5 - V[:, 1] / h)])) if vuong else s.ov([(i * (x + xoe), 0, j * (z + xoe)), (i * x, h, j * z)], [r * .72, r], c, 8)
    def nui(s, x, y, z, c=VANG, r=.03): s.e(x, y, z, r, r, r, c, None, 9, 8, 5) # núm tay nắm
def nen(a, b, y0, y1): return lambda V: mix(a, b, np.clip((V[:, 1] - y0) / (y1 - y0), 0, 1)) # màu chuyển dần theo chiều cao, tính trong toạ độ riêng của khối
def vanh(c, x, y, z, r, q, col, ax='z', n=20, seg=7, g=0, r2=None): # vòng tròn đặc, trục ax
    P = tronv(n, r, r2); O = np.zeros((n, 3)); i = {'z': (0, 1), 'y': (0, 2), 'x': (2, 1)}[ax]; O[:, i[0]] = P[:, 0]; O[:, i[1]] = P[:, 1]; c.o(O + A([x, y, z]), q, col, seg, kin=True, g=g)
def banhxe(c, x, y, z, r, col=GO, lop=None, ax='x', nan=8, q=.035, g=0): # bánh xe có nan
    vanh(c, x, y, z, r - q, q, lop or col, ax, 22, 7); u = (lambda a: A([0, math.sin(a), math.cos(a)])) if ax == 'x' else (lambda a: A([math.cos(a), math.sin(a), 0])); o = A([x, y, z], float)
    for i in range(nan): a = i / nan * 2 * pi; c.o([o, o + u(a) * (r - q * 1.3)], q * .45 if g == 0 else .008, col, 5, g=g)
    c.t(q * 1.5, q * 1.5, q * 2.8, x, y, z, col, .01, (0, 0, pi / 2) if ax == 'x' else (pi / 2, 0, 0), g=g, seg=10)
def chau(c, x, y, z, r, h, col, dat='#6B4A38', g=0, vien=None): # chậu cây có gờ miệng
    c.tien(bo([[0, 0], [r * .70, 0], [r * .92, h * .74], [r * 1.02, h * .74], [r * 1.04, h], [r * .90, h], [r * .86, h * .86], [0, h * .90]], .018, 2), col if not vien else (lambda V: np.where((V[:, 1] > h * .73)[:, None], hx(vien), hx(col))), x, y, z, g=g, seg=18); c.e(x, y + h * .88, z, r * .86, h * .06, r * .86, dat, None, 0, 14, 5)
def bui(c, x, y, z, r, n, col=(LA, LAS, LAD), L=.3, W=.15, cao=1., seed=2, cong=.35): # bụi lá toả tròn
    q = np.random.RandomState(seed)
    for i in range(n): a = i * 2.4; k = (i + .5) / n; e = (1 - k) * 1.25 + .12; c.la((x + math.sin(a) * r * k, y + (1 - k) * r * .5 * cao, z + math.cos(a) * r * k), (math.sin(a) * math.cos(e), math.sin(e) * cao, math.cos(a) * math.cos(e)), L * (.8 + q.rand() * .4), W, col[i % len(col)], cong)
AI, KHONGSAN = {}, set() # KHONGSAN: món nhỏ, không đứng trên đất
def mon(f): AI[f.__name__] = f; return f
