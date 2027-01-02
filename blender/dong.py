# python dong.py <thư mục> <js/luoi.js> hoặc <js/nguoi.js>: gói lưới Blender (luoi*.npz, nguoi*.npz, mon*.npz) thành chữ cho game đọc
import sys, os, glob, base64, numpy as np
def vi(a): # số nguyên -> byte, số nhỏ tốn ít chỗ
    o = bytearray()
    for v in a:
        v = int(v); v = v * 2 if v >= 0 else -v * 2 - 1
        while v > 127: o.append(v & 127 | 128); v >>= 7
        o.append(v)
    return bytes(o)
def xep(F): # đi lần lượt sang mặt kề bên, đánh số đỉnh theo lúc gặp: số chênh nhau ít nên tệp nhỏ
    ke = {}; con = set(range(len(F))); ra = []; F = F.tolist()
    for i, t in enumerate(F):
        for x in range(3): ke.setdefault(frozenset((t[x], t[(x + 1) % 3])), []).append(i)
    while con:
        i = min(con); con.discard(i); t = F[i]; cho = []
        while True:
            ra.append(t); e = [(t[1], t[2]), (t[2], t[0]), (t[0], t[1])]; n = None
            for c in e:
                for j in ke[frozenset(c)]:
                    if j in con: cho.append((j, c))
            while cho:
                j, c = cho.pop()
                if j in con: n = j; break
            if n is None: break
            con.discard(n); t = F[n]; k = next(x for x in range(3) if t[x] not in c) if len(set(t) - set(c)) else 0; t = [t[(k + 1) % 3], t[(k + 2) % 3], t[k]]
    return np.array(ra)
d, out = sys.argv[1:]; R = {}; nv = nf = 0
for f in sorted(glob.glob(d + '/' + os.path.basename(out)[:-3] + '*.npz')):
    z = np.load(f)
    for k in sorted({q.rsplit('/', 1)[0].rstrip('*') for q in z.files}):
        L = [[z[f'{g}/{q}'] for q in 'VFCA'] for g in (k, k + '*') if g + '/V' in z.files]; n = np.cumsum([0] + [len(q[0]) for q in L]); V, C, A = (np.concatenate([q[i] for q in L]) for i in (0, 2, 3)); F = np.concatenate([q[1] + m for q, m in zip(L, n)]); T = V[F]; F = F[(A[F] > .012).any(1) | ('mon' in out) & (np.linalg.norm(T - np.roll(T, 1, 1), axis=2).max(1) > .045)] # mặt nằm kín bên trong thì bỏ; đồ vật có mặt to mà ba góc bị che nên phải giữ
        T = V[F]; F = F[np.linalg.norm(np.cross(T[:, 1] - T[:, 0], T[:, 2] - T[:, 0]), axis=1) > 1e-9]
        if not len(F): print('trống', k); continue
        G = F if 'luoi' in out else xep(F); u, moi = np.unique(G.ravel(), return_index=True); u = u[np.argsort(moi)]; m = np.full(len(V), -1); m[u] = np.arange(len(u)); V, C, A, F = V[u], C[u], A[u], m[G]
        s = np.abs(V).max() / (1023 if 'mon' in out else 2047); P = np.round(V / s).astype(int); c = np.round(np.clip(C * (.80 + .30 * np.clip(A * 1.15, 0, 1))[:, None], 0, 1) * 127).astype(int); D = lambda x: np.diff(x, axis=0, prepend=np.zeros((1, x.shape[1]), int)).ravel()
        R[k] = base64.b64encode(vi([len(V), len(F), round(s * 1e7)]) + vi(D(P)) + vi(D(c)) + vi(np.diff(F.ravel(), prepend=0))).decode(); nv += len(V); nf += len(F)
open(out, 'w', encoding='utf8', newline='\n').write('// Máy viết ra từ thư mục blender/, đừng sửa tay\nexport const ' + ('NGUOI' if 'nguoi' in out else 'MON' if 'mon' in out else 'CON') + ' = {\n' + ''.join(f'  {k}: "{R[k]}",\n' if k.isalnum() else f'  "{k}": "{R[k]}",\n' for k in sorted(R)) + '};\n'); print(len(R), 'khối,', nv, 'đỉnh,', nf, 'mặt,', sum(map(len, R.values())) >> 10, 'KB')
