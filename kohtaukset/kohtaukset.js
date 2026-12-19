// MÄKIMATKAN VÄLIKOHTAUKSET: palkintojenjaot, vaiheen vaihto ja lopputekstit (16-bittinen urheilijatyyli).
// Tämä on lisäosa: peli toimii ilman tätä tiedostoa. Jos kansion poistaa (tai rivin <script src="kohtaukset/kohtaukset.js">),
// peli käyttää vanhaa palkintojenjakoa eikä näytä vaiheen vaihtoa eikä lopputekstejä. Ohje: kohtaukset/LUEMINUT.md.
//
// Peli kutsuu vain näitä (kaikki saavat kankaan, tiedot ja apufunktiot api = { lippu(maa, w, h), soi(id) }):
//   KOHTAUKSET.seremonia(kangas, { laji: 'local'|'kc'|'big'|'ol', palkinto: 'flower'|'medal'|'trophy', saa, maisema, mainos, top: [{ nimi, maa, mina }] }, api)
//   KOHTAUKSET.vaihe(kangas, { kohde: 'k'|'w'|'ol', sija }, api)
//   KOHTAUKSET.lopputekstit(kangas, { sankari, rivaali, paikat, voitot, pallit, kausi }, api)
// Jokainen palauttaa { stop() } ja seremonia lisäksi lippuAika (sekunteina: milloin liput nousevat ja kansallislaulu alkaa).
// saa = 'paiva' | 'lumisade' | 'ilta' | 'yo', maisema = 'tunturi' | 'alpit' | 'tulivuori'.
(function () {
  'use strict';
  const W = 320, H = 176;

  // ---------- piirtämisen perustyökalut ----------
  function mk(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d', { willReadFrequently: true }); g.imageSmoothingEnabled = false; return [c, g]; }
  const hexC = {}; function hex(h) { return hexC[h] || (hexC[h] = [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]); }
  function mix(a, b, t) { const A = hex(a), B = hex(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); }
  function R(g, x, y, w, h, c) { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); }
  function P(g, x, y, c) { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), 1, 1); }
  function rng(s) { s = Math.floor(s * 7919 + 13) % 2147483647 || 7; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; }
  const BY = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  const bay = (x, y) => BY[((Math.round(y) % 4) + 4) % 4][((Math.round(x) % 4) + 4) % 4] / 16;
  function grad(g, x, y, w, h, cols) { for (let j = 0; j < h; j++) { const t = j / Math.max(1, h - 1) * (cols.length - 1), i = Math.min(cols.length - 2, Math.floor(t)), f = t - i; for (let k = 0; k < w; k++) P(g, x + k, y + j, f > bay(x + k, y + j) ? cols[i + 1] : cols[i]); } }
  function pline(g, x0, y0, x1, y1, c, t = 1) { const n = Math.max(1, Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) | 0); for (let i = 0; i <= n; i++) R(g, x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, t, t, c); }
  function hs(x, y, s = 0) { let h = (x * 374761393 + y * 668265263 + s * 982451653) | 0; h = (h ^ (h >>> 13)) * 1274126177 | 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
  function vn(x, y, s = 0) { const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy); const a = hs(xi, yi, s), b = hs(xi + 1, yi, s), c = hs(xi, yi + 1, s), d = hs(xi + 1, yi + 1, s); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; }
  function light(g, fn, col, w = W, h = H) { const d = g.getImageData(0, 0, w, h), a = d.data, C = hex(col); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let s = fn(x, y); if (s <= 0) continue; s = Math.min(1, s); const q = Math.floor(s * 4 + bay(x, y)) / 4; if (q <= 0) continue; const i = (y * w + x) * 4; for (let c = 0; c < 3; c++) a[i + c] = Math.min(255, a[i + c] + C[c] * q * .5); } g.putImageData(d, 0, 0); }
  const L = [-.55, -.62, .56];
  function pick(ramp, v, x, y) { const n = ramp.length; let f = Math.max(0, Math.min(.999, v)) * (n - 1), i = Math.floor(f); if ((f - i) > bay(x, y)) i++; return ramp[Math.min(n - 1, i)]; }
  function lit(dx, dy, nz) { const v = (dx * L[0] + dy * L[1] + nz * L[2]) * .5 + .5; return Math.pow(v, 1.2); }
  function sphere(g, cx, cy, r, ramp, clip, bias = 0) { for (let y = Math.floor(cy - r); y <= cy + r; y++) for (let x = Math.floor(cx - r); x <= cx + r; x++) { const dx = (x + .5 - cx) / r, dy = (y + .5 - cy) / r, d = dx * dx + dy * dy; if (d > 1) continue; if (clip && !clip(x, y)) continue; P(g, x, y, pick(ramp, lit(dx, dy, Math.sqrt(1 - d)) + bias, x, y)); } }
  function caps(g, ax, ay, bx, by, ra, rb, ramp, bias = 0) { const x0 = Math.floor(Math.min(ax - ra, bx - rb)), x1 = Math.ceil(Math.max(ax + ra, bx + rb)), y0 = Math.floor(Math.min(ay - ra, by - rb)), y1 = Math.ceil(Math.max(ay + ra, by + rb)); const vx = bx - ax, vy = by - ay, ll = vx * vx + vy * vy || 1; for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const px = x + .5, py = y + .5; let t = ((px - ax) * vx + (py - ay) * vy) / ll; t = Math.max(0, Math.min(1, t)); const cx = ax + vx * t, cy = ay + vy * t, r = ra + (rb - ra) * t, dx = (px - cx) / r, dy = (py - cy) / r, d = dx * dx + dy * dy; if (d > 1) continue; P(g, x, y, pick(ramp, lit(dx, dy, Math.sqrt(1 - d)) + bias, x, y)); } }
  // sprites get a coloured outline: a darker version of the colour next to it
  function outline(c, k = .6, ink = '#141020') { const g = c.getContext('2d', { willReadFrequently: true }), w = c.width, h = c.height, d = g.getImageData(0, 0, w, h), a = d.data, o = new Uint8ClampedArray(a), I = hex(ink); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (y * w + x) * 4; if (a[i + 3]) continue; let best = -1; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= w || Y >= h) continue; const j = (Y * w + X) * 4; if (a[j + 3]) { best = j; break; } } if (best < 0) continue; for (let q = 0; q < 3; q++) o[i + q] = a[best + q] * (1 - k) + I[q] * k; o[i + 3] = 255; } d.data.set(o); g.putImageData(d, 0, 0); return c; }
  // crisp text: the font is drawn and thresholded, with a full outline
  function Tx(g, s, x, y, px, fill, ol = '#0c0618', al = 'l') { const [c, t] = mk(Math.max(8, s.length * px), px * 2); t.font = `700 ${px}px "VT323", "Pixelify Sans", sans-serif`; t.textBaseline = 'top'; const w = Math.ceil(t.measureText(s).width); t.fillStyle = '#fff'; t.fillText(s, 0, 0); const d = t.getImageData(0, 0, c.width, c.height).data, on = (xx, yy) => xx >= 0 && yy >= 0 && xx < c.width && yy < c.height && d[(yy * c.width + xx) * 4 + 3] > 110; const X = al === 'c' ? x - (w >> 1) : al === 'r' ? x - w : x; if (ol) for (let yy = -1; yy <= c.height; yy++) for (let xx = -1; xx <= c.width; xx++) { if (on(xx, yy)) continue; let n = false; for (let a = -1; a <= 1 && !n; a++) for (let b = -1; b <= 1; b++) if (on(xx + a, yy + b)) { n = true; break; } if (n) P(g, X + xx, y + yy, ol); } for (let yy = 0; yy < c.height; yy++) for (let xx = 0; xx < c.width; xx++) if (on(xx, yy)) P(g, X + xx, y + yy, typeof fill === 'function' ? fill(yy, px) : fill); return w; }
  const GOLDTXT = (yy, px) => yy < px * .35 ? '#fff6c0' : yy < px * .6 ? '#ffd84a' : yy < px * .8 ? '#e0a810' : '#a06a00';
  const RP = { red: ['#5a0a14', '#9a1622', '#d0283a', '#f05a5a', '#ffa094'], blue: ['#0e2050', '#1a3a8a', '#2a5ac8', '#5a8ee8', '#a8d0ff'], white: ['#6a7a98', '#9aaac4', '#c8d4e6', '#eaf0f8', '#ffffff'], yellow: ['#6a4a08', '#a87a10', '#e0b020', '#ffd848', '#fff2a8'], skin: ['#7a4630', '#b8704e', '#e4a078', '#f8c8a0', '#ffe4cc'], black: ['#0c0c14', '#1c1c2a', '#2e2e40', '#464658', '#64647a'], dark: ['#0a0a14', '#181a2c', '#2a2e48', '#444a6a', '#6a7090'], gold: ['#6a4400', '#a87400', '#e8b018', '#ffdc50', '#fff8c8'], silver: ['#454c5c', '#727c90', '#a8b2c4', '#d6dee8', '#ffffff'], bronze: ['#4a2410', '#844420', '#bc6830', '#e09456', '#f8c490'], green: ['#0a3a14', '#167a26', '#28a83a', '#58d060', '#b0f0a0'], brown: ['#3a200e', '#5e3618', '#875226', '#b07a44', '#d8aa70'], hair: ['#1e100a', '#3e2414', '#62381e', '#86542c', '#a8763e'], orange: ['#5a2200', '#a84400', '#e86a18', '#ff9e44', '#ffd49a'], pink: ['#5a0a30', '#9a2060', '#d8508a', '#f488b4', '#ffc8e0'], teal: ['#0a3a44', '#16646e', '#2a96a0', '#58c4c8', '#a8ecec'], cream: ['#5a4a3a', '#9a8a70', '#d0c4a8', '#ece4d0', '#fffaf0'] };
  const PRIZE = ['gold', 'silver', 'bronze'];
  // suit colours by nation
  const SUIT = { FIN: ['blue', 'white'], NOR: ['red', 'blue'], AUT: ['red', 'white'], GER: ['black', 'red'], JPN: ['white', 'red'], SLO: ['green', 'blue'], POL: ['white', 'red'], SUI: ['red', 'white'], SWE: ['blue', 'yellow'], CZE: ['blue', 'red'], EST: ['blue', 'black'], ITA: ['blue', 'green'], USA: ['blue', 'red'], CAN: ['red', 'white'], RUS: ['white', 'blue'], FRA: ['blue', 'red'], KOR: ['white', 'blue'], KAZ: ['teal', 'yellow'] };

  // ---------- weather and light ----------
  const SAA = {
    paiva: { sky: ['#5a9ae8', '#7ab2f0', '#9ac8f6', '#bcdcfa', '#dcecfc'], snow: ['#9ab8dc', '#bcd4ee', '#dceaf8', '#f2f8fd', '#ffffff'], fog: '#d8e8f8', tree: ['#0e3a24', '#1c5a34', '#2e7a44'], sn: ['#a8c4e4', '#d4e6f6', '#ffffff'],
      m: { snowL: '#ffffff', snowM: '#e6f0fa', snowD: '#bcd0ea', snowDD: '#98b2d8', rockL: '#8a9cc0', rockD: '#5c7098' }, mf: { snowL: '#f4f8fe', snowM: '#dce8f6', snowD: '#c0d2ec', snowDD: '#a8bee2', rockL: '#9aaccc', rockD: '#7a8eb8' }, clouds: 1, cloudC: ['#ffffff', '#eef4fc', '#c8daf0', '#8ab0e0'] },
    lumisade: { sky: ['#8a9cb4', '#a0b0c4', '#b4c2d2', '#c8d2de', '#dce2ea'], snow: ['#8ab0c8', '#a8c8dc', '#c8e0ec', '#e6f2f6', '#ffffff'], fog: '#c4ced8', tree: ['#0a2a18', '#18442a', '#2a5e3a'], sn: ['#a8c0d4', '#d4e2ec', '#ffffff'],
      m: { snowL: '#f4f8fc', snowM: '#dce6f0', snowD: '#bccada', snowDD: '#a0b0c4', rockL: '#8a98ac', rockD: '#687890' }, mf: { snowL: '#e4eaf2', snowM: '#d4dce6', snowD: '#c4ceda', snowDD: '#b4c0ce', rockL: '#a4b0c0', rockD: '#94a2b4' }, snowfall: 1, mfog: .55 },
    ilta: { sky: ['#2a1e5a', '#4a2c70', '#7a3a76', '#b44e6e', '#e8805e', '#ffb070'], snow: ['#5a4a8a', '#7c64a4', '#a88abe', '#dcb4cc', '#ffe0d4'], fog: '#b47a8a', tree: ['#160c24', '#2a1a34', '#3e2c44'], sn: ['#8a74a8', '#d4a8c0', '#ffe0d0'],
      m: { snowL: '#fff0e0', snowM: '#ffc0b0', snowD: '#d08898', snowDD: '#9a6088', rockL: '#7a4a7a', rockD: '#4a2a5a' }, mf: { snowL: '#ffd8c8', snowM: '#f0a8a8', snowD: '#c08098', snowDD: '#9a6a8c', rockL: '#7a5a80', rockD: '#5a4070' }, clouds: 1, cloudC: ['#ffd0b0', '#f0a0a0', '#b06a8a', '#7a4a7a'] },
    yo: { sky: ['#04061a', '#0a1236', '#141e50', '#22285e', '#2e3068'], snow: ['#28305e', '#3a4680', '#56629e', '#8490c4', '#c4ceec'], fog: '#28305a', tree: ['#040a10', '#0a161c', '#142628'], sn: ['#4a5a8a', '#8a9ac8', '#c8d4f0'],
      m: { snowL: '#9aa8d8', snowM: '#6a7ab0', snowD: '#4a5a90', snowDD: '#343e70', rockL: '#2a3058', rockD: '#1a1e40' }, mf: { snowL: '#6a76a8', snowM: '#4e5a8c', snowD: '#3c4676', snowDD: '#303866', rockL: '#262c54', rockD: '#1e2448' }, stars: 1, mfog: .2 }
  };
  let ST; // the current weather

  // ---------- landscape ----------
  function ridge(w, seed, o = {}) { const r = rng(seed), N = 512, m = new Float32Array(N + 1); m[0] = r(); m[N] = r(); for (let s = N, a = 1; s > 1; s /= 2, a *= o.rough || .56) for (let i = s / 2; i < N; i += s) m[i] = (m[i - s / 2] + m[i + s / 2]) / 2 + (r() - .5) * a; const pk = []; for (let i = 0; i < (o.peaks || 4); i++) pk.push([r() * w, .55 + r() * .45, w * (.08 + r() * .12)]); if (o.cone) pk.push([w * o.cone, 1.25, w * .2]); const h = new Float32Array(w); for (let x = 0; x < w; x++) { let b = o.base || .12; for (const [p, a, s] of pk) b = Math.max(b, a * Math.exp(-Math.pow(Math.abs(x - p) / s, o.sharp || 1.35))); h[x] = Math.max(.02, b * .78 + (m[Math.floor(x / w * N)] - .5) * (o.jag ?? .45) * b + .1 * b); } return h; }
  // mountains whose snow and rock follow the fall line of each face
  function mountains(g, w, y0, amp, seed, o = {}) { const h = ridge(w, seed, o), C = o.cols || ST.m, fog = o.fog ?? .3; for (let x = 0; x < w; x++) { const top = Math.round(y0 - h[x] * amp), s = (h[Math.min(w - 1, x + 3)] - h[Math.max(0, x - 3)]) * amp; const dir = s >= 0 ? 1 : -1, litFace = s > .15 ? 1 : s < -.15 ? 0 : .5; for (let y = top; y <= y0; y++) { const d = y - top, u = x + dir * d * .75, rn = 1 - Math.abs(2 * vn(u * .11, d * .025, seed) - 1), rn2 = 1 - Math.abs(2 * vn(u * .23, d * .05, seed + 5) - 1); const depth = d / Math.max(8, amp * .9), steep = Math.min(1, Math.abs(s) / 5); const rock = !o.noRock && ((rn > .86 - depth * .25 - steep * .1 && d > 2) || (rn2 > .93 && d > 4)); const side = litFace === .5 ? (bay(x, y) < .5 ? 1 : 0) : litFace; let col; if (rock) col = side ? C.rockL : C.rockD; else { const v = side ? (rn > .7 ? .55 : 1) : (rn > .7 ? 0 : .3); col = v > .8 ? C.snowL : v > .45 ? C.snowM : v > .2 ? C.snowD : C.snowDD; } if (d === 0) col = side ? C.snowL : C.snowM; const fz = Math.min(1, depth * fog * 1.4 + fog * .35); if (fz > bay(x, y) + .15) col = mix(col, ST.fog, .55); P(g, x, y, col); } } }
  function landscape(g, w, kind, y0, seed, far = .45) {
    const o = kind === 'tunturi' ? { peaks: 6, sharp: 2.4, jag: .15, rough: .45, noRock: true } : kind === 'tulivuori' ? { peaks: 2, cone: .62, sharp: 1.15, jag: .2 } : { peaks: 5, jag: .5 };
    mountains(g, w, y0 - 8, kind === 'tunturi' ? 34 : 60, seed, Object.assign({}, o, { fog: ST.mfog ?? far, cols: ST.mf }));
    mountains(g, w, y0, kind === 'tunturi' ? 24 : 36, seed + 7, Object.assign({}, o, { fog: (ST.mfog ?? .15) * .5, peaks: 3, sharp: kind === 'tunturi' ? 2.6 : 1.1, base: .08, cone: 0 }));
  }
  function cloud(g, x, y, w, seed) { const r = rng(seed), bl = [], C = ST.cloudC; for (let i = 0; i < 5 + w / 10; i++) { const t = i / (4 + w / 10); bl.push([x + t * w, y - Math.sin(t * Math.PI) * w * .18 - r() * 4, w * .14 + r() * w * .1]); } const [c, q] = mk(g.canvas.width, H); for (let yy = Math.floor(y - w * .6); yy <= y; yy++) for (let xx = Math.floor(x - w * .3); xx < x + w * 1.3; xx++) { let inside = false, ny = 0; for (const [bx, by, br] of bl) { const dd = ((xx - bx) ** 2 + (yy - by) ** 2) / (br * br); if (dd < 1) { inside = true; ny = Math.max(ny, (by - yy) / br); } } if (!inside) continue; const v = ny * .6 + .5 - (yy - (y - w * .25)) / (w * .4) * .3; q.fillStyle = v > .6 ? C[0] : v > .3 ? C[1] : C[2]; q.fillRect(xx, yy, 1, 1); } outline(c, .25, C[3]); g.drawImage(c, 0, 0); }
  function spruce(g, cx, by, h, seed, fog = 0) { const T = Math.max(3, Math.round(h / 7)), G = ST.tree.map(c => mix(c, ST.fog, fog)), SN = ST.sn.map(c => mix(c, ST.fog, fog * .6)); const [c, q] = mk(Math.ceil(h * .9) + 4, h + 6), ox = c.width / 2; R(q, ox - Math.max(1, h * .04), h - h * .12, Math.max(2, h * .08), h * .12 + 3, mix('#5a3418', ST.fog, fog)); for (let k = 0; k < T; k++) { const y0 = Math.round(k / T * h * .85), y1 = Math.round((k + 1.35) / T * h * .85), w1 = (k + 1) / T * h * .4 + 1; for (let y = y0; y < y1; y++) { const f = (y - y0) / (y1 - y0), w = f * w1 + (k ? w1 * .25 : 0); for (let x = -w; x <= w; x++) { const e = Math.abs(x) / w; let col = x < -w * .25 ? G[2] : x > w * .35 ? G[0] : G[1]; const scal = Math.round(2 + 1.5 * Math.sin(x * 1.1 + k)); if (y - y0 < scal + (1 - e) * 2 && f < .55) col = x > w * .4 ? SN[0] : x < -w * .2 ? SN[2] : SN[1]; if (f > .8 && hs(Math.round(x), y, seed) > .6) continue; q.fillStyle = col; q.fillRect(Math.round(ox + x), y, 1, 1); } } } outline(c, .6); g.drawImage(c, Math.round(cx - ox), Math.round(by - h - 2)); }
  function forestBand(g, w, y, n, seed, hmin, hmax, fog) { const r = rng(seed), L2 = []; for (let i = 0; i < n; i++) L2.push([r() * w, y + r() * 5, hmin + r() * (hmax - hmin)]); L2.sort((a, b) => a[1] - b[1]).forEach(([x, yy, h], i) => spruce(g, x, yy, h | 0, seed * 100 + i, fog)); }
  function snowGround(g, w, y0, seed) { for (let y = y0; y < H; y++) for (let x = 0; x < w; x++) { const n = vn(x * .03, y * .08, seed) * .7 + vn(x * .09, y * .2, seed + 2) * .3; P(g, x, y, pick(ST.snow, .62 + (n - .5) * .7 + (y - y0) / 60 * .2, x, y)); } }
  function stars(g, w, n, y1, seed) { const r = rng(seed); for (let i = 0; i < n; i++) { const x = r() * w, y = r() * y1, b = r(); P(g, x, y, b > .85 ? '#ffffff' : '#7a84c0'); } }
  function sky(g, w, y1) { grad(g, 0, 0, w, y1, ST.sky); if (ST.stars) stars(g, w, 90, y1 * .7, 3); if (ST.clouds) { cloud(g, 24, 30, 44, 1); cloud(g, 200, 22, 52, 2); cloud(g, 130, 44, 30, 3); if (w > W) cloud(g, 420, 34, 48, 4); } }

  // ---------- people: realistic proportions, shaded capsules ----------
  const PR = { hr: 4.6, tl: 15, ll: 24, tr: 5.4, lr: 2.6, al: 16, ar: 1.9 };
  // o: suit, acc, helm, pose (down, wave, trophy, flowers, clap, camera, cheer, hold), medal, civil (coat, hat), host (suit), chain, cushion, step, sc
  function figure(o) {
    const S = PR, sc = o.sc || 1, w = Math.ceil(56 * sc), h = Math.ceil(80 * sc), [c, g] = mk(w, h), ox = w / 2, oy = h - 3 - (o.step ? 1 : 0);
    const J = (x, y) => [ox + x * sc, oy + y * sc], C = (a, b, ra, rb, rp, bias) => { const p = J(...a), q = J(...b); caps(g, p[0], p[1], q[0], q[1], ra * sc, rb * sc, rp, bias); }, Sp = (a, r, rp, clip, bias) => { const p = J(...a); sphere(g, p[0], p[1], r * sc, rp, clip, bias); };
    const host = !!o.host, civil = !!o.civil || host, coat = host ? RP[o.host] : civil ? RP[o.coat || 'red'] : RP[o.suit || 'blue'], acc = RP[o.acc || 'white'], hip = -S.ll, sh = hip - S.tl, hc = sh - S.hr * .82, lw = S.tr * .45, pants = civil ? RP[host && o.host === 'cream' ? 'dark' : 'black'] : coat;
    const st = o.step || 0, lift = k => (st === k ? -1.6 : 0);
    C([-lw, hip], [-lw, hip / 2 + lift(1)], S.lr, S.lr * .92, pants); C([-lw, hip / 2 + lift(1)], [-lw, -2.5 + lift(1)], S.lr * .92, S.lr * .8, pants);
    C([lw, hip], [lw, hip / 2 + lift(2)], S.lr, S.lr * .92, pants, -.08); C([lw, hip / 2 + lift(2)], [lw, -2.5 + lift(2)], S.lr * .92, S.lr * .8, pants, -.08);
    C([-lw - S.lr * .6, -1.6 + lift(1)], [-lw + S.lr * .7, -1.6 + lift(1)], S.lr * .85, S.lr * .85, RP.black); C([lw - S.lr * .7, -1.6 + lift(2)], [lw + S.lr * .6, -1.6 + lift(2)], S.lr * .85, S.lr * .85, RP.black, -.05);
    C([0, hip + 1], [0, sh + S.tr * .4], S.tr * .95, S.tr, coat);
    if (host && o.host !== 'cream') { for (let j = 0; j < 6; j++) { const p = J(-2.2 + j * .37, sh + 1 + j * 1.1), q = J(2.2 - j * .37, sh + 1 + j * 1.1); R(g, p[0], p[1], Math.max(1, q[0] - p[0]), sc, '#f4f4f4'); } C([0, sh + 2], [0, sh + 7], .7, 1.1, RP.red); }
    if (o.chain) for (let a = 0; a <= 8; a++) { const t = a / 8; Sp([-4 + 8 * t, sh + 1.5 + Math.sin(t * Math.PI) * 5], .8, RP.gold); }
    if (o.host === 'cream') C([-5, sh + 5], [5, sh + 5], .6, .6, RP.red);
    if (!civil) { C([-S.tr * .9, sh + S.tr * .6], [S.tr * .3, hip - 1], S.tr * .22, S.tr * .22, acc); const p = J(-2.6, sh + 4); R(g, p[0], p[1], 5.2 * sc, 4 * sc, '#f4f6fa'); R(g, p[0], p[1] + 4 * sc - 1, 5.2 * sc, 1, '#aab4c8'); }
    else if (!host) C([0, sh + S.tr * .3], [0, sh + S.tr * 1.6], S.tr * .35, S.tr * .3, RP[o.scarf || 'yellow']);
    const A = S.al, sx = S.tr * .95, sy = sh + S.tr * .45;
    const P2 = { down: [[-sx - 1, sy + A * .5], [-sx - 1.5, sy + A], [sx + 1, sy + A * .5], [sx + 1.5, sy + A]], wave: [[-sx - A * .35, sy - A * .4], [-sx - A * .45, sy - A * .95], [sx + 1, sy + A * .5], [sx + 1.5, sy + A]], trophy: [[-sx - A * .3, sy - A * .45], [-sx - A * .2, sy - A * .95], [sx + A * .35, sy - A * .4], [sx + A * .45, sy - A * .95]], flowers: [[-sx - 1, sy + A * .5], [-sx - 1.5, sy + A], [sx + 1, sy + A * .45], [sx - 1, sy + A * .62]], clap: [[-sx + 1, sy + A * .45], [-1, sy + A * .35], [sx - 1, sy + A * .45], [1, sy + A * .35]], camera: [[-sx + 1, sy + A * .3], [-2, sy - A * .05], [sx - 1, sy + A * .3], [2, sy - A * .05]], cheer: [[-sx - A * .35, sy - A * .4], [-sx - A * .5, sy - A * .95], [sx + A * .35, sy - A * .4], [sx + A * .5, sy - A * .95]], hold: [[-sx + 1, sy + A * .5], [-2.5, sy + A * .55], [sx - 1, sy + A * .5], [2.5, sy + A * .55]], give: [[-sx - 1, sy + A * .5], [-sx - 1.5, sy + A], [sx + A * .4, sy + A * .1], [sx + A * .85, sy - A * .1]] }[o.pose || 'down'];
    const arm = (s, e, m, bias) => { C([s * sx, sy], e, S.ar, S.ar * .9, coat, bias); C(e, m, S.ar * .9, S.ar * .85, coat, bias); Sp(m, S.ar * 1.1, civil ? RP.skin : RP.black); };
    arm(-1, P2[0], P2[1], 0);
    C([0, sh], [0, sh - S.hr * .3], S.hr * .4, S.hr * .4, RP.skin); Sp([0, hc], S.hr, RP.skin);
    const hp = J(0, hc), hr = S.hr * sc;
    if (host) Sp([0, hc - S.hr * .2], S.hr * 1.06, RP[o.hair || 'hair'], (x, y) => y < hp[1] - hr * .35 || (Math.abs(x - hp[0]) > hr * .8 && y < hp[1] + hr * .2));
    else if (civil) { Sp([0, hc - S.hr * .2], S.hr * 1.08, RP[o.hat || 'red'], (x, y) => y < hp[1] - hr * .25); Sp([0, hc - S.hr * 1.12], S.hr * .26, RP.white); }
    else { Sp([0, hc - S.hr * .12], S.hr * 1.1, RP[o.helm || 'white'], (x, y) => y < hp[1] - hr * .02 || (Math.abs(x - hp[0]) > hr * .78 && y < hp[1] + hr * .5)); const gy = hp[1] - hr * .62, gh = Math.max(2, hr * .42); R(g, hp[0] - hr * 1.02, gy, hr * 2.04, gh, '#1c1c2a'); for (let i = 0; i < hr * 1.5; i++) for (let j = 1; j < gh - 1; j++) P(g, hp[0] - hr * .75 + i, gy + j, pick(RP.teal, .95 - j / gh * .5 - i / (hr * 1.5) * .3, i, j)); }
    const ex = hr * .4, ey = hp[1] + hr * .12; for (const s of [-1, 1]) R(g, hp[0] + s * ex - .5, ey, 1, Math.max(1, hr * .22), '#1a1020'); R(g, hp[0] - hr * .2, hp[1] + hr * .55, hr * .4, 1, '#9a3a30');
    if (o.medal) { const nk = J(0, sh + 1); pline(g, nk[0] - hr * .5, nk[1], nk[0], nk[1] + S.tr * .9 * sc, '#c8102e', 1); pline(g, nk[0] + hr * .5, nk[1], nk[0], nk[1] + S.tr * .9 * sc, '#1d4fa0', 1); Sp([0, sh + S.tr * 1.05], Math.max(1.6, S.tr * .32), RP[o.medal]); }
    arm(1, P2[2], P2[3], -.06);
    if (o.pose === 'trophy') { const t = J(P2[1][0], P2[1][1] - 2); trophyAt(g, t[0], t[1] - 6, sc * (o.big ? 1.1 : .8)); }
    if (o.pose === 'flowers') { const b = J(P2[3][0], P2[3][1] - 2); bouquetAt(g, b[0], b[1], sc); }
    if (o.pose === 'camera') { const p = J(0, sy - S.ar * .6); R(g, p[0] - 4 * sc, p[1] - 3 * sc, 8 * sc, 5 * sc, '#22222e'); R(g, p[0] - 4 * sc, p[1] - 3 * sc, 8 * sc, 1, '#4a4a5a'); sphere(g, p[0] + .5, p[1] - .5, 1.8 * sc, RP.teal); }
    if (o.cushion) { const p = J(-6, sy + A * .45); for (let j = 0; j < 4; j++) for (let i = 0; i < 12; i++) P(g, p[0] + i, p[1] + j, pick(RP.red, j ? .55 - i / 30 : .9, i, j)); }
    return outline(c);
  }
  function trophyAt(g, x, y, s = 1) { for (let j = 0; j < 11 * s; j++) { const ww = j < 6 * s ? 5 * s - j * .3 : j < 8 * s ? 1.2 * s : 3.2 * s; for (let i = -ww; i <= ww; i++) P(g, x + i, y + j, pick(RP.gold, .9 - (i + ww) / (2 * ww) * .55, i, j)); } for (const sd of [-1, 1]) for (let a = 0; a < 6; a++) P(g, x + sd * (5 * s + Math.sin(a / 5 * Math.PI) * 2.5 * s), y + 1 + a * s * .8, '#c88e10'); }
  function bouquetAt(g, x, y, s = 1) { for (let j = 0; j < 6 * s; j++) R(g, x - 1 - j * .3, y + j, 2 + j * .6, 1, j > 3 ? '#d4d8e0' : '#f4f4f4'); [RP.red, RP.yellow, RP.pink, RP.red, RP.white].forEach((rp, i) => sphere(g, x + (i % 3 - 1) * 2 * s + .5, y - 1.5 * s - (i / 3 | 0) * 1.8 * s, 1.3 * s, rp)); sphere(g, x - 3 * s, y - .3 * s, 1 * s, RP.green); sphere(g, x + 3 * s, y, 1 * s, RP.green); }
  function medalAt(g, x, y, m) { sphere(g, x, y, 2.4, RP[m]); P(g, x - 1, y - 4, '#c8102e'); P(g, x + 1, y - 4, '#1d4fa0'); }
  function prizeAt(g, kind, rank, x, y) { if (kind === 'flower') bouquetAt(g, x, y, 1); else if (kind === 'trophy') trophyAt(g, x, y - 6, rank ? .65 : .85); else medalAt(g, x, y, PRIZE[rank]); }
  const put = (g, f, x, y) => g.drawImage(f, Math.round(x - f.width / 2), Math.round(y - f.height + 3));
  function flyer(o) {
    const S = PR, sc = o.sc || 1, w = Math.ceil(110 * sc), h = Math.ceil(70 * sc), [c, g] = mk(w, h), ox = 26 * sc, oy = h * .62, a = o.ang || -.16, ca = Math.cos(a), sa = Math.sin(a);
    const J = (x, y) => [ox + (x * ca - y * sa) * sc, oy + (x * sa + y * ca) * sc], C = (p, q, ra, rb, rp, bias) => { const A = J(...p), B = J(...q); caps(g, A[0], A[1], B[0], B[1], ra * sc, rb * sc, rp, bias); }, suit = RP[o.suit], acc = RP[o.acc], LL = S.ll * 1.05, TL = S.tl * 1.1, tip = LL + TL + S.hr * 2;
    C([-14, 7], [tip + 14, -6], 1, 1, RP.silver, -.25);
    const kn = [LL * .5, -LL * .12], hip = [LL, -LL * .2], sho = [LL + TL, -LL * .2 - TL * .32], hd = [sho[0] + S.hr * 1.2, sho[1] - S.hr * .6];
    C([0, 0], kn, S.lr * .85, S.lr, suit, -.1); C(kn, hip, S.lr, S.lr * 1.05, suit, -.1); C([1.5, -1], [kn[0] + 1.5, kn[1] - 1.2], S.lr * .85, S.lr, suit); C([kn[0] + 1.5, kn[1] - 1.2], hip, S.lr, S.lr * 1.05, suit); C([1, 1.2], [-2.5, 1.2], S.lr * .8, S.lr * .8, RP.black);
    C(hip, sho, S.tr * .9, S.tr * .95, suit); C([hip[0] + 2, hip[1] + 1], [sho[0] - 1, sho[1] + S.tr * .5], S.tr * .25, S.tr * .25, acc);
    const el = [sho[0] - S.al * .45, sho[1] + S.al * .32], hn = [sho[0] - S.al * .95, sho[1] + S.al * .5]; C(sho, el, S.ar, S.ar * .9, suit, .05); C(el, hn, S.ar * .9, S.ar * .85, suit, .05); const H2 = J(...hn); sphere(g, H2[0], H2[1], S.ar * 1.1 * sc, RP.black);
    const hp = J(...hd), hr = S.hr * sc; sphere(g, hp[0], hp[1], hr, RP.skin); sphere(g, hp[0] - hr * .1, hp[1] - hr * .15, hr * 1.1, RP[o.helm], (x, y) => (x - hp[0]) * .35 + (y - hp[1]) < -hr * .05 || x < hp[0] - hr * .2); for (let i = 0; i < hr * 1.1; i++) for (let j = 0; j < Math.max(2, hr * .45); j++) P(g, hp[0] + hr * .05 + i * .8, hp[1] - hr * .45 + j + i * .25, pick(RP.teal, .95 - j * .15, i, j));
    C([-12, 10], [tip + 16, -1], 1.1, 1, RP.silver); C([tip + 16, -1], [tip + 19, -3.5], 1, 1, RP.silver);
    return outline(c);
  }

  // ---------- the animation loop shared by all scenes ----------
  function run(cv, draw) {
    cv.width = W; cv.height = H; const g = cv.getContext('2d'); g.imageSmoothingEnabled = false; const t0 = performance.now(); let alive = true;
    const step = now => { if (!alive) return; if (!cv.isConnected || !cv.offsetParent) { alive = false; return; } try { draw(g, Math.max(0, (now - t0) / 1000)); } catch (e) { alive = false; console.error(e); return; } requestAnimationFrame(step); };
    requestAnimationFrame(step); return { stop() { alive = false; } };
  }
  const sm = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); }, lerp = (a, b, t) => a + (b - a) * t;
  function snowfall(g, t, n, seed, wind = 8) { const r = rng(seed); for (let i = 0; i < n; i++) { const sp = 10 + r() * 18, x = ((r() * W + t * wind * (sp / 20) + Math.sin(t * 1.3 + i) * 2) % W + W) % W, y = (r() * H + t * sp) % H, b = r(); if (b > .75) { R(g, x, y, 2, 2, '#ffffff'); } else P(g, x, y, b > .35 ? '#ffffff' : '#dce8f2'); } }
  function fireworks(g, t, seed, n = 3) { for (let k = 0; k < n; k++) { const per = 2.2 + k * .5, u = ((t + k * .9) % per) / per, cyc = Math.floor((t + k * .9) / per), r = rng(seed + k * 31 + cyc * 7), cx = 30 + r() * (W - 60), cy = 14 + r() * 50, col = [['#ffffff', '#ffe08a', '#e63946'], ['#ffffff', '#9acaff', '#2a5ac8'], ['#ffffff', '#a0f0a0', '#28a83a'], ['#ffffff', '#ffc0e0', '#d8508a']][(r() * 4) | 0]; if (u < .25) { P(g, cx, cy + (1 - u / .25) * 60, '#ffe8b0'); continue; } const q = (u - .25) / .75, rad = 4 + q * 20; for (let a = 0; a < 22; a++) { const ang = a / 22 * Math.PI * 2; for (let s = 0; s < 3; s++) { const rr = rad - s * 3; if (rr < 1) continue; P(g, cx + Math.cos(ang) * rr, cy + Math.sin(ang) * rr + q * q * 8, col[Math.min(2, s + (q > .6 ? 1 : 0))]); } } } }
  function flame(g, x, y, t) { for (let j = 0; j < 22; j++) { const w = Math.round((22 - j) / 22 * 8 + Math.sin(j * 1.3 + t * 9) * 1.5 + hs(j, Math.floor(t * 12)) * 1.5); for (let i = -w; i <= w; i++) { const f = Math.abs(i) / (w + 1); P(g, x + i + Math.round(Math.sin(j * .5 + t * 6) * 1.5), y - j, f < .35 && j < 14 ? '#fff6c0' : f < .65 ? '#ffc53d' : j > 15 ? '#c8401a' : '#e8641a'); } } }
  function flagStrip(g, api, maa, x, y, t, w = 18, h = 12) { let f; try { f = api.lippu(maa, w, h); } catch (e) { f = null; } if (!f) { R(g, x, y, w, h, '#e8edf5'); return; } for (let q = 0; q < w; q++) g.drawImage(f, q, 0, 1, h, x + q, y + Math.round(Math.sin(q * .4 - t * 4) * Math.min(1, q / 5)), 1, h); }

  // ---------- 1. the ceremony ----------
  const TIER = { local: { pod: [10, 7, 5], bw: 26, rows: 1, host: 'mayor' }, kc: { pod: [18, 13, 9], bw: 28, rows: 2, host: 'mayor' }, big: { pod: [30, 22, 15], bw: 30, rows: 3, host: 'suit', flags: 1, photo: 1 }, ol: { pod: [28, 20, 14], bw: 30, rows: 3, host: 'suit', helpers: 1, flags: 1, photo: 1 } };
  function seremonia(cv, d, api) {
    const T = TIER[d.laji] || TIER.big; ST = SAA[d.saa] || SAA.paiva; const ol = d.laji === 'ol', top = d.top.slice(0, 3), kind = d.palkinto || 'medal';
    const gy = 150, cx = 168, bw = T.bw, X = [cx, cx - bw, cx + bw], H3 = T.pod, baseY = r => gy - H3[r];
    // background
    const [bg, b] = mk(W, H); sky(b, W, 134); landscape(b, W, d.maisema, 126, 11 + (d.siemen || 0));
    if (ol) { // the ski stadium at night: tower, inrun, floodlights
      for (const x of [26, 30, 40, 44]) R(b, x, 30, 2, 100, '#1c2240'); for (let y = 34; y < 126; y += 10) { pline(b, 26, y, 44, y + 10, '#283058'); pline(b, 44, y, 26, y + 10, '#283058'); } R(b, 20, 22, 30, 9, '#2a3460'); for (let i = 0; i < 5; i++) R(b, 23 + i * 5, 25, 3, 3, '#ffe9a0');
      for (let x = 46; x < 130; x++) { const t = (x - 46) / 84, y = Math.round(32 + t * 78); R(b, x, y, 1, 3, '#3a4472'); if (x % 7 === 0) P(b, x, y - 1, '#ffe9a0'); }
      for (const mx of [96, 250]) { R(b, mx, 20, 2, 110, '#2a3050'); R(b, mx - 7, 16, 16, 6, '#3a4470'); for (let i = 0; i < 4; i++) R(b, mx - 5 + i * 4, 18, 2, 2, '#fffbe0'); }
    }
    forestBand(b, W, 130, 30, 5, 10, 20, .3); snowGround(b, W, 132, 6);
    if (ol) light(b, (x, y) => { if (y < 22) return 0; const a = 1 - Math.abs(x - (96 + (y - 22) * .45)) / (3 + (y - 22) * .3), c = 1 - Math.abs(x - (250 - (y - 22) * .55)) / (3 + (y - 22) * .3); return Math.max(a, c, 0) * .6; }, '#a8c8ff');
    // the crowd in two frames (calm, cheering), the fence and the boards in front of them
    const crowd = [0, 1].map(f => { const [c, q] = mk(W, H), r = rng(9), coats = ['red', 'blue', 'green', 'yellow', 'orange', 'teal', 'pink'], hats = ['red', 'yellow', 'blue', 'white', 'green', 'orange']; const n = [0, 14, 22, 30][T.rows]; for (let row = 0; row < T.rows; row++) for (let i = 0; i < n; i++) { const x = (i + .5 + (row & 1) * .5) / n * W + (r() - .5) * 6, y = 136 - row * 5, ps = f ? ['cheer', 'clap', 'cheer', 'wave'] : ['down', 'clap', 'down', 'down'], pose = ps[(r() * ps.length) | 0]; const fig = figure({ civil: true, coat: coats[(r() * coats.length) | 0], hat: hats[(r() * hats.length) | 0], scarf: hats[(r() * hats.length) | 0], pose, sc: .4 - row * .03 }); put(q, fig, x, y); } return c; });
    const [fr, F] = mk(W, H); R(F, 0, 134, W, 10, d.laji === 'local' ? '#1d4fa0' : d.laji === 'kc' ? '#b8202c' : '#0e2050'); R(F, 0, 134, W, 1, '#ffffff'); R(F, 0, 143, W, 1, '#081028'); Tx(F, d.mainos || 'MÄKIMATKA', W / 2, 135, 8, '#ffffff', null, 'c');
    if (T.flags) for (const k of [0, 1, 2]) { const px = [cx - 6, cx - bw - 6, cx + bw - 6][k]; R(F, px, 48 + k * 6, 1, 86 - k * 6, '#d8dce4'); }
    // the podium: wood for the Finnish cup, white with a snow cap above that
    const podR = d.laji === 'local' ? ['#5a3a1a', '#8a5a2e', '#b07a44', '#d8aa70', '#f0d0a0'] : ['#5a6a8a', '#8a9ab8', '#c8d4e6', '#eaf0f8', '#ffffff'];
    [1, 0, 2].forEach(r => { const x = X[r] - bw / 2, h = H3[r]; for (let j = 0; j < h; j++) for (let i = 0; i < bw; i++) { let v = .55; if (i < 2) v = .78; if (i >= bw - 3) v = .32; if (d.laji === 'local' && j % 4 === 3) v -= .2; P(F, x + i, gy - h + j, pick(podR, v, x + i, j)); } for (let i = -1; i <= bw; i++) { const dd = 2 + (hs(i, r, 3) > .7 ? 2 : 0); for (let j = 0; j < Math.min(dd, h); j++) P(F, x + i, gy - h - 1 + j, j === 0 ? '#ffffff' : '#e6f0fa'); } if (h >= 9) Tx(F, String(r + 1), x + bw / 2, gy - h + Math.max(2, h / 2 - 6), h > 18 ? 12 : 8, d.laji === 'local' ? '#fff0d0' : '#2a5ac8', d.laji === 'local' ? '#5a3a1a' : '#ffffff', 'c'); });
    if (ol) { R(F, 288, 94, 4, 60, '#a8b2c4'); R(F, 290, 94, 2, 60, '#727c90'); for (let i = -9; i <= 9; i++) for (let j = 0; j < 6; j++) if (Math.abs(i) < 9 - j * .6) P(F, 290 + i, 88 + j, pick(RP.gold, .95 - j * .12 - (i > 0 ? .15 : 0), i, j)); }
    // framing trees and photographers on top of everything
    const [ov, O] = mk(W, H); spruce(O, 6, 182, 62, 61); if (!ol) spruce(O, 312, 180, 58, 62);
    if (T.photo) [[30, 186, 'camera'], [58, 190, 'clap'], [262, 190, 'camera']].forEach(([x, y, p], i) => put(O, figure({ civil: true, coat: ['teal', 'red', 'green'][i], hat: ['yellow', 'blue', 'white'][i], pose: p, sc: .9 }), x, y));
    // the athletes, before and after the prize
    const suitOf = e => SUIT[e.maa] || ['teal', 'white'];
    const ath = top.map((e, r) => { const [s, a] = suitOf(e), base = { suit: s, acc: a, helm: e.mina ? 'yellow' : a === 'white' ? 'white' : a }; const after = kind === 'trophy' ? { pose: r ? 'wave' : 'trophy', big: !r } : kind === 'flower' ? { pose: r ? 'flowers' : 'wave' } : { pose: r ? 'wave' : 'cheer', medal: PRIZE[r] }; return [figure(base), figure(Object.assign({}, base, after, kind === 'flower' && !r ? { pose: 'flowers' } : {})), figure(Object.assign({}, base, after, { pose: kind === 'trophy' && !r ? 'trophy' : kind === 'flower' ? 'flowers' : 'down', medal: after.medal }))]; });
    // the host and the helpers, each in three walking frames
    const hostK = T.host === 'mayor' ? { host: 'dark', chain: 1 } : { host: 'dark', hair: 'hair' };
    const hostF = [0, 1, 2].map(st => figure(Object.assign({}, hostK, { step: st, pose: 'hold' }))), hostGive = figure(Object.assign({}, hostK, { pose: 'give' }));
    const helpF = T.helpers ? [0, 1, 2].map(st => figure({ host: 'cream', hair: 'hair', pose: 'hold', cushion: 1, step: st })) : null;
    // timeline: the host walks in from the right and stops at bronze, silver and gold
    const stops = [2, 1, 0].filter(r => top[r]).map(r => r); let x = W + 20, t = .5; const plan = [];
    for (const r of stops) { const nx = X[r] + 16; t += Math.abs(nx - x) / 42; plan.push({ r, x: nx, a: t, give: t + .45 }); t += 1.5; x = nx; }
    const tGold = plan.length ? plan[plan.length - 1].give + .5 : 1, tFlags = tGold + .7, tOut = tGold + 1.6;
    const hostAt = tt => { let px = W + 20, pb = .5; for (const s of plan) { if (tt < s.a) return { x: lerp(px, s.x, (tt - pb) / (s.a - pb)), walk: 1, k: s.r }; if (tt < s.a + 1.5) return { x: s.x, walk: 0, k: s.r, u: tt - s.a }; px = s.x; pb = s.a + 1.5; } return { x: lerp(px, 72, sm((tt - pb) / 2.2)), walk: tt - pb < 2.2 ? 1 : 0, k: -1 }; };
    const given = r => { const s = plan.find(p => p.r === r); return s && tNow > s.give + .45; }; let tNow = 0;
    const conf = Array.from({ length: 70 }, (_, i) => { const r = rng(i + 5); return { x: r() * W, y: r() * H, v: 18 + r() * 26, p: r() * 6, c: ['#ffc53d', '#e63946', '#58d060', '#9acaff', '#ffffff', '#f488b4'][(r() * 6) | 0] }; });
    const sc = run(cv, (g, tt) => {
      tNow = tt; g.drawImage(bg, 0, 0); const cheer = tt > tGold; g.drawImage(crowd[cheer && Math.floor(tt * 3) % 2 ? 1 : 0], 0, cheer ? -(Math.floor(tt * 6) % 2) : 0);
      g.drawImage(fr, 0, 0);
      if (T.flags) [1, 0, 2].forEach(k => { const e = top[k]; if (!e) return; const px = [cx - 6, cx - bw - 6, cx + bw - 6][k], topY = 48 + k * 6, y = Math.round(lerp(120, topY, sm((tt - tFlags - k * .1) / 2.6))); flagStrip(g, api, e.maa, px + 1, y, tt); });
      if (ol) flame(g, 290, 88, tt);
      [1, 0, 2].forEach(r => { if (!top[r]) return; const got = given(r), fig = got ? (r === 0 && cheer && Math.floor(tt * 2) % 2 ? ath[r][1] : ath[r][r === 0 ? 1 : (Math.floor(tt * 1.3 + r) % 3 ? 2 : 1)]) : ath[r][0], hop = got && r === 0 && cheer ? Math.round(Math.abs(Math.sin(tt * 5)) * 2) : 0; put(g, fig, X[r], baseY(r) - hop); if (top[r].mina) { const ay = baseY(r) - 62 - hop - Math.round(Math.abs(Math.sin(tt * 4)) * 2); R(g, X[r] - 2, ay, 5, 1, '#ffc53d'); R(g, X[r] - 1, ay + 1, 3, 1, '#ffc53d'); P(g, X[r], ay + 2, '#ffc53d'); } });
      // host and helpers
      const h = hostAt(tt), st = h.walk ? 1 + (Math.floor(tt * 7) % 2) : 0, hy = 172;
      if (helpF) for (let j = 0; j < 3; j++) { const hx = Math.min(W + 60, h.x + 16 + j * 16), r = 2 - j, has = !given(r) && !(h.k === r && h.u > .45); put(g, helpF[h.walk ? 1 + ((Math.floor(tt * 7) + j) % 2) : 0], hx, hy + 2); if (has && top[r]) medalAt(g, hx, hy - 37, PRIZE[r]); }
      const giving = h.k >= 0 && !h.walk && h.u < 1.1; put(g, giving ? hostGive : hostF[st], h.x, hy);
      if (!helpF && h.k >= 0 && (h.walk || h.u < .45)) prizeAt(g, kind, h.k, h.x + 9, hy - 30);
      if (h.k >= 0 && !h.walk && h.u > .45 && h.u < .9) { const r = h.k, q = sm((h.u - .45) / .45); prizeAt(g, kind, r, lerp(h.x + 9, X[r] + (kind === 'flower' ? 6 : 0), q), lerp(hy - 34, baseY(r) - 40, q) - Math.sin(q * Math.PI) * 8); }
      g.drawImage(ov, 0, 0);
      if (T.photo && Math.floor(tt * 6) % 7 === 0) { const fx = [30, 262][Math.floor(tt * 6) % 2], fy = 160; R(g, fx - 2, fy, 5, 5, '#ffffff'); R(g, fx - 4, fy + 2, 9, 1, '#ffffff'); R(g, fx, fy - 2, 1, 9, '#ffffff'); }
      if (ol && tt > 1) fireworks(g, tt, 3, 3);
      if (T.flags && cheer) for (const c of conf) { const y = (c.y + (tt - tGold) * c.v) % H, xx = c.x + Math.sin(tt * 3 + c.p) * 3; R(g, xx, y, 1 + (c.p > 3), 2 - (c.p > 3), c.c); }
      if (ST.snowfall) snowfall(g, tt, 90, 4);
    });
    sc.lippuAika = T.flags ? tFlags : null; return sc;
  }

  // ---------- 2. moving up to the next stage ----------
  const STAGES = [['s', 'SUOMEN CUP'], ['k', 'KONTINENTAL'], ['w', 'MAAILMANCUP'], ['ol', 'OLYMPIALAISET']];
  function vaihe(cv, d, api) {
    const to = d.kohde, k = STAGES.findIndex(s => s[0] === to); ST = SAA[to === 'k' ? 'lumisade' : to === 'ol' ? 'ilta' : 'paiva'];
    const WW = W * 2, [bg, b] = mk(WW, H); sky(b, WW, 130); landscape(b, WW, to === 'k' ? 'tunturi' : 'alpit', 120, 21);
    const [mid, M] = mk(WW, H); forestBand(M, WW, 128, 46, 7, 12, 24, .25); snowGround(M, WW, 128, 3);
    const [nr, N] = mk(WW, H); for (let i = 0; i < 6; i++) spruce(N, 40 + i * 110 + (i % 2) * 30, 196, 90 + (i % 3) * 20, 80 + i);
    const fl = flyer({ suit: 'blue', acc: 'yellow', helm: 'yellow', sc: 1.2 });
    const tr = (() => { const [c, q] = mk(W, 30); for (let j = 0; j < 30; j++) for (let i = 0; i < W; i++) if (.72 > bay(i, j)) P(q, i, j, '#0b2342'); R(q, 0, 0, W, 1, '#ffc53d'); STAGES.forEach(([, n], i) => { const x = 40 + i * 80; Tx(q, n, x, 16, 8, i <= k ? '#ffffff' : '#8aa0c8', '#0b2342', 'c'); }); return c; })();
    return run(cv, (g, t) => {
      const sx = v => -((t * v) % WW); for (const [c, v] of [[bg, 6], [mid, 30], [nr, 120]]) { const o = Math.round(sx(v)); g.drawImage(c, o, 0); g.drawImage(c, o + WW, 0); }
      const fy = 52 + Math.sin(t * 1.6) * 4; for (let i = 0; i < 6; i++) R(g, 40 + (i * 37 + t * 200) % 60, fy + 18 + i * 5, 14 + (i % 2) * 8, 1, '#ffffff'); g.drawImage(fl, 70, Math.round(fy));
      if (ST.snowfall) snowfall(g, t, 90, 4, -60);
      g.drawImage(tr, 0, H - 30); const y = H - 22; for (let i = 0; i < 4; i++) { const x = 40 + i * 80; if (i < 3) R(g, x, y, 80, 2, i < k - 1 ? '#ffc53d' : i === k - 1 ? (t > 1.2 ? '#ffc53d' : '#3a5a8a') : '#3a5a8a'); }
      for (let i = 0; i < 4; i++) { const x = 40 + i * 80, on = i < k || (i === k && t > 1.6), pulse = i === k && t > 1.6 ? Math.round(Math.abs(Math.sin(t * 4)) * 1.5) : 0; sphere(g, x, y + 1, 5 + pulse, on ? (i === k ? RP.red : RP.gold) : RP.dark); }
      if (t > 1.6) { const q = sm((t - 1.6) / .4); Tx(g, 'NOUSU!', W / 2, Math.round(lerp(-30, 10, q)), 24, GOLDTXT, '#3a1a00', 'c'); }
    });
  }

  // ---------- 3. the credits after an Olympic win ----------
  function lopputekstit(cv, d, api) {
    ST = SAA.yo; const [bg, b] = mk(W, H); sky(b, W, 140);
    for (let x = 0; x < W; x++) { const c = 44 + 12 * Math.sin(x * .025) + 7 * Math.sin(x * .07 + 1); for (let j = 0; j < 44; j++) { const f = 1 - j / 44; if (f * .7 * (.6 + .4 * Math.sin(x * .11)) > bay(x, c - j + 26)) P(b, x, c - j + 26, j < 10 ? '#7af0b0' : j < 28 ? '#2ac08a' : '#7a5ad0'); } }
    landscape(b, W, 'tunturi', 140, 31, .2); forestBand(b, W, 146, 26, 9, 12, 22, .2); snowGround(b, W, 146, 2);
    R(b, 110, 100, 4, 60, "#a8b2c4"); for (let i = -9; i <= 9; i++) for (let j = 0; j < 6; j++) if (Math.abs(i) < 9 - j * .6) P(b, 112 + i, 94 + j, pick(RP.gold, .95 - j * .12, i, j));
    light(b, (x, y) => .7 * (1 - Math.hypot(x - 112, (y - 84) * 1.2) / 70), '#ff9a40');
    const hero = [figure({ suit: 'blue', acc: 'white', helm: 'yellow', pose: 'cheer', medal: 'gold', sc: 1.6 }), figure({ suit: 'blue', acc: 'white', helm: 'yellow', pose: 'wave', medal: 'gold', sc: 1.6 })];
    // the scrolling text: a tall column drawn once
    const lines = [['MÄKIMATKA', 24, GOLDTXT], ['', 10], ['OLYMPIAVOITTAJA', 12, '#ffffff'], [d.sankari || 'Sinä', 16, '#ffd84a'], ['', 10], ['URA', 10, '#9acaff'], [`${d.voitot || 0} voittoa · ${d.pallit || 0} palkintopallia`, 8, '#ffffff'], ['', 8], ['KISAPAIKAT', 10, '#9acaff'], ...(d.paikat || []).map(p => [p, 8, '#ffffff']), ['', 8], ['RIVAALI', 10, '#9acaff'], [d.rivaali || '–', 8, '#ffffff'], ['', 8], ['VALMENTAJA JA TUOMARIT', 10, '#9acaff'], ['Kari Keula', 8, '#ffffff'], ['Viisi tarkkaa silmää', 8, '#ffffff'], ['', 8], ['MUSIIKKI', 10, '#9acaff'], ['Porilaisten marssi (8-bit)', 8, '#ffffff'], ['', 30], ['KIITOS PELAAMISESTA!', 12, GOLDTXT]];
    const hTot = lines.reduce((a, l) => a + l[1] + 6, 0), [col, C] = mk(170, hTot + 10); let y = 0; for (const [s, px, f] of lines) { if (s) Tx(C, s, 85, y, px, f, '#0b1430', 'c'); y += px + 6; }
    const speed = 11;
    return run(cv, (g, t) => {
      g.drawImage(bg, 0, 0); flame(g, 112, 94, t); fireworks(g, t, 9, 2);
      put(g, hero[Math.floor(t * 1.5) % 2], 56, 170);
      const off = Math.round(H - t * speed); g.drawImage(col, 140, Math.max(off, Math.min(8, H - hTot)));
      for (let j = 0; j < 10; j++) for (let i = 140; i < 310; i++) if (j / 10 < bay(i, j)) P(g, i, j, ST.sky[0]);
    });
  }

  window.KOHTAUKSET = { versio: 1, seremonia, vaihe, lopputekstit };
})();
