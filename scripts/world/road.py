"""One 24 m stretch of a two-lane road, 256 x 1024, tiles lengthwise. R hairline cracks and joints, G repair patches,
B wear: above the middle is polished by tyres, below is oil and damp. The lane paint is drawn by the shader. road.py OUT.webp"""
import sys, os, numpy as np
from PIL import Image
r = np.random.default_rng(7); H, W = 1024, 256; K = 4; h, w = H * 2, W * 2
def noise(beta, lo=1, ay=1., ax=1.):
    fy = np.fft.fftfreq(h)[:, None] * h * ay / 4; fx = np.fft.fftfreq(w)[None] * w * ax; f = np.hypot(fx, fy); f[0, 0] = 1; a = f ** (-beta / 2) * (f >= lo); a[0, 0] = 0
    z = np.fft.ifft2(np.fft.fft2(r.standard_normal((h, w))) * a).real; return z / z.std()
y, x = np.mgrid[0:h, 0:w]; u = x / w; v = y / h; R = np.zeros((h, w)); G = np.zeros((h, w))
def line(pts, wd, s):
    for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
        for dy in (-h, 0, h):
            X, Y = x - x0, y - y0 - dy; dx, dyy = x1 - x0, y1 - y0; L = dx * dx + dyy * dyy + 1e-6; t = np.clip((X * dx + Y * dyy) / L, 0, 1); d = np.hypot(X - t * dx, Y - t * dyy); np.maximum(R, s * np.clip(wd - d + .5, 0, 1), out=R)
def crack(x0, y0, x1, y1, s, wob):                 # breaks from joint to joint, never a scribble
    n = max(3, int(np.hypot(x1 - x0, y1 - y0) / 16)); t = np.linspace(0, 1, n + 1); o = np.cumsum(r.normal(0, wob, n + 1)); o -= o[0] + (o[-1] - o[0]) * t; a = np.arctan2(y1 - y0, x1 - x0)
    line([(x0 + (x1 - x0) * q - np.sin(a) * k, y0 + (y1 - y0) * q + np.cos(a) * k) for q, k in zip(t, o)], .7, s)
crack(8, 380, 236, 392, .55, 1.6); crack(270, 1460, 505, 1448, .5, 1.6); crack(470, 700, 478, 1010, .45, 1.4)
for x0, y0, x1, y1, t in ((296, 250, 470, 560, .8), (40, 1130, 170, 1290, .55), (300, 1700, 420, 1790, .7)):
    e = np.minimum(np.minimum(x - x0, x1 - x), np.minimum(y - y0, y1 - y)); G = np.maximum(G, np.clip(e / 2, 0, 1) * t); R = np.maximum(R, np.clip(2.2 - np.abs(e), 0, 1) * .55)
B = .5 + .055 * noise(2.4, 1) + .03 * noise(1.2, 8)
for c in (.12, .385, .615, .88): B += .17 * np.exp(-((u - c) / .052) ** 2) * (.85 + .15 * noise(3, 1, 1, .2))
for c in (.25, .75): B -= .13 * np.exp(-((u - c) / .045) ** 2) * np.clip(.7 + .4 * noise(2.6, 1, 1, .3), 0, 1.6)
a = np.stack([R, G, B], -1).reshape(H, 2, W, 2, 3).mean((1, 3)); Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype(np.uint8)).save(sys.argv[1], quality=78, method=6); print(os.path.getsize(sys.argv[1]) // 1024, 'KB')
