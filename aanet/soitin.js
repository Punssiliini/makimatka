// Mäkimatkan soitin: soittaa aanet.js:n sisällön Web Audiolla. Tätä ei tarvitse muuttaa, kun ääniä vaihtaa.
window.AANET = (() => {
  const D = window.AANIDATA, AC = window.AudioContext || window.webkitAudioContext, KEY = 'makimatka-aani';
  const base = (document.currentScript && document.currentScript.src || '').replace(/[^/]*$/, '');
  const set = Object.assign({ musiikki: true, tehosteet: true }, (() => { try { return JSON.parse(localStorage.getItem(KEY)); } catch (e) {} })());
  let ctx, mus, sfx, echo, noise, waves, want = null, cur = null, timer = 0, stale = false;
  const files = {}, loops = {}, clocks = {}; // clocks: when each looping song started, so that it goes on in the background while it is not heard

  // ----- notes and songs -----
  const ST = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  const midi = s => { const m = /^([A-G])([#b]?)(\d)$/.exec(s); if (!m) throw new Error('Tuntematon sävel: ' + s); return 12 * (+m[3] + 1) + ST[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0); };
  const hz = m => 440 * Math.pow(2, (m - 69) / 12);
  const CH = { '': [0, 4, 7], m: [0, 3, 7], 7: [0, 4, 7, 10] };
  const chord = s => { const m = /^([A-G][#b]?)(m|7)?$/.exec(s); if (!m) throw new Error('Tuntematon sointu: ' + s); const r = midi(m[1] + '4') % 12; return CH[m[2] || ''].map(i => (r + i) % 12); };
  const bars = s => s.split('|').map(b => b.trim()).filter(Boolean).map(b => b.split(/\s+/).map(t => { const [n, l] = t.split(':'); return { m: n === 'R' ? null : midi(n), l: +l }; }));
  // song -> flat list of events: { t, l (in sixteenths), m | drum, v: voice, g: volume }
  function compile(S) {
    if (S._c) return S._c;
    const ev = [], B = bars(S.laulu), len = S.iskut || 16, hymn = !S.soinnut, starts = []; let t = 0;
    for (const b of B) { starts.push(t); for (const n of b) { if (n.m !== null) ev.push({ t, l: n.l, m: n.m, v: S.aani || 'nelio25', g: hymn ? .34 : .3, mel: 1 }); t += n.l; } }
    const total = t, low = (pc, from) => from + ((pc - from) % 12 + 12) % 12; // lowest note of a pitch class at or above `from`
    if (hymn && S.saestys === 'ei') for (const e of ev.slice()) ev.push({ ...e, m: e.m - 12, v: 'kolmio', g: .5, mel: 0 });
    else if (hymn) { // pick the chord of the key that fits the melody best
      const r = midi(S.savel + '4') % 12, C = [[0, '', 0], [5, '', 0], [7, '', 0], [9, 'm', -1.2], [2, 'm', -1.2]].map(([d, q, p]) => ({ n: CH[q].map(i => (r + d + i) % 12), p, d })), mel = ev.slice();
      B.forEach((b, i) => {
        const s0 = starts[i], Lb = b.reduce((a, n) => a + n.l, 0), step = len === 12 ? 12 : 8; if (Lb < len / 2) return;
        for (let o = 0; o < Lb; o += step) {
          const l = Math.min(step, Lb - o), a = s0 + o; let best = C[0], bs = -1e9;
          for (const c of C) {
            let sc = c.p + (c.d ? 0 : .4) + (i === B.length - 1 && !c.d ? 20 : 0);
            for (const e of mel) if (e.t < a + l && e.t + e.l > a) { const ov = Math.min(e.t + e.l, a + l) - Math.max(e.t, a), ok = c.n.includes(e.m % 12); sc += ok ? ov + (e.t === a ? 1 : 0) : -ov * .9; }
            if (sc > bs) { bs = sc; best = c; }
          }
          for (let k = 0; k < l; k += 4) {
            const ll = Math.min(4, l - k);
            if (!k || len === 16 && k % 8 === 0) ev.push({ t: a + k, l: Math.min(l - k, step === 12 ? 8 : 7), m: low(best.n[0], 33), v: 'kolmio', g: .62 });
            for (const pc of best.n.slice(1)) ev.push({ t: a + k, l: ll * .8, m: low(pc, 59), v: 'nelio12', g: .08 });
          }
        }
        ev.push({ t: s0, l: 1, drum: 'x', g: .3 }); for (let k = 4; k < Lb; k += 4) ev.push({ t: s0 + k, l: 1, drum: 's', g: .08 });
      });
    } else {
      S.soinnut.split('|').forEach((b, i) => {
        const cs = b.trim().split(/\s+/).map(chord), l = len / cs.length;
        cs.forEach((c, j) => {
          const t0 = i * len + j * l; if (t0 >= total) return;
          for (let k = 0; k < l; k += 2) {
            if (S.basso === 'juoksu') ev.push({ t: t0 + k, l: 1.7, m: low(c[0], 33) + (k % 4 === 2 ? 12 : 0), v: 'kolmio', g: .62 });
            else if (k % 4 === 0) ev.push({ t: t0 + k, l: 3.4, m: low(k % 8 ? c[2] : c[0], 33), v: 'kolmio', g: .62 });
          }
          if (S.saestys === 'iskut') for (let k = 2; k < l; k += 4) for (const pc of c) ev.push({ t: t0 + k, l: 1.2, m: low(pc, 59), v: 'nelio25', g: .06 });
          if (S.stemma) for (const e of ev.filter(e => e.mel && e.t >= t0 && e.t < t0 + l)) { let m = e.m - 3; while (!c.includes(m % 12)) m--; ev.push({ ...e, m, mel: 0, g: e.g * .5 }); } // second voice: the next chord note below
          if (S.saestys === 'arpeggio') for (let k = 0; k < l; k++) ev.push({ t: t0 + k, l: .9, m: low(c[k % c.length], 60), v: 'nelio12', g: .075 });
        });
      });
      const dr = (S.rummut || '').split('|').map(x => x.trim()).filter(Boolean);
      if (dr.length) for (let b = 0; b * len < total; b++) [...dr[b % dr.length]].forEach((c, k) => { if (c !== '-') ev.push({ t: b * len + k, l: 1, drum: c, g: c === 'h' ? .12 : c === 's' ? .34 : .75 }); });
    }
    ev.sort((a, b) => a.t - b.t);
    return S._c = { ev, total, sec: 15 / S.tempo };
  }

  // ----- sound generation -----
  function init() {
    const c = ctx = new AC(); c.onstatechange = () => { if (c === ctx && c.state === 'interrupted') stale = true; };
    const lim = ctx.createDynamicsCompressor(); lim.threshold.value = -14; lim.ratio.value = 6; lim.connect(ctx.destination);
    mus = ctx.createGain(); sfx = ctx.createGain(); mus.connect(lim); sfx.connect(lim);
    echo = ctx.createDelay(1); echo.delayTime.value = .2; const fb = ctx.createGain(), wet = ctx.createGain(); fb.gain.value = .3; wet.gain.value = .28; echo.connect(fb); fb.connect(echo); echo.connect(wet); wet.connect(mus);
    noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    waves = {}; for (const [n, duty] of [['nelio12', .125], ['nelio25', .25], ['nelio50', .5]]) { const N = 40, re = new Float32Array(N), im = new Float32Array(N); for (let k = 1; k < N; k++) { re[k] = 2 * Math.sin(2 * Math.PI * k * duty) / (k * Math.PI); im[k] = 2 * (1 - Math.cos(2 * Math.PI * k * duty)) / (k * Math.PI); } waves[n] = ctx.createPeriodicWave(re, im, { disableNormalization: true }); }
    volumes();
    for (const [k, f] of Object.entries(D.tiedostot)) if (!files[k]) fetch(base + f).then(r => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); }).then(b => new Promise((ok, no) => ctx.decodeAudioData(b, ok, no))).then(b => { files[k] = b; if (cur && cur.key === k) stopSong(0); const j = k.replace('jatkuva/', ''); if (loops[j] && j !== k) { loops[j].g.disconnect(); delete loops[j]; } }).catch(e => console.warn('Äänitiedosto ei auennut:', k, f, e));
  }
  function volumes() { if (!ctx) return; mus.gain.setTargetAtTime(set.musiikki ? D.voima.musiikki : 0, ctx.currentTime, .03); sfx.gain.setTargetAtTime(set.tehosteet ? D.voima.tehoste : 0, ctx.currentTime, .03); }
  function osc(w, f) { const o = ctx.createOscillator(); if (w === 'kolmio') o.type = 'triangle'; else o.setPeriodicWave(waves[w] || waves.nelio50); o.frequency.value = f; return o; }
  function noiseSrc() { const n = ctx.createBufferSource(); n.buffer = noise; n.loop = true; return n; }
  function note(e, at, len, out, wet) {
    const g = ctx.createGain(), end = at + Math.max(.05, len * .94); g.connect(out); if (wet && e.mel) g.connect(echo);
    g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(e.g, at + .006);
    if (e.drum) {
      g.gain.exponentialRampToValueAtTime(.001, at + (e.drum === 'x' ? .13 : e.drum === 's' ? .14 : .035));
      if (e.drum === 'x') { const o = osc('kolmio', 150); o.frequency.setValueAtTime(150, at); o.frequency.exponentialRampToValueAtTime(45, at + .1); o.connect(g); o.start(at); o.stop(at + .14); return; }
      const n = noiseSrc(), f = ctx.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = e.drum === 's' ? 1400 : 7000; n.connect(f); f.connect(g); n.start(at, Math.random()); n.stop(at + .16); return;
    }
    const o = osc(e.v, hz(e.m)); o.connect(g);
    g.gain.linearRampToValueAtTime(e.v === 'kolmio' ? e.g : e.g * .55, end - .02);
    if (e.mel && len > .3) { const l = ctx.createOscillator(), lg = ctx.createGain(); l.frequency.value = 5.5; lg.gain.setValueAtTime(0, at); lg.gain.linearRampToValueAtTime(hz(e.m) * .007, at + .35); l.connect(lg); lg.connect(o.frequency); l.start(at); l.stop(end + .03); }
    g.gain.linearRampToValueAtTime(0, end); o.start(at); o.stop(end + .03);
  }
  function layer(q, at, k) {
    at += q.viive || 0; const [a, b = a] = q.f, end = at + q.kesto, atk = q.isku || .005, g = ctx.createGain(), v = q.voima * k; g.connect(sfx);
    g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(v, at + atk); g.gain.setValueAtTime(v, at + Math.max(atk, q.kesto * .4)); g.gain.exponentialRampToValueAtTime(.001, end);
    if (q.aalto === 'kohina') {
      const n = noiseSrc(), f = ctx.createBiquadFilter(); let out = f; f.type = 'bandpass'; f.Q.value = q.laatu || 1; f.frequency.setValueAtTime(a, at); f.frequency.exponentialRampToValueAtTime(b, end); n.connect(f);
      if (q.huojunta) { const m = ctx.createGain(), l = ctx.createOscillator(), lg = ctx.createGain(); m.gain.value = .75; l.frequency.value = q.huojunta; lg.gain.value = .25; l.connect(lg); lg.connect(m.gain); l.start(at); l.stop(end); f.connect(m); out = m; }
      out.connect(g); n.start(at, Math.random()); n.stop(end + .02);
    } else { const o = osc(q.aalto, a); if (b !== a) { o.frequency.setValueAtTime(a, at); o.frequency.exponentialRampToValueAtTime(b, end); } o.connect(g); o.start(at); o.stop(end + .02); }
  }
  const live = () => !!ctx && ctx.state === 'running';

  // ----- music -----
  const find = key => { const [g, n] = key.split('/'); return (g === 'laulu' ? D.laulut : D.musiikki)[n]; };
  function stopSong(fade = .2) { if (!cur) return; const c = cur, t = ctx.currentTime; cur = null; if (c.S && c.S.toisto) clocks[c.key] = c.t0; c.out.gain.setValueAtTime(1, t); c.out.gain.linearRampToValueAtTime(0, t + fade + .01); if (c.src) c.src.stop(t + fade + .05); setTimeout(() => c.out.disconnect(), fade * 1000 + 100); }
  function tick() {
    if (!live()) return;
    if ((cur && cur.key) !== want) {
      stopSong(); if (!want) return;
      const S = find(want); if (!S && !files[want]) return;
      const out = ctx.createGain(), now = ctx.currentTime; out.connect(mus); cur = { key: want, out, i: 0, n: 0, t0: now + .25 };
      if (files[want]) { cur.src = ctx.createBufferSource(); cur.src.buffer = files[want]; cur.src.loop = true; cur.src.connect(out); cur.src.start(); } else { cur.S = S; cur.c = compile(S); }
      if (cur.c && S.toisto && clocks[want] !== undefined) { // the song has been going on in the background: fade in where it is now
        const { c } = cur, dur = c.total * c.sec, el = now + .05 - clocks[want], n = Math.floor(el / dur), at = (el - n * dur) / c.sec, i = c.ev.findIndex(e => e.t >= at);
        Object.assign(cur, { t0: clocks[want], n: i < 0 ? n + 1 : n, i: i < 0 ? 0 : i });
        out.gain.setValueAtTime(0, now); out.gain.linearRampToValueAtTime(1, now + .8);
      }
    }
    if (!cur || cur.src) return;
    const { c, S } = cur, now = ctx.currentTime, dur = c.total * c.sec + (S.toisto ? 0 : 1.5);
    while (true) {
      if (cur.i >= c.ev.length) { cur.i = 0; cur.n++; }
      const e = c.ev[cur.i], at = cur.t0 + cur.n * dur + e.t * c.sec; if (at > now + .35) break;
      if (at > now - .02) note(e, Math.max(at, now), e.l * c.sec, cur.out, S.kaiku);
      cur.i++;
    }
  }

  // ----- continuous sounds; x: 0 (slow) .. 1 (fast), null = silent -----
  function loop(id, x) {
    if (!live()) return;
    const q = D.jatkuvat[id], t = ctx.currentTime; let l = loops[id];
    if (!l) {
      if (x === null) return;
      const g = ctx.createGain(); g.gain.value = 0; g.connect(sfx); l = loops[id] = { g, off: true };
      if (files['jatkuva/' + id]) { const s = l.src = ctx.createBufferSource(); s.buffer = files['jatkuva/' + id]; s.loop = true; s.connect(g); s.start(); }
      else { const n = noiseSrc(); l.f = ctx.createBiquadFilter(); l.f.type = 'bandpass'; l.f.Q.value = q.laatu; l.f.frequency.value = q.f[0]; n.connect(l.f); l.f.connect(g); n.start(); if (q.humina) { l.o = osc('kolmio', q.humina[0]); const og = ctx.createGain(); og.gain.value = .35; l.o.connect(og); og.connect(g); l.o.start(); } }
    }
    if (x === null) { if (!l.off) { l.off = true; l.x = null; l.g.gain.setTargetAtTime(0, t, .06); } return; }
    if (!l.off && Math.abs(l.x - x) < .01) return; // no need to touch the audio graph on every frame
    l.off = false; l.x = x; const mix = a => a[0] + (a[1] - a[0]) * x;
    l.g.gain.setTargetAtTime(mix(q.voima), t, .05);
    if (l.f) l.f.frequency.setTargetAtTime(mix(q.f), t, .05); if (l.o) l.o.frequency.setTargetAtTime(mix(q.humina), t, .05); if (l.src) l.src.playbackRate.setTargetAtTime(.7 + .6 * x, t, .05);
  }

  // iPhone allows sound only after a touch, and may interrupt it later (call, lock screen)
  // After the screen has been off, iPhone may claim that the sound runs although nothing is heard: start over with a new context on the next touch.
  function rebuild() { const old = ctx; stale = false; cur = null; for (const k in loops) delete loops[k]; init(); old.close().catch(() => {}); }
  function unlock() { if (!AC || document.hidden) return; if (ctx && stale && (navigator.maxTouchPoints > 0 || ctx.state !== 'running')) rebuild(); if (!ctx) { init(); timer = setInterval(tick, 80); } if (ctx.state !== 'running') ctx.resume().then(tick, () => {}); }
  for (const e of ['touchend', 'pointerup', 'click', 'keydown']) addEventListener(e, unlock, { passive: true, capture: true });
  document.addEventListener('visibilitychange', () => { if (document.hidden) stale = true; if (ctx) (document.hidden ? ctx.suspend() : ctx.resume()).catch(() => {}); });

  return {
    data: D, asetukset: set, compile, kohta: () => cur && { key: cur.key, i: cur.i, n: cur.n }, // kohta: where the song is (tests)
    soi: (id, k = 1) => { if (!live() || !set.tehosteet) return; const b = files['tehoste/' + id]; if (b) { const s = ctx.createBufferSource(), g = ctx.createGain(); g.gain.value = k; s.buffer = b; s.connect(g); g.connect(sfx); s.start(); return; } for (const l of D.tehosteet[id] || []) layer(l, ctx.currentTime + .005, k); },
    musiikki: id => { want = id ? 'musiikki/' + id : null; tick(); },
    // the anthem: the music playing before it fades out slowly (1,2 s), and the anthem starts when it has gone quiet
    laulu: maa => { const f = cur && live() ? 1.2 : 0; if (f) stopSong(f); want = 'laulu/' + maa; tick(); if (f && cur) cur.t0 = ctx.currentTime + f; return (D.laulut[maa] || {}).nimi || ''; },
    jatkuva: loop,
    vaihda: k => { set[k] = !set[k]; try { localStorage.setItem(KEY, JSON.stringify(set)); } catch (e) {} volumes(); return set[k]; },
    tila: () => ({ ctx: ctx && ctx.state, soi: cur && cur.key, want, mus, sfx, c: ctx })
  };
})();
