# Paikallinen palvelin puhelintestaukseen: kuin python -m http.server, mutta selain ei käytä vanhoja tiedostoja välimuistista.
import http.server, sys
class H(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header('Cache-Control', 'no-cache, must-revalidate'); super().end_headers()
http.server.ThreadingHTTPServer(('0.0.0.0', int(sys.argv[1]) if len(sys.argv) > 1 else 8000), H).serve_forever()
