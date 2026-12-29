"""Sculpte le corps dessiné d'Atlas d'après les planches de référence : une seule peau continue.
1. Un mannequin lisse, fait de sections dessinées à la main (tronc, bras, jambe) et de blocs taillés (tête, main, pied).
2. Les frontières des muscles : des courbes à points de contrôle, posées sur la peau (face, dos, tour du tronc, du bras, de la jambe).
3. Chaque muscle gonfle depuis SA frontière ; des lignes de plan le taillent en 2 à 4 méplats ; l'os et le tendon restent à plat, en blanc.
Le squelette et les poids viennent du modèle BodyParts3D (CC BY 4.0).
Usage : python3 outils/blocs.py --brut   → js/blocs.js

MESURES PRISES SUR LES PLANCHES (en part de la hauteur clavicule → pubis = 1 pour le torse, hanche → sol = 1 pour la jambe)
 torse, face : bas du pec 0,28 (porté à 1/3, demande du client) ; largeur des deux pecs / épaules 0,68 ; taille / épaules 0,51 (planche)
   porté à 1/2,1 ; hanches / épaules 0,61 ; cou / épaules 0,27 ; bande blanche de la clavicule et du sternum 0,035 des épaules ;
   abdos 0,54 de la taille, rangées 0,115 - 0,125 - 0,125 puis pavé bas 0,32 ; deltoïde : pointe à 0,30 sous la clavicule, 1,3 x le bras.
 dos : losange de C7 au quart du trapèze, demi-largeur 0,06 des épaules ; pointe du trapèze à 0,51 (ligne d'épaule → sacrum) ;
   dorsal : bord haut 0,38, coin bas 0,68 ; pointe au sacrum 1,0 ; trapèze pincé à 0,16 des épaules sous l'épine de l'omoplate.
 bras : deltoïde 0,43 du bras, biceps 0,56 ; avant-bras : ruban du brachio-radial jusqu'à 0,55, extenseurs jusqu'à 0,80, puis blanc.
 jambe : entrejambe 0,84 ; pointe du droit fémoral 0,59 ; vaste latéral 0,55 ; vaste médial 0,51 ; rotule 0,55 → 0,47 ; tendon 0,43 ;
   mollet interne : saillie 0,38, bas 0,29 ; largeurs cuisse 0,18, genou 0,11, mollet 0,13, cheville 0,065."""
import gzip, json, struct, sys, os, base64, time, pickle
import numpy as np
from scipy.spatial import cKDTree
from scipy import ndimage as ndi, sparse as sp
from scipy.sparse import csgraph
from skimage import measure
import fast_simplification as fs
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); T0 = time.time()
def dit(*a): print('%5.1f' % (time.time() - T0), *a, flush=True)
b = open(R + '/3d/corps3d.bin', 'rb').read()
if b[:2] == b'\x1f\x8b': b = gzip.decompress(b)
jl = struct.unpack('<I', b[8:12])[0]; M = json.loads(b[12:12 + jl]); nv = M['nv']; o = 12 + jl
D = np.frombuffer(b, dtype=np.dtype([('p', '<u2', 3), ('id', '<u2'), ('n', 'i1', 3), ('t', 'i1'), ('b', 'u1', 2), ('w', 'u1'), ('td', 'u1')]), count=nv, offset=o)
P = D['p'] / 65535 * M['ext'] + np.array(M['min']); TD = D['td'] / 255; IB = np.frombuffer(b, '<u2', M['ni'], o + nv * 16)
SEG = M['seg']; sg = {n: i for i, n in enumerate(SEG)}; NS = len(SEG) + 6; J = {'doigtsR': len(SEG) + 3, 'phalR': len(SEG) + 4, 'pouceR': len(SEG) + 5}
def tri(e): return IB[e['i'][0]:e['i'][0] + e['i'][1]].reshape(-1, 3).astype(int) + e['v'][0]
def A(*l): return lambda e: e.get('a') in l and e['c'] == 1 and e['s'] in ('R', '')
def N(*l): return lambda e: any(x in (e.get('fr') or '') for x in l) and e['s'] in ('R', '')
def ou(*f): return lambda e: any(g(e) for g in f)
def et(*f): return lambda e: all(g(e) for g in f)
def pts(sel): return np.concatenate([np.arange(e['v'][0], e['v'][0] + e['v'][1]) for e in M['els'] if sel(e)])

# ---------- Grille : le demi-corps droit (x <= 0), voxels de 2 mm ----------
H = .002; NX, NY, NZ = 180, 876, 180; LO = np.array([-(NX - 1) * H, -.014, -.165])
XS, YS, ZS = [LO[i] + np.arange(n) * H for i, n in enumerate((NX, NY, NZ))]
def boite(lo, hi, m=.03):
    a = np.maximum(np.floor((np.array(lo) - m - LO) / H).astype(int), 0); c = np.minimum(np.ceil((np.array(hi) + m - LO) / H).astype(int) + 1, (NX, NY, NZ)); return tuple(slice(i, j) for i, j in zip(a, c))
def coords(s): return np.meshgrid(XS[s[0]], YS[s[1]], ZS[s[2]], indexing='ij', sparse=True)
def smax(a, c, k):
    h = np.clip(k - np.abs(a - c), 0, None) / k; return np.maximum(a, c) + h * h * k * .25
CACHE = R + '/tmp/champs'; os.makedirs(CACHE, exist_ok=True)
def champ(nom, sel, ferme=0, cond=None):
    """Distance signée (positive dedans, en mètres) à l'union pleine des pièces choisies ; mise en cache."""
    f = CACHE + '/' + nom + '.pkl'
    if os.path.exists(f): return pickle.load(open(f, 'rb'))
    T = np.concatenate([P[tri(e)] for e in M['els'] if sel(e)])
    if cond is not None: T = T[cond(T.mean(1))]
    T = T[T[:, :, 0].min(1) < .02]; s = boite(T.reshape(-1, 3).min(0), T.reshape(-1, 3).max(0), .03 + ferme); lo = np.array([XS[s[0]][0], YS[s[1]][0], ZS[s[2]][0]]); n = [k.stop - k.start for k in s]
    ex = 20 if s[0].stop == NX else 0; n[0] += ex; G = np.zeros(n, bool); L = np.linalg.norm(T - np.roll(T, 1, 1), axis=2).max(1)
    for k, m in ((3, L <= .004), (8, (L > .004) & (L <= .014)), (24, L > .014)):
        Q = T[m]
        for i in range(k + 1):
            for j in range(k + 1 - i):
                q = Q[:, 0] * (1 - (i + j) / k) + Q[:, 1] * (i / k) + Q[:, 2] * (j / k); v = np.round((q - lo) / H).astype(int); v = v[((v >= 0) & (v < n)).all(1)]; G[v[:, 0], v[:, 1], v[:, 2]] = 1
    def bouche(G):
        for ax in range(3):
            for i in range(G.shape[ax]):
                sl = [slice(None)] * 3; sl[ax] = i; G[tuple(sl)] = ndi.binary_fill_holes(G[tuple(sl)])
        return G
    G = bouche(ndi.binary_closing(np.pad(G, 2), iterations=1)[2:-2, 2:-2, 2:-2])
    if ferme:
        G = ndi.distance_transform_edt(~G) <= ferme / H; G = bouche(G); G = ndi.distance_transform_edt(G) > ferme / H
    d = (ndi.distance_transform_edt(G) - ndi.distance_transform_edt(~G)).astype(np.float32) * H; d -= np.sign(d) * H / 2
    if ex: d = d[:-ex]
    pickle.dump((s, d), open(f, 'wb')); dit('champ', nom, d.shape); return s, d
def lisse(d, sig): return ndi.gaussian_filter(d, sig, mode='nearest') if sig else d
class Corps:
    def __init__(s): s.F = np.full((NX, NY, NZ), -.03, np.float32)
    def fond(s, sl, d, k): s.F[sl] = smax(s.F[sl], d.astype(np.float32), k)
def rampe(x, a, c): t = np.clip((x - a) / (c - a), 0, 1); return t * t * (3 - 2 * t)

# ---------- Formes simples, en distance signée (positive dedans) ----------
def ell(c, r, sl, rx=0.):
    x, y, z = coords(sl); y = y - c[1]; z = z - c[2]
    if rx: y, z = y * np.cos(rx) - z * np.sin(rx), y * np.sin(rx) + z * np.cos(rx)
    q = np.sqrt(((x - c[0]) / r[0]) ** 2 + (y / r[1]) ** 2 + (z / r[2]) ** 2); q2 = np.sqrt(((x - c[0]) / r[0] ** 2) ** 2 + (y / r[1] ** 2) ** 2 + (z / r[2] ** 2) ** 2); return q * (1 - q) / np.maximum(q2, 1e-6)
def caps(a, c, ra, rc, sl):
    """Cône arrondi de a à c."""
    x, y, z = coords(sl); a = np.array(a, float); c = np.array(c, float); d = c - a; l2 = d @ d
    t = np.clip(((x - a[0]) * d[0] + (y - a[1]) * d[1] + (z - a[2]) * d[2]) / l2, 0, 1); return (ra + (rc - ra) * t) - np.sqrt((x - a[0] - d[0] * t) ** 2 + (y - a[1] - d[1] * t) ** 2 + (z - a[2] - d[2] * t) ** 2)
def zone(lo, hi, m=.004): return boite(lo, hi, m)


def axe(nom):
    e = [e for e in M['els'] if e['s'] == 'R' and e['c'] == 4 and e['fr'] == nom][0]; v = P[e['v'][0]:e['v'][0] + e['v'][1]]; c = v.mean(0); w, U = np.linalg.eigh(np.cov((v - c).T)); a = U[:, 2]; t = (v - c) @ a; return c + a * np.quantile(t, .03), c + a * np.quantile(t, .97)
DOIGTS = []
for nom, r in (("de l'index", .0089), ('du majeur', .0093), ("de l'annulaire", .0088), ("de l'auriculaire", .0079)):
    S = [axe('Phalange %s %s' % (k, nom)) for k in ('proximale', 'moyenne', 'distale')]; S = [(a, c) if a[1] > c[1] else (c, a) for a, c in S]
    q = [S[0][0], (S[0][1] + S[1][0]) / 2, (S[1][1] + S[2][0]) / 2, S[2][1]]; x0 = q[0][0]
    for j in (1, 2, 3): q[j] = q[j] + np.array([(x0 - q[j][0]) * .20, 0, 0])
    q[1:] = [q[0] + (k - q[0]) * 1.20 for k in q[1:]]
    DOIGTS.append((q, r))
S = [axe('1er métacarpien'), axe('Phalange proximale du pouce'), axe('Phalange distale du pouce')]; S = [(a, c) if a[1] > c[1] else (c, a) for a, c in S]
POUCE = [S[0][0], (S[0][1] + S[1][0]) / 2, (S[1][1] + S[2][0]) / 2, S[2][1]]
# ---------- Mannequin : sections dessinées ----------
from scipy.interpolate import PchipInterpolator as Pch
class Loft:
    haut = None
    """Tube vertical : à chaque hauteur, centre (cx, cz), demi-largeur w, profondeurs avant a et arrière b, équarrissage n."""
    def __init__(s, T, xmil=False): T = np.array(sorted(T), float); s.y0, s.y1 = T[0, 0], T[-1, 0]; s.f = [Pch(T[:, 0], T[:, i]) for i in range(1, 7)]
    def en(s, y): y = np.clip(y, s.y0, s.y1); return [f(y) for f in s.f]
    def sd(s, X, Y, Z, bout=True):
        cx, cz, w, a, b_, n = s.en(Y); X = X - cx; Z = Z - cz; d = np.where(Z > 0, a, b_); r = (np.abs(X / w) ** n + np.abs(Z / d) ** n) ** (1 / n) + 1e-6; p = np.sqrt(X * X + Z * Z)
        f = np.where(r > .15, p * (1 / r - 1), np.minimum(w, d) * (1 - r)); return np.minimum(f, np.minimum(Y - s.y0 + .02, (s.haut or s.y1 + .02) - Y)) if bout else f
    def grille(s, sl): x, y, z = coords(sl); return s.sd(x, y, z).astype(np.float32)
#            y     cx     cz    demi-l  avant  arrière équarri
TRONC = Loft([(.790, 0, -.015, .130, .050, .085, 2.3), (.840, 0, -.015, .148, .060, .092, 2.3), (.880, 0, -.015, .155, .072, .092, 2.4), (.920, 0, -.015, .154, .086, .090, 2.5), (.960, 0, -.012, .143, .095, .082, 2.5),
              (1.00, 0, -.008, .122, .096, .078, 2.4), (1.04, 0, -.006, .110, .096, .078, 2.4), (1.08, 0, -.006, .107, .098, .082, 2.4), (1.12, 0, -.008, .113, .104, .090, 2.4), (1.16, 0, -.010, .126, .111, .098, 2.4),
              (1.20, 0, -.012, .142, .117, .106, 2.4), (1.25, 0, -.014, .155, .121, .110, 2.4), (1.30, 0, -.016, .158, .116, .108, 2.4), (1.35, 0, -.020, .156, .104, .100, 2.4), (1.39, 0, -.024, .152, .087, .092, 2.3), (1.42, 0, -.030, .138, .068, .080, 2.2), (1.45, 0, -.038, .100, .050, .066, 2.0), (1.47, 0, -.040, .060, .044, .056, 2.0)])
COU = Loft([(1.40, 0, -.036, .064, .056, .056, 2.1), (1.44, 0, -.036, .062, .053, .054, 2.1), (1.48, 0, -.034, .060, .050, .055, 2.1), (1.52, 0, -.030, .059, .049, .058, 2.1), (1.57, 0, -.024, .058, .048, .062, 2.1)])
BRAS = Loft([(.885, -.262, .014, .0270, .0170, .0170, 2.6), (.91, -.258, .010, .0260, .0170, .0175, 2.5), (.94, -.251, .005, .0275, .0205, .0205, 2.4), (.98, -.243, -.004, .0335, .0270, .0265, 2.3), (1.02, -.235, -.013, .0385, .0330, .0315, 2.2), (1.06, -.227, -.022, .0405, .0355, .0340, 2.2),
             (1.09, -.220, -.029, .0385, .0350, .0350, 2.3), (1.12, -.212, -.034, .0360, .0345, .0360, 2.4), (1.16, -.208, -.036, .0365, .0410, .0430, 2.3), (1.20, -.206, -.036, .0395, .0465, .0480, 2.2), (1.24, -.204, -.035, .0420, .0490, .0500, 2.2), (1.28, -.202, -.033, .0430, .0480, .0480, 2.2), (1.32, -.199, -.031, .0430, .0480, .0480, 2.2), (1.36, -.194, -.030, .0430, .0480, .0470, 2.1), (1.40, -.190, -.030, .0420, .0440, .0440, 2.)])
JAMBE = Loft([(.060, -.072, -.024, .0300, .0260, .0360, 2.4), (.085, -.072, -.026, .0290, .0270, .0360, 2.4), (.12, -.073, -.028, .0250, .0280, .0340, 2.4), (.16, -.075, -.030, .0255, .0310, .0340, 2.3), (.20, -.078, -.032, .0285, .0360, .0370, 2.2), (.25, -.080, -.034, .0345, .0420, .0430, 2.2), (.30, -.079, -.036, .0420, .0470, .0490, 2.2), (.34, -.077, -.036, .0500, .0500, .0580, 2.2), (.38, -.075, -.035, .0515, .0520, .0560, 2.2), (.42, -.074, -.030, .0430, .0530, .0450, 2.4), (.46, -.074, -.024, .0420, .0540, .0400, 2.6), (.50, -.076, -.022, .0450, .0540, .0440, 2.5),
              (.54, -.079, -.020, .0500, .0570, .0460, 2.3), (.60, -.084, -.018, .0610, .0700, .0640, 2.2), (.66, -.088, -.016, .0735, .0780, .0755, 2.2), (.72, -.091, -.016, .0800, .0780, .0790, 2.2), (.78, -.091, -.016, .0805, .0710, .0770, 2.2), (.84, -.089, -.016, .0780, .0660, .0750, 2.2), (.90, -.088, -.016, .0700, .0600, .0740, 2.2), (.95, -.088, -.016, .0560, .0500, .0600, 2.1)])
# ---------- Athlète : tout l'affinage est ici ----------
EX = lambda y: np.interp(y, [1.10, 1.22], [1., .945])       # largeur du haut du corps (frontières de face et de dos comprises)
def affine(L, w=None, a=None, b=None, x=None):
    T = np.array([[y] + [float(k) for k in L.en(np.array(y))] for y in np.unique(L.f[0].x)])
    for c_, t in ((1, x), (3, w), (4, a), (5, b)):
        if t: T[:, c_] *= np.interp(T[:, 0], *zip(*t))
    return Loft(T.tolist())
TRONC = affine(TRONC, w=[(.84, .95), (.93, .95), (1.0, 1.0), (1.04, 1.03), (1.08, 1.05), (1.13, 1.0), (1.22, .955)], a=[(1.10, 1.), (1.25, 1.0)], b=[(.88, .92), (1.0, 1.), (1.2, .95), (1.3, .93)])
COU = affine(COU, w=[(1.40, .88), (1.57, .92)], a=[(1.4, .95)], b=[(1.4, .90)])
BRAS = affine(BRAS, w=[(.95, 1.), (1.0, .92), (1.09, .92), (1.12, .95), (1.17, .88), (1.3, .855)], a=[(.95, 1.), (1.0, .92), (1.09, .92), (1.12, .95), (1.17, .89), (1.3, .875)], b=[(.95, 1.), (1.0, .92), (1.09, .92), (1.12, .95), (1.17, .89), (1.3, .875)], x=[(1.11, 1.), (1.20, .955), (1.30, .935), (1.40, .935)]); BRAS.haut = 1.345
JAMBE = affine(JAMBE, w=[(.12, 1.), (.25, .95), (.40, .95), (.46, .96), (.60, .88)], a=[(.12, 1.), (.25, .96), (.46, 1.), (.60, .91)], b=[(.12, 1.), (.25, .94), (.46, 1.), (.60, .92)], x=[(.50, 1.), (.66, .96)])
def pave(a, c, haut, l0, l1, e0, e1, r, sl):
    """Bloc taillé de a à c : demi-largeurs l0 → l1, demi-épaisseurs e0 → e1 (dans la direction « haut »), arêtes adoucies r."""
    x, y, z = coords(sl); a = np.array(a, float); c = np.array(c, float); u = c - a; L = np.linalg.norm(u); u /= L; h = np.array(haut, float); h -= u * (h @ u); h /= np.linalg.norm(h); s = np.cross(u, h)
    pr = lambda v: (x - a[0]) * v[0] + (y - a[1]) * v[1] + (z - a[2]) * v[2]
    t = pr(u); k = np.clip(t / L, 0, 1); q = [np.abs(t - L / 2) - L / 2 + r, np.abs(pr(s)) - (l0 + (l1 - l0) * k) + r, np.abs(pr(h)) - (e0 + (e1 - e0) * k) + r]
    return -(np.sqrt(sum(np.maximum(v, 0) ** 2 for v in q)) + np.minimum(np.maximum.reduce(q), 0) - r)
def taille(plans, sl, k):
    """Solide convexe : intersection adoucie de demi-espaces (point, normale vers l'extérieur)."""
    x, y, z = coords(sl); F = None
    for p, n in plans:
        n = np.array(n, float); n /= np.linalg.norm(n); d = -((x - p[0]) * n[0] + (y - p[1]) * n[1] + (z - p[2]) * n[2]); F = d if F is None else -smax(-F, -d, k)
    return F
C = Corps(); CH = {}; AISS = 1.318
sT = zone((-.24, .78, -.17), (0, 1.48, .15), 0); C.fond(sT, TRONC.grille(sT), .002)
CO = []
def masse(f, sl, k): C.fond(sl, f, k)
# Pente du trapèze, du cou au bout de l'épaule ; épaule ronde ; fessiers ; cage qui déborde un peu la taille.
s = zone((-.24, 1.33, -.13), (0, 1.60, .08), 0); C.fond(s, COU.grille(s), .020); C.fond(s, caps((-.024, 1.4600, -.042), (-.122, 1.4240, -.030), .0270, .0200, s), .024); C.fond(s, caps((-.122, 1.4260, -.030), (-.166, 1.3780, -.030), .0205, .0390, s), .026); C.fond(s, caps((-.032, 1.4360, -.010), (-.100, 1.4330, -.014), .0180, .0170, s), .018)
EP = zone((-.29, 1.26, -.13), (-.09, 1.50, .09), 0); epaule = caps((-.1665, 1.3660, -.028), (-.1850, 1.3080, -.031), .0445, .0440, EP); C.fond(EP, epaule, .022)
s = zone((-.19, .76, -.20), (0, 1.02, .02), 0); C.fond(s, ell((-.074, .892, -.066), (.068, .092, .040), s, .10), .040)
s = zone((-.10, .78, -.06), (0, .99, .11), 0); C.fond(s, ell((0, .868, .020), (.044, .040, .046), s), .025)
sJ = zone((-.19, .05, -.13), (0, .97, .10), 0); C.fond(sJ, JAMBE.grille(sJ), .018)
sB = zone((-.33, .86, -.12), (-.10, 1.42, .08), 0); fb = BRAS.grille(sB); C.fond(sB, fb, .010)
# Clavicules et sternum : l'os blanc, à fleur de peau.
s = zone((-.20, 1.38, -.05), (0, 1.47, .06), 0); C.fond(s, caps((-.010, 1.410, .022), (-.077, 1.4300, .020), .0085, .0080, s), .014); C.fond(s, caps((-.077, 1.4300, .020), (-.134, 1.4430, -.012), .0080, .0080, s), .016)
# Genou : rotule taillée, tendon, tubérosité ; malléoles ; coude.
s = zone((-.14, .38, -.05), (-.01, .60, .07), 0); C.fond(s, taille([((-.076, .516, .0445), (0, .10, 1)), ((-.0975, .515, .03), (-1, 0, .35)), ((-.0545, .515, .03), (1, 0, .35)), ((-.094, .552, .03), (-1, .75, .2)), ((-.058, .552, .03), (1, .75, .2)), ((-.094, .478, .03), (-1, -.75, .2)), ((-.058, .478, .03), (1, -.75, .2)), ((-.076, .570, .03), (0, 1, .1)), ((-.076, .458, .03), (0, -1, .1)), ((-.076, .51, 0), (0, 0, -1))], s, .005), .009); C.fond(s, pave((-.075, .475, .018), (-.075, .418, .014), (0, 0, 1), .0140, .0100, .0130, .0110, .007, s), .010)
s = zone((-.13, .03, -.07), (-.02, .13, .03), 0); C.fond(s, pave((-.0990, .100, -.031), (-.1030, .066, -.034), (-1, 0, 0), .0115, .0080, .0095, .0085, .003, s), .005); C.fond(s, pave((-.0465, .108, -.020), (-.0425, .074, -.022), (1, 0, 0), .0120, .0085, .0100, .0088, .003, s), .005)
s = zone((-.27, 1.06, -.11), (-.16, 1.17, .02), 0); C.fond(s, pave((-.211, 1.138, -.058), (-.216, 1.092, -.056), (0, 0, -1), .0150, .0125, .0165, .0140, .008, s), .014)
C.F = ndi.gaussian_filter(C.F, 1.2, mode='nearest'); dit('mannequin')
# Aisselle : le bras reste détaché du flanc.
sa = zone((-.30, 1.05, -.13), (-.08, 1.36, .12), 0); FB = BRAS.grille(sa); FF = TRONC.grille(sa); CH['cote'] = (sa, FB - FF); yy = coords(sa)[1]
C.F[sa] = np.minimum(C.F[sa], np.abs(FB - FF) * .7 - .0040 + rampe(yy, AISS - .012, AISS + .012) * .05)
x, y, z = np.meshgrid(XS, YS, ZS, indexing='ij', sparse=True); C.F = np.where((y < .826) & (y > .05), np.minimum(C.F, -(x + .0032)), C.F).astype(np.float32)

# ---------- Tête : volumes simples, quelques plans ----------
VAR = os.environ.get('TETE', 'plans')     # « nue » ou « plans »
KTE, CT = .97, (0., 1.505, -.020)       # échelle de la tête et point fixe
HT = lambda x, y, z: (x / KTE, CT[1] + (y - CT[1]) / KTE, CT[2] + (z - CT[2]) / KTE)       # position dans la tête d'origine
def tete():
    """Ovale : crâne, visage, mâchoire douce ; arcade, nez, bouche à peine marqués."""
    sl = zone((-.10, 1.47, -.15), (0, 1.745, .13), 0); F = np.full([k.stop - k.start for k in sl], -.05, np.float32)
    def u(f, k): nonlocal F; F = smax(F, f.astype(np.float32), k)
    def creuse(f, k): nonlocal F; F = -smax(-F, f.astype(np.float32), k)
    u(ell((0, 1.6370, -.0200), (.0725, .0860, .0930), sl), .002)                       # crâne
    u(ell((0, 1.5880, .0200), (.0585, .0800, .0610), sl), .022)                         # visage, ovale
    u(caps((-.0480, 1.5640, -.0020), (-.0150, 1.5230, .0520), .0135, .0150, sl), .022)   # mâchoire nette, sans angle
    u(ell((0, 1.5215, .0600), (.0200, .0135, .0150), sl), .014)                         # menton
    u(ell((-.0400, 1.5820, .0480), (.0190, .0150, .0200), sl), .020)                    # pommette
    creuse(ell((-.0290, 1.6030, .0960), (.0200, .0110, .0170), sl), .016)               # regard
    u(caps((-.0080, 1.6170, .0720), (-.0400, 1.6175, .0555), .0075, .0070, sl), .014)    # arcade
    u(caps((0, 1.6080, .0770), (0, 1.5790, .0905), .0050, .0068, sl), .009); u(ell((-.0060, 1.5760, .0850), (.0060, .0050, .0070), sl), .005)   # nez
    u(ell((0, 1.5505, .0765), (.0200, .0050, .0070), sl), .007); u(ell((0, 1.5415, .0755), (.0165, .0050, .0070), sl), .006)   # lèvres
    F = ndi.gaussian_filter(F, .9, mode='nearest')
    o = pave((-.0700, 1.6180, -.0220), (-.0670, 1.5780, -.0120), (-1, 0, -.25), .0140, .0085, .0055, .0045, .0038, sl); o = smax(o, pave((-.0745, 1.6190, -.0255), (-.0705, 1.5940, -.0190), (-1, 0, -.40), .0120, .0100, .0042, .0032, .0032, sl), .004); u(o, .004)      # oreille
    c0 = [(q - k[s_.start]) / H for q, k, s_ in zip(CT, (XS, YS, ZS), sl)]; F = ndi.affine_transform(F, np.eye(3) / KTE, offset=[q - q / KTE for q in c0], order=1, mode='nearest') * KTE
    CH['tete'] = (sl, F); C.fond(sl, F, .010)
tete()

# ---------- Main : dos en plan, doigts en segments ----------
Ucr = lambda a: np.asarray(a, float) / np.linalg.norm(a)
PAUME = (np.array([-.2620, .8860, .0135]), np.array([-.2570, .8000, .0385])); HAUT = Ucr([0, .24, .97])
def main():
    s = zone((-.33, .77, -.02), (-.20, .92, .08), 0); f = pave(PAUME[0], PAUME[1] + (PAUME[1] - PAUME[0]) * .06, HAUT, .0240, .0345, .0145, .0115, .0070, s); f = smax(f, pave((-.262, .912, .0105), (-.262, .876, .0155), HAUT, .0255, .0250, .0165, .0150, .0080, s), .010)
    f = smax(f, ell((-.2830, .8480, .0350), (.0150, .0260, .0130), s, -.3), .012); C.fond(s, f, .008)
    sl = zone((-.350, .69, -.02), (-.19, .90, .13), 0); T = []
    for q, r in DOIGTS:
        n = lambda a, c: np.cross(Ucr(c - a), [1, 0, 0]) * -1; r = r * .93; q = [q[0], q[1], q[2], q[3] + (q[3] - q[2]) * .25]
        f = pave(q[0] - (q[1] - q[0]) * .25, q[1] + (q[1] - q[0]) * .06, n(q[0], q[1]), r * 1.02, r * .98, r * 1.02, r * 1.00, r * .62, sl)
        f = smax(f, pave(q[1] - (q[2] - q[1]) * .06, q[2] + (q[2] - q[1]) * .05, n(q[1], q[2]), r * .97, r * .92, r * .98, r * .92, r * .60, sl), .002); T.append(smax(f, pave(q[2], q[3] + (q[3] - q[2]) * .35, n(q[2], q[3]), r * .92, r * .74, r * .90, r * .62, r * .55, sl), .002))
    p = POUCE; h = [-.55, .10, .85]; f = pave(p[0], p[1], h, .0145, .0125, .0125, .0115, .0080, sl); f = smax(f, pave(p[1], p[2], h, .0120, .0112, .0112, .0100, .0072, sl), .004); T.append(smax(f, pave(p[2] - (p[3] - p[2]) * .05, p[3] + (p[3] - p[2]) * .25, h, .0112, .0088, .0098, .0062, .0058, sl), .003))
    CH['doigts'] = (sl, T); F0 = C.F[sl].copy(); F = np.maximum(F0, np.maximum.reduce(T[:4])); C.F[sl] = smax(F, T[4], .007).astype(np.float32)
main()

# ---------- Pied : un coin (talon, cou-de-pied incliné, pointe en biseau) ----------
PA, PZ = np.array([-.066, 0, -.078]), np.array([-.110, 0, .150]); PU = Ucr(PZ - PA); PV = np.array([-PU[2], 0, PU[0]])     # axe, travers (vers le dehors)
ORT = [-.05, -.0115, .0010, .0120, .0225, .06]       # frontières des orteils, du gros au petit
def long_(v):
    k = np.clip(np.searchsorted(ORT, v) - 1, 0, 4); c_ = np.array([-.024, -.0053, .0065, .0172, .0290])[k]; d = np.array([.0125, .0062, .0055, .0052, .0065])[k]; return np.array([.237, .236, .230, .222, .212])[k] - .0055 * np.clip(np.abs(v - c_) / d, 0, 1.3) ** 2
def pied():
    sl = zone((-.20, -.01, -.11), (-.01, .14, .19), 0); x, y, z = coords(sl); u = (x - PA[0]) * PU[0] + (z - PA[2]) * PU[2]; v = (x - PA[0]) * PV[0] + (z - PA[2]) * PV[2]
    dehors = np.interp(u, [-.01, .03, .08, .14, .175, .215, .25], [.026, .032, .036, .045, .046, .034, .016]); dedans = np.interp(u, [-.01, .03, .08, .14, .175, .215, .25], [.026, .029, .030, .041, .043, .036, .020])
    haut = np.interp(u, [-.02, .0, .03, .070, .095, .135, .175, .212, .24], [.070, .082, .090, .092, .082, .058, .038, .023, .016]) - np.abs(v) * np.interp(u, [.05, .12, .20], [.20, .42, .12]) - np.clip(v, 0, 1) * np.interp(u, [.05, .12, .2], [.1, .25, .05])
    L = [(dehors - v) * .96, (dedans + v) * .96, (haut - y) * .88, y - .0005, u - .001 + (y - .03) * .10, (long_(v) - u) * .95]; F = L[0]
    sill = np.minimum.reduce(np.broadcast_arrays(*[np.abs(v - k) for k in ORT[1:-1]])); L[2] = (haut - .0045 * np.exp(-(sill / .0022) ** 2) * rampe(u, .186, .200) - y) * .88
    for d in L[1:]: F = -smax(-F, -d, .0035)
    F = np.broadcast_to(F, [k.stop - k.start for k in sl]).astype(np.float32); F = ndi.gaussian_filter(F, .55, mode='nearest'); CH['pied'] = (sl, F); C.fond(sl, F, .012)
    s = zone((-.22, -.02, -.12), (0, .03, .19), 0); C.F[s] = -smax(-C.F[s], (.0008 - coords(s)[1]) * np.ones_like(C.F[s]), .003)
pied(); dit('sculpté')
V, F_, _, _ = measure.marching_cubes(np.pad(C.F, ((1, 0), (1, 1), (1, 1)), constant_values=-.03)[1:], 0., spacing=(H,) * 3); V = V + LO - [0, H, H]; F_ = F_.astype(np.int64)
n = np.einsum('ij,ij->', V[F_[:, 0]] - [0, .9, 0], np.cross(V[F_[:, 1]] - [0, .9, 0], V[F_[:, 2]] - [0, .9, 0])); F_ = F_ if n > 0 else F_[:, ::-1]
def compact(V, F): u, inv = np.unique(F, return_inverse=True); return V[u], inv.reshape(-1, 3), u
adj = lambda F, n: sp.coo_matrix((np.ones(len(F) * 6), (np.r_[F[:, 0], F[:, 1], F[:, 2], F[:, 1], F[:, 2], F[:, 0]], np.r_[F[:, 1], F[:, 2], F[:, 0], F[:, 0], F[:, 1], F[:, 2]])), (n, n)).tocsr()
_, lab = csgraph.connected_components(adj(F_, len(V)), False); gros = np.bincount(lab).argmax(); F_ = F_[lab[F_[:, 0]] == gros]; V, F_, _ = compact(V, F_); dit('peau', len(V), len(F_))
W1 = adj(F_, len(V)); W1.data[:] = 1; W1 = (sp.diags(1 / np.asarray(W1.sum(1)).ravel()) @ W1).tocsr().astype(np.float32); milieu = V[:, 0] > -1e-6
def taubin(V, n, l=.5, m=-.53):
    for i in range(n):
        for k in (l, m): V = V + k * (W1 @ V - V); V[milieu, 0] = 0
    return V
def normales(V, F):
    f = np.cross(V[F[:, 1]] - V[F[:, 0]], V[F[:, 2]] - V[F[:, 0]]); n = np.zeros_like(V)
    for k in range(3):
        for j in range(3): n[:, j] += np.bincount(F[:, k], f[:, j], len(V))
    n[V[:, 0] > -1e-6, 0] = 0; return n / np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-12)
fin = (V[:, 1] > 1.50) | ((V[:, 1] < .90) & (V[:, 0] < -.2)) | (V[:, 1] < .09); V1 = taubin(V.copy(), 4)
V = np.where(fin[:, None], V1, taubin(V1.copy(), 10)); Nn = normales(V, F_)
def lire(ch, X, hors=-.2):
    s, d = ch; o = np.array([XS[s[0].start], YS[s[1].start], ZS[s[2].start]]); return ndi.map_coordinates(d, ((X - o) / H).T, order=1, mode='constant', cval=hors)
cW = sp.coo_matrix(W1)

# ---------- Repères : face, dos, tour du tronc (T), du bras (A), de la jambe (J) ----------
x, y, z = V.T
def tour(L, x, y, z, norme=False): cx, cz, w, a, b_, n = L.en(y); return np.degrees(np.arctan2(-(x - cx) / (w if norme else 1), (z - cz) / (np.where(z > cz, a, b_) if norme else 1)))
KT, KA, KJ = .0023, .00080, .00118                       # mètres par degré : les distances restent comparables
phT, phA, phJ = tour(TRONC, x, y, z, True), tour(BRAS, x, y, z), tour(JAMBE, x, y, z)
def Fx(xx, yy, dos=False):
    """Point vu de face (ou de dos) → angle autour du tronc."""
    cx, cz, w, a, b_, n = TRONC.en(np.array(float(yy))); t = np.radians(np.linspace(0, 90, 181)); r = (np.sin(t) ** n + np.cos(t) ** n) ** (-1 / n); p = np.degrees(np.interp(xx, r * np.sin(t) * w, t)); return 180 - p if dos else p
def courbe(P, ferme=True, pas=.0035):
    """Points de contrôle → ligne : « c » marque un angle franc ; entre deux angles, courbe tendue (Catmull-Rom centripète)."""
    Q = [np.array(p[:2], float) for p in P]; c = [len(p) > 2 for p in P]; n = len(Q); out = []
    for i in range(n if ferme else n - 1):
        p1, p2 = Q[i], Q[(i + 1) % n]; a = Q[i - 1] if (ferme or i) and not c[i] else None; d = Q[(i + 2) % n] if (ferme or i + 2 < n) and not c[(i + 1) % n] else None
        a = 2 * p1 - p2 if a is None else a; d = 2 * p2 - p1 if d is None else d; t0 = 0.; t1 = t0 + max(np.linalg.norm(p1 - a), 1e-9) ** .5; t2 = t1 + max(np.linalg.norm(p2 - p1), 1e-9) ** .5; t3 = t2 + max(np.linalg.norm(d - p2), 1e-9) ** .5
        k = max(1, int(np.linalg.norm(p2 - p1) / pas)); t = np.linspace(t1, t2, k, endpoint=False)[:, None]
        A1 = (t1 - t) / (t1 - t0) * a + (t - t0) / (t1 - t0) * p1; A2 = (t2 - t) / (t2 - t1) * p1 + (t - t1) / (t2 - t1) * p2; A3 = (t3 - t) / (t3 - t2) * p2 + (t - t2) / (t3 - t2) * d
        B1 = (t2 - t) / (t2 - t0) * A1 + (t - t0) / (t2 - t0) * A2; B2 = (t3 - t) / (t3 - t1) * A2 + (t - t1) / (t3 - t1) * A3; out.append((t2 - t) / (t2 - t1) * B1 + (t - t1) / (t2 - t1) * B2)
    if not ferme: out.append(Q[-1][None])
    return np.concatenate(out)
def dseg(q, A_, B_):
    """Distance et côté du plus proche segment."""
    best = np.full(len(q), 1e9); cote = np.zeros(len(q)); d = B_ - A_
    for a, e in zip(A_, d):
        l2 = e @ e + 1e-18; t = np.clip(((q - a) @ e) / l2, 0, 1); r = q - a - t[:, None] * e; h = (r * r).sum(1); m = h < best - 1e-14; best[m] = h[m]; cote[m] = np.sign(e[0] * (q[m, 1] - a[1]) - e[1] * (q[m, 0] - a[0]))
    return np.sqrt(best), cote
def poly(q, P):
    """Distance signée au contour fermé P (positive dedans)."""
    out = np.full(len(q), -.05); m = ((q > P.min(0) - .035) & (q < P.max(0) + .035)).all(1); s = q[m]; d, _ = dseg(s, P, np.roll(P, -1, 0)); A_, B_ = P, np.roll(P, -1, 0); ded = np.zeros(len(s), bool)
    for a, e in zip(A_, B_):
        k = (a[1] > s[:, 1]) != (e[1] > s[:, 1])
        if k.any(): ded[k] ^= s[k, 0] < (e[0] - a[0]) * (s[k, 1] - a[1]) / (e[1] - a[1]) + a[0]
    out[m] = np.where(ded, d, -d); return np.clip(out, -.05, .05)
ZC = np.interp(y, [.84, 1.0, 1.2, 1.35, 1.40, 1.44, 1.50, 1.56], [-.015, -.008, -.012, -.020, -.026, -.034, -.036, -.030])   # limite face / dos
REP = {'F': lambda: (np.c_[-x / EX(y), y], z > ZC), 'D': lambda: (np.c_[-x / EX(y), y], z <= ZC), 'S': lambda: (np.c_[HT(x, y, z)[2], HT(x, y, z)[1] + DYS], None), 'T': lambda: (np.c_[phT * KT, y], None), 'A': lambda: (np.c_[phA * KA, y], None), 'J': lambda: (np.c_[phJ * KJ, y], None)}
EC = {'T': KT, 'A': KA, 'J': KJ}
DYS = 0.
def pts_(r, P):
    o = []
    for p in P:
        p = list(p)
        if r == 'T' and p[0] in ('f', 'd'): p = [Fx(p[1] * EX(p[2]), p[2], p[0] == 'd'), p[2]] + p[3:]
        if r in EC: p[0] = p[0] * EC[r]
        o.append(p)
    return o
def region(r, P):
    q, m = REP[r](); P = courbe(pts_(r, P)); s = poly(q, P)
    if r in 'AJ':
        for k in (360 * EC[r], -360 * EC[r]): s = np.maximum(s, poly(q + [k, 0], P))
    return s if m is None else np.where(m, s, -.05)
def ligne(r, P):
    """Distance signée à une ligne ouverte (côté gauche positif)."""
    q, m = REP[r](); P = courbe(pts_(r, P), False); d0, d1 = P[0] - P[1], P[-1] - P[-2]; P = np.r_[[P[0] + d0 / np.linalg.norm(d0) * .3], P, [P[-1] + d1 / np.linalg.norm(d1) * .3]]
    if r in 'AJ':
        c = P[1:-1, 0].mean(); q = q.copy(); q[:, 0] = (q[:, 0] - c + 180 * EC[r]) % (360 * EC[r]) - 180 * EC[r] + c
    d, s = dseg(q, P[:-1], P[1:]); return np.clip(d * s, -.05, .05)
def ruban_(r, P, l):
    q, m = REP[r](); P = np.array(courbe(pts_(r, P), False)); Lg = np.interp(np.arange(len(P)), np.linspace(0, len(P) - 1, len(l)), l); s = np.full(len(q), -.05)
    for k in (0, 360 * EC[r]):
        kd, i = cKDTree(P).query(q - [k, 0]); s = np.maximum(s, Lg[i] - kd)
    return np.clip(s, -.05, .05)
coteB = lire(CH['cote'], V, 0.); zb = (y < AISS) & (y > .86); estB = np.where(zb & (x < -.150 * EX(y)), np.where(coteB == 0, np.where(x < -.185 * EX(y), .05, -.05), coteB), -.05); bas_ = (y <= 1.06) & (x < -.186); estB = np.where(bas_, .05, estB); estB = np.where(y >= AISS, np.clip(-.166 * EX(y) - x, -.05, .05), estB)

# ---------- Les muscles, peints du fond vers l'avant ----------
# nom, groupe, contours [(repère, points)], domaine (T tronc, B bras, J jambe), saillie (m), bord (m), fondu vers le tendon [(y0, y1)], lignes de plan
MU = []
def mu(g, S, dom, h, bord, fondu=(), plans=(), n=None, a=None, fam=None, mil=0., k=0, gonfle=None): MU.append(dict(g=g, S=S, dom=dom, h=h, r=bord, fondu=fondu, plans=plans, n=n or g, a=a, fam=fam or n or g, mil=mil, k=k, gonfle=gonfle))
c = 'c'
# --- Tronc ---
mu('oblique', [('T', [('f', .080, 1.262, c), (70, 1.29, c), (100, 1.22), (104, 1.12), ('d', .060, 1.075, c), ('d', .050, 1.035), ('d', .036, .990, c), ('d', .085, 1.010, c), ('d', .105, 1.000), (92, .982), (70, .968, c), ('f', .102, .948), ('f', .058, .908, c), ('f', .049, .955), ('f', .072, 1.030, c), ('f', .080, 1.052), ('f', .094, 1.080, c), ('f', .078, 1.112, c), ('f', .101, 1.146, c), ('f', .080, 1.180, c), ('f', .103, 1.212, c)])], 'T', 0.0070, .026, [(.965, .925)],
   [('l', 'T', [('f', .078, 1.112), (56, 1.140), (76, 1.176)]), ('l', 'T', [('f', .080, 1.070), (58, 1.092), (100, 1.140)]), ('l', 'T', [('f', .074, 1.030), (58, 1.046), (104, 1.088)]), ('l', 'T', [('f', .066, .985), (62, 1.002), (110, 1.040)])], a='oblique_externe')
mu('dentele', [('T', [('f', .085, 1.262, c), (44, 1.238, c), (62, 1.226, c), (50, 1.206, c), (68, 1.196, c), (57, 1.175, c), (76, 1.162, c), (92, 1.176, c), (92, 1.300, c)])], 'T', 0.0065, .013, [], [('l', 'T', [(62, 1.226), (86, 1.246)]), ('l', 'T', [(68, 1.196), (88, 1.212)])], a='dentele_anterieur')
mu('dorsal', [('T', [(81, 1.330, c), (80, 1.240), (86, 1.180), (97, 1.128, c), ('d', .092, 1.092), ('d', .046, 1.036, c), ('d', -.02, 1.10, c), ('d', -.02, 1.27, c), ('d', .06, 1.268), ('d', .12, 1.262), (108, 1.330, c)])], 'T', .0155, .044, [], [('l', 'T', [('d', .030, 1.215), ('d', .070, 1.150), ('d', .082, 1.070)])], a='grand_dorsal', fam='dorsal', mil=.020)
mu('lomb', [('D', [(-.02, 1.108, c), (0, 1.108, c), (.020, 1.094, c), (.046, 1.036, c), (.036, .985), (.0115, .918, c), (-.0115, .918, c), (-.02, .95, c)])], 'T', 0.0080, .030, [(.955, .915)], [], a='erecteurs', fam='dorsal', mil=.016)
mu('rhomb', [('D', [(.050, 1.325, c), (.090, 1.325, c), (.112, 1.262, c), (.086, 1.2425, c), (.030, 1.235, c)])], 'T', .0070, .014, [], [], a='rhomboides')
mu('coiffe', [('D', [(.078, 1.376, c), (.126, 1.399, c), (.190, 1.352, c), (.168, 1.300), (.150, 1.262, c), (.106, 1.268, c), (.090, 1.300), (.077, 1.340, c)])], 'T', 0.0075, .022, [], [('l', 'D', [(.082, 1.334), (.120, 1.306), (.166, 1.296)])], a='sous_epineux')
mu('grand_rond', [('D', [(.194, 1.350, c), (.170, 1.300), (.146, 1.268, c), (.104, 1.271, c), (.088, 1.2415, c), (.120, 1.236), (.165, 1.254), (.200, 1.300, c)])], 'T', 0.0075, .016, [], [], a='grand_rond')
mu('trap_b', [('D', [(-.02, 1.306, c), (.085, 1.306, c), (.066, 1.270), (.032, 1.210), (0, 1.160, c), (-.02, 1.17, c)])], 'T', 0.0060, .030, [], [], a='trap_inf', fam='trap', mil=.020)
mu('trap_m', [('D', [(-.02, 1.440, c), (.2, 1.440, c), (.164, 1.434, c), (.125, 1.399, c), (.086, 1.382), (.077, 1.352), (.080, 1.330), (.076, 1.306, c), (-.02, 1.306, c)])], 'T', 0.0055, .030, [], [], a='trap_moyen', fam='trap', mil=.020)
mu('trap_h', [('D', [(-.02, 1.62, c), (.034, 1.62, c), (.056, 1.550), (.10, 1.53, c), (.166, 1.485, c), (.161, 1.436, c), (-.02, 1.436, c)])], 'T', 0.0040, .024, [], [('l', 'D', [(.0, 1.515), (.045, 1.505), (.100, 1.455), (.16, 1.44)])], a='trap_sup', fam='trap', mil=.016)
mu('trap_f', [('F', [(.044, 1.575, c), (.036, 1.530), (.031, 1.480), (.028, 1.4290, c), (.090, 1.4450), (.150, 1.4615, c), (.166, 1.490, c), (.10, 1.62, c)])], 'T', 0.0035, .024, [('trapf',)], [], a='trap_sup', fam='trap')
def z_(yy, zz): return ndi.map_coordinates(zz, yy)
# Abdos : trois rangées de pavés (100 / 97 / 88 %), côtés en chevron doux, séparations en arcs, losange blanc à chaque croisement, long pavé en pointe.
LO, HL = .0125, .0125        # demi-largeur et demi-hauteur des losanges
RY, RW = [1.2475, 1.1800, 1.1120, 1.0480], [(.0640, .0835, .0590), (.0590, .0810, .0560), (.0560, .0735, .0590)]
arc = lambda yy, w: [(LO, yy, 'c'), (LO + (w - LO) * .5, yy - .0050), (w, yy + .0010, 'c')]
def pave_abdo(i):
    h_, b_ = RY[i], RY[i + 1]; t, m_, d = RW[i]; P = [(-.02, h_ - HL, c), (0, h_ - HL, c)] + arc(h_, t) if i else [(-.02, h_, c), (.030, h_ - .001), (t, h_ - .004, c)]
    return P + [(m_, (h_ + b_) / 2 - .002), (d, b_ + .001, c)] + arc(b_, d)[-2::-1] + [(0, b_ + HL, c), (-.02, b_ + HL, c)]
PA_ = [pave_abdo(i) for i in range(3)] + [[(-.02, RY[3] - HL, c), (0, RY[3] - HL, c)] + arc(RY[3], .0590) + [(.0590, 1.030), (.0420, .965), (.0165, .902, c), (0, .8985), (-.02, .8985, c)]]
for i, P_ in enumerate(PA_):
    mu('abdos', [('F', P_)], 'T', .0135 if i < 3 else .0095, .020 if i < 3 else .028, [] if i < 3 else [(.965, .905)], [[('l', 'F', [(.075, 1.222), (.050, 1.205), (.044, 1.182)])], [('l', 'F', [(.030, 1.172), (.052, 1.150), (.078, 1.142)])], [('l', 'F', [(.046, 1.110), (.048, 1.080), (.066, 1.066)])], [('l', 'F', [(.040, 1.046), (.034, .98), (.012, .915)])]][i], n='abdos%d' % i, k=i, a='droit_abdomen', mil=.013)
PECG = lambda: (.42 + .58 * rampe(y, 1.398, 1.300)) * (.45 + .55 * rampe(-x, .180, .148)) * (.40 + .60 * rampe(-x, .004, .040))
DELG = lambda: .35 + .65 * rampe(y, 1.420, 1.350)
PECB = [(.0110, 1.2530, c), (.060, 1.2440), (.1230, 1.2490, c), (.150, 1.2830), (.185, 1.335, c)]
# Bas du pectoral (chef abdominal), puis milieu (chef sternal) : la limite s'ouvre en éventail depuis l'humérus.
PECM = [(.21, 1.3445), (.178, 1.3350), (.142, 1.3130), (.100, 1.2960), (.055, 1.2870), (.0080, 1.2850)]
mu('pec_b', [('F', [(.0080, 1.30, c), (.0080, 1.262)] + PECB + [(.21, 1.345, c), (.178, 1.345, c), (.10, 1.31)])], 'T', .0300, .034, [], [], a='pec_abd', fam='pec', gonfle=PECG)
mu('pec', [('F', [(.0080, 1.369, c)] + [PECM[-1] + (c,)] + PECM[-2:0:-1] + [PECM[0] + (c,), (.178, 1.345, c)])], 'T', .0300, .034, [], [('l', 'F', [(.215, 1.348), (.160, 1.338), (.100, 1.3275), (.01, 1.3240)])], a='pec_stern', fam='pec', gonfle=PECG)
mu('pec_h', [('F', [(.0080, 1.369, c), (.0085, 1.394), (.0180, 1.4040, c), (.080, 1.4225), (.142, 1.4430, c), (.157, 1.4400, c), (.170, 1.385), (.21, 1.355, c), (.178, 1.345, c)])], 'T', .0300, .034, [], [('l', 'F', [(.215, 1.357), (.170, 1.372), (.120, 1.396), (.055, 1.415)])], a='pec_clav', fam='pec', gonfle=PECG)
mu('scm', [('F', [(.0012, 1.4120, c), (.0215, 1.4180, c), (.0330, 1.462), (.060, 1.530), (.085, 1.600, c), (.047, 1.610, c), (.036, 1.545), (.0125, 1.450)]), ('D', [(.0455, 1.62, c), (.050, 1.565), (.080, 1.535, c), (.10, 1.62, c)])], 'T', 0.0050, .011, [(1.440, 1.415)], [], a='scm')
# --- Jambe ---
mu('sol', [('J', [(94, .38, c), (101, .285), (118, .205), (146, .140, c), (163, .165), (172, .215, c), (188, .215, c), (200, .165), (222, .132, c), (262, .128), (306, .140, c), (328, .215), (336, .300, c), (300, .39, c), (240, .40, c), (140, .40, c)])], 'J', .0070, .020, [(.19, .140)], [('l', 'J', [(275, .30), (262, .20), (245, .14)])], a='soleaire')
mu('fib', [('J', [(52, .438, c), (90, .426, c), (99, .36), (100, .28), (94, .205), (80, .140, c), (66, .150), (56, .25), (53, .34)])], 'J', .0070, .018, [(.185, .140)], [], a='fibulaire_long', fam='latj')
mu('tibia', [('J', [(12, .395, c), (28, .420), (52, .438, c), (53, .34), (56, .25), (66, .150, c), (36, .128, c), (16, .20), (9, .30)])], 'J', .0095, .020, [(.175, .130)], [('l', 'J', [(57, .37), (9, .345)])], a='tibial_anterieur', fam='latj')
mu('mol_l', [('J', [(183, .428, c), (165, .452), (130, .446), (104, .418, c), (100, .365), (112, .318, c), (145, .292), (183, .306, c)])], 'J', 0.0120, .024, [], [('l', 'J', [(183, .372), (140, .352), (100, .356)])], a='gastro_lat')
mu('mol_m', [('J', [(183, .428, c), (200, .454), (238, .448), (285, .432, c), (326, .398, c), (337, .350), (334, .306), (318, .268, c), (285, .262), (235, .272), (183, .306, c)])], 'J', 0.0160, .024, [], [('l', 'J', [(183, .362), (235, .338), (335, .352)])], a='gastro_med')
mu('adduc', [('J', [(36, .966, c), (-8, .892), (-46, .846), (-66, .826, c), (-95, .815), (-140, .840, c), (-128, .74), (-112, .66), (-92, .560, c), (-78, .56), (-52, .68), (-26, .78), (2, .88)])], 'J', .0060, .026, [], [('l', 'J', [(-30, .90), (-62, .80), (-84, .68), (-90, .58)]), ('l', 'J', [(-20, .775), (-75, .762), (-130, .775)])], a='long_adducteur')
mu('isch_l', [('J', [(108, .845, c), (180, .845, c), (186, .74), (180, .640), (168, .560, c), (152, .505), (141, .450, c), (124, .438, c), (118, .50), (113, .60), (110, .72)])], 'J', 0.0125, .032, [(.500, .445)], [('l', 'J', [(150, .80), (150, .68), (132, .46)])], a='bf_long')
mu('isch_m', [('J', [(180, .845, c), (226, .840, c), (238, .75), (250, .65), (262, .53), (246, .440, c), (224, .448, c), (204, .505), (186, .560, c), (180, .640), (186, .74)])], 'J', 0.0120, .032, [(.500, .445)], [('l', 'J', [(212, .80), (218, .66), (234, .46)])], a='semi_tendineux')
mu('q_l', [('J', [(58, .905, c), (96, .905, c), (114, .82), (121, .71), (113, .61), (92, .535), (72, .497, c), (50, .488, c), (32, .515), (16, .592, c), (40, .67), (54, .78)])], 'J', 0.0105, .026, [(.530, .490)], [('l', 'J', [(70, .88), (78, .74), (54, .53)]), ('l', 'J', [(36, .650), (70, .622), (113, .645)])], a='vaste_lateral')
mu('q_m', [('J', [(-24, .735, c), (-18, .66), (-11, .592, c), (-22, .550), (-31, .505, c), (-50, .488, c), (-77, .528), (-74, .60), (-56, .665)])], 'J', 0.0120, .022, [], [('l', 'J', [(-14, .60), (-42, .612), (-76, .585)]), ('l', 'J', [(-18, .552), (-46, .550), (-76, .540)])], a='vaste_medial')
mu('q_c', [('J', [(36, .948, c), (55, .88), (60, .79), (51, .69), (30, .612), (11, .572, c), (-9, .574, c), (-19, .640), (-23, .720), (-16, .80), (6, .885)])], 'J', 0.0120, .030, [(.632, .578)], [('l', 'J', [(24, .92), (18, .76), (4, .585)]), ('l', 'J', [(-20, .800), (18, .816), (60, .800)]), ('l', 'J', [(-22, .690), (18, .706), (52, .690)])], a='droit_femoral')
mu('tfl', [('J', [(40, .972, c), (70, .980, c), (92, .930), (94, .860), (80, .798, c), (62, .850), (50, .905)])], 'J', 0.0060, .018, [], [('l', 'J', [(55, .97), (76, .90), (82, .81)])], a='tfl')
mu('moyen_f', [('J', [(68, .982, c), (100, .996), (134, .988, c), (152, .952), (138, .905), (116, .872, c), (92, .860, c), (94, .925)])], 'J', 0.0055, .022, [], [('l', 'J', [(104, .99), (108, .92), (100, .86)])], a='moyen_fessier')
mu('fessier', [('J', [(134, .980, c), (166, .968), (196, .940), (215, .912, c), (262, .912, c), (262, .850), (240, .818), (220, .796), (200, .782), (176, .784), (150, .802), (126, .828), (108, .858), (112, .884, c), (138, .912), (150, .948)])], 'J', 0.0085, .052, [], [('l', 'J', [(106, .885), (165, .868), (228, .905)])], a='grand_fessier')
SART = [(36, .964), (6, .885), (-24, .782), (-50, .682), (-70, .590), (-83, .520), (-85, .478), (-78, .440)]
mu('sartorius', [('r', 'J', SART, [.0060, .0075, .0080, .0080, .0090, .0125, .0170, .0190])], 'J', .0040, .009, [(.505, .445)], [], a='sartorius')
# --- Bras ---
mu('tri_m', [('A', [(196, 1.172, c), (218, 1.140), (250, 1.134, c), (282, 1.150, c), (288, 1.215, c), (250, 1.20, c)])], 'B', .0060, .012, [(1.150, 1.134)], [], a='triceps_med')
mu('tri', [('A', [(84, 1.36, c), (182, 1.36, c), (180, 1.235), (172, 1.200, c), (160, 1.160), (140, 1.138, c), (116, 1.142), (101, 1.180, c), (90, 1.245)])], 'B', 0.0090, .022, [(1.172, 1.142)], [('l', 'A', [(150, 1.34), (148, 1.23), (128, 1.14)])], a='triceps_lat')
mu('tri_l', [('A', [(180, 1.36, c), (296, 1.36, c), (292, 1.25), (278, 1.195, c), (250, 1.172), (214, 1.158, c), (196, 1.172), (186, 1.200, c), (180, 1.235)])], 'B', 0.0092, .022, [(1.188, 1.160)], [('l', 'A', [(226, 1.34), (226, 1.24), (212, 1.16)])], a='triceps_long')
mu('brachial', [('A', [(42, 1.290, c), (86, 1.262, c), (96, 1.200), (84, 1.150, c), (56, 1.118), (20, 1.112, c), (40, 1.172), (47, 1.235)])], 'B', 0.0060, .014, [(1.135, 1.110)], [], a='brachial')
mu('biceps', [('A', [(-70, 1.37, c), (52, 1.37, c), (50, 1.26), (42, 1.185), (18, 1.130, c), (-18, 1.120, c), (-52, 1.165), (-66, 1.245)])], 'B', 0.0105, .024, [(1.165, 1.122)], [('l', 'A', [(14, 1.36), (16, 1.25), (6, 1.13)]), ('l', 'A', [(-64, 1.24), (-10, 1.225), (48, 1.245)])], a='biceps_long')
mu('flech', [('A', [(12, 1.098, c), (9, 1.060), (22, 1.005), (50, .950, c), (22, .925), (-30, .918, c), (-105, .925, c), (-150, .965), (-174, 1.030), (-160, 1.092, c), (-100, 1.130), (-45, 1.122), (-14, 1.108, c)])], 'B', 0.0075, .022, [(.968, .920)], [('l', 'A', [(-60, 1.12), (-40, 1.03), (6, .94)])], a='flechisseurs_doigts')
mu('ext', [('A', [(106, 1.112, c), (150, 1.092), (178, 1.040, c), (170, .980), (146, .926, c), (108, .915, c), (102, .960), (96, 1.030)])], 'B', .0075, .018, [(.965, .918)], [('l', 'A', [(140, 1.10), (138, 1.01), (126, .92)])], a='extenseur_doigts', n='ext')
mu('ext', [('A', [(100, 1.148, c), (106, 1.112, c), (96, 1.030), (102, .960), (108, .915, c), (74, .925, c), (66, .960, c), (78, 1.030), (90, 1.100)])], 'B', .0070, .014, [(.965, .918)], [], a='extenseurs_radiaux_carpe', n='ext2')
mu('brachio', [('A', [(84, 1.228, c), (62, 1.168), (34, 1.112), (10, 1.060, c), (24, 1.005), (58, .945, c), (76, 1.000), (90, 1.070), (105, 1.150, c), (98, 1.200)])], 'B', 0.0088, .018, [(.995, .945)], [('l', 'A', [(90, 1.20), (52, 1.08), (56, .95)])], a='brachio_radial')
# --- Deltoïde : un V sur le bras, coiffé jusqu'à la clavicule et l'épine de l'omoplate ---
def delto(f): return lambda: f
VD = [(-190, 1.60, c), (-190, 1.37, c), (-60, 1.345, c), (-10, 1.312), (40, 1.262), (88, 1.216, c), (132, 1.268), (172, 1.322), (210, 1.350, c), (210, 1.60, c)]
FD = [(.1460, 1.60, c), (.1460, 1.458, c), (.160, 1.408), (.1755, 1.335, c), (.1755, 1.10, c), (.40, 1.10, c), (.40, 1.60, c)]
DD = [(.1580, 1.60, c), (.1580, 1.456, c), (.125, 1.398, c), (.172, 1.338, c), (.172, 1.10, c), (.40, 1.10, c), (.40, 1.60, c)]
dV = region('A', VD); dD = np.minimum(np.where(y > 1.36, np.maximum(dV, .02), dV), np.maximum(region('F', FD), region('D', DD)))
dD = np.where(y > 1.15, dD, -.05)
L1_, L2_ = ligne('A', [(24, 1.50), (30, 1.34), (88, 1.216)]), ligne('A', [(150, 1.50), (146, 1.34), (88, 1.216)])
mu('ep_av', [('=', np.minimum(dD, -np.where(np.abs(L1_) > 1, 0, L1_)))], '', 0.0125, .034, [], [], a='delt_ant', fam='delt', gonfle=DELG)
mu('ep_co', [('=', np.minimum(dD, np.minimum(L1_, -L2_)))], '', 0.0140, .034, [], [], a='delt_moy', fam='delt', gonfle=DELG)
mu('ep_ar', [('=', np.minimum(dD, L2_))], '', 0.0125, .034, [], [], a='delt_post', fam='delt', gonfle=DELG)
# --- Zones blanches, tête, main, pied ---
sF_ = z > ZC; sTe = np.where(y > 1.490, np.maximum(lire(CH['tete'], V - Nn * .001) + .0030, np.where(z < -.02, y - 1.552 - .15 * (z + .10), -.05)), -.05)
DEB = [dict(g='os', n='os'), dict(g='cou', n='cou', s=np.where(np.abs(x) < .034, np.minimum(y - 1.424, .05), -.05)), dict(g='bassin', n='bassin', s=np.where(sF_, np.minimum.reduce([.944 - y, y - .80, .15 + x]), -.05), a='ilio_psoas')]
COIFFE = os.environ.get('COIFFE', '1') == '1'     # coiffure courte, une masse claire à deux tons
xt, yt, zt = HT(x, y, z)
DESSUS = lambda: rampe(yt - 1.668 - .10 * np.clip(-.02 - zt, 0, 1) + .9 * np.clip(np.abs(xt) - .046, -.01, .1) * -1, -.004, .004)     # 1 sur le dessus, 0 sur les côtés
RAIE = lambda k: ('=', np.clip((np.abs(xt) - (k + .10 * np.clip(.06 - zt, 0, .2) * (k / .03))) * .8, -.03, .03))
def zone_chev():
    global DYS; DYS = -.0115 * np.exp(-((np.abs(xt) - .036) / .011) ** 2) * (zt > .02); s_ = region('S', [(.13, 1.684, c), (.074, 1.6755), (.050, 1.668), (.034, 1.6480, c), (.024, 1.6280), (.013, 1.6080, c), (.003, 1.6090, c), (-.003, 1.6310), (-.020, 1.6400), (-.036, 1.6300), (-.040, 1.6000), (-.054, 1.5740), (-.090, 1.5600, c), (-.16, 1.5580, c), (-.16, 1.80, c), (.13, 1.80, c)]); DYS = 0.; return s_
CHEV = [dict(g='cheveux', n='cheveux', h=.0130, r=.014, mil=0., gonfle=lambda: .28 + DESSUS() * (.55 + .55 * rampe(zt, -.02, .065)), plans=[('=', DESSUS() - .5), RAIE(.012), RAIE(.030)], s=zone_chev())] if COIFFE else []
FIN = [dict(g='os', n='os_c7', s=region('D', [(0, 1.479, c), (.0105, 1.449), (.0300, 1.4340, c), (.0110, 1.4160), (0, 1.3840, c), (-.0110, 1.4160), (-.0300, 1.4340, c), (-.0105, 1.449)])), dict(g='os', n='rotule', h=0, r=.01, gonfle=None, mil=0, s=region('J', [(-8, .571, c), (8, .571, c), (18.5, .540, c), (18.5, .492, c), (9, .460, c), (-9, .460, c), (-18.5, .492, c), (-18.5, .540, c)])), dict(g='os', n='tendon_rot', s=region('J', [(-9, .460, c), (9, .460, c), (4, .408, c), (-4, .408, c)])), dict(g='tete', n='tete', s=np.clip(sTe, -.05, .05)), *CHEV, dict(g='main', n='main', s=np.where(x < -.194, np.clip(.9000 - y, -.05, .05), -.05)), dict(g='pied', n='pied', s=np.where(x > -.21, np.clip(.1260 - y, -.05, .05), -.05))]
for m in MU:
    s = np.full(len(V), -.05)
    for q in m['S']: s = np.maximum(s, q[1] if q[0] == '=' else ruban_(q[1], q[2], q[3]) if q[0] == 'r' else region(q[0], q[1]))
    if m['dom'] == 'T': s = np.minimum(s, -estB)
    if m['dom'] == 'B': s = np.minimum(s, estB)
    if m['dom'] == 'J': s = np.minimum(np.minimum(s, 1.02 - y), -np.clip(-.172 - x, -.05, .05) if 0 else 1.)
    if m['dom'] == 'J': s = np.where((x < -.192) & (y > .70), -.05, s)
    m['s'] = s
ETI = DEB + MU + FIN; SS = np.stack([np.full(len(V), -.05)] + [e['s'] for e in ETI[1:]], 1).astype(np.float32); U = np.empty_like(SS); haut = np.full(len(V), -.05, np.float32)
for i in range(len(ETI) - 1, 0, -1): U[:, i] = np.minimum(SS[:, i], -haut); haut = np.maximum(haut, SS[:, i])
U[:, 0] = -haut - .0009
for _ in range(10): U = W1 @ U
def miettes(L, mini):
    m = L[cW.row] == L[cW.col]; k, comp = csgraph.connected_components(sp.csr_matrix((np.ones(m.sum()), (cW.row[m], cW.col[m])), W1.shape), False); return np.bincount(comp)[comp] < mini
for _ in range(3):
    L = U.argmax(1); mm = (miettes(L, 160) | miettes(L, 600) & (L == 0)) & ~((L == 0) & (x > -.022) & (y > 1.03) & (y < 1.20) & (z > 0))
    if not mm.any(): break
    I = np.zeros_like(U); I[np.arange(len(L)), L] = 1; I[mm] = 0
    for k in range(30): I = W1 @ I
    ix = np.where(mm)[0]; U[ix] = -.01; U[ix, I[ix].argmax(1)] = .002
L = U.argmax(1); NOMS = [e['n'] for e in ETI]; dit('étiquettes', dict(zip(NOMS, np.bincount(L, minlength=len(ETI)).tolist())))

# ---------- Volumes : chaque muscle gonfle depuis son bord ----------
FAM = {}; fam = np.array([FAM.setdefault(e.get('fam') or e['n'], len(FAM)) for e in ETI])
def bords(cl):
    """Points exacts où la classe change, le long des arêtes."""
    a, d = cW.row, cW.col; m = (cl[L[a]] != cl[L[d]]) & (a < d); a, d = a[m], d[m]; la, ld = L[a], L[d]; da = U[a, la] - U[a, ld]; dd = U[d, la] - U[d, ld]; t = np.clip(da / (da - dd + 1e-9), 0, 1)[:, None]; return V[a] * (1 - t) + V[d] * t
V0 = V.copy(); N0 = Nn.copy(); dg = cKDTree(bords(fam)).query(V)[0]; ds_ = cKDTree(bords(np.arange(len(ETI)))).query(V)[0]
h = np.zeros(len(V)); bosse = lambda t: np.sqrt(1 - (1 - np.clip(t, 0, 1)) ** 2)
for i, e in enumerate(ETI):
    if 'h' not in e: continue
    m = L == i; k = e['h'] * (bosse(dg[m] / e['r']) if e['g'] != 'fessier' else .35 * bosse(dg[m] / e['r']) + .65 * rampe(dg[m], 0, e['r']))
    if e['gonfle']: k = k * e['gonfle']()[m]
    if e['mil']: k = k * (.30 + .70 * bosse(-x[m] / e['mil']))
    h[m] = k - (0. if e.get('fam') == 'pec' else .0009) * np.exp(-(ds_[m] / .0055) ** 2) * (dg[m] > .008)
h[(L == 0) & (x > -.022) & (y > 1.03) & (y < 1.20) & (z > 0)] = .0085
for _ in range(9): h = W1 @ h
ip = np.isin(L, [NOMS.index('pec'), NOMS.index('pec_h'), NOMS.index('pec_b')]).astype(float)
for _ in range(6): ip = W1 @ ip
D_ = Nn + np.c_[ip * 0, -.42 * ip * rampe(y, 1.330, 1.262), ip * .25]; V = V + D_ * h[:, None]; V[:, 0] = np.minimum(V[:, 0], 0); V[milieu, 0] = 0
V = taubin(V, 7)
Nn = normales(V, F_); dit('volumes', V.min(0).round(3), V.max(0).round(3))

# ---------- Méplats : les lignes de plan dessinées ----------
def classes(P):
    """Lignes et zones → une classe par combinaison présente."""
    G_ = [region(p[1], p[2]) if p[0] == 'p' else p[1] if p[0] == '=' else ligne(p[1], p[2]) for p in P]; return G_
PL = {}
for i, e in enumerate(ETI):
    if e.get('plans'): PL[i] = classes(e['plans'])
PL[NOMS.index('tete')] = [np.where(xt < -.050, .0205 - np.sqrt(((zt + .0190 + (yt - 1.598) * .25) / .70) ** 2 + ((yt - 1.598) / 1.15) ** 2), -.03)]     # oreille
def cl_pied():
    ub, vb_ = (V0 - PA) @ PU, (V0 - PA) @ PV; K_ = [-.01, .03, .08, .14, .175, .215, .25]; dh = np.interp(ub, K_, [.026, .032, .036, .045, .046, .034, .016]); di = np.interp(ub, K_, [.026, .029, .030, .041, .043, .036, .020])
    ort = ub - (.196 - .42 * np.clip(vb_, 0, 1) - .10 * np.clip(-vb_, 0, 1)); hx = lambda cy, cz, ry, rz: 1 - np.maximum(np.abs(y - cy) / ry, np.abs(z - cz) / rz * .85 + np.abs(y - cy) / ry * .5)
    ml, mm_ = np.where(x < -.088, hx(.083, -.0325, .0215, .0135), -1) * .012, np.where(x > -.058, hx(.091, -.021, .0215, .0140), -1) * .012; mal = np.maximum(ml, mm_); jb = y - .1120 + .35 * np.clip(z + .03, -.1, .1)
    S = [np.minimum.reduce([dh * .60 - vb_, vb_ + di * .70, -ort, -mal]), np.minimum.reduce([vb_ - dh * .60, -ort, -mal]), np.minimum.reduce([-di * .70 - vb_, -ort, -mal]), ml, mm_]
    return S + [np.minimum(ort, np.minimum(vb_ - p, q - vb_)) for p, q in zip(ORT, ORT[1:])]
OS = NOMS.index('os'); PL[OS] = classes([('l', 'A', [(60, .925), (0, .930), (-60, .925)]), ('l', 'F', [(.12, .10), (.06, .102), (.0, .10)])])
def cl_main():
    sl, T = CH['doigts']; S = [np.full(len(V), .0065)]; Q = V0 - N0 * .002
    for j, f in enumerate(T):
        q = DOIGTS[j][0] if j < 4 else POUCE; d = lire((sl, f), Q, -.05); jo = []
        for k in range(1, 3): n = Ucr(Ucr(q[k] - q[k - 1]) + Ucr(q[k + 1] - q[k])); jo.append((Q - q[k]) @ n)
        a0 = (Q - q[0]) @ Ucr(q[1] - q[0]) - (.004 if j < 4 else .010); S += [np.minimum.reduce([d + .010, a0 + .0065, -jo[0] + .0065]), np.minimum.reduce([d + .010, jo[0] + .0065, -jo[1] + .0065]), np.minimum(d + .010, jo[1] + .0065)]
    ax_ = Ucr(PAUME[1] - PAUME[0]); av_ = (Q - DOIGTS[1][0][0]) @ ax_; dors = np.clip((-(N0 @ HAUT) - .15) * .03, -.02, .02); X0 = [q[0][0] for q, _ in DOIGTS]; mid = [-.40] + [(p + q) / 2 for p, q in zip(X0, X0[1:])] + [-.10]     # du bord de l'index à l'auriculaire
    for j in range(4):
        gauche = Q[:, 0] - (mid[j] if j == 0 else mid[j] + .0008) if j else np.full(len(Q), .05); droite = mid[j + 1] - Q[:, 0] if j < 3 else np.full(len(Q), .05); u0 = Q[:, 0] - X0[j]; bout = av_ + .026 - 22 * u0 ** 2 - (.004 if j == 3 else 0)
        S[1 + 3 * j] = np.maximum(S[1 + 3 * j], .0066 + np.minimum.reduce([dors, gauche, droite, bout, .012 - av_, np.full(len(Q), .004)]))
    dos_ = np.where(N0 @ HAUT < -.15, 1., -1.) * .02; fx = (Q - PAUME[0]) @ np.array([1., 0, 0]); av = (Q - PAUME[0]) @ Ucr(PAUME[1] - PAUME[0]); fr = fx / (.45 + av / .089 * .55); return S
SM = cl_main(); KM = max([len(SM)] + [min(2 ** len(g), 14) for g in PL.values()]); S_ = np.full((len(V), KM), -.05, np.float32); S_[:, 0] = .0
for i, g_ in PL.items():
    m = L == i; b_ = np.stack([k[m] > 0 for k in g_], 1); code = (b_ * 2 ** np.arange(len(g_))).sum(1); vus, nb = np.unique(code, return_counts=True); vus = vus[np.argsort(-nb)][:KM]; S_[m] = -.05
    for j, w in enumerate(vus): S_[np.where(m)[0], j] = np.minimum.reduce([(k[m] if w >> n_ & 1 else -k[m]) for n_, k in enumerate(g_)])
for nm, SM in (('main', SM), ('pied', cl_pied())): m = L == NOMS.index(nm); S_[m] = -.05; S_[m, :len(SM)] = np.stack(SM, 1)[m]
mm = L[cW.row] == L[cW.col]; WL = sp.csr_matrix((cW.data[mm], (cW.row[mm], cW.col[mm])), W1.shape); WL = (sp.diags(1 / np.maximum(np.asarray(WL.sum(1)).ravel(), 1e-9)) @ WL).tocsr().astype(np.float32)
for _ in range(8): S_ = WL @ S_
SP = S_.argmax(1); PLANS = np.array([i in PL or e['g'] in ('main', 'pied') for i, e in enumerate(ETI)]); PM = np.where(PLANS, KM, 1); SP = np.where(PLANS[L], SP, 0); MN = np.zeros((len(ETI), KM, 3)); MC_ = np.zeros((len(ETI), KM, 3))
for l in range(len(ETI)):
    for k in range(KM):
        i = (L == l) & (SP == k)
        if i.any(): MN[l, k] = Nn[i].mean(0); MN[l, k] /= np.linalg.norm(MN[l, k]) + 1e-9; MC_[l, k] = V[i].mean(0)
APLAT = .42; plats = PLANS & ~np.isin(NOMS, ['os', 'main', 'tete', 'pied']); dpl = -MN[L, SP] * (np.clip(((V - MC_[L, SP]) * MN[L, SP]).sum(1), -.006, .006) * APLAT * plats[L])[:, None]
for _ in range(8): dpl = W1 @ dpl
V = V + dpl; V[:, 0] = np.minimum(V[:, 0], 0); V[milieu, 0] = 0; Nn = normales(V, F_)
for _ in range(34): Nn = W1 @ Nn
Nh = Nn.copy()
for _ in range(24): Nh = W1 @ Nh
ite = np.isin(np.array([e['g'] for e in ETI]), ['tete', 'cheveux'])[L]; wo = (1 - rampe(np.abs(z + .02), .0, .05) * 0) * np.where((x < -.054) & (np.abs(y - 1.598) < .034) & (np.abs(z + .016) < .030), .0, .8); Ne = np.c_[.80 * x / .080 ** 2, .22 * (y - 1.612) / .125 ** 2, (z + .050) / .110 ** 2]; Ne /= np.linalg.norm(Ne, axis=1, keepdims=True); wo = np.where(wo > 0, .97, .45) * np.where(L[ite] == NOMS.index('tete'), 1., .6) if len(wo) == ite.sum() else np.where(wo > 0, .97, .45) * np.where(ite & (L != NOMS.index('tete')), .6, 1.); Nn[ite] = Nn[ite] * (1 - wo[ite, None]) + Ne[ite] * wo[ite, None]; ibl = np.isin(np.array([e['g'] for e in ETI]), ['os', 'bassin', 'cou'])[L] | np.isin(L, [NOMS.index('adduc')]); Nb = Nn.copy()
for _ in range(30): Nb = W1 @ Nb
Nc = Nb.copy()
for _ in range(50): Nc = W1 @ Nc
Nc /= np.maximum(np.linalg.norm(Nc, axis=1, keepdims=True), 1e-9)
Nn[ibl] = Nn[ibl] * .25 + Nb[ibl] * .75; ipc = np.isin(L, [NOMS.index(k) for k in ('pec', 'pec_h', 'pec_b', 'dorsal', 'lomb', 'fessier', 'ep_av', 'ep_co', 'ep_ar')]); Nn[ipc] = Nn[ipc] * .15 + Nc[ipc] * .85; en = (rampe(-x, .060, .035) * rampe(y, .800, .825) * rampe(y, .935, .905) * (z > -.02))[:, None]; Nn = Nn * (1 - en) + np.array([0, .62, .78]) * en
Nn[milieu, 0] = 0; nul = np.linalg.norm(Nn, axis=1) < 1e-6; Nn[nul] = [0, -1, 0]; Nn /= np.linalg.norm(Nn, axis=1, keepdims=True)
PLATS = np.where(np.isin(NOMS, ['fessier', 'lomb', 'dorsal', 'pec', 'pec_h', 'pec_b']), .15, np.where(np.isin(NOMS, ['os', 'main']), .25, np.where(np.array(NOMS) == 'pied', .88, np.where(np.array(NOMS) == 'tete', .0, .72)))) * PLANS     # part du ton donnée au plan
TDV = np.zeros(len(V))
for i, e in enumerate(ETI):
    for f in e.get('fondu', ()):
        TDV = np.where(L == i, np.maximum(TDV, np.where(z > ZC, rampe(-x, .070, .034), 0) if f[0] == 'trapf' else rampe(y, f[0], f[1])), TDV)
dit('méplats')
# ---------- Poids des os ----------
estbras = lambda e: e.get('a') in ('biceps_long', 'biceps_court', 'brachial', 'triceps_long', 'triceps_lat', 'triceps_med', 'coracobrachial') or e['fr'] == 'Humérus'
src = pts(lambda e: e['s'] in ('R', '') and (e['l'] <= 2 or e['c'] == 4)); k, i = cKDTree(P[src]).query(V0, k=10); i = src[i]; cote = lire(CH['cote'], V0, 0.) * (V[:, 1] < AISS)
for m, f in ((cote > .001, estbras), (cote < -.001, lambda e: not estbras(e))):   # près de l'aisselle, chacun ses os
    s = pts(lambda e: e['s'] in ('R', '') and (e['l'] <= 2 or e['c'] == 4) and f(e)); k[m], j = cKDTree(P[s]).query(V0[m], k=10); i[m] = s[j]
Wb = np.zeros((len(V), NS), np.float32); r = np.arange(len(V))
for j in range(10):
    w = 1 / (k[:, j] + 2e-3) ** 2; a = D['w'][i[:, j]] / 255; np.add.at(Wb, (r, D['b'][i[:, j], 0]), w * a); np.add.at(Wb, (r, D['b'][i[:, j], 1]), w * (1 - a))
for n in range(len(SEG)):
    if SEG[n].endswith('L'): Wb[:, sg[SEG[n][:-1] + 'R']] += Wb[:, n]; Wb[:, n] = 0
est = np.isin(np.array([e['g'] for e in ETI]), ['tete', 'cheveux'])[L]; Wb[est] = 0; Wb[est, sg['tete']] = 1
zm = (V[:, 1] < .885) & (V[:, 0] < -.197); sl, T = CH['doigts']; X = V[zm]; dd = np.stack([lire((sl, f), X) for f in T], 1); q_ = dd.argmax(1); WW = np.zeros((len(X), NS), np.float32); WW[:, sg['mainR']] = 1
u_ = lambda a: a / np.linalg.norm(a)
for j, (q, _) in enumerate(DOIGTS):   # paume, phalanges proximales, bouts
    n1, n2 = u_(q[1] - q[0]), u_(q[2] - q[1]); a = rampe((X - q[0]) @ n1, -.007, .007); c2 = rampe((X - q[1]) @ u_(n1 + n2), -.006, .006); m = q_ == j; WW[m, sg['mainR']] = (1 - a)[m]; WW[m, J['doigtsR']] = (a * (1 - c2))[m]; WW[m, J['phalR']] = (a * c2)[m]
q = POUCE; m = q_ == 4; a = rampe((X - q[0]) @ u_(q[1] - q[0]), .012, .036); WW[m, sg['mainR']] = (1 - a)[m]; WW[m, J['pouceR']] = a[m]
Wb /= Wb.sum(1, keepdims=True); Wb[zm] = WW
coudes = rampe(np.abs(V[:, 1] - 1.12), .075, .045) * (V[:, 0] < -.15) + rampe(np.abs(V[:, 1] - .455), .075, .045)
for n in range(210): Wn = W1 @ Wb; Wb = np.where((zm | est)[:, None], Wn if n < 3 else Wb, Wn if n < 50 else Wb + (Wn - Wb) * coudes[:, None])
zi = np.where((V0[:, 1] > 1.13) & (V0[:, 1] < 1.47) & (V0[:, 0] < -.045))[0]; WS = W1[zi][:, zi]; ds = np.minimum(rampe(V0[zi, 1], 1.13, 1.20) * rampe(V0[zi, 1], 1.47, 1.43), rampe(V0[zi, 0], -.045, -.10))[:, None]; som = np.maximum(np.asarray(WS.sum(1)), 1e-6); Z = Wb[zi]; co = np.where(Z.max(0) > .02)[0]; Z = Z[:, co]
for _ in range(420): Z = Z + (np.asarray(WS @ Z) / som - Z) * ds
Wb[np.ix_(zi, co)] = Z; dit('poids')

# ---------- Allègement, découpe le long des frontières ----------
CIBLE = int(os.environ.get('FACES', 66000)); X2, F2 = fs.simplify(V.astype(np.float32), F_.astype(np.int32), target_count=CIBLE, agg=2); X2 = np.asarray(X2, float); F2 = np.asarray(F2, np.int64)
a = np.linalg.norm(np.cross(X2[F2[:, 1]] - X2[F2[:, 0]], X2[F2[:, 2]] - X2[F2[:, 0]]), axis=1); X2, F2, _ = compact(X2, F2[a > 1e-12])
PN = lambda X, N: np.c_[X, N * .030]; NX2 = normales(X2, F2); kd, ki = cKDTree(PN(V, Nn)).query(PN(X2, NX2), k=4); w = 1 / (kd + 1e-5) ** 2; w /= w.sum(1, keepdims=True); mel = lambda Z: (Z[ki] * w[..., None]).sum(1)
U2, S2, N2, B2, T2 = mel(U), mel(S_), mel(Nn), mel(Wb), mel(TDV[:, None])[:, 0]; X2[X2[:, 0] > -.0006, 0] = 0; N2[X2[:, 0] == 0, 0] = 0; dit('allégé', len(X2), len(F2))
nx = len(X2); L2 = U2.argmax(1); kd8, ki8 = cKDTree(PN(V, Nn)).query(PN(X2, N2), k=14); w8 = (L[ki8] == L2[:, None]) / (kd8 + 1e-5) ** 2; bon = w8.sum(1) > 0; w8 = w8 / np.maximum(w8.sum(1, keepdims=True), 1e-9); S2 = np.where(bon[:, None], (S_[ki8] * w8[..., None]).sum(1), S2); T2 = np.where(bon, (TDV[ki8] * w8).sum(1), T2); P2 = np.where(PM[L2] > 1, S2.argmax(1), 0); C2 = L2 * KM + P2; AR = []; FO = [[] for _ in range(len(ETI) * KM)]; cache = {}; pp, pn, pb, pt = [], [], [], []
def point(a, c):
    global nx
    k = (min(a, c), max(a, c))
    if k not in cache:
        a, c = k; Z, la, lc = (U2, L2[a], L2[c]) if L2[a] != L2[c] else (S2, P2[a], P2[c]); da = Z[a, la] - Z[a, lc]; dc = Z[c, la] - Z[c, lc]; t = np.clip(da / (da - dc + 1e-12), .04, .96); pp.append(X2[a] * (1 - t) + X2[c] * t); pn.append(N2[a] * (1 - t) + N2[c] * t); pb.append(B2[a] * (1 - t) + B2[c] * t); pt.append(T2[a] * (1 - t) + T2[c] * t); cache[k] = nx; nx += 1
    return cache[k]
for f in F2:
    l = C2[f]
    if l[0] == l[1] == l[2]: FO[l[0]].append(tuple(f)); continue
    if len(set(l)) == 2:
        i = 0 if l[1] == l[2] else 1 if l[0] == l[2] else 2; a, c, d = f[i], f[(i + 1) % 3], f[(i + 2) % 3]; p, q = point(a, c), point(a, d); AR.append((p, q)); FO[l[i]].append((a, p, q)); FO[l[(i + 1) % 3]] += [(p, c, d), (p, d, q)]; continue
    p = [point(f[0], f[1]), point(f[1], f[2]), point(f[2], f[0])]; k = [j - len(X2) for j in p]; pp.append(sum(pp[j] for j in k) / 3); pn.append(sum(pn[j] for j in k)); pb.append(sum(pb[j] for j in k) / 3); pt.append(sum(pt[j] for j in k) / 3); g_ = nx; nx += 1; AR += [(j_, g_) for j_ in p]
    for j in range(3): FO[l[j]] += [(f[j], p[j], g_), (f[j], g_, p[j - 1])]
# Chaque point de coupe est ramené sur la courbe fine : les frontières restent des courbes tendues malgré l'allègement.
cl = L * KM + SP; a_, d_ = cW.row, cW.col; m = (cl[a_] != cl[d_]) & (a_ < d_); a_, d_ = a_[m], d_[m]; g = L[a_] != L[d_]; ua, ud = np.where(g, U[a_, L[a_]] - U[a_, L[d_]], S_[a_, SP[a_]] - S_[a_, SP[d_]]), np.where(g, U[d_, L[a_]] - U[d_, L[d_]], S_[d_, SP[a_]] - S_[d_, SP[d_]]); t = np.clip(ua / (ua - ud + 1e-9), 0, 1)[:, None]
FB_ = V[a_] * (1 - t) + V[d_] * t; FN = Nn[a_] * (1 - t) + Nn[d_] * t; pp = np.array(pp); kb, ib_ = cKDTree(PN(FB_, FN)).query(PN(pp, np.array(pn)), k=8); pr = FB_[ib_].mean(1); ok = kb[:, 0] < .0065; ok &= pp[:, 0] < -.0015; pp[ok] = pr[ok]; dit('courbes', ok.mean().round(3))
ar = np.array(AR) - len(X2); dgr = np.bincount(ar.ravel(), minlength=len(pp)); libre = (dgr == 2) & (pp[:, 0] < -.0015)      # lignes de coupe : lissées le long d'elles-mêmes
for lam in (.5, .5, -.42) * int(4 * (CIBLE / 21000) ** 1.1) + (.5,):
    sm_ = np.zeros_like(pp)
    for k in range(3): sm_[:, k] = np.bincount(ar[:, 0], pp[ar[:, 1], k], len(pp)) + np.bincount(ar[:, 1], pp[ar[:, 0], k], len(pp))
    pp[libre] += lam * (sm_[libre] / 2 - pp[libre])
nu_ = libre & (pp[:, 1] > 1.425) & (pp[:, 1] < 1.575)       # le cou, vu en biais, demande plus de lissage
for lam in (.5, .5, -.30) * 26:
    sm_ = np.zeros_like(pp)
    for k in range(3): sm_[:, k] = np.bincount(ar[:, 0], pp[ar[:, 1], k], len(pp)) + np.bincount(ar[:, 1], pp[ar[:, 0], k], len(pp))
    pp[nu_] += lam * (sm_[nu_] / 2 - pp[nu_])
X2 = np.concatenate([X2, pp]); N2 = np.concatenate([N2, pn]); N2 /= np.linalg.norm(N2, axis=1, keepdims=True); B2 = np.concatenate([B2, pb]); T2 = np.concatenate([T2, pt]); dit('découpé', len(X2))
# Les sommets voisins des lignes de coupe se répartissent régulièrement : aucun bord en dents de scie quand un muscle bombe vers l'œil.
FF_ = np.array([t for l_ in FO for t in l_], np.int64); W3 = adj(FF_, len(X2)); W3.data[:] = 1; W3 = (sp.diags(1 / np.maximum(np.asarray(W3.sum(1)).ravel(), 1)) @ W3).tocsr(); fixe = np.zeros(len(X2), bool); fixe[len(X2) - len(pp):][dgr > 0] = True; mil3 = X2[:, 0] == 0; detail_ = ((X2[:, 1] > 1.50) & (X2[:, 2] > .02)) | (X2[:, 1] < .09) | ((X2[:, 1] < .90) & (X2[:, 0] < -.2))
for lam in (.6, .5, -.45) * 5:
    d3 = (W3 @ X2 - X2) * lam; d3[fixe] = 0; d3[detail_] *= .25; d3[mil3, 0] = 0; X2 = X2 + d3
for _ in range(10): N2 = np.where(detail_[:, None], N2, W3 @ N2)
for _ in range(6): T2 = W3 @ T2
N2[mil3, 0] = 0; N2 /= np.maximum(np.linalg.norm(N2, axis=1, keepdims=True), 1e-9)
b0 = B2.argmax(1); r = np.arange(len(B2)); w0 = B2[r, b0].copy(); B3 = B2.copy(); B3[r, b0] = 0; b1 = B3.argmax(1); w1 = B3[r, b1]; b1 = np.where(w1 > 1e-4, b1, b0); w0 = w0 / (w0 + w1)

# ---------- Écriture ----------
GR = {}
for i, e in enumerate(ETI): GR.setdefault((e['g'], e['n']), []).append(i)
MI = np.arange(NS)
for n, i in list(sg.items()) + list(J.items()):
    if n.endswith('R'): MI[i] = sg[n[:-1] + 'L'] if n in sg else i - 3
mn = X2.min(0) - .002; mx = np.array([-mn[0], X2[:, 1].max() + .002, X2[:, 2].max() + .002]); ext = float((mx - mn).max()); els = []; VB = []; IBO = []; n0 = i0 = 0
RUBANS = []
def ruban(P_, larg, tt=26):
    from scipy.interpolate import CubicSpline
    q = np.array(P_, float); q[:, 0] *= KTE; q[:, 1] = CT[1] + (q[:, 1] - CT[1]) * KTE; c_ = CubicSpline(np.arange(len(q)), q)(np.linspace(0, len(q) - 1, 18)); m = (V[:, 1] > 1.49) & (V[:, 2] > .02); T_, NT = V[m], Nv_[m]; i = cKDTree(T_[:, :2]).query(c_, k=6)[1]; h_ = T_[i].mean(1); h_[:, :2] = c_; n = NT[i].mean(1); n /= np.linalg.norm(n, axis=1, keepdims=True)
    d = np.gradient(h_, axis=0); w = np.cross(n, d); w /= np.linalg.norm(w, axis=1, keepdims=True); e = larg * np.sin(np.linspace(.10, np.pi - .10, 18)) ** .6; X_ = np.empty((36, 3)); X_[::2] = h_ + n * .0016 - w * e[:, None] / 2; X_[1::2] = h_ + n * .0016 + w * e[:, None] / 2; X_[:, 0] = np.minimum(X_[:, 0], 0); RUBANS.append((X_, tt))
Nv_ = normales(V, F_)
ruban([(-.0125, 1.6225), (-.0285, 1.6252), (-.0445, 1.6222)], .0052, 24)      # sourcil, teinte des cheveux
OEIL = os.environ.get('OEIL', '1') == '1'
if OEIL: ruban([(-.0215, 1.6058), (-.0290, 1.6072), (-.0365, 1.6058)], .0042, 28)      # œil : un petit trait sombre
ruban([(0, 1.5708), (-.0060, 1.5706), (-.0112, 1.5752)], .0026)             # dessous du nez
ruban([(0, 1.5462), (-.0095, 1.5466), (-.0215, 1.5480)], .0024)             # bouche, calme
def emet(g, nom, L_, cote):
    """cote : 'R', 'L', ou '' (les deux moitiés soudées en une pièce)."""
    global n0, i0; e = ETI[L_[0]]; vb_ = []; ib_ = []; num = {}
    for m in ((0, 1) if cote == '' else (int(cote == 'L'),)):
        for l in L_:
            for k in range(KM):
                tt = 2 * (1 + k); q = PLATS[l]
                for f in FO[l * KM + k]:
                    for v in (f[::-1] if m else f):
                        c = (v, tt, 2 if cote == '' and X2[v, 0] == 0 else m)
                        if c not in num:
                            num[c] = len(vb_); n = N2[v] * (1 - q) + MN[l, k] * q; n = n / np.linalg.norm(n); s = np.array([-1, 1, 1] if m else [1, 1, 1]); vb_.append((X2[v] * s, n * s, tt, MI[b0[v]] if m else b0[v], MI[b1[v]] if m else b1[v], w0[v], T2[v]))
                        ib_.append(num[c])
    if g == 'tete':
        for X_, tt_ in RUBANS:
            for m in (0, 1):
                s = np.array([-1, 1, 1] if m else [1, 1, 1]); k0 = len(vb_)
                for q0 in X_: vb_.append((q0 * s, np.array([.35, -.93, 0.]), tt_, sg['tete'], sg['tete'], 1., 0.))
                for k in range(0, len(X_) - 2, 2): ib_ += [k0 + k, k0 + k + 1, k0 + k + 2, k0 + k + 1, k0 + k + 3, k0 + k + 2]
    if not ib_: return
    q = np.array([v[0] for v in vb_]); lo, hi = q.min(0), q.max(0); els.append(dict(n=nom, fr=nom, a=e.get('a'), g=g, s=cote, c=1 if e.get('a') else 4, l=1, r=0, r0=0, k=e.get('k', 0), v=[n0, len(vb_)], i=[i0, len(ib_)], o=[round(float(x), 3) for x in q.mean(0)], b=[round(float(x), 3) for x in (*lo, *hi)], f=0, bl=1)); n0 += len(vb_); i0 += len(ib_)
    a = np.zeros(len(vb_), D.dtype); a['p'] = np.round((q - mn) / ext * 65535); a['id'] = len(els) - 1; a['n'] = np.round(np.array([v[1] for v in vb_]) * 127); a['t'] = [v[2] for v in vb_]; a['b'] = [(v[3], v[4]) for v in vb_]; a['w'] = [int(round(v[5] * 255)) for v in vb_]; a['td'] = [int(round(np.clip(v[6], 0, 1) * 255)) for v in vb_]; VB.append(a); IBO.append(np.array(ib_, '<u2'))
for (g, nom), L_ in GR.items():
    for cote in (('',) if g in ('tete', 'cou', 'os', 'bassin', 'cheveux') else ('R', 'L')): emet(g, nom, L_, cote)
vb = np.concatenate(VB); ib = np.concatenate(IBO)
meta = dict(v=M['v'], nv=len(vb), ni=len(ib), min=[float(x) for x in mn], ext=ext, seg=M['seg'], parent=M['parent'], pivot=M['pivot'], reg=M['reg'], els=els, blocs=1)
j = json.dumps(meta, separators=(',', ':'), ensure_ascii=False).encode()
while (12 + len(j)) % 4: j += b' '
raw = b[:4] + struct.pack('<II', struct.unpack('<I', b[4:8])[0], len(j)) + j + vb.tobytes() + ib.tobytes()
open(R + '/js/blocs.js', 'w').write('window.__BLOCS="' + base64.b64encode(raw if '--brut' in sys.argv else gzip.compress(raw, 9)).decode() + '";\n')
dit('pièces', len(els), 'sommets', len(vb), 'faces', len(ib) // 3, 'js', os.path.getsize(R + '/js/blocs.js'))
