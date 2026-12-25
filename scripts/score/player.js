/* Source of public/engines/score.js (run scripts/score/build.sh to minify it).
   The film score: seven looping parts, five single sounds. Never throws: with no sound every call is a quiet no-op. */
(function () {
  var W = window, dir = '/assets/score/', v = '?v=1', ctx, out, mus, J, jp, now, want, last = 108, muted = 0, buf = {}, wait = {}, q = [], busy, keep = [];
  function none() {}
  function safe(f) { return function () { try { return f.apply(0, arguments); } catch (e) { return 0; } }; }
  function on() { return ctx && ctx.state === 'running'; }
  function get(f, t) { return fetch(dir + f + v).then(function (r) { if (!r.ok) throw f; return r[t](); }); }
  function info() { return jp || (jp = get('score.json', 'json').then(function (j) { return (J = j); }, function () { jp = 0; throw 0; })); }
  function meta(id) { return J && (J.parts[id] || J.shots[id]); }
  /* melt the end of the loop into the music just before its start, so the jump cannot be heard */
  function seam(b, m) {
    var r = b.sampleRate, d = b.duration - m.len > .02 ? .025 : 0, s = Math.round((m.loopStart + d) * r), e = s + Math.round((m.loopEnd - m.loopStart) * r), n = Math.round(r * .06), c, i, x;
    b.d = d; b.s = s / r; b.e = e / r;
    for (c = 0; c < b.numberOfChannels; c++) for (x = b.getChannelData(c), i = 0; i < n; i++) x[e - n + i] += (x[s - n + i] - x[e - n + i]) * i / n;
  }
  function pump() {
    if (busy || !q.length || !ctx) return;
    var id = busy = q.shift();
    info().then(function () { if (!meta(id)) throw id; return get(meta(id).file, 'arrayBuffer'); }).then(function (a) {
      return new Promise(function (y, n) { var p = ctx.decodeAudioData(a, y, n); if (p && p.catch) p.catch(n); });
    }).then(function (b) {
      if (J.parts[id]) {
        seam(b, meta(id)); keep.push(id);
        for (var i = 0; keep.length > 3 && i < keep.length; i++) if (keep[i] !== id && !(now && now.id === keep[i]) && !(want && want.id === keep[i])) delete buf[keep.splice(i--, 1)[0]];
      }
      buf[id] = b;
    }).catch(none).then(function () { var w = wait[id]; busy = 0; delete wait[id]; w.y(); pump(); });
  }
  function need(id, first) {
    if (buf[id]) return Promise.resolve();
    if (!wait[id]) { var w = wait[id] = {}; w.p = new Promise(function (y) { w.y = y; }); q.push(id); }
    if (first && q.indexOf(id) > 0) { q.splice(q.indexOf(id), 1); q.unshift(id); }
    pump(); return wait[id].p;
  }
  function curve(g, t, s, up) {
    var a = new Float32Array(33), i;
    for (i = 0; i < 33; i++) a[i] = Math[up ? 'sin' : 'cos'](i / 32 * Math.PI / 2);
    a[32] = up ? 1 : 0; g.gain.setValueCurveAtTime(a, t, Math.max(.02, s));
  }
  function drop(o, s) {
    if (!o) return;
    var t = ctx.currentTime; if (!on()) s = 0;
    try { curve(o.b, t, s); o.src.stop(t + s + .1); } catch (e) { try { o.src.disconnect(); } catch (f) {} }
  }
  function ramp(g, x, s) { var t = ctx.currentTime; g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(g.gain.value, t); g.gain.linearRampToValueAtTime(x, t + Math.max(.02, s || 0)); }
  function left(n) {
    var s = 60 / last * (n || 1), t = Date.now() / 1000;
    if (now && on()) t = ctx.currentTime - (ctx.outputLatency || 0) - now.t + 1e3 * s;
    t = s - t % s; return t < .02 ? t + s : t;
  }
  function go() {
    var w = want, m, b, o, t; if (!w) return;
    if (!buf[w.id]) { if (!wait[w.id]) want = 0; return; }        /* it failed to load: a later call may try again */
    want = 0; m = meta(w.id); b = buf[w.id]; o = { id: w.id, src: ctx.createBufferSource(), a: ctx.createGain(), b: ctx.createGain(), l: ctx.createGain() };
    var at = m.cues && m.cues[w.at] || +w.at || 0; t = ctx.currentTime + (now && on() && w.fade >= .5 ? left() : 0);
    o.src.buffer = b; o.src.loop = true; o.src.loopStart = b.s; o.src.loopEnd = b.e; o.l.gain.value = m.gain;
    o.src.connect(o.a); o.a.connect(o.b); o.b.connect(o.l); o.l.connect(mus);
    curve(o.a, t, m.slow ? w.fade : 0, 1); o.src.start(t, at + b.d);
    drop(now, w.fade); o.t = t - at; now = o; last = m.bpm;
  }
  W.SLScore = {
    init: safe(function (c, dest) {
      if (c !== ctx) { ctx = c; now = want = 0; out = c.createGain(); mus = c.createGain(); mus.connect(out); out.gain.value = muted ? 0 : 1; }
      try { out.disconnect(); } catch (e) {} out.connect(dest || c.destination); ramp(mus, 1); info().catch(none); pump();
    }),
    load: function (ids) { return Promise.all([].concat(ids).map(function (i) { return need(i); })).catch(none); },
    part: safe(function (id, fade, at) {
      if (!ctx) return;
      if (at == null) { if (now && now.id === id) { want = 0; return; } if (want && want.id === id) return; }
      want = { id: id, fade: fade == null ? 2 : fade, at: at }; need(id, 1).then(safe(go));
    }),
    hit: safe(function (name, gain, when) {
      if (!ctx) return; var t = ctx.currentTime + (when || 0);
      need(name, 1).then(safe(function () {
        if (!on() || ctx.currentTime > t + .3) return; var s = ctx.createBufferSource(), g = ctx.createGain();
        s.buffer = buf[name]; g.gain.value = meta(name).gain * (gain == null ? 1 : gain); s.connect(g); g.connect(out); s.start(Math.max(t, ctx.currentTime));
      }));
    }),
    beat: function (n) { try { return left(n); } catch (e) { return .5; } },
    duck: safe(function (x, s) { if (ctx) ramp(mus, x, s); }),
    stop: safe(function (s) { want = 0; drop(now, s == null ? 1 : s); now = 0; }),
    mute: safe(function (m) { muted = m; if (ctx) ramp(out, m ? 0 : 1, .06); })
  };
})();
