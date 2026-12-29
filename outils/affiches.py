"""Images d'attente de l'accueil (img/accueil) : le corps de la première scène, homme et femme, nuit et jour, téléphone et ordinateur.
Usage : python3 outils/affiches.py    (récrit aussi AFFICHES dans js/accueil.js)"""
import os, io, json, base64, threading, http.server, functools, re
from playwright.sync_api import sync_playwright
from PIL import Image
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); os.makedirs(R + '/img/accueil', exist_ok=True); F = R + '/js/accueil.js'; A = {}
http.server.SimpleHTTPRequestHandler.log_message = lambda *a: None
s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(http.server.SimpleHTTPRequestHandler, directory=R)); threading.Thread(target=s.serve_forever, daemon=True).start()
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    for ta, w, h, d in (('tel', 390, 844, 2), ('bur', 1440, 900, 1.25)):
        for sx in 'hf':
            for mo in ('nuit', 'jour'):
                c = b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=d); c.add_init_script('localStorage.setItem("atlas.reglages",%s)' % json.dumps(json.dumps({'corps': sx, 'mode': mo})))
                g = c.new_page(); g.set_default_timeout(100000); g.goto(f'http://127.0.0.1:{s.server_port}/index.html#accueil'); g.wait_for_selector('.g-acteur.vivant', state='attached'); g.wait_for_timeout(800)
                r = g.evaluate('ATLAS.Film.affiche()'); n = f'{sx}-{mo}-{ta}'; im = Image.open(io.BytesIO(base64.b64decode(r.pop('url').split(',')[1]))).convert('RGBA'); im = im.resize((round(r['w'] * d), round(r['h'] * d)), Image.LANCZOS)
                for q in (86, 80, 74, 68, 62, 56, 50):
                    im.save(f'{R}/img/accueil/{n}.webp', quality=q, method=6, alpha_quality=90)
                    if os.path.getsize(f'{R}/img/accueil/{n}.webp') < 60000: break
                A[n] = r; print(n, im.size, q, os.path.getsize(f'{R}/img/accueil/{n}.webp'), r, flush=True); c.close()
    b.close()
t = open(F, encoding='utf-8').read(); t = re.sub(r'var AFFICHES = \{.*\};', 'var AFFICHES = ' + re.sub(r'"([a-z])":', r'\1:', json.dumps(A)) + ';', t, count=1); open(F, 'w', encoding='utf-8').write(t)
