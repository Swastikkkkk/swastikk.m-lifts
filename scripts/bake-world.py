"""Tiling helper pictures for the driving world, drawn from noise. Photographed surfaces: scripts/world/surfaces.py.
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
    os.makedirs(OUT, exist_ok=True); W = sys.argv[1:] or ['noise', 'water']
    for w in W: globals()[w]()
