/* Le geste : cinématique inverse du squelette de pose, et accessoires (bancs, poulies, barres).
   Un exercice décrit deux positions, A (départ) et B (fin du geste), en mètres et en degrés. Entre les deux, chaque valeur
   est interpolée puis le squelette est résolu : les mains suivent la poignée, les pieds restent au sol.
   Repère : x vers la gauche du corps, y vers le haut, z vers l'avant. Le corps mesure 1,72 m, le bassin est à 0,949 m. */
(function(){
"use strict";
var A = window.ATLAS = window.ATLAS || {}, D2R = Math.PI / 180;
function add(a, b, k){ k = k == null ? 1 : k; return [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k]; }
function sub(a, b){ return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
function dot(a, b){ return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
function cross(a, b){ return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
function len(a){ return Math.hypot(a[0], a[1], a[2]); }
function nrm(a){ var l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
function lerp(a, b, t){ return typeof a === "number" ? a + (b - a) * t : a.map(function(v, i){ return v + ((b[i] == null ? v : b[i]) - v) * t; }); }
function qAx(a, deg){ var r = deg * D2R / 2, s = Math.sin(r); return [a[0] * s, a[1] * s, a[2] * s, Math.cos(r)]; }
function qM(a, b){ return [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]]; }
function qInv(q){ return [-q[0], -q[1], -q[2], q[3]]; }
function qV(q, v){ var u = [q[0], q[1], q[2]], t = cross(u, v); t = [2 * t[0], 2 * t[1], 2 * t[2]]; var c = cross(u, t); return [v[0] + q[3] * t[0] + c[0], v[1] + q[3] * t[1] + c[1], v[2] + q[3] * t[2] + c[2]]; }
function qMat(x, y, z){ /* colonnes */
  var m00 = x[0], m10 = x[1], m20 = x[2], m01 = y[0], m11 = y[1], m21 = y[2], m02 = z[0], m12 = z[1], m22 = z[2], tr = m00 + m11 + m22, s;
  if (tr > 0){ s = Math.sqrt(tr + 1) * 2; return [(m21 - m12) / s, (m02 - m20) / s, (m10 - m01) / s, .25 * s]; }
  if (m00 > m11 && m00 > m22){ s = Math.sqrt(1 + m00 - m11 - m22) * 2; return [.25 * s, (m01 + m10) / s, (m02 + m20) / s, (m21 - m12) / s]; }
  if (m11 > m22){ s = Math.sqrt(1 + m11 - m00 - m22) * 2; return [(m01 + m10) / s, .25 * s, (m12 + m21) / s, (m02 - m20) / s]; }
  s = Math.sqrt(1 + m22 - m00 - m11) * 2; return [(m02 + m20) / s, (m12 + m21) / s, .25 * s, (m10 - m01) / s];
}
function cadre(u, n){ u = nrm(u); n = nrm(sub(n, [u[0] * dot(u, n), u[1] * dot(u, n), u[2] * dot(u, n)])); return qMat(u, n, cross(u, n)); }
function deCadre(ur, nr, u, n){ return qM(cadre(u, n), qInv(cadre(ur, nr))); }
/* Rotation la plus courte de a vers b, limitée à max degrés. */
function court(a, b, max){ a = nrm(a); b = nrm(b); var c = Math.max(-1, Math.min(1, dot(a, b))), an = Math.acos(c) / D2R, ax = cross(a, b); if (an < .01 || len(ax) < 1e-6) return [0, 0, 0, 1]; return qAx(nrm(ax), Math.min(an, max)); }
function clamp(x, a, b){ return x < a ? a : x > b ? b : x; }

/* ---------- Squelette ---------- */
function Rig(meta){
  var I = {}; meta.seg.forEach(function(n, i){ I[n] = i; });
  var P = function(n){ return meta.pivot[I[n]]; };
  function resoudre(s){
    var q = {}, W = {}, X = {}; /* q local, W rotation monde, X position monde du pivot */
    function seg(n, par, ql){ q[n] = ql; if (!par){ W[n] = ql; return; } W[n] = qM(W[par], ql); X[n] = add(X[par], qV(W[par], sub(P(n), P(par)))); }
    function segMonde(n, par, qw){ X[n] = add(X[par], qV(W[par], sub(P(n), P(par)))); W[n] = qw; q[n] = qM(qInv(W[par]), qw); }
    var rr = s.rr || [0, 0, 0];
    seg("bassin", null, qM(qAx([0, 1, 0], rr[2] || 0), qM(qAx([1, 0, 0], rr[0] || 0), qM(qAx([0, 0, 1], rr[1] || 0), qAx([0, 1, 0], s.ro || 0))))); X.bassin = (s.p || P("bassin")).slice();
    function dos(n, par, v){ v = v || [0, 0, 0]; if (typeof v === "number") v = [v, 0, 0]; seg(n, par, qM(qAx([0, 0, 1], -(v[1] || 0)), qM(qAx([1, 0, 0], v[0] || 0), qAx([0, 1, 0], v[2] || 0)))); }
    dos("lombaire", "bassin", s.lo); dos("thorax", "lombaire", s.th); dos("cou", "thorax", s.co); dos("tete", "cou", s.te);
    var main = {};
    if (s.loc){ s = Object.assign({}, s); ["R", "L"].forEach(function(c){ ["m", "e"].forEach(function(k){ if (s[k + c]) s[k + c] = add(X.thorax, qV(W.thorax, sub(s[k + c], P("thorax")))); }); ["c", "g"].forEach(function(k){ if (s[k + c]) s[k + c] = qV(W.thorax, s[k + c]); }); }); }
    /* Une seule main posée sur le buste (tR, tL) : elle suit la cage thoracique. */
    ["R", "L"].forEach(function(c){ if (!s["t" + c]) return; s = Object.assign({}, s); s["m" + c] = add(X.thorax, qV(W.thorax, sub(s["m" + c], P("thorax")))); ["c", "g"].forEach(function(k){ if (s[k + c]) s[k + c] = qV(W.thorax, s[k + c]); }); });
    ["R", "L"].forEach(function(c){
      var sg = c === "R" ? -1 : 1, g = s["m" + c], sc = s["s" + c] || [0, 0];
      var up = nrm(qV(W.thorax, [0, 1, 0])), CE = "ceinture" + c, BR = "bras" + c, AV = "avantbras" + c, MA = "main" + c;
      var L1 = len(sub(P(AV), P(BR))), L2 = len(sub(P(MA), P(AV))), r1 = sub(P(AV), P(BR)), r2 = sub(P(MA), P(AV));
      var pole = nrm(s["c" + c] || [sg * .3, -.4, -1]), ga = s["g" + c], qb, qa, qm, k, el = 0;
      if (s["e" + c]){
        /* Coude placé, avant-bras fléchi de v degrés vers la direction c. */
        for (var i2 = 0; i2 < 2; i2++){
          seg(CE, "thorax", qM(qAx([0, 0, 1], sg * (el + sc[0])), qAx([0, 1, 0], sg * sc[1])));
          var S2 = add(X[CE], qV(W[CE], sub(P(BR), P(CE)))), v1a = nrm(sub(s["e" + c], S2)), na = cross(v1a, pole); if (len(na) < .02) na = [-1, 0, 0]; na = nrm(na);
          var v2a = qV(qAx(na, s["v" + c] || 0), v1a);
          qb = deCadre(r1, [-1, 0, 0], v1a, na); qa = deCadre(r2, [-1, 0, 0], v2a, na); var ph2 = (s["o" + c] || 0) * sg;
          qm = qM(qAx(v2a, ph2), qa); qa = qM(qAx(v2a, ph2 * .62), qa); if (s["w" + c]) qm = qM(qm, qAx([1, 0, 0], -s["w" + c]));
          el = clamp((Math.acos(clamp(dot(v1a, [-up[0], -up[1], -up[2]]), -1, 1)) / D2R - 60) * .24, 0, 27);
        }
        segMonde(BR, CE, qb); segMonde(AV, BR, qa); segMonde(MA, AV, qm);
      } else if (!g){ seg(CE, "thorax", [0, 0, 0, 1]); seg(BR, CE, qAx([0, 0, 1], sg * 8)); seg(AV, BR, qAx([1, 0, 0], -8)); seg(MA, AV, [0, 0, 0, 1]); }
      else {
        for (var it = 0; it < 2; it++){
          seg(CE, "thorax", qM(qAx([0, 0, 1], sg * (el + sc[0])), qAx([0, 1, 0], sg * sc[1])));
          var S = add(X[CE], qV(W[CE], sub(P(BR), P(CE)))), off = [0, 0, 0];
          if (s.td){ var dx = g[0] - S[0], dz = g[2] - S[2]; g = [g[0], S[1] - Math.sqrt(Math.max(.01, s.td * s.td - dx * dx - dz * dz)), g[2]]; } /* bras pendants : la charge suit les épaules */
          if (s["y" + c]) g = add(S, s["y" + c]); /* main donnée depuis l'épaule : le bras décrit un arc */
          for (k = 0; k < 5; k++){
            var Wr = sub(g, off), d = sub(Wr, S), l = clamp(len(d), Math.abs(L1 - L2) + .02, (L1 + L2) * .9985), u = nrm(d);
            var a = (L1 * L1 - L2 * L2 + l * l) / (2 * l), h = Math.sqrt(Math.max(1e-6, L1 * L1 - a * a)), pp = nrm(sub(pole, [u[0] * dot(pole, u), u[1] * dot(pole, u), u[2] * dot(pole, u)]));
            var E = add(add(S, u, a), pp, h), W2 = add(S, u, l), u1 = nrm(sub(E, S)), u2 = nrm(sub(W2, E)), n = cross(u1, u2);
            if (len(n) < .02) n = cross(u1, [-pp[0], -pp[1], -pp[2]]);
            qb = deCadre(r1, [-1, 0, 0], u1, n); qa = deCadre(r2, [-1, 0, 0], u2, n);
            var phi = (s["o" + c] || 0) * sg, t0 = qV(qa, [sg, 0, 0]);
            if (ga){
              var gp = sub(ga, [u2[0] * dot(ga, u2), u2[1] * dot(ga, u2), u2[2] * dot(ga, u2)]); t0 = nrm(sub(t0, [u2[0] * dot(t0, u2), u2[1] * dot(t0, u2), u2[2] * dot(t0, u2)]));
              if (len(gp) > .05){ gp = nrm(gp); var an = Math.atan2(dot(cross(t0, gp), u2), dot(t0, gp)) / D2R * sg; if (an < -100) an += 360; phi = an * sg; }
            }
            qm = qM(qAx(u2, phi), qa); qa = qM(qAx(u2, phi * .62), qa);
            if (ga) qm = qM(court(qV(qm, [sg, 0, 0]), ga, 38), qm);
            if (s["w" + c]) qm = qM(qm, qAx([1, 0, 0], -s["w" + c]));
            off = qV(qm, [0, -.080, .046]);
          }
          el = clamp((Math.acos(clamp(dot(u1, [-up[0], -up[1], -up[2]]), -1, 1)) / D2R - 60) * .24, 0, 27);
        }
        segMonde(BR, CE, qb); segMonde(AV, BR, qa); segMonde(MA, AV, qm);
      }
      var f = s["f" + c] == null ? (s.f == null ? 1 : s.f) : s["f" + c];
      q["doigts" + c] = qAx([1, 0, 0], -8 - 60 * f); q["phal" + c] = qAx([1, 0, 0], -12 - 92 * f); q["pouce" + c] = qAx([0, 1, 0], -sg * 62 * f);
      main[c] = {g: add(X[MA], qV(W[MA], [0, -.080, .046])), axe: qV(W[MA], [sg, 0, 0]), dir: qV(W[MA], [0, -1, 0]), poignet: X[MA], coude: X[AV], epaule: X[BR], avq: W[AV]};
      /* Jambe */
      var CU = "cuisse" + c, JA = "jambe" + c, PI = "pied" + c, H, tp = s["p" + c], kp = nrm(s["k" + c] || [sg * .12, 0, 1]);
      if (s["h" + c]){ var hv = s["h" + c]; seg(CU, "bassin", qM(qAx([0, 0, 1], sg * (hv[1] || 0)), qM(qAx([1, 0, 0], -(hv[0] || 0)), qAx([0, 1, 0], sg * (hv[2] || 0))))); seg(JA, CU, qAx([1, 0, 0], s["j" + c] || 0)); seg(PI, JA, qAx([1, 0, 0], s["n" + c] || 0)); main["p" + c] = {cheville: X[PI], genou: X[JA], hanche: X[CU], pointe: add(X[PI], qV(W[PI], [0, -.05, .13])), plante: add(X[PI], qV(W[PI], [0, -.062, .05])), q: W[PI]}; }
      else if (!tp){ seg(CU, "bassin", [0, 0, 0, 1]); seg(JA, CU, [0, 0, 0, 1]); seg(PI, JA, [0, 0, 0, 1]); }
      else {
        H = add(X.bassin, qV(W.bassin, sub(P(CU), P("bassin"))));
        var M1 = len(sub(P(JA), P(CU))), M2 = len(sub(P(PI), P(JA))), dj = sub(tp, H), lj = clamp(len(dj), .12, (M1 + M2) * .9995), uj = nrm(dj), aj = (M1 * M1 - M2 * M2 + lj * lj) / (2 * lj), hj = Math.sqrt(Math.max(1e-6, M1 * M1 - aj * aj)), pj = nrm(sub(kp, [uj[0] * dot(kp, uj), uj[1] * dot(kp, uj), uj[2] * dot(kp, uj)]));
        var K = add(add(H, uj, aj), pj, hj), F = add(H, uj, lj), v1 = nrm(sub(K, H)), v2 = nrm(sub(F, K)), nj = cross(v1, v2); if (len(nj) < .02) nj = cross(v1, [-pj[0], -pj[1], -pj[2]]);
        segMonde(CU, "bassin", deCadre(sub(P(JA), P(CU)), [1, 0, 0], v1, nj)); segMonde(JA, CU, deCadre(sub(P(PI), P(JA)), [1, 0, 0], v2, nj));
        var ap = s["a" + c]; if (ap) segMonde(PI, JA, qM(qAx([0, 1, 0], ap[1] || 0), qAx([1, 0, 0], ap[0] || 0))); else seg(PI, JA, [0, 0, 0, 1]);
        main["p" + c] = {cheville: X[PI], genou: X[JA], hanche: X[CU], pointe: add(X[PI], qV(W[PI], [0, -.05, .13])), plante: add(X[PI], qV(W[PI], [0, -.062, .05])), q: W[PI]};
      }
    });
    main.X = X; main.W = W;
    return {q: q, t: sub(X.bassin, P("bassin")), pts: main};
  }
  return {resoudre: resoudre};
}
/* Position complète : ce qui manque d'un côté est obtenu par symétrie (sym), puis B reprend A. */
function etendre(g){
  var a = Object.assign({}, g.A), b = Object.assign({}, g.A, g.B);
  [a, b].forEach(function(p){
    if (g.sym === false) return;
    ["m", "c", "g", "p", "k", "e"].forEach(function(k){ if (p[k + "R"] && !(k + "L" in (p === a ? g.A : Object.assign({}, g.A, g.B)))) p[k + "L"] = [-p[k + "R"][0], p[k + "R"][1], p[k + "R"][2]]; });
    if (p.aR && !p.aL) p.aL = [p.aR[0], -(p.aR[1] || 0)]; if (p.sR && !p.sL) p.sL = p.sR.slice(); ["v", "o", "j", "n", "t"].forEach(function(k){ if (p[k + "R"] != null && p[k + "L"] == null) p[k + "L"] = p[k + "R"]; }); if (p.hR && !p.hL) p.hL = p.hR.slice(); if (p.wR != null && p.wL == null) p.wL = p.wR;
  });
  return {a: a, b: b, m: g.M ? Object.assign({}, g.A, g.B, g.M, etape(g)) : null};
}
/* Étape M, à mi-parcours : les pieds y sont déjà à leur place de A, seul le corps descend ensuite. */
function etape(g){ var o = {}; ["R", "L"].forEach(function(c){ ["p", "a", "k"].forEach(function(k){ if (g.A[k + c] && !g.M[k + c]) o[k + c] = g.A[k + c]; }); }); return o; }
function melanger(e, t, f){ var o = {}; Object.keys(e.b).forEach(function(k){ var x = e.a[k], y = e.b[k]; if (x == null) x = y; if (typeof x === "number" && typeof y !== "number") x = [x, 0, 0]; o[k] = lerp(x, y, f ? f(k) : t); }); return o; }
/* Interpolation d'une direction : l'angle avance régulièrement, la longueur aussi. */
function polaire(a, b, t){ var la = len(a), lb = len(b), u = nrm(a), w = nrm(b), an = Math.acos(clamp(dot(u, w), -1, 1)), l = la + (lb - la) * t, s = Math.sin(an); if (s < .01) return lerp(a, b, t); var k = Math.sin((1 - t) * an) / s, m = Math.sin(t * an) / s; return [(u[0] * k + w[0] * m) * l, (u[1] * k + w[1] * m) * l, (u[2] * k + w[2] * m) * l]; }

/* ---------- Tempo : une répétition, comme en salle ----------
   Effort franc, courte tenue muscle contracté, retour deux fois plus lent, courte pause à l'étirement. */
var TP = [1.2, .45, 2.45, .5], CYCLE = 4.6;
function mj(x){ x = clamp(x, 0, 1); return x * x * x * (10 - 15 * x + 6 * x * x); } /* départ et arrêt sans à-coup */
function rep(s){ var c = ((s % CYCLE) + CYCLE) % CYCLE; if (c < TP[0]) return mj(Math.pow(c / TP[0], .88)); c -= TP[0]; if (c < TP[1]) return 1; c -= TP[1]; if (c < TP[2]) return 1 - mj(Math.pow(c / TP[2], .94)); return 0; }
/* Tenue : garde {a: secondes} ou {b: secondes}, la position se garde au début ou à la fin du geste. */
var TG = [1.5, 1.8, .7];
function garde(G, s){ var g = G.garde, d = g.a || g.b, C = d + TG[0] + TG[1] + TG[2], c = ((s % C) + C) % C;
  if (g.a){ if (c < d) return [0, "Tenir"]; c -= d; if (c < TG[0]) return [mj(c / TG[0]), "Remonter"]; c -= TG[0]; return c < TG[2] ? [1, ""] : [1 - mj((c - TG[2]) / TG[1]), "Descendre"]; }
  if (c < TG[0]) return [mj(c / TG[0]), "Se placer"]; c -= TG[0]; if (c < d) return [1, "Tenir"]; c -= d; return c < TG[1] ? [1 - mj(c / TG[1]), "Revenir"] : [0, ""]; }
function pas(G){ return G.cycle === 1 ? 1.15 : G.cycle; }
function tempo(G, s){ if (G.garde) return garde(G, s)[0]; if (G.cycle) return .5 - .5 * Math.cos(s * 2 * Math.PI / pas(G)); if (G.tenue === 1) return .5 - .5 * Math.cos(s * 2 * Math.PI / 4); return rep(s); }
function phase(G, s){ if (G.garde) return garde(G, s)[1]; if (G.cycle || G.tenue === 1) return ""; var c = s % CYCLE; return c < TP[0] ? "Effort" : c < TP[0] + TP[1] ? "Tenir" : c < TP[0] + TP[1] + TP[2] ? "Freiner" : "Étirer"; }
/* Souffle : l'air sort pendant l'effort, rentre pendant le retour. 0 poumons vides, 1 pleins. */
function souffle(G, s){ if (G.cycle) return .5; if (G.tenue === 1 || G.garde) return .5 - .5 * Math.cos(s * 2 * Math.PI / 4); var c = s % CYCLE, f = TP[0] + TP[1]; return c < f ? 1 - mj(c / f) : mj((c - f) / (CYCLE - f)); }

/* ---------- Volumes ---------- */
function Atelier(){
  /* Dessin : chaque volume a son numéro (nv, dans la partie décimale du nœud) et chaque face le sien (fa, dans celle de
     la matière) ; le moteur trace un trait moyen entre deux volumes, un trait fin entre deux faces. */
  var V = [], noeuds = [null], maj = [], nv = 0, fa = 0, vols = [];
  function pt(p, n, k, m){ V.push(p[0], p[1], p[2], n[0], n[1], n[2], k + (nv % 31) / 64, m + fa / 16); }
  function tri(a, b, c, na, nb, nc, k, m){ pt(a, na, k, m); pt(b, nb, k, m); pt(c, nc, k, m); }
  function tf(o){ var q = o.q || [0, 0, 0, 1], p = o.p || [0, 0, 0]; return {p: function(v){ return add(qV(q, v), p); }, n: function(v){ return qV(q, v); }}; }
  /* Boîte arrondie : t [largeur, hauteur, profondeur], r rayon. La mousse (m = 1) reçoit une couture à mi-épaisseur et un passepoil autour du dessus. */
  function boite(t, r, m, o){
    o = o || {}; nv++; vols.push({t: t, m: m, q: o.q, p: o.p, n: o.n || 0}); var T = tf(o), h = [t[0] / 2, t[1] / 2, t[2] / 2], k = o.n || 0, cs = m === 1, ta = h[1] <= h[0] && h[1] <= h[2] ? 1 : h[0] <= h[2] ? 0 : 2; r = Math.min(r, h[0], h[1], h[2]);
    function sm(p){ var i = [clamp(p[0], -h[0] + r, h[0] - r), clamp(p[1], -h[1] + r, h[1] - r), clamp(p[2], -h[2] + r, h[2] - r)], d = nrm(sub(p, i)); return [T.p(add(i, d, r)), T.n(d)]; }
    function gr(c){ var g = [-h[c], -h[c] + r * .3, -h[c] + r, h[c] - r, h[c] - r * .3, h[c]]; if (cs) g.splice(3, 0, 0); return g; }
    for (var f = 0; f < 6; f++){
      var ax = f >> 1, s = f & 1 ? 1 : -1, u = (ax + 1) % 3, w = (ax + 2) % 3, gu = gr(u), gw = gr(w), L = gu.length - 1;
      for (var i = 0; i < L; i++) for (var j = 0; j < L; j++){
        var mu = (gu[i] + gu[i + 1]) / 2, mw = (gw[j] + gw[j + 1]) / 2;
        fa = !cs ? 1 + ax : ax === ta ? (Math.abs(mu) < h[u] - r && Math.abs(mw) < h[w] - r ? 6 : s > 0 ? 4 : 5) : (u === ta ? mu : mw) > 0 ? 4 : 5;
        var c = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]].map(function(x){ var p = [0, 0, 0]; p[ax] = s * h[ax]; p[u] = gu[x[0]]; p[w] = gw[x[1]]; return sm(p); });
        tri(c[0][0], c[1][0], c[2][0], c[0][1], c[1][1], c[2][1], k, m); tri(c[0][0], c[2][0], c[3][0], c[0][1], c[2][1], c[3][1], k, m);
      }
    }
    fa = 0;
  }
  /* Solide de révolution autour de x : pr = [[x, rayon, face]…], une face par tronçon ; à pans si seg = 6. */
  function rev(pr, m, o){
    o = o || {}; nv++; var T = tf(o), N = o.seg || 22, k = o.n || 0;
    for (var j = 0; j < pr.length - 1; j++){ var p = pr[j], q = pr[j + 1], dx = q[0] - p[0], dr = q[1] - p[1], l = Math.hypot(dx, dr); if (l < 1e-7) continue; var nx = -dr / l, nr = dx / l;
      for (var i = 0; i < N; i++){ var a = i / N * 2 * Math.PI, b = (i + 1) / N * 2 * Math.PI, mi = (a + b) / 2; fa = (p[2] || 0) + (N === 6 && !p[2] ? 2 + i % 2 : 0);
        var f = function(z, an){ var nn = N === 6 ? mi : an; return [T.p([z[0], z[1] * Math.cos(an), z[1] * Math.sin(an)]), T.n([nx, nr * Math.cos(nn), nr * Math.sin(nn)])]; };
        var A1 = f(p, a), A2 = f(p, b), B1 = f(q, a), B2 = f(q, b); tri(A1[0], B1[0], B2[0], A1[1], B1[1], B2[1], k, m); if (p[1] > 1e-6) tri(A1[0], B2[0], A2[0], A1[1], B2[1], A2[1], k, m); } }
    fa = 0;
  }
  /* Cylindre le long de x, centré, rayon r, longueur l ; chanfrein ch. */
  function cyl(r, l, m, o){
    o = o || {}; var ch = o.ch == null ? Math.min(r, l) * .12 : o.ch, h = l / 2;
    rev([[-h, 0, 1], [-h, r - ch, 1], [-h + ch, r, 0], [h - ch, r, 1], [h, r - ch, 1], [h, 0]], m, o);
  }
  /* Disque de fonte : jante en relief, voile en creux, moyeu. */
  function disque(d, e, o){
    var h = e / 2, c = h * .42; rev([[-h, .012, 1], [-h, d * .24, 1], [-c, d * .28, 5], [-c, d * .74, 4], [-h, d * .80, 1], [-h, d * .96, 1], [-h * .7, d, 0], [h * .7, d, 1], [h, d * .96, 1], [h, d * .80, 4], [c, d * .74, 5], [c, d * .28, 1], [h, d * .24, 1], [h, .012]], 4, Object.assign({seg: 44}, o));
    rev([[-h - .006, 0, 1], [-h - .006, d * .13, 0], [h + .006, d * .13, 1], [h + .006, 0]], 5, Object.assign({seg: 26}, o));
  }
  var X = [1, 0, 0];
  function versAxe(d){ return court(X, d, 180); }
  /* Tube d'un point à un autre. */
  function tube(a, b, r, m, o){ var d = sub(b, a), l = len(d); cyl(r, l, m, Object.assign({q: versAxe(d), p: lerp(a, b, .5), ch: r * .3, seg: 14}, o || {})); }
  /* Nœud mobile : f(pts, t) → {q, p, s} à chaque image. */
  function noeud(f){ noeuds.push(f); return noeuds.length - 1; }
  /* Câble (ou tube élastique) entre deux points mobiles. */
  function lien(fa, fb, r, m){
    var n = noeud(function(P){ var a = typeof fa === "function" ? fa(P) : fa, b = typeof fb === "function" ? fb(P) : fb, d = sub(b, a); return {q: versAxe(d), p: lerp(a, b, .5), s: [Math.max(.001, len(d)), 1, 1]}; });
    cyl(r || .004, 1, m == null ? 2 : m, {n: n, ch: 0, seg: 8}); vols.push({lien: 1, n: n, r: r || .004}); return n;
  }
  var b = {boite: boite, cyl: cyl, rev: rev, disque: disque, tube: tube, noeud: noeud, lien: lien, versAxe: versAxe, qAx: qAx, qM: qM, add: add, sub: sub, lerp: lerp, nrm: nrm, cross: cross, len: len, qV: qV};
  b.fin = function(){
    var P = new Float32Array(V), m = new Float32Array(32 * 16);
    function mat(o, i){ var q = (o && o.q) || [0, 0, 0, 1], p = (o && o.p) || [0, 0, 0], s = (o && o.s) || [1, 1, 1], x = qV(q, [s[0], 0, 0]), y = qV(q, [0, s[1], 0]), z = qV(q, [0, 0, s[2]]); m.set([x[0], x[1], x[2], 0, y[0], y[1], y[2], 0, z[0], z[1], z[2], 0, p[0], p[1], p[2], 1], i * 16); }
    for (var i = 0; i < 32; i++) mat(null, i);
    return {p: P, n: V.length / 8, m: m, vol: vols, maj: function(pts, t){ for (var i = 1; i < noeuds.length; i++) mat(noeuds[i](pts, t), i); }};
  };
  return b;
}
/* Le bâti courant : chaque fonction pose un appareil. Matières : 0 métal sombre, 1 mousse, 2 acier, 3 rouge, 4 fonte, 5 métal clair, 6 sol, 7 ivoire. */
function Materiel(b){
  var h = function(c){ return function(P){ return P[c].g; }; }, add = b.add, sub = b.sub, qAx = b.qAx, qM = b.qM, M = {};
  M.b = b;
  M.sol = function(r){ b.cyl(r || .95, .03, 6, {q: qAx([0, 0, 1], 90), p: [0, -.016, 0], seg: 72, ch: .006}); };
  M.haltere = function(c, o){
    o = o || {}; var n = b.noeud(function(P){ return {q: b.versAxe(P[c].axe), p: P[c].g}; }), r = o.r || .052, l = o.l || .062;
    b.cyl(.014, .15, 2, {n: n}); [-1, 1].forEach(function(s){ b.cyl(r, l, 4, {n: n, p: [s * (.075 + l / 2), 0, 0], seg: 6, ch: .009}); b.cyl(r * .58, .006, 5, {n: n, p: [s * (.077 + l), 0, 0]}); b.cyl(.020, .012, 5, {n: n, p: [s * .069, 0, 0]}); });
  };
  /* Barre tenue des deux mains : l longueur, d rayon des disques. */
  M.barre = function(o){
    o = o || {}; var l = o.l || 1.5, n = b.noeud(function(P){ var d = sub(P.L.g, P.R.g); return {q: b.versAxe(d), p: b.lerp(P.L.g, P.R.g, .5)}; });
    b.cyl(.013, l, 2, {n: n, ch: .002}); if (o.d !== 0) [-1, 1].forEach(function(s){ var x = s * (l / 2 - .13); b.disque(o.d || .17, .040, {n: n, p: [x, 0, 0]}); if ((o.d || .17) > .16) b.disque((o.d || .17) * .74, .030, {n: n, p: [x - s * .037, 0, 0]}); b.cyl(.024, .05, 5, {n: n, p: [x + s * .048, 0, 0]}); b.cyl(.020, .20, 2, {n: n, p: [x + s * .03, 0, 0], ch: .003}); });
    return n;
  };
  M.barreEZ = function(o){ o = o || {}; var n = b.noeud(function(P){ var d = sub(P.L.g, P.R.g); return {q: b.versAxe(d), p: b.lerp(P.L.g, P.R.g, .5)}; }), z = [-.42, -.2, -.1, 0, .1, .2, .42], y = [0, 0, -.03, .012, -.03, 0, 0]; for (var i = 0; i < 6; i++) b.tube([z[i], y[i], 0], [z[i + 1], y[i + 1], 0], .012, 2, {n: n}); [-1, 1].forEach(function(s){ b.disque(.115, .036, {n: n, p: [s * .36, 0, 0]}); b.cyl(.022, .04, 5, {n: n, p: [s * .325, 0, 0]}); b.cyl(.017, .15, 2, {n: n, p: [s * .38, 0, 0], ch: .003}); }); };
  /* Colonne de poulie : position au sol, hauteur du chariot, orientation (degrés). ch : point de sortie du câble. */
  M.colonne = function(p, y, cap, o){
    o = o || {}; var q = qAx([0, 1, 0], cap || 0), T = function(v){ return add(b.qV(q, v), [p[0], 0, p[1]]); }, H = o.h || 2.12;
    b.boite([.34, .05, .30], .02, 0, {q: q, p: T([0, .025, -.1])}); b.boite([.34, .07, .16], .02, 0, {q: q, p: T([0, H, -.1])});
    [-1, 1].forEach(function(s){ b.tube(T([s * .055, .05, 0]), T([s * .055, H - .03, 0]), .013, 2); b.boite([.028, H - .08, .1], .008, 0, {q: q, p: T([s * .15, H / 2, -.13])}); });
    for (var i = 0; i < 13; i++) b.boite([.21, .043, .085], .008, i > 7 ? 4 : 0, {q: q, p: T([0, .09 + i * .049, -.13])}); b.cyl(.009, .05, 7, {q: qM(q, qAx([0, 1, 0], 90)), p: T([0, .09 + 7 * .049, -.072])}); b.tube(T([0, .70, -.13]), T([0, H - .05, -.13]), .010, 2);
    b.rev([[-.014, 0, 1], [-.014, .050, 1], [-.005, .042, 0], [.005, .042, 1], [.014, .050, 1], [.014, 0]], 5, {q: q, p: T([0, H - .075, -.02])});
    b.boite([.17, .1, .05], .015, 5, {q: q, p: T([0, y, .01])}); b.cyl(.034, .02, 2, {q: qM(q, qAx([0, 0, 1], 0)), p: T([0, y, .055])});
    return T([0, y, .07]);
  };
  M.cable = function(p, c){ return b.lien(p, typeof c === "function" ? c : h(c)); };
  /* Poignée en D au bout du câble venu de p. */
  M.poigneeD = function(p, c, o){
    var n = b.noeud(function(P){ return {q: b.versAxe(P[c].axe), p: P[c].g}; }); b.cyl(.016, .125, 1, {n: n});
    var at = function(P){ var g = P[c].g, d = b.nrm(sub(p, g)); return add(g, d, .11); };
    [-1, 1].forEach(function(s){ b.lien(function(P){ return add(P[c].g, P[c].axe, s * .06); }, at, .005, 2); }); b.lien(p, at, .0045, 2);
  };
  M.boule = function(p, c){ b.lien(p, h(c), .0045, 2); };
  M.corde = function(p){ var at = function(P){ var g = b.lerp(P.L.g, P.R.g, .5); return add(g, b.nrm(sub(p, g)), Math.max(.06, .3 - b.len(sub(P.L.g, P.R.g)) * .5)); }; ["L", "R"].forEach(function(c){ b.lien(at, function(P){ return add(P[c].g, P[c].axe, -.05); }, .012, 1); var n = b.noeud(function(P){ return {q: [0, 0, 0, 1], p: add(P[c].g, P[c].axe, -.06)}; }); b.boite([.042, .042, .042], .02, 0, {n: n}); }); b.lien(p, at, .0045, 2); };
  /* Barre de tirage tenue des deux mains, câble au milieu. */
  M.barreTirage = function(p, l, o){ o = o || {}; var n = b.noeud(function(P){ var d = sub(P.L.g, P.R.g); return {q: b.versAxe(d), p: b.lerp(P.L.g, P.R.g, .5)}; }); b.cyl(.014, l, 2, {n: n}); [-1, 1].forEach(function(s){ b.cyl(.018, .13, 1, {n: n, p: [s * (l / 2 - .07), 0, 0]}); }); b.lien(p, function(P){ return b.lerp(P.L.g, P.R.g, .5); }, .0045, 2); };
  /* Poignée triangle (prises neutres rapprochées). */
  M.triangle = function(p){ ["L", "R"].forEach(function(c){ var n = b.noeud(function(P){ return {q: b.versAxe(P[c].axe), p: P[c].g}; }); b.cyl(.015, .13, 1, {n: n}); }); var at = function(P){ var g = b.lerp(P.L.g, P.R.g, .5); return add(g, b.nrm(sub(p, g)), .12); }; ["L", "R"].forEach(function(c){ [-1, 1].forEach(function(s){ b.lien(at, function(P){ return add(P[c].g, P[c].axe, s * .06); }, .007, 2); }); }); b.lien(p, at, .0045, 2); };
  /* Banc : assise en p (dessus), dossier incliné de inc degrés (0 : à plat), tourné de cap. */
  M.banc = function(p, inc, o){
    o = o || {}; var Q = qAx([0, 1, 0], o.cap || 0), T = function(v){ return add(b.qV(Q, v), p); }, ld = o.ld || .82, la = o.la == null ? .36 : o.la, e = .07, w = o.w || .28, i = inc * Math.PI / 180;
    if (la) b.boite([w, e, la], .028, 1, {q: Q, p: T([0, -e / 2, la / 2 + .01])});
    b.boite([w, e, ld], .028, 1, {q: qM(Q, qAx([1, 0, 0], inc)), p: T([0, Math.sin(i) * ld / 2 - e / 2 * Math.cos(i), -Math.cos(i) * ld / 2 - e / 2 * Math.sin(i)])});
    if (o.pieds !== 0){ var y = p[1]; var cc = Math.max(.35, Math.cos(i)); b.tube(T([0, -e - .045, la + .005]), T([0, -e - .045, -ld * cc]), .026, 0); [[la - .06], [-ld * Math.max(.35, Math.cos(i)) + .08]].forEach(function(z){ b.tube(T([0, -e - .04, z[0]]), T([0, .035 - y, z[0]]), .024, 0); b.tube(T([-.21, .025 - y, z[0]]), T([.21, .025 - y, z[0]]), .024, 0); [-1, 1].forEach(function(s){ b.cyl(.029, .04, 1, {q: Q, p: T([s * .205, .029 - y, z[0]])}); }); });
      if (inc > 8) b.tube(T([0, -e - .04, -.06]), T([0, Math.sin(i) * ld * .6 - .07, -Math.cos(i) * ld * .6]), .018, 5); }
  };
  M.siege = function(p, inc, o){ o = Object.assign({ld: .72, la: .4}, o || {}); M.banc(p, inc, o); };
  /* Bras de machine : tourne autour de l'axe ax passant par pv, suit la main c. deco(n) pose la géométrie au repos (t = 0). */
  M.levier = function(pv, ax, suit, deco){
    var v0 = null; ax = b.nrm(ax);
    var n = b.noeud(function(P){ var v = sub(suit(P), pv); v = sub(v, [ax[0] * dot(v, ax), ax[1] * dot(v, ax), ax[2] * dot(v, ax)]); if (!v0) v0 = v; var an = Math.atan2(dot(cross(v0, v), ax), dot(v0, v)) / D2R, q = qAx(ax, an); return {q: q, p: sub(pv, b.qV(q, pv))}; }); deco(n); return n;
  };
  M.poteau = function(p, h, o){ o = o || {}; b.boite([o.w || .07, h, o.w || .07], .015, o.m || 0, {p: [p[0], h / 2, p[1]]}); };
  M.elastique = function(p, c){ b.lien(p, h(c), .007, 3); };
  return M;
}
/* Prépare un geste : g(t) renvoie la pose et met à jour les accessoires. */
function preparer(G, meta){
  var rig = Rig(meta), e = etendre(G), at = Atelier(), M = Materiel(at);
  if (G.sol !== 0) M.sol(G.sol); if (G.acc) G.acc(M, at);
  /* Machine à levier : la main reste à distance constante du pivot, elle décrit un arc. */
  function arcs(s){
    if (!G.arc) return s;
    ["R", "L"].forEach(function(c){ var sg = c === "R" ? -1 : 1, pv = [sg * G.arc.p[0], G.arc.p[1], G.arc.p[2]], k = G.arc.x ? 0 : 1, a0 = sub(e.a["m" + c], pv), v = sub(s["m" + c], pv); a0[k] = 0; v[k] = 0; v = nrm(v); var r = len(a0), h = [pv[0] + v[0] * r, pv[1] + v[1] * r, pv[2] + v[2] * r]; h[k] = e.a["m" + c][k]; s["m" + c] = h; });
    return s;
  }
  /* Bras qui tourne autour de l'épaule (polaire) : les deux positions de main sont relues depuis l'épaule. */
  var Y = null; if (G.polaire){ var ya = rig.resoudre(e.a).pts, yb = rig.resoudre(e.b).pts; Y = {}; ["R", "L"].forEach(function(c){ if (e.a["m" + c] && !(c === "L" && G.uni)) Y[c] = [sub(ya[c].g, ya[c].epaule), sub(yb[c].g, yb[c].epaule)]; }); }
  function posture(t, f){
    var s, tm = f ? f("m") : t;
    if (e.m && !G.foulee){ var x = 2 * t, h2 = t > .5; if (h2) x -= 1; x = x * x * (3 - 2 * x); s = melanger(h2 ? {a: e.m, b: e.b} : {a: e.a, b: e.m}, x); if (h2 && G.leve) Object.keys(G.leve).forEach(function(k){ s[k] = add(s[k], G.leve[k], 4 * x * (1 - x)); }); }
    else s = G.foulee ? G.foulee(t, B) : melanger(e, t, f);
    if (Y) Object.keys(Y).forEach(function(c){ s["y" + c] = polaire(Y[c][0], Y[c][1], tm); });
    if (G.courbe) Object.keys(G.courbe).forEach(function(k){ s[k] = add(s[k], G.courbe[k], 4 * tm * (1 - tm)); });
    return arcs(s);
  }
  /* Vivant : quand le lecteur donne l'heure (en secondes), le buste et l'omoplate partent un peu avant la main, le poignet et la tête un peu après ;
     la cage thoracique respire et le poids du corps passe doucement d'un pied à l'autre. Sans l'heure (curseur, image), la position est exacte. */
  var AV = {rr: .05, lo: .05, th: .05, sR: .07, sL: .07, wR: -.05, wL: -.05, te: -.06, co: -.03, oR: -.03, oL: -.03}, debout = !!(e.a.pR && e.a.p && e.a.p[1] > .8 && !e.a.hR && G.cam && !G.fixe);
  function vivant(t, h){
    var s = posture(t, G.dec === 0 || G.tenue ? null : function(k){ var d = AV[k]; return d ? tempo(G, h + d) : t; });
    if (G.cycle) return s;
    var a = souffle(G, h) - .5, v = function(x){ return x == null ? [0, 0, 0] : typeof x === "number" ? [x, 0, 0] : x; }, m = function(k, w){ w[1] = w[1] || 0; w[2] = w[2] || 0; s[k] = [0, 1, 2].map(function(i){ return (v(s[k])[i] || 0) + w[i]; }); };
    m("th", [-2.2 * a, 0, 0]); m("lo", [.7 * a, 0, 0]); m("co", [1.3 * a, .5 * Math.sin(h * 1.07), .7 * Math.sin(h * .83 + 1)]);
    ["R", "L"].forEach(function(c){ var z = s["s" + c] || [0, 0]; s["s" + c] = [z[0] + 1.8 * a, z[1] || 0]; });
    if (debout && s.p) s.p = add(s.p, [.0032 * Math.sin(h * 1.31), .0012 * Math.sin(h * 2.1), .0026 * Math.sin(h * .97 + .6)]);
    return s;
  }
  var B = {rig: rig, mj: mj, polaire: polaire, lerp: lerp};
  var acc = at.fin(); var z0 = rig.resoudre(posture(0)); z0.pts.phi = 0; acc.maj(z0.pts, 0);
  /* Les pièces fixes sont remises en place à chaque pose : une transition peut donc déplacer toute la machine sans l'user. */
  var fixe = acc.m.slice();
  /* a(t) : position exacte, t de 0 (étiré) à 1 (contracté). a(t, h) : la même, vivante, à l'heure h (secondes). */
  return {acc: acc, mg: G.mg, a: function(t, h){ var u = h == null, k = t; if (G.foulee) k = u ? t / 2 : (h / pas(G)) % 1; var r = rig.resoudre(u || G.foulee ? posture(k) : vivant(t, h)); r.pts.phi = k; acc.m.set(fixe); acc.maj(r.pts, k); return r; }};
}
/* Boîte qui contient tout le geste : sert au cadrage. */
function boite(g){
  var a = [1e9, 1e9, 1e9], b = [-1e9, -1e9, -1e9];
  function p(v, m){ for (var i = 0; i < 3; i++){ a[i] = Math.min(a[i], v[i] - m); b[i] = Math.max(b[i], v[i] + m); } }
  [0, .5, 1].forEach(function(t){ var r = g.a(t).pts; ["R", "L"].forEach(function(c){ p(r[c].g, g.mg || .09); p(r[c].coude, .06); p(r[c].epaule, .08); var j = r["p" + c]; if (j){ p(j.genou, .06); p(j.pointe, .03); p(j.cheville, .05); } }); p([r.X.tete[0], r.X.tete[1] + .1, r.X.tete[2]], .13); p(r.X.bassin, .14); });
  g.a(0); return [a, b];
}
A.Rig = {tempo: tempo, phase: phase, souffle: souffle, CYCLE: CYCLE, boite: boite, preparer: preparer, Rig: Rig, melanger: melanger, etendre: etendre};
})();
