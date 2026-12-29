/* Morphologie féminine : le même écorché aux proportions féminines moyennes (épaules plus étroites, taille plus fine, bassin plus large). */
(function(){
"use strict";
var A = window.ATLAS = window.ATLAS || {};
function lisse(a, b, va, vb, x){ if (x <= a) return va; if (x >= b) return vb; var u = (x - a) / (b - a); u = u * u * (3 - 2 * u); return va + (vb - va) * u; }
function largeurF(y){
  if (y > 1.30) return lisse(1.30, 1.42, .9, .88, y);
  if (y > 1.10) return lisse(1.10, 1.30, .86, .9, y);
  if (y > .97) return lisse(.97, 1.10, 1.06, .86, y);
  return lisse(.80, .97, 1.04, 1.06, y);
}
function jambeF(y){ if (y > .88) return .006; if (y > .5) return lisse(.5, .88, -.008, .006, y); return lisse(.08, .5, -.004, -.008, y); }
var MINCE = {bras: [.84, .02], avantbras: [.86, .016], cuisse: [.96, .035], jambe: [.93, .022]};
function feminiser(D){
  if (D._fem) return D._fem;
  var M = D.meta, vb = new Uint8Array(D.vb), dv = new DataView(vb.buffer), mn = M.min, ex = M.ext, SG = {};
  if (D.vb._fix) vb._fix = 1;
  M.seg.forEach(function(n, i){ SG[n] = i; });
  var P = M.pivot, cat = new Uint8Array(M.nv);
  M.els.forEach(function(e){ for (var v = e.v[0]; v < e.v[0] + e.v[1]; v++) cat[v] = e.c; });
  var AX = {}; ["L", "R"].forEach(function(c){ AX["bras" + c] = [P[SG["bras" + c]], P[SG["avantbras" + c]]]; AX["avantbras" + c] = [P[SG["avantbras" + c]], P[SG["main" + c]]]; AX["cuisse" + c] = [P[SG["cuisse" + c]], P[SG["jambe" + c]]]; AX["jambe" + c] = [P[SG["jambe" + c]], P[SG["pied" + c]]]; });
  var DSH = {L: P[SG.brasL][0] * (largeurF(P[SG.brasL][1]) - 1), R: P[SG.brasR][0] * (largeurF(P[SG.brasR][1]) - 1)};
  function mince(p, sg){
    var ax = AX[sg], k = MINCE[sg.replace(/[LR]$/, "")]; if (!ax || !k) return p;
    var a = ax[0], d = [ax[1][0] - a[0], ax[1][1] - a[1], ax[1][2] - a[2]], l2 = d[0] * d[0] + d[1] * d[1] + d[2] * d[2] || 1;
    var t = Math.max(0, Math.min(1, ((p[0] - a[0]) * d[0] + (p[1] - a[1]) * d[1] + (p[2] - a[2]) * d[2]) / l2)), c = [a[0] + d[0] * t, a[1] + d[1] * t, a[2] + d[2] * t];
    var r = [p[0] - c[0], p[1] - c[1], p[2] - c[2]], rl = Math.hypot(r[0], r[1], r[2]); if (rl <= k[1]) return p;
    var f = (k[1] + (rl - k[1]) * k[0]) / rl; return [c[0] + r[0] * f, c[1] + r[1] * f, c[2] + r[2] * f];
  }
  /* Déplacement d'un point selon le segment qui le porte (mus : la pièce est un muscle). */
  function dep(p, sg, mus){
    var b = sg.replace(/[LR]$/, ""), cs = sg.slice(-1), q = p;
    if (b === "bras" || b === "avantbras" || b === "main"){ if (mus) q = mince(q, sg); return [q[0] + DSH[cs], q[1], q[2]]; }
    if (b === "cuisse" || b === "jambe" || b === "pied"){ if (mus) q = mince(q, sg); var sx = q[0] < 0 ? -1 : 1; return [q[0] + sx * jambeF(q[1]), q[1], q[2]]; }
    if (b === "cou") return [q[0] * .9, q[1], -.01 + (q[2] + .01) * .9];
    if (b === "tete") return [q[0] * .97, 1.6 + (q[1] - 1.6) * .97, .01 + (q[2] - .01) * .97];
    return [q[0] * largeurF(q[1]), q[1], q[2]];
  }
  for (var v = 0; v < M.nv; v++){
    var o = v * 16, p = [0, 1, 2].map(function(k){ return dv.getUint16(o + k * 2, true) / 65535 * ex + mn[k]; });
    var w = vb[o + 14] / 255, mus = cat[v] === 1, a = dep(p, M.seg[vb[o + 12]], mus), bq = w < .999 ? dep(p, M.seg[vb[o + 13]], mus) : a;
    for (var k = 0; k < 3; k++) dv.setUint16(o + k * 2, Math.max(0, Math.min(65535, Math.round((a[k] * w + bq[k] * (1 - w) - mn[k]) / ex * 65535))), true);
  }
  var M2 = Object.assign({}, M, {pivot: P.map(function(pv, i){ return dep(pv, M.seg[i], false); }), feminin: true});
  M2.els = M.els.map(function(e){
    var lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9], sm = [0, 0, 0], n = 0;
    for (var v = e.v[0]; v < e.v[0] + e.v[1]; v++){ for (var k = 0; k < 3; k++){ var x = dv.getUint16(v * 16 + k * 2, true) / 65535 * ex + mn[k]; if (x < lo[k]) lo[k] = x; if (x > hi[k]) hi[k] = x; sm[k] += x; } n++; }
    var r = Object.assign({}, e); if (n){ r.b = lo.concat(hi); r.o = sm.map(function(x){ return x / n; }); } return r;
  });
  D._fem = {meta: M2, vb: vb, ib: D.ib};
  return D._fem;
}
/* ---------- Le corps dessiné, version femme ----------
   Calculée depuis js/blocs.js (mêmes pièces, mêmes numéros), sans fichier de plus : épaules et bras plus fins, taille, bassin
   plus large, poitrine en deux volumes simples, cou et visage plus doux, cheveux attachés. A.blocsF() s'emploie comme A.blocs(). */
function table(T, y){ var i; if (y <= T[0][0]) return T[0][1]; for (i = 1; i < T.length; i++) if (y <= T[i][0]) return lisse(T[i - 1][0], T[i][0], T[i - 1][1], T[i][1], y); return T[T.length - 1][1]; }
var FB = {
  large: [[.80, 1.03], [.90, 1.07], [.98, 1.01], [1.07, .885], [1.18, .85], [1.30, .85], [1.44, .83]],
  profond: [[.80, 1], [.98, .96], [1.10, .90], [1.30, .88], [1.44, .86]],
  bras: [[1.05, .88], [1.14, .86], [1.22, .80], [1.36, .80]], avantbras: [[.90, .92], [1.0, .86], [1.12, .86]], cuisse: [[.45, .95], [.62, .96], [.85, 1.02]], jambe: [[.08, .92], [.33, .93], [.46, .95]],
  sein: {c: [.064, 1.292], r: [.066, .068], h: .030}
};
function feminiserBlocs(D){
  if (D._femB) return D._femB;
  var M = D.meta, P = M.pivot, SG = {}, src = D.vb, fix = !!src._fix, nv = M.nv, sd = new DataView(src.buffer, src.byteOffset, src.byteLength), k, v;
  M.seg.forEach(function(n, i){ SG[n] = i; });
  function axe(a, b){ return [P[SG[a]], P[SG[b]]]; }
  var AX = {}; ["L", "R"].forEach(function(c){ AX["bras" + c] = axe("bras" + c, "avantbras" + c); AX["avantbras" + c] = axe("avantbras" + c, "main" + c); AX["cuisse" + c] = axe("cuisse" + c, "jambe" + c); AX["jambe" + c] = axe("jambe" + c, "pied" + c); });
  var DS = {L: P[SG.brasL][0] * (table(FB.large, 1.40) - 1), R: P[SG.brasR][0] * (table(FB.large, 1.40) - 1)};
  function mince(p, sg, b){ var ax = AX[sg], a = ax[0], t = (p[1] - a[1]) / (ax[1][1] - a[1]), f = table(FB[b], p[1]), cx = a[0] + (ax[1][0] - a[0]) * t, cz = a[2] + (ax[1][2] - a[2]) * t; return [cx + (p[0] - cx) * f, p[1], cz + (p[2] - cz) * f]; }
  function dep(p, sg){
    var c = sg.slice(-1), b = /[LR]$/.test(sg) ? sg.slice(0, -1) : sg, q = p, s = p[0] < 0 ? -1 : 1, h;
    if (b === "bras" || b === "avantbras"){ q = mince(p, sg, b); return [q[0] + DS[c], q[1], q[2]]; }
    if (/^(main|doigts|phal|pouce)$/.test(b)){ h = P[SG["main" + c]]; return [h[0] + (p[0] - h[0]) * .92 + DS[c], h[1] + (p[1] - h[1]) * .95, h[2] + (p[2] - h[2]) * .92]; }
    if (b === "cuisse" || b === "jambe"){ q = mince(p, sg, b); return [q[0] + s * table([[.10, -.002], [.46, -.004], [.86, .005]], p[1]), q[1], q[2]]; }
    if (b === "pied"){ h = P[SG["pied" + c]]; return [h[0] + (p[0] - h[0]) * .90 - s * .002, p[1], h[2] + (p[2] - h[2]) * .93]; }
    if (b === "tete"){ var m = lisse(1.50, 1.60, .84, .95, p[1]); return [p[0] * m, p[1], (p[2] + .02) * lisse(1.50, 1.60, .93, .965, p[1]) - .02]; }
    if (b === "cou") return [p[0] * .82, p[1], -.030 + (p[2] + .030) * .84];
    var z = p[2] * table(FB.profond, p[1]); if (p[1] < .98 && p[2] < 0) z -= .007 * Math.exp(-Math.pow((p[1] - .885) / .055, 2)) * lisse(.02, .06, 0, 1, -p[2]);
    return [p[0] * table(FB.large, p[1]), p[1], z];
  }
  function sein(p){ if (p[2] < .02) return p; var S = FB.sein, u = (Math.abs(p[0]) - S.c[0]) / S.r[0], w = (p[1] - S.c[1]) / S.r[1] * (p[1] > S.c[1] ? .80 : 1.12), d = 1 - u * u - w * w; if (d <= 0) return p; var h = S.h * Math.pow(d, .72); return [p[0], p[1] - h * .16, p[2] + h]; }
  var A0 = new Float32Array(nv * 3), A1 = new Float32Array(nv * 3), lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
  for (v = 0; v < nv; v++){
    var o = v * 16, p = [0, 1, 2].map(function(k){ return sd.getUint16(o + k * 2, true) / 65535 * M.ext + M.min[k]; }), w = src[o + 14] / 255, a = dep(p, M.seg[src[o + 12]]), b = w < .999 ? dep(p, M.seg[src[o + 13]]) : a, q = sein([0, 1, 2].map(function(k){ return a[k] * w + b[k] * (1 - w); }));
    for (k = 0; k < 3; k++){ A0[v * 3 + k] = p[k]; A1[v * 3 + k] = q[k]; if (q[k] < lo[k]) lo[k] = q[k]; if (q[k] > hi[k]) hi[k] = q[k]; }
  }
  /* Normales : celles du dessin, tournées comme la peau. Les sommets confondus sont soudés. */
  var id = new Uint32Array(nv), nu = 0, cle = new Map(); for (v = 0; v < nv; v++){ o = v * 16; var c0 = sd.getUint16(o, true) * 4294967296 + sd.getUint16(o + 2, true) * 65536 + sd.getUint16(o + 4, true), g = cle.get(c0); if (g == null){ g = nu++; cle.set(c0, g); } id[v] = g; }
  function normales(X){ var N = new Float32Array(nu * 3), ib = D.ib; for (var t = 0; t < ib.length; t += 3){ var i = ib[t] * 3, j = ib[t + 1] * 3, l = ib[t + 2] * 3, ax = X[j] - X[i], ay = X[j + 1] - X[i + 1], az = X[j + 2] - X[i + 2], bx = X[l] - X[i], by = X[l + 1] - X[i + 1], bz = X[l + 2] - X[i + 2], n = [ay * bz - az * by, az * bx - ax * bz, ax * by - ay * bx]; [ib[t], ib[t + 1], ib[t + 2]].forEach(function(s){ var u = id[s] * 3; N[u] += n[0]; N[u + 1] += n[1]; N[u + 2] += n[2]; }); } for (var u = 0; u < N.length; u += 3){ var L = Math.hypot(N[u], N[u + 1], N[u + 2]) || 1; N[u] /= L; N[u + 1] /= L; N[u + 2] /= L; } return N; }
  var N0 = normales(A0), N1 = normales(A1);
  /* Chignon : une boule simple, nouée haut sur la nuque. */
  var C = [], T = [], nu_ = 22, nw = 14, B = {c: [0, 1.672, -.121], r: [.031, .029, .027]};
  function boule(B, face){ var b0 = C.length; for (var j = 0; j <= nw; j++) for (var i = 0; i <= nu_; i++){ var ph = j / nw * Math.PI, th = i / nu_ * 2 * Math.PI, n = [Math.sin(ph) * Math.cos(th), Math.cos(ph), Math.sin(ph) * Math.sin(th)], q = [n[0] * B.r[0], n[1] * B.r[1], n[2] * B.r[2]]; C.push([[B.c[0] + q[0], B.c[1] + q[1] * .86 - q[2] * .5, B.c[2] + q[2] * .86 + q[1] * .5], n, face]); } for (j = 0; j < nw; j++) for (i = 0; i < nu_; i++){ var a = b0 + j * (nu_ + 1) + i, d = a + nu_ + 1; T.push(a, a + 1, d, a + 1, d + 1, d); } }
  boule(B, 4); boule({c: [0, 1.662, -.102], r: [.019, .019, .016]}, 8);
  var mn = [lo[0] - .002, Math.min(0, lo[1]), Math.min(lo[2], -.165) - .002], ext = Math.max(hi[0] - mn[0], hi[1] - mn[1], hi[2] - mn[2]) + .002, n2 = nv + C.length, vb = new Uint8Array(n2 * 16), dv = new DataView(vb.buffer); vb.set(src.subarray ? src.subarray(0, nv * 16) : src);
  function pos(o, q){ for (var k = 0; k < 3; k++) dv.setUint16(o + k * 2, Math.max(0, Math.min(65535, Math.round((q[k] - mn[k]) / ext * 65535))), true); }
  for (v = 0; v < nv; v++){ o = v * 16; pos(o, [A1[v * 3], A1[v * 3 + 1], A1[v * 3 + 2]]); var u = id[v] * 3, n = [0, 1, 2].map(function(k){ return sd.getInt8(o + 8 + k) / 127 + N1[u + k] - N0[u + k]; }), L = Math.hypot(n[0], n[1], n[2]) || 1; for (k = 0; k < 3; k++) dv.setInt8(o + 8 + k, Math.round(n[k] / L * 127)); }
  var ne = M.els.length, ch = M.els.filter(function(e){ return e.g === "cheveux"; })[0] || M.els.filter(function(e){ return e.g === "tete"; })[0];
  C.forEach(function(q, i){ o = (nv + i) * 16; pos(o, q[0]); dv.setUint16(o + 6, ne, true); for (k = 0; k < 3; k++) dv.setInt8(o + 8 + k, Math.round(q[1][k] * 127)); vb[o + 11] = fix ? q[2] >> 1 : q[2]; vb[o + 12] = vb[o + 13] = SG.tete; vb[o + 14] = 255; vb[o + 15] = 0; });
  if (fix) vb._fix = 1;
  var ib = new Uint32Array(D.ib.length + T.length); ib.set(D.ib); T.forEach(function(x, i){ ib[D.ib.length + i] = x + nv; });
  var els = M.els.map(function(e){ var l = [1e9, 1e9, 1e9], h = [-1e9, -1e9, -1e9], s = [0, 0, 0], r = Object.assign({}, e); for (var v = e.v[0]; v < e.v[0] + e.v[1]; v++) for (var k = 0; k < 3; k++){ var x = A1[v * 3 + k]; if (x < l[k]) l[k] = x; if (x > h[k]) h[k] = x; s[k] += x / e.v[1]; } r.b = l.concat(h); r.o = s; return r; });
  els.push(Object.assign({}, ch, {n: "chignon", fr: "Cheveux", v: [nv, C.length], i: [D.ib.length, T.length], o: B.c, b: [-.032, 1.63, -.16, .032, 1.71, -.09]}));
  D._femB = {meta: Object.assign({}, M, {els: els, nv: n2, ni: ib.length, min: mn, ext: ext, feminin: true, pivot: P.map(function(pv, i){ return dep(pv, M.seg[i]); })}), vb: vb, ib: ib};
  return D._femB;
}
A.blocsF = function(){ return feminiserBlocs(A.blocs()); };
A.feminiser = feminiser;
})();
