"""Prépare le hors-ligne (sw.js) et publie le site sur GitHub Pages.

    python3 outils/publier.py                 sw.js, copie dans le dépôt, commit et envoi
    python3 outils/publier.py --local         sw.js seulement
    python3 outils/publier.py --depot DOSSIER [--sans-envoi]  "message"

Le dépôt est cherché dans le dossier du projet (n'importe quel clone de louishassan-gln/anatomie), sinon dans
~/Library/Caches/anatomie-github. Les fichiers de l'ancienne version (ancien.html, 3d/ombres, voix) y restent."""
import os, sys, json, hashlib, shutil, subprocess, datetime
ICI = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DEPOT = "https://github.com/louishassan-gln/anatomie.git"
arg = sys.argv[1:]; msg = next((a for i, a in enumerate(arg) if not a.startswith("--") and (i == 0 or arg[i - 1] != "--depot")), None)

def liste(*dossiers):
    r = []
    for d in dossiers:
        for b, _, fs in os.walk(os.path.join(ICI, d)):
            r += [os.path.relpath(os.path.join(b, f), ICI).replace(os.sep, "/") for f in fs if not f.startswith(".")]
    return sorted(r)

def empreinte(fs):
    h = hashlib.sha256()
    for f in fs:
        h.update(f.encode()); h.update(open(os.path.join(ICI, f), "rb").read())
    return h.hexdigest()[:10]

page = ["index.html", "manifest.webmanifest"] + liste("css", "js", "polices", "icons") + ["3d/corps3d.bin"]
m = open(os.path.join(ICI, "outils/sw.modele.js"), encoding="utf-8").read()
m = m.replace("@VI@", empreinte(liste("img"))).replace("@SITE@", json.dumps(["./"] + page)).replace("@V@", empreinte(page + ["outils/sw.modele.js"]))
open(os.path.join(ICI, "sw.js"), "w", encoding="utf-8").write(m); print("sw.js :", len(page), "fichiers gardés")
if "--local" in arg: sys.exit()

def git(*a, **k): return subprocess.run(["git", "-C", dep] + list(a), text=True, check=k.get("check", True), stdout=subprocess.PIPE).stdout.strip()
dep = arg[arg.index("--depot") + 1] if "--depot" in arg else None
if not dep:
    pr = os.path.dirname(ICI)
    for d in sorted(os.listdir(pr)):
        p = os.path.join(pr, d)
        if os.path.isdir(os.path.join(p, ".git")) and "louishassan-gln/anatomie" in subprocess.run(["git", "-C", p, "remote", "get-url", "origin"], text=True, stdout=subprocess.PIPE).stdout and subprocess.run(["git", "-C", p, "rev-parse", "HEAD"], stdout=subprocess.PIPE, stderr=subprocess.PIPE).returncode == 0: dep = p; break
if not dep:
    dep = os.path.expanduser("~/Library/Caches/anatomie-github")
    if not os.path.isdir(os.path.join(dep, ".git")): subprocess.run(["git", "clone", DEPOT, dep], check=True)
if "--sans-envoi" not in arg: git("fetch", "origin"); git("reset", "--hard", "origin/main")
# L'ancien site devient ancien.html, une seule fois.
anc = os.path.join(dep, "ancien.html")
if not os.path.exists(anc):
    t = open(os.path.join(dep, "index.html"), encoding="utf-8").read().replace('<link rel="manifest" href="manifest.webmanifest">', "", 1)
    t = t.replace("<title>Atlas</title>", "<title>Atlas, ancienne version</title>", 1); open(anc, "w", encoding="utf-8").write(t)
for d in ("css", "js", "polices", "icons", "img", "outils"):
    shutil.rmtree(os.path.join(dep, d), ignore_errors=True); shutil.copytree(os.path.join(ICI, d), os.path.join(dep, d), ignore=shutil.ignore_patterns("__pycache__", ".DS_Store"))
for f in ["index.html", "manifest.webmanifest", "sw.js", "LISEZMOI.md", "LICENCE.md", "3d/corps3d.bin"]:
    os.makedirs(os.path.dirname(os.path.join(dep, f)) or dep, exist_ok=True); shutil.copyfile(os.path.join(ICI, f), os.path.join(dep, f))
v = os.path.join(dep, "voice/mp3"); os.makedirs(v, exist_ok=True)
for f in os.listdir(os.path.join(ICI, "voice/mp3")):
    a, b = os.path.join(ICI, "voice/mp3", f), os.path.join(v, f)
    if not os.path.exists(b) or os.path.getsize(a) != os.path.getsize(b): shutil.copyfile(a, b)
open(os.path.join(dep, ".nojekyll"), "w").close()
git("add", "-A")
if not git("status", "--porcelain"): print("Rien de nouveau."); sys.exit()
git("commit", "-m", msg or "Atlas, mise à jour du " + datetime.date.today().strftime("%d/%m/%Y"))
if "--sans-envoi" not in arg: git("push", "origin", "HEAD:main"); print("Envoyé. En ligne dans une minute : https://louishassan-gln.github.io/anatomie/")
