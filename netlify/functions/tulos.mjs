// Kaverikisan tulospalvelu Netlifyssä (sama rajapinta kuin tools/palvelin.py:ssä): GET /api/tulos?k=KOODI ja POST /api/tulos { k, e }.
// Tulokset tallennetaan Netlify Blobs -varastoon "turnaukset", yksi avain turnauskoodia kohden.
import { getStore } from '@netlify/blobs';

const CODE = /^[0-9A-Z]{6,24}$/, MAXE = 60;
const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' } });
const tot = e => e.r.reduce((a, x) => a + x[1], 0);
const clean = e => ({
  id: String(e.id || '').slice(0, 16), n: String(e.n || '?').slice(0, 14),
  r: (Array.isArray(e.r) ? e.r : []).slice(0, 12).filter(x => Array.isArray(x) && x.length >= 3).map(x => [+x[0] || 0, +x[1] || 0, x[2] ? 1 : 0]),
  g: (Array.isArray(e.g) ? e.g : []).slice(0, 12).filter(Array.isArray).map(a => a.slice(0, 400).map(v => Math.round(+v) || 0))
});

export default async req => {
  const store = getStore('turnaukset');
  if (req.method === 'GET') {
    const k = new URL(req.url).searchParams.get('k') || '';
    if (!CODE.test(k)) return json({ e: [] }, 400);
    return json((await store.get(k, { type: 'json' })) || { e: [] });
  }
  if (req.method === 'POST') {
    const body = await req.text(); if (body.length > 80000) return json({ virhe: 'liian suuri' }, 413);
    let k, e; try { const o = JSON.parse(body); k = String(o.k || ''); e = clean(o.e || {}); } catch { return json({ virhe: 'virheellinen' }, 400); }
    if (!CODE.test(k) || !e.id) return json({ virhe: 'virheellinen' }, 400);
    const d = (await store.get(k, { type: 'json' })) || { e: [] }, old = d.e.find(x => x.id === e.id);
    if (!old) d.e.push(e); else if (tot(e) >= tot(old)) d.e[d.e.indexOf(old)] = e; else old.n = e.n; // sama laite: paras tulos jää voimaan
    d.e = d.e.sort((a, b) => tot(b) - tot(a)).slice(0, MAXE);
    await store.setJSON(k, d);
    return json(d);
  }
  return json({ virhe: 'ei tuettu' }, 405);
};
export const config = { path: '/api/tulos' };
