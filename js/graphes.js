/* Les graphiques d'Atlas, faits main en SVG. Une même matière partout : le trait fin, un trait par unité (une série, un exo, une heure, une répétition).
   Le titre dit le résultat, les étiquettes sont posées sur le dessin, les repères sont fins. Chaque graphique arrive en s'écrivant et se tient au doigt. */
(function(){
"use strict";
var A = window.ATLAS, U = A.U, esc = U.esc, G = A.G = {};
var io = window.IntersectionObserver ? new IntersectionObserver(function(l){ l.forEach(function(e){ if (e.isIntersecting){ e.target.classList.add("vu"); io.unobserve(e.target); } }); }, {threshold: .18}) : null;
/* Les dessins s'écrivent quand ils entrent à l'écran. */
G.voir = function(r){ G.inverse(); U.$$(".gr", r).forEach(function(e){ if (e.classList.contains("vu")) return; if (io && !U.calme()) io.observe(e); else e.classList.add("vu"); }); };
/* La barre passe du clair au noir quand elle flotte sur une planche claire. */
var D0 = U.$("#dock"), rf = 0; function inverse(){ rf = 0; var y = innerHeight - 50, on = U.$$(U.tel() ? ".pla.clair" : ".p-methode .pla.clair").some(function(e){ var q = e.getBoundingClientRect(); return q.top < y && q.bottom > y && q.left < innerWidth / 2 && q.right > innerWidth / 2; }); D0.classList.toggle("inv", on || U.jour() && document.body.dataset.page === "accueil"); } G.inverse = function(){ if (!rf) rf = requestAnimationFrame(inverse); }; addEventListener("scroll", G.inverse, {passive: true}); addEventListener("resize", G.inverse); addEventListener("hashchange", function(){ setTimeout(G.inverse, 60); });
/* Un peigne : n traits, dont v pleins. */
G.peigne = function(n, v, o){ o = o || {}; return '<i class="pg ' + (o.c || "") + '" style="--n:' + n + ";--v:" + v + (o.i != null ? ";--i:" + o.i : "") + '"' + (o.a || "") + "><i></i></i>"; };
/* Le doigt ou la souris tient le dessin : f reçoit la position de 0 à 1. */
G.tenir = function(el, f){ var on = false, go = function(e){ var r = el.getBoundingClientRect(); f(Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)), Math.max(0, Math.min(1, (e.clientY - r.top) / r.height))); }; el.style.touchAction = "pan-y"; el.addEventListener("pointerdown", function(e){ on = true; try { el.setPointerCapture(e.pointerId); } catch (x){} go(e); }); el.addEventListener("pointermove", function(e){ if (on || e.pointerType === "mouse") go(e); }); ["pointerup", "pointercancel"].forEach(function(n){ el.addEventListener(n, function(){ on = false; }); }); };
G.svg = function(w, h, c, nom){ return '<svg class="gs" width="' + w + '" height="' + h + '" viewBox="0 0 ' + w + " " + h + '" role="img" aria-label="' + esc(nom || "") + '">' + c + "</svg>"; };
function trait(x, y0, y1, o){ return '<line class="t ' + (o.c || "") + '" x1="' + x.toFixed(1) + '" x2="' + x.toFixed(1) + '" y1="' + y0.toFixed(1) + '" y2="' + y1.toFixed(1) + '" style="--i:' + (o.i || 0) + (o.o != null ? ";--o:" + o.o.toFixed(2) : "") + '"/>'; }
function mot(x, y, t, c, a){ return '<text x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" class="' + (c || "") + '"' + (a ? ' text-anchor="' + a + '"' : "") + ">" + esc(t) + "</text>"; }
G.trait = trait; G.mot = mot;
/* Un curseur accessible au clavier, invisible, posé sur un dessin qu'on tient. */
G.curseur = function(o){ return '<input class="gs-c" type="range" min="' + o.min + '" max="' + o.max + '" step="' + (o.pas || 1) + '" value="' + o.val + '" aria-label="' + esc(o.nom) + '">'; };

/* ---------- La série : une répétition par trait large, l'effort monte ; on tire la limite ---------- */
G.serie = function(z){
  var N = 12, res = 2, H = 230;
  function dessiner(neuf){
    var W = z.clientWidth, g = 5, w = (W - g * (N - 1)) / N, s = ""; if (!W) return;
    var x9 = 9 * (w + g) - g / 2, fin = N - res; s += '<rect class="zone" x="' + (8 * (w + g) - g / 2).toFixed(1) + '" y="0" width="' + (3 * (w + g)).toFixed(1) + '" height="' + (H + 26) + '" rx="' + Math.min(18, w) + '"/>';
    for (var i = 0; i < N; i++){ var h = 34 + (H - 62) * Math.pow((i + 1) / N, 2.1), x = i * (w + g), n = Math.max(2, Math.round(h / 6)), f = i < fin; for (var k = 0; k < n; k++) s += '<rect class="b ' + (f ? (i >= 8 ? "r" : "p") : "v") + '" x="' + x.toFixed(1) + '" y="' + (H - k * 6 - 4).toFixed(1) + '" width="' + w.toFixed(1) + '" height="3" rx="1.500" style="--i:' + (i * 2 + k * .4).toFixed(1) + '"/>'; s += mot(x + w / 2, H + 17, String(i + 1), "ax" + (f ? "" : " pale"), "middle"); }
    z.innerHTML = '<div class="gr' + (neuf ? "" : " vu") + '">' + G.svg(W, H + 26, s, "Douze répétitions possibles, " + fin + " faites, " + res + " en réserve") + '<div class="deux"><p><b>' + fin + "</b><span>Répétitions<br>faites</span></p><p class=\"cr\"><b>" + res + "</b><span>En<br>réserve</span></p></div></div>" + G.curseur({min: 0, max: 4, val: 4 - res, nom: "S'arrêter plus tôt ou plus tard"}); if (neuf) G.voir(z);
    var sv = U.$("svg", z), poser = function(r){ r = Math.max(0, Math.min(4, r)); if (r !== res){ res = r; var foc = document.activeElement === U.$("input", z); dessiner(); if (foc) U.$("input", z).focus(); if (G.serie.sur) G.serie.sur(res); } }; G.tenir(sv, function(x){ poser(N - Math.max(1, Math.ceil(x * N))); }); U.$("input", z).addEventListener("input", function(){ poser(4 - this.value); });
  }
  dessiner(true); return function(){ dessiner(false); };
};

/* ---------- La courbe : ce que rapporte chaque série de plus ---------- */
G.courbe = function(z){
  var X = 24, v = 12, H = 250; function f(x){ return 1 - Math.exp(-x / 7.2); }
  function dessiner(neuf){
    var W = z.clientWidth, s = "", n = X * 4, p = W / n, ymax = H - 66; if (!W) return;
    for (var i = 1; i <= n; i++){ var x = i / 4, y = 52 + ymax * (1 - f(x)); s += trait(i * p - p / 2, H, y, {i: i * .3, c: x <= v ? "p" : "q", o: x > 10 ? Math.max(.3, 1 - (x - 10) / 18) : 1}); }
    [10, 20].forEach(function(q){ var x = q * 4 * p, y = 52 + ymax * (1 - f(q)); s += '<line class="rep" x1="' + x.toFixed(1) + '" x2="' + x.toFixed(1) + '" y1="' + (y - 20).toFixed(1) + '" y2="' + (H + 6) + '"/>' + mot(x, H + 22, String(q), "ax", "middle"); });
    s += mot(0, H + 22, "1", "ax") + mot(W, H + 22, "séries", "ax", "end"); var xv = v * 4 * p, yv = 52 + ymax * (1 - f(v)); s += '<circle class="pt" cx="' + xv.toFixed(1) + '" cy="' + yv.toFixed(1) + '" r="8"/>' + mot(Math.min(W - 4, Math.max(4, xv)), yv - 18, v + " séries", "val", v > 17 ? "end" : v < 5 ? "start" : "middle");
    z.innerHTML = '<div class="gr' + (neuf ? "" : " vu") + '">' + G.svg(W, H + 28, s, "Le progrès monte vite jusqu'à dix séries, puis de moins en moins") + '</div><p class="dit-g">' + (v < 10 ? "<b>Sous 10.</b> Chaque série ajoutée compte beaucoup." : v <= 20 ? "<b>Entre 10 et 20.</b> Ça monte encore, un peu moins à chaque série." : "<b>Au-delà de 20.</b> Beaucoup de travail pour peu de plus.") + "</p>" + G.curseur({min: 1, max: X, val: v, nom: "Séries par muscle et par semaine"}); if (neuf) G.voir(z);
    function poser(q){ q = Math.max(1, Math.min(X, q)); if (q !== v){ v = q; var foc = document.activeElement === U.$("input", z); dessiner(); if (foc) U.$("input", z).focus(); } } G.tenir(U.$("svg", z), function(q){ poser(Math.round(q * X)); }); U.$("input", z).addEventListener("input", function(){ poser(+this.value); });
  }
  dessiner(true); return function(){ dessiner(false); };
};

/* ---------- La récupération : un trait par heure de retard ---------- */
G.recup = function(z){
  function dessiner(neuf){ var W = z.clientWidth, H = 190, s = "", n = 48, p = W / n; if (!W) return; for (var i = 0; i < n; i++) s += trait(i * p + p / 2, H, 26, {i: i * .7, c: i < 24 ? "r" : "p", o: i < 24 ? 1 : .5});
    s += mot(0, 14, "0 h", "ax") + mot(24 * p, 14, "24 h", "val", "middle") + mot(W, 14, "48 h", "val", "end") + mot(0, H + 20, "Au moins", "ax") + mot(W, H + 20, "Jusqu'à", "ax", "end"); z.innerHTML = '<div class="gr' + (neuf ? "" : " vu") + '">' + G.svg(W, H + 26, s, "Une série menée à l'échec retarde la récupération de 24 à 48 heures") + "</div>"; if (neuf) G.voir(z); }
  dessiner(true); return function(){ dessiner(false); };
};

/* ---------- La plage de répétitions : la charge descend, la zone reste ---------- */
G.plage = function(z){
  var v = 10, N = 36, H = 230; function c(r){ return 1 / (1 + r / 24); }
  function dessiner(neuf){
    var W = z.clientWidth, s = "", p = W / N; if (!W) return; for (var i = 1; i <= N; i++){ var d = i >= 6 && i <= 30, h = (H - 40) * c(i); s += '<line class="t g ' + (i === v ? "r" : d ? "p" : "q") + '" x1="' + ((i - .5) * p).toFixed(1) + '" x2="' + ((i - .5) * p).toFixed(1) + '" y1="' + H + '" y2="' + (H - h).toFixed(1) + '" style="--i:' + i + ";--o:" + (d ? 1 : .34) + ";--l:" + Math.max(2, p * .52).toFixed(1) + '"/>'; }
    s += mot((5.5) * p, H + 20, "6", "val", "middle") + mot(29.5 * p, H + 20, "30", "val", "middle") + mot(18 * p, H + 20, "répétitions", "ax", "middle"); var x = (v - .5) * p; s += mot(Math.max(0, Math.min(W, x)), H - (H - 40) * c(Math.max(1, v - 2)) - 16, v + " rép.", "val", v < 5 ? "start" : v > 31 ? "end" : "middle");
    z.innerHTML = '<div class="gr' + (neuf ? "" : " vu") + '">' + G.svg(W, H + 26, s, "De 6 à 30 répétitions, le muscle grossit pareil si la série est dure") + '</div><p class="dit-g">' + (v < 6 ? "<b>Très lourd.</b> Le meilleur choix pour la force maximale." : v <= 30 ? "<b>Dans la plage.</b> Le muscle grossit autant, si la série s'arrête près de l'échec." : "<b>Très léger.</b> Hors de la plage étudiée ici.") + "</p>" + G.curseur({min: 1, max: N, val: v, nom: "Répétitions"}); if (neuf) G.voir(z);
    function poser(q){ q = Math.max(1, Math.min(N, q)); if (q !== v){ v = q; var foc = document.activeElement === U.$("input", z); dessiner(); if (foc) U.$("input", z).focus(); } } G.tenir(U.$("svg", z), function(q){ poser(Math.ceil(q * N)); }); U.$("input", z).addEventListener("input", function(){ poser(+this.value); });
  }
  dessiner(true); return function(){ dessiner(false); };
};
})();
