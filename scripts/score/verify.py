"""Check the finished mp3 files: level, true peak, offset against the master, loop seam after encoding, beat positions. Usage: python3 verify.py SCORE_DIR WAV_DIR"""
import sys, os, json, subprocess, re
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from engine import *
D, W = sys.argv[1:3]; J = json.load(open(D + '/score.json')); FF = os.environ.get('FFMPEG', '/usr/local/bin/ffmpeg')
def dec(f): r = subprocess.run([FF, '-v', 'error', '-i', f, '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-'], capture_output=True).stdout; return np.frombuffer(r, np.float32).reshape(-1, 2).astype(float)
for kind in ('parts', 'shots'):
    for k, m in J[kind].items():
        f = f'{D}/{m["file"]}'; x = dec(f); w, _ = sf.read(f'{W}/{k}.wav'); o = subprocess.run([FF, '-hide_banner', '-i', f, '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr.split('Summary')[-1]
        g = lambda r: float(re.search(r, o)[1]); n = min(len(x), len(w), 20 * SR); c = np.fft.irfft(np.fft.rfft(x[:n].mean(1), 2 * n) * np.conj(np.fft.rfft(w[:n].mean(1), 2 * n))); lag = int(np.argmax(c)); lag = lag - 2 * n if lag > n else lag
        s = f'{k:9s} {len(x)/SR:6.2f}s kbps {os.path.getsize(f)*8/len(x)*SR/1000:4.0f} LUFS {g(r"I:\s+(-?[\d.]+)"):6.1f} LRA {g(r"LRA:\s+(-?[\d.]+)"):4.1f} true peak {g(r"Peak:\s+(-?[\d.]+)"):5.1f} lag {lag} smp'
        if kind == 'parts':
            a, b = int(round(m['loopStart'] * SR)), int(round(m['loopEnd'] * SR)); j = np.concatenate([x[b - 2000:b], x[a:a + 2000]]); d2 = np.abs(np.diff(j, 2, axis=0)).max(1); s += f'  seam bend {d2[1995:2003].max():.5f} against {np.percentile(d2, 99):.5f} around it'
            h = np.abs(np.diff(uniform_filter1d((hp(lp(x, 180 if k in ("now","platform") else 4000), 40) ** 2).mean(1), 220) ** .5)); fr = 441; e = np.array([h[i:i + fr].sum() for i in range(0, len(h) - fr, fr)]); bt = 60 / m['bpm']; ph = np.arange(len(e)) * fr / SR % bt; H = np.array([e[(ph >= q) & (ph < q + bt / 24)].mean() for q in np.arange(24) * bt / 24]); s += f'  beat {np.argmax(H)}/24 {H.max()/np.median(H):.1f}x'
        print(s)
