/* Les rendus d'Atlas : lumière et matières de chaque mise en scène, couleurs des rôles et des groupes musculaires. */
(function(){
"use strict";
var A = window.ATLAS = window.ATLAS || {}, S = A.C3D.STYLES;
function hx(c){ var n = parseInt(c.slice(1), 16); return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; }
function sty(base, o){ return Object.assign({}, S[base], o, {lum: Object.assign({}, S[base].lum, o.lum || {})}); }
/* Corps : écorché rouge sombre, lumière de studio. */
S.corps = sty("planche", {muscle: "#a3241b", tendon: "#e6dccb", os: "#d9cbb0", bg0: "#1a0605", bg1: "#050304", pool: .5, ao: .74, aoT: [.34, .26, .27], fib: 1,
  lum: {x: 1, k: [1.75, 1.6, 1.46], f: [.045, .05, .07], ciel: [.055, .055, .07], sol: [.05, .016, .014], r: [.95, .42, .36], v: [.003, .002, .004], s: 3.2, at: .22, ab: .5}});
/* Geste : le corps en graphite, seuls les muscles qui travaillent prennent la couleur. */
S.geste = sty("planche", {muscle: "#3b393c", tendon: "#5a5755", os: "#77706a", cart: "#4b4a4c", conj: "#5a5755", bg0: "#150504", bg1: "#050304", pool: .6, ao: .7, aoT: [.3, .28, .3], fib: .8,
  lum: {x: 1.05, k: [2.1, 2.02, 1.95], f: [.05, .055, .07], ciel: [.08, .08, .095], sol: [.04, .02, .02], r: [.9, .5, .45], v: [.003, .003, .005], s: 2.2, at: .28, ab: .55}});
/* Silhouette : contre-jour pur. */
S.silhouette = sty("abysse", {muscle: "#120c0c", tendon: "#1c1413", os: "#1d1513", cart: "#141010", conj: "#1c1413", bg0: "#d3140c", bg1: "#2a0302", pool: .9, ao: .5, grade: [0, 0],
  lum: {x: 1, k: [.16, .12, .11], f: [.004, .003, .003], ciel: [.012, .006, .006], sol: [.004, .002, .002], r: [1.6, .5, .4], v: [0, 0, 0], s: 1.6}});
/* Nuit : pierre sombre, liseré rouge. */
S.statue = sty("nuit", {muscle: "#4a4441", os: "#8f826f", bg0: "#0d0303", bg1: "#050304", lum: {x: 1, k: [2.4, 2.15, 1.95], f: [.02, .02, .028], r: [1.7, .32, .22], ciel: [.03, .03, .038], sol: [.03, .006, .005], s: 2.6}});
/* Cinéma : la chair et l'ivoire, comme une pièce d'anatomie éclairée dans le noir. */
S.cinema = sty("planche", {muscle: "#8d2a24", tendon: "#dccbb2", os: "#cdb491", conj: "#d3c2a8", bg0: "#0b0506", bg1: "#050304", pool: .3, ao: .92, aoT: [.22, .14, .14], fib: 1.7,
  lum: {x: 1, k: [2.35, 2.05, 1.78], f: [.02, .02, .03], ciel: [.03, .03, .042], sol: [.03, .012, .01], r: [.8, .5, .45], v: [.001, .001, .002], s: 3.8, at: .2, ab: .46}});
/* Schéma : grandes formes pleines et trait épais. */
S.schema = sty("planche", {bg0: "#000000", bg1: "#000000", schema: {r: 1, w: 1}});
/* Détail : le même trait, chaque muscle à part, quatre tons de lumière. */
S.detail = sty("planche", {bg0: "#000000", bg1: "#000000", schema: {r: .42, w: .62, d: 1}});
/* Écorché : la direction d'Atlas. Faisceaux qui convergent vers les tendons, sillons brun-rouge, ivoire satiné, une lampe
   et un seul contre-jour chaud. Le même corps partout : on montre un muscle en l'éclairant. */
function eco(o){ return sty("planche", Object.assign({muscle: "#808080", tendon: "#e6d9bf", os: "#c9b896", cart: "#c3c4bd", conj: "#dccfb6", bg0: "#0d0404", bg1: "#040203", pool: .3, ao: .92, aoT: [.20, .11, .11], fib: 0, eco: [1, .0046, 1, .34], ecoA: "#d4705f", ecoB: "#841713",
  lum: Object.assign({x: 1, k: [2.35, 2.05, 1.78], f: [.022, .022, .032], ciel: [.04, .04, .055], sol: [.045, .016, .013], r: [3.6, 2.2, 1.3], v: [.001, .001, .002], s: 1.5, at: .22, ab: .46}, o.l || {})}, o)); }
S.ecorche = eco({});
S.ecorcheJour = eco({bg0: "#ffffff", bg1: "#efe9e6", pool: 1, ao: .7, aoT: [.42, .26, .24], eco: [1, .0046, .9, 1], l: {x: 1.05, k: [1.9, 1.75, 1.6], f: [.12, .12, .14], ciel: [.24, .24, .27], sol: [.16, .11, .1], r: [.3, .2, .16], v: [0, 0, 0], s: 1.2}});
/* Papier clair (mode jour). */
S.jour = sty("planche", {muscle: "#b32a20", tendon: "#efe6d6", os: "#dccba9", bg0: "#ffffff", bg1: "#ece7e1", pool: 1, ao: .55, aoT: [.5, .36, .34], lum: {x: 1.02, k: [1.5, 1.42, 1.34], f: [.14, .14, .16], ciel: [.26, .26, .28], sol: [.16, .12, .11], r: [.15, .15, .16], v: [0, 0, 0], s: 1.8}});
S.gesteJour = sty("planche", {muscle: "#8b8580", tendon: "#b5aea6", os: "#c9c0b2", cart: "#a7a19b", conj: "#b5aea6", bg0: "#ffffff", bg1: "#ece7e1", pool: 1, ao: .55, aoT: [.5, .46, .46], lum: {x: 1.02, k: [1.55, 1.5, 1.45], f: [.14, .14, .16], ciel: [.27, .27, .29], sol: [.16, .14, .13], r: [.12, .12, .13], v: [0, 0, 0], s: 1.3}});
var ROLE = {P: "#ff2318", S: "#a8443a", T: "#75625e"}, ROLEJ = {P: "#d5130a", S: "#e9978b", T: "#c3b3ac"};
var R3 = {}, RJ = {}; Object.keys(ROLE).forEach(function(k){ R3[k] = hx(ROLE[k]); RJ[k] = hx(ROLEJ[k]); });
/* Groupes : la palette des planches d'étude, un aplat et son ombre par forme. */
var CEL = {coupe: ["#e2aeb2", "#d39aa0"], pec_h: ["#ffecb4", "#e7c779"], pec: ["#fbd381", "#dfae50"], pec_b: ["#eeb354", "#c98c33"], ep_av: ["#f5af7b", "#dc8550"], ep_co: ["#f5af7b", "#dc8550"], ep_ar: ["#f5af7b", "#dc8550"], trap_h: ["#f7da8f", "#dfb157"], trap_m: ["#f7da8f", "#dfb157"], trap_b: ["#f7da8f", "#dfb157"], rhomb: ["#f3b9d3", "#d58fb0"], trap_f: ["#d5cf8f", "#b0a862"], scm: ["#8fb167", "#698b45"],
  biceps: ["#ff958d", "#e56b69"], brachial: ["#fcc3c0", "#e79a9b"], tri: ["#f0808c", "#cf5a70"], tri_l: ["#f0808c", "#cf5a70"], tri_m: ["#f0808c", "#cf5a70"], brachio: ["#8d5a8b", "#6b3f6e"], ext: ["#b795e8", "#8d69cb"], flech: ["#5f6fb8", "#424f94"],
  abdos: ["#f6bdea", "#dc93cd"], oblique: ["#a883e6", "#7f59c6"], dentele: ["#cf6485", "#a94367"], dorsal: ["#ad92e0", "#836bc0"], coiffe: ["#ec7c8a", "#c9566b"], grand_rond: ["#bd6ca8", "#964986"], lomb: ["#c4b0f0", "#9c85d3"],
  q_c: ["#b394ef", "#8d6bd2"], q_l: ["#8a5fcb", "#6640a6"], q_m: ["#9a78cd", "#7452aa"], adduc: ["#625fb4", "#45428f"], sartorius: ["#eba8d2", "#cc7fb0"], fessier: ["#a2bf6f", "#7a984a"], moyen_f: ["#8bab5c", "#658440"], tfl: ["#dbd5a2", "#b9b178"], isch_l: ["#ee9fc6", "#cb74a2"], isch_m: ["#e78cb7", "#c26393"],
  mol_m: ["#f0708f", "#cd4a6c"], mol_l: ["#ee7f99", "#cb5877"], sol: ["#f294a5", "#d16d82"], tibia: ["#fccdcb", "#e6a3a4"], fib: ["#f9bcbc", "#dd9294"]};
var GRP = {pecs: "#fbdc95", dos: "#ad92e0", traps: "#f7da8f", epaules: "#f5af7b", biceps: "#ff958d", triceps: "#f0808c", avbras: "#b795e8", abdos: "#f6bdea", obliques: "#a883e6", lombaires: "#a9a9f4", coiffe: "#ec7c8a", dentele: "#cf6485", fessiers: "#a2bf6f", quadriceps: "#9d78dc", ischios: "#ea96be", adducteurs: "#625fb4", mollets: "#f0708f", jambe: "#fccdcb", hanche: "#dbd5a2", cou: "#8fb167"};
var DE = {pec_clav: "pecs", pec_stern: "pecs", pec_abd: "pecs", petit_pectoral: "pecs", grand_dorsal: "dos", grand_rond: "dos", rhomboides: "dos", trap_sup: "traps", trap_moyen: "traps", trap_inf: "traps", delt_ant: "epaules", delt_moy: "epaules", delt_post: "epaules", coracobrachial: "epaules", dentele_anterieur: "dentele", sus_epineux: "coiffe", sous_epineux: "coiffe", petit_rond: "coiffe", sous_scapulaire: "coiffe",
  biceps_long: "biceps", biceps_court: "biceps", brachial: "biceps", brachio_radial: "avbras", triceps_long: "triceps", triceps_lat: "triceps", triceps_med: "triceps", ancone: "triceps", rond_pronateur: "avbras", flechisseur_radial_carpe: "avbras", flechisseur_ulnaire_carpe: "avbras", flechisseurs_doigts: "avbras", extenseurs_radiaux_carpe: "avbras", extenseur_doigts: "avbras", extenseur_ulnaire_carpe: "avbras", supinateur: "avbras",
  droit_abdomen: "abdos", oblique_externe: "obliques", oblique_interne: "obliques", transverse: "obliques", diaphragme: "abdos", erecteurs: "lombaires", multifides: "lombaires", carre_lombes: "lombaires", grand_fessier: "fessiers", moyen_fessier: "fessiers", petit_fessier: "fessiers", piriforme: "fessiers", pelvi_trochanteriens: "fessiers", tfl: "hanche", ilio_psoas: "hanche", sartorius: "hanche",
  long_adducteur: "adducteurs", court_adducteur: "adducteurs", pectine: "adducteurs", gracile: "adducteurs", grand_adducteur: "adducteurs", droit_femoral: "quadriceps", vaste_lateral: "quadriceps", vaste_medial: "quadriceps", vaste_intermediaire: "quadriceps", bf_long: "ischios", bf_court: "ischios", semi_tendineux: "ischios", semi_membraneux: "ischios",
  gastro_med: "mollets", gastro_lat: "mollets", soleaire: "mollets", poplite: "mollets", tibial_anterieur: "jambe", tibial_posterieur: "mollets", fibulaire_long: "jambe", fibulaire_court: "jambe", scm: "cou", splenius: "cou", elevateur_scapula: "cou"};
/* Le chef d'un même groupe varie un peu de ton pour que les muscles voisins se détachent. */
var GC = {}; Object.keys(DE).forEach(function(id, i){ var c = hx(GRP[DE[id]]), v = 1 + ((i * .61803) % 1 - .5) * .26; GC[id] = c.map(function(x){ return Math.min(1, x * v); }); });
A.Rendus = {
  roles: ROLE, rolesJour: ROLEJ, groupes: GRP, groupeDe: DE,
  /* Teinte d'un exercice : m = {id: "P" | "S" | "T"}. */
  teinteRoles: function(m, jour, uni){ var C = jour ? RJ : R3; return function(e){ var r = e.c === 1 && e.a && m[e.a]; if (r && uni && r !== "T" && e.s === "L") return null; return r ? C[r] : null; }; },
  /* Éclairer au lieu de peindre : n°1 en pleine lumière, les suivants plus bas, le reste presque éteint mais lisible. */
  eclairer: function(m, uni, k){ k = k || {P: .56, S: .27, T: .17, r: .085}; var os = hx("#c9b896"), te = hx("#dccfb6"); return function(e){ var v = k.r, r = e.c === 1 && e.a && m[e.a]; if (r && !(uni && r !== "T" && e.s === "L")) v = k[r]; if (e.c !== 1){ var c = e.c === 2 ? te : os, q = k.r * 2.4; return [c[0] * q, c[1] * q, c[2] * q]; } return r === "P" && v === k.P ? [v * 1.12, v * .90, v * .88] : [v, v, v]; }; },
  /* Mode « groupes » du corps dessiné : eng.palette({fond: ATLAS.Rendus.fondGroupes(), olive: 1}). */
  cellules: CEL, fondGroupes: function(){ return function(g){ return CEL[g] || null; }; },
  teinteGroupes: function(){ return function(e){ return e.c === 1 && e.a ? GC[e.a] || null : null; }; },
  matieresJour: [["#5c5a5c", .55], ["#3a383a", .9], ["#c9cacf", .22], ["#d8201a", .5], ["#2b2a2c", .35], ["#807e80", .45], ["#dcd6cf", .95], ["#ffffff", .6]]
};
})();
