# Bọ và sinh vật đáy biển: mặt về +z, chân chạm y = 0
from khoi import *
import khoi
from ca import CON, con, tom, S2
def rau(M, y, z, c='#2B2A3A', w=.05, L=.13, ball=.010, lift=.5): # râu
    for s in S2: tube(M, [(s * .020, y, z), (s * (.02 + w * .5), y + L * lift, z + L * .45), (s * (.02 + w), y + L * lift * 1.25, z + L)], [.006, .004, .003], c, seg=5, n=6); ell(M, (s * (.02 + w), y + L * lift * 1.25, z + L), (ball,) * 3, c, seg=6, ring=5)
def chan(M, c, xs=.08, y=.09, zs=(.09, .01, -.08), L=.13, r=.011, sp=(.06, .0, -.08), up=.03): # sáu chân có gối
    for s in S2:
        for z, d in zip(zs, sp): leg(M, [(s * xs * .7, y, z), (s * (xs + L * .45), y + up, z + d * .5), (s * (xs + L * .72), .035, z + d * .9), (s * (xs + L), .004, z + d * 1.25)], r, c)
def canh(M, root, K, col, s, dihe=.22, th=.005, n=18, m=7, y0=0., rays=8, wave=0.): # cánh: K là các điểm mép (x, z) tính từ gốc
    K = np.array([(s * x, abs(x) * math.tan(dihe) + y0, z) for x, z in K]); r = np.array(root, float); fin(M, [r, r + [s * .004, 0, -.012]], r + K, col, rays=rays, n=n, m=m, th=th, wave=wave)
def buom(M, a, b, vien, k=1., than='#5A3A28', dot=None, gan=True, duoi=False, mid=None):
    def c(hind):
        def f(u, v):
            C = mix(b if hind else mid or b, a, sm(v, .12, .62)); C = mix(C, vien, .55 * sm(np.cos(u * 2 * pi * (5 if hind else 7)), .86, .97) * sm(v, .2, .5) * (R > 3) * gan); C = mix(C, vien, np.maximum(sm(v, .80, .86), 0 if hind else .9 * (1 - sm(u, .02, .09)) * (R > 3)))
            C = mix(C, dot or '#FFFFFF', (sm(np.cos(u * 2 * pi * (5 if hind else 7)), .35, .6) * band(v, .885, .945, .012) if R > 3 else 0 * v)); e = np.hypot((u - .5) * (2.2 if hind else 2.0), (v - .58) * 1.1); return mix(C, b, (1 - sm(e, .12, .17)) * (0 if dot is None else 1)) if not hind else mix(mix(C, dot or b, 1 - sm(e, .15, .20)), vien, 1 - sm(e, .07, .10))
        return f
    for s in S2:
        canh(M, (s * .018, .085, .05), [(.03 * k, .10 * k), (.14 * k, .215 * k), (.27 * k, .235 * k), (.325 * k, .165 * k), (.29 * k, .05 * k), (.17 * k, -.01 * k), (.03 * k, -.015 * k)], c(False), s, .24, n=21, m=10)
        canh(M, (s * .016, .078, -.005), [(.05 * k, -.0 * k), (.17 * k, .015 * k), (.235 * k, -.05 * k), (.22 * k, -.15 * k), ((.15, -.285) if duoi else (.14, -.215))[0] * k and ((.15 * k, -.285 * k) if duoi else (.14 * k, -.215 * k)), (.07 * k, -.18 * k), (.01 * k, -.06 * k)], c(True), s, .16, n=19, m=10)
    tube(M, [(0, .065, -.155), (0, .075, -.08), (0, .078, 0)], [.012, .024, .024], lambda t, a, P: mix(than, '#2E1D16', .5 * sm(np.cos(t * pi * 12), .3, .8)), seg=8, n=9); ell(M, (0, .085, .035), (.034, .034, .048), than, seg=9, ring=7); ell(M, (0, .088, .098), (.028, .027, .027), than, seg=9, ring=6); rau(M, .105, .115, than, .055, .12, .009)
    for s in S2: bot(M, (s * .022, .094, .108), .014)
def B(k, *a, **o): CON[k] = lambda M: buom(M, *a, **o)
B('buomcam', '#F58A2C', '#FFC04A', '#2E2230', dot='#FFF6DE'); B('buomlua', '#2FB6C2', '#A8F4F2', '#123A56', 1.28, '#22343F', dot='#D9FFFA', duoi=True); B('ngai', '#A9D58E', '#E6F4C4', '#5E9A62', 1.34, '#F0EAD2', dot='#F2C95A', gan=False, duoi=True); B('buomtrang', '#F4F1E2', '#F7E29A', '#8C8474', .92, '#6A6258', dot=None); B('buomphuong', '#232846', '#3D4C86', '#12142A', 1.36, '#1B1E33', dot='#F2604E', duoi=True, mid='#2E3A6C')
B('buomkhe', '#C4622E', '#F3C98A', '#6B2F1C', 1.52, '#8C4A28', dot='#FFE9C4', gan=False); B('buomla', '#B5854A', '#DDB57A', '#6B4826', 1.05, '#5A3E26', dot=None); B('buomtim', '#6A55D8', '#B7A8FF', '#221C4A', 1.08, '#2B2550', dot='#EDE6FF')
def canhcung(M, a, d, L=.27, W=.21, H=.16, hoa=None, chanm=None, dau=None, cy=.0, rim=None, thon=0.): # bọ cánh cứng
    W2, L2 = W / 2, L / 2; dau = dau or d; chanm = chanm or d
    def wp(P, U): P = P.copy(); P[..., 0] *= 1 - thon * np.clip(-U[..., 2], 0, 1); P[..., 1] *= np.where(U[..., 1] < 0, .45, 1); P[..., 1] -= H * .09 * np.exp(-(P[..., 0] / (W * .035)) ** 2) * (U[..., 1] > 0) * (R > 3); return P
    def c(U):
        C = mix(a, hx(a) * .62, 1 - sm(U[..., 1], -.15, .25)); C = C + (.16 * np.exp(-(((U[..., 0] - .38) ** 2 + (U[..., 2] - .25) ** 2) / .05)) * (U[..., 1] > 0))[..., None]; C = mix(C, hx(a) * .45, np.exp(-(U[..., 0] / .035) ** 2) * (U[..., 1] > 0) * (R > 3)); C = hoa(C, U) if hoa else C
        return mix(C, rim, 1 - sm(U[..., 1], .02, .14)) if rim is not None else C
    ell(M, (0, H * .42 + .018, -L * .08), (W2, H * .66, L2), c, None, 16, 11, wp); q = np.linspace(-.5, 1, 7)
    if R < 3: tube(M, [(0, H * .42 + .018 + H * .655 * math.cos(x * 1.25) + .001, -L * .08 - L2 * math.sin(x * 1.25)) for x in q], [.0035], hx(a) * .45, seg=4, n=7)
    ell(M, (0, H * .42 + .012, L * .36), (W2 * .80, H * .50, L * .17), lambda U: mix(d, hx(d) * 1.35 + .05, sm(U[..., 1], .3, 1)), None, 13, 8); ell(M, (0, H * .36 + .010, L * .53), (W2 * .50, H * .34, L * .12), dau, None, 11, 7)
    for s in S2: bot(M, (s * W2 * .42, H * .46, L * .57), W * .085)
    chan(M, chanm, W2 * .78, H * .34, (L * .30, L * .02, -L * .24), W * .52, W * .045, (W * .28, 0, -W * .36), .02)
@con
def borua(M):
    def h(C, U):
        for x, z in ((.0, .62), (.48, .30), (.60, -.25), (.30, -.62)): C = mix(C, '#1E1C28', (1 - sm(np.hypot(np.abs(U[..., 0]) - x, U[..., 2] - z), .15, .20)) * (U[..., 1] > 0))
        return C
    canhcung(M, '#E23A3E', '#1E1C28', .25, .235, .19, h)
    for s in S2: ell(M, (s * .058, .115, .105), (.020, .016, .014), '#FFFFFF', seg=8, ring=5)
    rau(M, .085, .145, '#1E1C28', .035, .055, .008)
CON['canhcam'] = lambda M: (canhcung(M, '#3FB866', '#2B8A4E', .28, .205, .165, chanm='#2F6E46'), rau(M, .08, .165, '#2F6E46', .045, .06, .010))
@con
def bohung(M):
    canhcung(M, '#4B3350', '#33223A', .33, .255, .21); tube(M, [(0, .10, .19), (0, .16, .25), (0, .25, .265), (0, .30, .235)], [.026, .020, .014, .008], '#33223A', seg=8, n=9); tube(M, [(0, .18, .10), (0, .235, .15), (0, .24, .19)], [.022, .014, .006], '#33223A', seg=7, n=6)
    for s in S2: tube(M, [(0, .285, .245), (s * .035, .325, .235), (s * .050, .355, .215)], [.010, .008, .003], '#33223A', seg=6, n=5)
@con
def xentoc(M):
    def h(C, U):
        for x, z in ((.35, .55), (.60, .15), (.28, -.10), (.55, -.42), (.22, -.70)): C = mix(C, '#F2F5F7', (1 - sm(np.hypot(np.abs(U[..., 0]) - x, (U[..., 2] - z) * 1.6), .13, .18)) * (U[..., 1] > 0))
        return C
    canhcung(M, '#2F3648', '#232838', .35, .165, .15, h, thon=.25)
    for s in S2:
        K = [(s * .03, .10, .19), (s * .10, .17, .25), (s * .19, .19, .22), (s * .26, .17, .10), (s * .29, .13, -.05), (s * .28, .10, -.18)]; tube(M, K, [.010, .008, .007, .006, .005, .003], lambda t, a, P: mix('#232838', '#EEF2F5', sm(np.cos(t * pi * 18), .1, .3)), seg=6, n=26)
@con
def kepkim(M):
    canhcung(M, '#5A2B20', '#3B1B15', .34, .235, .17)
    for s in S2: K = [(s * .035, .07, .195), (s * .095, .085, .245), (s * .105, .095, .32), (s * .055, .10, .385), (s * .022, .10, .405)]; tube(M, K, [.024, .022, .017, .012, .004], '#4A221A', seg=8, n=11, flat=.75); tube(M, [(s * .098, .092, .29), (s * .060, .095, .305)], [.011, .002], '#4A221A', seg=5, n=3); rau(M, .08, .185, '#3B1B15', .10, .03, .009, .6)
CON['niengnieng'] = lambda M: (canhcung(M, '#28463F', '#1D332E', .30, .215, .135, rim='#E3B24A', chanm='#6B5A2E'), rau(M, .06, .175, '#8A7030', .045, .05, .005))
@con
def boxit(M):
    def w(P, U): P = P.copy(); z = U[..., 2]; P[..., 0] *= 1 + .22 * np.exp(-((z - .45) / .22) ** 2); P[..., 1] *= np.where(U[..., 1] < 0, .5, .8); return P
    def c(U): r = np.abs(U[..., 0]); tri = U[..., 2] - (-.18 + r * 1.35); return mix(mix('#8FA84A', '#A7BF5E', sm(U[..., 1], .5, 1)), '#6C8436', np.exp(-(tri / .05) ** 2) * (R > 3) + .6 * sm(-U[..., 2], .35, .7))
    ell(M, (0, .085, -.02), (.105, .085, .145), c, None, 16, 10, w); ell(M, (0, .080, .125), (.040, .032, .036), '#7C9440', None, 10, 6); rau(M, .095, .145, '#5E7030', .07, .09, .005, .35); chan(M, '#6C8436', .075, .065, (.08, .0, -.07), .12, .008)
    for s in S2: bot(M, (s * .035, .09, .14), .014)
def chuon(M, a, b, mat, k=1., canhm='#DDF3F8', slim=1., nang=.05):
    z0 = .10; tube(M, [(0, .115, z0 - .06), (0, .112, z0 - .16 * k), (0, .105, z0 - .32 * k), (0, .10, z0 - .46 * k)], [.020 * slim, .015 * slim, .013 * slim, .016 * slim], lambda t, a_, P: mix(a, b, sm(np.cos(t * pi * 16), .55, .85)), seg=8, n=17); ell(M, (0, .125, z0 - .005), (.040 * slim, .046 * slim, .072), lambda U: mix(a, b, .7 * sm(np.sin(U[..., 2] * 9 + 1), .3, .7)), (-.2, 0, 0), 11, 8); ell(M, (0, .125, z0 + .085), (.030, .028, .024), b, seg=9, ring=6)
    for s in S2:
        ell(M, (s * .027, .135, z0 + .092), (.030 * k ** .4, .033 * k ** .4, .030), lambda U: mix(mat, hx(mat) * .55, sm(-U[..., 1], -.2, .5)), seg=10, ring=7); ell(M, (s * .034, .156, z0 + .112), (.006,) * 3, '#FFFFFF', seg=5, ring=4)
        for z, L, w, d in ((.030, .36 * k, .070 * k ** .7, .16), (-.025, .33 * k, .085 * k ** .7, -.16)):
            K = [(0.02, w * .25 + d * .0), (L * .45, w * .42 + d * L * .45), (L * .90, w * .36 + d * L * .9), (L, d * L), (L * .85, -w * .42 + d * L * .85), (L * .4, -w * .5 + d * L * .4), (.02, -w * .2)]
            canh(M, (s * .018, .155, z0 + z), K, lambda u, v: mix(mix(canhm, '#F7FDFE', .5 * v), '#7FA8B8', .7 * sm(np.cos(u * 2 * pi * 9), .8, .95) * (R > 3) + .8 * band(v, .86, .93, .01) * band(u, .28, .42, .02) * (R > 3)), s, nang, n=14, m=6, th=.003)
    chan(M, b, .02, .09, (z0 + .05, z0 + .02, z0 - .01), .075, .005, (.05, .01, -.04), .01)
CON['chuonot'] = lambda M: chuon(M, '#E3363C', '#A81F2C', '#8C1F2A'); CON['chuonkim'] = lambda M: chuon(M, '#4FB4E2', '#235C8C', '#2B6FA8', .9, slim=.72); CON['chuonngo'] = lambda M: chuon(M, '#8CC63F', '#2F5A2A', '#3E9A6A', 1.22, '#EAF4DC', 1.2)
def ong(M, a, b, nguc, k=1., bong=True):
    tube(M, [(0, .125, -.02), (0, .125, -.07 * k), (0, .115, -.14 * k), (0, .105, -.20 * k)], [.040, .072 * k, .062 * k, .018], lambda t, a_, P: mix(a, b, sm(np.cos(t * pi * 2 * 3.2 + .6), -.05, .15)), seg=13, n=16); tube(M, [(0, .104, -.205 * k), (0, .10, -.245 * k)], [.009, .001], '#2A211E', seg=5, n=3)
    ell(M, (0, .135, .045), (.062, .060, .062), nguc, seg=12, ring=8); ell(M, (0, .130, .122), (.048, .045, .040), a if not bong else '#3A2C22', seg=11, ring=8)
    if bong and R > 3:
        g = np.random.default_rng(1); [tube(M, [p * [.058, .056, .058] + [0, .135, .045], p * [.076, .074, .074] + [0, .135, .045]], [.0035, .0008], '#F3D08A', seg=3, n=2, cap=False) for p in nrm(g.normal(size=(150, 3)))]
    rau(M, .165, .145, '#2A211E', .05, .07, .006)
    for s in S2:
        bot(M, (s * .034, .138, .140), .020)
        for L, z, d in ((.24 * k, .045, -.02), (.16 * k, .0, -.35)): canh(M, (s * .03, .185, z), [(.01, .03), (L * .5, .055 + d * L * .5), (L * .95, .035 + d * L), (L, -.01 + d * L), (L * .75, -.05 + d * L), (L * .3, -.03)], lambda u, v: mix(mix('#D8F0F7', '#FFFFFF', .4), '#8FB0BC', .6 * sm(np.cos(u * 2 * pi * 6), .8, .95) * (R > 3)), s, .38, n=11, m=5, th=.003)
    chan(M, '#2A211E', .035, .095, (.09, .04, -.01), .09, .009, (.05, .0, -.06), .01)
CON['ongmat'] = lambda M: ong(M, '#F8C534', '#3A2C22', '#D99A3A'); CON['ongvo'] = lambda M: ong(M, '#F59A22', '#2A1D18', '#4A2C1C', 1.3, False)
@con
def vesau(M):
    c = lambda U: mix(mix('#6F8A4A', '#8FA862', sm(U[..., 1], .2, .9)), '#3E5230', .7 * sm(np.sin(U[..., 2] * 16), .5, .8)); ell(M, (0, .085, -.05), (.072, .070, .14), c, seg=13, ring=10); ell(M, (0, .100, .085), (.088, .068, .062), lambda U: mix('#5F7A3E', '#3E5230', sm(np.abs(np.sin(U[..., 0] * 5)), .8, .95)), seg=14, ring=8); ell(M, (0, .095, .150), (.066, .042, .032), '#7E9A52', seg=12, ring=7)
    for s in S2:
        ell(M, (s * .078, .110, .150), (.026, .027, .026), '#B23A2E', seg=9, ring=7); ell(M, (s * .088, .124, .166), (.006,) * 3, '#FFFFFF', seg=5, ring=4)
        fin(M, [(s * .05, .155, .09), (s * .065, .12, .02)], [(s * .035, .175, -.22), (s * .09, .15, -.33), (s * .15, .09, -.27), (s * .125, .07, -.06)], lambda u, v: mix(mix('#CDEBEC', '#F4FCFA', v), '#5F7A3E', sm(np.cos(u * 2 * pi * 6), .80, .95) * (R > 3) + .7 * (1 - sm(v, .04, .12))), rays=6, n=14, m=6, th=.004)
    chan(M, '#4E6638', .06, .06, (.10, .03, -.05), .09, .010); rau(M, .115, .17, '#3E5230', .03, .045, .003)
@con
def bongua(M):
    g, d = '#8FCB52', '#5E9A38'; tube(M, [(0, .115, -.27), (0, .135, -.18), (0, .155, -.06), (0, .165, .02)], [.014, .048, .048, .024], lambda t, a, P: mix(g, '#C9E89A', sm(-np.sin(a), 0, .8) * .7), seg=10, n=12); tube(M, [(0, .165, .0), (0, .235, .075), (0, .315, .12)], [.026, .021, .022], g, seg=9, n=8)
    def w(P, U): P = P.copy(); P[..., 0] *= .45 + .55 * sm(U[..., 1], -1, .5); return P
    ell(M, (0, .345, .145), (.066, .046, .034), g, (.35, 0, 0), 12, 8, w)
    for s in S2:
        eye(M, (s * .055, .368, .155), (s * .7, .35, .8), .024, '#E8F2B8', '#C9E89A'); fin(M, [(s * .01, .19, -.02), (s * .03, .17, -.03)], [(s * .008, .165, -.25), (s * .025, .145, -.33), (s * .060, .125, -.27), (s * .055, .14, -.10)], lambda u, v: mix(d, '#A8D96C', sm(v, 0, .8)), rays=7, n=10, m=5, th=.006)
        tube(M, [(s * .020, .385, .16), (s * .05, .47, .20), (s * .09, .53, .27)], [.004, .003, .0015], d, seg=4, n=7)
        tube(M, [(s * .022, .285, .125), (s * .085, .215, .18), (s * .075, .265, .27)], [.016, .021, .018], g, seg=8, n=8); tube(M, [(s * .075, .265, .27), (s * .065, .335, .285), (s * .050, .385, .245), (s * .040, .36, .215)], [.018, .016, .012, .003], g, seg=7, n=9); [tube(M, [(s * .068, .30 + i * .028, .272 - i * .006), (s * .060, .298 + i * .026, .245 - i * .005)], [.005, .001], '#3E6B22', seg=4, n=2) for i in range(3)]
        for z, e in ((.0, .06), (-.07, -.10)): leg(M, [(s * .03, .15, z), (s * .12, .235, z + e * .7), (s * .16, .09, z + e * 1.3), (s * .19, .004, z + e * 1.7)], .010, d)
def nhaynhay(M, g, d, canhm, k=1., rauL=.10, body=None): # châu chấu, dế
    b = body or g; tube(M, [(0, .085, -.24 * k), (0, .10, -.13 * k), (0, .115, 0), (0, .115, .05)], [.016, .050, .056, .050], lambda t, a, P: mix(mix(b, '#F2E6B8', .6 * sm(-np.sin(a), .1, .8)), d, .6 * sm(np.cos(t * pi * 16), .5, .8)), seg=11, n=16); ell(M, (0, .130, .075), (.056, .062, .058), d, seg=12, ring=8); tube(M, [(0, .125, .135), (0, .115, .150)], [.050, .046], g, seg=11, n=3); ell(M, (0, .088, .168), (.030, .030, .022), d, seg=8, ring=5)
    for s in S2:
        ell(M, (s * .040, .145, .155), (.019, .027, .020), '#1C1B28', seg=9, ring=6); ell(M, (s * .046, .158, .170), (.006,) * 3, '#FFFFFF', seg=5, ring=4); tube(M, [(s * .016, .165, .165), (s * .04, .165 + rauL * .7, .165 + rauL * .6), (s * .075, .165 + rauL * .9, .165 + rauL * 1.5)], [.005, .004, .0015], d, seg=4, n=7)
        fin(M, [(s * .012, .178, .03), (s * .040, .155, .03)], [(s * .008, .160, -.20 * k), (s * .025, .145, -.30 * k), (s * .058, .115, -.24 * k), (s * .060, .125, -.05)], lambda u, v: mix(canhm, hx(canhm) * .72, .8 * sm(np.cos(u * 2 * pi * 5), .7, .95) * (R > 3)), rays=5, n=9, m=5, th=.006)
        tube(M, [(s * .050, .10, -.03), (s * .085, .175, -.13), (s * .100, .235, -.205)], [.030, .024, .010], g, seg=8, n=9); tube(M, [(s * .100, .235, -.205), (s * .115, .12, -.235), (s * .125, .010, -.27)], [.010, .007, .006], d, seg=6, n=7); leg(M, [(s * .123, .012, -.268), (s * .128, .006, -.23), (s * .13, .004, -.20)], .008, d)
        for z, e in ((.09, .05), (.03, -.01)): leg(M, [(s * .035, .09, z), (s * .105, .115, z + e), (s * .135, .05, z + e * 1.6), (s * .15, .004, z + e * 2)], .010, d)
CON['chauchau'] = lambda M: nhaynhay(M, '#93C847', '#628F2E', '#B7D977'); CON['demen'] = lambda M: nhaynhay(M, '#8A5230', '#54301E', '#B9804E', .92, .20)
@con
def detrui(M):
    a, d = '#9A6B44', '#6B452B'; tube(M, [(0, .075, -.24), (0, .085, -.15), (0, .09, -.03), (0, .09, .03)], [.014, .052, .058, .044], lambda t, q, P: mix(a, d, .8 * sm(np.cos(t * pi * 16), .3, .7)), seg=11, n=16); ell(M, (0, .098, .085), (.066, .066, .085), lambda U: mix(d, a, .5 * sm(U[..., 1], .3, 1)), seg=12, ring=9); ell(M, (0, .088, .175), (.042, .040, .040), d, seg=10, ring=7); rau(M, .11, .20, d, .045, .07, .004)
    for s in S2:
        bot(M, (s * .030, .105, .198), .013); fin(M, [(s * .01, .152, .02), (s * .04, .135, .02)], [(s * .008, .138, -.10), (s * .035, .125, -.14), (s * .058, .11, -.08)], '#C9A070', rays=5, m=4, th=.005); tube(M, [(s * .010, .075, -.235), (s * .035, .09, -.33)], [.006, .001], d, seg=4, n=4)
        tube(M, [(s * .050, .075, .12), (s * .105, .065, .155), (s * .120, .050, .205)], [.028, .038, .032], a, seg=9, n=7, flat=.65); [tube(M, [(s * (.100 + i * .018), .045, .225 - abs(i - 1.5) * .008), (s * (.098 + i * .024), .032, .272 - abs(i - 1.5) * .014)], [.011, .002], '#F0DCB8', seg=5, n=3) for i in range(4)]
        for z, e in ((.02, .0), (-.08, -.08)): leg(M, [(s * .045, .06, z), (s * .12, .08, z + e), (s * .155, .004, z + e * 1.5)], .013, d)
@con
def boque(M):
    c = lambda t, a, P: mix('#A98A58', '#6E5632', sm(np.cos(t * pi * 2 * 8), .55, .85)); tube(M, [(0, .13, -.34), (0, .15, -.20), (0, .16, 0), (0, .17, .15), (0, .185, .24)], [.008, .016, .018, .015, .020], c, seg=8, n=30, bump=lambda t, a: .25 * sm(np.cos(t * pi * 16), .6, .9)); ell(M, (0, .19, .262), (.021, .020, .030), '#8F7244', seg=8, ring=6)
    for s in S2:
        bot(M, (s * .015, .20, .275), .009); tube(M, [(s * .008, .20, .285), (s * .05, .26, .36), (s * .06, .29, .47)], [.005, .004, .0015], '#6E5632', seg=4, n=6)
        for z, e in ((.16, .14), (.03, .02), (-.10, -.14)): leg(M, [(s * .012, .165, z), (s * .11, .245, z + e * .8), (s * .17, .10, z + e * 1.5), (s * .21, .004, z + e * 2)], .009, '#8F7244')
@con
def gongvo(M):
    tube(M, [(0, .085, -.15), (0, .095, -.04), (0, .095, .06), (0, .09, .12)], [.010, .024, .024, .018], lambda t, a, P: mix('#C9BFA8', '#4A3E34', sm(np.sin(a), -.3, .2)), seg=9, n=12); ell(M, (0, .095, .145), (.020, .019, .024), '#4A3E34', seg=8, ring=6); rau(M, .105, .16, '#2F2822', .05, .07, .003, .3)
    for s in S2:
        bot(M, (s * .018, .102, .15), .011)
        for z, zz, x in ((.08, .20, .11), (.0, .18, .27), (-.06, -.24, .25)): leg(M, [(s * .016, .09, z), (s * x * .55, .135, z + (zz - z) * .45), (s * x * .9, .05, z + (zz - z) * .85), (s * x, .008, zz)], .007, '#3A302A'); n = N(12); q = np.arange(n) / n * 2 * pi; V = np.array([[s * x + .040 * math.cos(w), .004, zz + .040 * math.sin(w)] for w in q] + [[s * x, .004, zz]]); M.add(V, [[n, (i + 1) % n, i] for i in range(n)], hx('#DDF4FA'))
@con
def domdom(M):
    ell(M, (0, .075, -.03), (.056, .050, .095), lambda U: mix('#3A3344', '#2A2432', sm(np.cos(U[..., 2] * 14), .4, .8)), seg=12, ring=10); ell(M, (0, .068, -.105), (.052, .048, .060), lambda U: mix('#D8F06A', '#FFFBC4', sm(-U[..., 2], -.3, .7)), seg=12, ring=8); ell(M, (0, .085, .075), (.056, .034, .044), lambda U: mix('#E2684A', '#2A2432', 1 - sm(np.abs(U[..., 0]), .25, .5)), seg=12, ring=7); ell(M, (0, .070, .118), (.030, .026, .024), '#2A2432', seg=9, ring=6); rau(M, .08, .135, '#2A2432', .05, .065, .004)
    for s in S2: bot(M, (s * .022, .078, .128), .014); canh(M, (s * .012, .118, .04), [(.0, .02), (.07, .02), (.10, -.05), (.075, -.15), (.02, -.16), (.0, -.05)], lambda u, v: mix('#4A4258', '#332C40', v), s, .30, n=10, m=5, th=.005)
    chan(M, '#2A2432', .035, .05, (.07, .02, -.03), .075, .007)
@con
def cuonchieu(M):
    K = [(.03, .060, -.27), (-.03, .060, -.16), (-.02, .062, -.05), (.03, .065, .06), (.025, .068, .17), (0, .075, .25)]; tube(M, K, [.022, .046, .050, .050, .049, .044], lambda t, a, P: mix(mix('#8A4450', '#C98A6A', sm(-np.sin(a), .2, .7)), '#4A2230', sm(np.cos(t * pi * 2 * 13), .35, .7)), seg=11, n=44, bump=lambda t, a: -.10 * sm(np.cos(t * pi * 2 * 13), .2, .8)); ell(M, (0, .078, .275), (.044, .042, .034), '#5A2A38', seg=11, ring=7); rau(M, .10, .295, '#E0A24E', .05, .06, .006, .4)
    for s in S2:
        bot(M, (s * .024, .092, .298), .012)
        for i in range(13): t = .05 + i * .07; p = cur(K, [t])[0]; w = .035 * math.sin(i * 1.3); tube(M, [(p[0] + s * .035, .035, p[2]), (p[0] + s * .075, .030, p[2] + w * .5), (p[0] + s * .09, .002, p[2] + w)], [.006, .005, .002], '#E8B066', seg=4, n=4)
def xoan(M, c, r0, vong, col, rr, truc=0., squash=1., n=40, seg=10, hep=1., bump=None): # vỏ ốc xoắn trong mặt yz, truc: nhô sang hai bên
    th = np.linspace(0, 2 * pi * vong, 26); q = r0 * np.exp(-th * .19); P = np.stack([np.linspace(0, truc, 26), c[1] + q * np.sin(th) * squash, c[2] + q * np.cos(th)], 1) + [c[0], 0, 0]; tube(M, P, rr * np.exp(-th * .19), col, seg=seg, n=n, bump=bump)
@con
def ocsen(M):
    def b(t, a, P): return mix(mix('#F2D9AE', '#DDB57C', sm(np.sin(a), -.2, .7)), '#C99A62', .5 * sm(np.sin(t * 60) * np.sin(a * 7), .4, .7) * (R > 3))
    tube(M, [(0, .022, -.26), (0, .035, -.14), (0, .045, 0), (0, .055, .12), (0, .12, .19), (0, .155, .215)], [.008, .044, .056, .050, .042, .040], b, seg=12, n=18, flat=.85); ell(M, (0, .165, .228), (.042, .038, .042), '#EBCB98', seg=11, ring=7)
    xoan(M, (0, .185, -.05), .095, 2.3, lambda t, a, P: mix(mix('#C27E4C', '#7E4328', sm(np.cos(a * 1), .2, .8)), '#F0C896', .9 * sm(np.cos(a * 2 + .6), .75, .95)), .075, .0, n=44, seg=13); ell(M, (0, .175, -.05), (.085, .085, .085), '#B26E42', seg=14, ring=9)
    for s in S2: tube(M, [(s * .018, .19, .235), (s * .035, .25, .26), (s * .045, .285, .265)], [.010, .008, .008], '#EBCB98', seg=7, n=6); bot(M, (s * .046, .292, .268), .014); tube(M, [(s * .016, .155, .262), (s * .026, .145, .295)], [.007, .005], '#EBCB98', seg=5, n=3)
def cua(M, a, d, bung='#FFF0D6', w=.19, l=.125, h=.065, k=1., y=.125, gai=0, hoa=None, mat=.07, can=1., cuong=.05, chanL=.18, seg=20, che=None, bep=False): # cua: mai, càng, tám chân có khớp
    che = che or a
    def wp(P, U): P = P.copy(); P[..., 0] *= 1 + .10 * np.clip(U[..., 2], -1, 1); P[..., 1] *= np.where(U[..., 1] < 0, .75, 1); P[..., 2] += .012 * np.cos(U[..., 0] * 3); return P
    def c(U): C = mix(bung, a, sm(U[..., 1], -.28, -.05)); C = mix(C, hx(a) * 1.22 + .04, .8 * sm(U[..., 1], .55, 1)); C = C * (1 - .20 * np.exp(-((np.abs(U[..., 0]) - .32 - .15 * U[..., 2] ** 2) / .06) ** 2) * (U[..., 1] > 0) * (R > 3))[..., None]; return hoa(C, U) if hoa else C
    ell(M, (0, y, 0), (w, h, l), c, None, seg, 11, wp)
    for i in range(gai): t = (i + .5) / gai * pi * .9 + pi * .05; p = np.array([w * 1.06 * math.cos(t), y, l * math.sin(t)]); tube(M, [p * [.93, 1, .93], p * [1.06, 1.02, 1.10] + [0, .004, .004]], [.013, .001], a, seg=5, n=3, cap=False)
    for s in S2:
        tube(M, [(s * mat, y + h * .45, l * .72), (s * mat * 1.05, y + h * .45 + cuong, l * .88)], [.013, .012], a, seg=7, n=4); bot(M, (s * mat * 1.05, y + h * .5 + cuong + .012, l * .90), .023)
        K = [(s * w * .74, y - .01, l * .62), (s * (w * 1.02 + .02), y - .005, l * .95 + .02), (s * w * 1.0, y + .005, l + .085 * can)]; tube(M, K, [.024 * can, .030 * can, .026 * can], che, seg=9, n=8); q = np.array(K[-1]); o = np.array([-s * .030 * can, .006, .055 * can]); ell(M, q + o * .7, (.046 * can, .042 * can, .062 * can), lambda U: mix(che, hx(che) * 1.2 + .05, sm(U[..., 1], .2, .9)), (0, -s * .5, 0), 12, 8)
        for g, r in ((1, 1.), (-1, .8)): e = np.array([-s, 0, 0.]) * g; tube(M, [q + o * 1.1 + e * .020 * can, q + o * 2.0 + e * .032 * can + [0, .006, 0], q + o * 2.75 + e * .006 * can + [0, .004, .004]], [.024 * can * r, .018 * can * r, .004], d, seg=8, n=8)
        for i in range(4):
            z = l * (.45 - i * .36); e = (.07 - i * .055) * k; x = w * .80; x1 = x + chanL * .50
            if bep and i == 3: leg(M, [(s * x, y - .015, z), (s * x1, y + .02, z + e)], .017, a) if False else tube(M, [(s * x, y - .015, z), (s * (x + .07), y, z - .05)], [.016, .014], a, seg=7, n=4); ell(M, (s * (x + .105), y - .005, z - .085), (.042, .010, .028), d, (0, s * .7, 0), 9, 5); continue
            leg(M, [(s * x, y - .02, z), (s * x1, y + .035, z + e * .6), (s * (x + chanL * .86), y * .45, z + e), (s * (x + chanL), .003, z + e * 1.25)], .018 if chanL < .25 else .014, che if i % 2 else a, 7)
CON['conggio'] = lambda M: cua(M, '#F2A268', '#FFE3C4', w=.135, l=.105, h=.075, y=.14, mat=.055, can=.95, cuong=.085, che='#E98A52', chanL=.17); CON['ghecon'] = lambda M: cua(M, '#5E97BE', '#F2F7FA', w=.165, l=.095, h=.052, gai=9, mat=.05, can=.95, hoa=lambda C, U: mix(C, '#E4F2F8', .9 * sm(np.sin(U[..., 0] * 15) * np.sin(U[..., 2] * 15), .5, .65) * (U[..., 1] > 0) * (1 if R > 3 else .5)), che='#3F76A6', bep=True)
CON['cuadong'] = lambda M: cua(M, '#8A6742', '#E9D2A8', w=.150, l=.115, h=.075, y=.125, mat=.055, can=1.15, che='#A57B4C', chanL=.16); CON['ghexanh'] = lambda M: cua(M, '#3F78B8', '#F0F6FA', w=.205, l=.105, h=.055, gai=11, mat=.055, can=1.25, che='#2F5FA0', hoa=lambda C, U: mix(C, '#CFE4F4', .85 * sm(np.sin(U[..., 0] * 13 + 1) * np.sin(U[..., 2] * 12), .35, .55) * (U[..., 1] > 0) * (1 if R > 3 else .5)), bep=True, chanL=.19)
@con
def cuahd(M):
    cua(M, '#DF5A34', '#FFE0B8', w=.185, l=.150, h=.085, y=.145, gai=13, mat=.045, can=1.3, che='#D24A2A', chanL=.22)
    for i in range(22): a = i * 2.4; q = math.sqrt((i + .5) / 22) * .78; p = np.array([.185 * q * math.cos(a), .145 + .085 * math.sqrt(1 - q * q), .150 * q * math.sin(a)]); d = nrm(p - [0, .08, 0]); tube(M, [p - d * .006, p + d * .030], [.013, .001], '#F7A44A', seg=5, n=3, cap=False)
@con
def cuanhen(M):
    cua(M, '#E77B4E', '#FFE6CC', w=.095, l=.105, h=.085, y=.245, gai=0, mat=.030, can=.85, cuong=.02, chanL=.40, che='#EE9A6C', k=1.9, seg=15)
    for i in range(14): a = i * 2.4; q = math.sqrt((i + .5) / 14) * .8; p = np.array([.095 * q * math.cos(a), .245 + .085 * math.sqrt(1 - q * q), .105 * q * math.sin(a)]); d = nrm(p - [0, .18, 0]); tube(M, [p - d * .004, p + d * .026], [.010, .001], '#FFC49A', seg=4, n=2, cap=False)
@con
def kienlua(M):
    c, d = '#CF4A2C', '#8E2A1C'; ell(M, (0, .095, -.125), (.056, .050, .078), lambda U: mix(c, d, sm(-U[..., 2], -.2, .7)), seg=12, ring=9); ell(M, (0, .080, -.040), (.019, .024, .020), d, seg=8, ring=6); ell(M, (0, .090, .035), (.032, .032, .056), c, seg=10, ring=7)
    def w(P, U): P = P.copy(); P[..., 0] *= 1 + .18 * np.clip(-U[..., 2], -1, 1); return P
    ell(M, (0, .098, .135), (.050, .042, .052), c, seg=12, ring=8, warp=w)
    for s in S2: bot(M, (s * .040, .108, .150), .013); tube(M, [(s * .022, .082, .178), (s * .032, .078, .212), (s * .006, .076, .228)], [.010, .008, .002], d, seg=5, n=5); tube(M, [(s * .020, .125, .170), (s * .065, .165, .205), (s * .075, .135, .275)], [.005, .005, .004], d, seg=5, n=7)
    chan(M, d, .025, .08, (.065, .035, .0), .15, .009, (.09, .0, -.11), .05)
@con
def nhenvuon(M):
    ell(M, (0, .135, -.095), (.080, .076, .105), lambda U: mix(mix('#F7CF2E', '#FFF0A0', sm(np.abs(U[..., 0]), .55, .9)), '#25202A', sm(np.cos(U[..., 2] * 10.5 + .5), .25, .45) * (U[..., 1] > -.35)), seg=14, ring=13); ell(M, (0, .105, .045), (.050, .040, .058), '#D8D2C4', seg=11, ring=8)
    for s in S2:
        bot(M, (s * .017, .130, .088), .012); bot(M, (s * .034, .122, .076), .008); ell(M, (s * .016, .085, .105), (.013, .026, .014), '#4A3E3A', seg=6, ring=5)
        for z, e, L in ((.07, .17, 1.05), (.045, .07, .9), (.02, -.05, .85), (.0, -.17, 1.05)): K = [(s * .03, .10, z), (s * .12 * L, .235, z + e * .5), (s * .20 * L, .15, z + e), (s * .25 * L, .004, z + e * 1.3)]; tube(M, K, [.010, .010, .007, .003], lambda t, a, P: mix('#F2C530', '#25202A', sm(np.cos(t * pi * 2 * 3), -.1, .1)), seg=5, n=12)
@con
def bocap(M):
    c, d = '#4A423C', '#2E2824'; tube(M, [(0, .075, -.11), (0, .085, 0), (0, .085, .10), (0, .08, .135)], [.050, .066, .062, .046], lambda t, a, P: mix(c, d, .9 * sm(np.cos(t * pi * 2 * 6), .5, .85) * (t < .72)), seg=12, n=26, flat=.72)
    th = np.linspace(0, 1, 6); K = [(0, .075, -.12), (0, .09, -.22), (0, .17, -.29), (0, .27, -.28), (0, .335, -.20), (0, .345, -.13)]; tube(M, K, [.034, .030, .027, .024, .022, .020], lambda t, a, P: mix(c, d, sm(np.cos(t * pi * 2 * 5.5), .4, .8)), seg=9, n=32, bump=lambda t, a: -.22 * sm(np.cos(t * pi * 2 * 5.5), .3, .9)); ell(M, (0, .335, -.095), (.024, .028, .034), '#7A4A34', seg=9, ring=7); tube(M, [(0, .33, -.07), (0, .305, -.035), (0, .262, -.030)], [.012, .007, .001], '#C4623A', seg=6, n=5)
    for s in S2:
        bot(M, (s * .014, .128, .115), .010); tube(M, [(s * .040, .075, .12), (s * .125, .085, .16), (s * .125, .08, .235)], [.017, .018, .020], c, seg=8, n=9); ell(M, (s * .118, .08, .265), (.036, .028, .044), c, seg=10, ring=7); [tube(M, [(s * .118 + g * .018, .08, .29), (s * .118 + g * .026, .082, .335), (s * .118 + g * .004, .08, .372)], [.015, .011, .002], d, seg=6, n=6) for g in S2]
        for i in range(4): z = .09 - i * .055; e = .07 - i * .06; leg(M, [(s * .045, .07, z), (s * .115, .115, z + e * .5), (s * .165, .05, z + e), (s * .195, .003, z + e * 1.3)], .011, '#7A6A5A')
@con
def saurom(M):
    K = [(0, .060, -.26), (0, .075, -.16), (0, .115, -.05), (0, .090, .06), (0, .070, .16), (0, .085, .24)]; k = 9; tube(M, K, [.036, .056, .058, .058, .056, .050], lambda t, a, P: mix(mix('#F39A33', '#FBE0A0', sm(-np.sin(a), .3, .8)), '#3C3648', sm(np.cos(t * pi * 2 * k), .1, .35)), seg=12, n=40, bump=lambda t, a: .12 * np.abs(np.sin(t * pi * k)) - .06); ell(M, (0, .095, .285), (.050, .048, .040), '#3C3648', seg=12, ring=8); g = np.random.default_rng(3)
    for i in range(k):
        t = (i + .5) / k; p = cur(K, [t])[0]
        for j in range(6): a = .15 + j * .57; d = np.array([math.cos(a), math.sin(a), 0]); tube(M, [p + d * .050, p + d * .088 + [0, 0, -.006], p + d * .118 + [0, -.004, -.022]], [.0045, .003, .0008], '#FFF1D2' if i % 2 else '#6A6078', seg=3, n=3, cap=False)
        for s in S2: ell(M, (s * .030, max(p[1] - .052, .012), p[2]), (.012, .016, .012), '#3C3648', seg=6, ring=4)
    for s in S2: bot(M, (s * .026, .108, .312), .014)
def ocvo(M, K, rr, col, n=30, seg=12, **o): tube(M, K, rr, col, n=n, seg=seg, **o)
def ocxoan(M, c, d, r, L, vong, col, seg=12, n=60, gai=0, gc='#FFF0D6'): # ốc hình chóp xoắn quanh trục d
    d = nrm(d); u = nrm(np.cross(d, [0, 1, .01])); v = np.cross(u, d); th = np.linspace(0, 1, 40); q = (1 - th) ** 1.15; P = np.array(c) + d * (L * th ** .85)[:, None] + (u * np.cos(th * 2 * pi * vong)[:, None] + v * np.sin(th * 2 * pi * vong)[:, None]) * (r * .46 * q)[:, None]; rr = r * .60 * q + .004; tube(M, P, rr, col, seg=seg, n=n)
    for i in range(gai): t = i / gai * .72; j = int(t * 39); ax = np.array(c) + d * L * th[j] ** .85; e = nrm(P[j] - ax); tube(M, [P[j] + e * rr[j] * .8, P[j] + e * (rr[j] + .055 * q[j] + .012)], [.016 * q[j] + .003, .001], gc, seg=5, n=3, cap=False)
@con
def ocmuon(M):
    ocxoan(M, (0, .125, -.01), (.25, .35, -1), .135, .27, 3.2, lambda t, a, P: mix(mix('#EFD2A4', '#C0743F', sm(np.cos(a * 1 + .5), .1, .6)), '#FFF6E6', .5 * sm(np.cos(a * 3), .7, .9)), 12, 64); tube(M, [(0, .10, .02), (-.01, .085, .10), (-.01, .085, .15)], [.060, .048, .036], '#E8705E', seg=10, n=6)
    for s in S2:
        tube(M, [(s * .016 - .01, .11, .15), (s * .024 - .01, .165, .175)], [.008, .007], '#E8705E', seg=6, n=4); bot(M, (s * .024 - .01, .178, .178), .016); tube(M, [(s * .01, .10, .17), (s * .06, .16, .25), (s * .09, .15, .34)], [.004, .003, .001], '#F7A48E', seg=4, n=7)
        k = 1.25 if s > 0 else .95; tube(M, [(s * .035, .075, .11), (s * .085, .06, .16), (s * .075, .055, .215)], [.016 * k, .020 * k, .020 * k], '#E8705E', seg=8, n=7); ell(M, (s * .066, .056, .235), (.032 * k, .027 * k, .036 * k), '#EE8272', seg=10, ring=7); [tube(M, [(s * .062 + g * .014, .056, .25), (s * .060 + g * .018, .058, .285), (s * .060 + g * .003, .056, .31)], [.013 * k, .010 * k, .002], '#FFD9C8', seg=6, n=5) for g in S2]
        for z, e in ((.10, .02), (.06, -.04)): leg(M, [(s * .035, .07, z), (s * .12, .095, z + e), (s * .165, .003, z + e * 2)], .013, '#D9584A')
@con
def datrang(M):
    cua(M, '#DCC8A0', '#FFF4DC', w=.088, l=.070, h=.056, y=.105, mat=.026, can=.62, cuong=.055, che='#CBB284', chanL=.125, seg=15, hoa=lambda C, U: mix(C, '#9A8460', .7 * sm(np.sin(U[..., 0] * 12) * np.sin(U[..., 2] * 11 + 1), .4, .6) * (U[..., 1] > 0))); sand = lambda U: mix('#D9BE8C', '#B89660', sm(np.sin(U[..., 0] * 23) * np.sin(U[..., 1] * 21) * np.sin(U[..., 2] * 22), .2, .5) * (R > 3) + .5 * sm(-U[..., 1], 0, 1))
    for x, z, r in ((0, .165, .052), (-.15, .18, .026), (-.10, .25, .024), (-.03, .28, .025), (.06, .265, .026), (.13, .22, .025)): ell(M, (x, r, z), (r,) * 3, sand, seg=11, ring=8)

# ----- đáy biển
@con
def rongnho(M):
    for i in range(6):
        b = i * 2 * pi / 6 + .3; d = np.array([math.cos(b), 0, math.sin(b)]); K = [d * .02, d * .06 + [0, .14, 0], d * .11 + [0, .28, 0], d * .18 + [0, .40, 0]]; tube(M, K, [.011, .009, .007, .004], '#3E8F55', seg=6, n=8)
        for j in range(11): t = .22 + j * .075; p = cur(K, [t])[0]; a = j * 2.4; r = .031 * (1.1 - .5 * t); q = p + np.array([math.cos(a), .15, math.sin(a)]) * r * .95; ell(M, q, (r, r * 1.05, r), lambda U: mix('#4FAE62', '#B6F09C', sm(U[..., 1] + U[..., 0] * .4, -.2, 1)), seg=7, ring=5)
@con
def haiquy(M):
    tube(M, [(0, .01, 0), (0, .08, 0), (0, .16, 0), (0, .20, 0)], [.155, .125, .130, .150], lambda t, a, P: mix(mix('#A83A62', '#E0708F', sm(t, 0, 1)), '#F6A9B8', .7 * sm(np.cos(a * 12), .5, .9)), seg=18, n=9, cap=False); ell(M, (0, .195, 0), (.148, .025, .148), '#C4506E', seg=18, ring=6); ell(M, (0, .215, 0), (.040, .012, .040), '#7A2444', seg=12, ring=5)
    for i in range(34): a = i * 2.4; q = .045 + .105 * math.sqrt((i + .5) / 34); d = np.array([math.cos(a), 0, math.sin(a)]); s = .6 + 5 * q; w = np.array([-d[2], 0, d[0]]) * .018 * math.sin(i * 1.7); K = [d * q + [0, .20, 0], d * (q + .012 * s) + [0, .275, 0] + w, d * (q + .035 * s) + [0, .335 - q * .25, 0] - w]; tube(M, K, [.014, .013, .013], lambda t, a_, P: mix('#F7A3B4', '#FFF2D0', sm(t, .45, 1)), seg=6, n=6)
@con
def nhumbien(M):
    ell(M, (0, .135, 0), (.115, .095, .115), lambda U: mix('#4A2A58', '#8A5A9C', .8 * sm(np.cos(np.arctan2(U[..., 2], U[..., 0]) * 10), .4, .9)), seg=18, ring=10)
    for i in range(96 if R < 3 else 190): n_ = 96 if R < 3 else 190; y = 1 - 1.86 * (i + .5) / n_; q = math.sqrt(1 - y * y); a = i * 2.39996; d = np.array([q * math.cos(a), y, q * math.sin(a)]); p = d * [.112, .092, .112] + [0, .135, 0]; L = .135 * (.8 + .35 * ((i * 7) % 5) / 4) * (.55 + .45 * sm(y, -1, -.1)); e = p + nrm(d * [1, 1.1, 1]) * L; e[1] = max(e[1], .003); tube(M, [p, e], [.0085 if R < 3 else .007, .0008], lambda t, a_, P: mix('#3A1F48', '#A97ABC', sm(t, .2, 1)), seg=4, n=2, cap=False)
@con
def haisam(M):
    c = lambda t, a, P: mix(mix('#E0B48C', '#8A5238', sm(np.sin(a), -.45, .1)), '#5E3424', .7 * sm(np.sin(t * 40) * np.sin(a * 4 + t * 9), .35, .6)); tube(M, [(0, .075, -.27), (.01, .085, -.15), (0, .09, 0), (-.01, .088, .14), (0, .08, .25)], [.050, .085, .096, .088, .055], c, seg=16, n=24, bump=lambda t, a: .05 * np.sin(t * 46) * np.sin(a * 5))
    for i in range(34): a = .35 + (i * .83) % 2.45; z = -.24 + i * .0145; p = np.array([math.cos(a) * .088, .088 + math.sin(a) * .088, z]); d = nrm(p - [0, .088, z]); tube(M, [p - d * .01, p + d * .032], [.014, .002], '#C98A62', seg=5, n=3, cap=False)
    for i in range(10): a = i * 2 * pi / 10; d = np.array([math.cos(a), math.sin(a), 0]); tube(M, [d * .022 + [0, .078, .285], d * .050 + [0, .078, .325], d * .075 + [0, .078, .335]], [.010, .008, .011], '#F2CFA4', seg=5, n=5)
@con
def suaden(M):
    n, m = N(13), N(22); t = np.linspace(0, 1, n); a = np.arange(m) / m * 2 * pi; th = .06 + t * 1.75; r = .205 * np.sin(np.minimum(th, 1.62)) ** .85; y = .34 + .20 * np.cos(th); P = np.stack([r[:, None] * np.cos(a), y[:, None] - .016 * (t ** 6)[:, None] * np.cos(a * 11), r[:, None] * np.sin(a)], -1); A = np.repeat(a[None], n, 0); T = np.repeat(t[:, None], m, 1); C = mix(mix('#F4FCFF', '#9FD8F7', sm(T, .1, .8)), '#C3A6F2', sm(T, .84, .97)); C = mix(C, '#E8B9F0', .75 * np.exp(-((np.hypot(P[..., 0], P[..., 2]) - .09) / .03) ** 2) * sm(np.cos(A * 4), -.1, .5)); closed(M, P, C)
    for i in range(6): b = i * pi / 3; d = np.array([math.cos(b), 0, math.sin(b)]); w = np.array([-d[2], 0, d[0]]); K = np.array([d * .07 + [0, .33, 0], d * .09 + [0, .24, 0] + w * .03, d * .075 + [0, .16, 0] - w * .03, d * .09 + [0, .08, 0] + w * .025, d * .08 + [0, .02, 0]]); fin(M, K + w * .024, K - w * .024, lambda u, v: mix('#F3D5FA', '#B98AE8', sm(u, .2, 1)), rays=3, n=15, m=3, th=.006, wave=.01)
    for i in range(16): b = i * pi / 8 + .2; d = np.array([math.cos(b), 0, math.sin(b)]); L = .15 + .05 * (i % 3); tube(M, [d * .195 + [0, .325, 0], d * .205 + [.01 * math.sin(i), .325 - L * .5, 0], d * .19 + [0, .325 - L, .012 * math.cos(i * 2)]], [.006, .005, .002], '#A9D8F7', seg=4, n=6)
    for s in S2: bot(M, (s * .055, .385, .182), .019); ell(M, (s * .095, .352, .176), (.022, .012, .008), '#F7A9C8', (0, s * .5, 0), 8, 5)
@con
def baongu(M):
    def w(P, U): P = P.copy(); P[..., 1] *= np.where(U[..., 1] < 0, .25, 1); P[..., 1] += .010 * np.cos(np.hypot(P[..., 0] + .09, P[..., 2] - .0) * 130) * (U[..., 1] > 0) * (R > 2); return P
    def c(U): x = U[..., 0] * .225; z = U[..., 2] * .165; q = np.hypot(x + .09, z); C = mix(mix('#8A5A48', '#C98A6A', .5 + .5 * np.sin(q * 95)), '#6FC4B4', .55 * sm(np.sin(q * 48 + np.arctan2(z, x + .09) * 2), .3, .8)); return mix(C, '#F6DDB8', 1 - sm(U[..., 1], -.12, .0))
    ell(M, (0, .045, 0), (.225, .115, .165), c, (0, .3, .06), 24, 13, w); ell(M, (-.088, .145, .03), (.034, .022, .030), '#A8D8C4', (0, .3, .3), 10, 7)
    for i in range(6): a = .15 + i * .25; p = np.array([-.02 + .165 * math.cos(a) * .95, .0, .125 * math.sin(a) + .0]); p[1] = .045 + .115 * math.sqrt(max(0, 1 - (p[0] / .225) ** 2 - (p[2] / .165) ** 2)) + .0; r = .016 - i * .0012; n = N(9, 7); q = np.arange(n) / n * 2 * pi; tube(M, [p + [r * math.cos(x), .003, r * math.sin(x)] for x in np.append(q, q[0])], [.005], '#F0C9A0', seg=5, n=n * 2, cap=False); ell(M, p, (r, .004, r), '#2E1D1C', seg=8, ring=4)
def xuctu(M, n, c, d, y0, r0, L, rr, curl=1., lo=0., cup=True, ring=None):
    for i in range(n):
        a = (i + .5) * 2 * pi / n; e = np.array([math.cos(a), 0, math.sin(a)]); w = np.array([-e[2], 0, e[0]]) * (1 if i % 2 else -1); K = [e * r0 + [0, y0, 0], e * (r0 + L * .35) + [0, y0 * .38, 0], e * (r0 + L * .72) + [0, .026, 0] + w * .03, e * (r0 + L) + [0, .035, 0] + w * .075 * curl, e * (r0 + L * .98) + [0, .085 * curl, 0] + w * .125 * curl, e * (r0 + L * .84) + [0, .075 * curl, 0] + w * .12 * curl]
        def col(t, q, P): C = mix(d, c, sm(P[..., 1] - cur(K, t.ravel())[:, 1].reshape(t.shape), -.012, .004)); return ring(C, t, q) if ring else C
        tube(M, K, [rr, rr * .85, rr * .66, rr * .48, rr * .32, rr * .12], col, seg=9, n=18)
@con
def bachtuoc(M):
    c, d = '#E4604F', '#FFC9B4'; spot = lambda U: mix(mix(c, '#F38A74', sm(U[..., 1], .2, 1)), '#B93E38', .6 * sm(np.sin(U[..., 0] * 11) * np.sin(U[..., 1] * 10 + 1) * np.sin(U[..., 2] * 9 + .5), .25, .4) * (R > 3)); ell(M, (0, .335, -.045), (.145, .165, .150), spot, (-.25, 0, 0), 18, 12); tube(M, [(0, .25, -.01), (0, .16, .01), (0, .09, .01)], [.115, .098, .105], c, seg=14, n=6); xuctu(M, 8, c, d, .10, .060, .235, .046); tube(M, [(0, .185, .085), (0, .175, .14), (0, .165, .155)], [.026, .024, .026], '#F38A74', seg=9, n=5); ell(M, (0, .163, .172), (.015, .015, .006), '#6B2322', seg=8, ring=4)
    for s in S2: ell(M, (s * .078, .262, .075), (.038, .036, .034), c, seg=10, ring=7); eye(M, (s * .082, .268, .092), (s * .45, .12, 1), .032, '#FFD98A', '#FFF6E8'); ell(M, (s * .085, .212, .095), (.018, .009, .007), '#FFA79A', (0, s * .6, 0), 8, 4)
@con
def bachtuocdom(M):
    c, d = '#F2CB5E', '#FFF1C4'; bl = '#1F6FE0'
    def ring2(C, k): return mix(mix(C, '#3A2E2A', k[0]), bl, k[1])
    g = np.random.default_rng(4); Q = nrm(np.array([(math.cos(i * 2.4) * math.sqrt(1 - y * y), y, math.sin(i * 2.4) * math.sqrt(1 - y * y)) for i, y in enumerate(np.linspace(.92, -.5, 17))]))
    def sp(U): e = np.min([np.linalg.norm(U - q, axis=-1) for q in Q], 0); return mix(mix(mix(c, '#F8DE8C', sm(U[..., 1], .2, 1)), '#4A3526', band(e, .0, .26, .02)), bl, band(e, .10, .20, .025))
    ell(M, (0, .28, -.03), (.105, .125, .110), sp, (-.2, 0, 0), 22 if R < 3 else 18, 16 if R < 3 else 12); tube(M, [(0, .21, 0), (0, .14, .01), (0, .08, .01)], [.085, .075, .085], c, seg=13, n=5); xuctu(M, 8, c, d, .085, .050, .215, .038, 1., ring=lambda C, t, q: mix(mix(C, '#4A3526', sm(np.cos(t * pi * 2 * 6), .2, .4) * (t > .1)), bl, sm(np.cos(t * pi * 2 * 6), .6, .75) * (t > .1)))
    for s in S2: ell(M, (s * .056, .218, .058), (.028, .027, .026), c, seg=9, ring=6); eye(M, (s * .060, .223, .072), (s * .45, .15, 1), .024, '#FFF1C4', '#FFF9E8')
def cangtom(M, s, K, r, c, d, big=1.): # càng tôm hùm
    K = np.array(K, float) * [s, 1, 1]; tube(M, K, [r, r * 1.05, r * 1.1], c, seg=8, n=8); q = K[-1]; ell(M, q + [-s * .004, .004, .055 * big], (.046 * big, .032 * big, .070 * big), lambda U: mix(c, hx(c) * 1.2 + .05, sm(U[..., 1], .1, .9)), (0, -s * .12, 0), 12, 8); [tube(M, [q + [g * .022 * big, .004, .095 * big], q + [g * .036 * big - s * .004, .006, .145 * big], q + [g * .006 - s * .008, .004, .195 * big]], [.021 * big * k, .016 * big * k, .003], d, seg=7, n=8) for g, k in ((1, 1.), (-1, .85))]
@con
def tomhum(M):
    a, d = '#D63A30', '#FFB59A'; tom(M, a, '#8E1F1E', '', [(0, .095, .0), (0, .10, -.10), (0, .09, -.21), (0, .065, -.31)], [.070, .070, .058, .040], 12); tube(M, [(0, .10, -.02), (0, .105, .07), (0, .095, .16), (0, .09, .19)], [.076, .080, .060, .034], lambda t, q, P: mix(mix('#FFC9AE', a, sm(np.sin(q), -.6, -.1)), '#8E1F1E', .5 * np.exp(-((t - .45) / .03) ** 2)), seg=14, n=12); tube(M, [(0, .125, .17), (0, .135, .25)], [.014, .001], a, seg=5, n=3)
    for i, x in enumerate((-.8, -.42, 0, .42, .8)): fin(M, [(x * .03 - .012, .06, -.31), (x * .03 + .012, .06, -.31)], [(x * .13 - .035, .045, -.41 + abs(x) * .03), (x * .145, .04, -.445 + abs(x) * .04), (x * .13 + .035, .045, -.41 + abs(x) * .03)], '#E8604C', rays=5, m=4, th=.012)
    for s in S2:
        tube(M, [(s * .030, .13, .17), (s * .040, .155, .195)], [.010, .009], a, seg=6, n=3); bot(M, (s * .042, .165, .20), .017); tube(M, [(s * .025, .10, .19), (s * .10, .19, .28), (s * .20, .22, .20), (s * .27, .20, .02)], [.008, .006, .004, .0015], '#E8705E', seg=5, n=14); cangtom(M, s, [(.05, .07, .12), (.13, .08, .17), (.135, .075, .25)], .020, a, d, 1.3 if s > 0 else 1.05)
        for i in range(4): z = .09 - i * .05; leg(M, [(s * .05, .07, z), (s * .13, .10, z + .02 - i * .02), (s * .17, .003, z + .03 - i * .035)], .012, '#C2332C')
@con
def tomtit(M):
    def c(t, a, P): C = mix(mix('#F4E6B8', '#3FA27E', sm(np.sin(a), -.5, .0)), '#E4D44E', .55 * sm(np.sin(a), .6, .95)); return mix(C, '#1F5F5C', sm(np.cos(t * pi * 2 * 9), .45, .8))
    tube(M, [(0, .065, -.32), (0, .085, -.20), (0, .09, -.05), (0, .09, .08), (0, .10, .16)], [.058, .068, .064, .056, .046], c, seg=12, n=44, flat=.66, bump=lambda t, a: -.10 * sm(np.cos(t * pi * 2 * 9), .2, .9)); ell(M, (0, .07, -.355), (.066, .032, .050), '#E8604C', seg=12, ring=7)
    for i in range(5): x = (i - 2) * .027; tube(M, [(x, .068, -.39), (x * 1.25, .066, -.44)], [.009, .001], '#3A6FC8', seg=5, n=3, cap=False)
    for s in S2:
        fin(M, [(s * .05, .06, -.33), (s * .055, .06, -.36)], [(s * .13, .05, -.36), (s * .135, .045, -.42), (s * .09, .05, -.43)], '#E85A8A', rays=5, m=4, th=.010); tube(M, [(s * .022, .12, .17), (s * .040, .17, .19)], [.009, .009], '#F2C14E', seg=6, n=3); ell(M, (s * .046, .188, .195), (.026, .020, .022), lambda U: mix('#F28BB0', '#2A1F38', np.exp(-(U[..., 1] / .22) ** 2)), (0, 0, s * .5), 10, 8); tube(M, [(s * .016, .11, .20), (s * .07, .19, .27), (s * .13, .20, .34)], [.006, .004, .001], '#3A6FC8', seg=4, n=7); fin(M, [(s * .03, .115, .18), (s * .035, .105, .17)], [(s * .10, .145, .22), (s * .125, .13, .18), (s * .09, .11, .15)], '#F2803D', rays=5, m=4, th=.008)
        tube(M, [(s * .040, .08, .15), (s * .095, .105, .19), (s * .085, .075, .27)], [.018, .024, .020], '#F2A03D', seg=8, n=9); tube(M, [(s * .085, .075, .27), (s * .072, .055, .225), (s * .066, .05, .20)], [.018, .016, .010], '#3FA27E', seg=7, n=5); ell(M, (s * .084, .072, .285), (.027, .027, .027), '#D9333A', seg=10, ring=7)
        for i in range(6): z = .09 - i * .06; leg(M, [(s * .045, .065, z), (s * .095, .07, z), (s * .11, .003, z + .01)], .010, '#F2C14E' if i < 3 else '#E85A8A')
def manh(M, c, R1, h, col, gon=0, ga=.0, ro=(0, 0, 0), lung=1, n=8, m=26, hole=.0, quat=None): # một mảnh vỏ: chỏm cong, mép lượn sóng
    n, m = N(n), N(m); v = np.linspace(.04, 1, n); a = np.arange(m) / m * 2 * pi; V, A = np.meshgrid(v, a, indexing='ij'); rx, rz = R1; g = 1 + ga * np.cos(A * gon) * V ** 2; f = quat(A) if quat else 1; x, z = rx * V * np.cos(A) * g * f, rz * V * np.sin(A) * g * f; y = h * (1 - V ** 2) + (ga * .6 * rx * np.cos(A * gon) * V ** 2); P = np.stack([x, y, z], -1); C = col(V, A) if callable(col) else hx(col) * np.ones(P.shape); Q = P.copy(); Q[..., 1] -= .010 + .012 * (1 - V); T = rot(ro).T; F = quads(n, m, True); c = np.array(c, float)
    top = (P @ T + c); bt = (Q @ T + c); i = np.arange(m); j = (i + 1) % m; cap = np.stack([np.full(m, n * m), j, i], 1)
    e = np.cross(top[1, 0] - top[0, 0], top[0, 1] - top[0, 0]); up = np.array([0, 1., 0]) @ T; fl = 1 if e @ up < 0 else -1; FF = np.concatenate([F, cap]); M.add(np.concatenate([top.reshape(-1, 3), top[0].mean(0)[None]]), FF[:, ::1 if fl > 0 else -1], np.concatenate([C.reshape(-1, 3), C[0].mean(0)[None]])); M.add(np.concatenate([bt.reshape(-1, 3), bt[0].mean(0)[None]]), FF[:, ::-1 if fl > 0 else 1], hx('#F7F1E6') * np.ones((n * m + 1, 3)))
@con
def traitai(M):
    sh = lambda V, A: mix(mix('#DDE3DC', '#A3B0AE', .5 + .5 * np.cos(V * 34)), '#8FA39E', .6 * sm(np.cos(A * 7), -.9, -.5)); q = lambda A: 1.
    manh(M, (0, .03, 0), (.30, .18), .0, sh, 7, .09, (0, 0, 0)); ell(M, (0, .045, 0), (.285, .060, .168), lambda U: mix('#A3B0AE', '#D9DFD8', .5 + .5 * np.cos(U[..., 1] * 12)), seg=24, ring=9); manh(M, (0, .235, -.115), (.29, .165), .075, sh, 7, .08, (-.95, 0, 0))
    def fl(V, A): return mix(mix('#1F4FA8', '#35C4D0', sm(np.cos(A * 7 + V * 3), -.2, .7)), '#7A4FC8', .7 * sm(np.sin(V * 20 + A * 3), .4, .8))
    n, m = N(5), N(42); v = np.linspace(.35, 1, n); a = np.arange(m) / m * 2 * pi; V, A = np.meshgrid(v, a, indexing='ij'); g = 1 + .10 * np.cos(A * 7) * V; P = np.stack([.262 * V * np.cos(A) * g, .098 + .028 * np.sin(A * 7 + 1.2) * V ** 2 + .012 * (1 - V), .150 * V * np.sin(A) * g], -1); i = np.arange(m); F = np.concatenate([quads(n, m, True), np.stack([np.full(m, n * m), (i + 1) % m, i], 1)]); C = fl(V, A); M.add(np.concatenate([P.reshape(-1, 3), [[0, .105, 0]]]), F, np.concatenate([C.reshape(-1, 3), hx('#1F4FA8')[None]])); ell(M, (.03, .135, .02), (.045,) * 3, lambda U: mix('#F3E6EE', '#FFFFFF', sm(U[..., 1], -.4, .7)), seg=13, ring=9); ell(M, (.045, .163, .042), (.009,) * 3, '#FFFFFF', seg=6, ring=4)
@con
def saogai(M):
    n, m = N(10), N(50); v = np.linspace(.03, 1, n); a = np.arange(m) / m * 2 * pi; V, A = np.meshgrid(v, a, indexing='ij'); k = (.5 + .5 * np.cos(A * 5)); r = .085 + .165 * k ** 1.25; x, z = r * V * np.sin(A), r * V * np.cos(A); h = .075 * np.sqrt(np.clip(1 - V ** 2.2, 0, 1)) * (.45 + .55 * (1 - .55 * V)); P = np.stack([x, h + .004, z], -1); C = mix(mix('#E8703C', '#F7A04E', sm(1 - V, 0, .9)), '#B93F2A', sm(V, .75, 1) * .8); i = np.arange(m); F = np.concatenate([quads(n, m, True), np.stack([np.full(m, n * m), i, (i + 1) % m], 1)[:, ::-1]]); V3 = np.concatenate([P.reshape(-1, 3), [[0, .08, 0]]]); M.add(V3, F, np.concatenate([C.reshape(-1, 3), hx('#F7A04E')[None]])); M.add(V3 * [1, 0, 1], F[:, ::-1], hx('#FFD9B0') * np.ones((len(V3), 3)))
    for i in range(5):
        b = i * 2 * pi / 5
        for j in range(6):
            for s in ((0,) if j in (0, 5) else (-1, 0, 1)): q = .035 + j * .036; w = s * .026 * (1 - j * .11); d = np.array([math.sin(b), 0, math.cos(b)]); p = d * q + np.array([d[2], 0, -d[0]]) * w; y = .072 * math.sqrt(max(.05, 1 - (q / .25) ** 2.2)) * (.45 + .55 * (1 - .55 * q / .25)) * (1 - .22 * abs(s)); ell(M, (p[0], y + .008, p[2]), (.0105 - j * .0007, .014, .0105 - j * .0007), '#FFF0CC', seg=6, ring=4)
@con
def ocanhvu(M): # vỏ xoắn trong mặt xy, miệng về +x
    th = np.linspace(0, 2 * pi * 1.55, 26); q = .150 * np.exp(-th * .20); K = np.stack([-.03 + q * np.sin(th) * 1.0, .245 - 0 * th + q * np.cos(th) * -1 * -1, 0 * th], 1); K = np.stack([-.02 + q * np.sin(th + 1.9), .24 + q * np.cos(th + 1.9), 0 * th], 1)
    def c(t, a, P): s = np.cos(a * 1); e = np.hypot(P[..., 0] + .02, P[..., 1] - .24); k = sm(np.sin(t * 58 + .9 * np.cos(a * 2)), .05, .35) * sm(t, .10, .16); return mix(mix('#FFF6E4', '#FBE3C2', .5), '#C9512E', k * sm(e, .03, .09))
    tube(M, K, np.append(.118 * np.exp(-th * .20), []), c, seg=16, n=60); p = K[0]; T = nrm(K[0] - K[1]); ell(M, p + T * .045, (.085, .085, .075), '#F7C9A8', seg=13, ring=9); up = np.array([-T[1], T[0], 0]); up = up if up[1] > 0 else -up; ell(M, p + T * .035 + up * .070, (.085, .035, .066), '#D9713F', (0, 0, math.atan2(T[1], T[0])), 12, 7)
    for i in range(16): a = i * 2.4; r = .052 * math.sqrt((i + .5) / 16); o = up * r * math.sin(a) + np.array([0, 0, r * math.cos(a)]); K2 = [p + T * .10 + o, p + T * .165 + o * 1.5, p + T * (.21 + .02 * (i % 3)) + o * 2.1 + [0, -.03, 0]]; tube(M, K2, [.013, .010, .004], '#FBE0CC' if i % 2 else '#F0AE8C', seg=6, n=6)
    for z in S2: eye(M, p + T * .055 + up * .010 + [0, 0, z * .062] + up * .012, (.3, .1, z), .040, '#F4D98A')
@con
def ocgai(M):
    ocxoan(M, (0, .135, .05), (.12, .30, -1), .165, .30, 2.9, lambda t, a, P: mix(mix('#F0CF9E', '#C47C48', sm(np.cos(a * 1 + .8), -.1, .7)), '#B0663C', .7 * sm(np.cos(a * 4), .75, .95)), 13, 62, 24); tube(M, [(0, .095, .10), (.0, .07, .19), (-.015, .055, .29)], [.050, .032, .010], '#F0D2A4', seg=10, n=9)
    ell(M, (-.035, .085, .145), (.055, .035, .078), lambda U: mix('#F7A3A8', '#D9606E', 1 - sm(np.hypot(U[..., 0], U[..., 2]), .3, .8)), (.25, 0, .5), 14, 8)
@con
def sanho(M):
    g = np.random.default_rng(12); ell(M, (0, .025, 0), (.15, .050, .12), lambda U: mix('#8A7C74', '#B5A69A', sm(U[..., 1], 0, 1)), seg=16, ring=7, warp=lambda P, U: P * (1 + .12 * np.sin(U[..., 0:1] * 6) * np.cos(U[..., 2:] * 5)))
    def nh(p, d, L, r, k):
        q = p + d * L; b = g.normal(size=3) * .012; tube(M, [p, (p + q) / 2 + b, q], [r, r * .86, r * .74], lambda t, a, P: mix('#D8342F', '#F2695C', sm(P[..., 1], .05, .42)), seg=8 if k > 1 else 7, n=5)
        if k == 0: ell(M, q, (r * .95,) * 3, '#FFD2C4', seg=7, ring=5); return
        for s in S2 if k < 3 else (-1, 0, 1): w = g.uniform(.45, .75); e = nrm(np.array([d[0] * .7 + s * w * math.cos(k * 1.3), d[1] + .25, d[2] * .7 + s * w * math.sin(k * 1.3)])); nh(q, e, L * g.uniform(.68, .88), r * .74, k - 1)
    nh(np.array([0, .05, 0.]), np.array([0, 1., 0]), .12, .034, 3)
@con
def hauda(M):
    ell(M, (0, .05, 0), (.24, .075, .18), lambda U: mix('#7C746E', '#A39A90', sm(U[..., 1], .0, 1)), seg=18, ring=8, warp=lambda P, U: P * (1 + .10 * np.sin(U[..., 0:1] * 7) * np.cos(U[..., 2:] * 6)))
    for i, (x, z, s, r) in enumerate(((-.10, .06, 1.05, .3), (.10, .05, 1, -.5), (0, -.07, 1.1, 1.4))):
        c = lambda V, A: mix(mix('#7E7C8C', '#C9C6CF', .5 + .5 * np.cos(V * 26 + np.cos(A * 3))), '#5E5C6C', .5 * sm(V, .85, 1)); manh(M, (x, .135, z), (.105 * s, .075 * s), -.030, c, 9, .07, (.15, r, .1), n=7, m=27); n = N(5); ell(M, (x, .130, z), (.080 * s, .020, .055 * s), lambda U: mix('#FBF7F2', '#C9B8C8', sm(np.hypot(U[..., 0], U[..., 2]), .55, .95)), (.15, r, .1), 14, 6); ell(M, (x + .008, .144, z), (.046 * s, .014, .030 * s), '#E6D6C4', (.15, r + .2, .1), 11, 6); d = rot((0, r, 0)) @ np.array([0, 0, -.060 * s]); manh(M, (x + d[0], .200, z + d[2]), (.105 * s, .072 * s), .030, c, 9, .07, rot_e(r), n=7, m=27)
    ell(M, (-.085, .165, .075), (.021,) * 3, '#FFFDF8', seg=10, ring=7); ell(M, (-.078, .178, .088), (.005,) * 3, '#FFFFFF', seg=5, ring=4)
def rot_e(r): return (-1.05, r, .0)
@con
def vem(M):
    for i, (x, z, l, f) in enumerate(((-.15, .0, -.34, .25), (-.05, .05, -.10, -.1), (.06, .0, .12, .15), (.16, .04, .34, -.2))):
        h = .145 + .012 * (i % 2); T = rot((.10 * (i % 2 * 2 - 1), f, -l))
        for s in S2:
            n, m = N(13), N(14); t = np.linspace(.02, .98, n); w = cur([.018, .046, .068, .076, .074, .056, .02], t)[:, 0]; a = np.linspace(0, pi, m); P = np.stack([w[:, None] * np.cos(a), np.repeat((t * h * 2)[:, None], m, 1), s * (.006 + .58 * w[:, None] * np.sin(a))], -1); P[..., 0] += .018 * np.sin(t * pi)[:, None]; k = np.sin(np.repeat((t * 40)[:, None], m, 1)); C = mix(mix('#123F48', '#2F9A86', sm(t, .15, .95)[:, None] * np.ones((1, m))), '#7FD0A8', .35 * sm(k, .5, .95)); C = mix(C, '#8A6A2E', (1 - sm(t, .02, .14))[:, None] * np.ones((1, m))); F = quads(n, m, False); M.add(P @ T.T + [x, .012, z], F[:, ::-1] if s > 0 else F, C.reshape(-1, 3))
            fin(M, np.stack([.018 * np.sin(t * pi) + w * .96, t * h * 2, 0 * t + s * .006], 1) @ T.T + [x, .012, z], np.stack([.018 * np.sin(t * pi) - w * .96, t * h * 2, 0 * t + s * .006], 1) @ T.T + [x, .012, z], '#F29A4E', rays=2, n=9, m=3, th=.004)
    for i in range(9): a = i * 2.4; tube(M, [(0, .03, .02), (.07 * math.cos(a), .02, .06 * math.sin(a)), (.20 * math.cos(a), .003, .12 * math.sin(a))], [.007, .005, .002], '#5E4A2A', seg=4, n=5)
@con
def bobien(M):
    for i in range(8):
        z = .17 - i * .055; w = [.105, .128, .142, .148, .146, .138, .122, .10][i]; h = [.072, .088, .098, .102, .10, .094, .082, .068][i]
        def wp(P, U): P = P.copy(); P[..., 1] = np.where(U[..., 1] < 0, P[..., 1] * .25, P[..., 1]); P[..., 2] -= .020 * np.abs(U[..., 0]) ** 2; return P
        ell(M, (0, .045, z), (w, h, .048), lambda U: mix(mix('#A79FB6', '#DAD3E2', sm(U[..., 1], .1, .95)), '#7C7490', sm(-U[..., 2], .35, .8) * .8), None, 16, 8, wp)
    for i, x in enumerate((-1.6, -.8, 0, .8, 1.6)): fin(M, [(x * .03 - .018, .05, -.255), (x * .03 + .018, .05, -.255)], [(x * .05 - .024, .03, -.325 + abs(x) * .012), (x * .05, .028, -.345 + abs(x) * .014), (x * .05 + .024, .03, -.325 + abs(x) * .012)], '#A79FB6', rays=3, m=4, th=.014)
    ell(M, (0, .062, .215), (.085, .046, .040), '#C4BCD0', seg=13, ring=7); rau(M, .07, .245, '#7C7490', .10, .14, .004, .35); rau(M, .07, .25, '#7C7490', .03, .07, .004, .3)
    for s in S2:
        ell(M, (s * .062, .078, .232), (.027, .018, .018), '#1C1B28', (0, s * .5, s * -.25), 10, 6); ell(M, (s * .066, .088, .245), (.006, .005, .005), '#FFFFFF', seg=5, ring=4)
        for i in range(7): z = .15 - i * .052; leg(M, [(s * .09, .04, z), (s * .16, .05, z + .01 - i * .006), (s * .185, .003, z + .02 - i * .012)], .012, '#8F87A2')
@con
def rongmo(M):
    g = np.random.default_rng(2)
    for i in range(6):
        b = i * pi / 3 + .2; d = np.array([math.cos(b), 0, math.sin(b)]); w = np.array([-d[2], 0, d[0]]); K = [d * .01, d * .05 + [0, .14, 0] + w * .02, d * .09 + [0, .29, 0] - w * .02, d * .15 + [0, .43 + .03 * (i % 2), 0]]; tube(M, K, [.011, .009, .007, .003], '#7C6A28', seg=6, n=9)
        for j in range(8):
            t = .16 + j * .11; p = cur(K, [min(t, .99)])[0]; a = j * 2.4 + i; e = np.array([math.cos(a), .45, math.sin(a)]); f = nrm(np.cross(e, [0, 1, 0])); L = .085 * (1.15 - .4 * t); fin(M, [p + f * .004, p - f * .004], [p + e * L * .55 + f * .026, p + e * L + [0, -.012, 0], p + e * L * .55 - f * .026], lambda u, v: mix('#8F7E2E', '#D6BE58', sm(v, .1, .9)), rays=4, n=6, m=4, th=.005, wave=.006)
            if j % 2: q = p + np.array([math.cos(a + 2.2), .2, math.sin(a + 2.2)]) * .026; ell(M, q, (.016, .019, .016), '#E8CF6A', seg=7, ring=5)
@con
def senbien(M):
    n, m = N(5), N(36); v = np.linspace(.5, 1, n); a = np.arange(m) / m * 2 * pi; V, A = np.meshgrid(v, a, indexing='ij'); P = np.stack([.125 * V * np.cos(A), .018 + .030 * (1 - V) * 2 + .012 * np.sin(A * 9) * V ** 3, .245 * V * np.sin(A)], -1); C = mix(mix('#3A62D8', '#FFFFFF', band(V, .70, .80, .03)), '#FFC93A', sm(V, .80, .88)); F = quads(n, m, True); M.add(P, F, C.reshape(-1, 3)); M.add(P - [0, .008, 0], F[:, ::-1], hx('#E8D6F7') * np.ones((n * m, 3)))
    tube(M, [(0, .045, -.20), (0, .07, -.10), (0, .078, .02), (0, .07, .13), (0, .055, .20)], [.026, .064, .074, .064, .034], lambda t, q, P: mix(mix('#2F55CF', '#5E8CF2', sm(np.sin(q), .2, 1)), '#DCEBFF', sm(np.cos(q * 6 - pi), .55, .85) * (np.sin(q) > 0)), seg=18, n=15)
    for s in S2: tube(M, [(s * .030, .115, .135), (s * .042, .165, .15), (s * .052, .205, .155)], [.013, .015, .006], lambda t, q, P: mix('#F2803D', '#FFC08A', sm(np.cos(t * 40), .2, .7)), seg=8, n=12); bot(M, (s * .024, .095, .185), .009)
    for i in range(8): b = i * pi / 4; d = np.array([math.cos(b), 0, math.sin(b)]); p = np.array([0, .125, -.115]); tube(M, [p + d * .016, p + d * .035 + [0, .055, 0], p + d * .070 + [0, .095, 0]], [.009, .009, .002], '#F2803D', seg=6, n=6); [tube(M, [p + d * (.030 + j * .016) + [0, .045 + j * .020, 0], p + d * (.034 + j * .018) + [0, .050 + j * .020, 0] + np.array([-d[2], .3, d[0]]) * s * .022], [.005, .001], '#FFB07A', seg=4, n=2) for j in range(3) for s in S2]
@con
def chinhvuon(M):
    ell(M, (0, .02, 0), (.23, .040, .18), lambda U: mix('#D9B878', '#F0D9A4', sm(U[..., 1], 0, 1)), seg=20, ring=7)
    for i, (x, z, h, f) in enumerate(((-.125, .02, .33, .4), (.0, -.055, .44, 0), (.125, .03, .28, -.5))):
        K = [(x, .02, z), (x + .025, h * .35, z), (x - .02, h * .7, z), (x, h, z + .01), (x + .035 * f, h + .045, z + .055), (x + .05 * f, h + .035, z + .095)]; tube(M, K, [.030, .029, .028, .029, .031, .021], lambda t, a, P: mix('#FFFDF4', ['#F2A53A', '#3A3344', '#F2A53A'][i], sm(np.cos(t * pi * 2 * 8), .15, .4) if i != 1 else sm(np.sin(t * 70 + np.cos(a) * 2) * np.sin(a * 3 + t * 30), .15, .35)), seg=11, n=40); ell(M, (x, .045, z), (.050, .012, .046), '#C9A060', seg=12, ring=5)
        for s in S2: eye(M, (x + .035 * f + s * .021, h + .060, z + .070), (s * 1., .35, .55), .0155, '#F7D774')
