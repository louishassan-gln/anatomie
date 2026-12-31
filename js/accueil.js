/* L'accueil v5 : film de studio clair-obscur. Un corps, une lampe sculptée : contre-jour continu sans trou noir,
   ressorts amortis, respiration organique, parallaxe subtile (souris / gyroscope) et rail de 6 chapitres cliquable. */
(function(){
"use strict";
var A = window.ATLAS, U = A.U, S = A.Scene, esc = U.esc, R = Math.PI / 180, TF = Math.tan(11 * Math.PI / 180);
var ROUGE = [1, .10, .055], ROUGE_R = [1, .18, .08], BLANC = [1, .968, .925], BLANC_R = [1, .98, .95];

var POING = {doigtsR: [80, 0, 0], doigtsL: [80, 0, 0], phalR: [95, 0, 0], phalL: [95, 0, 0], pouceR: [0, 0, 30], pouceL: [0, 0, -30]};
var POSE = {
  affiche: Object.assign({bassin: [0, 2, -8], lombaire: [-2, 0, -2], thorax: [-4, -2, -4], cou: [-1, 0, -6], tete: [6, 3, -14], brasR: [-8, 13, -10], brasL: [-6, 14, 8], avantbrasR: [16, 0, 20], avantbrasL: [22, 0, -20], cuisseR: [-2, 4, 0], cuisseL: [4, 8, 6]}, POING),
  profil: Object.assign({bassin: [0, 2, 4], lombaire: [-2, 0, 0], thorax: [-5, -1, -8], cou: [-2, 0, -6], tete: [2, 0, -10], brasR: [-10, 8, -4], brasL: [-6, 9, -4], avantbrasR: [14, 0, 30], avantbrasL: [14, 0, 30], cuisseR: [-3, 2, 0], cuisseL: [6, 4, 6], jambeL: [8, 0, 0]}, POING, {doigtsR: [24, 0, 0], doigtsL: [24, 0, 0], phalR: [30, 0, 0], phalL: [30, 0, 0]}),
  debout: Object.assign({bassin: [0, 0, 4], lombaire: [-3, 0, 0], thorax: [-6, 0, 2], cou: [-3, 0, 2], tete: [6, 0, 4], brasR: [-3, 6, -14], brasL: [-6, 7, -14], avantbrasR: [20, 0, 44], avantbrasL: [24, 0, 44], cuisseR: [0, 8, 6], cuisseL: [0, 8, 6]}, POING)
};
var MASSE = {sym: false, tenue: 1, sol: 0, cam: [0, 0], A: {p: [0, .935, -.07], pR: [-.13, .063, -.02], aR: [0, -8], kR: [-.2, 0, 1], pL: [.13, .063, .04], aL: [0, 8], kL: [.2, 0, 1], lo: 5, th: 11, co: 9, te: 6, tR: 1, mR: [.150, 1.425, .045], cR: [-.35, -1, .35], gR: [-.55, .35, -.35], fR: .30, mL: [.27, .83, .03], cL: [.3, 0, -1], fL: .35}, B: {th: 15, co: 13, te: 11, mR: [.140, 1.405, .062]}};

function scenes(tel){
  var ex = U.EX.length, mu = A.D.muscles.length, pi = A.DOULEURS.length;
  return [
    {id: "ouverture", nom: "Atlas", po: "affiche", c: [10, -11], bb: [[-.27, tel ? 1.02 : 1.10, -.2], [.27, 1.74, .2]], tour: 38,
      l: {k: [-.90, .48, -.16], f: [.82, .02, .42], r: [.92, .26, -.48], kI: 1.34, fI: .032, rI: 1.28, seuil: .29, bord: .026, demi: .30, creux: .68, rond: 1.48, eclat: .74, grain: .22, fin: .013}},
    {id: "exos", nom: "Exercices", ex: "tractions", c: [-164, -7], bb: tel ? [[-.44, 1.42, -.2], [.44, 2.40, .2]] : [[-.5, 1.20, -.2], [.5, 2.42, .2]], po2: .62, tour: 60, n: ex, u: "exercices", t: "Voir qui|travaille.", s: "Placements corps entier, variantes et 4 profils.", a: ["#exos", "Exercices"],
      l: {k: [-.64, .78, .14], f: [.80, -.08, .40], r: [.92, .14, -.52], kI: 1.36, fI: .048, rI: 1.24, seuil: .26, bord: .030, demi: .34, creux: .66, rond: 1.44, eclat: .78, grain: .22, fin: .013}},
    {id: "corps", nom: "Planche 2D", po: "profil", c: [52, 2], bb: tel ? [[-.22, 1.16, -.2], [.22, 1.75, .2]] : [[-.30, .98, -.26], [.30, 1.74, .26]], po2: .46, tour: 70, n: 7, u: "couches", t: "Descendre|jusqu'à l'os.", s: mu + " muscles, de la peau au squelette.", a: ["#planche", "Planche 2D"],
      l: {k: [.74, .62, .28], f: [-.82, .04, .44], r: [-.90, .22, -.48], kI: 1.28, fI: .075, rI: 1.12, seuil: .17, bord: .038, demi: .42, creux: .58, rond: 1.34, eclat: .62, grain: .20, fin: .012}},
    {id: "douleurs", nom: "Douleurs", ex: "masse", c: [-26, -7], bb: tel ? [[-.27, 1.14, -.2], [.27, 1.68, .2]] : [[-.32, 1.0, -.2], [.32, 1.68, .2]], po2: .46, tour: 56, n: pi, u: "pistes", t: "Situer|la douleur.", s: "L'endroit, le geste, les causes évidentes en tête.", a: ["#douleurs", "Douleurs"], rouge: 1,
      l: {k: [.56, .88, .30], f: [-.88, .10, .34], r: [-.94, .16, -.52], kI: 1.34, fI: .105, rI: 1.36, seuil: .27, bord: .028, demi: .34, creux: .70, rond: 1.50, eclat: .82, grain: .24, fin: .014}},
    {id: "methode", nom: "Méthode", ex: "curl_barre", c: [-32, -6], bb: tel ? [[-.10, 1.10, -.1], [.36, 1.64, .3]] : [[-.12, 1.02, -.1], [.40, 1.62, .3]], po2: .48, tour: 50, n: "10-20", u: "séries", t: "Doser|la semaine.", s: "7 repères clairs pour structurer chaque séance.", a: ["#methode", "Méthode"], rouge: 1,
      l: {k: [-.72, .70, .24], f: [.82, -.08, .38], r: [.92, .22, -.50], kI: 1.38, fI: .090, rI: 1.32, seuil: .24, bord: .026, demi: .32, creux: .72, rond: 1.52, eclat: .86, grain: .23, fin: .014}},
    {id: "fin", nom: "Entrer", po: "debout", c: [-12, -15], bb: tel ? [[-.36, .06, -.2], [.36, 1.76, .2]] : [[-.36, .30, -.2], [.36, 1.76, .2]], tour: 40, contre: 1,
      l: {k: [-.38, .92, -.42], f: [.70, 0, .48], r: [.90, .24, -.48], kI: .18, fI: .022, rI: 1.58, seuil: .44, bord: .032, demi: .24, creux: .78, rond: 1.56, eclat: .92, grain: .26, fin: .015}}
  ];
}

var AFFICHES = {"h-nuit-tel": {w: 390, h: 700, x: 195, y: 210.5, t: 702.77}, "h-jour-tel": {w: 390, h: 703, x: 195, y: 213.5, t: 702.77}, "f-nuit-tel": {w: 390, h: 695, x: 195, y: 205.5, t: 702.77}, "f-jour-tel": {w: 390, h: 697, x: 195, y: 207.5, t: 702.77}, "h-nuit-bur": {w: 809.3, h: 760, x: 372, y: 305.5, t: 1184.78}, "h-jour-bur": {w: 814.7, h: 762.7, x: 374.7, y: 308.2, t: 1184.78}, "f-nuit-bur": {w: 684, h: 750.7, x: 310.7, y: 296.2, t: 1184.78}, "f-jour-bur": {w: 690.7, h: 753.3, x: 313.3, y: 298.8, t: 1184.78}};

A.PageAccueil = function(h){
  var tel = U.tel(), SC = scenes(tel), n = SC.length, jour = U.jour(), calme = U.calme();
  var nAF = [U.femme() ? "f" : "h", jour ? "jour" : "nuit", tel ? "tel" : "bur"].join("-"), AF = AFFICHES[nAF];
  function ligne(t){ return t.split("|").map(function(l, i){ return '<span class="g-l" style="--i:' + i + '">' + esc(l) + "</span>"; }).join(""); }
  function mot(a, c){ return '<a class="g-mot ' + (c || "") + '" href="' + a[0] + '">' + esc(a[1]) + "</a>"; }
  var FIN = [["#exos", "Exos"], ["#renfo", "Renforcer"], ["#douleurs", "Douleurs"], ["#planche", "Planche 2D"], ["#methode", "Méthode"]].map(function(x){ var p = (A.PAGES || []).filter(function(q){ return q[0] === x[0].slice(1); })[0]; return p ? [x[0], p[1]] : x; });

  h.innerHTML = '<div class="g-film" style="--n:' + n + '"><div class="g-plateau"><div class="g-acteur">' + (AF ? '<img class="g-poster" alt="" src="img/accueil/' + nAF + '.webp" decoding="async">' : "") + '</div><h1 class="g-atlas" aria-label="Atlas"><b aria-hidden="true">ATLAS</b></h1>' + SC.map(function(s){
    var c = s.id === "ouverture" ? '<p class="g-sous">' + ligne("Le corps|au travail.") + '</p><p class="g-pied"><span class="g-liens"><a class="g-mot" href="#exos">Exos</a><a class="g-mot" href="#renfo">Renforcer</a><a class="g-mot" href="#douleurs">Douleurs</a></span><span class="g-def">Défiler</span></p>'
      : s.id === "fin" ? '<nav class="g-nav" aria-label="Pages">' + FIN.map(function(x, k){ return '<a class="g-l" style="--i:' + k + '" href="' + x[0] + '">' + esc(x[1]) + "</a>"; }).join("") + "</nav>"
      : '<p class="g-nb"><b class="g-l" style="--i:0">' + s.n + '</b><span class="g-l" style="--i:1">' + s.u + '</span></p><h2 class="g-t">' + ligne(s.t) + '</h2><p class="g-s g-l" style="--i:2">' + esc(s.s) + '</p><p class="g-a g-l" style="--i:3">' + mot(s.a) + "</p>";
    return '<section class="g-sc g-' + s.id + (s.rouge ? " g-rge" : "") + '" aria-label="' + s.nom + '">' + c + "</section>";
  }).join("") +
  '<nav class="g-rail" aria-label="Chapitres"><i class="g-rfil"></i>' + SC.map(function(s, i){
    return '<button type="button" class="g-tick" data-i="' + i + '" aria-label="' + esc(s.nom) + '"><span class="g-tnom">' + esc(s.nom) + '</span><i class="g-tbar"></i></button>';
  }).join("") + "</nav></div></div>";

  var film = U.$(".g-film", h), pl = U.$(".g-plateau", h), act = U.$(".g-acteur", h), sec = U.$$(".g-sc", h), rail = U.$(".g-rail", h), ticks = U.$$(".g-tick", h), V = A.Vue3D, C = A.C3D, Ci = A.Cine;
  var fx = Ci.monter(pl, {grain: .75, vignette: 1, sol: 1});
  var e = null, prof = null, bas = null, p = 0, cible = 0, raf = 0, mort = false, der = 0, tps = 0, nais = 0, lueur = 0, voile = 0, demande = false, repos = 0, cour = -1, acc = 0, pal = "", cou = 1;
  var elan = Ci.ressort(26, 9.8), vit = 0, ad = Ci.adou;
  var mx = 0, my = 0, px = 0, py = 0, elX = Ci.ressort(18, 8.2), elY = Ci.ressort(18, 8.2), g0 = null;

  function mesurer(){ var r = film.getBoundingClientRect(); cible = Math.max(0, Math.min(n - 1, -r.top / Math.max(1, film.offsetHeight - pl.clientHeight) * (n - 1))); }
  function marge(k){ var W = pl.clientWidth, H = pl.clientHeight, s = SC[k].id; if (W < 860) return s === "ouverture" ? {l: -W * .06, r: -W * .06, t: H * .06, b: H * .22} : s === "fin" ? {l: W * .34, r: -W * .20, t: H * .05, b: H * .10} : s === "methode" ? {l: -W * .1, r: -W * .02, t: H * .02, b: H * .42} : {l: 0, r: 0, t: H * .04, b: H * .42}; return s === "ouverture" ? {l: 0, r: 0, t: -H * .03, b: -H * .02} : s === "fin" ? {l: W * .40, r: 0, t: H * .05, b: H * .06} : s === "methode" ? {l: W * .56, r: -W * .06, t: H * .04, b: H * .06} : {l: W * .42, r: W * .02, t: H * .04, b: H * .06}; }

  function textes(){
    var i = Math.round(p);
    if (i !== cour){
      cour = i;
      sec.forEach(function(s, k){ s.classList.toggle("la", k === i); s.inert = k !== i; });
      ticks.forEach(function(b, k){ b.classList.toggle("la", k === i); b.setAttribute("aria-current", k === i ? "step" : "false"); });
      h.dataset.sc = SC[i].id;
    }
    for (var k = Math.max(0, i - 1); k <= Math.min(n - 1, i + 1); k++){
      var d = p - k, r = calme ? (k === i ? 1 : 0) : k === 0 ? Math.min(nais, 1 - ad((d - .14) / .30)) : k === n - 1 ? ad((d + .42) / .34) : 1 - ad((Math.abs(d) - .16) / .28);
      sec[k].style.setProperty("--r", r.toFixed(3)); sec[k].style.setProperty("--d", d.toFixed(3)); sec[k].classList.toggle("sort", d > 0);
    }
    var a0 = Math.floor(p), b0 = Math.min(n - 1, a0 + 1), u0 = ad((p - a0 - .25) / .50);
    var rge = ((SC[a0].rouge || SC[a0].contre ? (SC[a0].contre ? .75 : 1) : 0) * (1 - u0)) + ((SC[b0].rouge || SC[b0].contre ? (SC[b0].contre ? .75 : 1) : 0) * u0);
    var a = calme ? (cour === 0 ? 1 : 0) : Math.min(nais, 1 - ad((p - .10) / .34));
    pl.style.setProperty("--at", a.toFixed(3)); pl.style.setProperty("--ap", p.toFixed(3));
    pl.style.setProperty("--rge", rge.toFixed(3)); pl.style.setProperty("--px", px.toFixed(3)); pl.style.setProperty("--py", py.toFixed(3));
    rail.style.setProperty("--pr", (p / (n - 1)).toFixed(4));
  }

  /* Respiration organique asymétrique (cycle ~5,3 s) + chaîne distale déphasée. */
  function vivre(q, t, s, f){
    function m(n2, x, d){ if (q[n2]) q[n2] = C.qMul(q[n2], C.qAxe(x[0], x[1], x[2], d * f)); }
    var w = s * 1.18, so = Math.sin(w) + .22 * Math.sin(2 * w - .6), so2 = Math.sin(w - .48) + .22 * Math.sin(2 * (w - .48) - .6);
    var po = Math.sin(s * .39) + .28 * Math.sin(s * .71 + 1.1), po2 = Math.sin(s * .39 - .65) + .28 * Math.sin(s * .71 + .45);
    m("thorax", [1, 0, 0], -1.25 * so); m("lombaire", [1, 0, 0], .42 * so); m("cou", [1, 0, 0], .72 * so2);
    m("ceintureR", [0, 0, 1], -1.15 * so); m("ceintureL", [0, 0, 1], 1.15 * so);
    m("brasR", [0, 0, 1], -.85 * so2 - .55 * po2); m("brasL", [0, 0, 1], .85 * so2 - .55 * po2);
    m("avantbrasR", [1, 0, 0], -1.15 * so2); m("avantbrasL", [1, 0, 0], -1.0 * po2);
    m("bassin", [0, 0, 1], .82 * po); m("lombaire", [0, 0, 1], -.68 * po); m("thorax", [0, 0, 1], -.48 * po2);
    m("cuisseR", [0, 0, 1], -.82 * po); m("cuisseL", [0, 0, 1], -.82 * po);
    m("tete", [0, 1, 0], 1.65 * Math.sin(s * .27) + vit * 4.2); m("cou", [0, 1, 0], vit * 3.2); m("thorax", [0, 1, 0], vit * 3.8);
    return [t[0] - .0045 * po * f, t[1] + .0020 * so * f, t[2]];
  }

  function pose(k){ var x = SC[k], g, r, q, t; if (x.ex){ g = geste(x.ex); r = g.a(calme ? .75 : S.tempo(A.GESTES[x.ex] || MASSE, tps), calme ? null : tps); return {q: Object.assign({}, r.q), t: r.t}; } q = V.qDeg(POSE[x.po], "R", U.femme()); t = q.t || [0, 0, 0]; if (!calme) t = vivre(q.q, t, tps, 1); return {q: q.q, t: t}; }
  var masse = {}; function geste(id){ if (id !== "masse") return S.geste(id); var k = U.femme() ? "f" : "h"; return masse[k] || (masse[k] = A.Rig.preparer(k === "f" ? Object.assign({}, MASSE, {A: Object.assign({}, MASSE.A, {mR: [.118, 1.408, .040]}), B: Object.assign({}, MASSE.B, {mR: [.110, 1.392, .056]})}) : MASSE, S.meta())); }
  function couche(d){ return !e.fusion ? 1 : d < -.24 ? 1 : d < .09 ? 2 : d < .20 ? 4 : 7; }
  function eclat(d){ return [-.24, .09, .20].reduce(function(m, x){ return Math.min(m, ad(Math.abs(d - x) / .05)); }, 1); }
  function lerp(x, y, t){ return x + (y - x) * t; }
  function lerp3(a, b, u){ return [0, 1, 2].map(function(i){ return a[i] + (b[i] - a[i]) * u; }); }
  function tourne(v, d){ var c = Math.cos(d * R), s = Math.sin(d * R); return [v[0] * c + v[2] * s, v[1], -v[0] * s + v[2] * c]; }
  function lampe(k){ return SC[k].rouge ? (jour ? [.90, .12, .07] : ROUGE) : jour ? [1, 1, 1] : BLANC; }
  function contre(k){ return (SC[k].contre || SC[k].rouge) ? (jour ? [.90, .12, .07] : ROUGE_R) : jour ? [1, 1, 1] : BLANC_R; }
  function lumiere(k){
    var s = SC[k], L = s.l, d = p - k, sg = L.k[0] < 0 ? 1 : -1;
    return Object.assign({}, L, {k: tourne(L.k, sg * d * s.tour), lampe: lampe(k), contre: contre(k), po2: s.po2 || 1.6});
  }
  function palette(k){ if (k === pal) return; pal = k; e.palette({jour: jour, roles: SC[k].id === "exos" ? {dorsal: "P", grand_rond: "S"} : {}}); }
  function dipFrac(){ return jour ? 0 : Math.pow(Math.sin(Math.PI * ad((p - Math.floor(p) - .24) / .52)), 1.8); }

  function placer(){
    var im = U.$(".g-poster", act); if (!im) return; var W = pl.clientWidth, H = pl.clientHeight, m = marge(0), s = SC[0], c = cadre(s.bb, s.c[0] * R, s.c[1] * R, 1, m, W, H), t = H / (2 * TF * c) / AF.t;
    im.style.width = AF.w * t + "px"; im.style.height = AF.h * t + "px"; im.style.left = W / 2 + (m.l - m.r) / 2 - AF.x * t + "px"; im.style.top = H / 2 + (m.t - m.b) / 2 - AF.y * t + "px";
  }
  function cadre(bb, yaw, pitch, k, m, w, H){ var fw = Math.max(.2, 1 - (m.l + m.r) / w), fh = Math.max(.2, 1 - (m.t + m.b) / H), ex = (bb[1][0] - bb[0][0]) / 2, ey = (bb[1][1] - bb[0][1]) / 2, ez = (bb[1][2] - bb[0][2]) / 2, hw = Math.abs(Math.cos(yaw)) * ex + Math.abs(Math.sin(yaw)) * ez, hh = ey * Math.cos(pitch) + Math.hypot(ex, ez) * Math.abs(Math.sin(pitch)); return Math.max(hh * k / (TF * fh), hw * k / (TF * (w / H) * fw)) + Math.hypot(ex, ez) * .3; }

  function corps(dt){
    if (!e) return; tps += dt;
    var a = Math.floor(p), b = Math.min(n - 1, a + 1), u = ad((p - a - .25) / .50), k = u < .5 ? a : b, x = SC[k].ex;
    var pa = pose(a), pb = b === a ? pa : pose(b), q = {};
    Object.keys(Object.assign({}, pa.q, pb.q)).forEach(function(s){
      var m = pa.q[s] || [0, 0, 0, 1], y = pb.q[s] || [0, 0, 0, 1], d = m[0] * y[0] + m[1] * y[1] + m[2] * y[2] + m[3] * y[3] < 0 ? -1 : 1, r = [0, 1, 2, 3].map(function(i){ return m[i] * (1 - u) + y[i] * d * u; }), l = Math.hypot(r[0], r[1], r[2], r[3]) || 1;
      q[s] = r.map(function(v){ return v / l; });
    });
    e.poseDirecte(q, lerp3(pa.t, pb.t, u));
    if (x){ var g = geste(x); if (acc !== x){ e.accessoires(g.acc); acc = x; } } else if (acc){ e.accessoires(null); acc = 0; }
    var ma = marge(a), mb = marge(b), mg = {}; ["l", "r", "t", "b"].forEach(function(s){ mg[s] = ma[s] + (mb[s] - ma[s]) * u; });
    function cam(i, m){ var s = SC[i], d = p - i; return e.camPour(s.bb, (s.c[0] + d * 26) * R, (s.c[1] + d * 5) * R, 1 - d * .07, m); }
    var ca = cam(a, ma), cb = cam(b, mb), c = {}; ["pitch", "dist", "tx", "ty", "tz"].forEach(function(s){ c[s] = ca[s] + (cb[s] - ca[s]) * u; });
    var dy = cb.yaw - ca.yaw; dy = ((dy + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI;
    c.yaw = ca.yaw + dy * u; c.dist += Math.sin(Math.PI * u) * .22;
    if (!calme){ c.yaw += Math.sin(tps * .19) * .038 + vit * .085 + px * .065; c.pitch += Math.sin(tps * .15 + 1) * .009 + py * .028; }
    e.regler(c, mg); palette(k);
    var cc = SC[k].id === "corps" ? couche(p - k) : 1; if (cc !== cou){ cou = cc; e.couche(cc, 0); if (e.fusion) e.style("cine"); }

    /* Lumière clair-obscur continue : jamais de trou noir entre scènes grâce au flare du contre-jour. */
    var A0 = lumiere(a), B0 = lumiere(b), dip = dipFrac(), noir = jour ? 1 : (1 - .62 * dip) * (1 - .55 * ad(voile)), na = ad((lueur - .18) / .82), pul = calme ? 1 : 1 + .016 * Math.sin(tps * 4.4) * Math.sin(tps * 1.5), L = {};
    L.k = tourne(lerp3(A0.k, B0.k, u), px * 7); L.k[1] -= py * .09;
    L.f = lerp3(A0.f, B0.f, u); L.r = lerp3(A0.r, B0.r, u);
    L.lampe = lerp3(A0.lampe, B0.lampe, u); L.contre = lerp3(A0.contre, B0.contre, u);
    ["fI", "rI", "seuil", "bord", "demi", "creux", "rond", "eclat", "grain", "fin"].forEach(function(m){ L[m] = lerp(A0[m], B0[m], u); });
    L.fI *= na;
    L.rI *= (1 + .46 * dip) * ad(lueur / .42);
    L.seuil += (1 - na) * .48;
    L.kI = lerp(A0.kI, B0.kI, u) * noir * na * pul * (SC[k].id === "corps" && e.fusion ? .24 + .76 * eclat(p - k) : 1);
    L.vif = calme ? 0 : 1;
    if (cc > 1){ L.fI = .36 * na; L.f = [-.75, .1, .7]; L.seuil = cc > 6 ? .04 : -.08; L.bord = .042; L.creux = .48; L.teinte = cc > 6 ? .22 : .58; L.kI *= 1.08; } else L.teinte = 0;
    if (jour){ L.noir = [.05, .043, .04]; L.contour = 1; L.rI = 0; L.fI *= .5; L.grain = .16; L.kI = 1.3; L.seuil -= .20; } else L.contour = 0;
    L.rayon = lerp(A0.po2, B0.po2, u); L.doux = .55; L.centre = [c.tx, c.ty, c.tz]; if (jour) L.rayon = 0;
    e.cine(L);
  }

  function image(t){
    raf = 0; if (mort) return;
    var vrai = der ? Math.min(.3, (t - der) / 1000) : .016, dt = Math.min(.05, vrai), d = cible - p; der = t;
    p = calme || Math.abs(d) < .0003 ? cible : p + d * (1 - Math.pow(.0012, dt));
    nais = calme ? 1 : Math.min(1, nais + vrai / 1.05);
    if (e) lueur = calme ? 1 : Math.min(1, lueur + dt / 1.45);
    vit = calme ? 0 : elan(Math.max(-1, Math.min(1, d * 1.6)), dt);
    px = calme ? 0 : elX(mx, dt); py = calme ? 0 : elY(my, dt);
    if (prof){ if (calme || Math.abs(p - 2) > .55) passer(); else { voile = Math.min(1, voile + dt / .32); if (voile >= 1) passer(); } } else if (voile > 0) voile = Math.max(0, voile - dt / .55);
    repos = Math.abs(d) < .002 ? repos + vrai : 0; approcher(); textes(); corps(dt);
    if (poster) poster.style.opacity = 1 - ad((p - .08) / .3);
    if (!document.hidden && film.getBoundingClientRect().bottom > 20 && (e && !calme || nais < 1 || p !== cible)) lancer(); else der = 0;
  }
  function lancer(){ if (!raf && !mort) raf = requestAnimationFrame(image); }
  function defile(ev){ mesurer(); if (ev && ev.type === "resize" && poster) placer(); lancer(); }
  function onPtr(ev){ if (calme || ev.pointerType === "touch") return; mx = Math.max(-1, Math.min(1, (ev.clientX / Math.max(1, innerWidth) - .5) * 2)); my = Math.max(-1, Math.min(1, (ev.clientY / Math.max(1, innerHeight) - .5) * 2)); lancer(); }
  function onOut(){ mx = my = 0; }
  function onGyro(ev){ if (calme || ev.gamma == null || ev.beta == null) return; if (!g0) g0 = [ev.gamma, ev.beta]; mx = Math.max(-1, Math.min(1, (ev.gamma - g0[0]) / 22)); my = Math.max(-1, Math.min(1, (ev.beta - g0[1]) / 22)); lancer(); }

  rail.addEventListener("click", function(ev){
    var b = ev.target.closest(".g-tick"); if (!b) return;
    var k = +b.dataset.i, top = film.getBoundingClientRect().top + scrollY + (k / (n - 1)) * Math.max(1, film.offsetHeight - pl.clientHeight);
    scrollTo({top: top, behavior: calme ? "auto" : "smooth"});
  });

  function rapide(){ var c = navigator.connection; if (c && c.saveData) return false; if (c && c.downlink) return c.downlink >= 8; var x = performance.getEntriesByType("resource").filter(function(q){ return /donnees\.js/.test(q.name); })[0]; return !!x && (x.transferSize === 0 || x.transferSize / Math.max(1, x.responseEnd - x.responseStart) > 1200); }
  function approcher(){ if (demande || !e || !(p > .75 && p < 3 || repos > 5 && rapide())) return; demande = true; S.profond(act).then(function(y){ if (mort){ y.e.detruire(); return; } prof = y; lancer(); }).catch(function(){}); }
  function habiller(x){ e = x; e.style("cine"); e.etat.halo = 0; acc = 0; pal = ""; cou = 1; }
  function passer(){ var x = prof; prof = null; S.geste("tractions"); S.lacher(act); bas = x; x.cv.style.visibility = ""; x.e.pause(false); habiller(x.e); act.dataset.complet = 1; }

  addEventListener("scroll", defile, {passive: true}); addEventListener("resize", defile); document.addEventListener("visibilitychange", lancer);
  addEventListener("pointermove", onPtr, {passive: true}); document.addEventListener("pointerleave", onOut); addEventListener("deviceorientation", onGyro, {passive: true});

  var poster = AF && U.$(".g-poster", h), sur = false; mesurer(); p = cible;
  if (poster){ if (p > .4){ poster.remove(); poster = null; } else { placer(); var allumer = function(){ sur = !e; if (sur) poster.classList.add("la"); }; poster.onerror = function(){ if (poster) poster.remove(); poster = null; }; if (poster.complete && poster.naturalWidth) allumer(); else poster.onload = allumer; } }
  textes(); lancer();
  S.prendre(act).then(function(x){ if (mort) return; habiller(x); lueur = sur && poster ? 1 : 0; repos = 0; lancer();
    requestAnimationFrame(function(){ setTimeout(function(){ act.classList.add("vivant"); var q = poster; poster = null; if (q) setTimeout(function(){ q.remove(); }, sur ? 900 : 0); }, 60); });
  }).catch(function(){ nais = 1; if (!poster) pl.classList.add("sans3d"); textes(); });

  A.Film = {image: function(x, t){ if (!e) return false; if (raf){ cancelAnimationFrame(raf); raf = 0; } mort = true; if (prof) passer(); voile = 0; px = py = mx = my = 0; p = cible = x; nais = lueur = 1; tps = t || 0; vit = 0; textes(); corps(0); e.rendreMaintenant(); return e.fusion ? "complet" : "dessin"; },
    complet: function(){ demande = true; return S.profond(act).then(function(y){ prof = y; passer(); }); },
    affiche: function(){ this.image(0, 0); e.cine({grain: 0, vif: 0}); e.rendreMaintenant(); var cv = U.$(".scene-cv", act), k = cv.width / pl.clientWidth, c = document.createElement("canvas"), g; c.width = cv.width; c.height = cv.height; g = c.getContext("2d"); g.drawImage(cv, 0, 0); var d = g.getImageData(0, 0, c.width, c.height).data, X0 = 1e9, Y0 = 1e9, X1 = 0, Y1 = 0; for (var y = 0; y < c.height; y += 2) for (var x = 0; x < c.width; x += 2) if (d[(y * c.width + x) * 4 + 3] > 8){ if (x < X0) X0 = x; if (x > X1) X1 = x; if (y < Y0) Y0 = y; if (y > Y1) Y1 = y; } X1 = Math.min(c.width, X1 + 2); Y1 = Math.min(c.height, Y1 + 2); var o = document.createElement("canvas"); o.width = X1 - X0; o.height = Y1 - Y0; o.getContext("2d").drawImage(c, -X0, -Y0); var m = marge(0); return {url: o.toDataURL("image/png"), w: +(o.width / k).toFixed(1), h: +(o.height / k).toFixed(1), x: +(pl.clientWidth / 2 + (m.l - m.r) / 2 - X0 / k).toFixed(1), y: +(pl.clientHeight / 2 + (m.t - m.b) / 2 - Y0 / k).toFixed(1), t: +(pl.clientHeight / (2 * TF * e.etat.cam.dist)).toFixed(2)}; }};

  return {detruire: function(){ mort = true; if (raf) cancelAnimationFrame(raf); removeEventListener("scroll", defile); removeEventListener("resize", defile); document.removeEventListener("visibilitychange", lancer); removeEventListener("pointermove", onPtr); document.removeEventListener("pointerleave", onOut); removeEventListener("deviceorientation", onGyro); fx.detruire(); if (prof) prof.e.detruire(); if (bas){ bas.e.detruire(); bas.cv.remove(); } S.lacher(act); }};
};
})();
