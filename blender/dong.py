# python dong.py <thư mục chứa luoi*.npz> <js/luoi.js>: gói lưới Blender thành chữ cho game đọc
import sys, glob, base64, numpy as np
def vi(a): # số nguyên -> byte, số nhỏ tốn ít chỗ
    o = bytearray()
    for v in a:
        v = int(v); v = v * 2 if v >= 0 else -v * 2 - 1
        while v > 127: o.append(v & 127 | 128); v >>= 7
        o.append(v)
    return bytes(o)
d, out = sys.argv[1:]; R = {}; nv = nf = 0
for f in sorted(glob.glob(d + '/luoi*.npz')):
    z = np.load(f)
    for k in {q.split('/')[0] for q in z.files}:
        V, F, C, A = (z[f'{k}/{q}'] for q in 'VFCA'); F = F[(A[F] > .012).any(1)] # mặt nằm kín bên trong thì bỏ
        T = V[F]; F = F[np.linalg.norm(np.cross(T[:, 1] - T[:, 0], T[:, 2] - T[:, 0]), axis=1) > 1e-9]; u = np.unique(F); m = np.full(len(V), -1); m[u] = np.arange(len(u)); V, C, A, F = V[u], C[u], A[u], m[F]
        s = np.abs(V).max() / 2047; P = np.round(V / s).astype(int); c = np.round(np.clip(C * (.80 + .30 * np.clip(A * 1.15, 0, 1))[:, None], 0, 1) * 127).astype(int); D = lambda x: np.diff(x, axis=0, prepend=np.zeros((1, x.shape[1]), int)).ravel()
        R[k] = base64.b64encode(vi([len(V), len(F), round(s * 1e7)]) + vi(D(P)) + vi(D(c)) + vi(np.diff(F.ravel(), prepend=0))).decode(); nv += len(V); nf += len(F)
open(out, 'w', encoding='utf8', newline='\n').write('// Máy viết ra từ thư mục blender/, đừng sửa tay\nexport const CON = {\n' + ''.join(f'  {k}: "{R[k]}",\n' for k in sorted(R)) + '};\n'); print(len(R), 'con,', nv, 'đỉnh,', nf, 'mặt,', sum(map(len, R.values())) >> 10, 'KB')
