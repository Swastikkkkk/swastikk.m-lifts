"""Small offline orchestra: reads recorded notes, plays them, mixes, adds a hall, masters. numpy + scipy only."""
import sys, os, json
sys.path.insert(0, '/tmp/pylib')
import numpy as np, soundfile as sf
from functools import lru_cache
from scipy.signal import resample, butter, sosfilt, sosfiltfilt, oaconvolve, lfilter, resample_poly
from scipy.ndimage import uniform_filter1d, minimum_filter1d, maximum_filter1d
SR = 44100
DL = os.environ.get('SCORE_DL', '/home/user/sw4/dl'); IDX = json.load(open(os.environ.get('SCORE_IDX', '/tmp/score/samples.json')))
NN = {'C':0,'C#':1,'Db':1,'D':2,'D#':3,'Eb':3,'E':4,'F':5,'F#':6,'Gb':6,'G':7,'G#':8,'A':9,'A#':10,'Bb':10,'B':11}
def M(n):  # 'F#4' -> 66, C4 = 60
    return n if isinstance(n, (int, float)) else NN[n[:-1]] + 12 * (int(n[-1]) + 1)
db = lambda x: 10 ** (x / 20)
PAN = dict(piano=0, cello=.28, celloS=.25, celloT=.25, viola=.1, violaS=.1, violaT=.1, violin=-.3, violinS=-.3, violinT=-.3, bass=.38, bassN=.38, bassS=.38, horn=-.12)

# ---------------------------------------------------------------- sample tables
TAB = {}
for inst, d in IDX.items():
    rows = []
    for r in d['rows']:
        r = dict(r); r['midi'] = r['named'] + d['offset']
        if r['f'].endswith('trem_B2_v2_1.wav'): r['midi'] = r['named']        # mislabelled in the library, measured B2
        elif r['st'] != d['offset'] and not (inst == 'horn' or (inst == 'piano' and r['named'] >= 69)): continue  # pitch not confirmed: leave out
        rows.append(r)
    TAB[inst] = rows
    for v in {r['v'] for r in rows}:
        m = np.median([r['db'] for r in rows if r['v'] == v])
        for r in rows:
            if r['v'] == v: r['layer_db'] = float(m)
LAYERS = {k: sorted({r['v'] for r in v}) for k, v in TAB.items()}

def pitch_read(path, ratio):
    x, sr = sf.read(os.path.join(DL, path), always_2d=True)
    if x.shape[1] == 1: x = np.repeat(x, 2, 1)
    return x[:, :2], sr / ratio
@lru_cache(maxsize=900)
def note_wave(path, on, ratio, maxlen):
    x, sr = pitch_read(path, 1); a = max(0, int((on - .004) * sr)); x = x[a:a + int(maxlen * ratio * sr) + 4096]
    n = int(len(x) * SR / (sr * ratio)); y = resample(np.concatenate([x, np.zeros((2048, 2))]), int(round((len(x) + 2048) * SR / (sr * ratio))))[:n]
    f = min(len(y), 400); y[-f:] *= np.linspace(1, 0, f)[:, None]; y[:60] *= np.linspace(0, 1, 60)[:, None]
    return y.astype(np.float32)
def choose(inst, midi, v, rr=0):
    c = [r for r in TAB[inst] if r['v'] == v]
    if not c: c = TAB[inst]
    d = min(abs(r['midi'] - midi) for r in c); c = [r for r in c if abs(r['midi'] - midi) == d]
    return c[rr % len(c)]
def ratio_for(inst, r, midi):
    fix = 0 if inst == 'piano' and abs(r['cents']) > 12 else (r['cents'] * (.5 if inst == 'piano' else 1))
    return 2 ** ((midi - r['midi'] - fix / 100) / 12)

# ---------------------------------------------------------------- filters
def sos(kind, f, order=2): return butter(order, np.array(f) / (SR / 2), kind, output='sos')
def lp(x, f, o=2): return sosfilt(sos('low', f, o), x, axis=0)
def hp(x, f, o=2): return sosfilt(sos('high', f, o), x, axis=0)
def shelf(x, f, gain_db, high=False):
    A = 10 ** (gain_db / 40); w = 2 * np.pi * f / SR; al = np.sin(w) / 2 * np.sqrt(2); c = np.cos(w); s = 1 if not high else -1; q = 2 * np.sqrt(A) * al
    b = [A * ((A + 1) - s * (A - 1) * c + q), s * 2 * A * ((A - 1) - s * (A + 1) * c), A * ((A + 1) - s * (A - 1) * c - q)]
    a = [(A + 1) + s * (A - 1) * c + q, -s * 2 * ((A - 1) + s * (A + 1) * c), (A + 1) + s * (A - 1) * c - q]
    return lfilter(np.array(b) / a[0], np.array(a) / a[0], x, axis=0)
def bell(x, f, gain_db, q=1.):
    A = 10 ** (gain_db / 40); w = 2 * np.pi * f / SR; al = np.sin(w) / (2 * q); c = np.cos(w)
    a0 = 1 + al / A; return lfilter(np.array([1 + al * A, -2 * c, 1 - al * A]) / a0, np.array([a0, -2 * c, 1 - al / A]) / a0, x, axis=0)
def pan(x, p):
    if not p: return x
    g = np.array([np.cos((p + 1) * np.pi / 4), np.sin((p + 1) * np.pi / 4)]) * np.sqrt(2)
    m = x.mean(1, keepdims=True); w = 1 - .45 * abs(p)
    return (m + (x - m) * w) * g

# ---------------------------------------------------------------- one instrument line
class Stem:
    def __init__(s, seconds, seed=1): s.x = np.zeros((int(seconds * SR), 2)); s.r = np.random.default_rng(seed); s.k = 0; s.log = []; s.since = -9; s.sing = .32
    def put(s, t, y):
        if t < s.since: return              # second time round: leave the introduction out
        i = int(round(t * SR))
        if i < 0: y = y[-i:]; i = 0
        n = min(len(y), len(s.x) - i)
        if n > 0: s.x[i:i + n] += y[:n]
    # piano: vel 0..1, dur = how long the key or pedal holds it
    def piano(s, t, note, vel, dur, loose=.007, release=.35):
        m = M(note); vel = float(np.clip(vel + s.r.normal(0, .018), .05, 1)); t += s.r.normal(0, loose)
        L = LAYERS['piano']; edges = [.2, .34, .48, .64, .82]; v = L[int(np.searchsorted(edges, vel))]
        r = choose('piano', m, v); y = note_wave(r['f'], r['on'], ratio_for('piano', r, m), min(dur + 1.6, 16.)).astype(float)
        g = db((-41 + 27 * vel ** .85) - r['layer_db'])
        y = hp(y, 440 * 2 ** ((m - 69) / 12) * .62, 4)             # below the note there is only mains hum and floor
        e = np.sqrt(uniform_filter1d((y ** 2).mean(1), int(.12 * SR))) + 1e-7; up = np.clip((20 * np.log10(e.max() / e) - 4) * s.sing, 0, 13)
        up = np.minimum(up, 13 * np.arange(len(y)) / (.8 * SR)); y *= db(uniform_filter1d(up, int(.2 * SR), mode='nearest'))[:, None]      # let the tail sing, as a close microphone and slow compressor would
        n = min(len(y), int((dur + release * 3) * SR)); y = y[:n].copy(); k = int(dur * SR)
        if n > k: y[k:] *= np.exp(-np.arange(n - k) / (release * SR / 2.2))[:, None]; y[-300:] *= np.linspace(1, 0, min(300, n))[:, None] if n >= 300 else 1
        y = lp(y, 2600 + 13000 * vel, 1) if vel < .8 else y
        p = (m - 62) / 90; s.put(t, pan(y, float(np.clip(p, -.3, .3))) * g); s.log.append((t, m, vel, dur))
    # sustained strings / horn: dyn = level 0..1, or list of (fraction of the note, level)
    def sus(s, inst, t, note, dur, dyn=.5, att=.18, rel=.35, legato=False, gain=0, loose=.012):
        m = M(note); t += s.r.normal(0, loose); L = LAYERS[inst]; lo, hi = L[0], L[-1] if inst != 'horn' else L[2]
        pts = [(0, dyn), (1, dyn)] if isinstance(dyn, (int, float)) else dyn
        n = int((dur + rel) * SR); tt = np.arange(n) / SR
        d = np.interp(np.minimum(tt / dur, 1), [p[0] for p in pts], [p[1] for p in pts]); d = uniform_filter1d(d, int(.12 * SR), mode='nearest')
        if dur > 1.2: d = d * (1 + .035 * np.sin(2 * np.pi * (tt * s.r.uniform(.17, .3) + s.r.uniform())))   # bows are never level
        mix = np.clip((d - .25) / .5, 0, 1); a = s._long(inst, m, lo, n, legato); b = s._long(inst, m, hi, n, legato)
        y = a * np.cos(mix * np.pi / 2)[:, None] + b * np.sin(mix * np.pi / 2)[:, None]
        y *= db(-34 + 24 * d)[:, None]
        k = max(1, int(att * SR)); y[:k] *= (np.sin(np.linspace(0, np.pi / 2, k)) ** 2)[:, None]
        k = int(rel * SR); y[-k:] *= (np.cos(np.linspace(0, np.pi / 2, k)) ** 2)[:, None]
        s.put(t, pan(y, PAN[inst]) * db(gain)); s.log.append((t, m, float(np.mean(d)), dur))
    def _long(s, inst, m, v, n, legato):
        s.k += 1; r = choose(inst, m, v, 0); y = note_wave(r['f'], r['on'], ratio_for(inst, r, m), 16.).astype(float)
        e = np.sqrt(uniform_filter1d((y ** 2).mean(1), int(.4 * SR))); ref = np.median(e[int(.5 * SR):int(min(len(e), 4 * SR))]) + 1e-9
        good = len(e) - int(np.argmax(e[::-1] > ref * .5)); good = max(good - int(.15 * SR), int(1.2 * SR)); y = y[:good]
        e = np.maximum(e[:good], ref * .25); y = y / (e ** .75 * ref ** .25)[:, None] * .1     # even out the player's own swell, keep some life
        if legato: y = y[int(.16 * SR):]
        else: y[:int(.4 * SR)] = y[:int(.4 * SR)]
        x = int(.9 * SR); out = np.zeros((n, 2)); pos = 0; first = True; src = y; skip = int(.7 * SR)
        while pos < n:
            seg = src if first else src[skip:]
            seg = seg.copy()
            if len(seg) <= 2.2 * x: x = int(len(seg) * .4)
            if not first: seg[:x] *= np.sin(np.linspace(0, np.pi / 2, x))[:, None]
            if pos + len(seg) < n: seg[-x:] *= np.cos(np.linspace(0, np.pi / 2, x))[:, None]
            q = min(len(seg), n - pos); out[pos:pos + q] += seg[:q]; pos += len(seg) - x; first = False
        return out
    # short bow
    def spic(s, inst, t, note, vel, gain=0, loose=.006, short=None):
        m = M(note); t += s.r.normal(0, loose); vel = float(np.clip(vel + s.r.normal(0, .035), .05, 1)); L = LAYERS[inst]; s.k += 1
        r = choose(inst, m, L[0] if vel < .55 else L[-1], s.k); y = note_wave(r['f'], r['on'], ratio_for(inst, r, m), 1.6).astype(float)
        if short: k = int(short * SR); y = y[:k + int(.2 * SR)].copy(); y[k:] *= np.exp(-np.arange(len(y) - k) / (.05 * SR))[:, None]
        s.put(t, pan(y, PAN[inst]) * db(-36 + 22 * vel - r['layer_db'] + gain)); s.log.append((t, m, vel, .3))
    # any single file: percussion
    def one(s, t, path, gain=0, semis=0, p=0, cut=None, fade=.05, on=None, loose=0, maxlen=16.):
        t += s.r.normal(0, loose) if loose else 0; x, sr = sf.read(os.path.join(DL, path), always_2d=True); e = np.abs(x).max(1)
        if on is None: on = np.argmax(e > e.max() * .06) / sr
        y = note_wave(path, on, 2 ** (semis / 12), maxlen).astype(float)
        if cut: k = int(cut * SR); y = y[:k + int(fade * 6 * SR)].copy(); y[k:] *= np.exp(-np.arange(len(y) - k) / (fade * SR))[:, None] if len(y) > k else 1
        s.put(t, pan(y / (np.abs(y).max() + 1e-9), p) * db(gain))

# ---------------------------------------------------------------- hall
def make_ir(rt=2.4, bright=5200, pre=.022, size=1., seed=7):
    r = np.random.default_rng(seed); n = int((rt * 1.25 + pre) * SR); t = np.arange(n) / SR; ir = np.zeros((n, 2)); p = int(pre * SR)
    noise = r.normal(size=(n, 2)); noise[:, 1] = .25 * noise[:, 0] + .97 * noise[:, 1]
    bands = [(20, 160, 1.05, .8), (160, 500, 1.1, 1.), (500, 1600, 1., 1.), (1600, 4200, .75, .8), (4200, 11000, .42, .5)]
    for lo, hi, k, g in bands:
        if lo > bright: continue
        ir += g * sosfiltfilt(butter(2, [lo / (SR / 2), hi / (SR / 2)], 'band', output='sos'), noise, axis=0) * np.exp(-6.91 * t / (rt * k))[:, None]
    ir *= (1 - np.exp(-t / (.018 * size)))[:, None]
    for i in range(14):                                                  # first walls
        d = int((.007 + .062 * size * r.uniform() ** .8) * SR); a = .9 * np.exp(-d / SR / .05) * r.choice([-1, 1]); q = r.uniform(.2, .8)
        ir[d:d + 24, 0] += a * q * np.hanning(24) * 1.6; ir[d:d + 24, 1] += a * (1 - q) * np.hanning(24) * 1.6
    out = np.zeros_like(ir); out[p:] = ir[:n - p]; out = lp(out, bright, 1); out = hp(out, 90, 2)
    return out / np.sqrt((out ** 2).sum(0).mean())
HALL = make_ir(2.7, 5200); ROOM = make_ir(1.3, 6500, .010, .6, 11)
def wet(x, ir): return np.stack([oaconvolve(x[:, c], ir[:, c]) for c in (0, 1)], 1)

# ---------------------------------------------------------------- loudness (BS.1770) and mastering
def kweight(x):
    # 48k coefficients re-derived for SR by the usual analogue prototypes
    f0, G, Q = 1681.974450955533, 3.999843853973347, .7071752369554196; K = np.tan(np.pi * f0 / SR); Vh = 10 ** (G / 20); Vb = Vh ** .4996667741545416; a0 = 1 + K / Q + K * K
    x = lfilter([(Vh + Vb * K / Q + K * K) / a0, 2 * (K * K - Vh) / a0, (Vh - Vb * K / Q + K * K) / a0], [1, 2 * (K * K - 1) / a0, (1 - K / Q + K * K) / a0], x, axis=0)
    f0, Q = 38.13547087602444, .5003270373238773; K = np.tan(np.pi * f0 / SR); a0 = 1 + K / Q + K * K
    return lfilter([1, -2, 1], [1, 2 * (K * K - 1) / a0, (1 - K / Q + K * K) / a0], x, axis=0)
def blocks(x, w=.4, hop=.1):
    p = np.concatenate([[0], np.cumsum((kweight(x) ** 2).sum(1))]); n = int(w * SR); h = int(hop * SR); i = np.arange(0, max(1, len(x) - n), h); return (p[np.minimum(i + n, len(p) - 1)] - p[i]) / n
def lufs(x):
    b = blocks(x); l = -.691 + 10 * np.log10(b + 1e-12); b = b[l > -70]
    if not len(b): return -99.
    g = -.691 + 10 * np.log10(b.mean()) - 10; b = b[-.691 + 10 * np.log10(b) > g]; return -.691 + 10 * np.log10(b.mean())
def tpeak(x): return 20 * np.log10(np.abs(resample_poly(x, 4, 1, axis=0)).max() + 1e-12)
def glue(x, thr=-20, ratio=1.8, att=.03, rel=.35):
    e = np.sqrt(uniform_filter1d((x ** 2).mean(1), int(att * SR))); l = 20 * np.log10(e + 1e-9); g = np.minimum(0, (thr - l) * (1 - 1 / ratio))
    g = uniform_filter1d(g, int(rel * SR), mode='nearest'); return x * db(g)[:, None]
def limit(x, ceil=-1.6):
    up = np.abs(resample_poly(x, 4, 1, axis=0)).max(1); pk = up[:len(x) * 4].reshape(-1, 4).max(1); need = np.minimum(1, db(ceil) / (pk + 1e-9))
    w = int(.006 * SR); g = minimum_filter1d(need, 2 * w + 1); g = uniform_filter1d(g, w); rel = int(.12 * SR)
    g = np.minimum(g, uniform_filter1d(minimum_filter1d(g, rel), rel)); return x * g[:, None], float(20 * np.log10(g.min()))
