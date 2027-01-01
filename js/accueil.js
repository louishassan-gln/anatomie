/* L'accueil : une affiche, puis un film court mené par le défilement.
   Affiche : le corps porte le mot ATLAS à bout de bras ; dessous, les entrées de l'application.
   Film : se placer (tractions) → combien (squat) → j'ai mal (lumière rouge) → le mot revient dans les mains, avec les mêmes entrées.
   Une image fixe par scène (img/accueil, outils/affiches.py) tient l'écran tant que le corps vivant n'est pas prêt, ou s'il ne peut pas venir. */
(function(){
"use strict";
var A = window.ATLAS, U = A.U, S = A.Scene, esc = U.esc, R = Math.PI / 180, TF = Math.tan(11 * Math.PI / 180), ad = A.Cine.adou;
var ROUGE = [1, .10, .055], ROUGE_J = [.90, .12, .07], BLANC = [1, .968, .925], UN = [1, 1, 1];

/* Deux gestes propres à l'accueil, au format de js/gestes.js. */
var DEBOUT = {p: [0, .935, -.07], pR: [-.15, .063, -.02], aR: [0, -10], kR: [-.2, 0, 1], pL: [.15, .063, -.02], aL: [0, 10], kL: [.2, 0, 1]};
var PORTER = {tenue: 1, sol: 0, cam: [0, 0], A: Object.assign({lo: -3, th: -4, co: 7, te: 2, mR: [-.30, 1.80, .06], cR: [-.75, -.6, .7], gR: [1, 0, 0], f: .5}, DEBOUT), B: {mR: [-.27, 2.03, .0]}};
var MASSE = {sym: false, tenue: 1, sol: 0, cam: [0, 0], A: {p: [0, .935, -.07], pR: [-.13, .063, -.02], aR: [0, -8], kR: [-.2, 0, 1], pL: [.13, .063, .04], aL: [0, 8], kL: [.2, 0, 1], lo: 5, th: 11, co: 9, te: 6, tR: 1, mR: [.150, 1.425, .045], cR: [-.35, -1, .35], gR: [-.55, .35, -.35], fR: .30, mL: [.27, .83, .03], cL: [.3, 0, -1], fL: .35}, B: {th: 15, co: 13, te: 11, mR: [.140, 1.405, .062]}};
var POIDS = .62; /* où en sont les bras quand le mot repose dessus */

/* Lampes : k clé, f appoint, r contre-jour ; le reste règle la trame du style « cine ». */
var SC = [
  {id: "ouverture", ex: "porter", c: [-11, -9], bb: [[-.31, 1.30, -.1], [.31, 2.12, .1]], tour: 34, po2: 1.5,
    l: {k: [-.86, .42, .30], f: [.82, .02, .42], r: [.92, .26, -.48], kI: 1.36, fI: .10, rI: 1.32, seuil: .18, bord: .026, demi: .30, creux: .68, rond: 1.48, eclat: .74, grain: .20, fin: .013}},
  {id: "placer", ex: "tractions", c: [-164, -7], bb: [[-.44, 1.34, -.2], [.44, 2.36, .2]], large: .66, tour: 50, po2: .72,
    l: {k: [-.64, .78, .14], f: [.80, -.08, .40], r: [.92, .14, -.52], kI: 1.36, fI: .06, rI: 1.24, seuil: .24, bord: .030, demi: .34, creux: .66, rond: 1.44, eclat: .78, grain: .20, fin: .013}},
  {id: "combien", ex: "squat", c: [-34, -6], bb: [[-.37, .80, -.1], [.37, 1.70, .1]], large: .98, tour: 40, po2: 1.1,
    l: {k: [-.72, .70, .30], f: [.82, -.08, .38], r: [.92, .22, -.50], kI: 1.36, fI: .07, rI: 1.32, seuil: .22, bord: .028, demi: .32, creux: .70, rond: 1.50, eclat: .82, grain: .20, fin: .013}},
  {id: "mal", ex: "masse", c: [-26, -7], bb: [[-.25, 1.16, -.15], [.25, 1.72, .15]], tour: 46, po2: .6, rouge: 1,
    l: {k: [.56, .88, .30], f: [-.88, .10, .34], r: [-.94, .16, -.52], kI: 1.34, fI: .105, rI: 1.36, seuil: .27, bord: .028, demi: .34, creux: .70, rond: 1.50, eclat: .82, grain: .22, fin: .014}},
  {id: "fin", ex: "porter", c: [11, -9], bb: [[-.31, 1.30, -.1], [.31, 2.12, .1]], tour: 34, po2: 1.5, rouge: 1,
    l: {k: [.86, .42, .30], f: [-.82, .02, .42], r: [-.92, .26, -.48], kI: 1.36, fI: .13, rI: 1.36, seuil: .18, bord: .028, demi: .30, creux: .70, rond: 1.50, eclat: .80, grain: .22, fin: .014}}
], n = SC.length;
/* Longueur du film, en hauteurs d'écran : la tenue de chaque scène, puis le passage d'une scène à l'autre. */
var TENUE = [.10, .85, 1, .75, .12], PASSE = .60, TOTAL = TENUE.reduce(function(a, b){ return a + b; }, 0) + PASSE * (n - 1);
/* p : 0 … n-1, une unité par scène ; la scène k est tenue de k - .2 à k + .2. */
var CLES = (function(){ var L = [[0, 0]], s = 0; for (var k = 0; k < n; k++){ s += TENUE[k]; L.push([s, Math.min(n - 1, k + .2)]); if (k < n - 1){ s += PASSE; L.push([s, k + .8]); } } return L; })();
function relier(x, de, vers){ for (var i = 1; i < CLES.length; i++){ var a = CLES[i - 1], b = CLES[i]; if (x <= b[de] || i === CLES.length - 1) return a[vers] + (b[vers] - a[vers]) * Math.max(0, Math.min(1, (x - a[de]) / ((b[de] - a[de]) || 1))); } }

/* Images fixes : largeur, hauteur, place du centre de la vue, échelle (points par mètre). Écrit par outils/affiches.py. */
var AFFICHES = {"ouverture-h-nuit": {w: 457.6, h: 822.9, x: 224, y: 182.9, t: 641.98}, "placer-h-nuit": {w: 784, h: 862.4, x: 384, y: 222.4, t: 515.45}, "combien-h-nuit": {w: 595.2, h: 549.3, x: 316.8, y: 27.5, t: 402.79}, "mal-h-nuit": {w: 460.8, h: 852.8, x: 163.2, y: 212.8, t: 926.94}, "fin-h-nuit": {w: 456.5, h: 822.9, x: 232.5, y: 182.9, t: 641.98}, "ouverture-h-jour": {w: 461.9, h: 825.1, x: 226.1, y: 185.1, t: 641.98}, "placer-h-jour": {w: 786.1, h: 864.5, x: 386.1, y: 224.5, t: 515.45}, "combien-h-jour": {w: 598.4, h: 553.6, x: 317.9, y: 29.6, t: 402.79}, "mal-h-jour": {w: 467.2, h: 857.1, x: 166.4, y: 217.1, t: 926.94}, "fin-h-jour": {w: 461.9, h: 825.1, x: 234.7, y: 185.1, t: 641.98}, "ouverture-f-nuit": {w: 426.7, h: 818.7, x: 209.1, y: 178.7, t: 641.98}, "placer-f-nuit": {w: 784, h: 862.4, x: 384, y: 222.4, t: 515.45}, "combien-f-nuit": {w: 595.2, h: 550.4, x: 316.8, y: 28.5, t: 402.79}, "mal-f-nuit": {w: 461.9, h: 847.5, x: 169.6, y: 207.5, t: 926.94}, "fin-f-nuit": {w: 426.7, h: 818.7, x: 216.5, y: 178.7, t: 641.98}, "ouverture-f-jour": {w: 430.9, h: 820.8, x: 211.2, y: 180.8, t: 641.98}, "placer-f-jour": {w: 786.1, h: 864.5, x: 386.1, y: 224.5, t: 515.45}, "combien-f-jour": {w: 597.3, h: 552.5, x: 317.9, y: 29.6, t: 402.79}, "mal-f-jour": {w: 468.3, h: 850.7, x: 172.8, y: 210.7, t: 926.94}, "fin-f-jour": {w: 430.9, h: 820.8, x: 218.7, y: 180.8, t: 641.98}};

function lerp(x, y, t){ return x + (y - x) * t; }
function lerp3(a, b, u){ return [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)]; }
function tourne(v, d){ var c = Math.cos(d * R), s = Math.sin(d * R); return [v[0] * c + v[2] * s, v[1], -v[0] * s + v[2] * c]; }
/* Même calcul que camPour du moteur, sans le moteur. */
function camera(k, d, m, W, H){
  var s = SC[k], b = W >= 860 && s.large ? [[-s.large, s.bb[0][1], s.bb[0][2]], [s.large, s.bb[1][1], s.bb[1][2]]] : s.bb, yaw = (s.c[0] + d * 22) * R, pitch = (s.c[1] + d * 4) * R, fw = Math.max(.2, 1 - (m.l + m.r) / W), fh = Math.max(.2, 1 - (m.t + m.b) / H), ex = (b[1][0] - b[0][0]) / 2, ey = (b[1][1] - b[0][1]) / 2, ez = (b[1][2] - b[0][2]) / 2;
  var hw = Math.abs(Math.cos(yaw)) * ex + Math.abs(Math.sin(yaw)) * ez, hh = ey * Math.cos(pitch) + Math.hypot(ex, ez) * Math.abs(Math.sin(pitch)), z = 1 - d * .06;
  return {yaw: yaw, pitch: pitch, dist: Math.max(hh * z / (TF * fh), hw * z / (TF * (W / H) * fw)) + Math.hypot(ex, ez) * .3, tx: (b[0][0] + b[1][0]) / 2, ty: (b[0][1] + b[1][1]) / 2, tz: (b[0][2] + b[1][2]) / 2};
}
function projeter(q, c, m, W, H){
  var x = q[0] - c.tx, y = q[1] - c.ty, z = q[2] - c.tz, sy = Math.sin(c.yaw), cy = Math.cos(c.yaw), sp = Math.sin(c.pitch), cp = Math.cos(c.pitch), f = H / (2 * TF * (c.dist - (x * sy * cp + y * sp + z * cy * cp)));
  return [W / 2 + (m.l - m.r) / 2 + (x * cy - z * sy) * f, H / 2 + (m.t - m.b) / 2 - (y * cp - (x * sy + z * cy) * sp) * f];
}

/* ---------- Textes ---------- */
function entrees(){
  var v = A.vus ? A.vus()[0] : null, L = [["#exos", "Trouver un exercice"], ["#douleurs", "J'ai mal"], ["#combien", "Combien"]];
  if (v) L.unshift(["#exo-" + U.lien(v.id), A.nomExo ? A.nomExo(v)[0] : v.n, "Reprendre"]);
  return '<nav class="g-ent" aria-label="Entrées">' + L.map(function(x){ return '<a href="' + x[0] + '">' + (x[2] ? "<small>" + x[2] + "</small>" : "") + "<b>" + esc(x[1]) + "</b></a>"; }).join("") + "</nav>";
}
function lignes(L){ return '<ul class="g-li">' + L.map(function(x){ return "<li><b>" + esc(x[0]) + "</b><span>" + esc(x[1]) + "</span></li>"; }).join("") + "</ul>"; }
function lien(h, t){ return '<a class="g-mot" href="' + h + '">' + esc(t) + "</a>"; }
var BUTS = [["force", "Force"], ["volume", "Volume"], ["sante", "Santé"], ["resistance", "Résistance"]];
function contenu(id){
  if (id === "ouverture") return '<button type="button" class="g-sous">La réponse entre deux séries.</button>' + entrees();
  if (id === "fin") return entrees();
  if (id === "placer"){
    var c = A.CONSIGNES && A.CONSIGNES.tractions, P = c ? [0, 2, 3].map(function(i){ return c.p[i]; }) : [["Prise", "un peu plus large que les épaules"], ["Tirer", "coudes vers les poches"], ["Arrivée", "menton au-dessus de la barre"]];
    return '<h2 class="g-t">Se placer.</h2>' + lignes(P) + lien("#exo-tractions", "Voir les tractions");
  }
  if (id === "combien") return '<h2 class="g-t">Combien.</h2><p class="g-buts">' + BUTS.map(function(b, i){ return '<button type="button" data-b="' + i + '">' + b[1] + "</button>"; }).join("") + '</p><p class="g-nb"><b></b><span></span></p>' + lien("#combien", "Choisir son but");
  return '<h2 class="g-t">J\'ai mal.</h2>' + lignes([["0 à 2", "continuer, corriger le geste"], ["3 à 5", "alléger la charge"], ["6 à 10", "arrêter, changer d'exercice"]]) + lien("#douleurs", "Montrer où");
}

A.PageAccueil = function(h){
  var tel = U.tel(), jour = U.jour(), calme = U.calme(), sx = U.femme() ? "f" : "h", suf = "-" + sx + "-" + (jour ? "jour" : "nuit");
  h.innerHTML = '<div class="g-film" style="height:' + (TOTAL + 1) * 100 + 'svh"><div class="g-plateau"><h1 class="g-atlas" aria-label="Atlas"><b aria-hidden="true">ATLAS</b></h1><div class="g-acteur"></div><i class="g-bas" aria-hidden="true"></i>' +
    SC.map(function(s){ return '<section class="g-sc g-' + s.id + '" aria-label="' + ({ouverture: "Accueil", placer: "Se placer", combien: "Combien", mal: "J'ai mal", fin: "Entrer"})[s.id] + '">' + contenu(s.id) + "</section>"; }).join("") + "</div></div>";
  var film = U.$(".g-film", h), pl = U.$(".g-plateau", h), act = U.$(".g-acteur", h), mot = U.$(".g-atlas", h), bas = U.$(".g-bas", h), sec = U.$$(".g-sc", h), li = sec.map(function(s){ return U.$$("li", s); }), bt = U.$$(".g-buts button", h), nb = U.$(".g-nb", h);
  var e = null, p = 0, cible = 0, raf = 0, mort = false, der = 0, tps = 0, lueur = 0, cour = -1, acc = "", pal = "", but = -1, act0 = {}, image1 = false;
  var elan = A.Cine.ressort(26, 9.8), vit = 0, elX = A.Cine.ressort(18, 8.2), elY = A.Cine.ressort(18, 8.2), mx = 0, my = 0, px = 0, py = 0;
  var W = 1, H = 1, MG = [], BAS = [];

  /* ---------- Mise en page : le corps occupe ce que le texte laisse libre ---------- */
  function mesurer(){
    W = pl.clientWidth || 1; H = pl.clientHeight || 1; tel = U.tel();
    MG = sec.map(function(s, k){
      var id = SC[k].id, porte = SC[k].ex === "porter", haut = tel ? (porte ? Math.max(52, H * .075) : id === "placer" ? 44 : 34) : porte ? 56 : 40, b = H - s.offsetTop;
      if (tel) return {l: 0, r: 0, t: haut, b: b - (porte ? 0 : id === "mal" ? H * .02 : 0)};
      return {l: W * .40, r: W * .03, t: haut, b: 64};
    });
    BAS = sec.map(function(s){ return tel ? s.offsetTop : H - 64; });
    cadrerMot(); lire();
  }
  function lire(){ var r = film.getBoundingClientRect(), s = -r.top / H; cible = relier(Math.max(0, Math.min(TOTAL, s)), 0, 1); if (calme) cible = Math.round(cible); }
  function defiler(x, doux){ scrollTo({top: film.getBoundingClientRect().top + scrollY + relier(x, 1, 0) * H, behavior: calme || !doux ? "auto" : "smooth"}); }

  /* ---------- Le mot, posé dans les mains ---------- */
  var LARGE = 3.3;
  function cadrerMot(){ var c = camera(0, 0, MG[0], W, H), a = projeter([-.33, 1.94, 0], c, MG[0], W, H), b = projeter([.33, 1.94, 0], c, MG[0], W, H), l = Math.min(W - MG[0].l - MG[0].r - (tel ? 36 : 0), (b[0] - a[0]) * 1.12); mot.style.fontSize = (l / LARGE).toFixed(1) + "px"; }
  function bras(k){ var d = p - k; if (calme) return POIDS; var r = POIDS + .035 * Math.sin(tps * 1.15); return k === 0 ? lerp(r, 1, ad(d / .3)) : lerp(1, r, ad((d + .32) / .30)); }
  function poserMot(){
    var k = p < (n - 1) / 2 ? 0 : n - 1, d = Math.abs(p - k), vu = d < .62; mot.style.visibility = vu ? "" : "hidden"; if (!vu) return;
    var c = cam(k), t = bras(k), a = PORTER.A.mR, b = PORTER.B.mR, y = lerp(a[1], b[1], t), z = lerp(a[2], b[2], t) - .06, q = projeter([0, y, z], c, MG[k], W, H), leve = calme ? 0 : ad((d - .06) / .46) * (q[1] + 40);
    mot.style.transform = "translate(" + q[0].toFixed(1) + "px," + (q[1] - leve).toFixed(1) + "px)"; mot.classList.toggle("inv", k > 0);
  }
  function cam(k){ var c = camera(k, p - k, MG[k], W, H); if (!calme){ c.yaw += Math.sin(tps * .19) * .03 + vit * .07 + px * .06; c.pitch += py * .025; } return c; }

  /* ---------- Textes ---------- */
  function actif(k, i){ if (act0[k] === i) return; act0[k] = i; li[k].forEach(function(x, j){ x.classList.toggle("la", i < 0 || j === i); }); }
  function choisir(i){
    if (but === i) return; but = i; bt.forEach(function(b, j){ b.setAttribute("aria-pressed", String(j === i)); });
    var r = A.Combien ? A.Combien.calcul(BUTS[i][0], null, "squat") : {series: 3, reps: 10, repos: "2 min"};
    nb.innerHTML = "<b>" + r.series + "<i>×</i>" + r.reps + "</b><span>séries × répétitions, repos " + esc(r.repos) + "</span>";
  }
  function local(k){ return Math.max(0, Math.min(1, (p - k + .2) / .4)); }
  function textes(){
    var i = Math.round(p);
    if (i !== cour){ cour = i; sec.forEach(function(s, k){ s.classList.toggle("la", k === i); s.inert = k !== i; }); h.dataset.sc = SC[i].id; }
    var d = p - i, r = calme ? 1 : 1 - ad((Math.abs(d) - .36) / .14);
    sec[i].style.opacity = r.toFixed(3); sec[i].style.transform = calme ? "" : "translate3d(0," + (-d * 70).toFixed(1) + "px,0)";
    if (calme){ actif(1, -1); actif(3, -1); if (but < 0) choisir(1); }
    else { actif(1, Math.min(2, Math.floor(local(1) * 3))); actif(3, Math.min(2, Math.floor(local(3) * 3))); choisir(Math.min(3, Math.floor(local(2) * 4))); }
    var a = Math.floor(p), b = Math.min(n - 1, a + 1), u = ad((p - a - .2) / .6); bas.style.transform = "translateY(" + lerp(BAS[a], BAS[b], u).toFixed(1) + "px)";
    poserMot(); images();
  }

  /* ---------- Images fixes ---------- */
  var IM = [];
  function img(k){
    var nom = SC[k].id + suf, f = AFFICHES[nom]; if (!f || IM[k]) return; var i = new Image(); i.className = "g-img"; i.alt = ""; i.decoding = "async"; if (!k) i.fetchPriority = "high"; i.style.opacity = 0; IM[k] = {i: i, f: f, ok: false};
    i.onload = function(){ if (IM[k]){ IM[k].ok = true; if (k === Math.round(p)) image1 = true; images(); if (!e) SC.forEach(function(s, j){ setTimeout(function(){ if (!e && !mort) img(j); }, 60 * j); }); } }; i.onerror = function(){ i.remove(); }; i.src = "img/accueil/" + nom + ".webp"; act.appendChild(i);
  }
  function images(){ IM.forEach(function(x, k){ if (!x) return; var o = x.ok ? 1 - ad((Math.abs(p - k) - .24) / .3) : 0; x.i.style.opacity = o.toFixed(3); if (o <= 0) return;
    var m = MG[k], c = camera(k, 0, m, W, H), t = H / (2 * TF * c.dist) / x.f.t; x.i.style.width = x.f.w * t + "px"; x.i.style.height = x.f.h * t + "px"; x.i.style.transform = "translate(" + (W / 2 + (m.l - m.r) / 2 - x.f.x * t).toFixed(1) + "px," + (H / 2 + (m.t - m.b) / 2 - x.f.y * t).toFixed(1) + "px)"; }); }

  /* ---------- Le corps ---------- */
  var prets = {};
  function geste(id){
    if (id !== "masse" && id !== "porter") return S.geste(id); if (prets[id]) return prets[id];
    var G = id === "porter" ? PORTER : sx === "f" ? Object.assign({}, MASSE, {A: Object.assign({}, MASSE.A, {mR: [.118, 1.408, .040]}), B: Object.assign({}, MASSE.B, {mR: [.110, 1.392, .056]})}) : MASSE; return prets[id] = A.Rig.preparer(G, S.meta());
  }
  function pose(k){
    var id = SC[k].ex, t, s = calme ? null : tps;
    if (id === "porter") t = bras(k); else if (id === "tractions") t = calme ? 1 : ad((local(k) - .12) / .66) * .98 + .02 * Math.sin(tps * 1.3); else if (id === "squat") t = calme ? .35 : S.tempo(A.GESTES.squat, tps); else t = calme ? .75 : S.tempo(MASSE, tps);
    return geste(id).a(Math.max(0, Math.min(1, t)), s);
  }
  function palette(k){ if (k === pal) return; pal = k; var ex = A.EXOS[SC[k].ex]; e.palette({jour: jour, roles: ex ? A.Schema.roles(ex.m) : {}}); }
  function lumiere(k){ var s = SC[k], L = s.l, d = p - k, r = s.rouge ? (jour ? ROUGE_J : ROUGE) : jour ? UN : BLANC; return Object.assign({}, L, {k: tourne(L.k, (L.k[0] < 0 ? 1 : -1) * d * s.tour), lampe: r, contre: r}); }

  function corps(dt){
    if (!e) return; tps += dt;
    var a = Math.floor(p), b = Math.min(n - 1, a + 1), u = ad((p - a - .2) / .6), k = u < .5 ? a : b, pa = pose(a), pb = b === a ? pa : pose(b), q = {}, x = SC[k].ex;
    Object.keys(Object.assign({}, pa.q, pb.q)).forEach(function(s){
      var m = pa.q[s] || [0, 0, 0, 1], y = pb.q[s] || [0, 0, 0, 1], g = m[0] * y[0] + m[1] * y[1] + m[2] * y[2] + m[3] * y[3] < 0 ? -1 : 1, r = [0, 1, 2, 3].map(function(i){ return m[i] * (1 - u) + y[i] * g * u; }), l = Math.hypot(r[0], r[1], r[2], r[3]) || 1;
      q[s] = r.map(function(v){ return v / l; });
    });
    e.poseDirecte(q, lerp3(pa.t, pb.t, u));
    if (acc !== x){ acc = x; e.accessoires(A.GESTES[x] ? geste(x).acc : null); }
    var ca = cam(a), cb = cam(b), c = {}, mg = {}; ["pitch", "dist", "tx", "ty", "tz"].forEach(function(s){ c[s] = lerp(ca[s], cb[s], u); }); ["l", "r", "t", "b"].forEach(function(s){ mg[s] = lerp(MG[a][s], MG[b][s], u); });
    var dy = cb.yaw - ca.yaw; dy = ((dy + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI; c.yaw = ca.yaw + dy * u; c.dist += Math.sin(Math.PI * u) * .25;
    e.regler(c, mg); palette(k);

    /* Clair-obscur continu : la clé baisse au milieu du passage, le contre-jour monte ; jamais d'écran noir. */
    var A0 = lumiere(a), B0 = lumiere(b), dip = jour ? 0 : Math.pow(Math.sin(Math.PI * u), 1.8), na = ad(lueur), L = {};
    ["k", "f", "r", "lampe", "contre"].forEach(function(m){ L[m] = lerp3(A0[m], B0[m], u); }); L.k = tourne(L.k, px * 7); L.k[1] -= py * .09;
    ["kI", "fI", "rI", "seuil", "bord", "demi", "creux", "rond", "eclat", "grain", "fin"].forEach(function(m){ L[m] = lerp(A0[m], B0[m], u); });
    L.kI *= (1 - .6 * dip) * na; L.fI *= na; L.rI *= 1 + .46 * dip; L.seuil += (1 - na) * .4; L.vif = calme ? 0 : 1; L.teinte = 0;
    if (jour){ L.noir = [.05, .043, .04]; L.contour = 1; L.rI = 0; L.fI *= .5; L.grain = .14; L.kI = 1.3; L.seuil -= .20; } else L.contour = 0;
    L.rayon = jour ? 0 : lerp(SC[a].po2, SC[b].po2, u); L.doux = .55; L.centre = [c.tx, c.ty, c.tz]; e.cine(L);
  }

  /* ---------- Horloge : pleine cadence quand ça bouge, une image sur deux au repos ---------- */
  var pair = 0;
  function image(t){
    raf = 0; if (mort) return; var d = cible - p, bouge = Math.abs(d) > .0004 || Math.abs(vit) > .004;
    if (!bouge && e && lueur >= 1 && (pair ^= 1)){ lancer(); return; }
    var vrai = der ? Math.min(.3, (t - der) / 1000) : .016, dt = Math.min(.05, vrai); der = t;
    p = calme || Math.abs(d) < .0004 ? cible : p + d * (1 - Math.pow(.0012, dt)); if (e) lueur = Math.min(1, lueur + dt / .9);
    if (!calme){ vit = elan(Math.max(-1, Math.min(1, d * 1.6)), dt); px = elX(mx, dt); py = elY(my, dt); }
    textes(); corps(dt); if (!document.hidden && film.getBoundingClientRect().bottom > 20 && (e && !calme || p !== cible || e && lueur < 1)) lancer(); else der = 0;
  }
  function lancer(){ if (!raf && !mort) raf = requestAnimationFrame(image); }
  function defile(){ lire(); lancer(); } function taille(){ mesurer(); textes(); lancer(); }
  function pointe(ev){ if (calme || ev.pointerType === "touch") return; mx = Math.max(-1, Math.min(1, (ev.clientX / Math.max(1, innerWidth) - .5) * 2)); my = Math.max(-1, Math.min(1, (ev.clientY / Math.max(1, innerHeight) - .5) * 2)); }
  addEventListener("scroll", defile, {passive: true}); addEventListener("resize", taille); document.addEventListener("visibilitychange", lancer); addEventListener("pointermove", pointe, {passive: true});
  U.$(".g-sous", h).addEventListener("click", function(){ defiler(1, true); });
  U.$(".g-buts", h).addEventListener("click", function(ev){ var b = ev.target.closest("[data-b]"); if (!b) return; if (calme) choisir(+b.dataset.b); else defiler(1.8 + (+b.dataset.b + .5) * .1, true); });

  mesurer(); p = cible; textes(); img(Math.round(p)); if (document.fonts && document.fonts.ready) document.fonts.ready.then(function(){ if (!mort) taille(); });
  function vivre(){ if (mort) return; S.prendre(act).then(function(x){ if (mort) return; e = x; e.style("cine"); e.etat.halo = 0; lueur = image1 || calme ? 1 : 0; lancer();
    requestAnimationFrame(function(){ setTimeout(function(){ if (mort) return; act.classList.add("vivant"); setTimeout(function(){ IM.forEach(function(z){ if (z) z.i.remove(); }); IM = []; }, 600); }, 80); }); }).catch(function(){ if (!mort) SC.forEach(function(s, k){ img(k); }); }); }
  /* L'image d'abord ; le corps vivant ensuite, quand la page est peinte. */
  var att = setTimeout(vivre, 120);

  /* Pour outils/affiches.py : l'image d'une scène au repos, détourée. */
  A.Film = {n: n, affiche: function(k){
    if (!e) return null; if (raf) cancelAnimationFrame(raf); raf = 1; calme = true; p = cible = k; tps = px = py = vit = 0; lueur = 1; var g = MG; MG = SC.map(function(s){ return {l: W * .1, r: W * .1, t: H * .06, b: H * (s.ex === "squat" ? .54 : .34)}; }); corps(0); var L = SC[k].l, g0 = L.grain; L.grain = 0; corps(0); e.rendreMaintenant(); L.grain = g0;
    var cv = U.$(".scene-cv", act), c = document.createElement("canvas"), x, z = cv.width / W, m = MG[k], X0 = 1e9, Y0 = 1e9, X1 = 0, Y1 = 0; c.width = cv.width; c.height = cv.height; x = c.getContext("2d"); x.drawImage(cv, 0, 0); var d = x.getImageData(0, 0, c.width, c.height).data;
    for (var j = 0; j < c.height; j += 2) for (var i = 0; i < c.width; i += 2) if (d[(j * c.width + i) * 4 + 3] > 8){ if (i < X0) X0 = i; if (i > X1) X1 = i; if (j < Y0) Y0 = j; if (j > Y1) Y1 = j; }
    X1 = Math.min(c.width, X1 + 2); Y1 = Math.min(c.height, Y1 + 2); var o = document.createElement("canvas"); o.width = X1 - X0; o.height = Y1 - Y0; o.getContext("2d").drawImage(c, -X0, -Y0); MG = g;
    return {nom: SC[k].id + suf, url: o.toDataURL("image/png"), w: +(o.width / z).toFixed(1), h: +(o.height / z).toFixed(1), x: +(W / 2 + (m.l - m.r) / 2 - X0 / z).toFixed(1), y: +(H / 2 + (m.t - m.b) / 2 - Y0 / z).toFixed(1), t: +(H / (2 * TF * e.etat.cam.dist)).toFixed(2)};
  }};

  return {detruire: function(){ mort = true; clearTimeout(att); if (raf) cancelAnimationFrame(raf); removeEventListener("scroll", defile); removeEventListener("resize", taille); document.removeEventListener("visibilitychange", lancer); removeEventListener("pointermove", pointe); S.lacher(act); }};
};
})();
