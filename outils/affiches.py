"""Images fixes de l'accueil (img/accueil) : le corps de chaque scène du film, homme et femme, nuit et jour. Une seule image par scène sert au téléphone et à l'ordinateur.
Usage : python3 outils/affiches.py    (récrit aussi AFFICHES dans js/accueil.js)"""
import os, io, glob, json, base64, threading, http.server, functools, re
from playwright.sync_api import sync_playwright
from PIL import Image
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); D = R + '/img/accueil'; os.makedirs(D, exist_ok=True); F = R + '/js/accueil.js'; A = {}
for f in glob.glob(D + '/*.webp'): os.remove(f)
http.server.SimpleHTTPRequestHandler.log_message = lambda *a: None
s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(http.server.SimpleHTTPRequestHandler, directory=R)); threading.Thread(target=s.serve_forever, daemon=True).start()
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    for sx in 'hf':
        for mo in ('nuit', 'jour'):
            c = b.new_context(viewport={'width': 800, 'height': 1000}, device_scale_factor=1.5, service_workers='block'); c.add_init_script('localStorage.setItem("atlas.reglages",%s)' % json.dumps(json.dumps({'corps': sx, 'mode': mo})))
            g = c.new_page(); g.set_default_timeout(100000); g.goto(f'http://127.0.0.1:{s.server_port}/index.html#accueil'); g.wait_for_selector('.g-acteur.vivant', state='attached'); g.wait_for_timeout(1200)
            for k in range(g.evaluate('ATLAS.Film.n')):
                r = g.evaluate('k => ATLAS.Film.affiche(k)', k); n = r.pop('nom'); im = Image.open(io.BytesIO(base64.b64decode(r.pop('url').split(',')[1]))).convert('RGBA'); L = 860
                if max(im.size) > L: im.thumbnail((L, L), Image.LANCZOS)
                for q in (82, 76, 70, 64, 58, 50, 42):
                    im.save(f'{D}/{n}.webp', quality=q, method=6, alpha_quality=80)
                    if os.path.getsize(f'{D}/{n}.webp') < 42000: break
                A[n] = r; print(n, im.size, q, os.path.getsize(f'{D}/{n}.webp'), r, flush=True)
            c.close()
    b.close()
t = open(F, encoding='utf-8').read(); t = re.sub(r'var AFFICHES = \{.*\};', lambda m: 'var AFFICHES = ' + re.sub(r'"([a-z])":', r'\1:', json.dumps(A)) + ';', t, count=1); open(F, 'w', encoding='utf-8').write(t)
