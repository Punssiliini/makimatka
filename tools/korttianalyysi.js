// Card analysis inside the game (run with __eval). A human-like player: take-off timing error |N(0, 3 m)|, posture |p| ≈ 0.16·instab^0.7, wind N(0, 0.6).
// For one competition hill: expected points, stars, and the chance to beat the AI's 5th place, without cards and with each card alone.
(() => {
  const OUT = {}, N = window.__N || 500;
  const gs = () => { let u = 0, v = 0; while (!u) u = Math.random(); while (!v) v = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
  function oneJump() {
    const iceM = 1, win = 8 * RUSH * run.window * iceM, perf = 2 * RUSH * run.window * iceM, e = Math.abs(gs() * 3);
    const q = e <= perf ? 1 : e <= win ? Math.min(.97, Math.max(.15, 1 - (e - perf) / (win - perf))) : .05;
    const p = Math.min(.9, .16 * Math.pow(run.instab, .7) * (.6 + Math.random() * .8)), pen = penOf(q), w = gs() * .6;
    const mods = { lift: liftMul() * pen, drag: run.drag * (1 + (1 - pen) * .6), wind: effWind(w), landing: 0 };
    let d = simulate(hill, q, () => p, mods, speedMul(), powerMul()).d; d = Math.round(d * 2) / 2;
    const tel = d <= telMax(), crash = d > twoMax() * 1.03 || q <= .05;
    J = { q, dist: d, landQ: tel ? 'tel' : 'two', pAbs: p, pN: 1, wind: w, res: crash ? 'crash' : 'ok', vnLand: 6, s: 0 };
    const r = judge(); const s = starCalc(r); return { pts: r.points, stars: s.stars, crashed: !!r.crashed };
  }
  function fifth(nS) { const field = fieldOf(hill.def.ser), out = []; for (let k = 0; k < nS; k++) { const ps = field.map(f => aiJump(f).pts).sort((a, b) => b - a); out.push([ps[0], ps[2], ps[4], ps[9]]); } return out; }
  function measure(nm) { let P = 0, S = 0, b5 = 0, b1 = 0, b10 = 0, cr = 0; for (let i = 0; i < N; i++) { const a = oneJump(), A = oneJump(), f = AI[i % AI.length], tot = a.pts + A.pts; P += tot; S += a.stars + A.stars; if (tot > f[2] * 2) b5++; if (tot > f[0] * 2) b1++; if (tot > f[3] * 2) b10++; cr += a.crashed + A.crashed; } return { nm, pts: P / N, stars: S / N, top5: b5 / N, win: b1 / N, top10: b10 / N, crash: cr / N / 2 }; }
  const base0 = JSON.stringify({ ...run, perks: [] }), reset = () => { const b = JSON.parse(base0); for (const k of Object.keys(run)) if (k !== 'perks') delete run[k]; Object.assign(run, b); run.perks = []; run.fx = []; };
  comp.press = null; comp.round = 'r1';
  const AI = fifth(300);
  reset(); const B = measure('(ei kortteja)'); const rows = [];
  for (const p of PERKS) { if (p.now) continue; reset(); try { if (p.f) p.f(run); run.perks.push(p); rows.push(Object.assign(measure(p.n), { id: p.id, r: p.r, heik: !!p.heik, kauppa: !!p.kauppa, hl: !!p.hl, sc: !!p.sc, f: !!p.f })); } catch (e) { rows.push({ nm: p.n, id: p.id, err: String(e) }); } }
  // full Valmennuskeskus (all levels bought)
  reset(); for (const it of SHOP) it.f(run, it.max); run.base = statsOf(run); const F = measure('(täysi Valmennuskeskus)');
  reset();
  return JSON.stringify({ hill: hill.def.city, ser: hill.def.ser, K: hill.K, target: comp.target, ai: AI.slice(0, 1), base: B, full: F, rows });
})()
