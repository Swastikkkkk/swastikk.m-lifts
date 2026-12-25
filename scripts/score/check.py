"""Look at what was rendered: loudness curve, wanted against heard pitches bar by bar, beat, loop seam, pictures. Usage: python3 check.py WAV_DIR OUT_DIR ids..."""
import sys, os, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from engine import *
import score, matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt
W, O = sys.argv[1:3]; NAMES = ['C','C#','D','D#','E','F','F#','G','G#','A','A#','B']; nm = lambda m: NAMES[m % 12] + str(m // 12 - 1)
def roll(x, hop=.1, win=.37, lo=26, hi=100):
    m = x.mean(1); n = int(win * SR); N = 1 << 16; w = np.hanning(n); f0 = 440 * 2 ** ((np.arange(lo, hi) - 69) / 12); out = []
    for i in range(0, len(m) - n, int(hop * SR)):
        X = np.abs(np.fft.rfft(m[i:i + n] * w, N)); out.append([X[int(f * 2 ** (-.35 / 12) * N / SR):int(f * 2 ** (.35 / 12) * N / SR) + 1].max() for f in f0])
    return 20 * np.log10(np.array(out).T + 1e-6)
for name in sys.argv[3:]:
    x, sr = sf.read(os.path.join(W, name + '.wav')); meta = json.load(open(os.path.join(W, name + '.json')))['meta']
    p = blocks(x, 1., .5); cur = -.691 + 10 * np.log10(p + 1e-12)
    fig, ax = plt.subplots(3, 1, figsize=(15, 11), gridspec_kw=dict(height_ratios=[3, 2.2, 1])); R = roll(x)
    ax[0].imshow(R, origin='lower', aspect='auto', cmap='gray', vmin=R.max() - 55, vmax=R.max(), extent=[0, len(x) / SR, 26, 100]); ax[0].set_yticks([38, 50, 62, 74, 86], ['D2', 'D3', 'D4', 'D5', 'D6'])
    ax[1].specgram(x.mean(1), NFFT=4096, Fs=SR, noverlap=2048, cmap='magma', vmin=-140, vmax=-45); ax[1].set_yscale('log'); ax[1].set_ylim(30, 16000); ax[2].plot(np.arange(len(cur)) * .5, cur); ax[2].set_ylim(-50, -8); ax[2].grid(); ax[2].set_xlim(0, len(x) / SR)
    if 'bar' in meta:
        for b in np.arange(0, len(x) / SR, meta['bar']): ax[0].axvline(b, lw=.4, c='c')
    fig.suptitle(name); fig.tight_layout(); fig.savefig(os.path.join(O, name + '.png'), dpi=70); plt.close(fig)
    print('==', name, 'short-term LUFS:', ' '.join('%.0f' % v for v in cur[::4]))
    if name in score.PARTS:
        c, _ = score.PARTS[name](); bar = meta['bar']; ev = []
        for k, (st, lu, *_r) in c.stems.items(): ev += [(t, m, v, d, k) for t, m, v, d in st.log]
        for b in range(int(round(c.T / bar))):
            t0 = b * bar + bar * .55; seg = x[int(t0 * SR):int((t0 + .45) * SR)].mean(1); N = 1 << 17; X = np.abs(np.fft.rfft(seg * np.hanning(len(seg)), N)); want = sorted({int(round(m)) for t, m, v, d, k in ev if t - .1 <= t0 + .15 and t + d >= t0 + .1})
            ch = np.zeros(12)
            for m in range(36, 90): f = 440 * 2 ** ((m - 69) / 12); ch[m % 12] += X[int(f * .985 * N / SR):int(f * 1.015 * N / SR) + 1].max()
            ch /= ch.max(); heard = [NAMES[i] for i in np.argsort(-ch) if ch[i] > .3]; wc = {NAMES[m % 12] for m in want}
            print('  bar %2d want %-34s heard %-24s %s' % (b, ' '.join(nm(m) for m in want)[:60], ' '.join(heard), '' if set(heard) <= wc else 'EXTRA ' + ' '.join(set(heard) - wc)))
        a, b_ = int(round(meta['loopStart'] * SR)), int(round(meta['loopEnd'] * SR)); w = int(.05 * SR); A = x[a - w:a + w]; B = x[b_ - w:b_ + w]
        print('  seam: difference %.1f dB under the music, step %.5f, usual step %.5f' % (20 * np.log10(np.sqrt(np.mean((A - B) ** 2)) / np.sqrt(np.mean(A ** 2)) + 1e-9), np.abs(x[a] - x[b_ - 1]).max(), np.percentile(np.abs(np.diff(x[a - 2000:a + 2000], axis=0)), 95)))
