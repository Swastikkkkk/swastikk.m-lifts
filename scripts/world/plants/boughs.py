"""Bough pictures for the trees, laid out from photographed sprigs (ez-tree by Daniel Greenheck, MIT).
R brightness, G mask, B light leaf (0) to deep leaf (.9), 1 for wood. Usage: boughs.py LEAVES_DIR GRASS_PNG BARK_JPG OUT.webp"""
import sys, numpy as np, random
from PIL import Image
D, GR, BARK, OUT = sys.argv[1:5]; random.seed(4)
def sprig(n):
    a = np.asarray(Image.open(f'{D}/{n}_color.png').convert('RGBA'), np.float64) / 255; c = a[..., :3] ** 2.2; m = a[..., 3]
    L = c @ [.2126, .7152, .0722]; s = m > .5; mean = L[s].mean(); R = np.sqrt(np.clip(L / mean / 3.2, 0, 1))
    wood = np.clip((c[..., 0] * 1.02 - c[..., 1]) / (L + .01) * 6, 0, 1) if n != 'aspen' else 0 * L
    h = np.clip(.45 - (L / mean - 1) * .35, 0, .88); h = h * (1 - wood) + wood
    v = np.stack([R, h, m, m], -1); v[..., :2] *= m[..., None]
    im = [Image.fromarray(v[..., i].astype(np.float32), 'F') for i in range(3)]; return im, a.shape[0]
S = {k: sprig(k) for k in ('pine', 'oak', 'ash')}
class Cell:
    def __init__(s, w, h, ss=4): s.w, s.h, s.ss = w * ss, h * ss, ss; s.a = np.zeros((h * ss, w * ss, 3))
    def put(s, kind, x, y, ang, size, br, dh=0, squash=1, flip=False):
        """sprig base at x,y (0..1 of the cell width, y up from the bottom), growing along ang (0 = up)"""
        im, n = S[kind]; W = s.w; k = n / (size * W); c, q = np.cos(ang), np.sin(ang); f = -1 if flip else 1
        bx, by = n * (.5 if kind != 'pine' else .33 if not flip else .33), n * .985; X, Y = x * W, s.h - y * W
        # out -> in: rotate back, scale, move to the sprig's foot
        M = (f * k * c / squash, f * k * q / squash, bx - f * k * (c * X + q * Y) / squash, -k * q, k * c, by - k * (-q * X + c * Y))
        l = [np.asarray(i.transform((s.w, s.h), Image.AFFINE, M, Image.BILINEAR)) for i in im]; m = l[2][..., None]
        g = np.stack([l[0] * br, np.where(l[1] > .95 * l[2], l[1], np.clip(l[1] + dh * l[2], 0, .9)), l[2]], -1); s.a = s.a * (1 - m) + g
    def out(s):
        a = s.a.reshape(s.h // s.ss, s.ss, s.w // s.ss, s.ss, 3).mean((1, 3)); m = a[..., 2:]; v = np.where(m > .02, a[..., :2] / np.maximum(m, .02), 0)
        # carry the edge colour outwards so the mips do not pick up a dark rim
        M = (m[..., 0] > .3).astype(float); acc = v * M[..., None]; w = M.copy()
        for _ in range(24):
            if w.min() > 0: break
            A = sum(np.roll(acc, d, (0, 1)) for d in ((1, 0), (-1, 0), (0, 1), (0, -1))); B = sum(np.roll(w, d, (0, 1)) for d in ((1, 0), (-1, 0), (0, 1), (0, -1)))
            e = w == 0; acc[e] = (A / np.maximum(B, 1)[..., None])[e]; w = np.maximum(w, (B > 0) * 1.)
        return np.stack([acc[..., 0], m[..., 0], acc[..., 1]], -1)
r = random.random
def bough(droop, n=17):                           # a spruce branch: side shoots shortening to the tip
    c = Cell(256, 512); P = []
    for i in range(n):
        t = i / (n - 1); y = .02 + 1.52 * t; L = .47 * (1 - t) ** .7 + .23
        for sd in (-1, 1): P.append((.25 + .75 * r(), 'pine', .5 + sd * .01, y + r() * .05, sd * (1.02 - .50 * t + (r() - .5) * .3), L * (.85 + .3 * r()), sd < 0))
    P.sort(key=lambda p: p[0])
    for z, k, x, y, a, L, f in P: c.put(k, x, y, a, L, .50 + .52 * z, .22 - .3 * z, flip=f)
    for i in range(6): c.put('pine', .5, .12 + i * .27, (r() - .5) * .3, .46, .8 + .2 * r(), -.05, flip=r() < .5)
    return c.out()
def tuft(kind, n, spread, size, base=.02):        # a crown clump: sprigs fanned from one point
    c = Cell(256, 256); P = sorted((r(), (i + .5) / n * 2 - 1) for i in range(n))
    for z, q in P: c.put(kind, .5 + q * .10, base + .16 * r() * (1 - abs(q)), q * spread + (r() - .5) * .3, size * (.8 + .4 * r()) * (1 - .22 * abs(q)), .45 + .6 * z, .2 - .3 * z, flip=r() < .5)
    return c.out()
def ball(kind, n, size):                          # a leaf mass with no foot, for shrubs and broad crowns
    c = Cell(256, 256)
    for i in range(n):
        z = i / n; a = r() * 6.283; q = .27 * np.sqrt(r()); c.put(kind, .5 + q * np.cos(a) - .16 * np.sin(-a) * 0, .46 + q * np.sin(a) - .06, a - 1.57 if r() < .7 else r() * 6.28, size * (.8 + .5 * r()), .42 + .62 * z, .22 - .34 * z, flip=r() < .5)
    return c.out()
A = np.zeros((1024, 1024, 3)); A[..., 0] = .4; A[..., 2] = .4
A[:512, :256] = bough(0); A[:512, 256:512] = bough(0, 14)
A[:256, 512:768] = tuft('pine', 9, 1.15, .72); A[:256, 768:] = tuft('pine', 7, .85, .80)
A[256:512, 512:768] = tuft('pine', 11, 1.45, .62); A[256:512, 768:] = tuft('ash', 9, 1.1, .74)
A[512:768, :256] = ball('oak', 24, .33); A[512:768, 256:512] = ball('oak', 20, .36)
A[768:, :256] = ball('ash', 28, .36); A[768:, 256:512] = tuft('oak', 9, 1.0, .72)
g = np.asarray(Image.open(GR).convert('RGB'), np.float64) / 255  # the two tall grass clumps, for the reeds
g = g[:256, 384:]; A[512:768, 640:1024] = np.stack([g[..., 0], g[..., 1], g[..., 2] * .85], -1)
b = np.asarray(Image.open(BARK).convert('L').resize((512, 256)), np.float64) / 255; b = b / b.mean() * .42
A[768:, 512:] = np.stack([np.clip(b, 0, 1), b * 0 + 1, b * 0 + 1], -1)
Image.fromarray((np.clip(A, 0, 1) * 255 + .5).astype(np.uint8)).save(OUT, quality=80, method=6)
import os; print(os.path.getsize(OUT) // 1024, 'KB')
