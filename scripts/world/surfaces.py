"""Photographed ground surfaces -> one small file each for the driving world.
Every pixel is stored as brightness (R), height for the relief (G) and its place on the photo's own main
colour axis (B). The two ends of that axis are printed and live in the shader, so the photo keeps its
colours but can still be graded to the light. Usage: surfaces.py SRC_DIR OUT_DIR"""
import sys, numpy as np
from PIL import Image
S, O = sys.argv[1:3]
def load(f, n):
    im = Image.open(f'{S}/{f}'); im.putalpha(255) if im.mode == 'RGBA' else None
    return np.asarray(im.convert('RGB').resize((n, n), Image.LANCZOS), np.float64) / 255
def blur(a, s):                                   # wraps, so the tile still tiles
    n = a.shape[0]; f = np.fft.fftfreq(n); g = np.exp(-2 * (np.pi * s) ** 2 * (f[:, None] ** 2 + f[None] ** 2))
    return np.real(np.fft.ifft2(np.fft.fft2(a) * g))
def seam(a, m):                                   # make a crop tile by cross-fading its far edges in
    n = a.shape[0] - m; w = np.linspace(0, 1, m)
    b = a[:n, :].copy(); b[:m] = a[:m] * w[:, None, None] + a[n:n + m] * (1 - w)[:, None, None]
    c = b[:, :n].copy(); c[:, :m] = b[:, :m] * w[None, :, None] + b[:, n:n + m] * (1 - w)[None, :, None]
    return c
def bake(name, a, size, flat, q, hb=1.2):
    a = np.clip(a, 1e-3, 1) ** 2.2; L = a @ [.2126, .7152, .0722]
    base = np.exp(blur(np.log(L), size / 9)); L2 = L * (base.mean() / base) ** flat; m = L2.mean()
    c = a / L[..., None]; X = c.reshape(-1, 3); w = L.reshape(-1); mu = (X * w[:, None]).sum(0) / w.sum()
    ev, V = np.linalg.eigh(np.cov((X - mu).T, aweights=w)); d = V[:, 2]; d *= np.sign(d[0] - d[1]) or 1
    t = (X - mu) @ d; lo, hi = np.percentile(t, [2, 98]); t = np.clip((t - lo) / (hi - lo), 0, 1).reshape(L.shape)
    R = np.sqrt(np.clip(L2 / m / 4, 0, 1)); H = blur(np.sqrt(L2 / m), hb); H = (H - H.mean()) / (H.std() * 6) + .5
    px = np.stack([R, H, t], -1); Image.fromarray((np.clip(px, 0, 1) * 255 + .5).astype(np.uint8)).save(f'{O}/{name}.webp', quality=q, method=6)
    import os
    print(name, os.path.getsize(f'{O}/{name}.webp') // 1024, 'KB', 'axis share %.2f' % (ev[2] / ev.sum()), [tuple(np.round((mu + d * e) * m, 3)) for e in (lo, hi)], 'mean', np.round(mu * m, 3))
bake('grass', load('ground037_alb_ht.png', 1024), 1024, .8, 62)
bake('field', load('aerial_grass_rock_diff_1k.jpg', 1024), 1024, .5, 62)
bake('straw', load('pine-forest-terrain-layer-0-color.png', 1024), 1024, .8, 58)
bake('gravel', load('rocky_trail_diff_1k.jpg', 1024), 1024, .8, 60)
bake('rock', load('rock_face_03_diff_1k.jpg', 1024), 1024, .6, 64)
bake('hill', load('aerial_rocks_02_diff_1k.jpg', 1024), 1024, .5, 60)
bake('asphalt', seam(load('asphalt_02_diff_1k.jpg', 1024)[200:660, 175:635], 76), 384, .9, 78, .8)
bake('bark', load('fir_bark_diff.png', 512), 512, .8, 74, .8)
