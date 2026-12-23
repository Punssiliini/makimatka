# Paikallinen palvelin puhelintestaukseen: kuin python -m http.server, mutta selain ei käytä vanhoja tiedostoja välimuistista.
# Lisäksi kaverikisan tulospalvelu /api/tulos (sama kuin Netlifyssä netlify/functions/tulos.mjs): tulokset tallentuvat kansioon tools/turnaukset/.
import http.server, sys, json, re, pathlib, threading, urllib.parse
DIR = pathlib.Path(__file__).resolve().parent / 'turnaukset'
LOCK = threading.Lock()
CODE = re.compile(r'^[0-9A-Z]{6,30}$')
MAXE = 60  # tuloksia turnausta kohden

def load(k):
    f = DIR / (k + '.json')
    try: return json.loads(f.read_text(encoding='utf8'))
    except Exception: return {'e': []}

def clean(e):
    # vain tunnetut kentät, järkevät koot
    r = [[float(x[0]), float(x[1]), 1 if x[2] else 0] for x in (e.get('r') or [])[:20] if isinstance(x, list) and len(x) >= 3]
    g = [[int(v) for v in a][:400] for a in (e.get('g') or [])[:20] if isinstance(a, list)]
    return {'id': str(e.get('id', ''))[:16], 'n': str(e.get('n', '?'))[:14], 'r': r, 'g': g}

def tot(e): return sum(x[1] for x in e['r'])

class H(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header('Cache-Control', 'no-cache, must-revalidate'); super().end_headers()
    def send_json(self, o, code=200):
        b = json.dumps(o, ensure_ascii=False).encode('utf8')
        self.send_response(code); self.send_header('Content-Type', 'application/json; charset=utf-8'); self.send_header('Content-Length', str(len(b))); self.end_headers(); self.wfile.write(b)
    def do_GET(self):
        u = urllib.parse.urlparse(self.path)
        if u.path.rstrip('/').endswith('/api/tulos'):
            k = (urllib.parse.parse_qs(u.query).get('k') or [''])[0]
            if not CODE.match(k): return self.send_json({'e': []}, 400)
            with LOCK: return self.send_json(load(k))
        return super().do_GET()
    def do_POST(self):
        u = urllib.parse.urlparse(self.path)
        if not u.path.rstrip('/').endswith('/api/tulos'): return self.send_json({'virhe': 'ei löydy'}, 404)
        n = int(self.headers.get('Content-Length') or 0)
        if n > 80000: return self.send_json({'virhe': 'liian suuri'}, 413)
        try:
            o = json.loads(self.rfile.read(n)); k = str(o.get('k', '')); e = clean(o.get('e') or {})
        except Exception: return self.send_json({'virhe': 'virheellinen'}, 400)
        if not CODE.match(k) or not e['id']: return self.send_json({'virhe': 'virheellinen'}, 400)
        with LOCK:
            d = load(k); old = next((x for x in d['e'] if x['id'] == e['id']), None)
            # sama laite: paras tulos jää voimaan, nimi päivittyy
            if old is None: d['e'].append(e)
            elif tot(e) >= tot(old): d['e'][d['e'].index(old)] = e
            else: old['n'] = e['n']
            d['e'] = sorted(d['e'], key=tot, reverse=True)[:MAXE]
            DIR.mkdir(exist_ok=True); (DIR / (k + '.json')).write_text(json.dumps(d, ensure_ascii=False), encoding='utf8')
        return self.send_json(d)

http.server.ThreadingHTTPServer(('0.0.0.0', int(sys.argv[1]) if len(sys.argv) > 1 else 8000), H).serve_forever()
