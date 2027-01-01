/* GUIDE : un seul film, joué par le défilement. La toile ne bouge pas, le pouce fait avancer ou reculer l'image.
   Tout dépend de p (0 → 8, une unité par chapitre) : même p, même image, dans les deux sens. Rien ne tourne quand le doigt s'arrête.
   Page #guide : le film entier. Bouton « ? » : la scène de la page ouverte, qui se joue seule puis se rejoue en glissant.
   Ajouter une page au bouton « ? » : une ligne dans SCENES. A.GUIDE_PLUS (facultatif) : {page: [numéro de scène ou nom d'annexe, phrase]}. */
(function(){
"use strict";
var A = window.ATLAS, U = A.U, esc = U.esc, bg = U.$("#dk-guide"), mm = window.matchMedia ? matchMedia("(prefers-reduced-motion: reduce)") : {matches: false};
function calme(){ return mm.matches || U.calme(); }

/* ---------- Les chapitres : un nom, une phrase, l'image la plus parlante ---------- */
var CH = [
  ["Une question", "En pleine séance, la réponse est à deux gestes.", .74],
  ["Exos", "Choisir le muscle, puis toucher l'exercice.", .5],
  ["Placer", "Toucher une ligne éclaire l'endroit du corps.", .42],
  ["Combien", "Glisser le chiffre : séries et repos suivent.", .7],
  ["Mal", "Dire où, noter la gêne, suivre la consigne.", .6],
  ["Autre", "Machine prise ? Un autre exercice. Dessous : quoi faire ensuite.", .74],
  ["Corps", "Tourner le corps, toucher un muscle.", .78],
  ["À la salle", "Une question, une réponse, la série repart.", .8]
], N = CH.length, FIN = N - .2;

/* ---------- Petits outils ---------- */
function borne(v, a, b){ return v < a ? a : v > b ? b : v; }
function b01(v){ return v < 0 ? 0 : v > 1 ? 1 : v; }
function mele(a, b, u){ return a + (b - a) * u; }
function doux(u){ u = b01(u); return u * u * u * (u * (u * 6 - 15) + 10); }
function vite(u){ u = 1 - b01(u); return 1 - u * u * u; }
function part(p, a, b){ return doux((p - a) / (b - a)); }
/* Images clés : [[p, v…], …] ; entre deux clés, passage adouci. */
function cle(p, K){ var n = K.length; if (p <= K[0][0]) return K[0]; if (p >= K[n - 1][0]) return K[n - 1]; for (var i = 1; i < n; i++) if (p < K[i][0]){ var a = K[i - 1], b = K[i], u = b01((p - a[0]) / (b[0] - a[0])), r = [p]; if (a.length < 5 || b.length < 5) u = doux(u); for (var j = 1; j < 4 && j < b.length; j++) r.push(mele(a[j], b[j], u)); return r; } }

/* ---------- Images : chargées une fois, partagées par toutes les toiles ---------- */
var IM = {}, attente = [];
function img(u){ var i = IM[u]; if (!i){ i = IM[u] = new Image(); i.decoding = "async"; i.onload = function(){ var dit = function(b){ i.pret = b; attente.slice().forEach(function(g){ g(); }); }, f = function(){ if (/planches.*face/.test(u)) return dit(teinter(i, /buste/.test(u))); window.createImageBitmap ? createImageBitmap(i).then(dit, function(){ dit(i); }) : dit(i); }; i.decode ? i.decode().then(f, f) : f(); }; i.src = u; } return i.pret || null; }
/* Le grand pectoral, teinté sur la planche : les traits et les ombres du dessin restent. Points sur l'image du buste, moitié gauche. */
var PEC = [[216, 72], [330, 92], [385, 118], [389, 160], [389, 318], [310, 326], [240, 322], [195, 290], [178, 245], [190, 183], [203, 110]];
function teinter(i, buste){
  var W = i.naturalWidth, h = i.naturalHeight, faire = function(){ var c = document.createElement("canvas"); c.width = W; c.height = h; c.getContext("2d").drawImage(i, 0, 0); return c; }, c = faire(), n = faire(), k = n.getContext("2d"), e = (buste ? 1 : .424) * (U.femme() ? .84 : 1), f = buste ? 1 : .427, y0 = buste ? 0 : 142.300;
  k.scale(W / 800, h / 1000); k.beginPath(); [1, -1].forEach(function(s){ PEC.forEach(function(q, j){ k[j ? "lineTo" : "moveTo"](400 + s * (q[0] - 400) * e, y0 + q[1] * f); }); k.closePath(); }); k.globalCompositeOperation = "multiply"; k.fillStyle = "#ff3323"; k.fill(); c.rouge = n; return c;
}
function uGeste(id){ return "img/gestes/" + id + U.suf() + ".webp"; }
function uPl(n){ return "img/planches/" + n + U.suf() + ".webp"; }
var LISTES = [["Épaules", [["Développé militaire", "haltères", "dm_halteres"], ["Élévation latérale", "haltères", "elev_lat_halteres"], ["Oiseau machine", "machine", "oiseau_machine"]]],
              ["Pectoraux", [["Chest press", "machine", "chest_machine"], ["Développé haltères", "haltères", "dc_halteres"], ["Écarté machine", "machine", "ecarte_machine"]]]];
function precharger(){ ["chest_machine", "dm_halteres", "elev_lat_halteres", "oiseau_machine", "dc_halteres", "ecarte_machine"].forEach(function(k){ img(uGeste(k)); }); ["ensemble-dos", "ensemble-profil", "ensemble-face", "buste-face"].forEach(function(k){ img(uPl(k)); }); }

/* ---------- Le projecteur : une image du film sur une toile de W × H ---------- */
var L = 390, x, H, E, G, C, R, P0, nuit;
function encres(){ nuit = !U.jour(); E = nuit ? "#ffffff" : "#0d0c0c"; G = nuit ? "#a39d9a" : "#67615e"; C = nuit ? "#3b3735" : "#cdc7c3"; R = nuit ? "#ff3b2e" : "#cf1f0e"; P0 = nuit ? "0,0,0" : "245,243,241"; }
function mot(t, X, Y, f, c, g, al){ x.font = (g || 800) + " " + f + "px Montserrat, system-ui, sans-serif"; x.fillStyle = c; x.textAlign = al || "left"; if ("letterSpacing" in x) x.letterSpacing = (-f * .035).toFixed(2) + "px"; x.fillText(t, X, Y); }
function filet(Y, a, c, X, l){ x.globalAlpha *= a; x.fillStyle = c || C; x.fillRect(X == null ? 24 : X, Y, l == null ? L - 48 : l, 1); }
function dans(a, f){ if (a <= .004) return; var g = x.globalAlpha; x.globalAlpha = g * Math.min(1, a); f(); x.globalAlpha = g; }
/* Un mot roule vers le suivant derrière un cache. */
function roule(a, b, e, X, Y, f, c, g, al, c2){ if (a === b || e <= 0) return mot(a, X, Y, f, c, g, al); if (e >= 1) return mot(b, X, Y, f, c2 || c, g, al); var nb = /^\d/.test(a), h = f * (nb ? .86 : 1.12), bas = nb ? .06 : .3; x.save(); x.beginPath(); x.rect(0, Y - f * .88, L, f * (.88 + bas)); x.clip(); mot(a, X, Y - e * h * 1.1, f, c, g, al); mot(b, X, Y + (1 - e) * h * 1.1, f, c2 || c, g, al); x.restore(); }
/* Un geste : huit images ; entre deux, un fondu très court évite la saccade. */
function geste(id, r, X, Y, S){ var i = img(uGeste(id)); if (!i) return; var w = i.width / 8, q = b01(r) * 7, n = Math.min(7, Math.floor(q)), f = b01((q - n - .3) / .4); x.drawImage(i, n * w, 0, w, w, X, Y, S, S); if (f > 0 && n < 7){ var g = x.globalAlpha; x.globalAlpha = g * f; x.drawImage(i, (n + 1) * w, 0, w, w, X, Y, S, S); x.globalAlpha = g; } }
function rep(u){ return .5 - .5 * Math.cos(u * 2 * Math.PI); }
function anneau(X, Y, r, a, l){ dans(a, function(){ x.strokeStyle = R; x.lineWidth = l || 2.5; x.beginPath(); x.arc(X, Y, r, 0, 7); x.stroke(); }); }
function chev(X, Y, s, c){ x.strokeStyle = c; x.lineWidth = 2.4; x.lineCap = "square"; x.beginPath(); x.moveTo(X - s * 3.5, Y - 7); x.lineTo(X + s * 3.5, Y); x.lineTo(X - s * 3.5, Y + 7); x.stroke(); }
/* Tout sauf un rond s'enfonce dans la couleur de la page : l'endroit reste éclairé, sans rien ajouter autour. */
function eclairer(X, Y, r, a, bx, by, bw, bh){ if (a <= .01) return; var g = x.createRadialGradient(X, Y, r * .55, X, Y, r * 1.7); g.addColorStop(0, "rgba(" + P0 + ",0)"); g.addColorStop(1, "rgba(" + P0 + "," + (.8 * a).toFixed(3) + ")"); x.fillStyle = g; x.fillRect(bx, by, bw, bh); }

/* La mise en place dépend de la hauteur seule. */
function plan(){ var bar = H - 54, fs = Math.min(308, (H - 54) * mele(.5, .575, b01((H - 440) / 100))); return {bar: bar, fs: fs, big: Math.min(384, (H - 20) * .66)}; }
var BAR = [["≡", "Exos", "Combien", "Mal", "⌕"], ["‹", "Placer", "Combien", "Mal", "Autre"]], CX = [36, 105, 193, 278, 348], LM = [[22, 42, 77, 30, 22], [16, 53, 77, 30, 47]];
function icone(k, X, Y, c){ x.strokeStyle = c; x.lineWidth = 2.2; x.lineCap = "square"; x.beginPath(); if (k === "≡"){ [-6, 0, 6].forEach(function(d){ x.moveTo(X - 9, Y + d); x.lineTo(X + 9, Y + d); }); } else if (k === "‹"){ x.moveTo(X + 4, Y - 8); x.lineTo(X - 4, Y); x.lineTo(X + 4, Y + 8); } else { x.arc(X - 2, Y - 2, 6.5, 0, 7); x.moveTo(X + 4, Y + 4); x.lineTo(X + 9, Y + 9); } x.stroke(); }
/* La barre : q de 0 (hors fiche) à 1 (en fiche) ; ici : colonne active, qui glisse. */
function barre(a, q, ici){
  dans(a, function(){ var y = plan().bar; x.fillStyle = C; x.fillRect(0, y, L, 1);
    for (var k = 0; k < 5; k++){ var on = b01(1 - Math.abs(ici - k) * 1.6), u = BAR[0][k], v = BAR[1][k], X = CX[k];
      var un = function(t, o){ dans(o, function(){ if (/[≡‹⌕]/.test(t)) icone(t, X, y + 28, G); else { mot(t, X, y + 34, 16, G, 700, "center"); if (on > 0) dans(on, function(){ mot(t, X, y + 34, 16, E, 700, "center"); }); } }); };
      if (u === v) un(u, 1); else { un(u, b01(1 - q * 2)); un(v, b01(q * 2 - 1)); } }
var i0 = Math.floor(ici), i1 = Math.min(4, i0 + 1), l0 = LM[q > .5 ? 1 : 0], lg = mele(l0[i0], l0[i1], ici - i0); x.fillStyle = R; x.fillRect(mele(CX[i0], CX[i1], ici - i0) - lg / 2, y + 43, lg, 2.5); });
}

/* Combien : le même calcul que la page si elle est là, sinon le repère d'office. */
function combien(n){
  var but = n <= 5 ? "force" : n <= 12 ? "volume" : "resistance", o = null; try { o = A.Combien && A.Combien.calcul && A.Combien.calcul(but, n, "chest_machine"); } catch (e){}
  var s = o && o.series, r = o && o.repos; if (typeof s !== "number") s = but === "force" ? 5 : 3; if (typeof r === "number") r = r >= 60 ? (Math.round(r / 30) / 2 + "").replace(".5", "½").replace(/^0/, "") + " min" : r > 10 ? r + " s" : r + " min"; if (typeof r !== "string" || r.length > 8) r = but === "force" ? "4 min" : "2 min";
  return {but: {force: "Force", volume: "Volume", resistance: "Résistance"}[but], s: s, r: r};
}
var LIGNES = [["Siège", "Poignées à mi-poitrine"], ["Dos", "Épaules collées au dossier"], ["Coudes", "Plus bas que les mains"], ["Pousser", "Bras presque tendus"]];
/* Repères sur l'image du chest press (0 à 1) : centre, rayon. */
var ANCRE = [[.46, .315, .2], [.375, .47, .17], [.6, .385, .1], [.55, .34, .3]];
var QUEST = [["Comment se placer ?", "Poignées à mi-poitrine"], ["Combien de séries ?", "3 séries, 2 min de repos"], ["Mal à l'épaule ?", "Coudes plus bas, alléger"], ["Machine prise ?", "Haltères, même muscle"]];

/* Le chiffre tenu glisse sous la règle graduée : une répétition, un cran. */
function gx3(n){ return 195 + (n - 15.5) * 11.4; }

/* Le film. */
function film(p, repos){
  var M = plan(), F = M.fs, i, k;

  /* 0 et 7 : la personne en séance ; quatre questions, puis quatre réponses. */
  function seance(t, fin){
    var B = M.big, X = (L - B) / 2, y0 = B + 6, pas = Math.min(42, (H - y0 - 4) / 4), f = Math.min(25, pas * .68), sort = fin ? 0 : part(t, .84, .98), ent = fin ? part(t, -.06, .1) : 1;
    x.save(); x.translate(0, -sort * 70 + (1 - ent) * 60); dans((1 - sort) * ent, function(){
      geste("chest_machine", mele(rep(t * 2.2), repos.r, repos.w), X, 0, B);
      for (var j = 0; j < 4; j++){ var a = fin ? 1 : j ? part(t, .06 + j * .17, .16 + j * .17) : 1, y = y0 + pas * (j + .72), vu = fin ? part(t, .08 + j * .15, .2 + j * .15) : j < 3 ? part(t, .08 + (j + 1) * .17, .16 + (j + 1) * .17) : 0;
        dans(a, function(){ var X0 = 40; x.fillStyle = R; dans(fin ? vu : 1 - vu, function(){ x.beginPath(); x.arc(28, y - f * .34, 3.2, 0, 7); x.fill(); });
          if (fin) roule(QUEST[j][0], QUEST[j][1], vu, X0, y, f, G, 800, "left", E); else { var dy = (1 - a) * 18; mot(QUEST[j][0], X0, y + dy, f, G); dans(1 - vu, function(){ mot(QUEST[j][0], X0, y + dy, f, E); }); } }); } }); x.restore();
  }
  if (p < 1) seance(p, false);
  if (p > 6.9) seance(p - 7, true);

  /* 1 : la liste. Une rangée devient la fiche. */
  var gr = part(p, 1.7, 1.94), RG = (M.bar - 58) / 3;
  if (p > .84 && p < 2){
    var ent = part(p, .86, 1.02), ech = (p - 1.27) / .26, sel = part(p, 1.27, 1.43);
    x.save(); x.translate(0, (1 - ent) * 90); dans(ent, function(){
      /* chaque rangée roule vers la suivante, derrière son filet */
      for (i = 0; i < 3; i++){
        var e = doux(ech * 1.5 - i * .25), y0 = i * RG, S1 = Math.min(RG * 1.02, 128), reste = 1 - part(p, 1.68, 1.76);
        x.save(); x.beginPath(); x.rect(0, y0 + 1, L, RG - 1); x.clip();
        for (var l = 0; l < 2; l++){ if (l ? e <= 0 : e >= 1) continue; var w = LISTES[l][1][i], yy = y0 + RG / 2 + (l ? 1 - e : -e) * RG, chef = l === 1 && i === 0;
          dans(chef && gr <= 0 ? 1 : reste, function(){ if (!(chef && gr > 0)){ geste(w[2], .35, L - S1 - 10, yy - S1 / 2, S1); mot(w[0], 24, yy + 2, 20, E); } dans(l ? part(e, .7, 1) : 1 - part(e, 0, .3), function(){ mot(w[1], 24, yy + 23, 15, G, 600); }); }); }
        x.restore(); if (i < 2) dans(reste, function(){ x.fillStyle = C; x.fillRect(24, y0 + RG, L - 48, 1); });
      }
      dans(1 - part(p, 1.68, 1.8), function(){ var y = M.bar - 22; x.fillStyle = C; x.fillRect(24, M.bar - 56, L - 48, 1); roule("Épaules", "Pectoraux", sel, L / 2, y, 23, E, 800, "center"); chev(34, y - 8, -1, R); chev(L - 34, y - 8, 1, R); });
    }); x.restore();
  }

  /* 2 à 5 : la fiche. La figure reste, seul le bas change. */
  if (p > 1.7 && p < 6.02){
    var sort = part(p, 5.87, 6), v2 = part(p, 2.87, 3), v3 = part(p, 3.87, 4), v4 = part(p, 4.87, 5), g = mele(mele(mele(1, .66, v2), .8, v3), .8, v4), S = F * g, X = (L - S) / 2, Y = 0, S0 = Math.min(RG * 1.02, 128), ty = S + 32, zoom = part(p, 4.14, 4.3) * (1 - part(p, 4.84, 4.96)), alt = part(p, 5.3, 5.56);
    X = mele(L - S0 - 10, X, gr); Y = mele(RG / 2 - S0 / 2, Y, gr); S = mele(S0, S, gr);
    x.save(); x.translate(-sort * 90, 0); dans(1 - sort, function(){
      /* la figure */
      var r = p < 2 ? mele(.35, 0, gr) : p < 3 ? rep(b01((p - 2.66) / .17)) : p < 4 ? rep((p - 3) * 2) : 0;
      x.save(); x.beginPath(); x.rect(0, 0, L, gr < 1 ? H : S + 2); x.clip();
      if (alt < 1) dans(1 - alt * 1.3, function(){ var z = 1 + zoom * .75, ax = X + S * .575, ay = Y + S * .285; x.save(); x.translate(-alt * 190, 0); if (zoom){ x.translate(mele(ax, L / 2, zoom), mele(ay, S * .5, zoom)); x.scale(z, z); x.translate(-ax, -ay); }
        geste("chest_machine", r, X, Y, S);
        if (p > 2.1 && p < 3){ var q = cle(p, [[2.13, 0], [2.19, 0], [2.33, 0], [2.39, 1], [2.49, 1], [2.55, 2], [2.62, 2], [2.68, 3]])[1], n = Math.floor(q), m = Math.min(3, n + 1), u = q - n, lu = part(p, 2.13, 2.2) * (1 - part(p, 2.84, 2.92)), cx = X + S * mele(ANCRE[n][0], ANCRE[m][0], u), cy = Y + S * mele(ANCRE[n][1], ANCRE[m][1], u), cr = S * mele(ANCRE[n][2], ANCRE[m][2], u);
          eclairer(cx, cy, cr, lu * (1 - part(p, 2.62, 2.68) * .7), X - 2, Y - 2, S + 4, S + 4);
          var tr = lu * b01(1 - Math.abs(q) * 3); dans(tr, function(){ x.fillStyle = R; var l = S * .54 * part(p, 2.15, 2.26); x.fillRect(X + S * .465 - l / 2, Y + S * .325, l, 2.5); });
          dans(lu * b01(1 - Math.abs(q - 1) * 3), function(){ x.strokeStyle = R; x.lineWidth = 3; x.beginPath(); var h = S * .3 * part(p, 2.36, 2.44); x.moveTo(X + S * .352, Y + S * .3); x.lineTo(X + S * .352 + h * .06, Y + S * .3 + h); x.stroke(); });
          anneau(X + S * .605, Y + S * .385, S * .065, lu * b01(1 - Math.abs(q - 2) * 3)); anneau(X + S * .258, Y + S * .385, S * .065, lu * b01(1 - Math.abs(q - 2) * 3)); }
        if (zoom > 0){ eclairer(ax, ay, S * .13, zoom * .9, X - 60, Y - 60, S + 120, S + 120); x.fillStyle = R; dans(zoom, function(){ x.beginPath(); x.arc(ax, ay, 4, 0, 7); x.fill(); }); for (k = 0; k < 2; k++){ var o = ((p - 4.2) * 5 + k * .5) % 1; if (o < 0) o += 1; anneau(ax, ay, 5 + o * 24, zoom * (1 - o), 1.8); } }
        x.restore(); });
      if (alt > 0) dans(alt * 1.4 - .4, function(){ geste("dc_halteres", rep((p - 5.56) * 3.2 * (p > 5.56 ? 1 : 0)), X + (1 - alt) * 190, Y - S * .06, S); });
      x.restore();
      dans(gr * gr, function(){ var rr = alt > .5 ? rep((p - 5.56) * 3.2 * (p > 5.56 ? 1 : 0)) : r; x.fillStyle = C; x.fillRect(0, S + 1, L, 1); x.fillStyle = R; x.fillRect(0, S, L * rr, 2.5); });
      /* le nom, venu de sa rangée */
      var ny = mele(RG / 2 + 2, ty, gr), nf = mele(20, 25, gr); roule("Chest press", "Développé haltères", part(p, 5.32, 5.5), 24, ny, nf, E);
      dans(gr * (gr > .6 ? 1 : 0) * part(p, 1.86, 1.96) * (1 - part(p, 5.28, 5.36)), function(){ mot("Machine", L - 24, ny, 15, G, 600, "right");  });

      /* les volets : celui qui part glisse à gauche, le suivant arrive de droite, rangée par rangée */
      var py = ty + 16, ph = M.bar - py - 6;
      function volet(a, b, f){ var e = vite((p - a - .87) / .13), s = b == null ? 0 : part(p, b + .87, b + .95); if (p < a + .87 || s >= 1) return; f(function(j){ var q = vite((p - a - .87 - j * .012) / .11); return {a: q * (1 - s), x: (1 - q) * 60 - s * 60}; }); }
      volet(1, 2, function(o){ var h = ph / 4, T = [2.15, 2.35, 2.51, 2.64]; dans(o(0).a, function(){ x.fillStyle = C; x.fillRect(24 + o(0).x, py, L - 48, 1); });
        for (var j = 0; j < 4; j++){ var u = o(j), on = part(p, T[j], T[j] + .05) * (j < 3 ? 1 - part(p, T[j + 1], T[j + 1] + .05) : 1), av = part(p, 2.1, 2.2), y = py + h * (j + .5) + 6;
          dans(u.a, function(){ var X1 = 24 + u.x + on * 8; if (on > .01){ x.fillStyle = R; dans(on, function(){ x.fillRect(24 + u.x, y - 15, 3, 20); }); X1 += on * 6; } mot(LIGNES[j][0], X1, y, 17, G, 700); mot(LIGNES[j][1], 112 + u.x + on * 8, y, 17.5, G, 700); dans(Math.max(on, 1 - av), function(){ mot(LIGNES[j][1], 112 + u.x + on * 8, y, 17.5, E, 700); }); }); } });
      volet(2, 3, function(o){
        var n = mele(5, 10, b01((p - 3.24) / .44)), e = Math.floor(n), f = doux((n - e - .25) / .5), c1 = combien(e), c2 = combien(e + 1), f1 = Math.min(84, ph * .4), hy = py + ph * .14, ny = hy + 14 + f1 * .72, gy = ny + 16, by = M.bar - 14, tenu = part(p, 3.16, 3.22) * (1 - part(p, 3.72, 3.78));
        dans(o(0).a, function(){ var X = o(0).x; roule(c1.but, c2.but, f, L / 2 + X, hy, 25, E, 800, "center"); chev(34 + X, hy - 8, -1, R); chev(L - 34 + X, hy - 8, 1, R); });
        dans(o(1).a, function(){ var X = o(1).x; roule("" + e, "" + (e + 1), f, 195 + X, ny, f1, E, 800, "center"); chev(34 + X, ny - f1 * .35, -1, R); chev(L - 34 + X, ny - f1 * .35, 1, R); mot("répétitions", 276 + X, ny, 15, G, 600);
          for (var j = 1; j < 31; j++){ var tx = 195 + (j - 15.5) * 11.4 + X, pr = b01(1 - Math.abs(tx - X - gx3(n)) / 26), on = Math.abs(j - n) < .5; x.fillStyle = on ? R : pr > 0 ? E : G; x.globalAlpha = o(1).a * (on ? 1 : .55 + pr * .45); var hh = 6 + pr * 13; x.fillRect(tx - (on ? 1.5 : .75), gy + 19 - hh, on ? 3 : 1.5, hh); } });
        dans(o(2).a, function(){ var X = o(2).x, w1 = L / 2 - 30; x.fillStyle = C; x.fillRect(24 + X, by - 30, L - 48, 1); x.fillRect(w1 + X, by - 30, 1, 40); roule(c1.s + "", c2.s + "", f, 62 + X, by, 27, E); mot("séries", 84 + X, by, 15, G, 600); roule(c1.r, c2.r, f, 186 + X, by, 27, E); mot("de repos", 278 + X, by, 15, G, 600); }); });
      volet(3, 4, function(o){
        var n = mele(2, 6, b01((p - 4.42) / .34)), e = Math.floor(n + .0001), f = e < 6 ? doux((n - e - .25) / .5) : 0, on = part(p, 4.14, 4.2), nt = part(p, 4.24, 4.34), zy = py + ph * .1, f1 = Math.min(66, ph * .32), cy = zy + 22 + f1 * .72, fy = M.bar - 34, Z = [["Épaule", 24], ["Poitrine", 113], ["Main", 214], ["Genou", 288]], T = [["Continuer", "Poignées à mi-poitrine, coudes un peu bas."], ["Alléger", "Un quart de charge en moins."], ["Arrêter", "Passer à un autre exercice."]], K = [part(n, 2.4, 2.8), part(n, 5.4, 5.8)], k = K[1] > 0 ? 1 : 0, u = K[k];
        Z.forEach(function(z, j){ dans(o(j).a, function(){ mot(z[0], z[1] + o(j).x, zy, 19, G, 700); dans(j ? 1 - on : 1, function(){ mot(z[0], z[1] + o(j).x, zy, 19, E, 700); }); if (!j){ x.fillStyle = R; x.fillRect(z[1] + o(j).x, zy + 8, 62 * on, 2.5); } }); });
        dans(o(3).a * nt, function(){ chev(34, cy - f1 * .35, -1, R); chev(L - 34, cy - f1 * .35, 1, R); roule("" + e, "" + Math.min(6, e + 1), f, 195, cy, f1, E, 800, "center"); mot("sur 10", 226, cy, 15, G, 600);
          x.fillStyle = C; x.fillRect(24, cy + 16, L - 48, 1); roule(T[k][0], T[k + 1][0], u, 24, fy, Math.min(34, ph * .17), E, 800, "left", k ? R : E); dans(Math.abs(1 - 2 * u), function(){ mot(T[u > .5 ? k + 1 : k][1], 24, fy + 22, 15.5, E, 600); }); }); });
      volet(4, null, function(o){ var h = ph / 3, W = [["Développé haltères", "même poussée, plus d'équilibre"], ["Pompes", "sans matériel"], ["Presse convergente", "épaules plus libres"]], on = part(p, 5.24, 5.3);
        for (var j = 0; j < 3; j++){ var u = o(j), y = py + h * j; dans(u.a * (j ? 1 - on * .55 : 1), function(){ x.fillStyle = C; x.fillRect(24 + u.x, y, L - 48, 1); if (!j) { x.fillStyle = R; x.fillRect(24 + u.x, y, (L - 48) * part(p, 5.24, 5.4), 2.5); } var X1 = 24 + u.x + (j ? 0 : on * 8); mot(W[j][0], X1, y + h * .46, 18.5, E); mot(W[j][1], X1, y + h * .46 + 19, 14.5, G, 600); chev(L - 32 + u.x, y + h * .5, 1, j ? G : on > .5 ? R : E); }); } });
    }); x.restore();
  }
  if (p > .84 && p < 6.02) barre(part(p, .88, 1.02) * (1 - part(p, 5.88, 5.98)), part(p, 1.72, 1.92), p < 2.5 ? 1 : cle(p, [[2.86, 1], [2.96, 2], [3.86, 2], [3.96, 3], [4.86, 3], [4.96, 4]])[1]);

  /* 6 : la planche. Le doigt tourne le corps, puis choisit un muscle. */
  if (p > 5.86 && p < 7.02){
    var e6 = part(p, 5.88, 6.04), s6 = part(p, 6.88, 7), h6 = H - 58, w6 = h6 * .8, tour = cle(p, [[6.12, 0], [6.28, 1], [6.32, 1], [6.48, 2]])[1], zo = part(p, 6.58, 6.78), z6 = mele(1, 2.36, zo) * mele(1.08, 1, e6), fy6 = mele(.5, .2785, zo), top = mele(h6 / 2, h6 * .44, zo);
    x.save(); x.translate((1 - e6) * 80, 0); dans(e6 * (1 - s6), function(){
      x.save(); x.beginPath(); x.rect(0, 0, L, h6 + 2); x.clip(); x.translate(L / 2, top);
      ["ensemble-dos", "ensemble-profil", "ensemble-face"].forEach(function(n, j){ var d = tour - j, a = b01((.55 - Math.abs(d)) / .08), im = a > 0 && img(uPl(n)); if (!im) return; if (j === 2) a *= 1 - part(zo, .7, .95);
        var ro = j === 2 && part(p, 6.585, 6.66); dans(a, function(){ var sx = Math.cos(borne(d, -1, 1) * 1.4); x.save(); x.translate(d * 26, 0); x.scale(sx * z6, z6); x.drawImage(im, -w6 / 2, -h6 * fy6, w6, h6); if (ro && im.rouge) dans(ro, function(){ x.drawImage(im.rouge, -w6 / 2, -h6 * fy6, w6, h6); }); x.restore(); }); });
      var bu = zo > .7 && img(uPl("buste-face")); if (bu) dans(part(zo, .7, .95), function(){ var q = z6 / 2.36; x.scale(q, q); x.drawImage(bu.rouge || bu, -w6 / 2, -h6 * .319, w6, h6); }); x.restore();
      dans(part(p, 6.74, 6.84), function(){ var X = L / 2 - w6 * .13, y = h6 * .44 - h6 * .1, l = part(p, 6.74, 6.86); var yl = mele(y, 48, l); [["#0d0c0c", 4.5, 6.5], ["#ffffff", 1.6, 4]].forEach(function(k){ x.fillStyle = k[0]; x.fillRect(X - k[1] / 2, yl, k[1], y - yl); x.beginPath(); x.arc(X, y, k[2], 0, 7); x.fill(); }); x.fillStyle = R; x.beginPath(); x.arc(X, y, 2.4, 0, 7); x.fill(); mot("Grand pectoral", 24, 36, 26, E); });
      var V = ["Face", "Profil", "Dos"], tm = 2 - tour; x.fillStyle = C; x.fillRect(0, M.bar, L, 1); V.forEach(function(v, j){ var on = b01(1 - Math.abs(tm - j) * 1.6), X = 75 + j * 120; mot(v, X, M.bar + 34, 17, G, 700, "center"); dans(on, function(){ mot(v, X, M.bar + 34, 17, E, 700, "center"); }); }); x.fillStyle = R; x.fillRect(75 + tm * 120 - 21, M.bar + 43, 42, 2.5);
    }); x.restore();
  }

  /* Le doigt. [p, x, y, présence] */
  var by = M.bar + 28, py2 = F + 48, ph2 = M.bar - py2 - 6, py4 = F * .8 + 48, ph4 = M.bar - py4 - 6, py5 = F * .8 + 48, ph5 = M.bar - py5 - 6, py3 = F * .66 + 48, ph3 = M.bar - py3 - 6, l2 = function(j){ return py2 + ph2 / 4 * (j + .5) + 2; }, hp = H - 58, yr = py3 + ph3 * .14 + 14 + Math.min(84, ph3 * .4) * .72 + 44, yn = py4 + ph4 * .1 + 48 + Math.min(66, ph4 * .32) * .72;
  var D = [[1.04, 420, H + 30, 0], [1.2, L - 38, M.bar - 24, 1], [1.32, L - 38, M.bar - 24, 1], [1.56, 210, RG * .5, 1], [1.7, 210, RG * .5, 1], [1.84, 210, H * .62, 0],
    [2.02, 350, H + 20, 0], [2.12, 340, l2(0), 1], [2.2, 340, l2(0), 1], [2.32, 334, l2(1), 1], [2.38, 334, l2(1), 1], [2.48, 340, l2(2), 1], [2.54, 340, l2(2), 1], [2.62, 334, l2(3), 1], [2.7, 334, l2(3), 1], [2.82, 193, by, 1], [2.9, 193, by, 1],
    [3.0, 195, by, .0], [3.06, gx3(5) + 40, yr + 50, 0], [3.16, gx3(5), yr, 1], [3.24, gx3(5), yr, 1, 0], [3.68, gx3(10), yr, 1, 0], [3.74, gx3(10), yr, 1], [3.83, 278, by, 1], [3.9, 278, by, 1],
    [4.0, 260, by - 40, 0], [4.12, 76, py4 + ph4 * .1 + 16, 1], [4.2, 76, py4 + ph4 * .1 + 16, 1], [4.36, 120, yn, 1], [4.42, 120, yn, 1, 0], [4.76, 300, yn, 1, 0], [4.8, 300, yn, 1], [4.84, 348, by, 1], [4.9, 348, by, 1],
    [5.0, 340, by - 40, 0], [5.2, 312, py5 + ph5 * .17, 1], [5.3, 312, py5 + ph5 * .17, 1], [5.5, 260, H + 30, 0],
    [5.98, 60, H * .5, 0], [6.1, 96, H * .5, 1, 0], [6.48, 300, H * .5, 1, 0], [6.55, L / 2 - 28, hp * .2, 1], [6.62, L / 2 - 28, hp * .2, 1], [6.7, L / 2, hp * .26, 0]];
  var TAP = [1.25, 1.66, 2.16, 2.35, 2.51, 2.66, 2.87, 3.87, 4.16, 4.87, 5.25, 6.585], TEN = [[3.2, 3.71], [4.4, 4.78], [6.12, 6.46]];
  doigt(p, D, TAP, TEN);
}
/* Un rond blanc bordé de noir : lisible de nuit comme de jour. Il se serre quand il touche ; une onde part au contact. */
function doigt(p, D, TAP, TEN){
  var d = cle(p, D), a = d[3], ap = 0, on = -1; if (a <= .01) return; TAP.forEach(function(t){ var u = Math.abs(p - t) / .035; if (u < 1) ap = Math.max(ap, doux(1 - u)); var w = (p - t) / .1; if (w > 0 && w < 1) on = w; }); TEN.forEach(function(t){ ap = Math.max(ap, Math.min(part(p, t[0] - .03, t[0]), 1 - part(p, t[1], t[1] + .03))); });
  if (on >= 0) anneau(d[1], d[2], 14 + 26 * vite(on), a * (1 - on), 2);
  dans(a, function(){ x.beginPath(); x.arc(d[1], d[2], 17 - 4 * ap, 0, 7); x.fillStyle = "rgba(255,255,255," + mele(.82, 1, ap) + ")"; x.fill(); x.lineWidth = 2; x.strokeStyle = nuit ? "rgba(0,0,0,.65)" : "#0d0c0c"; x.stroke(); });
}

/* ---------- Annexes : les pages hors du film, montrées seulement par « ? ». u de 0 à 1 ---------- */
var ANNEXES = {
  chercher: {d: 1, f: function(u){
    var M = plan(), y0 = M.bar, t = "repos", n = Math.floor(b01((u - .26) / .24) * 5 + .001), o = part(u, .16, .24), s = part(u, .74, .9), RS = [["Combien", "séries, répétitions, repos"], ["Leçon", "Combien se reposer ?"], ["Étude", "Repos long, repos court"]];
    barre(1 - o, 0, 1); dans((1 - o) * .9, function(){ LISTES[1][1].forEach(function(w, i){ var h = (M.bar - 8) / 3; mot(w[0], 24, h * (i + .5) + 2, 20, E); mot(w[1], 24, h * (i + .5) + 23, 15, G, 600); geste(w[2], .35, L - 130, h * i, Math.min(h, 120)); if (i < 2){ x.fillStyle = C; x.fillRect(24, h * (i + 1), L - 48, 1); } }); });
    dans(o * (1 - s), function(){ mot(n ? t.slice(0, n) : "Chercher", 24, y0 + 10, 34, n ? E : G); x.fillStyle = R; x.fillRect(24, y0 + 24, (L - 48) * o, 2.5);
      RS.forEach(function(r, i){ var a = part(u, .36 + i * .05, .46 + i * .05), y = y0 - 62 - i * 74; dans(a, function(){ mot(r[0], 24, y + (1 - a) * 14, 24, i ? G : E); mot(r[1], 24, y + 21 + (1 - a) * 14, 15.5, G, 600); x.fillStyle = C; x.fillRect(24, y + 36, L - 48, 1); }); }); });
    dans(s, function(){ var yy = H * .5; mot("Repos", 24, yy - 74 + (1 - s) * 30, 26, G); mot("2 min", 24, yy + (1 - s) * 30, 84, E); mot("entre deux séries, en volume", 24, yy + 34 + (1 - s) * 30, 18, G, 600); });
    doigt(u, [[0, 420, H, 0], [.1, 348, M.bar + 28, 1], [.2, 348, M.bar + 28, 1], [.32, 330, H + 30, 0], [.54, 260, H + 30, 0], [.66, 290, y0 - 66, 1], [.76, 290, y0 - 66, 1], [.88, 250, H, 0]], [.15, .72], []); }},
  lecons: {d: 1, f: function(u){
    var T = ["Les grands groupes", "Charge et repos", "S'échauffer", "Le sommeil"], h = Math.min(92, H / 5), o = part(u, .3, .48), y1 = 58;
    T.forEach(function(t, i){ var y = 30 + h * (i + .4); if (i === 1) return; dans(1 - part(u, .28, .36), function(){ mot(t, 24 - o * 50, y, 24, E); mot(["1:17", "1:14", "1:15", "1:01"][i], L - 24, y, 15, G, 600, "right"); x.fillStyle = C; x.fillRect(24, y + h * .4, L - 48, 1); }); });
    var y = mele(30 + h * 1.4, y1, o); mot(T[1], 24, y, mele(24, 36, o), E); dans(1 - part(u, .28, .36), function(){ mot("1:14", L - 24, y, 15, G, 600, "right"); x.fillStyle = C; x.fillRect(24, y + h * .4, L - 48, 1); });
    dans(part(u, .4, .5), function(){ var ly = 112, lh = Math.min(38, (H - 210) / 7), a = b01((u - .58) / .36), LG = ["De léger à lourd,", "le muscle grossit autant", "si les séries sont dures.", "Entre deux séries,", "au moins une minute."]; LG.forEach(function(s, i){ var v = b01(a * 5 - i); mot(s, 24, ly + lh * i + (1 - o) * 20, 20, G, 700); if (v > 0){ x.save(); x.beginPath(); x.rect(0, ly + lh * i - 24, 24 + 330 * v, 34); x.clip(); mot(s, 24, ly + lh * i, 20, E, 700); x.restore(); } });
      var yb = H - 58; x.fillStyle = u > .55 ? R : E; if (u > .57){ x.fillRect(26, yb - 11, 6, 22); x.fillRect(38, yb - 11, 6, 22); } else { x.beginPath(); x.moveTo(26, yb - 12); x.lineTo(46, yb); x.lineTo(26, yb + 12); x.fill(); } x.fillStyle = C; x.fillRect(66, yb, L - 90, 1); x.fillStyle = R; x.fillRect(66, yb - 1, (L - 90) * a, 3); });
    doigt(u, [[0, 330, H, 0], [.18, 160, 30 + h * 1.4 - 6, 1], [.3, 160, 30 + h * 1.4 - 6, 1], [.48, 36, H - 58, 1], [.58, 36, H - 58, 1], [.72, 60, H + 30, 0]], [.25, .54], []); }},
  prevenir: {d: 1, f: function(u){
    var h = (H - 10) * .9, w = h * 640 / 1252, z = 1.75, Z = [["Épaule", .27, .2], ["Coude", .185, .345], ["Genou", .395, .69]], q = cle(u, [[.3, 0], [.42, 1], [.5, 1], [.62, 2]])[1], n = Math.min(1, Math.floor(q)), f = q - n, a = part(u, .16, .24), px = mele(Z[n][1], Z[n + 1][1], f), py = mele(Z[n][2], Z[n + 1][2], f), im = img("img/carte/face" + U.suf() + "-1.webp"), s = part(u, .74, .92), X = -w * .04;
    dans(1 - s, function(){ if (im) x.drawImage(im, X, 4, w, h); var ax = X + w * px, ay = 4 + h * py; eclairer(ax, ay, 70, a, X - 4, 0, w + 8, H); anneau(ax, ay, 30, a); Z.forEach(function(k, i){ var on = b01(1 - Math.abs(q - i) * 2) * a, y = H * .3 + i * 58; mot(k[0], 262, y, 25, G); dans(Math.max(on, 1 - a), function(){ mot(k[0], 262, y, 25, E); }); x.fillStyle = R; x.fillRect(262, y + 10, 60 * on, 2.5); }); });
    dans(s, function(){ var S = Math.min(L - 30, H * .74); geste("leg_curl_assis", rep((u - .8) * 4), (L - S) / 2, 0, S); mot("Leg curl assis", 24, S + 34, 28, E); mot("renforce l'arrière de la cuisse", 24, S + 60, 17, G, 600); });
    doigt(u, [[0, 420, H, 0], [.14, 366, H * .3 - 8, 1], [.3, 366, H * .3 - 8, 1], [.42, 362, H * .3 + 50, 1], [.5, 362, H * .3 + 50, 1], [.62, 364, H * .3 + 108, 1], [.74, 364, H * .3 + 108, 1], [.86, 366, H, 0]], [.18, .7], [[.24, .62]]); }}
};

/* ---------- Une toile : taille, échelle, image demandée ---------- */
function Toile(cv){
  var c = cv.getContext("2d", {alpha: true}), W = 0, HH = 0, d = 1, T = {cv: cv, t: 0};
  T.taille = function(){ W = cv.clientWidth; HH = cv.clientHeight; d = Math.min(2.5, window.devicePixelRatio || 1); if (W * HH * d * d > 4.2e6) d = Math.sqrt(4.2e6 / W / HH); var a = Math.round(W * d), b = Math.round(HH * d); if (cv.width !== a || cv.height !== b){ cv.width = a; cv.height = b; } };
  T.peindre = function(p, annexe, voile, r){
    if (!W) T.taille(); if (!W || !HH) return; x = c; encres(); c.setTransform(d, 0, 0, d, 0, 0); c.globalAlpha = 1; c.clearRect(0, 0, W, HH);
    var k = Math.min(W / L, HH / 430), h = Math.min(HH / k, 600); k = HH / h < W / L ? HH / h : W / L; H = HH / k > 600 ? 600 : HH / k; T.k = k; T.x = (W - L * k) / 2; T.y = Math.max(0, (HH - H * k) / 2);
    c.translate(T.x, T.y); c.scale(k, k); c.globalAlpha = 1 - (voile || 0); c.textBaseline = "alphabetic"; if (annexe) ANNEXES[annexe].f(p); else film(p, r || {r: 0, w: 0}); c.globalAlpha = 1;
  };
  T.H = function(){ return H; };
  return T;
}

/* ---------- La page #guide ---------- */
function lien(h, t){ return '<a class="fm-va" href="#' + h + '">' + t + "</a>"; }
A.PageGuide = function(h, arg){
  if (calme()) return fixe(h);
  h.innerHTML = '<div class="fm"><div class="fm-fixe"><div class="fm-toile"><canvas role="img" aria-label="Film du guide : il avance avec le défilement"></canvas></div><div class="fm-col">' + CH.map(function(c, i){ return '<button type="button" class="fm-ch" data-i="' + i + '">' + esc(c[0]) + '</button><div class="fm-ph" data-i="' + i + '"><p>' + esc(c[1]) + "</p>" + (i === N - 1 ? '<p class="fm-fin">' + lien("exos", "Trouver un exercice") + "</p>" : "") + "</div>"; }).join("") +
    '<p class="fm-inv" aria-hidden="true"><i></i>Faire glisser</p></div><div class="fm-regle" role="slider" tabindex="0" aria-label="Avancer dans le film" aria-valuemin="1" aria-valuemax="' + N + '">' + CH.map(function(){ return "<i><b></b></i>"; }).join("") + "</div></div></div>";
  var Z = U.$(".fm", h), fixeE = U.$(".fm-fixe", h), col = U.$(".fm-col", h), rg = U.$(".fm-regle", h), inv = U.$(".fm-inv", h), noms = U.$$(".fm-ch", h), phs = U.$$(".fm-ph", h), segs = U.$$(".fm-regle b", h), T = Toile(U.$("canvas", h));
  var hs = 1, pas = 1, vise = 0, p = 0, raf = 0, av = 0, mort = false, M = null, anim = 0, saut = null, touche = false, silence = 0, sens = 1, dernier = -1, t0 = 0, doigtR = false, lanceur = 0;
  function mesurer(){ hs = fixeE.offsetHeight; pas = Math.max(520, hs * 1.02); Z.style.height = Math.round(hs + pas * FIN) + "px"; T.taille(); var petit = getComputedStyle(fixeE).gridTemplateColumns.split(" ").length < 2, Hc = col.clientHeight, gros = petit ? borne(Hc * .27, 32, 44) : borne(Hc * .075, 40, 60); col.style.setProperty("--gros", gros + "px"); M = {petit: petit, H: Hc, gros: gros, s: (petit ? 20 : 24) / gros, pas: petit ? 34 : borne(Hc * .062, 36, 48), ph: phs.map(function(e){ return e.offsetHeight; }), l: noms.map(function(e){ return e.offsetWidth; })}; dernier = -1; }
  function haut(){ return Z.getBoundingClientRect().top + scrollY; }
  function colonne(){
    var n = Math.min(N - 1, Math.floor(p)), c = Math.min(N - 1, n + part(p - n, .85, .99)), y = 0, Y = [], yc = 0, i, w;
    for (i = 0; i < N; i++){ w = b01(1 - Math.abs(i - c)); Y.push(y); y += mele(M.pas, M.gros * 1.12, w) + (M.ph[i] + (M.petit ? 14 : 26)) * w; } i = Math.floor(c); yc = mele(Y[i], Y[Math.min(N - 1, i + 1)], c - i);
    var dec = M.petit ? -yc : Math.max(0, (M.H - y) / 2);
    for (i = 0; i < N; i++){ w = b01(1 - Math.abs(i - c)); var e = noms[i], q = phs[i], yy = Y[i] + dec, o = M.petit ? (i < c ? b01(1 - (c - i) * 1.6) : b01((M.H - yy - 22) / 22)) * mele(.55, 1, w) : mele(.5, 1, w), op = b01(w * 3 - 2);
      e.style.transform = "translate3d(0," + yy.toFixed(2) + "px,0) scale(" + mele(M.s, 1, w).toFixed(4) + ")"; e.style.opacity = o.toFixed(3); e.style.visibility = o < .02 ? "hidden" : ""; q.style.transform = "translate3d(0," + (yy + M.gros * 1.12 + (M.petit ? 5 : 8)).toFixed(2) + "px,0)"; q.style.opacity = op.toFixed(3); q.style.visibility = op < .02 ? "hidden" : ""; }
    var a = Math.round(c); if (a !== dernier){ dernier = a; noms.forEach(function(e, i){ if (i === a) e.setAttribute("aria-current", "step"); else e.removeAttribute("aria-current"); }); rg.setAttribute("aria-valuenow", a + 1); rg.setAttribute("aria-valuetext", CH[a][0]); }
    for (i = 0; i < N; i++) segs[i].style.transform = "scaleX(" + b01((p - i) / (i === N - 1 ? FIN - i : 1)).toFixed(4) + ")"; inv.style.opacity = b01(1 - p * 12).toFixed(2);
  }
  function image(t){
    raf = 0; if (mort) return; if (!M) mesurer(); var dt = Math.min(50, t - (av || t - 16)), d = vise - p, voile = 0, vif; av = t; if (!t0) t0 = t;
    if (saut){ saut.s = Math.min(1, saut.s + dt / 360); voile = 1 - Math.abs(saut.s * 2 - 1); if (saut.s >= .5 && !saut.f){ saut.f = true; p = vise = saut.p; scrollTo(0, haut() + p * pas); } if (saut.s >= 1){ var j = saut.puis; saut = null; if (j) j(); } }
    else p = Math.abs(d) < .0006 ? vise : p + d * (1 - Math.exp(-dt / 70));
    /* Avant le premier geste, la figure pousse doucement : la page est vivante, puis le pouce prend la main. */
    var w = 1 - doux(p / .12), idle = w > 0 && t - t0 < 40000; T.peindre(p, null, voile, {r: rep((t - t0) / 3600), w: idle ? w : 0}); colonne(); vif = p !== vise || saut || idle || anim; if (vif) lancer(); else av = 0;
  }
  function lancer(){ if (!raf && !mort) raf = requestAnimationFrame(image); }
  function arret(){ if (anim){ cancelAnimationFrame(anim); anim = 0; } }
  /* Faire défiler la page comme un pouce le ferait. */
  function glisser(b, D, f){ arret(); var a = (scrollY - haut()) / pas, t1 = 0, base = haut(); (function un(t){ if (mort) return; if (t){ t1 = t1 || t; var s = b01((t - t1) / D); scrollTo(0, base + pas * mele(a, b, f ? f(s) : s)); if (s >= 1){ anim = 0; return; } } anim = requestAnimationFrame(un); })(0); }
  function aller(i){ arret(); clearTimeout(silence); var va = function(){ glisser(i + CH[i][2], 3600, function(s){ return s < .1 ? s * s * 5 / .9 * .9 : s > .9 ? 1 - (1 - s) * (1 - s) * 5 : (s - .05) / .9; }); }; if (Math.abs(p - i) < .06) va(); else { saut = {s: 0, p: i, puis: va}; lancer(); } }
  function lache(){ if (anim || saut || touche || doigtR || mort) return; var n = Math.floor(vise), u = vise - n; if (u > .84 && u < .995 && n < N - 1) glisser(sens > 0 || u > .95 ? n + 1.03 : n + .82, 420, doux); }
  function defile(){ if (mort || saut) return; var v = borne((scrollY - haut()) / pas, 0, FIN); if (Math.abs(v - vise) > .0005) sens = v > vise ? 1 : -1; vise = v; clearTimeout(silence); if (!anim) silence = setTimeout(lache, 260); lancer(); }
  function pose(e){ touche = e.type === "touchstart"; if (saut) saut.puis = null; arret(); } function leve(){ touche = false; clearTimeout(silence); silence = setTimeout(lache, 260); }
  var larg = innerWidth; function taille(){ if (mort) return; var v = p; if (innerWidth === larg && fixeE.offsetHeight === hs) return; larg = innerWidth; M = null; mesurer(); scrollTo(0, haut() + v * pas); lancer(); }
  /* La règle : toucher un chapitre le joue, glisser déroule le film sous le doigt. */
  var gx = 0, bouge = false; function auDoigt(e){ var r = rg.getBoundingClientRect(); return borne((e.clientX - r.left) / r.width * N, 0, FIN); }
  rg.addEventListener("pointerdown", function(e){ arret(); saut = null; doigtR = true; bouge = false; gx = e.clientX; try { rg.setPointerCapture(e.pointerId); } catch (z){} }); rg.addEventListener("pointermove", function(e){ if (!doigtR) return; if (!bouge && Math.abs(e.clientX - gx) > 6) bouge = true; if (bouge) scrollTo(0, haut() + auDoigt(e) * pas); });
  rg.addEventListener("pointerup", function(e){ if (!doigtR) return; doigtR = false; if (!bouge) aller(Math.floor(auDoigt(e))); else leve(); }); rg.addEventListener("pointercancel", function(){ doigtR = false; });
  rg.addEventListener("keydown", function(e){ var s = e.key === "ArrowRight" || e.key === "ArrowUp" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowDown" ? -1 : 0; if (!s) return; e.preventDefault(); aller(borne(Math.floor(p + .02) + s, 0, N - 1)); });
  col.addEventListener("click", function(e){ var b = e.target.closest(".fm-ch"); if (b) aller(+b.dataset.i); });
  /* Les mots de la barre dessinée répondent aussi : chacun joue son chapitre. */
  T.cv.addEventListener("click", function(e){ var r = T.cv.getBoundingClientRect(), X = (e.clientX - r.left - T.x) / T.k, y = (e.clientY - r.top - T.y) / T.k; if (p > 1 && p < 5.9 && y > T.H() - 60 && X > 70 && X < 390) { var k = X < 148 ? 1 : X < 235 ? 2 : X < 313 ? 3 : 4, i = p < 1.9 ? [0, 1, 3, 4, 0][k] : [0, 2, 3, 4, 5][k]; if (i) aller(i); } });
  addEventListener("scroll", defile, {passive: true}); addEventListener("resize", taille); ["touchstart", "wheel"].forEach(function(n){ addEventListener(n, pose, {passive: true}); }); ["touchend", "touchcancel"].forEach(function(n){ addEventListener(n, leve, {passive: true}); });
  function revient(){ lancer(); } attente.push(revient); img(uGeste("chest_machine")); setTimeout(function(){ if (!mort) precharger(); }, 350);
  mesurer(); if (document.fonts && document.fonts.ready) document.fonts.ready.then(function(){ if (!mort){ mesurer(); lancer(); } }); lancer();
  var cible = ["", "exos", "placer", "combien", "mal", "autre", "planche"].indexOf(arg || ""); if (cible > 0) lanceur = setTimeout(function(){ if (!mort && !scrollY) aller(cible); }, 700);
  /* Pour les essais : temps d'une image. */
  A.Guide.mesure = function(q){ var a = performance.now(); T.peindre(q, null, 0, {r: 0, w: 0}); return performance.now() - a; };
  return {detruire: function(){ mort = true; arret(); clearTimeout(silence); clearTimeout(lanceur); if (raf) cancelAnimationFrame(raf); attente.splice(attente.indexOf(revient), 1); removeEventListener("scroll", defile); removeEventListener("resize", taille); ["touchstart", "wheel"].forEach(function(n){ removeEventListener(n, pose); }); ["touchend", "touchcancel"].forEach(function(n){ removeEventListener(n, leve); }); }};
};
/* Mouvement réduit : les huit images les plus parlantes, l'une sous l'autre. */
function fixe(h){
  h.innerHTML = '<div class="fm-plat">' + CH.map(function(c, i){ return '<section><canvas aria-hidden="true"></canvas><h2>' + esc(c[0]) + "</h2><p>" + esc(c[1]) + "</p>" + (i === N - 1 ? '<p class="fm-fin">' + lien("exos", "Trouver un exercice") + "</p>" : "") + "</section>"; }).join("") + "</div>"; var T = U.$$("canvas", h).map(Toile);
  function tout(){ T.forEach(function(t, i){ t.taille(); t.peindre(i + CH[i][2]); }); } attente.push(tout); addEventListener("resize", tout); precharger(); tout(); if (document.fonts && document.fonts.ready) document.fonts.ready.then(tout); return {detruire: function(){ attente.splice(attente.indexOf(tout), 1); removeEventListener("resize", tout); }};
}

/* ---------- Le bouton « ? » : la scène de la page ---------- */
/* page : [scène du film ou annexe, phrase] */
var SCENES = Object.assign({
  accueil: [0], exos: [1], muscles: [1], placer: [2], combien: [3], methode: [3], cours: [3], mal: [4], douleurs: [4], douleur: [4], autre: [5], planche: [6], guide: [0],
  lecons: ["lecons", "Toucher une leçon, puis la lire ou l'écouter."], lecon: ["lecons", "Toucher une leçon, puis la lire ou l'écouter."], quiz: ["lecons", "Toucher une leçon, puis la lire ou l'écouter."],
  renfo: ["prevenir", "Choisir l'endroit fragile, puis l'exercice qui le renforce."], prevenir: ["prevenir", "Choisir l'endroit fragile, puis l'exercice qui le renforce."],
  autres: ["chercher", "Un mot suffit : la réponse arrive au-dessus."]
}, A.GUIDE_PLUS && !Array.isArray(A.GUIDE_PLUS) ? A.GUIDE_PLUS : {});
function page(){ var q = String(A.ici ? A.ici() : "").split("-")[0]; if (q !== "exo") return q; var on = U.$$('#dock [aria-current]:not([aria-current="false"]),#dock [aria-selected="true"],#dock [aria-pressed="true"]').map(function(e){ return U.plat(e.textContent).trim(); }).filter(function(t){ return /^(placer|combien|mal|autre)$/.test(t); })[0]; return on || "placer"; }
var V = null, avant = null;
function ouvrir(q){
  fermer(true); avant = document.activeElement; if (A.Menu && A.Menu.fermer) A.Menu.fermer(); U.fermerListe(); var s = SCENES[typeof q === "string" ? q : page()] || SCENES.autres, an = typeof s[0] === "string" ? s[0] : null, i = an ? 0 : s[0], a = an ? 0 : i === 0 ? 0 : i + .02, b = an ? 1 : i + (i === 6 ? .87 : .845), nom = an ? {lecons: "Leçons", prevenir: "Prévenir", chercher: "Chercher"}[an] : CH[i][0];
  var e = U.el('<section id="fm-volet" tabindex="-1" role="dialog" aria-modal="true" aria-label="Guide : ' + esc(nom) + '"><div class="fv-s"><canvas role="slider" tabindex="0" aria-label="Rejouer en glissant" aria-valuemin="0" aria-valuemax="100"></canvas></div><div class="fv-b"><i class="fv-r"><b></b></i><h2>' + esc(nom) + "</h2><p>" + esc(s[1] || CH[i][1]) + '</p><div class="fv-a"><button type="button" data-g="tout">Voir le guide entier</button><button type="button" data-g="x">Fermer</button></div></div></section>');
  document.body.appendChild(e); var cv = U.$("canvas", e), T = Toile(cv), rg = U.$(".fv-r b", e), D = (b - a) * (an ? 5200 : 4800), u = 0, joue = !calme(), raf = 0, av = 0, mort = false, tenu = null, vit = 0, voulu = 0;
  if (calme()) u = an ? {lecons: .7, prevenir: .6, chercher: .6}[an] : (CH[i][2] - (a - i)) / (b - a); voulu = u;
  function image(t){ raf = 0; if (mort) return; var dt = Math.min(50, t - (av || t - 16)); av = t; if (joue){ u = Math.min(1, u + dt / D); voulu = u; if (u >= 1) joue = false; } else u = Math.abs(voulu - u) < .0008 ? voulu : u + (voulu - u) * (1 - Math.exp(-dt / 60)); T.peindre(mele(a, b, u), an); rg.style.transform = "scaleX(" + u.toFixed(4) + ")"; cv.setAttribute("aria-valuenow", Math.round(u * 100)); if (joue || u !== voulu) lancer(); else av = 0; }
  function lancer(){ if (!raf && !mort) raf = requestAnimationFrame(image); }
  function taille(){ T.taille(); lancer(); } attente.push(lancer); addEventListener("resize", taille);
  cv.addEventListener("pointerdown", function(v){ tenu = {x: v.clientX, y: v.clientY, u: u, m: false}; try { cv.setPointerCapture(v.pointerId); } catch (z){} });
  cv.addEventListener("pointermove", function(v){ if (!tenu) return; var dx = v.clientX - tenu.x, dy = tenu.y - v.clientY, d = Math.abs(dx) > Math.abs(dy) ? dx : dy; if (!tenu.m && Math.abs(d) < 5) return; if (!tenu.m){ tenu.m = true; joue = false; tenu.u = u; } voulu = b01(tenu.u + d / (cv.clientWidth * 1.1)); lancer(); });
  cv.addEventListener("pointerup", function(){ if (tenu && !tenu.m){ if (joue) joue = false; else { if (voulu >= .995) u = voulu = 0; joue = !calme(); } lancer(); } tenu = null; }); cv.addEventListener("pointercancel", function(){ tenu = null; });
  cv.addEventListener("keydown", function(v){ var s = v.key === "ArrowRight" || v.key === "ArrowUp" ? 1 : v.key === "ArrowLeft" || v.key === "ArrowDown" ? -1 : 0; if (s){ v.preventDefault(); joue = false; voulu = b01(voulu + s * .08); lancer(); } else if (v.key === "Enter" || v.key === " "){ v.preventDefault(); u = voulu = 0; joue = !calme(); lancer(); } });
  e.addEventListener("keydown", function(v){ if (v.key !== "Tab") return; var F = U.$$("canvas,button", e), k = F.indexOf(document.activeElement); if (v.shiftKey && k <= 0){ v.preventDefault(); F[F.length - 1].focus(); } else if (!v.shiftKey && k === F.length - 1){ v.preventDefault(); F[0].focus(); } });
  e.addEventListener("click", function(v){ var g = v.target.closest("[data-g]"); if (!g) return; if (g.dataset.g === "x") fermer(); else { fermer(true); A.vers("guide"); } });
  V = {e: e, fin: function(){ mort = true; if (raf) cancelAnimationFrame(raf); attente.splice(attente.indexOf(lancer), 1); removeEventListener("resize", taille); }};
  if (bg) bg.setAttribute("aria-expanded", "true"); void e.offsetWidth; e.classList.add("la"); U.ouvreCouche("guide", function(){ fermer(); }); T.taille(); T.peindre(mele(a, b, u), an); av = 0; setTimeout(lancer, calme() ? 0 : 380); e.focus({preventScroll: true}); if (!an) setTimeout(function(){ if (!mort) precharger(); }, 500);
}
function fermer(net){
  if (!V) return; var v = V; V = null; U.fermeCouche("guide"); if (bg) bg.setAttribute("aria-expanded", "false"); v.fin(); v.e.classList.remove("la"); v.e.inert = true; if (net || calme()) v.e.remove(); else setTimeout(function(){ v.e.remove(); }, 420); if (!net && avant && document.contains(avant)) avant.focus({preventScroll: true}); avant = null;
}
if (bg) bg.addEventListener("click", function(){ if (V) fermer(); else ouvrir(); });
A.Guide = {ouvrir: ouvrir, fermer: function(){ fermer(); }, actif: function(){ return !!V; }, page: function(){ if (V) fermer(true); if (bg) bg.classList.remove("neuf"); }, F: [], mener: function(){ A.vers("guide"); }};
})();
