"""Bakes the driving world's surface textures (public/assets/world/*.webp) out of nothing but noise
and drawing code, so there is no third-party picture to license. Run: python3 scripts/bake-world.py
Needs numpy, scipy, pillow. Every file is three data channels, not a finished colour:
  grass gravel rock asphalt bark : R brightness, G height, B hue variation (all tile)
  leaves : R brightness, G cut-out mask, B hue variation (2x2 atlas: leaf twig, leaf clump, spruce spray, tall grass)
  road   : R lane paint, G cracks and tar, B wear and tyre marks (one 24 m stretch, tiles lengthwise)
  noise  : R soft fbm, G billowy clouds, B fine fbm (tile)        water : RG normal, B height (tile)"""
import os, sys, math
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd
from scipy.spatial import cKDTree
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'public', 'assets', 'world')
R = np.random.default_rng(23)
def norm(a, lo=.5, hi=99.5):
    p, q = np.percentile(a, [lo, hi]); return np.clip((a - p) / (q - p), 0, 1)
def spec(n, beta, lo=1, hi=1e9, ax=1., ay=1., m=None, rng=R):
    """tileable noise with a power-law spectrum"""
    m = m or n; fy = np.fft.fftfreq(n)[:, None] * n * ay; fx = np.fft.fftfreq(m)[None] * m * ax
    f = np.hypot(fx, fy); f[0, 0] = 1; a = f ** (-beta / 2) * (f >= lo) * (f <= hi); a[0, 0] = 0
    r = np.fft.ifft2(np.fft.fft2(rng.standard_normal((n, m))) * a).real; return r / r.std()
def cells(n, k, sx=1., sy=1., m=None, warp=0., swirl=0.):
    """tileable worley: F1, F2, id"""
    m = m or n; p = R.random((k, 2)); P = np.concatenate([p + [i, j] for i in (-1, 0, 1) for j in (-1, 0, 1)])
    yy, xx = np.mgrid[0:n, 0:m]; u = yy / n; v = xx / m
    if warp: u = u + spec(n, 3, m=m) * warp; v = v + spec(n, 3, m=m) * warp
    if swirl: u, v = u + swirl * spec(n, 4.5, m=m), v + swirl * spec(n, 4.5, m=m)
    d, i = cKDTree(P * [sy, sx]).query(np.stack([u * sy, v * sx], -1).reshape(-1, 2), k=2)
    return d[:, 0].reshape(n, m), d[:, 1].reshape(n, m), (i[:, 0] % k).reshape(n, m)
def flat(a, s):
    """take the big blotches out so a tile does not show"""
    return a - nd.gaussian_filter(a, s, mode='wrap') + a.mean()
def save(name, r, g, b, q=84, half=None):
    im = Image.fromarray((np.clip(np.stack([r, g, b], -1), 0, 1) * 255 + .5).astype(np.uint8))
    if half: im = im.resize(half, Image.LANCZOS)
    f = os.path.join(OUT, name + '.webp'); im.save(f, quality=q, method=6); print(name, im.size, os.path.getsize(f) // 1024, 'KB')
def down(a, k=2):
    n, m = a.shape; return a.reshape(n // k, k, m // k, k).mean((1, 3))

def grass(n=1024, k=2, count=30000):
    N = n * k; L = Image.new('L', (N, N), 40); HH = Image.new('L', (N, N), 0); V = Image.new('L', (N, N), 128)
    dl, dh, dv = ImageDraw.Draw(L), ImageDraw.Draw(HH), ImageDraw.Draw(V); clump = norm(spec(256, 2.2, 3))
    for i in range(count):
        t = i / count; x, y = R.random(2) * N; a = R.random() * 6.283; c = clump[int(y / N * 256) % 256, int(x / N * 256) % 256]
        ln = N * (.018 + .035 * R.random()) * (.7 + .6 * c); w = N * (.0009 + .0011 * R.random()); bend = R.normal() * .7
        lum = (.30 + .50 * t) * (.75 + .5 * R.random()); dry = R.random() < .10 + .14 * (1 - c); hue = (.08 + .2 * R.random()) if dry else .45 + .5 * R.random()
        if dry: lum *= 1.25
        pts = []; px, py = x, y
        for s in range(5):
            q = s / 4; pts.append((px, py, w * (1 - q) ** .7 * (1 if s else .7))); px += math.cos(a + bend * q) * ln / 4; py += math.sin(a + bend * q) * ln / 4
        for s in range(4):
            x0, y0, w0 = pts[s]; x1, y1, w1 = pts[s + 1]; nx, ny = -math.sin(a + bend * s / 4), math.cos(a + bend * s / 4)
            poly = [(x0 + nx * w0, y0 + ny * w0), (x1 + nx * w1, y1 + ny * w1), (x1 - nx * w1, y1 - ny * w1), (x0 - nx * w0, y0 - ny * w0)]
            mid = [(x0, y0), (x1, y1)]
            for ox in ((0, -N) if x > N - 200 else (0, N) if x < 200 else (0,)):
                for oy in ((0, -N) if y > N - 200 else (0, N) if y < 200 else (0,)):
                    pp = [(p + ox, r + oy) for p, r in poly]; f = .62 + .38 * (s / 3)
                    dl.polygon(pp, fill=int(min(1, lum * f) * 255)); dh.polygon(pp, fill=int((.15 + .7 * t + .15 * s / 3) * 255)); dv.polygon(pp, fill=int(min(1, hue) * 255))
                    dl.line([(p + ox, r + oy) for p, r in mid], fill=int(min(1, lum * f * 1.22) * 255), width=1)
    l, h, v = (down(np.asarray(z, float) / 255, k) for z in (L, HH, V)); l = flat(l, 60); save('grass', l * 1.25, h, flat(v, 80), 80)

def stones(n, layers, base, k=1):
    """layers of worley pebbles with domed tops, biggest last"""
    h = norm(spec(n, 1.6)) * .22; l = base + .10 * spec(n, 1.2, 6) * .5; v = norm(spec(n, 2)) * .5 + .2
    for cnt, keep, hh in layers:
        f1, f2, i = cells(n, cnt, warp=.0012); e = f2 - f1; r = R.random(cnt); on = r[i] < keep; sz = .55 + .45 * R.random(cnt); edge = 1 / math.sqrt(cnt)
        m = np.clip((e - edge * (.16 + .5 * (1 - sz[i]))) / (edge * .10), 0, 1) * on; dome = np.sqrt(np.clip(e / (edge * 1.3), 0, 1))
        c = (.35 + .5 * R.random(cnt) ** 1.3)[i] * (.88 + .16 * dome) + spec(n, 1., 20) * .035; hv = R.random(cnt)[i]
        h = h * (1 - m) + (hh * (.45 + .55 * dome) * sz[i] + .15) * m; ao = np.clip(nd.gaussian_filter(m, n * .004, mode='wrap') * 1.0, 0, 1)
        l = (l * (1 - .42 * ao)) * (1 - m) + c * m; v = v * (1 - m) + hv * m
    return l, np.clip(h, 0, 1), v
def gravel(n=1024):
    l, h, v = stones(n, [(9000, .75, .35), (3200, .6, .55), (900, .30, .8)], .42); save('gravel', flat(l, 90), h, v, 80)
def asphalt(n=1024):
    l, h, v = stones(n, [(26000, .7, .5), (9000, .62, .62)], .20); h = np.clip(h, 0, .62) / .62
    l = .5 + (flat(l, 50) - l.mean()) * .75; save('asphalt', l, h, v, 78)
def rock(n=1024):
    f1, f2, i = cells(n, 26, sx=1, sy=1.5, swirl=.035); g1, g2, j = cells(n, 160, sx=1, sy=1.5, swirl=.02)
    big = norm(spec(n, 2.6)); st = norm(spec(n, 2.4, ay=.6, ax=1.25)); fine = spec(n, 1.5, 12)
    fac = R.random(26)[i] * .5 + R.random(160)[j] * .22; cr = np.clip((f2 - f1) / .02, 0, 1) ** .5 * .35 + .65; cr2 = np.clip((g2 - g1) / .008, 0, 1) ** .5 * .25 + .75
    h = (fac * .6 + big * .35 + st * .35) * cr * cr2 + fine * .025; h = norm(h); cav = np.clip((h - nd.gaussian_filter(h, 7, mode='wrap')) * 2.2, -.35, .3)
    l = .56 + (big - .5) * .16 + (st - .5) * .22 + cav + fine * .035 - (1 - cr) * .25 - (1 - cr2) * .15; lich = np.clip((norm(spec(n, 1.9, 4)) - .66) * 6, 0, 1) * norm(spec(n, .8, 30))
    save('rock', flat(l, 120) + lich * .10, h, np.clip(norm(spec(n, 2.4)) * .7 + lich * .3, 0, 1), 80)
def bark(n=512):
    f1, f2, i = cells(n, 90, sx=3.2, sy=1, warp=.02); r = np.clip((f2 - f1) / .13, 0, 1) ** .6; g1, g2, j = cells(n, 420, sx=2.4, sy=1, warp=.02); r2 = np.clip((g2 - g1) / .05, 0, 1) ** .6
    h = r * .75 + r2 * .2 + spec(n, 1.4, 8) * .03; save('bark', .22 + .5 * r + .14 * r2 + spec(n, 1.2, 8) * .05 + R.random(90)[i] * .12 - .06, h, norm(spec(n, 2.2)), 82)

def leaves(n=1024, k=2):
    N = n * k; C = N // 2; ims = [Image.new('L', (N, N), v) for v in (90, 0, 128)]; D = [ImageDraw.Draw(i) for i in ims]
    def poly(p, l, h, m=255): D[0].polygon(p, fill=int(np.clip(l, 0, 1) * 255)); D[1].polygon(p, fill=m); D[2].polygon(p, fill=int(np.clip(h, 0, .92) * 255))
    def leaf(x, y, a, ln, w, l, h):
        c, s = math.cos(a), math.sin(a); up, lo = [], []
        for t in np.linspace(0, 1, 9):
            r = w * math.sin(math.pi * t ** .8) * (1 - .15 * t); cv = .10 * ln * math.sin(math.pi * t); up.append((x + c * ln * t - s * (r + cv), y + s * ln * t + c * (r + cv))); lo.append((x + c * ln * t + s * (r - cv), y + s * ln * t - c * (r - cv)))
        mid = [((p[0] + q[0]) / 2, (p[1] + q[1]) / 2) for p, q in zip(up, lo)]
        poly(up + lo[::-1], l, h); D[0].polygon(up + mid[::-1], fill=int(np.clip(l * .82, 0, 1) * 255)); D[0].line(mid, fill=int(np.clip(l * 1.25, 0, 1) * 255), width=2)
    def clump(cx, cy, num, spread, size):
        tw = [(R.random() * 6.283, spread * (.55 + .45 * R.random())) for _ in range(13)]
        for a, r in tw: D[0].line([(cx, cy), (cx + math.cos(a) * r, cy + math.sin(a) * r)], fill=70, width=5); D[1].line([(cx, cy), (cx + math.cos(a) * r, cy + math.sin(a) * r)], fill=255, width=5); D[2].line([(cx, cy), (cx + math.cos(a) * r, cy + math.sin(a) * r)], fill=250, width=5)
        for i in range(num):
            t = i / num; a, r = tw[R.integers(13)]; q = R.random() ** .6; x = cx + math.cos(a) * r * q + R.normal() * spread * .10; y = cy + math.sin(a) * r * q + R.normal() * spread * .10
            leaf(x, y, a + R.normal() * .9, size * (.7 + .5 * R.random()), size * (.24 + .08 * R.random()), (.34 + .42 * t) * (.8 + .4 * R.random()), .2 + .65 * R.random())
    clump(C * .5, C * .5, 190, C * .37, C * .085); clump(C * 1.5, C * .5, 300, C * .37, C * .066)
    # spruce spray: a stem from the bottom, drooping side twigs, needles all round
    def needles(x0, y0, x1, y1, ln, l0, step=5):
        d = math.hypot(x1 - x0, y1 - y0); a = math.atan2(y1 - y0, x1 - x0); m = int(d / step)
        D[0].line([(x0, y0), (x1, y1)], fill=80, width=6); D[1].line([(x0, y0), (x1, y1)], fill=255, width=6); D[2].line([(x0, y0), (x1, y1)], fill=250, width=6)
        for i in range(m):
            t = i / m; x = x0 + (x1 - x0) * t; y = y0 + (y1 - y0) * t
            for s in (-1, 1):
                b = a + s * (.55 + .4 * R.random()); q = ln * (.75 + .4 * R.random()) * (1 - .45 * t); l = l0 * (.7 + .6 * R.random()); ex, ey = x + math.cos(b) * q, y + math.sin(b) * q
                D[0].line([(x, y), (ex, ey)], fill=int(np.clip(l, 0, 1) * 255), width=4); D[1].line([(x, y), (ex, ey)], fill=255, width=4); D[2].line([(x, y), (ex, ey)], fill=int((.35 + .5 * R.random()) * 255), width=4)
    bx, by = C * .5, C * 1.98; tx, ty = C * .5, C * 1.05
    for lay in range(2):
        for i in range(17):
            t = .03 + .9 * i / 17; x = bx + (tx - bx) * t; y = by + (ty - by) * t; ln = C * .44 * (1 - t) ** .75 * (.8 + .3 * R.random()) + C * .03
            for s in (-1, 1):
                a = -math.pi / 2 + s * (1.02 - .25 * t + .12 * R.normal()); needles(x, y, x + math.cos(a) * ln, y + math.sin(a) * ln + ln * .12, C * .055, .36 + .2 * lay)
    needles(bx, by, tx, ty, C * .06, .6)
    # tall grass and seed heads
    for i in range(130):
        t = i / 130; x = C * (1.5 + (R.random() - .5) * .34); a = -math.pi / 2 + (x / C - 1.5) * 1.5 + R.normal() * .12; ln = C * (.45 + .5 * R.random()); b = (R.random() - .5) * .9; w = C * .0075; p, q = [], []
        px, py = x, C * 1.99
        for s in range(8):
            u = s / 7; p.append((px - w * (1 - u) ** .6, py)); q.append((px + w * (1 - u) ** .6, py)); px += math.cos(a + b * u) * ln / 7; py += math.sin(a + b * u) * ln / 7
        l = (.32 + .4 * t) * (.8 + .4 * R.random()); h = .1 if R.random() < .3 else .3 + .5 * R.random(); poly(p + q[::-1], l, h)
        if R.random() < .16:
            for s in range(9): D[0].ellipse([px - 7, py - 7 + s * 9, px + 7, py + 9 + s * 9], fill=190); D[1].ellipse([px - 7, py - 7 + s * 9, px + 7, py + 9 + s * 9], fill=255); D[2].ellipse([px - 7, py - 7 + s * 9, px + 7, py + 9 + s * 9], fill=15)
    l, m, h = (down(np.asarray(z, float) / 255, k) for z in ims)
    on = m > .5; ix = nd.distance_transform_edt(~on, return_distances=False, return_indices=True); l = np.where(on, l, l[tuple(ix)]); h = np.where(on, h, h[tuple(ix)])
    save('leaves', l, m, h, 82)

def road(n=2048, m=512):
    yy, xx = np.mgrid[0:n, 0:m]; u = (xx + .5) / m; v = (yy + .5) / n; MX = 5.8 / m; MY = 24 / n     # metres a pixel
    def blot(beta, lo=1): return norm(nd.zoom(spec(1024, beta, lo), (2, .5), order=1, grid_mode=True, mode='grid-wrap')[:n, :m])
    e = (blot(1.2, 10) - .5) * .010; line = lambda c, w: np.clip((w / 2 + e - np.abs(u - c + (blot(2.6) - .5) * .003)) / .0035, 0, 1)
    p = np.maximum(line(.060, .029), line(.940, .029)); dash = ((v * 8) % 1); d = np.clip((.25 + e * 3 - np.abs(dash - .5)) / .006, 0, 1); p = np.maximum(p, line(.5, .025) * d)
    chip = blot(1.05, 14); worn = blot(2.3, 2); p = p * np.clip((chip - (.10 + .42 * worn ** 2)) / .10, 0, 1) * (.80 + .2 * blot(1.6, 4))
    crk = Image.new('L', (m * 2, n), 0); dc = ImageDraw.Draw(crk)
    def walk(x, y, a, ln, w, wob, br=.02):
        for _ in range(int(ln / .05)):
            x2 = x + math.cos(a) * .05; y2 = y + math.sin(a) * .05
            for oy in (-24, 0, 24): dc.line([(x / 5.8 * m * 2, (y + oy) / MY), (x2 / 5.8 * m * 2, (y2 + oy) / MY)], fill=int(255 * w), width=1 if w < .8 else 2)
            x, y = x2, y2; a += R.normal() * wob
            if R.random() < br: walk(x, y, a + R.choice([-1, 1]) * (.7 + .5 * R.random()), ln * .25, w * .8, wob, 0)
            if not .15 < x < 5.65: break
    for _ in range(9): walk(.3 + R.random() * 5.2, R.random() * 24, math.pi / 2 + R.normal() * .25, 1.5 + 4 * R.random(), .75, .22)
    for _ in range(6): walk(.2, R.random() * 24, R.normal() * .1, 2 + 3.6 * R.random(), .85, .16)
    crack = down2 = np.asarray(crk, float).reshape(n, m, 2).max(2) / 255; tar = np.zeros((n, m))
    for y0, ln, x0 in ((3.2, 7.5, 3.9), (15.0, 5.0, 1.55)):                                              # sealed joints
        c = x0 / 5.8 + (nd.gaussian_filter1d(R.standard_normal(n), 25, mode='wrap') * 5 * .012)[:, None]; tar = np.maximum(tar, np.clip((.0085 - np.abs(u - c)) / .003, 0, 1) * np.clip((ln / 2 - np.abs(v * 24 - y0 - ln / 2)) / .05, 0, 1))
    pat = np.zeros((n, m))
    for x0, x1, y0, y1 in ((.35, 2.5, 9.6, 12.9), (3.3, 5.3, 19.3, 21.2)):                               # patched squares
        dx = np.minimum(u * 5.8 - x0, x1 - u * 5.8); dy = np.minimum(v * 24 - y0, y1 - v * 24); q = np.minimum(dx, dy) + (blot(1.8, 4) - .5) * .05; pat = np.maximum(pat, np.clip(q / .03, 0, 1)); tar = np.maximum(tar, np.clip((.035 - np.abs(q)) / .02, 0, 1) * .8)
    g = np.maximum(nd.gaussian_filter(crack, (.5, .5)) * 1.5, tar * .75)
    tr = sum(np.exp(-((u - c) / .058) ** 2) for c in (.155, .375, .625, .845)); b = .5 + (blot(2.4, 2) - .5) * .28 - tr * .055 - pat * .16
    sk = Image.new('L', (m, n), 0); ds = ImageDraw.Draw(sk)
    for _ in range(9):
        x = .7 + R.random() * 3.2; y = R.random() * 24; a = math.pi / 2 + R.normal() * .06; c = R.normal() * .022; ln = 3 + 6 * R.random(); s = int(50 + 80 * R.random())
        for q in range(int(ln / .1)):
            f = math.sin(math.pi * q / (ln / .1))
            for t in (0, 1.62):
                for oy in (-24, 0, 24):
                    xx0 = x + t; ds.line([(xx0 / MX, (y + oy) / MY), ((xx0 + math.cos(a) * .1) / MX, (y + oy + math.sin(a) * .1) / MY)], fill=int(s * f), width=15)
            x += math.cos(a) * .1; y += math.sin(a) * .1; a += c * .1
    skd = nd.gaussian_filter(np.asarray(sk, float) / 255, (3, 1.6)) * (.55 + .45 * np.sin(u * 5.8 / .035 * 6.283) ** 2); oil = np.exp(-((u - .27) / .03) ** 2) + np.exp(-((u - .73) / .03) ** 2)
    b = b - skd * .62 - oil * .05 * blot(2, 3); save('road', p, g, b, 80)
def noise(n=512):
    f = norm(spec(n, 2.7), 0, 100); cl = np.zeros((n, n)); a = 1.
    for k in (18, 70, 280, 1100): f1, _, _ = cells(n, k, warp=.02 * a); cl += a * (1 - np.clip(f1 * math.sqrt(k) / 1.05, 0, 1)); a *= .52
    save('noise', f, norm(norm(cl) * .62 + norm(spec(n, 2.6)) * .55, 0, 100), norm(spec(n, 1.9, 3), 0, 100), 88)
def water(n=512):
    h = np.zeros((n, n)); yy, xx = np.mgrid[0:n, 0:n] / n * 6.28318
    for _ in range(90):
        k = 3 + 30 * R.random() ** 1.6; a = R.normal() * .75 + .5; i, j = round(k * math.cos(a)), round(k * math.sin(a)); q = np.sin(i * xx + j * yy + R.random() * 6.283 + .5 * np.sin(xx * 2 + yy)); h += (np.exp(q) - 1.27) / (4 + math.hypot(i, j)) ** 1.15
    h = h / h.std() + spec(n, 2, 20) * .10; gx = np.roll(h, -1, 1) - np.roll(h, 1, 1); gy = np.roll(h, -1, 0) - np.roll(h, 1, 0); s = .16 / gx.std(); save('water', .5 + gx * s, .5 + gy * s, norm(h), 88)
if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True); W = sys.argv[1:] or ['grass', 'gravel', 'asphalt', 'rock', 'bark', 'leaves', 'road', 'noise', 'water']
    for w in W: globals()[w]()
