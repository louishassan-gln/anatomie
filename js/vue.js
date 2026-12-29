/* Corps 3D : la vue (version 5). Huit régions vues de face, de profil ou de dos (une pose par vue), sept couches de profondeur,
   couleurs par groupe musculaire, désignation d'une pièce, légendes et cartes à imprimer. Ne dépend de l'application
   que par « env » : T (traduction), esc, nom(id) → {fr, la}, fiche(id), fermer(), groupe(id) → [couleur, claire],
   setPref(k, v), toast, reduit, urls, en.
   L'interface reprend celle de la carte 2D : vue et profondeur en haut à gauche, région, légendes, groupes et
   impression en haut à droite. On ne tourne plus librement autour du corps : chaque vue se regarde de ±25°. */
(function(){
"use strict";
var A = window.ATLAS = window.ATLAS || {};
var COUCHES = [
  ["Muscles superficiels", "ceux qui dessinent le relief du corps"], ["Muscles intermédiaires", "le deuxième plan"],
  ["Muscles profonds", "le troisième plan"], ["Muscles les plus profonds", "contre le squelette"], ["Squelette et cartilages", "os, cartilages, disques et membranes"],
  ["Squelette osseux", "les os seuls"], ["Squelette axial", "crâne, colonne, cage thoracique et bassin"]
];



/* ---------- Poses ----------
   Par segment, [flexion, abduction ou inclinaison, rotation] en degrés, au sens anatomique ; les valeurs des membres
   sont données pour le côté droit (le côté gauche est obtenu par symétrie). Le modèle n'a pas de doigts : pas de poing
   fermé. Au-delà d'une soixantaine de degrés à l'épaule, il se déforme : pas de bras levés. */
var ATHLETE = {bassin: [0, 4, -4], lombaire: [0, -2, 3], thorax: [-3, -3, 6], cou: [0, 1, -4], tete: [-3, 0, -10],
  cuisseR: [-2, 2, 0], cuisseL: [6, 7, 10], jambeL: [12, 0, 0], piedL: [4, 0, 0],
  brasR: [-6, 13, -8], avantbrasR: [16, 0, 0], brasL: [-4, 11, -6], avantbrasL: [12, 0, 0], mainR: [7, 2, 0], mainL: [5, 1, 0]};
function variante(base, o){ var r = {}; Object.keys(base).forEach(function(k){ r[k] = base[k]; }); Object.keys(o).forEach(function(k){ r[k] = o[k]; }); return r; }
var PLANCHE = {brasR: [0, 9, 0], brasL: [0, 9, 0], avantbrasR: [5, 0, 0], avantbrasL: [5, 0, 0]};
var COU = {tete: [-4, 6, 30], cou: [0, 3, 12], thorax: [0, 0, -4]};
var POSES = {
  planche: PLANCHE,
  athlete: ATHLETE,
  cou: COU,
  /* Ouverture de l'accueil : la statue, de dos, tête tournée de trois quarts vers la gauche, bras le long du corps. */
  statue: {bassin: [0, 2, 172], thorax: [-2, -2, -4], cou: [-2, 2, 16], tete: [-4, 4, 36], ceintureR: [0, 0, 8], ceintureL: [0, 0, 8],
    brasR: [-4, 9, -6], brasL: [-4, 9, -6], avantbrasR: [8, 0, 0], avantbrasL: [8, 0, 0], mainR: [7, 1, 0], mainL: [7, 1, 0], cuisseL: [2, 3, 4], jambeL: [4, 0, 0]},
  portrait: variante(ATHLETE, {tete: [6, 2, 14], cou: [3, 0, 6]}),
  /* Accueil, planche II : trois quarts de profil (le côté droit vers nous), bras ballants, prise neutre. */
  tourne34: {bassin: [0, 3, 54], lombaire: [0, -1, 3], thorax: [-2, -2, 6], cou: [-2, 0, 6], tete: [-4, 0, 12], ceintureR: [0, 0, 4], ceintureL: [0, 0, 4],
    brasR: [-2, 7, -4], brasL: [-2, 7, -4], avantbrasR: [10, 0, 62], avantbrasL: [10, 0, 62], mainR: [6, 0, 0], mainL: [6, 0, 0], cuisseR: [-2, 2, 0], cuisseL: [5, 4, 8], jambeL: [10, 0, 0], piedL: [3, 0, 0]},
  /* Accueil, planche III : trois quarts de dos, regard par-dessus l'épaule gauche, dos cambré, épaules larges, bras le long
     du corps, poings serrés (le modèle n'a pas de doigts mobiles : le poignet se fléchit). */
  dosArc: {bassin: [-2, 2, 214], lombaire: [-5, 0, -2], thorax: [-5, -1, -6], cou: [-5, 2, 30], tete: [-6, 6, 52], ceintureR: [0, 0, -6], ceintureL: [0, 0, -6],
    brasR: [0, 2, 0], brasL: [0, 2, 0], avantbrasR: [6, 0, 0], avantbrasL: [6, 0, 0], mainR: [22, 0, 0], mainL: [22, 0, 0], cuisseR: [-3, 2, 0], cuisseL: [6, 5, 10], jambeL: [12, 0, 0], piedL: [4, 0, 0]},
  /* Accueil, planche III : de face, en légère contre-plongée ; menton levé, le regard descend vers la caméra ; bras
     relâchés, un peu écartés du corps ; jambes écartées de la largeur des épaules. */
  faceBas: {bassin: [0, 1, -6], lombaire: [-2, 0, 1], thorax: [-5, -1, 2], cou: [-7, 0, 2], tete: [-15, 1, 5], ceintureR: [0, -1, -5], ceintureL: [0, -1, -5],
    brasR: [-3, 14, -8], brasL: [-3, 13, -8], avantbrasR: [12, 0, 30], avantbrasL: [12, 0, 30], mainR: [4, 0, 0], mainL: [4, 0, 0],
    cuisseR: [0, 6, 6], cuisseL: [1, 6, 6], jambeR: [2, 0, 0], jambeL: [2, 0, 0], piedR: [0, -5, 0], piedL: [0, -5, 0]},
  /* Accueil, planche III (v15) : trois quarts face, buste légèrement tourné par rapport au bassin, la tête tournée vers la
     caméra (de trois quarts), épaules larges, bras relâchés le long du corps. */
  trois4Face: {bassin: [0, 2, 4], lombaire: [0, -1, -2], thorax: [-3, -2, -8], cou: [-2, 0, 6], tete: [-3, 2, 9], ceintureR: [0, -2.4, 4], ceintureL: [0, -2.4, 4],
    brasR: [-2, 9, -4], brasL: [-3, 8, -4], avantbrasR: [10, 0, 52], avantbrasL: [10, 0, 52], mainR: [11, 3, 0], mainL: [10, 3, 0],
    cuisseR: [-2, 2, 0], cuisseL: [4, 4, 6], jambeL: [8, 0, 0], piedL: [2, 0, 0]},
  /* Tête et cou */
  cou_face: COU,
  /* Profil : menton levé, la tête tournée vers le côté opposé à la caméra (on voit tout le côté du cou). */
  cou_profil: {tete: [-12, -4, 24], cou: [-6, -2, 10], thorax: [0, 0, 2]},
  cou_dos: {tete: [12, 4, 12], cou: [7, 2, 5], thorax: [0, 0, 4]},
  /* Épaule et bras */
  bras_face: variante(ATHLETE, {brasR: [-4, 22, 14], avantbrasR: [18, 0, 12], tete: [-3, 0, -16]}),
  bras_profil: variante(ATHLETE, {brasR: [8, 9, -6], avantbrasR: [30, 0, -34], tete: [-3, 0, -18]}),
  bras_dos: variante(ATHLETE, {ceintureR: [0, -2, 6], brasR: [-16, 13, -12], avantbrasR: [4, 0, -40], tete: [-3, 0, 14]}),
  /* Avant-bras et main */
  avbras_face: variante(ATHLETE, {brasR: [-2, 18, 20], avantbrasR: [22, 0, 26], mainR: [-8, 0, 0], tete: [-3, 0, -16]}),
  avbras_profil: variante(ATHLETE, {brasR: [10, 12, -4], avantbrasR: [84, 0, -10], mainR: [24, 0, 0], tete: [-3, 0, -18]}),
  /* Dos de l'avant-bras : l'avant-bras levé devant le buste, face antérieure vers lui ; la caméra regarde sa face
     postérieure. */
  avbras_dos: variante(ATHLETE, {brasR: [34, 16, -48], avantbrasR: [96, 0, -70], mainR: [8, 0, 0], tete: [6, 0, -18]}),
  /* Buste */
  buste_face: variante(ATHLETE, {brasR: [-2, 9, -4], brasL: [-2, 9, -4], avantbrasR: [10, 0, 0], avantbrasL: [10, 0, 0]}),
  /* Profil : le bras du côté de la caméra en arrière et vers le bas, coude en arrière ; l'autre bras passe autour de
     la taille, l'avant-bras devant le ventre. */
  buste_profil: variante(ATHLETE, {thorax: [-2, -2, -8], ceintureR: [0, 2, -4], brasR: [-26, 10, -4], avantbrasR: [22, 0, -10], mainR: [0, 0, 0], brasL: [16, 8, -70], avantbrasL: [82, 0, -24], mainL: [-6, 0, 0], tete: [-3, 0, -14]}),
  /* Dos large : omoplates écartées, bras un peu décollés, coudes fléchis ; les dorsaux s'étalent. */
  buste_dos: variante(ATHLETE, {bassin: [0, 5, -6], lombaire: [-3, -2, 4], thorax: [-5, -3, 8], ceintureR: [0, 1, -6], ceintureL: [0, 1, -6], brasR: [-4, 12, -8], brasL: [4, 9, -4], avantbrasR: [16, 0, 8], avantbrasL: [26, 0, 4], tete: [-4, 2, 18]}),
  /* Hanches */
  hanche_face: {bassin: [0, 2, 4], thorax: [3, 0, 0], cuisseR: [14, 6, 16], jambeR: [0, 0, 0], piedR: [-8, 0, 0], cuisseL: [-2, 3, 0],
    brasR: [-4, 13, 0], brasL: [-4, 13, 0], avantbrasR: [14, 0, 0], avantbrasL: [14, 0, 0], tete: [-3, 0, -6]},
  /* Le bras du côté de la caméra passe en arrière et vers le bas : il ne cache plus la hanche. */
  hanche_profil: variante(ATHLETE, {bassin: [0, 0, 0], cuisseR: [22, 2, 0], jambeR: [14, 0, 0], piedR: [-4, 0, 0], cuisseL: [-10, 3, 0], jambeL: [10, 0, 0], piedL: [-6, 0, 0], brasR: [-26, 12, -4], avantbrasR: [18, 0, 0], tete: [-3, 0, -14]}),
  hanche_dos: ATHLETE,
  /* Cuisse et genou */
  cuisse_face: ATHLETE,
  cuisse_profil: variante(ATHLETE, {cuisseR: [18, 2, 0], jambeR: [32, 0, 0], piedR: [-8, 0, 0], tete: [-3, 0, -14]}),
  cuisse_dos: ATHLETE,
  /* Jambe et pied */
  jambe_face: variante(ATHLETE, {cuisseR: [8, 4, 12], jambeR: [6, 0, 0], piedR: [-4, 0, 0]}),
  /* Genou légèrement fléchi vers l'avant, la pointe du pied reste à sa place (talon un peu levé). */
  jambe_profil: variante(ATHLETE, {cuisseL: [-2, 3, 0], jambeL: [0, 0, 0], piedL: [0, 0, 0], cuisseR: [10, 3, 4], jambeR: [24, 0, 0], piedR: [-6, 0, 0], tete: [-3, 0, -14]}),
  jambe_dos: variante(ATHLETE, {bassin: [0, -3, 0], cuisseR: [0, 1, 0], jambeR: [0, 0, 0], piedR: [32, 0, 0], cuisseL: [-6, 3, 0], jambeL: [42, 0, 0], piedL: [16, 0, 0], _t: [0, .068, 0]})
};
/* Le même geste du côté gauche : segments gauche et droit échangés, rotations du tronc inversées. */
function miroir(p){
  var r = {};
  Object.keys(p).forEach(function(k){
    var v = p[k], m = /^(.*)([LR])$/.exec(k);
    if (k === "_t") r[k] = [-v[0], v[1], v[2]];
    else if (m) r[m[1] + (m[2] === "R" ? "L" : "R")] = v;
    else r[k] = [v[0], -v[1], -v[2]];
  });
  return r;
}
function qPose(nom, cote, fem){
  var p = POSES[nom]; if (!p) return null; return qDeg(p, cote, fem, nom);
}
function qDeg(p, cote, fem, nom){
  if (fem) p = poseF(p, nom || ""); if (cote === "L") p = miroir(p);
  var q = {}, C = A.C3D; if (!p.doigtsR){ p = variante(p, {doigtsR: [16, 0, 0], doigtsL: [16, 0, 0], phalR: [26, 0, 0], phalL: [26, 0, 0]}); }
  Object.keys(p).forEach(function(seg){
    if (seg === "_t") return;
    var v = p[seg], s = /R$/.test(seg) ? -1 : 1, b = seg.replace(/[LR]$/, ""), x, y, z;
    if (/^(bras|avantbras|main|cuisse|ceinture|doigts|phal)$/.test(b)){ x = -v[0]; z = s * v[1]; y = s * v[2]; }
    else if (b === "jambe" || b === "pied"){ x = v[0]; z = s * v[1]; y = s * v[2]; }
    else { x = v[0]; z = -v[1]; y = v[2]; }
    q[seg] = C.qMul(C.qAxe(0, 0, 1, z), C.qMul(C.qAxe(1, 0, 0, x), C.qAxe(0, 1, 0, y)));
  });
  return p._t ? {q: q, t: p._t} : {q: q};
}

/* Poses féminines : la même attitude, un peu plus de bascule du bassin, les bras plus près du corps. */
var FEM_D = {bassin: [0, 3, -3], thorax: [0, -2, 3], brasR: [0, -3, 0], brasL: [0, -3, 0], tete: [-2, 2, 0], cuisseL: [2, 2, 5]};
function poseF(p, nom){
  if (/^(planche|statue|portrait|cou_)/.test(nom)) return p;
  var r = {}; Object.keys(p).forEach(function(k){ r[k] = p[k]; });
  Object.keys(FEM_D).forEach(function(k){ var a = r[k] || [0, 0, 0], d = FEM_D[k]; r[k] = [a[0] + d[0], a[1] + d[1], a[2] + d[2]]; });
  return r;
}

/* ---------- Régions et vues ----------
   Pour chaque région : la boîte à cadrer (au repos, en mètres ; côté droit pour les membres) et, pour chaque vue, l'angle
   de caméra (cap, inclinaison : positive = plongée) et la pose. Les membres se regardent du côté du muscle touché. */
var VUES = [["face", "Face"], ["profil", "Profil"], ["dos", "Dos"]];
var REG = [
  {id: "", n: "Corps entier", k: 1.03, v: {face: [0, 0, "planche"], profil: [-90, 0, "planche"], dos: [180, 0, "planche"]}},
  {id: "tete_cou", n: "Tête et cou", box: [[-.2, 1.37, -.24], [.2, 1.76, .24]], k: .66, v: {face: [8, 2, "cou_face"], profil: [-90, 2, "cou_profil"], dos: [-150, 4, "cou_dos"]}},
  {id: "epaule_bras", n: "Épaule et bras", box: [[-.38, 1.0, -.2], [-.04, 1.52, .2]], k: 1.25, membre: 1, lat: 1, v: {face: [-28, 4, "bras_face", .8], profil: [-90, 3, "bras_profil"], dos: [-152, 3, "bras_dos", .8]}},
  {id: "avantbras_main", n: "Avant-bras et main", box: [[-.44, .66, -.22], [-.12, 1.16, .22]], k: .78, membre: 1, lat: 1, v: {face: [-36, 6, "avbras_face"], profil: [-90, 4, "avbras_profil"], dos: [-22, 6, "avbras_dos", .85]}},
  {id: "buste", n: "Buste", box: [[-.3, .85, -.26], [.3, 1.48, .26]], k: .98, v: {face: [28, -4, "buste_face", .68], profil: [-80, -2, "buste_profil", .86], dos: [165, 0, "buste_dos", .68]}},
  {id: "bassin_hanche", n: "Hanches", box: [[-.23, .68, -.26], [.23, 1.09, .26]], k: .98, v: {face: [12, 4, "hanche_face", .66], profil: [-90, 2, "hanche_profil", .86], dos: [200, 2, "hanche_dos", .66]}},
  {id: "cuisse_genou", n: "Cuisse et genou", box: [[-.25, .33, -.26], [.005, 1.0, .26]], k: .86, lat: 1, v: {face: [-18, 4, "cuisse_face"], profil: [-90, 3, "cuisse_profil"], dos: [-160, 4, "cuisse_dos"]}},
  {id: "jambe_pied", n: "Jambe et pied", box: [[-.23, -.03, -.26], [.005, .53, .28]], k: .8, lat: 1, v: {face: [-24, 22, "jambe_face"], profil: [-90, 4, "jambe_profil"], dos: [195, -8, "jambe_dos"]}}
];
var REGI = {}; REG.forEach(function(r){ REGI[r.id] = r; });
/* Région du modèle (index dans meta.reg) → région de la vue ; le torse et le dos forment le buste. */
var R0 = ["tete_cou", "epaule_bras", "avantbras_main", "buste", "buste", "bassin_hanche", "cuisse_genou", "jambe_pied"];
var REGK = {tete_cou: [0], epaule_bras: [1], avantbras_main: [2], buste: [3, 4], bassin_hanche: [5], cuisse_genou: [6], jambe_pied: [7]};
var LIM = 25 * Math.PI / 180;
/* Pièces écartées : les cartilages du nez. */
function exclure(e){ return /nasal cartilage|alar cartilage/i.test(e.n || ""); }

var IC = {
  grp: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3.5a8.5 8.5 0 1 0 0 17c1.3 0 1.9-.8 1.9-1.8 0-1.4-1.2-1.6-1.2-2.8 0-1 .8-1.6 1.9-1.6h2.2c2.3 0 4.2-1.6 4.2-4.1C21 6.5 17.1 3.5 12 3.5z"/><circle cx="7.6" cy="11.4" r="1.2" fill="currentColor"/><circle cx="10.2" cy="7.4" r="1.2" fill="currentColor"/><circle cx="15" cy="7.6" r="1.2" fill="currentColor"/></svg>',
  tag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h9M4 12h6M4 17h9"/><circle cx="18" cy="7" r="1.6"/><circle cx="15" cy="12" r="1.6"/><circle cx="18" cy="17" r="1.6"/></svg>',
  print: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 8V4h10v4M7 17H5a1.5 1.5 0 0 1-1.5-1.5v-5A2.5 2.5 0 0 1 6 8h12a2.5 2.5 0 0 1 2.5 2.5v5A1.5 1.5 0 0 1 19 17h-2"/><path d="M7 14h10v6H7z"/></svg>',
  x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>',
  plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
  moins: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M5 12h14"/></svg>',
  cadre: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/></svg>'
};
var RENDUS = [["planche", "Planche"], ["mono", "Mono"], ["epure", "Épuré"]];
var DATA = null, ATTENTE = null;
function charger(urls){
  if (DATA) return Promise.resolve(DATA);
  if (ATTENTE) return ATTENTE;
  var i = 0;
  function essai(){ return A.C3D.charger(urls[i]).catch(function(e){ i++; if (i < urls.length) return essai(); throw e; }); }
  ATTENTE = essai().then(function(d){ d = DATA = A.Schema ? A.Schema.preparer(A.C3D.doigts(d)) : d; ATTENTE = null; return d; }, function(e){ ATTENTE = null; throw e; });
  return ATTENTE;
}
function hexRgb(c){ c = String(c).replace("#", ""); var n = parseInt(c, 16); return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; }
var ROLE_COL = {P: hexRgb("#ff453a"), S: hexRgb("#ff9f0a"), T: hexRgb("#ffd60a")}, ROLE_OFF = hexRgb("#3a3a3d");

function monter(host, env){
  var FEM = !!env.feminin, qPoseM = function(n, c){ return qPose(n, c, FEM); };
  var T = env.T, esc = env.esc, st = Object.assign({c: 1, r: "", vue: "face", cote: "R", rendu: "planche", lbl: false, grp: false, pose: true, sel: null}, env.etat || {});
  if (!COUCHES[st.c - 1]) st.c = 1;
  /* Anciens réglages : torse et dos sont devenus le buste ; la vue était un angle. */
  if (st.r === "torse"){ st.r = "buste"; } else if (st.r === "dos"){ st.r = "buste"; st.vue = "dos"; }
  if (!REGI[st.r]) st.r = "";
  if (typeof st.vue === "number") st.vue = st.vue >= 135 ? "dos" : st.vue >= 45 ? "profil" : "face";
  if (["face", "profil", "dos"].indexOf(st.vue) < 0) st.vue = "face";
  st.pose = true; st.roles = null;
  if (!RENDUS.some(function(x){ return x[0] === st.rendu; }) && !(A.C3D && A.C3D.STYLES[st.rendu])) st.rendu = "planche";
  var eng = null, mort = false, intro = false, cv, tIntro = [], tRegion = 0, fCourant = null;
  host.innerHTML =
    '<div class="c3' + (env.nu ? " c3-nu" : "") + '" data-rendu="' + st.rendu + '">' +
      '<canvas class="c3-cv" role="img" aria-label="' + esc(T("Corps humain en trois dimensions")) + '"></canvas>' +
      '<svg class="c3-fil" aria-hidden="true"></svg><div class="c3-noms" aria-hidden="true"></div>' +
      '<div class="c3-zone" data-x="region"></div>' +
      '<div class="c3-prof" data-x="couches"></div>' +
      '<div class="c3-bas">' +
        '<div class="seg c3-vue" role="group" aria-label="' + esc(T("Vue")) + '" data-x="vues">' + VUES.map(function(v){ return '<button type="button" data-vue="' + v[0] + '" aria-pressed="false">' + esc(T(v[1])) + "</button>"; }).join("") + "</div>" +
        '<div class="c3-outils"><button type="button" data-o="lbl" data-x="noms" aria-pressed="false" aria-label="' + esc(T("Afficher les noms")) + '">' + IC.tag + '<span>' + esc(T("Noms")) + '</span></button><button type="button" data-o="grp" data-x="groupes" aria-pressed="false" aria-label="' + esc(T("Couleurs par groupe")) + '">' + IC.grp + '<span>' + esc(T("Groupes")) + '</span></button></div>' +
      "</div>" +
      '<div class="c3-msg" hidden></div>' +
      '<div class="c3-fiche glass" hidden></div>' +
      '<div class="c3-bulle" hidden></div>' +
      '<div class="c3-etat"><p></p></div>' +
    "</div>";
  var root = host.firstChild, q = function(s){ return root.querySelector(s); }, qa = function(s){ return Array.prototype.slice.call(root.querySelectorAll(s)); };
  cv = q(".c3-cv");
  var elFiche = q(".c3-fiche"), elBulle = q(".c3-bulle"), elEtat = q(".c3-etat"), elFil = q(".c3-fil"), elNoms = q(".c3-noms"), elMsg = q(".c3-msg"), elVue = q(".c3-vue");
  /* Couches : une échelle toujours visible, du relief à l'os. Régions : une rangée de boutons. */
  function Choix(el, items, cls, onChange){
    el.innerHTML = items.map(function(t, i){ return '<button type="button" data-i="' + i + '" aria-pressed="false"><i></i><span>' + esc(T(t)) + "</span></button>"; }).join(""); el.classList.add(cls);
    el.addEventListener("click", function(e){ var b = e.target.closest("button"); if (b){ e.stopPropagation(); onChange(+b.dataset.i); } });
    return {fermer: function(){}, set: function(i){ var on = null; Array.prototype.forEach.call(el.children, function(b, j){ b.setAttribute("aria-pressed", j === i ? "true" : "false"); b.classList.toggle("au-dessus", j < i); if (j === i) on = b; }); if (on && el.scrollWidth > el.clientWidth + 4) el.scrollTo({left: on.offsetLeft - (el.clientWidth - on.offsetWidth) / 2, behavior: env.reduit ? "auto" : "smooth"}); }};
  }
  var prof = env.nu ? null : Choix(q(".c3-prof"), ["Relief", "Milieu", "Profond", "Contre l'os", "Cartilages", "Os", "Colonne"], "echelle", function(i){ setCouche(i + 1); });
  var zone = env.nu ? null : Choix(q(".c3-zone"), REG.map(function(r){ return r.n; }), "regions", function(i){ setRegion(REG[i].id); });
  function tel(){ return root.clientWidth < 760; }
  function couche(n){ return COUCHES[n - 1]; }
  function nomPiece(e){ return env.en ? e.n : (e.fr ? e.fr + (e.s ? (e.s === "L" ? ", côté gauche" : ", côté droit") : "") : e.n); }
  function nomCourt(e){ if (e.a){ var o = env.nom(e.a); if (o) return o.fr; } return env.en ? e.n.replace(/\b(Left|Right|left|right)\b ?/, "") : (e.fr || e.n); }

  /* ---------- Synchronisation de l'interface ---------- */
  function syncUI(){
    root.setAttribute("data-rendu", st.rendu);
    qa(".c3-vue button").forEach(function(b){ b.setAttribute("aria-pressed", b.dataset.vue === st.vue ? "true" : "false"); });
    if (zone) zone.set(Math.max(0, REG.indexOf(REGI[st.r] || REG[0])));
    q('[data-o="lbl"]').setAttribute("aria-pressed", st.lbl ? "true" : "false");
    q('[data-o="grp"]').setAttribute("aria-pressed", st.grp ? "true" : "false");
    if (prof) prof.set(st.c - 1);
    if (env.surEtat) env.surEtat({c: st.c, r: st.r, vue: st.vue, cote: st.cote, rendu: st.rendu, lbl: st.lbl, grp: st.grp, pose: st.pose});
    if (env.change) env.change(api);
  }
  function marges(){
    if (!env.nu && !env.marges){ var W = root.clientWidth, H = root.clientHeight, vo = env.voile && env.voile(W, H, root) || {}; return W < 760 ? {l: 26, r: 14, t: 58, b: Math.max(132, vo.b || 0)} : {l: 150, r: Math.max(80, (vo.r || 0) + 20), t: 76, b: 110}; }
    if (env.marges) return env.marges(root.clientWidth, root.clientHeight);
    var w = root.clientWidth, h = root.clientHeight, m;
    if (tel()) m = {l: 14, r: 14, t: 62, b: 6};
    else if (st.lbl) m = {l: Math.min(330, w * .25), r: Math.min(300, w * .22), t: 64, b: 24};
    else m = {l: Math.min(240, w * .17), r: Math.min(130, w * .09), t: 64, b: 24};
    /* La fiche ouverte couvre une partie de la scène : on cadre dans ce qui reste visible. */
    var v = env.voile && env.voile(w, h, root);
    if (v){ if (v.r) m.r = Math.max(m.r, v.r + 20); if (v.b) m.b = Math.max(m.b, v.b + 12); }
    return m;
  }

  /* ---------- Région, vue, couche, pose ---------- */
  function reg(){ return REGI[st.r] || REG[0]; }
  function vueDe(r){ return (r || reg()).v[st.vue] || (r || reg()).v.face; }
  function cote(){ return st.cote === "L" ? "L" : "R"; }
  function filtre(){ return st.libre && st.libre.filtre || null; }
  /* Ce qu'on cadre : la boîte de la région une fois posée, vue sous l'angle de la vue choisie. Pour le bras et
     l'avant-bras, seulement les pièces du membre ; tout le corps reste affiché. */
  function cadre(tout){
    var L = st.libre;
    if (L){
      var lb = L.bb; if (st.pose && L.pose){ var lp = eng.boitePosee(qPoseM(L.pose), function(e){ return e.l >= st.c; }, L.bb); if (lp) lb = lp; }
      return {bb: lb, yaw: L.yaw * Math.PI / 180, pitch: (L.pitch || 0) * Math.PI / 180, serre: L.k || 1};
    }
    var r = reg(), vv = vueDe(r), cs = cote(r), sg = cs === "L" ? -1 : 1, yaw = vv[0] * sg * Math.PI / 180, bb = r.box || [[-.34, 0, -.15], [.34, 1.72, .15]];
    if (!r.id && tel() && st.vue !== "profil") bb = [[-.3, 0, -.15], [.3, 1.72, .15]];
    if (cs === "L" && r.box) bb = [[-r.box[1][0], r.box[0][1], r.box[0][2]], [-r.box[0][0], r.box[1][1], r.box[1][2]]];
    if (st.pose && vv[2]){
      var ks = r.membre && !tout ? REGK[r.id] : null;
      var bp = eng.boitePosee(qPoseM(vv[2], cs), function(e){ if (ks == null) return true; if (e.s && e.s !== cs) return false; return ks.indexOf(e.r0) >= 0; }, r.box ? bb : null);
      if (bp) bb = bp;
    }
    return {bb: bb, yaw: yaw, pitch: vv[1] * Math.PI / 180, serre: r.k * (r.id ? .9 : 1) * (vv[3] || 1) * (tel() && r.id ? .9 : 1)};
  }
  /* Éclairage de la vue, en clair-obscur : une clé chaude et franche, rasante, du côté qui taille la région (de face : en
     haut à gauche ; de dos : en haut à droite ; de profil : de l'avant du corps), un débouchage froid, deux contre-jours.
     Les lumières tournent avec la caméra (on regarde autour, on change de vue : les reliefs restent éclairés sous le bon
     angle) ; d'une vue à l'autre, leur disposition change en même temps que la caméra se déplace. */
  function eclairageVue(c){
    /* Une seule clé directionnelle franche, décalée de 45° en azimut (à gauche) et de 45° en élévation par rapport à
       l'axe de visée, un débouchage froid très léger (en face, à droite, un peu bas) et un seul contre-jour net (derrière,
       à droite), tous liés à la caméra : ils tournent avec elle, le relief est toujours creusé sous le même angle. */
    return {k: [-.5, .7071, .5], f: [.72, -.18, .67], r1: [.62, .3, -.72], r2: [-.62, .3, -.72], y: c.yaw, p: 0, i: 1, suit: 1};
  }
  function cadrage(duree){
    if (!eng) return; eng.marges(marges());
    var c = cadre(); eng.cadrer(c.bb, c.yaw, c.pitch, duree, c.serre);
    eng.limites(st.libre || env.nu ? null : {z: [.55, 1.5]});
    if (!env.nu && eng.eclairage) eng.eclairage(st.libre ? null : eclairageVue(c), duree || 0, 0);
    st.base = {y: c.yaw, p: c.pitch}; ry = rp = 0;
  }
  /* Zoom : en insistant au-delà de la limite, on passe au corps entier (en reculant) ou au buste (en avançant depuis le
     corps entier), sous le même angle (face, profil ou dos). */
  var zPress = 0, zT = 0, zLock = 0;
  function zoom(f){
    if (!eng) return; var now = Date.now(); if (now < zLock) return;
    var avant = eng.etat.cam.dist; eng.zoomer(f, .2, 9);
    if (env.nu || st.libre || !eng.etat.lim) return;
    var deb = Math.log(avant * f / eng.etat.cam.dist);
    if (now - zT > 700) zPress = 0; zT = now;
    if (Math.abs(deb) < 1e-4){ zPress *= .5; return; }
    zPress += deb;
    if (zPress > .4 && st.r){ zPress = 0; zLock = now + 1300; legendes(false); setRegion("", true); }
    else if (zPress < -.4 && !st.r){ zPress = 0; zLock = now + 1300; legendes(false); setRegion("buste", true); }
  }
  function poseNom(){ return st.libre ? st.libre.pose : vueDe()[2]; }
  /* Changement de cadrage : un travelling de caméra et un changement de pose, rien d'autre. */
  function appliquer(anim){
    if (!eng) return; var d = anim && !env.reduit ? 1.5 : 0;
    fCourant = filtre(); eng.filtre(fCourant, 0);
    eng.zone(null, 0, 0);
    eng.poser(st.pose && poseNom() ? qPoseM(poseNom(), st.libre ? "R" : cote()) : null, d);
    cadrage(d);
    legendes(); syncUI();
  }
  function setCouche(n){ n = Math.max(1, Math.min(COUCHES.length, n)); if (n === st.c) return; st.c = n; if (eng){ eng.couche(n, 0, !env.reduit); fantome(); } legendes(); syncUI(); }
  /* Les plans retirés restent en verre, sans détail : on garde le contour du corps autour de ce qu'on regarde. */
  function fantome(){ if (!eng) return; var n = st.c; eng.fantome(n > 1 ? function(e){ if (eng.fusion) return !!e.bl; return !e.bl && e.l < n && (e.c === 1 || e.c === 2) && e.l >= Math.min(n - 1, 4) - 3; } : null, n >= 5 ? .5 : .72, env.jour ? "#8a1410" : "#ff6a5c"); }
  function setRegion(id, garderCote){ id = id === "torse" || id === "dos" ? "buste" : id; if (!REGI[id]) id = ""; if (id === st.r && !st.libre) return; st.r = id; if (!garderCote) st.cote = "R"; st.libre = null; st.etiq = null; fermerFiche(); appliquer(true); }
  function setVue(v, cs){ if (["face", "profil", "dos"].indexOf(v) < 0) return; cs = cs || st.cote; if (v === st.vue && cs === st.cote && !st.libre) return; st.vue = v; st.cote = cs; st.libre = null; cacherMsg(); appliquer(true); }
  function setRendu(s){ st.rendu = s; if (eng) eng.style(s); legendes(); syncUI(); }
  /* Couleurs : par rôle dans un exercice, sinon par groupe musculaire (les mêmes que sur la carte 2D). */
  /* Dessin au trait : couleurs par groupe, ou rouges ; le muscle choisi seul en rouge vif. */
  var GK = Object.keys(A.Rendus.groupes), GCOL = GK.map(function(k){ return A.Rendus.groupes[k]; });
  function dessin(){ var es = st.sel != null ? eng.els[st.sel] : null; eng.detail({jour: !!env.jour, sel: es ? function(e){ return es.a ? e.a === es.a : e === es; } : null, grp: st.grp ? function(e){ var g = e.a && A.Rendus.groupeDe[e.a]; return g ? GK.indexOf(g) : 17; } : null, gcol: GCOL.concat([env.jour ? "#d9cfca" : "#8b7f7a"])});
    /* La surface dessinée : couleurs des planches, ou blanc avec le muscle choisi en rouge. */
    if (!eng.fusion) return; var F = A.Rendus.fondGroupes(), DE = A.Schema.DE, ch = es && es.a ? DE[es.a] : null, N = env.jour ? ["#ffffff", "#ddd5d1"] : ["#f8f1ec", "#d3c4bb"], R = ["#ff2a1c", "#c4150b"];
    eng.palette({jour: !!env.jour, fond: function(g){ if (es) return g === ch || ch === "trap_h" && g === "trap_f" || ch === "trap_m" && g === "rhomb" ? R : N; return st.grp ? F(g) : null; }}); eng.etat.halo = env.jour ? 0 : 1; }
  function teintes(){
    if (eng && st.rendu === "detail"){ dessin(); return; }
    if (!eng) return;
    if (st.sel != null && env.accent && !st.roles){ var es = eng.els[st.sel], A0 = env.accent, gr = [.15, .145, .155]; eng.teinte(function(e){ if (es.a ? e.a === es.a : e === es) return A0; var g = st.grp && env.groupe && e.a ? env.groupe(e.a) : null; if (g){ g = hexRgb(g[0]); return [g[0] * .42, g[1] * .42, g[2] * .42]; } return e.c === 1 ? env.jour ? [.70, .66, .64] : gr : null; }); return; }
    if (st.roles){ var R = st.roles; eng.teinte(function(e){ if (e.c !== 1) return null; var r = e.a && R[e.a]; return r ? ROLE_COL[r] || ROLE_COL.S : ROLE_OFF; }); return; }
    if (st.grp && env.groupe){ eng.teinte(function(e){ if (e.c !== 1 || !e.a) return null; var g = env.groupe(e.a); return g ? hexRgb(g[0]) : null; }); return; }
    eng.teinte(null);
  }
  function setGroupes(on){ st.grp = !!on; teintes(); syncUI(); }
  function theme(){}

  /* ---------- Sélection ---------- */
  /* Région la mieux placée pour voir une pièce : celle du modèle (le torse et le dos forment le buste), du côté de la
     pièce pour un membre. La vue (face, profil, dos) reste celle choisie : la pièce touchée y est visible. */
  function ang(a){ return ((a + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI; }
  function yawDe(r, v, cs){ return r.v[v][0] * (cs === "L" ? -1 : 1) * Math.PI / 180; }
  /* Repère d'orientation : le point de l'axe du membre (épaule → coude, coude → poignet, hanche → genou, genou →
     cheville, d'après les articulations du modèle) à la hauteur de la pièce ; l'axe du corps pour le tronc et la tête. */
  var SEGS = {epaule_bras: ["bras", "avantbras"], avantbras_main: ["avantbras", "main"], cuisse_genou: ["cuisse", "jambe"], jambe_pied: ["jambe", "pied"]};
  function refDe(id, cs, o){
    var M = DATA && DATA.meta, sg = SEGS[id];
    if (!M || !sg || !o) return [0, o ? o[1] : 0, 0];
    var pa = M.pivot[M.seg.indexOf(sg[0] + cs)], pb = M.pivot[M.seg.indexOf(sg[1] + cs)]; if (!pa || !pb) return [0, o[1], 0];
    var d = [pb[0] - pa[0], pb[1] - pa[1], pb[2] - pa[2]], l2 = d[0] * d[0] + d[1] * d[1] + d[2] * d[2] || 1;
    var t = Math.max(-.3, Math.min(1.2, ((o[0] - pa[0]) * d[0] + (o[1] - pa[1]) * d[1] + (o[2] - pa[2]) * d[2]) / l2));
    return [pa[0] + d[0] * t, pa[1] + d[1] * t, pa[2] + d[2] * t];
  }
  /* Vue la mieux placée pour une pièce : sa région, puis le côté du membre où elle se trouve autour de son os (ou
     autour de l'axe du corps pour le tronc) — devant : face, sur le côté : profil, derrière : dos. Repli sur l'orientation
     de la surface touchée si la pièce est centrée. */
  var DIR = {face: 0, profil: -Math.PI / 2, dos: Math.PI};
  /* Vues imposées : celles où le muscle se lit le mieux, quoi qu'en dise sa position. */
  var VUE_FORCEE = {tibial_anterieur: "face", grand_dorsal: "dos", pec_clav: "face", pec_stern: "face", pec_abd: "face", petit_pectoral: "face", droit_abdomen: "face", oblique_externe: "profil", sartorius: "face"};
  function allerVers(e, n){
    if (env.nu || st.libre || e.r0 == null) return false;
    var id = R0[e.r0]; if (id == null || !REGI[id]) return false;
    var r = REGI[id], cs = e.s || (e.o && e.o[0] > .01 ? "L" : e.o && e.o[0] < -.01 ? "R" : st.cote);
    var ref = refDe(id, cs, e.o), dx = e.o ? e.o[0] - ref[0] : 0, dz = e.o ? e.o[2] - ref[2] : 0, phi = null;
    /* Pondération : le côté (profil) ne l'emporte que si la pièce est franchement latérale. */
    var wx = SEGS[id] ? .6 : .4;
    if (Math.hypot(dx, dz) > .008) phi = Math.atan2(dx * wx, dz);
    else if (n && Math.hypot(n[0], n[2]) > .2) phi = Math.atan2(n[0], n[2]);
    var vue = st.vue, c2 = r.lat ? cs : st.cote, force = e.a && VUE_FORCEE[e.a];
    if (force){ vue = force; c2 = force === "profil" || r.lat ? cs : (id === st.r ? st.cote : "R"); phi = null; }
    if (phi != null){
      var best = null;
      VUES.forEach(function(v){ ["R", "L"].forEach(function(c){
        if ((r.lat || v[0] === "profil") && c !== cs) return;
        var d = Math.abs(ang((v[0] === "profil" && c === "L" ? -DIR.profil : DIR[v[0]]) - phi)); if (!best || d < best.d - 1e-3) best = {v: v[0], c: c, d: d};
      }); });
      if (best){ vue = best.v; c2 = best.v === "profil" || r.lat ? best.c : (id === st.r ? st.cote : "R"); }
    }
    if (id === st.r && vue === st.vue && c2 === st.cote){
      /* Déjà la bonne vue : si l'on a zoomé, tourné ou si la fiche a changé la place libre, on recadre la région. */
      var c = eng.etat.cam, dv = st.base ? Math.abs(ang(c.yaw - st.base.y)) + Math.abs(c.pitch - st.base.p) : 0;
      if (dv > .06 || (eng.etat.d0 && Math.abs(c.dist / eng.etat.d0 - 1) > .08)){ cadrage(env.reduit ? 0 : 1); legendes(); return true; }
      return false;
    }
    st.r = id; st.vue = vue; st.cote = c2; st.etiq = null; appliquer(true); return true;
  }
  /* Petit message, quand la vue a changé : le nom du muscle et l'accès à sa fiche, sans rien cacher. */
  function montrerMsg(e){
    elMsg.innerHTML = '<span class="c3-msg-n">' + esc(nomCourt(e)) + "</span>" + (e.a && e.c === 1 && env.fiche ? '<button type="button" class="c3-msg-b" data-fiche="' + esc(e.a) + '">' + esc(T("Rôle et exos")) + "</button>" : "");
    elMsg.hidden = false;
  }
  function cacherMsg(){ elMsg.hidden = true; }
  function choisir(k, n){
    if (!eng) return;
    /* Toucher le vide : la fiche (ou le message) se ferme et le corps reprend ses couleurs. */
    if (k < 0){ fermerFiche(); if (env.fermer && !env.nu) env.fermer(); return; }
    var e = eng.els[k], avait = !elFiche.hidden && st.sel != null && st.sel !== k;
    /* Jeu « Se tester » : le toucher est une réponse ; la vue ne bouge pas. */
    if (env.quiz && !env.nu && env.quiz(e, api)){ cacherMsg(); return; }
    var bouge = allerVers(e, n);
    st.sel = k;
    var meme = e.a ? function(x){ return x.a === e.a; } : function(x, i){ return i === k; };
    /* Le muscle est mis en évidence, le reste garde ses couleurs. */
    if (env.accent || eng.fusion){ eng.selection(null); teintes(); } else eng.selection(meme, false);
    /* La fiche ne s'ouvre jamais sans accord : un petit message (nom, « Ouvrir la fiche ») la propose. Si une fiche est
       déjà ouverte (acceptée), celle du nouveau muscle la remplace. Une pièce sans fiche : son nom seul. */
    if (!env.nu){
      if (!elFiche.hidden) elFiche.hidden = true;
      if (e.a && env.fiche && env.ficheOuverte && env.ficheOuverte()){ cacherMsg(); env.fiche(e.a); legendes(); return; }
      montrerMsg(e); legendes(); return;
    }
    cacherMsg();
    var o = e.a ? env.nom(e.a) : null, cats = ["Peau", "Muscle", "Tissu conjonctif", "Cartilage", "Os"];
    elFiche.innerHTML = '<button type="button" class="c3-x" aria-label="' + esc(T("Fermer")) + '">' + IC.x + "</button>" +
      '<span class="kicker red">' + esc(T(cats[e.c])) + " · " + esc(T(couche(e.l)[0])) + "</span>" +
      "<h2>" + esc(nomPiece(e)) + "</h2>" +
      (o && o.la ? '<p class="latin">' + esc(o.la) + "</p>" : "") +
      (o && !env.en && o.fr !== e.fr ? '<p class="c3-fam">' + esc(T("Fiche")) + " : " + esc(o.fr) + "</p>" : "") +
      (e.f ? '<p class="c3-fam">' + esc(T("Pièce reconstruite pour l'atlas : absente du modèle d'origine.")) + "</p>" : "") +
      '<div class="c3-act">' + (e.a ? '<button type="button" class="btn sm" data-fiche="' + esc(e.a) + '">' + esc(T("Ouvrir la fiche")) + "</button>" : "") + '<button type="button" class="btn sm ghost" data-isoler>' + esc(T(st.iso ? "Tout afficher" : "Isoler")) + "</button></div>";
    elFiche.hidden = false; legendes();
    if (!env.reduit && elFiche.animate){
      var corps = elFiche.querySelectorAll("span, h2, p, .c3-act");
      if (avait) Array.prototype.forEach.call(corps, function(n, i){ n.animate([{transform: "translateY(10px)", opacity: 0}, {transform: "none", opacity: 1}], {duration: 380, delay: i * 35, easing: "cubic-bezier(.22,.8,.2,1)", fill: "backwards"}); });
      else elFiche.animate([{transform: "translateY(24px)", opacity: 0}, {transform: "none", opacity: 1}], {duration: 460, easing: "cubic-bezier(.22,.8,.2,1)"});
    }
  }
  function fermerFiche(){
    cacherMsg();
    if (st.sel == null && elFiche.hidden) return;
    st.sel = null; if (st.iso){ st.iso = false; if (eng) eng.filtre(filtre()); } if (eng){ eng.selection(null); teintes(); }
    if (!env.reduit && elFiche.animate && !elFiche.hidden){ var an = elFiche.animate([{transform: "none", opacity: 1}, {transform: "translateY(18px)", opacity: 0}], {duration: 220, easing: "ease-in"}); an.onfinish = function(){ if (st.sel == null) elFiche.hidden = true; }; }
    else elFiche.hidden = true;
  }
  function isoler(){
    if (st.sel == null || !eng) return; st.iso = !st.iso; var e = eng.els[st.sel], base = filtre();
    eng.filtre(st.iso ? function(x, i){ return (e.a ? x.a === e.a : x === e) || (x.c === 4 && (!base || base(x))); } : base);
    eng.selection(e.a ? function(x){ return x.a === e.a; } : function(x){ return x === e; }, !st.iso);
    choisir(st.sel);
  }

  /* ---------- Légendes ---------- */
  /* Les légendes s'effacent dès que la scène bouge et se retracent quand elle est au repos. */
  var lblT = 0, lblDu = false;
  function legendes(montrer){
    clearTimeout(lblT); elFil.innerHTML = ""; elNoms.innerHTML = ""; root.classList.remove("c3-lbl-on"); lblDu = false;
    if (!st.lbl || !eng || montrer === false) return;
    lblDu = true; eng.redessiner();
  }
  function repos(){ if (!lblDu || mort || !st.lbl || intro) return; lblDu = false; clearTimeout(lblT); lblT = setTimeout(function(){ if (mort || !st.lbl || !eng) return; if (eng.actif()){ lblDu = true; return; } tracerLegendes(); }, 90); }
  function centreLeg(w){ var m = eng.etat.marge; return env.legDroite ? -1e9 : env.legOpt ? (env.legOpt(w, cv.clientHeight, tel()).cx || w / 2) : w / 2 + (m.l - m.r) / 2; }
  function listeLegendes(w, h, max){ return listeDe(eng.ancres(Math.max(64, Math.round(w / 3)), Math.max(64, Math.round(h / 3))), w, h, max, centreLeg(w)); }
  function listeDe(an, w, h, max, cx){
    var par = {}, ess = env.essentiel && env.essentiel(), ET = st.etiq, IDX = null;
    if (ET){ IDX = {}; ET.forEach(function(it, i){ it.ids.forEach(function(id){ IDX[id] = i; }); }); }
    /* Par structure, la meilleure ancre de chaque côté de l'écran ; on choisit ensuite le côté qui équilibre les colonnes. */
    an.forEach(function(a){
      var e = eng.els[a.k]; if (e.c === 0 || a.n < .00035 || (ess && !e.a)) return; if (e.bl && (!e.a || /^(bassin|cou|rhomb|trap_f)$/.test(e.g))) return;
      if (IDX && (!e.a || IDX[e.a] == null)) return;
      if (env.legHaut && (a.y * h < env.legHaut - 26 || a.y * h > h - env.legBas + 20)) return;
      var cle = IDX ? "i" + IDX[e.a] : e.bl ? "g" + A.Schema.nom(e.a) : e.a || ("p:" + (e.fr || e.n)), c = a.x * w < cx ? "g" : "d", o = par[cle] || (par[cle] = {});
      if (!o[c] || o[c].n < a.n) o[c] = {k: a.k, x: a.x * w, y: a.y * h, n: a.n, nom: IDX ? T(ET[IDX[e.a]].t) : e.bl ? A.Schema.nom(e.a) : nomCourt(e)};
    });
    var L = Object.keys(par).map(function(c){ var o = par[c]; o.n = Math.max(o.g ? o.g.n : 0, o.d ? o.d.n : 0); return o; }).sort(function(a, b){ return b.n - a.n; }).slice(0, max), ng = 0, nd = 0, out = [];
    L.filter(function(o){ return !(o.g && o.d); }).forEach(function(o){ if (o.g){ out.push(o.g); ng++; } else { out.push(o.d); nd++; } });
    L.filter(function(o){ return o.g && o.d; }).forEach(function(o){ var pg = o.g.n >= o.d.n * .3, pd = o.d.n >= o.g.n * .3, g = pg && pd ? ng <= nd : pg; if (g){ out.push(o.g); ng++; } else { out.push(o.d); nd++; } });
    return out;
  }
  /* Deux colonnes de part et d'autre du corps, noms sans chevauchement, trait horizontal puis oblique. */
  function disposer(L, w, h, opt){
    var cx = opt.cx, pas = opt.pas, bas = opt.bas, G = L.filter(function(l){ return l.x < cx; }), D = L.filter(function(l){ return l.x >= cx; });
    [G, D].forEach(function(col, ci){
      var haut = ci && opt.hautD ? opt.hautD : opt.haut;
      col.sort(function(a, b){ return a.y - b.y; });
      var n = col.length, i;
      for (i = 0; i < n; i++) col[i].ly = Math.max(col[i].y, haut, i ? col[i - 1].ly + pas : -1e9);
      if (n && col[n - 1].ly > bas){ col[n - 1].ly = bas; for (i = n - 2; i >= 0; i--) col[i].ly = Math.min(col[i].ly, col[i + 1].ly - pas); }
      for (var it = 0; it < 6; it++) for (i = 0; i < n; i++){ var lo = i ? col[i - 1].ly + pas : haut, hi = i < n - 1 ? col[i + 1].ly - pas : bas; if (lo <= hi) col[i].ly = Math.max(lo, Math.min(hi, col[i].y)); }
    });
    G.forEach(function(l){ l.g = true; l.lx = opt.xg; }); D.forEach(function(l){ l.g = false; l.lx = opt.xd; });
    return G.concat(D);
  }
  function tracerLegendes(){
    var w = cv.clientWidth, h = cv.clientHeight, ph = tel(), m = eng.etat.marge, cx = centreLeg(w), nu = !!env.nu;
    /* Les colonnes de noms passent sous les commandes du haut (vue et profondeur à gauche, région et outils à droite). */
    var LO = {cx: cx, pas: ph ? 24 : 25, haut: env.legHaut || (ph ? 74 : 96), hautD: env.legHaut || (ph ? 74 : 96), bas: h - (env.legBas || (ph ? 148 : 120)), xg: ph ? 34 : Math.max(m.l + 40, w / 2 - (env.legHaut ? 300 : 330)), xd: ph ? w - 8 : Math.min(w - m.r + 10, w / 2 + 330 + (m.l - m.r) / 2)};
    if (env.legOpt) Object.assign(LO, env.legOpt(w, h, ph));
    var L = disposer(listeLegendes(w, h, ph ? 8 : (nu ? 12 : 18)), w, h, LO);
    var svg = "", noms = "";
    L.sort(function(a, b){ return a.ly - b.ly; });
    L.forEach(function(l, i){
      var dy = l.ly - l.y, xe = l.g ? Math.max(l.lx + 6, l.x - Math.abs(dy)) : Math.min(l.lx - 6, l.x + Math.abs(dy)), xt = l.lx;
      svg += '<g style="--i:' + i + '"><path pathLength="1" d="M' + l.x.toFixed(1) + " " + l.y.toFixed(1) + "L" + xe.toFixed(1) + " " + l.ly.toFixed(1) + "H" + xt.toFixed(1) + '"/><circle cx="' + l.x.toFixed(1) + '" cy="' + l.y.toFixed(1) + '" r="2.6"/></g>';
      noms += '<button type="button" tabindex="-1" data-k="' + l.k + '" class="' + (l.g ? "g" : "d") + (ph ? " sur" : "") + '" style="--i:' + i + ";top:" + l.ly.toFixed(1) + "px;" + (ph ? (l.g ? "left:" + l.lx.toFixed(1) : "right:" + (w - l.lx).toFixed(1)) : (l.g ? "right:" + (w - l.lx + 5).toFixed(1) : "left:" + (l.lx + 5).toFixed(1))) + 'px">' + esc(l.nom) + "</button>";
    });
    elFil.setAttribute("viewBox", "0 0 " + w + " " + h); elFil.innerHTML = svg; elNoms.innerHTML = noms; root.classList.add("c3-lbl-on");
  }

  /* ---------- Introduction ----------
     Le corps sort du noir pendant un travelling lent qui part d'un léger décalage et s'arrête sur le cadrage final. */
  function jouerIntro(){
    if (!eng || env.reduit) return;
    intro = true; var c = eng.etat.cam, y1 = c.yaw, p1 = c.pitch, d1 = c.dist;
    eng.camVers({yaw: y1 - .32, pitch: p1 - .08, dist: d1 * 1.14}, 0); eng.camVers({yaw: y1, pitch: p1, dist: d1}, 2.4);
    tIntro.push(setTimeout(function(){ intro = false; legendes(); }, 2500));
  }
  function passerIntro(){
    if (!intro || !eng) return; intro = false;
    tIntro.forEach(clearTimeout); tIntro = [];
    eng.etat.camA = null; legendes();
  }

  /* ---------- Gestes ----------
     Glisser regarde autour de la vue, de ±25° dans tous les sens (pas de tour complet : on change de côté avec Face,
     Profil, Dos) ; pincer ou la molette rapprochent, dans des limites. Pas d'inertie : tout s'arrête au lâcher. */
  var ptr = {}, np = 0, glisse = false, x0 = 0, y0 = 0, pinch = 0, survolT = 0, ry = 0, rp = 0, bascule = false, my2 = 0;
  /* Résistance : libre jusqu'à 15°, puis de plus en plus dur (jusqu'à ~30°) ; au-delà de 52° de geste, la vue bascule. */
  var TRIG = 52 * Math.PI / 180;
  function mou(r){ var a = Math.abs(r), l0 = LIM * .6; return a <= l0 ? r : (r < 0 ? -1 : 1) * Math.min(LIM * 1.25, l0 + (a - l0) * .4); }
  function regarder(){ if (!eng || !st.base) return; var c = eng.etat.cam; eng.etat.camA = null; c.yaw = st.base.y + mou(ry); c.pitch = st.base.p + mou(rp); eng.redessiner(); }
  /* Cycle des vues autour de la région. Membre : dos, profil (côté extérieur), face, sans retour par l'intérieur (on ne
     bascule jamais de 180°). Tête, tronc, hanches, corps entier : tour complet (face, profil gauche, dos, profil droit). */
  function cycleVues(){
    var r = reg(), cs = cote(), E = [];
    if (r.lat){
      var sg = cs === "L" ? -1 : 1, f = r.v.face[0], pp = f + ang((r.v.profil[0] - f) * Math.PI / 180) * 180 / Math.PI, dd = pp + ang((r.v.dos[0] - pp) * Math.PI / 180) * 180 / Math.PI;
      E = [{v: "face", c: cs, y: f * sg}, {v: "profil", c: cs, y: pp * sg}, {v: "dos", c: cs, y: dd * sg}];
      return {lin: true, e: E.sort(function(a, b){ return a.y - b.y; })};
    }
    var c0 = cs;
    E = [{v: "face", c: c0}, {v: "profil", c: "R"}, {v: "dos", c: c0}, {v: "profil", c: "L"}].map(function(x){ x.y = ang(yawDe(r, x.v, x.c)) * 180 / Math.PI; return x; });
    return {lin: false, e: E.sort(function(a, b){ return a.y - b.y; })};
  }
  function voisineDe(sens){
    var C = cycleVues(), E = C.e, k = -1;
    E.forEach(function(x, j){ if (x.v === st.vue && (x.v !== "profil" || x.c === cote() || C.lin)) k = j; });
    if (k < 0) return null;
    var j = k + (sens > 0 ? 1 : -1);
    if (C.lin){ if (j < 0 || j >= E.length) return null; } else j = (j + E.length) % E.length;
    return E[j];
  }
  function voisine(sens){ var x = voisineDe(sens); if (x) setVue(x.v, x.c); return !!x; }
  /* Purge stricte des gestes (Safari iOS peut perdre la fin d'un doigt) : sans elle, un pointeur périmé laissait np ≥ 1,
     chaque toucher comptait comme un deuxième doigt (pincement) et n'atteignait jamais choisir(). */
  function purgerGestes(){ ptr = {}; np = 0; glisse = false; bascule = false; root.classList.remove("c3-glisse"); }
  cv.addEventListener("pointerdown", function(e){
    if (!eng) return; passerIntro();
    /* Premier doigt d'un nouveau geste : ce qui restait de l'ancien est périmé. */
    if (e.isPrimary && np) purgerGestes();
    ptr[e.pointerId] = {x: e.clientX, y: e.clientY}; np = Object.keys(ptr).length;
    try { cv.setPointerCapture(e.pointerId); } catch (er){}
    if (np === 1){ glisse = false; bascule = false; x0 = e.clientX; y0 = e.clientY; }
    if (np === 2){ var p = Object.keys(ptr).map(function(k){ return ptr[k]; }); pinch = Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y); my2 = (p[0].y + p[1].y) / 2; glisse = true; }
    elBulle.hidden = true;
    if (prof) prof.fermer(); if (zone) zone.fermer();
    });
  cv.addEventListener("pointermove", function(e){
    if (!eng) return;
    if (ptr[e.pointerId]){
      var p0 = ptr[e.pointerId]; ptr[e.pointerId] = {x: e.clientX, y: e.clientY};
      /* Deux doigts : pincer rapproche, glisser ensemble vers le haut ou le bas incline la vue. */
      if (np === 2){ var p = Object.keys(ptr).map(function(k){ return ptr[k]; }), d = Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y), m2 = (p[0].y + p[1].y) / 2; if (pinch > 0 && d > 0) zoom(pinch / d); pinch = d; rp += (m2 - my2) * .004; my2 = m2; regarder(); legendes(false); return; }
      if (!glisse && Math.hypot(e.clientX - x0, e.clientY - y0) > (e.pointerType === "touch" ? 12 : 6)){ glisse = true; legendes(false); root.classList.add("c3-glisse"); }
      if (glisse && !bascule){
        ry -= (e.clientX - p0.x) * .006; rp += (e.clientY - p0.y) * .005;
        regarder();
        if (!env.nu && !st.libre && Math.abs(ry) > TRIG && voisineDe(ry > 0 ? 1 : -1)){ bascule = true; voisine(ry > 0 ? 1 : -1); }
      }
      return;
    }
    if (e.pointerType !== "mouse") return;
    var r = cv.getBoundingClientRect(), mx = e.clientX - r.left, my = e.clientY - r.top;
    clearTimeout(survolT); survolT = setTimeout(function(){
      if (mort || !eng) return; var k = eng.viser(mx, my);
      cv.style.cursor = k >= 0 ? "pointer" : "grab";
      if (k >= 0){ elBulle.textContent = nomPiece(eng.els[k]); elBulle.hidden = false; elBulle.style.left = Math.min(root.clientWidth - 12, mx + 14) + "px"; elBulle.style.top = (my + 16) + "px"; } else elBulle.hidden = true;
    }, 40);
  });
  function fin(e){
    if (!ptr[e.pointerId]) return; delete ptr[e.pointerId]; np = Object.keys(ptr).length;
    root.classList.remove("c3-glisse");
    if (np) return;
    if (!glisse && eng){ var r = cv.getBoundingClientRect(), k = eng.viser(e.clientX - r.left, e.clientY - r.top); choisir(k, eng.normaleVisee()); }
    else if (eng){ eng.etat.vyaw = 0; legendes(); }
    glisse = false;
  }
  /* Glisser sur le bouton des vues fait passer à la vue voisine, comme la barre du bas pour les parties. */
  (function(){
    var d0 = null;
    elVue.addEventListener("pointerdown", function(e){ d0 = {x: e.clientX, id: e.pointerId, fait: false}; });
    elVue.addEventListener("pointermove", function(e){
      if (!d0 || d0.fait || e.pointerId !== d0.id) return;
      var dx = e.clientX - d0.x; if (Math.abs(dx) < 26) return;
      d0.fait = true; elVue.dataset.glisse = "1"; voisine(dx < 0 ? 1 : -1);
    });
    var fin0 = function(){ d0 = null; setTimeout(function(){ delete elVue.dataset.glisse; }, 0); };
    elVue.addEventListener("pointerup", fin0); elVue.addEventListener("pointercancel", fin0);
  })();
  /* Geste repris par la page (le navigateur a cru à un défilement) : si le doigt n'a presque pas bougé et s'est levé
     vite, c'était un toucher ; on le désigne au lever du doigt. */
  var tap = null;
  function annule(e){ if (!ptr[e.pointerId]) return; delete ptr[e.pointerId]; np = Object.keys(ptr).length; root.classList.remove("c3-glisse"); if (!np){ if (!glisse && e.pointerType === "touch") tap = {t: Date.now()}; glisse = false; legendes(); } }
  cv.addEventListener("touchstart", function(e){ tap = null; if (e.touches.length === 1) cv._t0 = {x: e.touches[0].clientX, y: e.touches[0].clientY, t: Date.now()}; }, {passive: true});
  cv.addEventListener("touchend", function(e){
    var t0 = cv._t0, c = e.changedTouches[0]; if (!tap || !t0 || !c || !eng) { tap = null; return; }
    tap = null;
    if (Math.hypot(c.clientX - t0.x, c.clientY - t0.y) > 12 || Date.now() - t0.t > 600) return;
    var r = cv.getBoundingClientRect(), k = eng.viser(c.clientX - r.left, c.clientY - r.top); choisir(k, eng.normaleVisee());
  }, {passive: true});
  cv.addEventListener("pointerup", fin); cv.addEventListener("pointercancel", annule);
  /* Vérité du système : plus aucun doigt sur l'écran, plus aucun pointeur actif. Si le doigt s'est levé sans que son
     pointeur le dise et que c'était un toucher (un seul doigt, moins de 12 px, bref), il est désigné ici. */
  function finDoigts(e){
    if (mort || (e.touches && e.touches.length) || !np) return;
    var c = e.changedTouches && e.changedTouches[0], t0 = cv._t0, r = cv.getBoundingClientRect();
    var toucher = e.type === "touchend" && !glisse && np === 1 && c && t0 && eng && Math.hypot(c.clientX - t0.x, c.clientY - t0.y) <= 12 && Date.now() - t0.t < 600 && c.clientX >= r.left && c.clientX <= r.right && c.clientY >= r.top && c.clientY <= r.bottom;
    purgerGestes();
    if (toucher){ var k = eng.viser(c.clientX - r.left, c.clientY - r.top); choisir(k, eng.normaleVisee()); } else legendes();
  }
  function perte(){ if (np){ purgerGestes(); legendes(); } }
  function masque(){ if (document.hidden) perte(); }
  document.addEventListener("touchend", finDoigts, {passive: true, capture: true}); document.addEventListener("touchcancel", finDoigts, {passive: true, capture: true});
  window.addEventListener("blur", perte); document.addEventListener("visibilitychange", masque);
  cv.addEventListener("pointerleave", function(){ clearTimeout(survolT); elBulle.hidden = true; });
  /* Molette : la page défile ; avec Ctrl (ou le pincement du pavé tactile), le corps se rapproche. */
  cv.addEventListener("wheel", function(e){ if (!eng || !e.ctrlKey) return; e.preventDefault(); passerIntro(); zoom(Math.exp(Math.max(-60, Math.min(60, e.deltaY)) * .006)); legendes(false); legendes(); }, {passive: false});
  root.addEventListener("click", function(e){
    var b = e.target.closest("button"); if (!b || !root.contains(b) || b.closest(".echelle, .regions")) return;
    if (b.dataset.vue && elVue.dataset.glisse) return;
    if (b.dataset.vue){
      /* Repliées, les vues ne montrent que l'active : la toucher déplie les deux autres. */
      setVue(b.dataset.vue, st.cote);
    }
    else if (b.dataset.z){ var z = +b.dataset.z; if (z) zoom(z > 0 ? 1 / 1.25 : 1.25); else cadrage(env.reduit ? 0 : .8); legendes(false); legendes(); }
    else if (b.dataset.o === "lbl"){ st.lbl = !st.lbl; syncUI(); legendes(); if (!tel()) cadrage(env.reduit ? 0 : .9); }
    else if (b.dataset.o === "grp") setGroupes(!st.grp);
    else if (b.dataset.o === "print"){ if (env.imprimer) env.imprimer(api); }
    else if (b.classList.contains("c3-x")) fermerFiche();
    else if (b.dataset.fiche){ cacherMsg(); env.fiche(b.dataset.fiche); }
    else if (b.hasAttribute("data-isoler")) isoler();
    else if (b.dataset.k) choisir(+b.dataset.k);
    else if (b.hasAttribute("data-retry")) demarrer();
  });
  /* Clavier, quand la scène a le focus : couches (haut, bas), vues (gauche, droite). */
  root.addEventListener("keydown", function(e){
    if (e.target.closest("button, select, input")) return;
    if (e.key === "ArrowUp"){ setCouche(st.c - 1); e.preventDefault(); e.stopPropagation(); } else if (e.key === "ArrowDown"){ setCouche(st.c + 1); e.preventDefault(); e.stopPropagation(); }
    else if (e.key === "ArrowLeft" || e.key === "ArrowRight"){ voisine(e.key === "ArrowRight" ? 1 : -1); e.preventDefault(); e.stopPropagation(); }
  });
  var roT = 0;
  function taille(){ clearTimeout(roT); roT = setTimeout(function(){ if (!eng || mort) return; cadrage(0); eng.redessiner(); legendes(); }, 90); }
  window.addEventListener("resize", taille);
  var RO = window.ResizeObserver ? new ResizeObserver(taille) : null; if (RO) RO.observe(root);

  /* ---------- Démarrage ---------- */
  function message(txt, retry){ elEtat.hidden = false; elEtat.firstChild.innerHTML = esc(txt) + (retry ? ' <button type="button" class="linkish" data-retry>' + esc(T("Réessayer")) + "</button>" : ""); }
  function demarrer(){
    message(T("Chargement du corps en 3D…"));
    charger(env.urls).then(function(d){
      if (mort) return;
      if (FEM) d = A.feminiser(d); d = A.C3D.doigts(d); if (A.fusion && A.blocs) d = A.fusion(d, FEM ? A.blocsF() : A.blocs());
      try { eng = A.C3D.creer(cv, d, {couche: st.c, style: st.rendu, capture: false, transparent: !!env.transparent, exclure: exclure, surImage: function(actif){ if (!actif) repos(); }}); }
      catch (e){ message(T("Ce navigateur n'affiche pas la 3D (WebGL 2 indisponible). La carte du corps reste disponible."), false); if (env.erreur) env.erreur(); return; }
      elEtat.hidden = true; api.eng = eng;
      fCourant = filtre(); eng.filtre(fCourant, 0); eng.zone(null, 0, 0); eng.poser(st.pose && poseNom() ? qPoseM(poseNom(), st.libre ? "R" : cote()) : null, 0); cadrage(0); fantome(); teintes(); st.pret = true;
      teintes(); syncUI();
      if (!env.sansIntro && !st.r) jouerIntro();
      if (env.pret) env.pret(api);
    }).catch(function(e){
      if (mort) return;
      message(e && e.message === "gzip" ? T("Ce navigateur est trop ancien pour lire le corps en 3D.") : T("Le corps en 3D n'a pas pu être chargé (connexion ?)."), true);
      if (env.erreur) env.erreur();
    });
  }
  /* Structures d'une région (sa couche et plus profond), pour la rubrique sous la scène. */
  function structures(id){
    if (!eng) return [];
    var ks = REGK[id != null ? id : st.r], vu = {}, out = [];
    eng.els.forEach(function(e){ if (e.c !== 1 || !e.a || e.ex || e.l < st.c || vu[e.a]) return; if (ks && ks.indexOf(e.r0) < 0) return; vu[e.a] = 1; out.push({id: e.a, l: e.l, n: e.g || 0}); });
    return out.sort(function(a, b){ return a.l - b.l || b.n - a.n; });
  }
  var api = {
    eng: null, etat: st, racine: root, REG: REG, COUCHES: COUCHES, VUES: VUES,
    couche: setCouche, region: setRegion, rendu: setRendu, groupes: setGroupes,
    /* Plan libre : {c, bb, yaw, pitch, k, pose, zone, etiq} ; etiq limite les légendes à une liste de structures. */
    plan: function(o, net){
      st.libre = {bb: o.bb, yaw: o.yaw, pitch: o.pitch, k: o.k, pose: o.pose, zone: o.zone}; st.etiq = o.etiq || null; st.r = "";
      if (o.lbl != null) st.lbl = !!o.lbl;
      if (o.c && o.c !== st.c){ st.c = o.c; if (eng) eng.couche(o.c, 0); }
      fermerFiche(); appliquer(!net); syncUI();
    },
    suspendre: function(on){ if (eng){ if (on) eng.veille(); else eng.reveil(); } if (on) legendes(false); else legendes(); },
    respirer: function(amp){ if (eng) eng.flotter(env.reduit ? 0 : amp); },
    /* La fiche a été fermée ailleurs (croix, voile) : on relâche la mise en avant. */
    lacher: function(){ fermerFiche(); if (eng && !st.libre && !env.nu) setTimeout(function(){ if (eng) cadrage(env.reduit ? 0 : .9); }, 380); },
    /* Recadrer la vue en cours (la fiche s'est ouverte ou fermée). */
    recadrer: function(){ if (eng && !st.libre && !env.nu){ cadrage(env.reduit ? 0 : .9); legendes(); } },
    /* Vue : « face », « profil », « dos » (ou un angle, pour les anciens liens). */
    vue: function(v){ if (typeof v === "number") v = v >= 135 ? "dos" : v >= 45 ? "profil" : "face"; setVue(v); },
    legendes: function(v){ st.lbl = !!v; syncUI(); legendes(); },
    /* Légendes limitées à une liste de structures [{ids, t}] (null : aucune). */
    etiquettes: function(items){ st.etiq = items || null; st.lbl = !!items; legendes(); },
    /* Exercice : couleurs par rôle (P, S, T) ; null rend les couleurs habituelles. Cadre la région du premier muscle
       principal, vu du côté où il se trouve. */
    /* Mise en avant d'une structure (null : aucune), sans changer la vue. */
    surligner: function(id, estomper){ if (eng) eng.selection(id ? function(x){ return x.a === id; } : null, !!estomper); },
    roles: function(m, cadrer){
      st.roles = m || null; teintes();
      if (m && cadrer && eng){
        var p = Object.keys(m).filter(function(k){ return m[k] === "P"; })[0], best = null;
        eng.els.forEach(function(e){ if (e.a === p && !e.ex && (!best || (e.s === "R" && best.s !== "R") || e.i[1] > best.i[1])) best = e; });
        if (best){ var id = R0[best.r0]; if (REGI[id]){ st.r = id; st.cote = REGI[id].lat && best.s === "L" ? "L" : "R"; st.vue = best.o[2] < -.02 ? "dos" : "face"; st.libre = null; if (st.c > best.l){ st.c = best.l; eng.couche(st.c, 0); } appliquer(true); } }
      }
      syncUI();
    },
    choisirId: function(id){ if (!eng) return; var k = -1, best = -1; eng.els.forEach(function(e, i){ if (e.a === id && !e.ex && (e.i[1] > best || (k >= 0 && e.s === "R" && eng.els[k].s !== "R"))){ best = e.i[1]; k = i; } }); if (k >= 0){
        var e = eng.els[k]; if (st.c > e.l) setCouche(e.l);
        var rid = R0[e.r0]; if (REGI[rid]){ st.r = rid; st.cote = REGI[rid].lat && e.s === "L" ? "L" : "R"; st.vue = e.o[2] < -.02 ? "dos" : "face"; st.libre = null; appliquer(true); }
        choisir(k);
      } return k >= 0; },
    structures: structures,
    qPose: function(n, c){ return qPoseM(n, c || "R"); },
    feminin: FEM,
    listeDe: listeDe, disposer: disposer, reg: reg, cadre: cadre, cadrage: cadrage, theme: theme, nomPiece: nomPiece,
    pause: function(){ legendes(false); }, reprise: function(){ if (eng){ cadrage(0); eng.redessiner(); legendes(); } },
    detruire: function(){ mort = true; document.removeEventListener("touchend", finDoigts, true); document.removeEventListener("touchcancel", finDoigts, true); window.removeEventListener("blur", perte); document.removeEventListener("visibilitychange", masque); if (zone) zone.fermer(); tIntro.forEach(clearTimeout); clearTimeout(tRegion); clearTimeout(lblT); clearTimeout(survolT); window.removeEventListener("resize", taille); if (RO) RO.disconnect(); if (prof) prof.fermer(); if (eng) eng.detruire(); eng = null; }
  };
  syncUI(); demarrer();
  return api;
}
A.Vue3D = {monter: monter, COUCHES: COUCHES, REG: REG, RENDUS: RENDUS, POSES: POSES, charger: charger, exclure: exclure, qPose: qPose, qDeg: qDeg};
})();
