"""Measure the real pitch, onset, length and level of every tuned sample. Writes samples.json, used by the sampler.
Usage: python3 survey.py DL_DIR OUT_JSON"""
import sys, os, re, json, glob
sys.path.insert(0, '/tmp/pylib')
import numpy as np, soundfile as sf
from scipy.signal import resample_poly
DL, OUT = sys.argv[1], sys.argv[2]
N = {'C':0,'C#':1,'D':2,'D#':3,'E':4,'F':5,'F#':6,'G':7,'G#':8,'A':9,'A#':10,'B':11}
SETS = {
 'piano': ('sal/Samples/*v*.flac', r'^([A-G]#?)(\d)v(\d+)\.flac$'),
 'cello': ('vsco/Strings/Cello Section/susvib/*.wav', r'susvib_([A-G]#?)(\d)_v(\d)'),
 'celloS': ('vsco/Strings/Cello Section/spic/*.wav', r'spic_([A-G]#?)(\d)_v(\d)'),
 'viola': ('vsco/Strings/Viola Section/susvib/*.wav', r'susvib_([A-G]#?)(\d)_v(\d)'),
 'violaS': ('vsco/Strings/Viola Section/spic/*.wav', r'spic_([A-G]#?)(\d)_v(\d)'),
 'violin': ('vsco/Strings/Violin Section/susVib/*.wav', r'susVib_([A-G]#?)(\d)_v(\d)'),
 'violinS': ('vsco/Strings/Violin Section/Spic/*.wav', r'Spic_([A-G]#?)(\d)_v(\d)'),
 'bass': ('vsco/Strings/Solo Contrabass/SusVib/*.wav', r'_([A-G]#?)(\d)_v(\d)'),
 'bassN': ('vsco/Strings/Solo Contrabass/SusNV/*.wav', r'_([A-G]#?)(\d)_v(\d)'),
 'bassS': ('vsco/Strings/Solo Contrabass/Spic/*.wav', r'_([A-G]#?)(\d)_v(\d)'),
 'violinT': ('vsco/Strings/Violin Section/Trem/*.wav', r'Trem_([A-G]#?)(\d)_v(\d)'),
 'celloT': ('vsco/Strings/Cello Section/trem/*.wav', r'trem_([A-G]#?)(\d)_v(\d)'),
 'violaT': ('vsco/Strings/Viola Section/trem/*.wav', r'trem_([A-G]#?)(\d)_v(\d)'),
 'horn': ('vsco/Brass/F Horn/sus/*.wav', r'sus_([A-G]#?)(\d)_v(\d)'),
}
def cmnd_pitch(x, sr, guess):
    """Fine pitch near `guess` (Hz): best of guess x (1/2,1,2) by harmonic comb on a long FFT, then refined."""
    n = 1 << 18
    w = np.hanning(len(x)); X = np.abs(np.fft.rfft(x * w, n)); f = sr / n
    X = np.convolve(X, np.ones(3) / 3, 'same')
    def comb(f0):
        s = 0; 
        for h in range(1, 11):
            c = f0 * h
            if c > 6000: break
            i = int(c / f); d = max(2, int(c * 0.004 / f)); s += np.log(1e-9 + X[i - d:i + d + 1].max())
        return s / h
    def floor(f0):   # energy between the harmonics: a too-low candidate has weak odd partials, a too-high one leaves peaks between
        s = 0; k = 0
        for h in range(0, 10):
            c = f0 * (h + .5)
            if c > 6000: break
            i = int(c / f); d = max(2, int(c * 0.004 / f)); s += np.log(1e-9 + X[i - d:i + d + 1].max()); k += 1
        return s / k
    cands = {}
    for st in range(-14, 15):
        f0 = guess * 2 ** (st / 12)
        if f0 < 24: continue
        cands[st] = comb(f0) - floor(f0)
    best = max(cands, key=cands.get)
    # refine with the first partials, weighted by strength
    f0 = guess * 2 ** (best / 12); num = den = 0
    for h in range(1, 7):
        c = f0 * h
        if c > 5000: break
        i0, i1 = int(c * 2 ** (-70 / 1200) / f), int(c * 2 ** (70 / 1200) / f) + 1
        j = i0 + int(np.argmax(X[i0:i1])); a = X[j]; num += a * 1200 * np.log2(j * f / c); den += a
    return best, num / den
res = {}
for k, (g, rx) in SETS.items():
    rows = []
    for p in sorted(glob.glob(os.path.join(DL, g))):
        m = re.search(rx, os.path.basename(p))
        if not m: print('??', p); continue
        x, sr = sf.read(p, always_2d=True); mono = x.mean(1)
        env = np.sqrt(np.convolve(mono ** 2, np.ones(256) / 256, 'same')); pk = env.max()
        on = int(np.argmax(env > pk * 0.05)); 
        end = len(env) - int(np.argmax(env[::-1] > pk * 0.03))
        named = N[m[1]] + 12 * (int(m[2]) + 1)
        if k == 'piano' and named > 100: continue
        a = on + int(.08 * sr); seg = mono[a:a + int(2.0 * sr)]
        seg = seg[:max(4096, min(len(seg), end - a))]
        st, cents = cmnd_pitch(seg, sr, 440 * 2 ** ((named - 69) / 12))
        lv = 20 * np.log10(1e-9 + np.sqrt(np.mean(mono[on:on + int((.5 if k[-1] != 'S' else .15) * sr)] ** 2)))
        rows.append(dict(f=os.path.relpath(p, DL), named=named, v=int(m[3]), st=st, cents=round(cents, 1), on=round(on / sr, 4), end=round(end / sr, 2), db=round(lv, 1), sr=sr))
    off = [r['st'] for r in rows]; med = int(np.median(off))
    print(k, len(rows), 'octave offset(median)', med, 'odd ones:', [(os.path.basename(r['f']), r['st'], r['cents']) for r in rows if r['st'] != med][:14])
    print('   cents', np.percentile([r['cents'] for r in rows], [0, 10, 50, 90, 100]), 'len', np.percentile([r['end'] - r['on'] for r in rows], [0, 50, 100]).round(1), 'range', min(r['named'] for r in rows) + med, max(r['named'] for r in rows) + med, 'layers', sorted({r['v'] for r in rows}), 'sr', {r['sr'] for r in rows})
    res[k] = dict(offset=med, rows=rows)
json.dump(res, open(OUT, 'w'), indent=0)
