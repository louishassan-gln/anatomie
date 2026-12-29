/* L'accueil : un générique de film que le défilement déroule. Un corps, une lampe : elle s'allume, tourne autour de lui, traverse la peau, passe du blanc au rouge.
   Chaque scène : un cadrage, une pose, une lumière, un texte que la lumière découvre. Entre deux scènes la clé baisse et seul le contre-jour reste : rien n'est coupé. */
(function(){
"use strict";
var A = window.ATLAS, U = A.U, S = A.Scene, esc = U.esc, R = Math.PI / 180, ROUGE = [1, .085, .055], TF = Math.tan(11 * Math.PI / 180), BLANC = [1, .975, .94];
/* Poses : degrés par segment (côté droit et gauche libres), poings fermés. */
var POING = {doigtsR: [80, 0, 0], doigtsL: [80, 0, 0], phalR: [95, 0, 0], phalL: [95, 0, 0], pouceR: [0, 0, 30], pouceL: [0, 0, -30]};
var POSE = {
  affiche: Object.assign({bassin: [0, 2, -8], lombaire: [-2, 0, -2], thorax: [-4, -2, -4], cou: [-1, 0, -6], tete: [6, 3, -14], brasR: [-8, 13, -10], brasL: [-6, 14, 8], avantbrasR: [16, 0, 20], avantbrasL: [22, 0, -20], cuisseR: [-2, 4, 0], cuisseL: [4, 8, 6]}, POING),
  profil: Object.assign({bassin: [0, 2, 4], lombaire: [-2, 0, 0], thorax: [-5, -1, -8], cou: [-2, 0, -6], tete: [2, 0, -10], brasR: [-10, 8, -4], brasL: [-6, 9, -4], avantbrasR: [14, 0, 30], avantbrasL: [14, 0, 30], cuisseR: [-3, 2, 0], cuisseL: [6, 4, 6], jambeL: [8, 0, 0]}, POING, {doigtsR: [24, 0, 0], doigtsL: [24, 0, 0], phalR: [30, 0, 0], phalL: [30, 0, 0]}),
  debout: Object.assign({bassin: [0, 0, 4], lombaire: [-3, 0, 0], thorax: [-6, 0, 2], cou: [-3, 0, 2], tete: [6, 0, 4], brasR: [-3, 6, -14], brasL: [-6, 7, -14], avantbrasR: [20, 0, 44], avantbrasL: [24, 0, 44], cuisseR: [0, 8, 6], cuisseL: [0, 8, 6]}, POING)
};
/* La main qui masse l'épaule : un geste comme un autre, sans matériel. */
var MASSE = {sym: false, tenue: 1, sol: 0, cam: [0, 0], A: {p: [0, .935, -.07], pR: [-.13, .063, -.02], aR: [0, -8], kR: [-.2, 0, 1], pL: [.13, .063, .04], aL: [0, 8], kL: [.2, 0, 1], lo: 5, th: 11, co: 9, te: 6, tR: 1, mR: [.150, 1.425, .045], cR: [-.35, -1, .35], gR: [-.55, .35, -.35], fR: .30, mL: [.27, .83, .03], cL: [.3, 0, -1], fL: .35}, B: {th: 15, co: 13, te: 11, mR: [.140, 1.405, .062]}};
/* c : cap et hauteur de caméra (degrés) ; bb : ce que l'on cadre (m) ; l : lumière (voir eng.cine) ; tour : de combien la lampe tourne pendant la scène. */
function scenes(tel){
  var ex = U.EX.length, mu = A.D.muscles.length, pi = A.DOULEURS.length, d = tel ? 0 : 1;
  return [
    {id: "ouverture", nom: "Atlas", po: "affiche", c: [10, -11], bb: [[-.27, tel ? 1.02 : 1.10, -.2], [.27, 1.74, .2]], tour: 38, l: {k: [-.92, .46, -.12], f: [.8, 0, .4], r: [.9, .25, -.45], fI: .05, seuil: .22}},
    {id: "exos", nom: "Exercices", ex: "tractions", c: [-164, -7], bb: tel ? [[-.44, 1.42, -.2], [.44, 2.40, .2]] : [[-.5, 1.20, -.2], [.5, 2.42, .2]], po2: .62, tour: 60, n: ex, u: "exercices", t: "Voir qui|travaille.", s: "Le muscle qui travaille en premier est en rouge.", a: ["#exos", "Exercices"], l: {k: [-.62, .80, .18], f: [.8, -.1, .4], r: [.9, .1, -.5], fI: .07, seuil: .24}},
    {id: "corps", nom: "Corps", po: "profil", c: [52, 2], bb: tel ? [[-.22, 1.16, -.2], [.22, 1.75, .2]] : [[-.30, .98, -.26], [.30, 1.74, .26]], po2: .44, tour: 70, n: 7, u: "couches", t: "Descendre|jusqu'à l'os.", s: mu + " muscles, de la peau au squelette.", a: ["#corps", "Corps"], l: {k: [.72, .66, .30], f: [-.8, 0, .4], r: [-.9, .2, -.5], fI: .08, seuil: .16}},
    {id: "douleurs", nom: "Douleurs", ex: "masse", c: [-26, -7], bb: tel ? [[-.27, 1.14, -.2], [.27, 1.68, .2]] : [[-.32, 1.0, -.2], [.32, 1.68, .2]], po2: .44, tour: 56, n: pi, u: "pistes", t: "Situer|la douleur.", s: "L'endroit, le geste, la cause probable.", a: ["#douleurs", "Douleurs"], rouge: 1, l: {k: [.55, .92, .34], f: [-.9, .1, .3], r: [-.95, .1, -.5], fI: .16, seuil: .26}},
    {id: "methode", nom: "Méthode", ex: "curl_barre", c: [-32, -6], bb: tel ? [[-.10, 1.10, -.1], [.36, 1.64, .3]] : [[-.12, 1.02, -.1], [.40, 1.62, .3]], po2: .46, tour: 50, n: "10-20", u: "séries", t: "Doser|la semaine.", s: "Par muscle et par semaine, ni plus ni moins.", a: ["#methode", "Méthode"], rouge: 1, l: {k: [-.70, .74, .30], f: [.8, -.1, .4], r: [.9, .2, -.5], fI: .14, seuil: .20}},
    {id: "fin", nom: "Entrer", po: "debout", c: [-12, -15], bb: tel ? [[-.36, .06, -.2], [.36, 1.76, .2]] : [[-.36, .30, -.2], [.36, 1.76, .2]], tour: 40, l: {k: [-.45, .95, -.18], f: [.7, 0, .5], r: [.92, .2, -.42], fI: .05, seuil: .16, rI: 1}, contre: 1}
  ];
}
/* Repères des images d'attente (outil : A.Film.affiche) : cadre pris dans la page de référence, point visé et échelle (pixels par mètre). */
var AFFICHES = {"h-nuit-tel": {w: 390, h: 700, x: 195, y: 210.5, t: 702.77}, "h-jour-tel": {w: 390, h: 703, x: 195, y: 213.5, t: 702.77}, "f-nuit-tel": {w: 390, h: 695, x: 195, y: 205.5, t: 702.77}, "f-jour-tel": {w: 390, h: 697, x: 195, y: 207.5, t: 702.77}, "h-nuit-bur": {w: 809.3, h: 760, x: 372, y: 305.5, t: 1184.78}, "h-jour-bur": {w: 814.7, h: 762.7, x: 374.7, y: 308.2, t: 1184.78}, "f-nuit-bur": {w: 684, h: 750.7, x: 310.7, y: 296.2, t: 1184.78}, "f-jour-bur": {w: 690.7, h: 753.3, x: 313.3, y: 298.8, t: 1184.78}};
A.PageAccueil = function(h){
  var tel = U.tel(), SC = scenes(tel), n = SC.length, jour = U.jour(), calme = U.calme();
  /* Image d'attente : le corps de la première scène, déjà éclairé ; le vrai prend sa place sans qu'on le voie. */
  var nAF = [U.femme() ? "f" : "h", jour ? "jour" : "nuit", tel ? "tel" : "bur"].join("-"), AF = U.P.tete === "visage" ? null : AFFICHES[nAF];
  function ligne(t){ return t.split("|").map(function(l, i){ return '<span class="g-l" style="--i:' + i + '">' + esc(l) + "</span>"; }).join(""); }
  function mot(a, c){ return '<a class="g-mot ' + (c || "") + '" href="' + a[0] + '">' + esc(a[1]) + "</a>"; }
  var FIN = [["#exos", "Exercices"], ["#muscles", "Muscles"], ["#corps", "Corps"], ["#planches", "Planche"], ["#douleurs", "Douleurs"], ["#methode", "Méthode"]].map(function(x){ var p = (A.PAGES || []).filter(function(q){ return q[0] === x[0].slice(1); })[0]; return p ? [x[0], p[1]] : x; });
  h.innerHTML = '<div class="g-film" style="--n:' + n + '"><div class="g-plateau"><div class="g-acteur">' + (AF ? '<img class="g-poster" alt="" src="img/accueil/' + nAF + '.webp" decoding="async">' : "") + '</div><h1 class="g-atlas" aria-label="Atlas"><b aria-hidden="true">ATLAS</b></h1>' + SC.map(function(s, i){
    var c = s.id === "ouverture" ? '<p class="g-sous">' + ligne("Le corps|au travail.") + '</p><p class="g-pied"><a class="g-mot" href="#exos">Entrer</a><span class="g-def">Défiler</span></p>'
      : s.id === "fin" ? '<nav class="g-nav" aria-label="Pages">' + FIN.map(function(x, k){ return '<a class="g-l" style="--i:' + k + '" href="' + x[0] + '">' + esc(x[1]) + "</a>"; }).join("") + "</nav>"
      : '<p class="g-nb"><b class="g-l" style="--i:0">' + s.n + '</b><span class="g-l" style="--i:1">' + s.u + '</span></p><h2 class="g-t">' + ligne(s.t) + '</h2><p class="g-s g-l" style="--i:2">' + esc(s.s) + '</p><p class="g-a g-l" style="--i:3">' + mot(s.a) + "</p>";
    return '<section class="g-sc g-' + s.id + (s.rouge ? " g-rge" : "") + '" aria-label="' + s.nom + '">' + c + "</section>"; }).join("") + "</div></div>";
  var film = U.$(".g-film", h), pl = U.$(".g-plateau", h), act = U.$(".g-acteur", h), sec = U.$$(".g-sc", h), V = A.Vue3D, C = A.C3D, Ci = A.Cine;
  var fx = Ci.monter(pl, {grain: .8, vignette: 1, sol: 1});
  var e = null, prof = null, bas = null, p = 0, cible = 0, raf = 0, mort = false, der = 0, tps = 0, nais = 0, lueur = 0, voile = 0, demande = false, repos = 0, cour = -1, acc = 0, pal = "", cou = 1, elan = Ci.ressort(34, 7), vit = 0, ad = Ci.adou;
  function mesurer(){ var r = film.getBoundingClientRect(); cible = Math.max(0, Math.min(n - 1, -r.top / Math.max(1, film.offsetHeight - pl.clientHeight) * (n - 1))); }
  /* Place du corps dans l'image : au-dessus du texte sur téléphone, face au texte sur ordinateur. */
  function marge(k){ var W = pl.clientWidth, H = pl.clientHeight, s = SC[k].id; if (W < 860) return s === "ouverture" ? {l: -W * .06, r: -W * .06, t: H * .06, b: H * .22} : s === "fin" ? {l: W * .34, r: -W * .20, t: H * .05, b: H * .10} : s === "methode" ? {l: -W * .1, r: -W * .02, t: H * .02, b: H * .42} : {l: 0, r: 0, t: H * .04, b: H * .42}; return s === "ouverture" ? {l: 0, r: 0, t: -H * .03, b: -H * .02} : s === "fin" ? {l: W * .40, r: 0, t: H * .05, b: H * .06} : s === "methode" ? {l: W * .56, r: -W * .06, t: H * .04, b: H * .06} : {l: W * .42, r: W * .02, t: H * .04, b: H * .06}; }
  function textes(){
    var i = Math.round(p); if (i !== cour){ cour = i; sec.forEach(function(s, k){ s.classList.toggle("la", k === i); s.inert = k !== i; }); h.dataset.sc = SC[i].id; }
    for (var k = Math.max(0, i - 1); k <= Math.min(n - 1, i + 1); k++){ var d = p - k, r = calme ? (k === i ? 1 : 0) : k === 0 ? Math.min(nais, 1 - ad((d - .14) / .30)) : k === n - 1 ? ad((d + .42) / .34) : 1 - ad((Math.abs(d) - .16) / .28); sec[k].style.setProperty("--r", r.toFixed(3)); sec[k].style.setProperty("--d", d.toFixed(3)); sec[k].classList.toggle("sort", d > 0); }
    var a = calme ? (cour === 0 ? 1 : 0) : Math.min(nais, 1 - ad((p - .10) / .34)); pl.style.setProperty("--at", a.toFixed(3)); pl.style.setProperty("--ap", p.toFixed(3));
  }
  /* Le corps vit : souffle, poids qui passe d'une jambe à l'autre, bras et tête qui suivent avec retard. */
  function vivre(q, t, s, f){
    function m(n, x, d){ if (q[n]) q[n] = C.qMul(q[n], C.qAxe(x[0], x[1], x[2], d * f)); }
    var so = Math.sin(s * 1.45), so2 = Math.sin(s * 1.45 - .55), po = Math.sin(s * .47) + .35 * Math.sin(s * .83 + 1), po2 = Math.sin(s * .47 - .7) + .35 * Math.sin(s * .83 + .3);
    m("thorax", [1, 0, 0], -1.5 * so); m("lombaire", [1, 0, 0], .5 * so); m("cou", [1, 0, 0], .9 * so2); m("ceintureR", [0, 0, 1], -1.5 * so); m("ceintureL", [0, 0, 1], 1.5 * so); m("brasR", [0, 0, 1], -1.1 * so2 - .8 * po2); m("brasL", [0, 0, 1], 1.1 * so2 - .8 * po2); m("avantbrasR", [1, 0, 0], -1.6 * so2); m("avantbrasL", [1, 0, 0], -1.4 * po2);
    m("bassin", [0, 0, 1], 1.1 * po); m("lombaire", [0, 0, 1], -.9 * po); m("thorax", [0, 0, 1], -.6 * po2); m("cuisseR", [0, 0, 1], -1.1 * po); m("cuisseL", [0, 0, 1], -1.1 * po); m("tete", [0, 1, 0], 2.4 * Math.sin(s * .31) + vit * 5); m("cou", [0, 1, 0], vit * 4); m("thorax", [0, 1, 0], vit * 5);
    return [t[0] - .006 * po * f, t[1] + .0015 * so * f, t[2]];
  }
  function pose(k){ var x = SC[k], g, r, q, t; if (x.ex){ g = geste(x.ex); r = g.a(calme ? .75 : S.tempo(A.GESTES[x.ex] || MASSE, tps), calme ? null : tps); return {q: Object.assign({}, r.q), t: r.t}; } q = V.qDeg(POSE[x.po], "R", U.femme()); t = q.t || [0, 0, 0]; if (!calme) t = vivre(q.q, t, tps, 1); return {q: q.q, t: t}; }
  var masse = {}; function geste(id){ if (id !== "masse") return S.geste(id); var k = U.femme() ? "f" : "h"; return masse[k] || (masse[k] = A.Rig.preparer(k === "f" ? Object.assign({}, MASSE, {A: Object.assign({}, MASSE.A, {mR: [.118, 1.408, .040]}), B: Object.assign({}, MASSE.B, {mR: [.110, 1.392, .056]})}) : MASSE, S.meta())); }
  function couche(d){ return !e.fusion ? 1 : d < -.24 ? 1 : d < .09 ? 2 : d < .20 ? 4 : 7; }
  function eclat(d){ return [-.24, .09, .20].reduce(function(m, x){ return Math.min(m, ad(Math.abs(d - x) / .05)); }, 1); }
  function lerp3(a, b, u){ return [0, 1, 2].map(function(i){ return a[i] + (b[i] - a[i]) * u; }); }
  function tourne(v, d){ var c = Math.cos(d * R), s = Math.sin(d * R); return [v[0] * c + v[2] * s, v[1], -v[0] * s + v[2] * c]; }
  function lampe(k){ return SC[k].rouge ? (jour ? [.90, .12, .07] : ROUGE) : jour ? [1, 1, 1] : BLANC; }
  function lumiere(k){ var s = SC[k], L = s.l, d = p - k, sg = L.k[0] < 0 ? 1 : -1; return {k: tourne(L.k, sg * d * s.tour), f: L.f, r: L.r, fI: L.fI, rI: L.rI == null ? 1 : L.rI, seuil: L.seuil, lampe: lampe(k), contre: s.contre ? ROUGE : lampe(k), po2: s.po2 || 1.6}; }
  function palette(k){ if (k === pal) return; pal = k; e.palette({jour: jour, roles: SC[k].id === "exos" ? {dorsal: "P", grand_rond: "S"} : {}}); }
  /* Entre deux scènes, la clé baisse presque jusqu'au noir ; de même (voile) quand le corps change de moteur sous nos yeux. */
  function cle(){ return jour ? 1 : (1 - .94 * Math.pow(Math.sin(Math.PI * ad((p - Math.floor(p) - .26) / .48)), 1.4)) * (1 - .96 * ad(voile)); }
  function placer(){
    var im = U.$(".g-poster", act); if (!im) return; var W = pl.clientWidth, H = pl.clientHeight, m = marge(0), s = SC[0], c = cadre(s.bb, s.c[0] * R, s.c[1] * R, 1, m, W, H), t = H / (2 * TF * c) / AF.t; im.style.width = AF.w * t + "px"; im.style.height = AF.h * t + "px"; im.style.left = W / 2 + (m.l - m.r) / 2 - AF.x * t + "px"; im.style.top = H / 2 + (m.t - m.b) / 2 - AF.y * t + "px";
  }
  /* Même calcul que le moteur (camPour) : la distance de la caméra pour ce cadrage. */
  function cadre(bb, yaw, pitch, k, m, w, H){ var fw = Math.max(.2, 1 - (m.l + m.r) / w), fh = Math.max(.2, 1 - (m.t + m.b) / H), ex = (bb[1][0] - bb[0][0]) / 2, ey = (bb[1][1] - bb[0][1]) / 2, ez = (bb[1][2] - bb[0][2]) / 2, hw = Math.abs(Math.cos(yaw)) * ex + Math.abs(Math.sin(yaw)) * ez, hh = ey * Math.cos(pitch) + Math.hypot(ex, ez) * Math.abs(Math.sin(pitch)); return Math.max(hh * k / (TF * fh), hw * k / (TF * (w / H) * fw)) + Math.hypot(ex, ez) * .3; }
  function corps(dt){
    if (!e) return; tps += dt; var a = Math.floor(p), b = Math.min(n - 1, a + 1), u = ad((p - a - .30) / .40), k = u < .5 ? a : b, x = SC[k].ex;
    var pa = pose(a), pb = b === a ? pa : pose(b), q = {}; Object.keys(Object.assign({}, pa.q, pb.q)).forEach(function(s){ var m = pa.q[s] || [0, 0, 0, 1], y = pb.q[s] || [0, 0, 0, 1], d = m[0] * y[0] + m[1] * y[1] + m[2] * y[2] + m[3] * y[3] < 0 ? -1 : 1, r = [0, 1, 2, 3].map(function(i){ return m[i] * (1 - u) + y[i] * d * u; }), l = Math.hypot(r[0], r[1], r[2], r[3]) || 1; q[s] = r.map(function(v){ return v / l; }); });
    e.poseDirecte(q, lerp3(pa.t, pb.t, u));
    if (x){ var g = geste(x); if (acc !== x){ e.accessoires(g.acc); acc = x; } } else if (acc){ e.accessoires(null); acc = 0; }
    var ma = marge(a), mb = marge(b), mg = {}; ["l", "r", "t", "b"].forEach(function(s){ mg[s] = ma[s] + (mb[s] - ma[s]) * u; });
    function cam(i, m){ var s = SC[i], d = p - i, c = e.camPour(s.bb, (s.c[0] + d * 26) * R, (s.c[1] + d * 5) * R, 1 - d * .07, m); return c; }
    var ca = cam(a, ma), cb = cam(b, mb), c = {}; ["pitch", "dist", "tx", "ty", "tz"].forEach(function(s){ c[s] = ca[s] + (cb[s] - ca[s]) * u; }); var dy = cb.yaw - ca.yaw; dy = ((dy + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI; c.yaw = ca.yaw + dy * u; c.dist += Math.sin(Math.PI * u) * .35; if (!calme){ c.yaw += Math.sin(tps * .21) * .05 + vit * .10; c.pitch += Math.sin(tps * .17 + 1) * .012; }
    e.regler(c, mg); palette(k);
    var cc = SC[k].id === "corps" ? couche(p - k) : 1; if (cc !== cou){ cou = cc; e.couche(cc, 0); if (e.fusion) e.style("cine"); }
    /* La lumière : baisse entre deux scènes, reprend sur la suivante ; à la naissance, le contre-jour d'abord, la clé ensuite. */
    var A0 = lumiere(a), B0 = lumiere(b), noir = cle(), L = {}, na = ad((lueur - .25) / .75), pul = calme ? 1 : 1 + .018 * Math.sin(tps * 5.1) * Math.sin(tps * 1.7) ;
    L.k = lerp3(A0.k, B0.k, u); L.f = lerp3(A0.f, B0.f, u); L.r = lerp3(A0.r, B0.r, u); L.lampe = lerp3(A0.lampe, B0.lampe, u); L.contre = lerp3(A0.contre, B0.contre, u); L.fI = (A0.fI + (B0.fI - A0.fI) * u) * na; L.rI = (A0.rI + (B0.rI - A0.rI) * u) * ad(lueur / .5); L.seuil = A0.seuil + (B0.seuil - A0.seuil) * u + (1 - na) * .7;
    L.kI = noir * na * pul * (SC[k].id === "corps" && e.fusion ? .06 + .94 * eclat(p - k) : 1) * 1.24; L.vif = calme ? 0 : 1; /* Sous la peau : la lampe s'ouvre, l'ombre garde la couleur du muscle, sinon la chair se perd dans le noir. */
    if (cc > 1){ L.fI = .42 * na; L.f = [-.75, .1, .7]; L.seuil = cc > 6 ? .02 : -.12; L.teinte = cc > 6 ? .2 : .6; L.kI *= 1.12; } else L.teinte = 0;
    if (jour){ L.noir = [.05, .043, .04]; L.contour = 1; L.rI = 0; L.fI *= .5; L.grain = .16; L.kI = 1.3; L.seuil -= .20; } else L.contour = 0;
    L.rayon = A0.po2 + (B0.po2 - A0.po2) * u; L.doux = .55; L.centre = [c.tx, c.ty, c.tz]; if (jour) L.rayon = 0; e.cine(L);
  }
  function image(t){
    raf = 0; if (mort) return; var vrai = der ? Math.min(.3, (t - der) / 1000) : .016, dt = Math.min(.05, vrai), d = cible - p; der = t; p = calme || Math.abs(d) < .0005 ? cible : p + d * (1 - Math.pow(.002, dt)); nais = calme ? 1 : Math.min(1, nais + vrai / 1.1); if (e) lueur = calme ? 1 : Math.min(1, lueur + dt / 1.7); vit = calme ? 0 : elan(Math.max(-1, Math.min(1, d * 1.6)), dt);
    if (prof){ if (calme || Math.abs(p - 2) > .55) passer(); else { voile = Math.min(1, voile + dt / .45); if (voile >= 1) passer(); } } else if (voile > 0) voile = Math.max(0, voile - dt / .8);
    repos = Math.abs(d) < .002 ? repos + vrai : 0; approcher(); textes(); corps(dt); if (poster) poster.style.opacity = 1 - ad((p - .08) / .3); if (!document.hidden && film.getBoundingClientRect().bottom > 20 && (e && !calme || nais < 1 || p !== cible)) lancer(); else der = 0;
  }
  function lancer(){ if (!raf && !mort) raf = requestAnimationFrame(image); }
  function defile(ev){ mesurer(); if (ev && ev.type === "resize" && poster) placer(); lancer(); }
  /* L'anatomie complète (7,9 Mo) n'est demandée qu'à l'approche de sa scène, ou au repos si la connexion est rapide ; elle est préparée hors de la page (ouvrier.js). */
  function rapide(){ var c = navigator.connection; if (c && c.saveData) return false; if (c && c.downlink) return c.downlink >= 8; var x = performance.getEntriesByType("resource").filter(function(q){ return /donnees\.js/.test(q.name); })[0]; return !!x && (x.transferSize === 0 || x.transferSize / Math.max(1, x.responseEnd - x.responseStart) > 1200); }
  function approcher(){ if (demande || !e || !(p > .75 && p < 3 || repos > 5 && rapide())) return; demande = true; S.profond(act).then(function(y){ if (mort){ y.e.detruire(); return; } prof = y; lancer(); }).catch(function(){}); }
  function habiller(x){ e = x; e.style("cine"); e.etat.halo = 0; acc = 0; pal = ""; cou = 1; }
  /* L'anatomie complète est prête : le corps change de moteur, dans la même pose, sans que l'image bouge. */
  function passer(){ var x = prof; prof = null; S.geste("tractions"); S.lacher(act); bas = x; x.cv.style.visibility = ""; x.e.pause(false); habiller(x.e); act.dataset.complet = 1; }
  addEventListener("scroll", defile, {passive: true}); addEventListener("resize", defile); document.addEventListener("visibilitychange", lancer);
  var poster = AF && U.$(".g-poster", h), sur = false; mesurer(); p = cible; if (poster){ if (p > .4){ poster.remove(); poster = null; } else { placer(); var allumer = function(){ sur = !e; if (sur) poster.classList.add("la"); }; poster.onerror = function(){ if (poster) poster.remove(); poster = null; }; if (poster.complete && poster.naturalWidth) allumer(); else poster.onload = allumer; } }
  textes(); lancer();
  S.prendre(act).then(function(x){ if (mort) return; habiller(x); lueur = sur && poster ? 1 : 0; repos = 0; lancer();
    /* Le vrai corps remplace l'image dans la même pose et la même lumière ; sans image, il s'allume. */
    requestAnimationFrame(function(){ setTimeout(function(){ act.classList.add("vivant"); var q = poster; poster = null; if (q) setTimeout(function(){ q.remove(); }, sur ? 900 : 0); }, 60); });
  }).catch(function(){ nais = 1; if (!poster) pl.classList.add("sans3d"); textes(); });
  /* Pour les captures et les contrôles : une image exacte, scène x (0 à 5, décimales permises), au temps t. */
  A.Film = {image: function(x, t){ if (!e) return false; if (raf){ cancelAnimationFrame(raf); raf = 0; } mort = true; if (prof) passer(); voile = 0; p = cible = x; nais = lueur = 1; tps = t || 0; vit = 0; textes(); corps(0); e.rendreMaintenant(); return e.fusion ? "complet" : "dessin"; },
    complet: function(){ demande = true; return S.profond(act).then(function(y){ prof = y; passer(); }); },
    /* Fabrique l'image d'attente : le corps seul, sans grain, rogné ; x, y : point visé dans l'image, t : pixels par mètre. */
    affiche: function(){ this.image(0, 0); e.cine({grain: 0, vif: 0}); e.rendreMaintenant(); var cv = U.$(".scene-cv", act), k = cv.width / pl.clientWidth, c = document.createElement("canvas"), g; c.width = cv.width; c.height = cv.height; g = c.getContext("2d"); g.drawImage(cv, 0, 0); var d = g.getImageData(0, 0, c.width, c.height).data, X0 = 1e9, Y0 = 1e9, X1 = 0, Y1 = 0; for (var y = 0; y < c.height; y += 2) for (var x = 0; x < c.width; x += 2) if (d[(y * c.width + x) * 4 + 3] > 8){ if (x < X0) X0 = x; if (x > X1) X1 = x; if (y < Y0) Y0 = y; if (y > Y1) Y1 = y; } X1 = Math.min(c.width, X1 + 2); Y1 = Math.min(c.height, Y1 + 2); var o = document.createElement("canvas"); o.width = X1 - X0; o.height = Y1 - Y0; o.getContext("2d").drawImage(c, -X0, -Y0); var m = marge(0); return {url: o.toDataURL("image/png"), w: +(o.width / k).toFixed(1), h: +(o.height / k).toFixed(1), x: +(pl.clientWidth / 2 + (m.l - m.r) / 2 - X0 / k).toFixed(1), y: +(pl.clientHeight / 2 + (m.t - m.b) / 2 - Y0 / k).toFixed(1), t: +(pl.clientHeight / (2 * TF * e.etat.cam.dist)).toFixed(2)}; }};
  return {detruire: function(){ mort = true; if (raf) cancelAnimationFrame(raf); removeEventListener("scroll", defile); removeEventListener("resize", defile); document.removeEventListener("visibilitychange", lancer); fx.detruire(); if (prof) prof.e.detruire(); if (bas){ bas.e.detruire(); bas.cv.remove(); } S.lacher(act); }};
};
})();
