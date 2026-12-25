"""The score. One eight bar theme in D, told seven ways. Usage: python3 score.py OUT_DIR [ids...]"""
import sys, os, json, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from engine import *

# The theme: long, short, long. A step down, then a reach up. (bar, beat, beats, note)
THEME = [(0,0,1.5,'F#4'),(0,1.5,.5,'E4'),(0,2,2,'A4'),   (1,0,1.5,'F#4'),(1,1.5,.5,'E4'),(1,2,2,'D4'),
         (2,0,1.5,'E4'),(2,1.5,.5,'D4'),(2,2,2,'B4'),    (3,0,3,'A4'),(3,3,1,'A4'),
         (4,0,1.5,'D5'),(4,1.5,.5,'C#5'),(4,2,2,'A4'),   (5,0,1.5,'B4'),(5,1.5,.5,'A4'),(5,2,2,'F#4'),
         (6,0,1.5,'G4'),(6,1.5,.5,'F#4'),(6,2,2,'E4'),   (7,0,4,'D4')]
TAG =   [(0,0,1.5,'B4'),(0,1.5,.5,'A4'),(0,2,2,'D5'),    (1,0,1.5,'C#5'),(1,1.5,.5,'B4'),(1,2,2,'A4'),
         (2,0,3,'D5'),(2,3,1,'E5'),                      (3,0,2,'E5'),(3,2,1,'C#5'),(3,3,1,'A4')]
# chords: bass, then the inner voices (low to high)
CH = {'D':('D2',['A2','D3','F#3','A3']), 'Bm':('B1',['F#2','B2','D3','F#3']), 'Bm7':('B1',['F#2','A2','D3','F#3']), 'G':('G1',['D2','G2','B2','D3']), 'Gu':('G2',['D3','G3','B3','D4']),
      'Asus':('A1',['E2','A2','D3','E3']), 'A':('A1',['E2','A2','C#3','E3']), 'D/F#':('F#1',['D2','A2','D3','A3']), 'Em7':('E2',['B2','D3','G3','B3']), 'F#m':('F#1',['C#2','F#2','A2','C#3'])}
S72 = 60 / 72

class Ctx:
    def __init__(s, beat, bars, intro=0): s.b = beat; s.bars = bars; s.stems = {}; s.intro = intro; s.L = bars * 4 * beat; s.T = (intro + bars) * 4 * beat
    since = -9
    def t(s, bar, beat=0): return (bar * 4 + beat) * s.b
    def stem(s, name, lu, seed=1, eq=None, hall=-9, room=None): st = Stem(s.T + 14, seed); st.since = Ctx.since; s.stems[name] = (st, lu, eq, hall, room); return st
def strings_eq(x): return shelf(bell(bell(hp(x, 38), 320, -1.5, .8), 2900, -3, .7), 6500, -5, True)
def low_eq(x): return shelf(bell(hp(x, 32), 180, 1.5, .8), 3500, -4, True)
def piano_eq(x): return shelf(bell(hp(x, 30), 380, -1.5, .9), 7000, -2.5, True)
def soft_piano(x): return shelf(bell(hp(x, 45), 300, -2, .9), 4200, -5, True)
def drum_eq(x): return bell(lp(hp(x, 27), 5200, 1), 95, 2, .9)

def warm(x, k): p = np.abs(x).max() + 1e-9; return np.tanh(x / p * k) * p / np.tanh(k)      # skin and wood: overtones a phone speaker can carry
def beat_eq(x): return bell(bell(shelf(warm(hp(x, 30), 2.2), 9000, -6, True), 90, 1.5, .9), 1900, 6, .7)
def heart_eq(x): return bell(lp(warm(hp(x, 30), 3.4), 1100), 260, 6, .8)

def line(st, inst, c, notes, bar0, dyn, shift=0, stretch=1, gain=0, over=.12, last_rel=.7):
    """a sung line: overlapping bows, each note leans in and eases off"""
    for i, (b, bt, d, n) in enumerate(notes):
        t = c.t(bar0) + (b * 4 + bt) * stretch * c.b; ln = d * stretch * c.b; v = dyn(b + bt / 4) if callable(dyn) else dyn
        short = ln < .75; end = i == len(notes) - 1
        st.sus(inst, t - (.05 if short else .07), M(n) + shift, ln + (0 if end else over), [(0, v * .86), (.4, v * 1.04), (1, v * .86)], att=.13 if short else .2, rel=last_rel if end else .26, legato=i > 0, gain=gain, loose=.008)
def hold(st, inst, c, bar, bars, notes, dyn, att=.6, rel=.8, gain=0):
    for n in notes: st.sus(inst, c.t(bar) - min(.12, att * .2) * (bar > 0), n, bars * 4 * c.b, dyn, att=att, rel=rel, gain=gain, loose=.02)

# ---------------------------------------------------------------- 1 the joke
def joke():
    c = Ctx(S72, 12); p = c.stem('piano', -24, 3, soft_piano, -6); s = c.stem('air', -35, 4, strings_eq, -3); p.sing = .42
    R = [(0,0,'F#4',.36,1.6),(0,1.5,'E4',.27,.6),(0,2.03,'A4',.34,5.6), (2,0,'F#4',.34,1.6),(2,1.52,'E4',.26,.6),(2,2.05,'D4',.31,5.5),
         (4,0,'E4',.33,1.6),(4,1.5,'D4',.26,.6),(4,2.04,'B4',.36,5.4), (6,0.04,'A4',.31,6.5),
         (8,0,'F#5',.27,1.6),(8,1.52,'E5',.21,.6),(8,2.06,'A5',.25,6.), (10,0,'G4',.33,1.6),(10,1.52,'F#4',.26,.6),(10,2.08,'E4',.29,6.)]
    for b, bt, n, v, d in R: p.piano(c.t(b, bt), n, v, d * c.b, loose=.012)
    for b, bt, ns, v in [(1,2,('D3','A3'),.17),(3,2,('B2','F#3'),.17),(5,2,('G2','D3'),.15),(7,0,('A2','E3'),.14),(9,2,('D3','A3'),.13),(11,2,('A2','E3'),.13)]:
        for i, n in enumerate(ns): p.piano(c.t(b, bt) + i * .035, n, v, (7.6 if b < 11 else 5) * c.b, loose=.01, release=.8 if b < 11 else .6)
    s.sus('violin', c.t(5), 'A4', 3.6 * 4 * c.b, [(0,.05),(.5,.3),(1,.08)], att=2.5, rel=2.5); s.sus('viola', c.t(8), 'D4', 3.2 * 4 * c.b, [(0,.05),(.5,.3),(1,.05)], att=2.5, rel=2.5)
    return c, -19.5
# ---------------------------------------------------------------- 2 the ego
def ego():
    c = Ctx(S72, 12); o = c.stem('ostinato', -23.5, 5, low_eq, -12); b = c.stem('bass', -27, 6, low_eq, -14); m = c.stem('motto', -23.5, 7, strings_eq, -7)
    h = c.stem('high', -29, 8, strings_eq, -6); d = c.stem('drum', -28, 9, drum_eq, -8)
    root = ['B2','B2','B2','B2','G2','G2','E2','F#2','B2','B2','C3','F#2']; acc = [1,.5,.56,.88,.5,.56,.8,.58]
    for bar in range(12):
        up = .34 + .36 * min(1, bar / 9) if bar < 11 else .6
        for i in range(8):
            o.spic('celloS', c.t(bar, i / 2), root[bar], up * acc[i] + .08, short=.24)
            if bar >= 2 and i in (0, 3, 6): o.spic('bassS', c.t(bar, i / 2), M(root[bar]) - 12, up * acc[i], gain=-3, short=.3)
            if 8 <= bar and i % 2: o.spic('violaS', c.t(bar, i / 2), {8:'D4',9:'F#4',10:'G4',11:'E4'}[bar], up * .62, gain=-4, short=.16)
            if 6 <= bar < 8 and i in (1, 4, 7): o.spic('violaS', c.t(bar, i / 2), {6:'B3',7:'A3'}[bar], up * .6, gain=-5, short=.16)
    for bar, n, bars, v in [(4,'G1',2,.35),(6,'E2',1,.4),(7,'F#1',1,.42),(8,'B1',2,.5),(10,'C2',1,.6),(11,'F#1',1,.5)]: hold(b, 'bass', c, bar, bars, [n], [(0,v*.8),(.8,v),(1,v*.7)], att=.35, rel=.5)
    A = [x for x in THEME if x[0] < 2]; B = [(0,0,1.5,'E4'),(0,1.5,.5,'D4'),(0,2,2,'B4'),(1,0,4,'A4')]
    line(m, 'cello', c, A, 2, .42, shift=-12); line(m, 'cello', c, B, 6, .52, shift=-12); line(m, 'horn', c, B, 6, .34, shift=-12, gain=-4)
    line(m, 'horn', c, A, 8, .52, gain=-1); line(m, 'cello', c, A, 8, .62)
    line(m, 'cello', c, [(0,0,4,'G4'),(1,0,2.6,'E4')], 10, .62, last_rel=1.); line(m, 'horn', c, [(0,0,4,'E4'),(1,0,2.4,'C#4')], 10, .5, gain=-2, last_rel=1.)
    hold(h, 'violaT', c, 4, 2, ['D4'], [(0,.1),(1,.35)], att=1.5); hold(h, 'violinT', c, 6, 2, ['B4'], [(0,.2),(1,.45)], att=1.2)
    hold(h, 'violinT', c, 8, 2, ['F#4','B4'], [(0,.35),(1,.55)], att=.8); hold(h, 'violinT', c, 10, 1, ['G4','C5'], [(0,.55),(1,.7)], att=.3); hold(h, 'violinT', c, 11, .8, ['F#4','A#4'], [(0,.68),(.4,.6),(1,.15)], att=.2, rel=1.2)
    BD = 'vsco/VSCO 1 Percussion/drums/bass/'
    for bar in range(3, 12): d.one(c.t(bar), BD + ('bdrum_mp_1.wav' if bar % 2 else 'bdrum_p_1.wav'), gain=-9 + min(8, (bar - 3)), loose=.004)
    for bar in range(8, 12):
        for k, i in enumerate((3, 6)): d.one(c.t(bar, i / 2), 'vsco/Percussion/Timpani/Timpani2_Hit_v1_rr%d_Sum.wav' % (k + 1), gain=-10 + (bar - 8) * 1.5, semis={8:.2,9:.2,10:1.2,11:-4.8}[bar], p=.2, cut=.9, fade=.2)
    return c, -18.
# ---------------------------------------------------------------- 3 the arms
def arpeggio(st, c, bar, ch, v, pat, spread=1):
    bass, up = CH[ch]; pool = [M(bass) + (12 if M(bass) < 33 else 0)] + [M(n) for n in up] + [M(up[1]) + 12, M(up[2]) + 12]
    for i, k in enumerate(pat):
        if k is None: continue
        st.piano(c.t(bar, i * 4 / len(pat)), pool[k], v * (1.12 if i == 0 else .92 if i % 2 else 1), (4 - i * 4 / len(pat)) * c.b * .98 + .12, loose=.008)
def arms():
    c = Ctx(S72, 12); mel = c.stem('melody', -21.5, 11, strings_eq, -7); pad = c.stem('pad', -26, 12, strings_eq, -6); b = c.stem('bass', -26.5, 13, low_eq, -14)
    p = c.stem('piano', -23.5, 14, piano_eq, -11); d = c.stem('drum', -31, 15, drum_eq, -8)
    H = ['D','Bm7','G','Asus','D/F#','G','Em7','D','G','A','Bm','A']; pat = [0, 2, 3, 4, 5, 4, 3, 2]
    up = lambda x: .5 + .2 * min(1, x / 5)
    line(mel, 'cello', c, THEME[:12], 0, .56); line(mel, 'viola', c, THEME[:12], 0, .5, gain=-3)
    T2 = [(b_ - 4, bt, d_, n) for b_, bt, d_, n in THEME[11:] if b_ >= 4]; line(mel, 'violin', c, T2, 4, up, shift=12); line(mel, 'viola', c, T2, 4, .6); line(mel, 'cello', c, T2, 4, .55, gain=-3)
    line(mel, 'violin', c, TAG, 8, .72, shift=0, gain=1); line(mel, 'violin', c, TAG[:7], 8, .6, shift=12, gain=-3); line(mel, 'cello', c, TAG, 8, .64, shift=-12)
    for bar, h in enumerate(H):
        bass, u = CH[h]; v = .32 + .22 * min(1, bar / 8); v = v * .8 if bar == 11 else v
        lowb = M(bass) if M(bass) >= 29 else M(bass) + 12
        b.sus('bass', c.t(bar) - .05, lowb, 4 * c.b + .15, [(0,v),(.3,v*1.1),(1,v*.85)], att=.22, rel=.4, legato=bar > 0); b.sus('cello', c.t(bar) - .05, lowb + 12, 4 * c.b + .15, [(0,v),(.5,v*1.05),(1,v*.85)], att=.25, rel=.4, legato=bar > 0, gain=-4)
        inner = [M(u[2]), M(u[3])] if M(u[2]) > 49 else [M(u[2]) + 12, M(u[3]) + 12]
        for j, n in enumerate(inner): pad.sus('viola' if j == 0 else 'violin' if n >= 55 else 'viola', c.t(bar) - .08, n, 4 * c.b + .2, [(0,v*.7),(.5,v),(1,v*.75)], att=.4, rel=.5, legato=bar > 0)
        if bar >= 4: pad.sus('horn', c.t(bar) - .05, M(u[1]) + (12 if M(u[1]) < 48 else 0), 4 * c.b + .1, [(0,v*.55),(.5,v*.8),(1,v*.55)], att=.45, rel=.5, gain=-3)
        arpeggio(p, c, bar, h, .3 + .16 * min(1, bar / 8) - (.05 if bar == 11 else 0), pat)
        if bar in (4, 8): p.piano(c.t(bar), lowb, .5, 4 * c.b)
    for b_, bt, d_, n in T2: p.piano(c.t(4 + b_, bt), M(n) + 12, .42, d_ * c.b + .3)
    BD = 'vsco/VSCO 1 Percussion/drums/bass/'
    for bar, g in [(0,-7),(2,-9),(4,-3),(6,-7),(8,-1),(10,-5)]: d.one(c.t(bar), BD + 'bdrum_p_1.wav', gain=g)
    d.one(c.t(8), 'vsco/Percussion/Timpani/Timpani3_Hit_v1_rr1_Sum.wav', gain=-9, semis=-6.5, p=.2); d.one(c.t(4), 'vsco/Percussion/Timpani/Timpani3_Hit_v1_rr2_Sum.wav', gain=-11, semis=.5, p=.2)
    return c, -17.5
# ---------------------------------------------------------------- 4 nobody saw
def nobody():
    c = Ctx(S72, 12); lo = c.stem('low', -27, 21, low_eq, -8); p = c.stem('piano', -27, 22, soft_piano, -4); p.sing = .42; v = c.stem('light', -24.5, 23, strings_eq, -5); m = c.stem('mid', -30, 24, strings_eq, -5)
    for bar, bars, ns in [(0,2,['B1','F#2']),(2,2,['G1','D2']),(4,1.5,['E2','B2'])]:
        for i, n in enumerate(ns): lo.sus('bassN' if i == 0 else 'cello', c.t(bar) - .1 * (bar > 0), n, bars * 4 * c.b + .3, [(0,.15),(.45,.42),(1,.12)], att=1.1, rel=1.5, gain=-2 * i)
    for bar, bars, ns in [(0,2,['B2','D3']),(2,2,['B2','F#3']),(4,1.5,['G2','D3'])]:
        for n in ns: m.sus('viola' if M(n) >= 48 else 'cello', c.t(bar) + .5, n, bars * 4 * c.b - .6, [(0,.08),(.5,.3),(1,.06)], att=1.8, rel=1.6)
    for bar, bt, vel in [(0,2,.34),(1,2,.29),(2,2,.31),(3,2,.27),(4,2,.27),(5,2.1,.22),(7,0,.2)]: p.piano(c.t(bar, bt), 'F#4', vel, 7 * c.b, loose=.015)
    lo.sus('bassN', c.t(6), 'F#1', 1.8 * 4 * c.b, [(0,.08),(.4,.16),(1,.04)], att=2, rel=2)
    # first light, bar 8
    L = [(0,0,1.5,'F#4'),(0,1.5,.5,'E4'),(0,2,2,'A4'),(1,0,1.5,'F#4'),(1,1.5,.5,'E4'),(1,2,2,'D4'),(2,0,1.5,'E4'),(2,1.5,.5,'D4'),(2,2,2,'B4'),(3,0,3.2,'A4')]
    line(v, 'violin', c, L, 8, lambda x: .24 + .09 * x, last_rel=1.6); line(v, 'viola', c, L[6:], 8, lambda x: .2 + .08 * x, shift=-12, last_rel=1.4)
    for bar, ns, bs in [(8,['B2','D3'],'G1'),(9,['A2','D3'],'F#1'),(10,['B2','E3'],'G1'),(11,['A2','E3'],'A1')]:
        e = .16 + .07 * (bar - 8)
        for n in ns: m.sus('viola' if M(n) >= 48 else 'cello', c.t(bar) - .1, n, 4 * c.b * (1 if bar < 11 else .8) + .2, [(0,e*.7),(.5,e),(1,e*.7)], att=.9 if bar == 8 else .4, rel=1.2 if bar == 11 else .6, gain=2)
        lo.sus('bassN', c.t(bar) - .1, bs, 4 * c.b * (1 if bar < 11 else .8) + .2, [(0,e*.8),(.5,e*1.1),(1,e*.7)], att=.7, rel=1.2 if bar == 11 else .6)
    for bar, bt, n, vv in [(8,0,'D4',.2),(8,2,'D5',.2),(9,0,'A3',.22),(9,2,'F#4',.2),(10,0,'G3',.26),(10,2,'E4',.24),(11,0,'A3',.28),(11,1,'E4',.24),(11,2,'A4',.26)]: p.piano(c.t(bar, bt), n, vv, 4 * c.b, loose=.012)
    return c, -21.5
# ---------------------------------------------------------------- 5 the platform
def heart(st, t, g=0):
    BD = 'vsco/VSCO 1 Percussion/drums/bass/'
    st.one(t, BD + 'bdrum_muted_mp_2.wav', gain=g, semis=-3, cut=.09, fade=.05); st.one(t, BD + 'bdrum_p_1.wav', gain=g - 5, semis=2, cut=.12, fade=.06)
    st.one(t + .30, BD + 'bdrum_muted_pp_1.wav', gain=g - 5.5, semis=-1, cut=.08, fade=.05); st.one(t + .30, BD + 'bdrum_ppp_1.wav', gain=g - 11, semis=3, cut=.12, fade=.06)
def platform():
    c = Ctx(S72, 10); d = c.stem('drone', -28, 31, low_eq, -7); h = c.stem('heart', -25.5, 32, heart_eq, -13); a = c.stem('air', -37, 33, strings_eq, -2)
    for k, (bar, bars) in enumerate([(0,5),(5,5)]):   # one long bow changing under another
        d.sus('bassN', c.t(bar) - .4 * k, 'A1', bars * 4 * c.b + .5, [(0,.3),(.5,.42),(1,.3)], att=.5, rel=.9); d.sus('cello', c.t(bar) - .5 * k, 'E3', bars * 4 * c.b + .5, [(0,.12),(.5,.26),(1,.12)], att=.6, rel=1., gain=-3)
        d.sus('cello', c.t(bar) - .6 * k, 'A2', bars * 4 * c.b + .5, [(0,.2),(.5,.3),(1,.2)], att=.6, rel=1.)
    a.sus('viola', c.t(3), 'D4', 5.5 * 4 * c.b, [(0,.05),(.7,.35),(1,.1)], att=4, rel=3); a.sus('violin', c.t(4.5), 'E5', 4.2 * 4 * c.b, [(0,.05),(.7,.32),(1,.08)], att=4, rel=3)
    for bar in range(10):
        for bt in (0, 2): heart(h, c.t(bar, bt) + h.r.normal(0, .006), h.r.normal(0, .7) - (1.2 if bt else 0))
    return c, -23.
# ---------------------------------------------------------------- 6 the same floor
def floor():
    c = Ctx(S72, 14); p = c.stem('piano', -22, 41, piano_eq, -8); p.sing = .4; s = c.stem('strings', -25, 42, strings_eq, -6); b = c.stem('bass', -29, 43, low_eq, -12)
    for bar, bt, n, v, d in [(0,0,'F#4',.3,1.6),(0,1.55,'E4',.22,5.5),(1,2,'D3',.2,5.8),(1,2.05,'A3',.18,5.8),(2,0,'F#4',.32,1.6),(2,1.55,'E4',.24,1),(2,2.6,'A4',.3,5),(3,1,'B2',.22,3),(3,1.05,'F#3',.2,3)]: p.piano(c.t(bar, bt), n, v, d * c.b, loose=.015)
    H = ['D','Bm7','G','Asus','D/F#','G','Em7','D']
    for b_, bt, d_, n in THEME:
        slow = .05 if (b_, bt) in ((1, 2), (3, 0), (7, 0)) else 0; v = .36 + .16 * min(1, b_ / 5) - (.07 if bt == 1.5 else 0) - (.08 if b_ == 7 else 0)
        p.piano(c.t(4 + b_, bt) + slow, n, v, d_ * c.b + .35, loose=.011)
        if b_ >= 4: p.piano(c.t(4 + b_, bt) + slow, M(n) - 12 if b_ == 7 else M(n) + 12, v * .66, d_ * c.b + .3, loose=.011)
    for i, h in enumerate(H):
        bass, u = CH[h]; lowb = M(bass) + (12 if M(bass) < 36 else 0); v = .24 + .1 * min(1, i / 5); tones = [lowb, M(u[1]) if M(u[1]) > lowb + 3 else M(u[1]) + 12, M(u[2]) if M(u[2]) > lowb + 6 else M(u[2]) + 12, M(u[3]) if M(u[3]) > lowb + 9 else M(u[3]) + 12]
        beats = [(0,0),(1,1),(2,2),(3,1)] if i < 4 else [(0,0),(.5,1),(1,2),(1.5,3),(2,2),(2.5,3),(3,1),(3.5,2)]
        if i == 7: beats = [(0,0),(1,1),(2,2)]
        for bt, k in beats: p.piano(c.t(4 + i, bt), tones[k], v * (1.1 if bt == 0 else .85), (4 - bt) * c.b + .1, loose=.01)
        if i >= 2:
            e = .2 + .28 * min(1, (i - 2) / 4); e = e * .8 if i == 7 else e; leg = i > 2
            b.sus('bass', c.t(4 + i) - .06, M(bass) if M(bass) >= 29 else M(bass) + 12, 4 * c.b + .15, [(0,e),(.4,e*1.1),(1,e*.8)], att=.35 if leg else 1., rel=.5 if i < 7 else 2, legato=leg)
            for n in ([M(u[1]), M(u[2])] if i < 7 else [M('A3'), M('F#3')]): s.sus('cello' if n < 50 else 'viola', c.t(4 + i) - .08, n, 4 * c.b + .2, [(0,e*.7),(.5,e),(1,e*.7)], att=.4 if leg else 1.4, rel=.5 if i < 7 else 2.5, legato=leg)
    C = [(0,0,4,'F#4'),(1,0,4,'D4'),(2,0,2,'B3'),(2,2,2,'C#4'),(3,0,4,'D4')]       # a slow answer above the piano
    line(s, 'viola', c, C, 8, lambda x: .42 + .06 * min(x, 2) - (.12 if x >= 3 else 0), last_rel=2.8); line(s, 'violin', c, [(0,0,4,'A4'),(1,0,4,'B4'),(2,0,4,'G4'),(3,0,4,'F#4')], 8, lambda x: .42 + .07 * min(x, 2) - (.16 if x >= 3 else 0), last_rel=3.)
    for bar, bt, n, v, d in [(12,.5,'F#5',.33,1.6),(12,2.05,'E5',.27,.6),(12,2.6,'A5',.31,6),(12,2.6,'D3',.2,6.5),(12,2.66,'A3',.19,6.5)]: p.piano(c.t(bar, bt), n, v, d * c.b, loose=.012, release=.8)
    return c, -19.5
# ---------------------------------------------------------------- 7 now
def now():
    c = Ctx(60 / 108, 16, intro=4); I = 4; BD = 'vsco/VSCO 1 Percussion/drums/bass/'; TN = 'vsco/VSCO 1 Percussion/drums/tenor/'; TP = 'vsco/Percussion/Timpani/'
    mel = c.stem('melody', -20.8, 51, strings_eq, -8); hn = c.stem('horn', -24.5, 52, strings_eq, -7); o = c.stem('ostinato', -23.5, 53, strings_eq, -13); pad = c.stem('pad', -27, 54, strings_eq, -7)
    b = c.stem('bass', -25.5, 55, low_eq, -14); p = c.stem('piano', -23.5, 56, piano_eq, -12); d = c.stem('drum', -18.8, 57, beat_eq, -13); sk = c.stem('skin', -20.5, 59, lambda x: bell(bell(warm(hp(x, 90), 2.5), 750, 8, .6), 2500, 6, .7), -14); cy = c.stem('cymbal', -36, 58, lambda x: lp(hp(x, 250), 7500, 1), -8)
    H = ['D','D','Bm','Bm','G','G','A','A','D/F#','D/F#','G','G','Em7','A','D','Asus']
    pat = [0, 1, 2, 1, 3, 1, 2, 1]; acc = [1, .5, .74, .5, .94, .5, .76, .56]
    def bar_strings(bar, h, v):
        bass, u = CH[h]; r = M(bass) + (12 if M(bass) < 36 else 0); tones = [r, r + 7 if h != 'D/F#' else r + 3, r + 12, M(u[2]) + 12 if M(u[2]) + 12 > r + 12 else M(u[2]) + 24]
        for i in range(8):
            o.spic('celloS', c.t(bar, i / 2), tones[pat[i]], v * acc[i], short=.2); o.spic('violaS', c.t(bar, i / 2), max(48, tones[pat[(i + 4) % 8]] + 12), v * acc[i] * .82, gain=-3, short=.15)
            if i % 4 == 0: o.spic('bassS', c.t(bar, i / 2), r - 12 if r - 12 >= 28 else r, v * acc[i], gain=-2, short=.3)
    # four bars of ground first: pulse on D, the motto in one horn
    for bar in range(4):
        v = .42 + .07 * bar
        for i in range(8):
            o.spic('celloS', c.t(bar, i / 2), 'D3' if i % 4 else 'D2', v * acc[i], short=.2)
            if bar >= 2: o.spic('violaS', c.t(bar, i / 2), 'A3' if i % 2 else 'D4', v * acc[i] * .8, gain=-3, short=.15)
        for k in range(4): d.one(c.t(bar, k), BD + ('bdrum_mp_1.wav' if k % 2 == 0 else 'bdrum_muted_mp_1.wav'), gain=-13 + bar * 1.2 - (3 if k % 2 else 0), loose=.003, cut=.5, fade=.15)
    line(hn, 'horn', c, [x for x in THEME if x[0] < 1] + [(1,0,1.5,'F#4'),(1,1.5,.5,'E4'),(1,2,1.7,'E4')], 0, .36, stretch=2, last_rel=.4)
    b.sus('bass', 0, 'D2', 16 * c.b, [(0,.2),(1,.5)], att=.6, rel=.3); cy.one(c.t(4) - 5.2, 'vsco/Percussion/susCymb1-cresc-Median_v1.wav', gain=-3, on=.4, cut=5.15, fade=.2)
    # the whole theme, twice as broad
    TH = THEME[:-1] + [(7,0,2.8,'D4')]
    dyn = lambda x: .68 + .14 * min(1, x / 5) - (.06 if x >= 7 else 0)
    line(mel, 'violin', c, TH, I, dyn, shift=12, stretch=2, over=.1); line(mel, 'violin', c, TH, I, .7, stretch=2, over=.1, gain=-2); line(mel, 'viola', c, TH, I, .66, stretch=2, over=.1, gain=-2)
    line(hn, 'horn', c, [x for x in TH if x[0] < 4], I, .55, stretch=2); line(hn, 'horn', c, [(b_ - 4, bt, d_, n) for b_, bt, d_, n in TH if b_ >= 4], I + 8, .66, stretch=2)
    for k, h in enumerate(H):
        bar = I + k; bass, u = CH[h]; v = .6 + .12 * (k >= 8); v -= .06 * (k >= 14); lowb = M(bass) if M(bass) >= 29 else M(bass) + 12; bar_strings(bar, h, v)
        b.sus('bass', c.t(bar) - .04, lowb, 4 * c.b + .1, [(0,v),(1,v*.9)], att=.1, rel=.2, legato=k > 0); b.sus('cello', c.t(bar) - .04, lowb + 12, 4 * c.b + .1, v * .9, att=.12, rel=.2, legato=k > 0, gain=-3)
        up = [M(n) + (12 if M(u[1]) < 45 else 0) for n in u[1:]]
        for n in up: pad.sus('viola' if n < 60 else 'violin', c.t(bar) - .05, n, 4 * c.b + .12, [(0,v*.8),(.5,v*.9),(1,v*.8)], att=.18, rel=.25, legato=k > 0)
        for n in ([lowb - 12] if lowb >= 36 else []) + [lowb, lowb + 12]: p.piano(c.t(bar), n, .62 + .08 * (k >= 8), 4 * c.b)
        for bt, g in [(0, 1), (1.5, .72), (3, .8)]:
            for n in up: p.piano(c.t(bar, bt), n + (12 if n < 55 else 0), (.5 + .08 * (k >= 8)) * g, 1.6 * c.b)
        for q in range(4):   # the beat to cut on: big, answer, big, answer
            big = q in (0, 2); f = ('bdrum_f_1.wav' if q == 0 else 'bdrum_f_2.wav') if big else ('bdrum_muted_mf_1.wav' if q == 1 else 'bdrum_muted_mp_1.wav')
            d.one(c.t(bar, q), BD + f, gain={0:0,1:-4.5,2:-1.5,3:-4}[q] + (1 if k >= 8 else 0), cut=.42 if big else .25, fade=.12, loose=.002)
            sk.one(c.t(bar, q), TN + ('tenor_lower/tenor_ff_%d.wav' % (1 + k % 3) if big else 'tenor_higher/tenorH_ff_%d.wav' % (1 + k % 3)), gain={0:0,1:-4,2:-2,3:-3}[q], semis=-1 if big else -2, cut=.3, fade=.1, loose=.002, p=-.12 if big else .16)
        if k % 2: sk.one(c.t(bar, 3.5), TN + 'tenor_higher/tenorH_mf_2.wav', gain=-9, semis=-2, cut=.2, fade=.08, loose=.004, p=.16)
        root = (M(bass) - 50 + 6) % 12 - 6; T = [(0,-7)] + ([(3,-10),(3.5,-8)] if k % 4 == 3 else [])
        for j, (bt, g) in enumerate(T): d.one(c.t(bar, bt), TP + 'Timpani3_Hit_v3_rr%d_Sum.wav' % (j % 2 + 1), gain=g, semis=.5 + root, p=.2, cut=.8, fade=.2)
    for bt, n in [(2, 'A4'), (3, 'E5')]: mel.sus('violin', c.t(I + 15, bt), n, c.b * 1.1, .6, att=.12, rel=.2, legato=True); mel.sus('violin', c.t(I + 15, bt), M(n) + 12, c.b * 1.1, .55, att=.12, rel=.2, legato=True, gain=-2)
    cy.one(c.t(I), 'vsco/Percussion/susCymb1-hit_f_rr1.wav', gain=-7, cut=3, fade=1); cy.one(c.t(I + 8), 'vsco/Percussion/susCymb1-hit_f_rr2.wav', gain=-6, cut=3, fade=1)
    cy.one(c.t(I + 8) - 3.9, 'vsco/Percussion/susCymb1-cresc-Short_v1.wav', gain=-8, cut=3.9, fade=.15); cy.one(c.t(I + 16) - 3.9, 'vsco/Percussion/susCymb1-cresc-Short_v1.wav', gain=-7, cut=3.9, fade=.15)
    tt = np.arange(len(mel.x)) / SR; since = np.mod(tt + .012, c.b); dip = np.where(tt > c.t(I) - .02, 1 - .32 * np.minimum(1, since / .01) * np.exp(-since / .13), 1)[:, None]
    for st in (mel, hn, pad): st.x *= dip          # the held notes breathe out a little under every beat
    return c, -15.5

PARTS = dict(joke=joke, ego=ego, arms=arms, nobody=nobody, platform=platform, floor=floor, now=now)
GAIN = dict(joke=.72, ego=.86, arms=.95, nobody=.75, platform=.72, floor=.8, now=1.)     # how loud each part plays in the film
ENTER = dict(nobody=1, platform=1)     # parts made of long notes may fade in; the others start on their first note
CUES = dict(nobody=dict(low=0, light=8 * 4 * S72), floor=dict(broken=0, whole=4 * 4 * S72, strings=6 * 4 * S72), arms=dict(open=0, violins=4 * 4 * S72, top=8 * 4 * S72), now=dict(ground=0, full=16 * 60 / 108, high=48 * 60 / 108), ego=dict(pulse=0, build=8 * 4 * S72))
TAIL = 5.     # seconds of the loop written again after its end, under the ringing of its last notes

def bounce(c, stems_dir=None, name=''):
    dry = 0; hall = 0; room = 0; info = {}
    for k, (st, lu, eq, hs, rs) in c.stems.items():
        x = eq(st.x) if eq else st.x; l = lufs(x[:int(c.T * SR)]); x = x * db(lu - l); info[k] = round(float(lu - l), 1); dry = dry + x; hall = hall + x * db(hs)
        if stems_dir: sf.write(os.path.join(stems_dir, name + '-' + k + '.wav'), (x * .7).astype(np.float32), SR)
    return dry + wet(hp(hall, 120), HALL)[:len(dry)] + 0, info
def master(x, target):
    x = glue(hp(x, 28), -19, 1.7); x = x * db(target - lufs(x)); x, gr = limit(x); return x, gr
def render(name, stems_dir=None):
    np.random.seed(0); c, target = PARTS[name](); full, info = bounce(c, stems_dir, name); I = int(round(c.intro * 4 * c.b * SR)); L = int(round(c.L * SR)); X = int(TAIL * SR)
    body = full; lead = int(.12 * SR) if c.intro else 0
    if c.intro: Ctx.since = c.intro * 4 * c.b - .12; c2, _ = PARTS[name](); Ctx.since = -9; body = bounce_fixed(c2, info)
    out = np.zeros((I + L + X + int(.25 * SR), 2)); n = min(len(out), len(full)); out[:n] += full[:n]
    out[I + L - lead:] += body[I - lead:I - lead + len(out) - (I + L - lead)]      # upbeats of the first note included
    out, gr = master(out, target); k = int(.2 * SR); out[-k:] *= np.linspace(1, 0, k)[:, None]
    meta = dict(slow=ENTER.get(name, 0), loopStart=round((I + X) / SR, 6), loopEnd=round((I + L + X) / SR, 6), bpm=round(60 / c.b), first=0, bar=round(4 * c.b, 6), gain=GAIN[name], len=round(len(out) / SR, 4))
    if name in CUES: meta['cues'] = {a: round(b, 4) for a, b in CUES[name].items()}
    return out, meta, dict(stems=info, limiter=round(gr, 2), lufs=round(float(lufs(out)), 2), tp=round(float(tpeak(out)), 2))
def bounce_fixed(c, info):
    dry = 0; hall = 0
    for k, (st, lu, eq, hs, rs) in c.stems.items(): x = (eq(st.x) if eq else st.x) * db(info[k]); dry = dry + x; hall = hall + x * db(hs)
    return dry + wet(hp(hall, 120), HALL)[:len(dry)]

# ---------------------------------------------------------------- one-shots
BDR = 'vsco/VSCO 1 Percussion/drums/bass/'
def hit():
    c = Ctx(S72, 2.4); d = c.stem('drum', -21, 61, drum_eq, -9); p = c.stem('piano', -20.5, 62, piano_eq, -10); s = c.stem('strings', -14, 63, strings_eq, -7); b = c.stem('bass', -20, 64, low_eq, -12); h = c.stem('horn', -19, 65, strings_eq, -7); g = c.stem('gong', -31, 66, lambda x: lp(hp(x, 60), 2600, 1), -6)
    d.one(0, BDR + 'bdrum_fff_1.wav'); d.one(.002, BDR + 'bdrum3_fff_1.wav', gain=-1); d.one(.004, 'vsco/Percussion/BDrumNewhit_v7_rr1_Sum.wav', gain=-5, cut=1.2, fade=.4); d.one(.003, 'vsco/Percussion/Timpani/Timpani3_Hit_v4_rr1_Sum.wav', gain=-6, semis=.5, p=.2)
    g.one(0, 'vsco/Percussion/gongHit_f.wav')
    for i, (n, v) in enumerate([('D1',.86),('D2',.84),('A2',.74),('D3',.76),('F#3',.7),('A3',.7),('D4',.76),('F#4',.8)]): p.piano(.004 + i * .003, n, v, 7., loose=.002)
    B = [(0,.2),(.1,.5),(.3,.92),(.55,.78),(1,.2)]; dur = 6.4
    for inst, n, gn in [('cello','D3',0),('cello','A3',0),('viola','F#3',-1),('viola','A3',-1),('viola','D4',0),('violin','F#4',0),('violin','A4',0),('violin','D5',0),('violin','A5',-3)]: s.sus(inst, 0, n, dur, B, att=.5, rel=1.4, gain=gn, loose=.01)
    for inst, n in [('bass','D1'),('bass','D2'),('cello','D2')]: b.sus(inst, 0, n if n != 'D1' else 'D2', dur, B, att=.3, rel=1.4, loose=.01)
    for n in ('D3','A3','D4'): h.sus('horn', .02, n, dur - .3, [(0,.15),(.32,.78),(.55,.62),(1,.12)], att=.6, rel=1.2, gain=-3)
    line(s, 'violin', c, [(0,3,1.5,'F#5'),(0,4.5,.5,'E5'),(0,5,2.6,'A5')], 0, .8, gain=4, last_rel=1.6); line(h, 'horn', c, [(0,3,1.5,'F#4'),(0,4.5,.5,'E4'),(0,5,2.6,'A4')], 0, .66, last_rel=1.4)
    x, i = bounce(c); return x[:int(8 * SR)], -9.5, 1.6
def lamp():
    st = Stem(4, 71); M_ = 'vsco/VSCO 1 Percussion/varMetal/various/'; body = Stem(4, 72)
    # a contactor: small spring click, then the heavy plate, a short ring of the housing
    st.one(0, 'vsco/Percussion/Claves1_Hit_v2_rr1_Sum.wav', gain=-16, semis=-9, cut=.02, fade=.012, p=-.1); T = .034
    st.one(T, M_ + 'brake_fff.wav', gain=-9, semis=-19, cut=.05, fade=.045); st.one(T, M_ + 'cowbell_fff_1.wav', gain=-9, semis=-14, cut=.035, fade=.03); st.one(T + .003, 'vsco/Percussion/Anvil_Hit1_v3_Sum.wav', gain=-19, semis=-24, cut=.05, fade=.05, p=.15)
    st.one(T + .002, 'vsco/Percussion/LogDrumLo_MedM_v3_rr1_Sum.wav', gain=-7, semis=-7, cut=.05, fade=.04); body.one(T, BDR + 'bdrum_muted_ff_1.wav', gain=-2, semis=-1, cut=.1, fade=.06)
    x = shelf(st.x, 3500, -5, True) + body.x; x = x + wet(x * db(-13), HALL)[:len(x)]; return x[:int(2.2 * SR)], -10., .5
def cut():
    st = Stem(3, 81); st.one(0, BDR + 'bdrum_muted_mf_1.wav', cut=.14, fade=.08); st.one(0, BDR + 'bdrum_mp_1.wav', gain=-5, semis=2, cut=.2, fade=.1); st.one(.002, 'vsco/Percussion/LogDrumLo_MedM_v1_rr1_Sum.wav', gain=-20, semis=-5, cut=.05, fade=.04)
    x = lp(warm(st.x, 2.5), 1800, 1); x = x + wet(x * db(-17), ROOM)[:len(x)]; return x[:int(.9 * SR)], -12., .25
def swell():
    c = Ctx(S72, 1.5); p = c.stem('piano', -22, 91, piano_eq, -5); s = c.stem('strings', -24, 92, strings_eq, -5); y = c.stem('cym', -27, 93, lambda x: lp(hp(x, 300), 6500, 1), -9)
    for n, v in [('D3',.55),('A3',.52),('D4',.55),('A4',.56),('D5',.5)]: p.piano(0, n, v, 3.4, loose=.002)
    for i, n in [('cello','D3'),('viola','A3'),('violin','D5'),('violin','A4')]: s.sus(i, 0, n, 2.6, [(0,.8),(.4,.4),(1,.05)], att=.02, rel=.4, loose=.001)
    y.one(0, 'vsco/Percussion/susCymb1-hit_mp_rr1.wav', gain=0); x, _ = bounce(c); n = int(2.5 * SR); o = int(.3 * SR); x = x[o:o + n] * (np.linspace(1, 0, n) ** 1.7)[:, None]; x = x[::-1].copy(); k = int(.012 * SR); x[-k:] *= np.linspace(1, 0, k)[:, None]
    return np.concatenate([x, np.zeros((int(.08 * SR), 2))]), -14., 0
def heart1():
    st = Stem(3, 32); heart(st, 0); x = heart_eq(st.x); x = x + wet(x * db(-13), HALL)[:len(x)]; return x[:int(1.4 * SR)], -17., .4
SHOTS = dict(hit=hit, lamp=lamp, cut=cut, swell=swell, heart=heart1)
SGAIN = dict(hit=1., lamp=.8, cut=.55, swell=.6, heart=.6)
def peak_loud(x): b = blocks(x, .1, .02); return -.691 + 10 * np.log10(b.max() + 1e-12)     # loudest tenth of a second
def shot(name):
    x, target, fade = SHOTS[name](); x = hp(x, 28)
    if fade: k = int(fade * SR); x[-k:] *= (np.cos(np.linspace(0, np.pi / 2, k)) ** 2)[:, None]
    x = x * db(target - peak_loud(x)); x, gr = limit(x, -1.6); return x, dict(len=round(len(x) / SR, 4), gain=SGAIN[name]), dict(limiter=round(gr, 2), loud=round(float(peak_loud(x)), 1), tp=round(float(tpeak(x)), 2))

if __name__ == '__main__':
    out = sys.argv[1]; os.makedirs(out, exist_ok=True); ids = sys.argv[2:] or list(PARTS) + list(SHOTS)
    for i in ids:
        t0 = time.time(); x, meta, info = render(i, os.environ.get('STEMS')) if i in PARTS else shot(i)
        sf.write(os.path.join(out, i + '.wav'), x, SR, subtype='PCM_24'); json.dump(dict(meta=meta, info=info), open(os.path.join(out, i + '.json'), 'w')); print(i, meta, info, '%.0fs' % (time.time() - t0), flush=True)
