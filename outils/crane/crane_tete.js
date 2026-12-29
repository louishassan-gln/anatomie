/* La tête du corps dessiné : un crâne (réglage tete = "crane", par défaut) ou le visage d'origine (tete = "visage").
   Enveloppe pleine du crâne de BodyParts3D (© The Database Center for Life Science, CC BY 4.0), lissée ; orbites et nez portent la teinte noire du dessin.
   A.blocs() et A.blocsF() rendent toujours le corps avec la bonne tête : rien à changer ailleurs. Changer de réglage : U.garder("tete", …) puis A.Scene.reinit(). */
(function(){
"use strict";
var A = window.ATLAS = window.ATLAS || {}, DB = A.blocs, DF = A.blocsF, K = null;
A.tete = function(){ if (A.U && A.U.P) return A.U.P.tete || "crane"; try { return JSON.parse(localStorage.getItem("atlas.reglages") || "{}").tete || "crane"; } catch (e){ return "crane"; } };
function lire(b){
  var t = atob(b), u = new Uint8Array(t.length), i; for (i = 0; i < t.length; i++) u[i] = t.charCodeAt(i); var d = new DataView(u.buffer), nv = d.getUint32(0, true), nt = d.getUint32(4, true), o = 8 + nv * 11; o += o % 2;
  return {nv: nv, nt: nt, p: function(v, k){ return d.getUint16(8 + v * 6 + k * 2, true) / 65535 * .3 + [-.1, 1.45, -.14][k]; }, n: function(v, k){ return d.getInt8(8 + nv * 6 + v * 3 + k); }, c: function(v){ return u[8 + nv * 9 + v]; }, s: function(v){ return u[8 + nv * 10 + v]; }, t: new Uint16Array(u.buffer.slice(o, o + nt * 6))};
}
/* Remplace la tête (et les cheveux) d'un modèle ; ech : échelle autour de la base du crâne. */
function poser(D, ech){
  var M = D.meta, ote = function(e){ return e.g === "tete" || e.g === "cheveux"; }, C = K || (K = lire(window.__CRANE)), t = M.seg.indexOf("tete"), co = M.seg.indexOf("cou"), src = new Uint8Array(D.vb.buffer, D.vb.byteOffset, M.nv * 16), i, k, v;
  /* Le cou monte jusque sous le crâne : un cylindre plein, invisible de face. */
  var CO = [], CT = [], N = 28, R = 6, j; for (j = 0; j <= R; j++) for (i = 0; i <= N; i++){ var a = i / N * 2 * Math.PI, y = 1.49 + j / R * .085; CO.push([Math.sin(a) * .036 * ech, y, -.026 + Math.cos(a) * .034 * ech + j / R * .004, Math.sin(a), 0, Math.cos(a)]); }
  for (j = 0; j < R; j++) for (i = 0; i < N; i++){ var q = j * (N + 1) + i; CT.push(q, q + 1, q + N + 1, q + 1, q + N + 2, q + N + 1); }
  var nv = M.nv + C.nv + CO.length, vb = new Uint8Array(nv * 16), dv = new DataView(vb.buffer), ib = [], els = [], mx = 0;
  vb.set(src); var fix = !!D.vb._fix; if (fix) vb._fix = 1;
  M.els.forEach(function(e){ if (ote(e)) return; var r = Object.assign({}, e, {i: [ib.length, e.i[1]]}), n = els.length; for (var z = e.i[0]; z < e.i[0] + e.i[1]; z++) ib.push(D.ib[z]); for (var w = e.v[0]; w < e.v[0] + e.v[1]; w++) dv.setUint16(w * 16 + 6, n, true); els.push(r); });
  function som(v, p, n, id, code, os, su){ var o = v * 16; for (var k = 0; k < 3; k++){ dv.setUint16(o + k * 2, Math.max(0, Math.min(65535, Math.round((p[k] - M.min[k]) / M.ext * 65535))), true); dv.setInt8(o + 8 + k, n[k]); } dv.setUint16(o + 6, id, true); vb[o + 11] = fix ? code : code * 2; vb[o + 12] = vb[o + 13] = os; vb[o + 14] = 255; vb[o + 15] = su || 0; }
  var tr = M.els.filter(ote)[0] || M.els[0], id = els.length, lo = [9, 9, 9], hi = [-9, -9, -9];
  for (v = 0; v < C.nv; v++){ var p = [C.p(v, 0) * ech, 1.56 + (C.p(v, 1) - 1.56) * ech, -.02 + (C.p(v, 2) + .02) * ech]; for (k = 0; k < 3; k++){ lo[k] = Math.min(lo[k], p[k]); hi[k] = Math.max(hi[k], p[k]); } som(M.nv + v, p, [C.n(v, 0), C.n(v, 1), C.n(v, 2)], id, C.c(v) > 9 ? 14 : 1, t, C.s(v)); }
  els.push(Object.assign({}, tr, {g: "tete", n: "crane", fr: "Crâne", a: null, s: "", v: [M.nv, C.nv], i: [ib.length, C.nt * 3], b: lo.concat(hi), o: [0, 1.61, -.015]})); for (i = 0; i < C.nt * 3; i++) ib.push(C.t[i] + M.nv);
  CO.forEach(function(c, i){ som(M.nv + C.nv + i, c, [c[3] * 127, 0, c[5] * 127], id + 1, 1, i < (N + 1) * 3 ? co : t); });
  var cou = M.els.filter(function(e){ return e.g === "cou"; })[0] || tr; els.push(Object.assign({}, cou, {g: "cou", v: [M.nv + C.nv, CO.length], i: [ib.length, CT.length], b: [-.04, 1.49, -.07, .04, 1.58, .02], o: [0, 1.53, -.026]})); CT.forEach(function(x){ ib.push(x + M.nv + C.nv); });
  return {meta: Object.assign({}, M, {els: els, nv: nv, ni: ib.length}), vb: vb, ib: new Uint32Array(ib)};
}
function avec(f, ech){ return function(){ var D = f(); if (A.tete() === "visage" || !window.__CRANE) return D; return D._cr || (D._cr = poser(D, ech)); }; }
A.blocs = avec(DB, 1); if (DF) A.blocsF = avec(function(){ var c = A.blocs, D; A.blocs = DB; try { D = DF(); } finally { A.blocs = c; } return D; }, .95);
})();
