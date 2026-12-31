/* Le corps en schéma : une quarantaine de grandes formes pleines, un trait épais et régulier, aucune fibre.
   Les pièces du modèle sont regroupées en cellules ; la tête est une forme simple ajoutée au modèle. */
(function(){
"use strict";
var A = window.ATLAS = window.ATLAS || {};
/* nom : [muscles], libellé de région */
var G = [
  ["tete", [], "Tête"], ["cou", ["splenius", "elevateur_scapula"], "Cou"], ["scm", ["scm"], "Sterno-cléido-mastoïdien"], ["os", [], ""], ["trap_h", ["trap_sup"], "Haut du trapèze"], ["trap_m", ["trap_moyen", "rhomboides"], "Milieu du dos"], ["trap_b", ["trap_inf"], "Bas du trapèze"],
  ["pec_h", ["pec_clav"], "Haut du pectoral"], ["pec", ["pec_stern", "petit_pectoral"], "Milieu du pectoral"], ["abdos", ["droit_abdomen"], "Abdos"], ["oblique", ["oblique_externe", "oblique_interne", "transverse"], "Obliques"],
  ["dorsal", ["grand_dorsal"], "Grand dorsal"], ["coiffe", ["sous_epineux", "petit_rond", "sus_epineux", "sous_scapulaire"], "Coiffe"], ["dentele", ["dentele_anterieur"], "Dentelé"], ["grand_rond", ["grand_rond"], "Grand rond"], ["lomb", ["erecteurs", "multifides", "carre_lombes"], "Lombaires"],
  ["ep_av", ["delt_ant"], "Deltoïde antérieur (Épaules)"], ["ep_co", ["delt_moy"], "Deltoïde moyen (Épaules)"], ["ep_ar", ["delt_post"], "Deltoïde postérieur (Épaules)"], ["biceps", ["biceps_long", "biceps_court", "coracobrachial"], "Biceps brachial"], ["brachial", ["brachial"], "Brachial (Biceps)"], ["tri_l", ["triceps_long"], "Triceps, chef long"], ["tri", ["triceps_lat", "ancone"], "Triceps, chef latéral"], ["tri_m", ["triceps_med"], "Triceps, chef médial"],
  ["brachio", ["brachio_radial"], "Brachio-radial (Avant-bras)"], ["flech", ["rond_pronateur", "flechisseur_radial_carpe", "flechisseur_ulnaire_carpe", "flechisseurs_doigts"], "Fléchisseurs (Avant-bras)"], ["ext", ["extenseurs_radiaux_carpe", "extenseur_doigts", "extenseur_ulnaire_carpe", "supinateur"], "Extenseurs (Avant-bras)"], ["main", [], "Main"],
  ["fessier", ["grand_fessier"], "Grand fessier"], ["moyen_f", ["moyen_fessier", "petit_fessier"], "Moyen fessier"], ["tfl", ["tfl"], "Tenseur du fascia lata"], ["bassin", ["ilio_psoas", "piriforme", "pelvi_trochanteriens"], "Bassin"], ["adduc", ["long_adducteur", "court_adducteur", "grand_adducteur", "gracile", "pectine"], "Adducteurs"], ["sartorius", ["sartorius"], "Sartorius"],
  ["q_c", ["droit_femoral"], "Droit fémoral (Quadriceps)"], ["q_l", ["vaste_lateral", "vaste_intermediaire"], "Vaste latéral (Quadriceps)"], ["q_m", ["vaste_medial"], "Vaste médial (Quadriceps)"], ["isch_l", ["bf_long", "bf_court"], "Biceps fémoral (Ischios)"], ["isch_m", ["semi_tendineux", "semi_membraneux"], "Semi-tendineux (Ischios)"],
  ["mol_l", ["gastro_lat"], "Gastrocnémien latéral (Mollets)"], ["mol_m", ["gastro_med"], "Gastrocnémien médial (Mollets)"], ["sol", ["soleaire", "tibial_posterieur", "poplite"], "Soléaire (Mollets)"], ["fib", ["fibulaire_long", "fibulaire_court"], "Fibulaires"], ["tibia", ["tibial_anterieur"], "Tibial antérieur"], ["pied", [], "Pied"], ["trap_f", [], "Haut du trapèze"], ["rhomb", [], "Rhomboïdes"], ["cheveux", [], "Cheveux"], ["coupe", [], ""], ["pec_b", ["pec_abd"], "Bas du pectoral"]
], DE = {}, IDX = {};
G.forEach(function(g, i){ IDX[g[0]] = i + 1; g[1].forEach(function(a){ DE[a] = g[0]; }); });
function cellule(e, seg){
  var n = e.fr || e.n || "", r = e.r0, s = seg.replace(/[LR]$/, "");
  if (e.sch) return "tete"; if (/^(main|doigts|phal|pouce)$/.test(s)) return "main"; if (s === "pied") return "pied";
  if (r === 0 && e.c === 1 && e.l > 1) return "";
  if (e.a && DE[e.a]) return DE[e.a];
  if (r === 0) return e.l > 2 || e.c >= 3 && !/C[3-7]|cricoïde|thyroïde|hyoïde|Disque/.test(n) || /tête|ptérygo|masséter|Digastrique|Stylo|Mylo|Génio/i.test(n) ? "" : e.l > 1 && !/SCM|Sterno-cl/.test(n) ? "" : "cou";
  if (r === 1) return e.c === 4 ? (/Clavicule/.test(n) ? "pec_h" : /Scapula/.test(n) ? "coiffe" : "tri") : "coiffe";
  if (r === 2) return /pouce|index|Extenseur|extenseur|Radius|abducteur/i.test(n) ? "ext" : "flech";
  if (r === 3) return /Sterno|Omo|1re côte|Subclav/.test(n) ? "cou" : /sternum|sternal|Transverse du thorax/.test(n) ? "pec" : /Ligne blanche|xiphoïde|cartilage costal/.test(n) ? "abdos" : "oblique";
  if (r === 4) return /côte|Intercost/.test(n) ? "oblique" : /semi-épineux|T[1-9]\b/i.test(n) ? "trap_m" : "lomb";
  if (r === 5) return e.c === 4 ? "lomb" : "bassin";
  if (r === 6) return /Tractus/.test(n) ? "q_l" : "tibia";
  if (r === 7) return e.c === 4 ? ("tibia") : /extenseur|Extenseur/.test(n) ? "tibia" : /calcanéen/.test(n) ? "sol" : "sol";
  return "";
}
/* Ajoute une tête simple (crâne arrondi, mâchoire) et un cou plein ; elle remplace le crâne dans ce seul rendu. */
function preparer(D){
  if (D._sch) return D; var M = D.meta, seg = M.seg, mn = M.min, ex = M.ext, V = [], T = [], N = 40, R = 30, t = seg.indexOf("tete"), c = seg.indexOf("cou"), th = seg.indexOf("thorax");
  function pousse(f, bone){ var b = V.length, i, j; for (j = 0; j <= R; j++) for (i = 0; i <= N; i++) V.push([f(i / N * 2 * Math.PI, j / R), bone]); for (j = 0; j < R; j++) for (i = 0; i < N; i++){ var a = b + j * (N + 1) + i, d = a + N + 1; T.push(a, d, a + 1, a + 1, d, d + 1); } }
  /* Tête : ovale du crâne, mâchoire plus étroite et avancée, nuque dégagée. */
  pousse(function(a, v){ var ph = v * Math.PI, y = Math.cos(ph), r = Math.pow(Math.sin(ph), .86), dn = Math.max(0, -y), z = Math.cos(a), x = Math.sin(a), av = z > 0 ? .088 + dn * .004 : .100 - dn * .070; return [x * r * (.074 - dn * .014), 1.612 + y * (y > 0 ? .102 : .104) - (z > 0 ? 0 : dn * -.030), -.012 + z * r * av + dn * .012]; }, [t, t, 1]);
  var n0 = V.length; pousse(function(a, v){ var y = 1.590 - v * .165, k = v * v, w = .046 + k * .012; return [Math.sin(a) * w, y, -.032 - v * .010 + Math.cos(a) * (.046 + k * .006)]; }, [c, c, 1]);
  var nv = V.length, vb = new Uint8Array(M.nv * 16 + nv * 16), dv = new DataView(vb.buffer); vb.set(new Uint8Array(D.vb.buffer, D.vb.byteOffset, M.nv * 16)); var id = M.els.length;
  V.forEach(function(q, i){ var o = (M.nv + i) * 16, p = q[0], e2 = i >= n0 ? 1 : 0; for (var k = 0; k < 3; k++) dv.setUint16(o + k * 2, Math.round((p[k] - mn[k]) / ex * 65535), true); dv.setUint16(o + 6, id + e2, true); var y0 = i >= n0 ? p[1] : 1.617, n = [p[0], p[1] - y0, p[2] + .01], l = Math.hypot(n[0], n[1], n[2]) || 1; for (k = 0; k < 3; k++) dv.setInt8(o + 8 + k, Math.round(n[k] / l * 127)); dv.setInt8(o + 11, 0); vb[o + 12] = q[1][0]; vb[o + 13] = q[1][1]; vb[o + 14] = 255; vb[o + 15] = 0; });
  var ib = new Uint32Array(D.ib.length + T.length); ib.set(D.ib); T.forEach(function(x, i){ ib[D.ib.length + i] = x + M.nv; });
  var n1 = R * N * 6, base = {a: null, s: "", c: 4, l: 1, r: 0, r0: 0, b: [-.08, 1.42, -.12, .08, 1.73, .09], o: [0, 1.6, -.01], sch: 1, f: 1};
  var els = M.els.concat([Object.assign({}, base, {n: "tete-schema", fr: "Tête", v: [M.nv, n0], i: [D.ib.length, n1]}), Object.assign({}, base, {n: "cou-schema", fr: "Cou", sch: 2, v: [M.nv + n0, nv - n0], i: [D.ib.length + n1, n1]})]);
  return {meta: Object.assign({}, M, {els: els, nv: M.nv + nv, ni: M.ni + T.length}), vb: vb, ib: ib, _sch: 1};
}
/* Couleurs : rouge plein pour le n°1, rouge clair pour ceux qui aident, blanc pour le reste. */
var PAL = {
  nuit: {coupe: ["#dfa9ae", "#cf959b"], chev: ["#dcc9ba", "#b7a092"], corps: ["#f8f1ec", "#c3b1a8"], P: ["#ff2a1c", "#bd1108"], S: ["#ff9e90", "#e27263"], T: ["#f8f1ec", "#c3b1a8"], ink: "#150a09", fer: [["#c6bfc2", "#968e93"], ["#8e8896", "#686271"], ["#f0ebe7", "#bdb4b0"], ["#dcd3ce", "#aea39e"], ["#979097", "#6d676e"], ["#cdc5c5", "#9f9698"], ["#241b1c", "#241b1c"], ["#efe7e1", "#c6bab3"]]},
  jour: {coupe: ["#e6b4b8", "#d69ea4"], chev: ["#e6d8cc", "#c4b0a2"], corps: ["#ffffff", "#cfc4c3"], P: ["#ee2013", "#b30f07"], S: ["#ffa698", "#e67b6b"], T: ["#ffffff", "#cfc4c3"], ink: "#1c0f0e", fer: [["#d5cfd2", "#aca5a9"], ["#8c8691", "#69636e"], ["#f6f3f1", "#cbc4c1"], ["#ebe4e0", "#c0b6b1"], ["#9d969d", "#787279"], ["#e4dedd", "#b9b1b2"], ["#efe9e6", "#efe9e6"], ["#ffffff", "#ddd5d1"]]}
};
/* Le corps à facettes, déjà dans la page : pas de téléchargement. */
var BL = null;
A.blocs = function(){ if (!BL){ var t = atob(window.__BLOCS), u = new Uint8Array(t.length); for (var i = 0; i < t.length; i++) u[i] = t.charCodeAt(i); window.__BLOCS = null; BL = A.C3D.doigts(A.C3D.lireModele(u.buffer)); } return BL; };
/* Une teinte sobre par groupe musculaire : même clarté, faible saturation, le rouge pur reste réservé au muscle choisi. */
var SOBRES = {pecs: "#e0c29b", dos: "#abbbce", traps: "#d8c49a", epaules: "#d9a889", biceps: "#d5a09a", triceps: "#c18f9e", avbras: "#b5aecc", abdos: "#dcc6b8", obliques: "#baa8c2", lombaires: "#a0aec3", coiffe: "#c69ba7", dentele: "#c49f91", fessiers: "#b4be98", quadriceps: "#a3aed0", ischios: "#c7a7bb", adducteurs: "#9aa0bf", mollets: "#d09f97", jambe: "#d4bcaf", hanche: "#c9c3a1", cou: "#b0b99b"};
var GCEL = {rhomb: "dos", trap_f: "traps"};
function groupeCellule(g){ if (GCEL[g] === undefined){ var c = G[IDX[g] - 1], a = c && c[1][0], R = A.Rendus && A.Rendus.groupeDe; if (!R) return ""; GCEL[g] = a && R[a] || ""; } return GCEL[g]; }
/* La lampe d'Atlas, celle de l'accueil, réglée pour être lue : une clé franche en haut à gauche, des ombres qui rejoignent le fond, un contre-jour fin.
   profond : anatomie sous la surface, plus fine, donc un peu plus débouchée. */
function lampe(jour, profond, o){
  return Object.assign(jour ? {k: [-.60, .66, .46], f: [.85, -.05, .45], r: [.8, .3, -.5], kI: 1.14, fI: .52, rI: 0, seuil: profond ? -.16 : -.10, bord: .05, demi: .46, creux: .42, teinte: .9, grain: .08, contour: 1, encre: .9, eclat: .2, mains: 0, noir: [.10, .085, .08]}
    : {k: [-.76, .58, .36], f: [.86, -.02, .45], r: [.80, .30, -.50], kI: 1.12, fI: profond ? .40 : .15, rI: .8, seuil: profond ? 0 : .22, bord: .05, demi: .44, creux: .5, teinte: .22, grain: .13, contour: 0, encre: 1, eclat: .4, amb: .12, role: .3, mains: 0, noir: [0, 0, 0]}, o || {});
}
/* Un geste se lit d'un coup d'œil : lampe plus haute et plus de face, ombres plus ouvertes, et les muscles au travail jamais éteints. */
function lampeGeste(jour){ return lampe(jour, false, jour ? {role: .8, amb: .62} : {k: [-.58, .70, .50], fI: .36, seuil: .10, role: .74, amb: .30}); }
A.Schema = {sobres: SOBRES, lampeGeste: lampeGeste, groupeCellule: groupeCellule, lampe: lampe, G: G, IDX: IDX, DE: DE, PAL: PAL, cellule: cellule, preparer: preparer,
  /* Rôles d'un exercice, par cellule. Sur le dessin, le quadriceps s'allume en entier. */
  roles: function(m){ var r = {}; Object.keys(m || {}).forEach(function(a){ var g = DE[a]; if (!g) return; var o = "TSP"; if (!r[g] || o.indexOf(m[a]) > o.indexOf(r[g])) r[g] = m[a]; }); if (r.q_l === "P" && r.q_m === "P") r.q_c = "P"; return r; },
  nom: function(a){ var g = DE[a]; return g ? G[IDX[g] - 1][2] : ""; }
};
})();
