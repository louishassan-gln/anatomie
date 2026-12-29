"""Fabrique les images du site depuis le corps 3D : gestes (bandes de 8 images), cartes du corps, planches par région.
Usage : python3 outils/rendre.py [gestes|carte1|carte2|planches] [f]   (f : morphologie féminine)   options : id id…"""
import sys, os, json, base64, threading, http.server, functools
from playwright.sync_api import sync_playwright
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
quoi = sys.argv[1]; fem = 'f' in sys.argv[2:]; ids = [a for a in sys.argv[2:] if a != 'f']; suf = '-f' if fem else ''
H = functools.partial(http.server.SimpleHTTPRequestHandler, directory=R); http.server.SimpleHTTPRequestHandler.log_message = lambda *a: None
s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), H); threading.Thread(target=s.serve_forever, daemon=True).start()
def ecrire(p, u): open(p, 'wb').write(base64.b64decode(u.split(',')[1]))
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    pg = b.new_page(viewport={'width': 700, 'height': 700}); pg.set_default_timeout(600000); pg.on('pageerror', lambda e: print('E', e))
    pg.goto(f'http://127.0.0.1:{s.server_port}/outils/rendu.html' + '?' + quoi + ('&blocs' if quoi in ('gestes', 'carte1') else '') + ('&f' if fem else '')); pg.evaluate('window.pret')
    if quoi == 'gestes':
        os.makedirs(R + '/img/gestes', exist_ok=True)
        for i in ids or pg.evaluate('Object.keys(ATLAS.GESTES)'):
            ecrire(f'{R}/img/gestes/{i}{suf}.webp', pg.evaluate(f"sprite('{i}',8,340,.8)"))
            print(i, flush=True)
    elif quoi in ('carte1', 'carte2'):
        # carte1 : le corps dessiné (surface) ; carte2 : l'anatomie complète sous la surface. Les deux partagent js/carte.js.
        import io; from PIL import Image
        os.makedirs(R + '/img/carte', exist_ok=True); W, H = 640, 1252; c = int(quoi[-1]); f = f'{R}/js/carte{suf}.js'
        mus = json.loads(open(R + '/outils/muscles.json').read()); pg.evaluate('m=>{MUS=m}', mus)
        t = open(f).read() if os.path.exists(f) else ''; D = json.loads(t[t.index('={') + 1:t.rindex(';')]) if '.CARTE' in t and '={' in t else {'im': {}}
        for v in ('face', 'dos'):
            n = f"{v}{suf}-{c}"
            ecrire(f'{R}/img/carte/{n}.webp', pg.evaluate(f"carte('{v}',{c},{W},{H},0)")); ecrire(f'{R}/img/carte/{n}r.webp', pg.evaluate(f"carte('{v}',{c},{W},{H},1)"))
            u = pg.evaluate(f"carteId('{v}',{c},{W},{H})"); im = Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).convert('L'); bf = io.BytesIO(); im.save(bf, 'PNG', compress_level=9); D['im'][f'{v}-{c}'] = 'data:image/png;base64,' + base64.b64encode(bf.getvalue()).decode(); print(n, sorted({mus[x[1] - 1] for x in im.getcolors() if 0 < x[1] < 255}), flush=True)
        if c == 1: D['cel'] = pg.evaluate("()=>{var r={};D.meta.els.forEach(e=>{if(e.a&&e.g){r[e.g]=r[e.g]||[];if(r[e.g].indexOf(e.a)<0)r[e.g].push(e.a)}});return r}")
        D.update({'W': W, 'H': H, 'ids': mus}); open(f, 'w').write('(window.ATLAS=window.ATLAS||{}).CARTE' + ('F' if fem else '') + '=' + json.dumps(D) + ';\n')
    else:
        os.makedirs(R + '/img/planches', exist_ok=True); L = {}
        f = f'{R}/js/reperes{suf}.js'
        fini = pg.evaluate('ATLAS.PLANCHES.map(p=>[p.id,p.c2,!!p.bl])')
        # La surface vient du corps dessiné (« fus »), le dessous et les mains de l'anatomie complète.
        for fus in (1, 0):
            pg.goto(f'http://127.0.0.1:{s.server_port}/outils/rendu.html?planches' + ('&fus' if fus else '') + ('&f' if fem else '')); pg.evaluate('window.pret')
            for i, c2, bl in fini:
                if ids and i not in ids: continue
                for c in (1, c2):
                    if (c == 1 and bl) != bool(fus): continue
                    for grp in (0, 1):
                        r = pg.evaluate(f"planche('{i}',{{c:{c},grp:{grp},w:1240,h:1860,k:.7}})")
                        ecrire(f"{R}/img/planches/{i}{suf}-{1 if c == 1 else 2}{'g' if grp else ''}.webp", r['u'])
                        if not grp: L.setdefault(i, {})[1 if c == 1 else 2] = r['l']
                    print(i, c, flush=True)
        if not ids: open(f, 'w').write('(window.ATLAS=window.ATLAS||{}).REPERES' + ('F' if fem else '') + '=' + json.dumps(L, ensure_ascii=False, separators=(',', ':')) + ';\n')
    b.close()
