/* Corps 3D : la surface est le corps dessiné, les couches du dessous sont l'anatomie complète. Les deux modèles sont réunis dans un seul tampon. */
(function(){
"use strict";
var A = window.ATLAS = window.ATLAS || {};
A.fusion = function(D, B){
  if (D._fus) return D._fus; var M = D.meta, N = B.meta, lo = [0, 1, 2].map(function(k){ return Math.min(M.min[k], N.min[k]); }), ex = Math.max.apply(null, [0, 1, 2].map(function(k){ return Math.max(M.min[k] + M.ext, N.min[k] + N.ext) - lo[k]; }));
  var nv = M.nv + N.nv, vb = new Uint8Array(nv * 16), dv = new DataView(vb.buffer), ne = M.els.length;
  vb.set(new Uint8Array(D.vb.buffer, D.vb.byteOffset, M.nv * 16)); vb.set(new Uint8Array(B.vb.buffer, B.vb.byteOffset, N.nv * 16), M.nv * 16);
  function remise(a, b, m, e){ for (var v = a; v < b; v++) for (var k = 0; k < 3; k++){ var o = v * 16 + k * 2; dv.setUint16(o, Math.round((dv.getUint16(o, true) / 65535 * e + m[k] - lo[k]) / ex * 65535), true); } }
  remise(0, M.nv, M.min, M.ext); remise(M.nv, nv, N.min, N.ext);
  for (var v = M.nv; v < nv; v++) dv.setUint16(v * 16 + 6, dv.getUint16(v * 16 + 6, true) + ne, true);
  var ib = new Uint32Array(D.ib.length + B.ib.length); ib.set(D.ib); for (var i = 0; i < B.ib.length; i++) ib[D.ib.length + i] = B.ib[i] + M.nv;
  var par = {}; M.els.forEach(function(e){ if (e.a && e.c === 1 && !par[e.a]) par[e.a] = e; });
  var noms = {tete: "Tête", main: "Main", pied: "Pied", os: "Os et tendons", cou: "Cou"};
  var els = M.els.concat(N.els.map(function(e){
    var p = e.a && par[e.a], r = Object.assign({}, e, {v: [e.v[0] + M.nv, e.v[1]], i: [e.i[0] + D.ib.length, e.i[1]], bl: 1, l: 1});
    if (p){ r.r0 = p.r0; r.r = p.r; r.fr = p.fr; r.n = p.n; } else { var best = null, bd = 1e9; M.els.forEach(function(q){ if (!q.o) return; var d = Math.hypot(q.o[0] - e.o[0], q.o[1] - e.o[1], q.o[2] - e.o[2]); if (d < bd){ bd = d; best = q; } }); if (best){ r.r0 = best.r0; r.r = best.r; } r.fr = r.n = noms[e.g] || e.fr; }
    return r;
  }));
  D._fus = {meta: Object.assign({}, M, {els: els, nv: nv, ni: ib.length, min: lo, ext: ex, fus: 1}), vb: vb, ib: ib, _sch: 1}; return D._fus;
};
})();
