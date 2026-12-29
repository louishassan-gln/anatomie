/* Les graphiques d'Atlas, faits main en SVG. Une même matière partout : le trait fin, un trait par unité (une série, une heure, une répétition).
   Le titre dit le résultat, les étiquettes sont posées sur le dessin. Chaque graphique se trace en entrant à l'écran ; il se tient au doigt, et sa règle (js/curseurs.js) dessous. */
(function(){
"use strict";
var A = window.ATLAS, U = A.U, esc = U.esc, G = A.G = {};
var io = window.IntersectionObserver ? new IntersectionObserver(function(l){ l.forEach(function(e){ if (e.isIntersecting){ e.target.classList.add("vu"); io.unobserve(e.target); } }); }, {threshold: .18}) : null;
G.voir = function(r){ U.$$(".gr", r).forEach(function(e){ if (e.classList.contains("vu")) return; if (io && !U.calme()) io.observe(e); else e.classList.add("vu"); }); };
/* Un peigne : n traits, dont v pleins. */
G.peigne = function(n, v, o){ o = o || {}; return '<i class="pg ' + (o.c || "") + '" style="--n:' + n + ";--v:" + v + (o.i != null ? ";--i:" + o.i : "") + '"' + (o.a || "") + "><i></i></i>"; };
/* Le doigt ou la souris tient le dessin : f reçoit la position de 0 à 1. Au doigt, un geste vertical laisse défiler la page. */
G.tenir = function(el, f){ var on = false, x0 = 0, ok = false, go = function(e){ var r = el.getBoundingClientRect(); f(Math.max(0, Math.min(1, (e.clientX - r.left) / r.width))); }; el.style.touchAction = "pan-y"; el.addEventListener("pointerdown", function(e){ on = true; x0 = e.clientX; ok = e.pointerType !== "touch"; try { el.setPointerCapture(e.pointerId); } catch (x){} if (ok) go(e); }); el.addEventListener("pointermove", function(e){ if (!on) return; if (!ok && Math.abs(e.clientX - x0) > 5) ok = true; if (ok) go(e); }); el.addEventListener("pointerup", function(e){ if (on && !ok) go(e); on = false; }); el.addEventListener("pointercancel", function(){ on = false; }); };
G.svg = function(w, h, c, nom){ return '<svg class="gs" width="' + w + '" height="' + h + '" viewBox="0 0 ' + w + " " + h + '" role="img" aria-label="' + esc(nom || "") + '">' + c + "</svg>"; };
function trait(x, y0, y1, o){ return '<line class="t ' + (o.c || "") + '" x1="' + x.toFixed(1) + '" x2="' + x.toFixed(1) + '" y1="' + y0.toFixed(1) + '" y2="' + y1.toFixed(1) + '" style="--i:' + (o.i || 0) + (o.o != null ? ";--o:" + o.o.toFixed(2) : "") + '"/>'; }
function mot(x, y, t, c, a){ return '<text x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" class="' + (c || "") + '"' + (a ? ' text-anchor="' + a + '"' : "") + ">" + esc(t) + "</text>"; }
G.trait = trait; G.mot = mot;
/* Un dessin et sa règle : peindre(v, L) → {svg, dit} ; versV(p) traduit une place sur le dessin en valeur. */
function tenu(z, o){
  var v = o.val, d = U.el('<div class="gr"></div>'), t = U.el('<p class="dit-g" aria-live="polite"></p>'); z.appendChild(d); if (o.dit) z.appendChild(t);
  function dessiner(){ var W = d.clientWidth; if (!W) return; d.innerHTML = o.peindre(v, W, U.tel()); if (o.dit) t.innerHTML = o.dit(v); }
  var R = o.regle ? A.Curseur.regle(z, Object.assign({val: v, sur: function(x){ v = x; d.classList.add("vu"); dessiner(); }}, o.regle)) : null; if (o.dit && R) z.appendChild(t);
  if (o.versV) G.tenir(d, function(p){ var x = Math.max(o.regle.min, Math.min(o.regle.max, o.versV(p))); if (x !== v){ v = x; d.classList.add("vu"); if (R) R.val(v); dessiner(); } });
  dessiner(); G.voir(z); return dessiner;
}

/* ---------- La série : une colonne par répétition, l'effort monte ; la limite se tire ---------- */
G.serie = function(z){
  var N = 12;
  return tenu(z, {val: 2, regle: {min: 0, max: 4, pas: 1, nom: "Répétitions gardées en réserve", dire: function(v){ return v + " en réserve"; }, noms: [[0, "À l'échec"], [4, "4 de reste"]]}, versV: function(p){ return N - Math.max(1, Math.ceil(p * N)); },
    peindre: function(res, W, tel){
      var H = tel ? 220 : 340, g = tel ? 7 : 12, w = (W - g * (N - 1)) / N, s = "", fin = N - res, pas = tel ? 6 : 8;
      for (var i = 0; i < N; i++){ var h = 30 + (H - 30) * Math.pow((i + 1) / N, 2.1), x = i * (w + g), n = Math.max(2, Math.round(h / pas)), f = i < fin; for (var k = 0; k < n; k++) s += '<rect class="b ' + (f ? (i >= 8 ? "r" : "p") : "v") + '" x="' + x.toFixed(1) + '" y="' + (H - k * pas - 3).toFixed(1) + '" width="' + w.toFixed(1) + '" height="2" style="--i:' + (i * 2 + k * .4).toFixed(1) + '"/>'; s += mot(x + w / 2, H + 22, String(i + 1), "ax" + (f ? "" : " pale"), "middle"); }
      return G.svg(W, H + 28, s, "Douze répétitions possibles, " + fin + " faites, " + res + " en réserve"); },
    dit: function(r){ return "<b>" + (12 - r) + " faites, " + r + " en réserve.</b> " + (r === 0 ? "L'échec : plus de fatigue, pas plus de muscle." : r <= 3 ? "Une série dure : elle compte." : "Trop loin de l'échec pour compter pleinement."); }});
};

/* ---------- La courbe : ce que rapporte chaque série de plus ---------- */
G.courbe = function(z){
  var X = 24; function f(x){ return 1 - Math.exp(-x / 7.2); }
  return tenu(z, {val: 12, regle: {min: 1, max: X, pas: 1, nom: "Séries par muscle et par semaine", dire: function(v){ return v + (v > 1 ? " séries" : " série"); }}, versV: function(p){ return Math.round(p * X); },
    peindre: function(v, W, tel){
      var H = tel ? 250 : 380, s = "", n = X * (tel ? 3 : 4), p = W / n, ymax = H - 66, q = n / X;
      for (var i = 1; i <= n; i++){ var x = i / q, y = 52 + ymax * (1 - f(x)); s += trait(i * p - p / 2, H, y, {i: i * .4, c: x <= v ? "p" : "q", o: x > 10 ? Math.max(.42, 1 - (x - 10) / 22) : 1}); }
      [10, 20].forEach(function(k){ var x = k * q * p; s += mot(x, H + 22, String(k), "ax", "middle"); });
      var xv = v * q * p - p / 2, yv = 52 + ymax * (1 - f(v)); s += '<circle class="bille" cx="' + xv.toFixed(1) + '" cy="' + yv.toFixed(1) + '" r="8"/>' + mot(Math.min(W - 4, Math.max(4, xv)), yv - 20, v + (v > 1 ? " séries" : " série"), "val", v > 17 ? "end" : v < 5 ? "start" : "middle"); return G.svg(W, H + 28, s, "Le progrès monte vite jusqu'à dix séries, puis de moins en moins"); },
    dit: function(v){ return v < 10 ? "<b>Sous 10.</b> Chaque série ajoutée compte beaucoup." : v <= 20 ? "<b>Entre 10 et 20.</b> Ça monte encore, un peu moins à chaque série." : "<b>Au-delà de 20.</b> Beaucoup de travail pour peu de plus."; }});
};

/* ---------- La récupération : un trait par heure de retard ---------- */
G.recup = function(z){
  return tenu(z, {val: 0, peindre: function(v, W, tel){ var H = tel ? 200 : 320, s = "", n = 48, p = W / n; for (var i = 0; i < n; i++) s += trait(i * p + p / 2, H, 34, {i: i * .9, c: i < 24 ? "r" : "p", o: i < 24 ? 1 : .55});
    s += mot(0, 18, "0 h", "ax") + mot(24 * p, 18, "24 h", "val", "middle") + mot(W, 18, "48 h", "val", "end") + mot(0, H + 24, "Au moins", "ax") + mot(W, H + 24, "Jusqu'à", "ax", "end"); return G.svg(W, H + 30, s, "Une série menée à l'échec retarde la récupération de 24 à 48 heures"); }});
};

/* ---------- La plage de répétitions : la charge descend, la zone reste ---------- */
G.plage = function(z){
  var N = 36; function c(r){ return 1 / (1 + r / 24); }
  return tenu(z, {val: 10, regle: {min: 1, max: N, pas: 1, nom: "Répétitions", dire: function(v){ return v + " rép."; }}, versV: function(p){ return Math.ceil(p * N); },
    peindre: function(v, W, tel){
      var H = tel ? 230 : 360, s = "", p = W / N; for (var i = 1; i <= N; i++){ var d = i >= 6 && i <= 30, h = (H - 44) * c(i); s += '<line class="t g ' + (i === v ? "r" : d ? "p" : "q") + '" x1="' + ((i - .5) * p).toFixed(1) + '" x2="' + ((i - .5) * p).toFixed(1) + '" y1="' + H + '" y2="' + (H - h).toFixed(1) + '" style="--i:' + i + ";--o:" + (d ? 1 : .8) + ";--l:" + (i === v ? 4 : 2) + '"/>'; }
      s += mot(5.5 * p, H + 22, "6", "val", "middle") + mot(29.5 * p, H + 22, "30", "val", "middle") + mot(17.5 * p, H + 22, "répétitions", "ax", "middle"); var x = (v - .5) * p; s += mot(Math.max(0, Math.min(W, x)), H - (H - 44) * c(Math.max(1, v - 2)) - 14, v + " rép.", "val", v < 5 ? "start" : v > 31 ? "end" : "middle"); return G.svg(W, H + 30, s, "De 6 à 30 répétitions, le muscle grossit pareil si la série est dure"); },
    dit: function(v){ return v < 6 ? "<b>Très lourd.</b> Le meilleur choix pour la force maximale." : v <= 30 ? "<b>Dans la plage.</b> Le muscle grossit autant, si la série s'arrête près de l'échec." : "<b>Très léger.</b> Hors de la plage étudiée ici."; }});
};
})();
