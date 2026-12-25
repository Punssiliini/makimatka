// MÄKIMATKAN VÄLIKOHTAUKSET: palkintojenjaot, vaiheen vaihto ja lopputekstit (16-bittinen urheilijatyyli).
// Tämä on lisäosa: peli toimii ilman tätä tiedostoa. Jos kansion poistaa (tai rivin <script src="kohtaukset/kohtaukset.js">),
// peli käyttää vanhaa palkintojenjakoa eikä näytä vaiheen vaihtoa eikä lopputekstejä. Ohje: kohtaukset/LUEMINUT.md.
//
// Peli kutsuu vain näitä (kaikki saavat kankaan, tiedot ja apufunktiot api = { lippu(maa, w, h), soi(id) }):
//   KOHTAUKSET.seremonia(kangas, { laji: 'local'|'kc'|'big'|'ol', palkinto: 'flower'|'medal'|'trophy', saa, maisema ('tasainen'|'vaara'|'tunturi'|'alpit'|'tulivuori'), korkeus (0,4–1,4), mainos, top: [{ nimi, maa, mina, joukkue? }] }, api)
//   KOHTAUKSET.vaihe(kangas, { kohde: 'k'|'w'|'ol', nimi, kausi, kisa, valmis() }, api)   (kutsuu valmis(), kun kohtaus on lopussa)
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
  // maisema: 'tasainen' (flat, only low forested hills), 'vaara' (low round hills), 'tunturi' (fells), 'alpit', 'tulivuori'; korkeus scales the height
  function landscape(g, w, kind, y0, seed, far = .45, k = 1) {
    if (kind === 'tasainen' || kind === 'vaara') { const lo = kind === 'tasainen', o = { peaks: lo ? 3 : 4, sharp: .7, jag: .05, rough: .3, noRock: true, base: .2 };
      mountains(g, w, y0 - 4, (lo ? 9 : 18) * k, seed, Object.assign({}, o, { fog: ST.mfog ?? far, cols: ST.mf })); mountains(g, w, y0, (lo ? 5 : 11) * k, seed + 7, Object.assign({}, o, { fog: (ST.mfog ?? .15) * .5 })); return; }
    const o = kind === 'tunturi' ? { peaks: 6, sharp: 2.4, jag: .15, rough: .45, noRock: true } : kind === 'tulivuori' ? { peaks: 2, cone: .62, sharp: 1.15, jag: .2 } : { peaks: 5, jag: .5 };
    mountains(g, w, y0 - 8, (kind === 'tunturi' ? 34 : 60) * k, seed, Object.assign({}, o, { fog: ST.mfog ?? far, cols: ST.mf }));
    mountains(g, w, y0, (kind === 'tunturi' ? 24 : 36) * k, seed + 7, Object.assign({}, o, { fog: (ST.mfog ?? .15) * .5, peaks: 3, sharp: kind === 'tunturi' ? 2.6 : 1.1, base: .08, cone: 0 }));
  }
  function cloud(g, x, y, w, seed) { const r = rng(seed), bl = [], C = ST.cloudC; for (let i = 0; i < 5 + w / 10; i++) { const t = i / (4 + w / 10); bl.push([x + t * w, y - Math.sin(t * Math.PI) * w * .18 - r() * 4, w * .14 + r() * w * .1]); } const [c, q] = mk(g.canvas.width, H); for (let yy = Math.floor(y - w * .6); yy <= y; yy++) for (let xx = Math.floor(x - w * .3); xx < x + w * 1.3; xx++) { let inside = false, ny = 0; for (const [bx, by, br] of bl) { const dd = ((xx - bx) ** 2 + (yy - by) ** 2) / (br * br); if (dd < 1) { inside = true; ny = Math.max(ny, (by - yy) / br); } } if (!inside) continue; const v = ny * .6 + .5 - (yy - (y - w * .25)) / (w * .4) * .3; q.fillStyle = v > .6 ? C[0] : v > .3 ? C[1] : C[2]; q.fillRect(xx, yy, 1, 1); } outline(c, .25, C[3]); g.drawImage(c, 0, 0); }
  function spruce(g, cx, by, h, seed, fog = 0) { const T = Math.max(3, Math.round(h / 7)), G = ST.tree.map(c => mix(c, ST.fog, fog)), SN = ST.sn.map(c => mix(c, ST.fog, fog * .6)); const [c, q] = mk(Math.ceil(h * .9) + 4, h + 6), ox = c.width / 2; R(q, ox - Math.max(1, h * .04), h - h * .12, Math.max(2, h * .08), h * .12 + 3, mix('#5a3418', ST.fog, fog)); for (let k = 0; k < T; k++) { const y0 = Math.round(k / T * h * .85), y1 = Math.round((k + 1.35) / T * h * .85), w1 = (k + 1) / T * h * .4 + 1; for (let y = y0; y < y1; y++) { const f = (y - y0) / (y1 - y0), w = f * w1 + (k ? w1 * .25 : 0); for (let x = -w; x <= w; x++) { const e = Math.abs(x) / w; let col = x < -w * .25 ? G[2] : x > w * .35 ? G[0] : G[1]; const scal = Math.round(2 + 1.5 * Math.sin(x * 1.1 + k)); if (y - y0 < scal + (1 - e) * 2 && f < .55) col = x > w * .4 ? SN[0] : x < -w * .2 ? SN[2] : SN[1]; if (f > .8 && hs(Math.round(x), y, seed) > .6) continue; q.fillStyle = col; q.fillRect(Math.round(ox + x), y, 1, 1); } } } outline(c, .6); g.drawImage(c, Math.round(cx - ox), Math.round(by - h - 2)); }
  function forestBand(g, w, y, n, seed, hmin, hmax, fog) { const r = rng(seed), L2 = []; for (let i = 0; i < n; i++) L2.push([r() * w, y + r() * 5, hmin + r() * (hmax - hmin)]); L2.sort((a, b) => a[1] - b[1]).forEach(([x, yy, h], i) => spruce(g, x, yy, h | 0, seed * 100 + i, fog)); }
  function snowGround(g, w, y0, seed) { for (let y = y0; y < H; y++) for (let x = 0; x < w; x++) { const n = vn(x * .03, y * .08, seed) * .7 + vn(x * .09, y * .2, seed + 2) * .3; P(g, x, y, pick(ST.snow, .62 + (n - .5) * .7 + (y - y0) / 60 * .2, x, y)); } }
  function stars(g, w, n, y1, seed) { const r = rng(seed); for (let i = 0; i < n; i++) { const x = r() * w, y = r() * y1, b = r(); P(g, x, y, b > .85 ? '#ffffff' : '#7a84c0'); } }
  function sky(g, w, y1) { grad(g, 0, 0, w, y1, ST.sky); if (ST.stars) stars(g, w, 90, y1 * .7, 3); if (ST.clouds) { cloud(g, 24, 30, 44, 1); cloud(g, 200, 22, 52, 2); cloud(g, 130, 44, 30, 3); if (w > W) cloud(g, 420, 34, 48, 4); } }

  RP.blonde = ['#6a4a10', '#a8781e', '#d8a838', '#f0cc60', '#fff0a0']; RP.purple = ['#2a0a4a', '#4a1a7a', '#7a3ab0', '#a868d8', '#d8b0f8'];

  // ---------- pixel font: 5×7 letters, k = size of one font pixel ----------
  const FONT = {
    A: '01110100011000111111100011000110001', B: '11110100011000111110100011000111110', C: '01110100011000010000100001000101110', D: '11110100011000110001100011000111110',
    E: '11111100001000011110100001000011111', F: '11111100001000011110100001000010000', G: '01110100011000010111100011000101111', H: '10001100011000111111100011000110001',
    I: '01110001000010000100001000010001110', J: '00111000100001000010000101001001100', K: '10001100101010011000101001001010001', L: '10000100001000010000100001000011111',
    M: '10001110111010110101100011000110001', N: '10001110011010110011100011000110001', O: '01110100011000110001100011000101110', P: '11110100011000111110100001000010000',
    Q: '01110100011000110001101011001001101', R: '11110100011000111110101001001010001', S: '01111100001000001110000010000111110', T: '11111001000010000100001000010000100',
    U: '10001100011000110001100011000101110', V: '10001100011000110001100010101000100', W: '10001100011000110101101011010101010', X: '10001100010101000100010101000110001',
    Y: '10001100010101000100001000010000100', Z: '11111000010001000100010001000011111', 'Ä': '01010000000111010001111111000110001', 'Ö': '01010000000111010001100011000101110',
    'Å': '00100010100111010001111111000110001', 'Ü': '01010000001000110001100011000101110',
    0: '01110100011001110101110011000101110', 1: '00100011000010000100001000010001110', 2: '01110100010000100010001000100011111', 3: '11111000100010000010000011000101110',
    4: '00010001100101010010111110001000010', 5: '11111100001111000001000011000101110', 6: '00110010001000011110100011000101110', 7: '11111000010001000100010000100001000',
    8: '01110100011000101110100011000101110', 9: '01110100011000101111000010001001100',
    '.': '00000000000000000000000000110001100', ',': '00000000000000000000011000010001000', '!': '00100001000010000100001000000000100', '?': '01110100010000100010001000000000100',
    ':': '00000011000110000000011000110000000', '-': '00000000000000011111000000000000000', '–': '00000000000000011111000000000000000', '·': '00000000000000001100011000000000000',
    "'": '00100001000100000000000000000000000', '(': '00010001000100001000010000010000010', ')': '01000001000001000010000100010001000', '/': '00001000100001000100010000100010000',
    '+': '00000001000010011111001000010000000', '&': '01100100101010001000101011001001101'
  };
  const GLYPH = {}; for (const [ch, b] of Object.entries(FONT)) { const rows = []; for (let r = 0; r < 7; r++) rows.push(b.slice(r * 5, r * 5 + 5)); let l = 5, rr = -1; for (const row of rows) for (let c = 0; c < 5; c++) if (row[c] === '1') { l = Math.min(l, c); rr = Math.max(rr, c); } GLYPH[ch] = { rows, l: rr < 0 ? 0 : l, w: rr < 0 ? 3 : rr - l + 1 }; }
  const glyph = ch => GLYPH[ch] || GLYPH[ch.toUpperCase()] || { rows: [], l: 0, w: 3 };
  function textW(s, k = 1) { let w = 0; for (const ch of String(s).toUpperCase()) w += (glyph(ch).w + 1) * k; return Math.max(0, w - k); }
  // fill: a colour or a function of the font row 0..6 (for gradients); ol: outline colour or null; al: 'l' | 'c' | 'r'
  function Tx(g, s, x, y, k, fill, ol = '#0c0618', al = 'l') {
    s = String(s).toUpperCase(); const w = textW(s, k), X0 = Math.round(al === 'c' ? x - w / 2 : al === 'r' ? x - w : x), Y0 = Math.round(y);
    for (const pass of ol ? [0, 1] : [1]) { let X = X0; for (const ch of s) { const G = glyph(ch); G.rows.forEach((row, r) => { for (let c = G.l; c < G.l + G.w; c++) if (row[c] === '1') { const px = X + (c - G.l) * k, py = Y0 + r * k; if (pass) R(g, px, py, k, k, typeof fill === 'function' ? fill(r) : fill); else R(g, px - 1, py - 1, k + 2, k + 2, ol); } }); X += (G.w + 1) * k; } }
    return w;
  }
  const GOLDTXT = r => ['#fff6c0', '#ffe680', '#ffd84a', '#f0bc20', '#e0a810', '#c08400', '#a06a00'][r];
  // split a text into lines that fit width w
  function wrap(s, w, k) { const out = []; let line = ''; for (const word of String(s).split(' ')) { const t = line ? line + ' ' + word : word; if (textW(t, k) > w && line) { out.push(line); line = word; } else line = t; } if (line) out.push(line); return out; }

  // ---------- people: realistic proportions, shaded capsules ----------
  const PR = { hr: 4.6, tl: 15, ll: 24, tr: 5.4, lr: 2.6, al: 16, ar: 1.9 };
  // o: suit, acc, helm, pose, medal, carry ('trophy' | 'flower'), civil (coat, hat or 'none' + hair, scarf, flag), host (suit colour), chain, cushion, bib (national team vest), step, sc
  function figure(o) {
    const S = PR, sc = o.sc || 1, w = Math.ceil(56 * sc), h = Math.ceil(80 * sc), [c, g] = mk(w, h), ox = w / 2, oy = h - 3 - (o.step ? 1 : 0);
    const J = (x, y) => [ox + x * sc, oy + y * sc], C = (a, b, ra, rb, rp, bias) => { const p = J(...a), q = J(...b); caps(g, p[0], p[1], q[0], q[1], ra * sc, rb * sc, rp, bias); }, Sp = (a, r, rp, clip, bias) => { const p = J(...a); sphere(g, p[0], p[1], r * sc, rp, clip, bias); };
    const host = !!o.host, civil = !!o.civil || host, coat = host ? RP[o.host] : civil ? RP[o.coat || 'red'] : RP[o.suit || 'blue'], acc = RP[o.acc || 'white'], hip = -S.ll, sh = hip - S.tl, hc = sh - S.hr * .82, lw = S.tr * .45, pants = civil ? RP[o.host === 'cream' ? 'dark' : o.pants || 'black'] : coat;
    const st = o.step || 0, lift = k => (st === k ? -1.6 : 0);
    C([-lw, hip], [-lw, hip / 2 + lift(1)], S.lr, S.lr * .92, pants); C([-lw, hip / 2 + lift(1)], [-lw, -2.5 + lift(1)], S.lr * .92, S.lr * .8, pants);
    C([lw, hip], [lw, hip / 2 + lift(2)], S.lr, S.lr * .92, pants, -.08); C([lw, hip / 2 + lift(2)], [lw, -2.5 + lift(2)], S.lr * .92, S.lr * .8, pants, -.08);
    C([-lw - S.lr * .6, -1.6 + lift(1)], [-lw + S.lr * .7, -1.6 + lift(1)], S.lr * .85, S.lr * .85, RP.black); C([lw - S.lr * .7, -1.6 + lift(2)], [lw + S.lr * .6, -1.6 + lift(2)], S.lr * .85, S.lr * .85, RP.black, -.05);
    C([0, hip + 1], [0, sh + S.tr * .4], S.tr * .95, S.tr, coat);
    if (host && o.host !== 'cream') { for (let j = 0; j < 6; j++) { const p = J(-2.2 + j * .37, sh + 1 + j * 1.1), q = J(2.2 - j * .37, sh + 1 + j * 1.1); R(g, p[0], p[1], Math.max(1, q[0] - p[0]), sc, '#f4f4f4'); } C([0, sh + 2], [0, sh + 7], .7, 1.1, RP.red); }
    if (o.chain) for (let a = 0; a <= 8; a++) { const t = a / 8; Sp([-4 + 8 * t, sh + 1.5 + Math.sin(t * Math.PI) * 5], .8, RP.gold); }
    if (o.host === 'cream') C([-5, sh + 5], [5, sh + 5], .6, .6, RP.red);
    if (!civil && !o.bib) { C([-S.tr * .9, sh + S.tr * .6], [S.tr * .3, hip - 1], S.tr * .22, S.tr * .22, acc); const p = J(-2.6, sh + 4); R(g, p[0], p[1], 5.2 * sc, 4 * sc, '#f4f6fa'); R(g, p[0], p[1] + 4 * sc - 1, 5.2 * sc, 1, '#aab4c8'); }
    else if (!host && civil) C([0, sh + S.tr * .3], [0, sh + S.tr * 1.6], S.tr * .35, S.tr * .3, RP[o.scarf || 'yellow']);
    if (o.bib) { const a = J(-S.tr * .95, sh + 2), b = J(S.tr * .95, hip - 2), bw = b[0] - a[0], bh = b[1] - a[1]; for (let y = 0; y < bh; y++) for (let x = 0; x < bw; x++) { const cross = Math.abs(y - bh * .42) < bh * .1 || Math.abs(x - bw * .38) < bw * .1; P(g, a[0] + x, a[1] + y, cross ? (x < bw * .2 ? '#123a8a' : '#1d4fa0') : x < bw * .2 ? '#c8d4e6' : '#f4f6fa'); } }
    const A = S.al, sx = S.tr * .95, sy = sh + S.tr * .45;
    const P2 = { down: [[-sx - 1, sy + A * .5], [-sx - 1.5, sy + A], [sx + 1, sy + A * .5], [sx + 1.5, sy + A]], wave: [[-sx - A * .5, sy + A * .05], [-sx - A * .42, sy - A * .5], [sx + 1, sy + A * .5], [sx + 1.5, sy + A]], wave2: [[-sx - A * .5, sy + A * .05], [-sx - A * .78, sy - A * .4], [sx + 1, sy + A * .5], [sx + 1.5, sy + A]], trophy: [[-sx - A * .3, sy - A * .45], [-sx - A * .2, sy - A * .95], [sx + A * .35, sy - A * .4], [sx + A * .45, sy - A * .95]], flowers: [[-sx - 1, sy + A * .5], [-sx - 1.5, sy + A], [sx + 1, sy + A * .45], [sx - 1, sy + A * .62]], clap: [[-sx + 1, sy + A * .45], [-1, sy + A * .35], [sx - 1, sy + A * .45], [1, sy + A * .35]], camera: [[-sx + 1, sy + A * .3], [-2, sy - A * .05], [sx - 1, sy + A * .3], [2, sy - A * .05]], cheer: [[-sx - A * .35, sy - A * .4], [-sx - A * .5, sy - A * .95], [sx + A * .35, sy - A * .4], [sx + A * .5, sy - A * .95]], hold: [[-sx + 1, sy + A * .5], [-2.5, sy + A * .55], [sx - 1, sy + A * .5], [2.5, sy + A * .55]], up: [[-sx - 1, sy + A * .5], [-sx - 1.5, sy + A], [sx + A * .1, sy - A * .4], [sx - A * .25, sy - A * .85]] }[o.pose || 'down'];
    const arm = (s, e, m, bias) => { C([s * sx, sy], e, S.ar, S.ar * .9, coat, bias); C(e, m, S.ar * .9, S.ar * .85, coat, bias); Sp(m, S.ar * 1.1, civil ? RP.skin : RP.black); };
    arm(-1, P2[0], P2[1], 0);
    if (o.flag && P2[1][1] < sy) { const p = J(...P2[1]); R(g, p[0], p[1] - 7, 1, 7, '#e8dcc0'); for (let y = 0; y < 4; y++) for (let x = 0; x < 6; x++) P(g, p[0] + 1 + x, p[1] - 7 + y, (y === 1 || x === 2) ? '#1d4fa0' : '#ffffff'); }
    C([0, sh], [0, sh - S.hr * .3], S.hr * .4, S.hr * .4, RP.skin); Sp([0, hc], S.hr, RP.skin);
    const hp = J(0, hc), hr = S.hr * sc;
    const hairCap = rp => Sp([0, hc - S.hr * .2], S.hr * 1.06, rp, (x, y) => y < hp[1] - hr * .35 || (Math.abs(x - hp[0]) > hr * .8 && y < hp[1] + hr * .2));
    if (host) hairCap(RP[o.hair || 'hair']);
    else if (civil) { if (o.hat === 'none') hairCap(RP[o.hair || 'hair']); else { Sp([0, hc - S.hr * .2], S.hr * 1.08, RP[o.hat || 'red'], (x, y) => y < hp[1] - hr * .25); Sp([0, hc - S.hr * 1.12], S.hr * .26, RP.white); } }
    else { Sp([0, hc - S.hr * .12], S.hr * 1.1, RP[o.helm || 'white'], (x, y) => y < hp[1] - hr * .02 || (Math.abs(x - hp[0]) > hr * .78 && y < hp[1] + hr * .5)); const gy = hp[1] - hr * .62, gh = Math.max(2, hr * .42); R(g, hp[0] - hr * 1.02, gy, hr * 2.04, gh, '#1c1c2a'); for (let i = 0; i < hr * 1.5; i++) for (let j = 1; j < gh - 1; j++) P(g, hp[0] - hr * .75 + i, gy + j, pick(RP.teal, .95 - j / gh * .5 - i / (hr * 1.5) * .3, i, j)); }
    const ex = hr * .4, ey = hp[1] + hr * .12; for (const s of [-1, 1]) R(g, hp[0] + s * ex - .5, ey, 1, Math.max(1, hr * .22), '#1a1020'); R(g, hp[0] - hr * .2, hp[1] + hr * .55, hr * .4, 1, '#9a3a30');
    if (o.medal) { const nk = J(0, sh + 1); pline(g, nk[0] - hr * .5, nk[1], nk[0], nk[1] + S.tr * .9 * sc, '#c8102e', 1); pline(g, nk[0] + hr * .5, nk[1], nk[0], nk[1] + S.tr * .9 * sc, '#1d4fa0', 1); Sp([0, sh + S.tr * 1.05], Math.max(1.6, S.tr * .32), RP[o.medal]); }
    arm(1, P2[2], P2[3], -.06);
    if (o.pose === 'trophy') { const t = J(P2[1][0], P2[1][1] - 2); trophyAt(g, t[0], t[1] - 6, sc * (o.big ? 1.1 : .8)); }
    else if (o.carry === 'trophy') { const t = J(P2[3][0], P2[3][1]); trophyAt(g, t[0], t[1] - 9 * sc, sc * .6); }
    if (o.pose === 'flowers' || o.carry === 'flower') { const b = J(P2[3][0], P2[3][1] - 2); bouquetAt(g, b[0], b[1], sc); }
    if (o.pose === 'camera') { const p = J(0, sy - S.ar * .6); R(g, p[0] - 4 * sc, p[1] - 3 * sc, 8 * sc, 5 * sc, '#22222e'); R(g, p[0] - 4 * sc, p[1] - 3 * sc, 8 * sc, 1, '#4a4a5a'); sphere(g, p[0] + .5, p[1] - .5, 1.8 * sc, RP.teal); }
    if (o.cushion) { const p = J(-6, sy + A * .45); for (let j = 0; j < 4; j++) for (let i = 0; i < 12; i++) P(g, p[0] + i, p[1] + j, pick(RP.red, j ? .55 - i / 30 : .9, i, j)); }
    if (o.vest) { const p = J(-5, sy + A * .4); for (let y = 0; y < 9; y++) for (let x = 0; x < 10; x++) P(g, p[0] + x, p[1] + y, (y === 3 || y === 4 || x === 3) ? '#1d4fa0' : '#f4f6fa'); }
    return outline(c);
  }
  function trophyAt(g, x, y, s = 1) { for (let j = 0; j < 11 * s; j++) { const ww = j < 6 * s ? 5 * s - j * .3 : j < 8 * s ? 1.2 * s : 3.2 * s; for (let i = -ww; i <= ww; i++) P(g, x + i, y + j, pick(RP.gold, .9 - (i + ww) / (2 * ww) * .55, i, j)); } for (const sd of [-1, 1]) for (let a = 0; a < 6; a++) P(g, x + sd * (5 * s + Math.sin(a / 5 * Math.PI) * 2.5 * s), y + 1 + a * s * .8, '#c88e10'); }
  function bouquetAt(g, x, y, s = 1) { for (let j = 0; j < 6 * s; j++) R(g, x - 1 - j * .3, y + j, 2 + j * .6, 1, j > 3 ? '#d4d8e0' : '#f4f4f4'); [RP.red, RP.yellow, RP.pink, RP.red, RP.white].forEach((rp, i) => sphere(g, x + (i % 3 - 1) * 2 * s + .5, y - 1.5 * s - (i / 3 | 0) * 1.8 * s, 1.3 * s, rp)); sphere(g, x - 3 * s, y - .3 * s, 1 * s, RP.green); sphere(g, x + 3 * s, y, 1 * s, RP.green); }
  function medalAt(g, x, y, m) { pline(g, x - 2, y - 5, x, y - 1, '#c8102e'); pline(g, x + 2, y - 5, x, y - 1, '#1d4fa0'); sphere(g, x, y + 1, 2.4, RP[m]); }
  function prizeAt(g, kind, rank, x, y) { if (kind === 'flower') bouquetAt(g, x, y - 2, 1); else if (kind === 'trophy') trophyAt(g, x, y - 9, rank ? .6 : .75); else medalAt(g, x, y, PRIZE[rank]); }
  const put = (g, f, x, y) => g.drawImage(f, Math.round(x - f.width / 2), Math.round(y - f.height + 3));
  function mirror(c) { const [m, g] = mk(c.width, c.height); g.translate(c.width, 0); g.scale(-1, 1); g.drawImage(c, 0, 0); return m; }

  // ---------- a ski jumper from the side: flight (V style), landing, standing ----------
  // returns { c, ox, oy }: (ox, oy) = the binding on the skis
  function skier(o) {
    const S = PR, sc = o.sc || 1, w = Math.ceil(130 * sc), h = Math.ceil(110 * sc), [c, g] = mk(w, h), ox = w * .45, oy = h * .66, a = o.ang || 0, ca = Math.cos(a), sa = Math.sin(a);
    const J = (x, y) => [ox + (x * ca - y * sa) * sc, oy + (x * sa + y * ca) * sc];
    const C = (p, q, ra, rb, rp, bias) => { const A = J(...p), B = J(...q); caps(g, A[0], A[1], B[0], B[1], ra * sc, rb * sc, rp, bias); };
    const suit = RP[o.suit || 'blue'], acc = RP[o.acc || 'white'], ski = RP[o.ski || 'red'], pose = o.pose || 'fly';
    const dir = (b, l) => [Math.cos(b) * l, Math.sin(b) * l], add = (p, q) => [p[0] + q[0], p[1] + q[1]];
    let a1, k1, a2, k2, hip, sho, e1, h1, e2, h2;
    if (pose === 'fly') { // legs straight from the skis, the body leaning forward over them, arms back along the body
      const b = -.82; a1 = [0, -1.6]; hip = add(a1, dir(b, S.ll)); k1 = add(a1, dir(b, S.ll * .5)); a2 = [1.4, -2.8]; k2 = add(a2, dir(b - .03, S.ll * .5));
      sho = add(hip, dir(b - .08, S.tl)); e1 = add(sho, dir(b + Math.PI + .2, S.al * .5)); h1 = add(sho, dir(b + Math.PI + .26, S.al * .95)); e2 = e1; h2 = h1;
    } else {
      const P0 = { tel: [[7, -1.6], [11, -11], [-8, -2.6], [-4, -9], [1, -19], [5, -34], [14, -33], [22, -30], [-5, -31], [-13, -28]],
        glide: [[1, -1.6], [5, -11], [-1, -1.6], [3, -11.5], [0, -21], [3, -36], [7, -28], [11, -22], [-1, -28], [3, -22]],
        wave: [[1, -1.6], [3, -12], [-1, -1.6], [1, -12.5], [0, -23], [2, -38], [5, -46], [6, -55], [-1, -46], [-3, -55]] }[pose];
      [a1, k1, a2, k2, hip, sho, e1, h1, e2, h2] = P0;
    }
    const hd = add(sho, pose === 'fly' ? dir(-.82 - .1, S.hr * 1.3) : [1.5, -S.hr * 1.15]);
    // skis: far one first, a little darker; in flight they open into a V
    const far = pose === 'fly' ? [[-20, -1.2], [30, -9]] : [[-23, -1], [30, -1]], sr = Math.max(.75 / Math.max(.5, sc) ** .2, .55 / sc);
    C(far[0], far[1], sr, sr, ski, -.3); C(far[1], [far[1][0] + 3, far[1][1] - 2.5], sr, sr, ski, -.3);
    C([-24, 0], [30, 0], sr, sr, ski); C([30, 0], [33, -2.6], sr, sr, ski);
    C(a2, k2, S.lr * .85, S.lr, suit, -.15); C(k2, hip, S.lr, S.lr * 1.05, suit, -.15); C([a2[0] - 1.5, a2[1] + .6], [a2[0] + 2.5, a2[1] + .6], S.lr * .8, S.lr * .8, RP.black, -.1);
    C(e2, h2, S.ar * .9, S.ar * .85, suit, -.15); C(sho, e2, S.ar, S.ar * .9, suit, -.15);
    C(hip, sho, S.tr * .9, S.tr * .95, suit); C([hip[0] + 1, hip[1] - 1], [sho[0], sho[1] + 2], S.tr * .25, S.tr * .25, acc);
    C(a1, k1, S.lr * .85, S.lr, suit); C(k1, hip, S.lr, S.lr * 1.05, suit); C([a1[0] - 1.5, a1[1] + .6], [a1[0] + 2.5, a1[1] + .6], S.lr * .8, S.lr * .8, RP.black);
    C(sho, e1, S.ar, S.ar * .9, suit, .05); C(e1, h1, S.ar * .9, S.ar * .85, suit, .05); { const H2 = J(...h1); sphere(g, H2[0], H2[1], S.ar * 1.1 * sc, RP.black); }
    const hp = J(...hd), hr = S.hr * sc; sphere(g, hp[0], hp[1], hr, RP.skin); sphere(g, hp[0] - hr * .1, hp[1] - hr * .15, hr * 1.1, RP[o.helm || 'white'], (x, y) => (x - hp[0]) * .35 + (y - hp[1]) < -hr * .05 || x < hp[0] - hr * .2);
    for (let i = 0; i < hr * 1.1; i++) for (let j = 0; j < Math.max(2, hr * .45); j++) P(g, hp[0] + hr * .05 + i * .8, hp[1] - hr * .45 + j + i * .25 * (pose === 'fly' ? 1 : .1), pick(RP.teal, .95 - j * .15, i, j));
    return { c: outline(c), ox, oy };
  }
  const putS = (g, s, x, y) => g.drawImage(s.c, Math.round(x - s.ox), Math.round(y - s.oy));

  // ---------- the ski jump seen from the side: inrun, landing hill, outrun ----------
  // o: tx, ty (top of the inrun), kx, ky (take-off), bx, by (end of the landing hill = outrun level), st: 'wood' | 'steel'
  const hillY = (o, x) => x <= o.kx ? o.ky : x >= o.bx ? o.by : o.ky + (o.by - o.ky) * (1 - Math.cos(Math.PI * (x - o.kx) / (o.bx - o.kx))) / 2;
  function jumpHill(g, o, seed) {
    const ADS = ['#d0283a', '#1d4fa0', '#ffc53d', '#f4f6fa', '#28a83a'], s01 = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
    // one continuous hill: the wooded slope under the inrun goes on as the landing hill and runs out into the flat snow of the stadium
    const top0 = o.ty + o.gd, knoll = o.ky + 8;
    const land = x => hillY(o, x) + 8 * Math.max(0, 1 - (x - o.kx) / (o.bx - o.kx));
    const slope = x => (x < o.tx ? top0 - Math.min(5, (o.tx - x) * .12) : lerp(top0, knoll, s01((x - o.tx) / (o.kx - o.tx)) * .35 + (x - o.tx) / (o.kx - o.tx) * .65));
    const topY = x => x < o.kx ? slope(x) + (vn(x * .16, 1, seed) - .5) * 2.5 * Math.min(1, (o.kx - x) / 12) : land(x);
    const flat = (x, y) => .66 + (vn(x * .03, y * .08, seed) - .5) * .4 + (y - 122) / 54 * .2;
    for (let x = 0; x < W; x++) {
      const top = Math.round(topY(x)), wood = 1 - s01((x - o.kx + 26) / 52);
      for (let y = top; y < o.by + 1; y++) {
        const d = y - top; let v = lerp(.96 - s01((d - 4) / 34) * .5, .66 - s01(d / 40) * .3, wood) + (vn(x * .06, y * .12, seed + 3) - .5) * .22;
        if (x > o.kx && x < o.bx - 8 && d > 2 && d < 20 && (d + Math.round(x * .02)) % 6 === 0) v -= .1; // tracks of the grooming machine
        P(g, x, y, pick(ST.snow, lerp(v, flat(x, y), s01((y - o.by + 20 + (vn(x * .05, 2, seed) - .5) * 14) / 20)), x, y));
      }
    }
    // the forest stands on the slope: the higher ones behind the inrun, the lower ones in front of it
    const trees = [], n = Math.round(o.kx / 5.5) + 5; for (let i = 0; i < n; i++) { const x = hs(i, 2, seed) * (o.kx + 8) - 6, t = topY(Math.max(0, x)), room = o.by - 6 - t; trees.push([x, t + 5 + Math.pow(hs(i, 3, seed), .8) * room, hs(i, 4, seed)]); }
    trees.sort((a, b) => a[1] - b[1]); const back = trees.filter(q => q[1] < topY(Math.max(0, q[0])) + 13), front = trees.filter(q => !back.includes(q));
    const tree = q => spruce(g, q[0], q[1], 12 + (q[1] - top0) / 9 + q[2] * 7 | 0, seed + q[0], .15); back.forEach(tree);
    // fence with boards on the edge of the landing hill, and distance marks
    for (let x = o.kx + 8; x < o.bx + 10; x++) { const y = land(x), k = Math.floor((x - o.kx) / 16) % ADS.length; R(g, x, y - 5, 1, 4, mix(ADS[k], ST.fog, .15)); if (x % 6 === 0) R(g, x, y - 6, 1, 7, '#3a4050'); }
    for (let i = 1; i < 6; i++) { const x = o.kx + (o.bx - o.kx) * (.25 + i * .1); R(g, x, land(x) + 1, 1, 3, i === 4 ? '#d0283a' : '#2a5ac8'); }
    // judges' tower, with its foot in the snow
    { const x = Math.round(o.kx + (o.bx - o.kx) * .62), y = Math.round(land(x + 11)); R(g, x, y - 23, 12, 24, '#5a6a8a'); R(g, x + 9, y - 23, 3, 24, '#4a5876'); for (let i = 0; i < 3; i++) R(g, x + 1 + i * 4, y - 18, 3, 3, ST.stars ? '#ffe9a0' : '#9acaff'); R(g, x + 4, y - 9, 3, 5, '#3a4460'); R(g, x - 1, y - 25, 14, 2, '#2a3048'); R(g, x - 1, y - 26, 14, 1, '#f4f8fc'); }
    // the inrun: a straight ramp that rounds into the take-off table
    const E = [o.kx - 1, o.ky - 5], M = [o.kx - 16, o.ky - 9], pts = []; for (let i = 0; i <= 90; i++) { const t = i / 90; pts.push(t < .82 ? [lerp(o.tx, M[0], t / .82), lerp(o.ty, M[1], t / .82)] : [lerp(M[0], E[0], (t - .82) / .18), lerp(M[1], E[1], Math.pow((t - .82) / .18, .6))]); }
    const wood = o.st === 'wood', beam = wood ? '#6a4626' : '#4a5470', beamL = wood ? '#8a5e34' : '#6a7898', dark = mix(beam, '#0c0618', .35), G = x => Math.round(topY(Math.max(0, x))) + 2;
    const rampY = x => { let b = pts[0]; for (const q of pts) if (Math.abs(q[0] - x) < Math.abs(b[0] - x)) b = q; return b[1]; };
    // trestles: a post every 10 pixels down to a footing in the ground, braced crosswise
    for (let x = o.tx + 2, px = null; x < o.kx - 13; x += 10) { const y = rampY(x) + 3, gy = G(x); if (px !== null && gy - y > 5) { pline(g, px, rampY(px) + 4, x, gy - 2, beamL); pline(g, px, G(px) - 2, x, y + 1, beamL); } R(g, x, y, 2, gy - y, beam); R(g, x - 1, gy - 1, 4, 2, dark); px = x; }
    // the take-off table: a solid block on the knoll
    for (let x = o.kx - 13; x < o.kx; x++) { const y = rampY(x) + 2, gy = G(x) + 1; R(g, x, y, 1, gy - y, x > o.kx - 3 ? dark : (x - o.kx + 40) % 4 ? beam : beamL); }
    for (const [x, y] of pts) { R(g, x, y, 1, 2, '#f4f8fc'); R(g, x, y + 2, 1, 2, dark); if (Math.round(x) % 3 === 0) P(g, x, y - 2, '#9aa4b8'); }
    // start house: a tower that stands on the hill
    { const x = o.tx - 12, y = o.ty - 12, gy = G(o.tx - 6), wall = wood ? '#8a3a2a' : '#c8d0dc', roof = wood ? '#4a2a1a' : '#5a6a8a'; for (let yy = o.ty; yy < gy - 3; yy += 9) { const e = Math.min(gy, yy + 9); pline(g, x + 1, yy, x + 12, e, beamL); pline(g, x + 12, yy, x + 1, e, beamL); } R(g, x + 1, o.ty, 2, gy - o.ty, beam); R(g, x + 11, o.ty, 2, gy - o.ty, beam); R(g, x - 1, gy - 1, 16, 3, dark);
      R(g, x, y, 14, 12, wall); R(g, x + 11, y, 3, 12, mix(wall, '#0c0618', .2)); R(g, x - 2, y - 2, 18, 3, roof); R(g, x - 2, y - 3, 18, 1, '#f4f8fc'); R(g, x + 3, y + 4, 4, 4, ST.stars ? '#ffe9a0' : '#9acaff'); }
    front.forEach(tree);
  }
  // snow under the mountains, so that nothing behind the hill is left empty
  function snowBase(g, y0) { for (let y = y0; y < H; y++) for (let x = 0; x < W; x++) P(g, x, y, pick(ST.snow, .6 + (vn(x * .04, y * .1, 13) - .5) * .3, x, y)); }
  function floodMast(g, x, y0, top, on) { R(g, x, top, 2, y0 - top, '#2a3050'); R(g, x - 7, top - 4, 16, 6, '#3a4470'); for (let i = 0; i < 4; i++) R(g, x - 5 + i * 4, top - 2, 2, 2, on ? '#fffbe0' : '#8a94a8'); }
  function beams(g, list) { light(g, (x, y) => { let v = 0; for (const [mx, my, dx] of list) { if (y < my) continue; const cx = mx + (y - my) * dx, wdt = 3 + (y - my) * .3; v = Math.max(v, 1 - Math.abs(x - cx) / wdt); } return v * .55; }, '#a8c8ff'); }

  // ---------- spectators: many looks, everyone cheering in their own rhythm ----------
  const COATS = ['red', 'blue', 'green', 'yellow', 'orange', 'teal', 'pink', 'purple', 'brown', 'cream', 'white', 'black'], HATS = ['red', 'yellow', 'blue', 'white', 'green', 'orange', 'purple', 'none', 'none', 'none'], HAIRS = ['hair', 'blonde', 'black', 'brown'];
  function crowdKit(n, seed, sc) { const r = rng(seed), p = a => a[(r() * a.length) | 0], out = []; for (let i = 0; i < n; i++) { const kid = r() < .15, base = { civil: true, coat: p(COATS), hat: p(HATS), hair: p(HAIRS), scarf: p(COATS), pants: r() < .3 ? 'dark' : 'black', sc: sc * (kid ? .78 : .92 + r() * .12) }, up = p(['cheer', 'wave', 'clap', 'cheer', 'wave']); out.push([figure(Object.assign({}, base, { pose: r() < .25 ? 'clap' : 'down' })), figure(Object.assign({}, base, { pose: up, flag: up !== 'clap' && r() < .3 }))]); } return out; }
  function crowd(spots, kit, seed) { const r = rng(seed); return spots.map(([x, y]) => ({ s: kit[(r() * kit.length) | 0], x, y, ph: r() * 6.3, sp: 3 + r() * 4, calm: r() * 6.3 })); }
  function drawCrowd(g, people, t, cheer) { for (const p of people) { const up = cheer ? Math.sin(t * p.sp + p.ph) > -.3 : Math.sin(t * .9 + p.calm) > .95; put(g, p.s[up ? 1 : 0], p.x, p.y - (up && cheer && Math.sin(t * p.sp * 2 + p.ph) > 0 ? 1 : 0)); } }

  // ---------- the animation loop shared by all scenes ----------
  function run(cv, draw) {
    cv.width = W; cv.height = H; const g = cv.getContext('2d'); g.imageSmoothingEnabled = false; const t0 = performance.now(); let alive = true;
    const step = now => { if (!alive) return; if (!cv.isConnected || !cv.offsetParent) { alive = false; return; } try { draw(g, Math.max(0, (now - t0) / 1000)); } catch (e) { alive = false; console.error(e); return; } requestAnimationFrame(step); };
    requestAnimationFrame(step); return { stop() { alive = false; } };
  }
  const sm = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); }, lerp = (a, b, t) => a + (b - a) * t;
  function snowfall(g, t, n, seed, wind = 8) { const r = rng(seed); for (let i = 0; i < n; i++) { const sp = 10 + r() * 18, x = ((r() * W + t * wind * (sp / 20) + Math.sin(t * 1.3 + i) * 2) % W + W) % W, y = (r() * H + t * sp) % H, b = r(); if (b > .75) { R(g, x, y, 2, 2, '#ffffff'); } else P(g, x, y, b > .35 ? '#ffffff' : '#dce8f2'); } }
  function fireworks(g, t, seed, n = 3, ymax = 50) { for (let k = 0; k < n; k++) { const per = 2.2 + k * .5, u = ((t + k * .9) % per) / per, cyc = Math.floor((t + k * .9) / per), r = rng(seed + k * 31 + cyc * 7), cx = 30 + r() * (W - 60), cy = 12 + r() * ymax, col = [['#ffffff', '#ffe08a', '#e63946'], ['#ffffff', '#9acaff', '#2a5ac8'], ['#ffffff', '#a0f0a0', '#28a83a'], ['#ffffff', '#ffc0e0', '#d8508a']][(r() * 4) | 0]; if (u < .25) { P(g, cx, cy + (1 - u / .25) * 60, '#ffe8b0'); continue; } const q = (u - .25) / .75, rad = 4 + q * 20; for (let a = 0; a < 22; a++) { const ang = a / 22 * Math.PI * 2; for (let s = 0; s < 3; s++) { const rr = rad - s * 3; if (rr < 1) continue; P(g, cx + Math.cos(ang) * rr, cy + Math.sin(ang) * rr + q * q * 8, col[Math.min(2, s + (q > .6 ? 1 : 0))]); } } } }
  function flame(g, x, y, t) { for (let j = 0; j < 22; j++) { const w = Math.round((22 - j) / 22 * 8 + Math.sin(j * 1.3 + t * 9) * 1.5 + hs(j, Math.floor(t * 12)) * 1.5); for (let i = -w; i <= w; i++) { const f = Math.abs(i) / (w + 1); P(g, x + i + Math.round(Math.sin(j * .5 + t * 6) * 1.5), y - j, f < .35 && j < 14 ? '#fff6c0' : f < .65 ? '#ffc53d' : j > 15 ? '#c8401a' : '#e8641a'); } } }
  function cauldron(g, x, y) { R(g, x - 2, y, 4, H - y, '#a8b2c4'); R(g, x, y, 2, H - y, '#727c90'); for (let i = -9; i <= 9; i++) for (let j = 0; j < 6; j++) if (Math.abs(i) < 9 - j * .6) P(g, x + i, y - 6 + j, pick(RP.gold, .95 - j * .12 - (i > 0 ? .15 : 0), i, j)); }
  function flagStrip(g, api, maa, x, y, t, w = 18, h = 12) { let f; try { f = api.lippu(maa, w, h); } catch (e) { f = null; } if (!f) { R(g, x, y, w, h, '#e8edf5'); return; } for (let q = 0; q < w; q++) g.drawImage(f, q, 0, 1, h, x + q, y + Math.round(Math.sin(q * .4 - t * 4) * Math.min(1, q / 5)), 1, h); }
  function adBoards(g, y, texts, x0 = 0, x1 = W) { const C = [['#d0283a', '#ffffff'], ['#1d4fa0', '#ffffff'], ['#ffc53d', '#0b2342'], ['#f4f6fa', '#d0283a'], ['#0b2342', '#ffc53d']]; let i = 0; for (let x = x0; x < x1; x += 64, i++) { const [bgc, fc] = C[i % C.length], w = Math.min(63, x1 - x); R(g, x, y, w, 10, bgc); R(g, x, y, w, 1, mix(bgc, '#ffffff', .4)); R(g, x, y + 9, w, 1, mix(bgc, '#000000', .4)); const s = texts[i % texts.length]; let k = 1; if (textW(s, 1) <= w - 4) Tx(g, s, x + w / 2, y + 2, k, fc, null, 'c'); R(g, x + w, y, 1, 10, '#1a2030'); } R(g, x0, y + 10, x1 - x0, 2, '#2a3048'); }

  // ---------- 1. the ceremony at the ski stadium ----------
  const TIER = {
    local: { pod: [12, 9, 6], hill: { tx: 52, ty: 50, kx: 100, ky: 82, bx: 214, by: 122, gd: 18, st: 'wood' }, stand: 0, rows: 1, host: 'mayor' },
    kc: { pod: [18, 13, 9], hill: { tx: 30, ty: 30, kx: 90, ky: 72, bx: 214, by: 122, gd: 26, st: 'wood' }, stand: 3, rows: 2, host: 'mayor' },
    big: { pod: [26, 19, 13], hill: { tx: 16, ty: 14, kx: 80, ky: 62, bx: 214, by: 122, gd: 40, st: 'steel' }, stand: 6, rows: 2, host: 'suit', flags: 1, photo: 1, masts: 1 },
    ol: { pod: [26, 19, 13], hill: { tx: 16, ty: 14, kx: 80, ky: 62, bx: 214, by: 122, gd: 40, st: 'steel' }, stand: 6, rows: 2, host: 'suit', helpers: 1, flags: 1, photo: 1, masts: 1 }
  };
  function seremonia(cv, d, api) {
    const T = TIER[d.laji] || TIER.big; ST = SAA[d.saa] || SAA.paiva; const ol = d.laji === 'ol', top = d.top.slice(0, 3), kind = d.palkinto || 'medal', night = !!ST.stars || d.saa === 'ilta';
    const gy = 160, cx = 150, bw = 30, X = [cx, cx - bw, cx + bw], H3 = T.pod, baseY = r => gy - H3[r], hy = 173, seed = 11 + (d.siemen || 0);
    // background: sky, mountains, forest, the ski jump, grandstand and floodlights
    const [bg, b] = mk(W, H); sky(b, W, 120); landscape(b, W, d.maisema, 104, seed, .45, d.korkeus || 1); snowBase(b, 104); forestBand(b, W, 114, 34, seed + 2, 9, 18, .35);
    jumpHill(b, T.hill, seed);
    for (let y = T.hill.by; y < H; y++) for (let x = 0; x < W; x++) P(b, x, y, pick(ST.snow, .66 + (vn(x * .03, y * .08, seed) - .5) * .4 + (y - 122) / 54 * .2, x, y));
    if (T.stand) { const x0 = 228, n = T.stand; for (let j = 0; j < n; j++) { const y = 122 - j * 5, xs = x0 + j * 3; R(b, xs, y - 5, W - xs, 5, j % 2 ? '#3a4460' : '#465274'); R(b, xs, y - 1, W - xs, 1, '#8a94b0'); } R(b, x0 - 2, 122 - n * 5 - 3, W - x0 + 2, 3, '#2a3048'); }
    if (T.masts) { floodMast(b, 104, 122, 10, night); floodMast(b, 300, 122 - T.stand * 5, 8, night); }
    if (T.masts && night) beams(b, [[104, 12, .5], [300, 10, -.9]]);
    // spectators: on the grandstand and standing along the outrun fence
    const kit = crowdKit(30, seed + 5, .42), spots = [];
    for (let j = 0; j < T.stand; j++) for (let x = 232 + j * 3; x < W + 4; x += 7) spots.push([x + (j % 2) * 3, 121 - j * 5]);
    for (let j = 0; j < T.rows; j++) for (let x = d.laji === 'local' ? 120 : 100 + j * 3; x < (T.stand ? 232 : W + 4); x += d.laji === 'local' ? 11 : 7) spots.push([x, 129 - j * 3]);
    spots.sort((a, c) => a[1] - c[1]); const people = crowd(spots, kit, seed + 9);
    // boards along the outrun: behind the podium
    const [bd, B] = mk(W, H); const ads = String(d.mainos || 'MÄKIMATKA').split('·').map(s => s.trim()).filter(Boolean).concat(['MÄKIMATKA']); adBoards(B, 128, ads);
    // flag poles behind the podium
    const poleX = k => X[k] - 1, poleTop = k => 56 + k * 7;
    if (T.flags) for (const k of [0, 1, 2]) R(B, poleX(k), poleTop(k), 1, gy - poleTop(k), '#d8dce4');
    // the podium: wood for the Finnish cup, white with a snow cap above that
    const [pd, F] = mk(W, H), podR = d.laji === 'local' ? ['#5a3a1a', '#8a5a2e', '#b07a44', '#d8aa70', '#f0d0a0'] : ['#5a6a8a', '#8a9ab8', '#c8d4e6', '#eaf0f8', '#ffffff'];
    [1, 0, 2].forEach(r => { const x = X[r] - bw / 2, h = H3[r]; for (let j = 0; j < h; j++) for (let i = 0; i < bw; i++) { let v = .55; if (i < 2) v = .78; if (i >= bw - 3) v = .32; if (d.laji === 'local' && j % 4 === 3) v -= .2; P(F, x + i, gy - h + j, pick(podR, v, x + i, j)); } for (let i = -1; i <= bw; i++) { const dd = 2 + (hs(i, r, 3) > .7 ? 2 : 0); for (let j = 0; j < Math.min(dd, h); j++) P(F, x + i, gy - h - 1 + j, j === 0 ? '#ffffff' : '#e6f0fa'); } const k = h >= 18 ? 2 : 1; if (h >= 8) Tx(F, String(r + 1), x + bw / 2, gy - h + Math.max(3, (h - 7 * k) / 2 + 1), k, d.laji === 'local' ? '#fff0d0' : '#2a5ac8', d.laji === 'local' ? '#5a3a1a' : null, 'c'); });
    R(F, X[1] - bw / 2 - 2, gy, bw * 3 + 4, 2, mix(ST.snow[1], '#000000', .15));
    // foreground: photographers, the Olympic cauldron, framing trees
    const [ov, O] = mk(W, H); spruce(O, 4, 182, 60, 61); if (!ol) spruce(O, 316, 180, 56, 62);
    if (T.photo) [[24, 186, 'camera'], [46, 190, 'clap']].forEach(([x, y, p], i) => put(O, figure({ civil: true, coat: ['teal', 'red'][i], hat: ['yellow', 'none'][i], hair: 'brown', pose: p, sc: .9 }), x, y));
    if (ol) cauldron(O, 302, 128);
    // athletes before (down), receiving (hold) and after (two poses) the prize
    const suitOf = e => SUIT[e.maa] || ['teal', 'white'];
    // a team event (top[r].joukkue = the four names): four smaller athletes on each step, all getting the prize
    const OFF = [-10, -3, 4, 11], athT = top.some(e => e && e.joukkue && e.joukkue.length > 1) ? top.map((e, r) => [0, 1, 2, 3].map(k => { const [s, a] = suitOf(e), base = { suit: s, acc: a, helm: a === 'yellow' ? 'yellow' : 'white', sc: .74 }, got = { medal: kind === 'medal' ? PRIZE[r] : null, carry: kind !== 'medal' && k === 1 ? kind : null }, p1 = ['cheer', 'wave', 'cheer', 'wave'][k]; return [figure(Object.assign({}, base, { pose: 'down' })), figure(Object.assign({}, base, { pose: k === 1 ? 'hold' : 'down' })), figure(Object.assign({}, base, got, { pose: p1 })), figure(Object.assign({}, base, got, { pose: p1 === 'wave' ? 'wave2' : 'down' }))]; })) : null;
    const ath = top.map((e, r) => { const [s, a] = suitOf(e), base = { suit: s, acc: a, helm: a === 'yellow' ? 'yellow' : 'white' }, got = { carry: kind === 'medal' ? null : kind, medal: kind === 'medal' ? PRIZE[r] : null }; const p1 = r ? 'wave' : kind === 'trophy' ? 'trophy' : kind === 'medal' ? 'cheer' : 'wave'; return [figure(Object.assign({}, base, { pose: 'down' })), figure(Object.assign({}, base, { pose: 'hold' })), figure(Object.assign({}, base, got, { pose: p1, big: !r })), figure(Object.assign({}, base, got, { pose: p1 === 'wave' ? 'wave2' : p1, big: !r }))]; });
    // the host: walking (empty or carrying), raising the prize to the athlete
    const hostK = T.host === 'mayor' ? { host: 'dark', chain: 1 } : { host: 'dark', hair: 'hair' };
    const hostWalk = [0, 1, 2].map(st => figure(Object.assign({}, hostK, { step: st, pose: 'down' }))), hostHold = [0, 1, 2].map(st => figure(Object.assign({}, hostK, { step: st, pose: 'hold' }))), hostUp = figure(Object.assign({}, hostK, { pose: 'up' }));
    const HX = { 2: 252, 1: 268, 0: 284 }, helpF = T.helpers ? figure({ host: 'cream', hair: 'hair', pose: 'hold', cushion: 1 }) : null;
    // timeline: walk to the athlete (in the Olympics first to the helper under the flame), hand the prize over, next
    const seg = []; let x = ol ? 236 : W + 16, t = .6; const walk = (to, carry) => { const dur = Math.abs(to - x) / 38; seg.push({ k: 'walk', x0: x, x1: to, t0: t, t1: t + dur, carry }); t += dur; x = to; };
    for (const r of [2, 1, 0].filter(r => top[r])) { if (ol) { walk(HX[r] - 14, null); seg.push({ k: 'pick', x, t0: t, t1: t + .7, r }); t += .7; } walk(X[r] + 11, r); seg.push({ k: 'give', x, t0: t, t1: t + 1.5, r }); t += 1.5; }
    walk(ol ? 236 : 222, null); seg.push({ k: 'stand', x, t0: t, t1: 1e9 });
    const giveT = r => { const s = seg.find(q => q.k === 'give' && q.r === r); return s ? s.t0 + .65 * (s.t1 - s.t0) : 1e9; }, pickT = r => { const s = seg.find(q => q.k === 'pick' && q.r === r); return s ? s.t0 : -1; };
    const tGold = giveT(0) + .4, tFlags = tGold + .6;
    const conf = Array.from({ length: 70 }, (_, i) => { const r = rng(i + 5); return { x: r() * W, y: r() * H, v: 18 + r() * 26, p: r() * 6, c: ['#ffc53d', '#e63946', '#58d060', '#9acaff', '#ffffff', '#f488b4'][(r() * 6) | 0] }; });
    const sc = run(cv, (g, tt) => {
      const cheer = tt > tGold; g.drawImage(bg, 0, 0);
      if (ol && tt > 1) fireworks(g, tt, 3, 3, 30);
      drawCrowd(g, people, tt, cheer); g.drawImage(bd, 0, 0);
      if (T.flags) [1, 0, 2].forEach(k => { const e = top[k]; if (!e) return; const y = Math.round(lerp(gy - H3[k] - 16, poleTop(k), sm((tt - tFlags - k * .1) / 2.6))); flagStrip(g, api, e.maa, poleX(k) + 1, y, tt); });
      g.drawImage(pd, 0, 0);
      // athletes
      [1, 0, 2].forEach(r => { if (!top[r]) return; const gt = giveT(r), fi = k => tt < gt - .5 ? 0 : tt < gt ? 1 : Math.floor(tt * (r ? 1.1 : 2) + r + k) % 3 ? 2 : 3, hop = k => r === 0 && cheer ? Math.round(Math.abs(Math.sin(tt * 5 + k)) * 2) : 0;
        if (athT) athT[r].forEach((F4, k) => put(g, F4[fi(k)], X[r] + OFF[k], baseY(r) - hop(k))); else put(g, ath[r][fi(0)], X[r], baseY(r) - hop(0)); });
      // helpers under the flame, each holding a medal until the host takes it
      if (helpF) for (const r of [2, 1, 0]) { put(g, helpF, HX[r], hy - 1); if (top[r] && tt < pickT(r) + .2) medalAt(g, HX[r], hy - 33, PRIZE[r]); }
      // host and the prize in hand
      const s = seg.find(q => tt < q.t1) || seg[seg.length - 1]; let hx = s.x, fig, prize = null;
      if (s.k === 'walk') { const u = Math.max(0, (tt - s.t0) / (s.t1 - s.t0)); hx = lerp(s.x0, s.x1, u); const st = tt < s.t0 ? 0 : 1 + (Math.floor(tt * 7) % 2); fig = (s.carry != null ? hostHold : hostWalk)[st]; if (s.carry != null) prize = [s.carry, hx, hy - 30]; }
      else if (s.k === 'pick') { fig = hostHold[0]; const u = sm((tt - s.t0) / .5); prize = [s.r, lerp(HX[s.r], hx, u), hy - 33 + 3 * u]; }
      else if (s.k === 'give') { const u = (tt - s.t0) / (s.t1 - s.t0); fig = u > .12 && u < .75 ? hostUp : hostHold[0]; const hand = [hx - 9, hy - 51], hold = [hx, hy - 30], ath2 = [X[s.r], baseY(s.r) - 30]; if (u < .12) prize = [s.r, ...hold]; else if (u < .3) { const q = sm((u - .12) / .18); prize = [s.r, lerp(hold[0], hand[0], q), lerp(hold[1], hand[1], q)]; } else if (u < .65) { const q = sm((u - .3) / .35); prize = [s.r, lerp(hand[0], ath2[0], q), lerp(hand[1], ath2[1], q)]; } }
      else fig = hostWalk[0];
      put(g, fig, hx, hy); if (prize) prizeAt(g, kind, prize[0], prize[1], prize[2]);
      g.drawImage(ov, 0, 0); if (ol) flame(g, 302, 122, tt);
      if (T.photo && Math.floor(tt * 6) % 7 === 0) { const fx = 24, fy = 158; R(g, fx - 2, fy, 5, 5, '#ffffff'); R(g, fx - 4, fy + 2, 9, 1, '#ffffff'); R(g, fx, fy - 2, 1, 9, '#ffffff'); }
      if (cheer && T.flags) for (const c of conf) { const y = (c.y + (tt - tGold) * c.v) % H, xx = c.x + Math.sin(tt * 3 + c.p) * 3; R(g, xx, y, 1 + (c.p > 3), 2 - (c.p > 3), c.c); }
      if (ST.snowfall) snowfall(g, tt, 90, 4);
    });
    sc.lippuAika = T.flags ? tFlags : null; return sc;
  }

  // ---------- 2. moving up: a jump seen from the stands, then the newspaper, the national team vest or the Olympic team ----------
  function vaihe(cv, d, api) {
    const to = d.kohde; ST = SAA[d.saa && SAA[d.saa] ? d.saa : to === 'k' ? 'paiva' : to === 'w' ? 'lumisade' : 'ilta']; // the jump is seen at the venue where the promotion was won
    const nimi = (d.nimi || 'Nuori lupaus').toUpperCase(), suit = ['blue', 'white'];
    const o = { tx: -40, ty: -30, kx: 26, ky: 50, bx: 236, by: 128, gd: 20, st: 'steel' };
    const [bg, b] = mk(W, H); sky(b, W, 118); landscape(b, W, d.maisema || (to === 'w' ? 'alpit' : 'tunturi'), 100, 41, .45, d.korkeus || 1); snowBase(b, 100); forestBand(b, W, 112, 30, 9, 9, 18, .35); jumpHill(b, o, 5);
    for (let y = o.by; y < H; y++) for (let x = 0; x < W; x++) P(b, x, y, pick(ST.snow, .66 + (vn(x * .03, y * .08, 7) - .5) * .4, x, y));
    adBoards(b, 134, ['MÄKIMATKA', d.kisa || 'SUOMEN CUP', 'HOPPAA!']);
    // spectators seen from behind in the stands below us
    const backs = Array.from({ length: 16 }, (_, i) => { const r = rng(i + 70); return { x: 8 + i * 20 + (r() - .5) * 8, y: 160 + r() * 10, c: COATS[(r() * COATS.length) | 0], h: HATS[(r() * HATS.length) | 0], hair: HAIRS[(r() * HAIRS.length) | 0], ph: r() * 6, sp: 4 + r() * 3 }; });
    const back = (g, p, t, cheer) => { const up = cheer && Math.sin(t * p.sp + p.ph) > -.2, y = p.y - (cheer && Math.sin(t * p.sp * 2 + p.ph) > 0 ? 1 : 0); caps(g, p.x - 7, y + 12, p.x + 7, y + 12, 7, 7, RP[p.c]); if (up) { caps(g, p.x - 7, y + 6, p.x - 10, y - 8, 2, 2, RP[p.c]); caps(g, p.x + 7, y + 6, p.x + 10, y - 8, 2, 2, RP[p.c]); sphere(g, p.x - 10, y - 9, 2, RP.skin); sphere(g, p.x + 10, y - 9, 2, RP.skin); } sphere(g, p.x, y, 5, p.h === 'none' ? RP[p.hair] : RP[p.h]); if (p.h !== 'none') sphere(g, p.x, y - 5, 1.4, RP.white); };
    // the jump: flight from the take-off down to the landing, then gliding out and waving
    const JS = .27; // size of the jumper: far away, smaller than the trees behind the hill
    const T0 = .4, T1 = 2.9, path = u => { const x = o.kx + 4 + (o.kx + (o.bx - o.kx) * .74 - o.kx - 4) * u, hgt = 18 * Math.pow(Math.sin(Math.PI * Math.min(1, u * .98 + .02)), .7) * (1 - u * .15); return [x, hillY(o, x) - hgt - 2]; };
    const xLand = path(1)[0], fly = {}, ang = x => Math.atan2(hillY(o, x + 2) - hillY(o, x - 2), 4);
    const flyAt = u => { const [x, y] = path(u), [x2, y2] = path(Math.min(1, u + .02)), a = Math.atan2(y2 - y, x2 - x) - .12, k = Math.round(a * 20); return fly[k] || (fly[k] = skier({ pose: 'fly', ang: k / 20, suit: suit[0], acc: suit[1], sc: JS })); };
    const tel = {}, telAt = (p, x) => { const k = p + Math.round(ang(x) * 20); return tel[k] || (tel[k] = skier({ pose: p, ang: Math.round(ang(x) * 20) / 20, suit: suit[0], acc: suit[1], sc: JS })); };
    const slide = t => { const u = sm((t - T1) / 2.2); return lerp(xLand, 292, u); };
    const draw = (g, t) => {
      g.drawImage(bg, 0, 0); const landed = t >= T1;
      if (t >= T0 && !landed) { const u = (t - T0) / (T1 - T0), [x, y] = path(u); putS(g, flyAt(u), x, y); for (let i = 1; i < 5; i++) { const [px, py] = path(Math.max(0, u - i * .04)); P(g, px - 4, py - 2, '#ffffff'); } }
      if (landed) { const x = slide(t), y = hillY(o, x) - 1, p = t < T1 + .9 ? 'tel' : t > T1 + 1.8 ? 'wave' : 'glide'; putS(g, telAt(p, x), x, y); if (t < T1 + 1) for (let i = 0; i < 12; i++) { const q = (t - T1) * 1.2, r2 = hs(i, 3); P(g, x - 5 - q * 9 * r2, y - 1 - Math.sin(r2 * 3) * 4 * q + q * q * 4, '#ffffff'); } }
      for (const p of backs) back(g, p, t, landed);
    };
    // the photo for the paper: the same jump mid-flight, black and white
    const [ph, PH] = mk(W, H); draw(PH, T0 + (T1 - T0) * .45); const [x0, y0] = path(.45), photo = (() => { const w = 96, h = 60, [c, q] = mk(w, h), cw = w / 2, chh = h / 2, sd = PH.getImageData(Math.round(x0 - cw * .5), Math.round(y0 - chh * .55), cw, chh).data, src = new Uint8ClampedArray(w * h * 4); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (y * w + x) * 4, j = ((y >> 1) * cw + (x >> 1)) * 4; for (let k = 0; k < 4; k++) src[i + k] = sd[j + k]; } const ink = ['#1a1a1a', '#5a5a56', '#9a9890', '#d8d4c8']; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (y * w + x) * 4, l = (src[i] * .3 + src[i + 1] * .59 + src[i + 2] * .11) / 255; P(q, x, y, ink[Math.max(0, Math.min(3, Math.floor(l * 3.2 + bay(x, y) - .3)))]); } return c; })();
    // the newspaper page
    const paper = (() => { const w = 232, h = 150, [c, q] = mk(w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) P(q, x, y, vn(x * .2, y * .2, 3) > .72 ? '#e2dac4' : '#eee8d6'); R(q, 0, 0, w, 1, '#c8bea4'); R(q, 0, h - 1, w, 1, '#a89e84'); R(q, w - 1, 0, 1, h, '#a89e84');
      Tx(q, 'MÄKISANOMAT', w / 2, 6, 2, '#141414', null, 'c'); R(q, 8, 23, w - 16, 1, '#141414'); Tx(q, `KAUSI ${d.kausi || 1} · URHEILU · 2 MK`, w / 2, 26, 1, '#4a4a46', null, 'c'); R(q, 8, 35, w - 16, 1, '#141414');
      const head = to === 'ol' ? `${nimi} OLYMPIA- JOUKKUEESEEN!` : to === 'w' ? `${nimi} MAAJOUKKUEESEEN!` : `${nimi} NOUSEE KONTINENTAL CUPIIN!`; let y = 40; for (const line of wrap(head, w - 16, 2)) { Tx(q, line, 8, y, 2, '#141414', null); y += 17; }
      y += 2; R(q, 8, y - 1, 100, 64, '#141414'); q.drawImage(photo, 10, y + 1); Tx(q, 'HYPPY, JOKA RATKAISI.', 10, y + 66, 1, '#4a4a46', null);
      for (let k = 0; k < 9; k++) for (let col = 0; col < 2; col++) { const lx = 116 + col * 56, ly = y + k * 7; if (ly > h - 8) continue; R(q, lx, ly, 50 - ((k * 7 + col * 3) % 5) * 5 * (k % 3 === 2), 2, '#8a8478'); }
      return c; })();
    // the national team vest: the coach walks up and hands it over
    const [cu, CU] = mk(W, H); sky(CU, W, 110); landscape(CU, W, 'alpit', 96, 77); forestBand(CU, W, 108, 30, 4, 10, 18, .3); for (let y = 108; y < H; y++) for (let x = 0; x < W; x++) P(CU, x, y, pick(ST.snow, .66 + (vn(x * .03, y * .08, 9) - .5) * .4, x, y));
    const ck = crowdKit(16, 21, .5), cp = crowd(Array.from({ length: 36 }, (_, i) => [6 + (i % 18) * 18 + (i >= 18 ? 9 : 0), i >= 18 ? 122 : 116]), ck, 5); adBoards(CU, 120, ['SUOMEN MAAJOUKKUE', 'MÄKIMATKA', 'MAAILMANCUP']);
    const jA = figure({ suit: 'blue', acc: 'white', pose: 'down', sc: 1.25 }), jHold = figure({ suit: 'blue', acc: 'white', pose: 'hold', sc: 1.25 }), jB = figure({ suit: 'blue', acc: 'white', bib: 1, pose: 'cheer', sc: 1.25 }), jC = figure({ suit: 'blue', acc: 'white', bib: 1, pose: 'wave', sc: 1.25 });
    const coach = [0, 1, 2].map(st => figure({ civil: true, coat: 'blue', hat: 'white', pants: 'dark', pose: 'hold', vest: 1, step: st, sc: 1.25 })), coachE = figure({ civil: true, coat: 'blue', hat: 'white', pants: 'dark', pose: 'clap', sc: 1.25 });
    const C0 = 5.0, END = to === 'w' ? 12.2 : 11.2; let done = false;
    const h = run(cv, (g, t) => {
      if (to === 'w' && t >= C0) { // close-up: the vest
        const u = t - C0; g.drawImage(cu, 0, 0); drawCrowd(g, cp, t, u > 3.2);
        const cxp = lerp(360, 196, sm(u / 2.4)), gave = u > 3.0; put(g, gave ? (u > 3.4 ? (Math.floor(u * 2) % 2 ? jB : jC) : jB) : u > 2.4 ? jHold : jA, 130, 168);
        put(g, gave ? coachE : coach[u < 2.4 ? 1 + (Math.floor(u * 7) % 2) : 0], cxp, 170);
        if (u > 2.4 && !gave) { const q = sm((u - 2.4) / .6); for (let y = 0; y < 11; y++) for (let x = 0; x < 13; x++) P(g, lerp(cxp - 6, 124, q) + x, lerp(126, 118, q) + y, (y === 4 || y === 5 || x === 4) ? '#1d4fa0' : '#f4f6fa'); }
        if (u > 3.0 && u < 3.25) { g.fillStyle = 'rgba(255,255,255,.6)'; g.fillRect(0, 0, W, H); }
        if (u > 3.2) { const q = sm((u - 3.2) / .5); Tx(g, 'MAAJOUKKUEESEEN!', W / 2, Math.round(lerp(-30, 12, q)), 3, GOLDTXT, '#3a1a00', 'c'); Tx(g, 'SUOMEN MAAJOUKKUE · MAAILMANCUP', W / 2, Math.round(lerp(-10, 38, q)), 1, '#ffffff', '#0b2342', 'c'); }
        if (u < .25) { g.fillStyle = `rgba(255,255,255,${1 - u / .25})`; g.fillRect(0, 0, W, H); }
      } else {
        draw(g, Math.min(t, C0)); if (t < .3) { g.fillStyle = `rgba(0,0,0,${1 - t / .3})`; g.fillRect(0, 0, W, H); }
        if (to !== 'w' && t > C0) { const u = t - C0; g.fillStyle = `rgba(8,16,34,${Math.min(.6, u)})`; g.fillRect(0, 0, W, H); const y = Math.round(lerp(H + 4, 14, sm(u / .7))) + (u > .7 && u < .9 ? -2 : 0); R(g, 46, y + 3, 232, 150, 'rgba(0,0,0,.35)'); g.drawImage(paper, 44, y);  }
      }
      if (t > END && !done) { done = true; if (d.valmis) setTimeout(d.valmis, 0); }
    });
    return h;
  }

  // ---------- 3. the credits after an Olympic win ----------
  function lopputekstit(cv, d, api) {
    ST = SAA.yo; const [bg, b] = mk(W, H); sky(b, W, 140);
    for (let x = 0; x < W; x++) { const c = 44 + 12 * Math.sin(x * .025) + 7 * Math.sin(x * .07 + 1); for (let j = 0; j < 44; j++) { const f = 1 - j / 44; if (f * .7 * (.6 + .4 * Math.sin(x * .11)) > bay(x, c - j + 26)) P(b, x, c - j + 26, j < 10 ? '#7af0b0' : j < 28 ? '#2ac08a' : '#7a5ad0'); } }
    landscape(b, W, 'tunturi', 140, 31, .2); forestBand(b, W, 146, 26, 9, 12, 22, .2); snowGround(b, W, 146, 2);
    cauldron(b, 112, 100); light(b, (x, y) => .7 * (1 - Math.hypot(x - 112, (y - 84) * 1.2) / 70), '#ff9a40');
    const hero = [figure({ suit: 'blue', acc: 'white', pose: 'cheer', medal: 'gold', sc: 1.6 }), figure({ suit: 'blue', acc: 'white', pose: 'wave', medal: 'gold', sc: 1.6 })];
    const B1 = '#9acaff', WH = '#ffffff';
    const lines = [['MÄKIMATKA', 3, GOLDTXT], ['', 6], ['OLYMPIAVOITTAJA', 2, WH], [d.sankari || 'Sinä', 2, '#ffd84a'], ['', 8], ['URA', 1, B1], [`${d.voitot || 0} voittoa`, 1, WH], [`${d.pallit || 0} palkintopallia`, 1, WH], ['', 6], ['KISAPAIKAT', 1, B1], ...(d.paikat || []).map(p => [p, 1, WH]), ['', 6], ['RIVAALI', 1, B1], [d.rivaali || '–', 1, WH], ['', 6], ['VALMENTAJA', 1, B1], ['Kari Keula', 1, WH], ['', 6], ['TUOMARIT', 1, B1], ['Viisi tarkkaa silmää', 1, WH], ['', 6], ['MUSIIKKI', 1, B1], ['Porilaisten marssi', 1, WH], ['', 14], ['PELIN TEKIJÄ', 1, B1], ['Juhani Kerminen', 2, '#ffd84a'], ['', 24], ['KIITOS PELAAMISESTA!', 2, GOLDTXT]];
    const hTot = lines.reduce((a, l) => a + (l[0] ? wrap(l[0], 164, l[1]).length * (l[1] * 7 + 6) : l[1]), 0) + 10, [col, C] = mk(170, hTot); let y = 2; for (const [s, k, f] of lines) { if (!s) { y += k; continue; } for (const ln of wrap(s, 164, k)) { Tx(C, ln, 85, y, k, f, '#0b1430', 'c'); y += k * 7 + 6; } }
    const speed = 11;
    return run(cv, (g, t) => {
      g.drawImage(bg, 0, 0); flame(g, 112, 94, t); fireworks(g, t, 9, 2);
      put(g, hero[Math.floor(t * 1.5) % 2], 56, 170);
      const off = Math.round(H - t * speed); g.drawImage(col, 145, Math.max(off, Math.min(8, H - hTot)));
    });
  }

  window.KOHTAUKSET = { versio: 2, seremonia, vaihe, lopputekstit };
})();
