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

/* ---------- La vue ----------
   env : T, esc, nom(id) → {fr, la}, etat, surEtat(e), marges(W, H), jour, feminin, reduit, urls, groupe(id), fiche(id), ficheOuverte(), fermer(), pret(api), erreur().
   env.plat : planche 2D. Même corps, mêmes coupes, mêmes règles, mais presque sans perspective, dans une seule pose, de face, de profil ou de dos, sans
   tourner autour ; la vue d'ensemble montre les trois côte à côte sur grand écran. */
function monter(host, env){
  var FEM = !!env.feminin, PLAT = !!env.plat, esc = env.esc, T = env.T || function(x){ return x; }, st = Object.assign({c: 1, r: "", vue: "face", cote: "R", rendu: "detail", lbl: false, grp: true, reste: false, precis: true, sel: null}, env.etat || {});
  if (!COUCHES[st.c - 1]) st.c = 1; if (!REGI[st.r]) st.r = ""; if (!VUES.some(function(v){ return v[0] === st.vue; })) st.vue = "face"; st.sel = null;
  var eng = null, mort = false, intro = false, tIntro = 0;
  host.innerHTML = '<div class="c3' + (PLAT ? " c3-plat" : "") + '"><canvas class="c3-cv" role="img" aria-label="' + esc(PLAT ? "Planche du corps" : "Corps humain en trois dimensions") + '" tabindex="0"></canvas>' + (PLAT ? '<canvas class="c3-ens" aria-hidden="true"></canvas>' : "") +
    '<svg class="c3-fil" aria-hidden="true"></svg><div class="c3-noms"></div><div class="c3-prof"></div>' +
    (PLAT ? '<div class="c3-zoom-b" aria-label="Zoom"><button type="button" data-z="in" aria-label="Zoomer">' + IC.plus + '</button><button type="button" data-z="out" aria-label="Dézoomer">' + IC.moins + '</button><button type="button" data-z="fit" aria-label="Recadrer">' + IC.cadre + "</button></div>" : "") +
    '<div class="c3-bas"><div class="c3-msg" hidden aria-live="polite"></div><div class="c3-prof2"></div><div class="mots c3-outils"><button type="button" data-o="reste" data-x="reste" aria-pressed="false" hidden>Garder le reste</button>' + (PLAT ? '<button type="button" data-o="dessous" data-x="dessous" aria-pressed="false">Dessous</button><button type="button" data-o="precis" data-x="precision" aria-pressed="true">Précis</button>' : '<button type="button" data-o="lbl" data-x="noms" aria-pressed="false">Noms</button>') + '<button type="button" data-o="grp" data-x="groupes" aria-pressed="false">Couleurs</button></div></div>' +
    '<div class="c3-bulle" hidden></div><div class="c3-etat"><p></p></div></div>';
  var root = host.firstChild, q = function(s){ return root.querySelector(s); }, cv = q(".c3-cv"), ens = q(".c3-ens"), elBulle = q(".c3-bulle"), elEtat = q(".c3-etat"), elFil = q(".c3-fil"), elNoms = q(".c3-noms"), elMsg = q(".c3-msg"), prof = null;
  function tel(){ return root.clientWidth < 760; }
  function R_(){ return REGI[st.r] || REG[0]; }
  function cote(){ return st.cote === "L" ? "L" : "R"; }
  function nomExact(e, courtMode){
    if (!e) return "";
    if (e.a && A.U && A.U.nomComplet){
      if (PLAT && !st.precis && e.bl) return A.Schema.nom(e.a) || nomCourt(e);
      return A.U.nomComplet(e.a, !!courtMode);
    }
    var o = e.bl && e.a ? A.Schema.nom(e.a) : ""; return o || nomCourt(e);
  }
  function nomPiece(e){ return nomExact(e, false) + (e.s ? e.s === "L" ? ", côté gauche" : ", côté droit" : ""); }
  function nomCourt(e){ if (e.a){ var o = env.nom(e.a); if (o) return o.fr; } return e.fr || e.n; }
  function blanc(e){ return e.bl && (!e.a || /^(bassin|cou|os)$/.test(e.g)); }

  /* ---------- Interface ---------- */
  var debout = !tel() && root.clientWidth > 0; root.classList.toggle("c3-couche", !debout);
  if (A.Curseur) prof = A.Curseur.regle(q(debout ? ".c3-prof" : ".c3-prof2"), {debout: debout, min: 1, max: 7, pas: 1, val: st.c, nom: "Couches, de la surface à l'os", bulle: "toujours", x: "couches", dire: function(v){ return NOMC[v - 1]; }, sur: function(v){ setCouche(v); }});
  function presse(o, on){ var b = q('[data-o="' + o + '"]'); if (b) b.setAttribute("aria-pressed", on ? "true" : "false"); }
  function syncUI(){
    root.dataset.region = st.r; root.classList.toggle("c3-zoom", !!st.r); root.classList.toggle("c3-reste", !!st.r && !!st.reste); q('[data-o="reste"]').hidden = !st.r;
    presse("lbl", st.lbl); presse("grp", st.grp); presse("reste", st.reste); presse("dessous", st.c > 1); presse("precis", st.precis); if (prof && prof.val() !== st.c) prof.val(st.c);
    if (env.surEtat) env.surEtat({c: st.c, r: st.r, vue: st.vue, cote: st.cote, lbl: st.lbl, grp: st.grp, precis: st.precis, sel: st.sel});
  }
  function marges(){ var m = env.marges(root.clientWidth, root.clientHeight, st); return m; }

  /* ---------- Cadrage ---------- */
  function poseDe(v, cs){ return qPose(PLAT ? "planche" : (R_().v[v] || R_().v.face)[2], cs || cote(), FEM); }
  function yawDe(r, v, cs){ var y = PLAT ? {face: 0, profil: -90, dos: 180}[v] : (r.v[v] || r.v.face)[0]; return y * (cs === "L" ? -1 : 1) * Math.PI / 180; }
  function pitchDe(r, v){ return PLAT ? 0 : (r.v[v] || r.v.face)[1] * Math.PI / 180; }
  function ang(a){ return ((a + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI; }
  function meme(e){ return e.a ? function(x){ return x.a === e.a && x.s === e.s && !!x.bl === !!e.bl; } : function(x){ return x === e; }; }
  /* La place de chaque vue dans la vue d'ensemble : trois colonnes sur grand écran, une seule sinon. */
  function trois(){ return PLAT && !tel() && !st.r; }
  var PART = [0, .37, .63, 1];
  function place(i, m){ var W = root.clientWidth, w = W - m.l - m.r; return {l: m.l + w * PART[i], r: W - m.l - w * PART[i + 1], t: m.t, b: m.b}; }
  function colonne(x){ var m = marges(), f = (x - m.l) / (root.clientWidth - m.l - m.r); return f < PART[1] ? 0 : f < PART[2] ? 1 : 2; }
  function cadrage(duree){
    if (!eng) return; var r = R_(), cs = cote(), yaw = yawDe(r, st.vue, cs), pit = pitchDe(r, st.vue), pose = poseDe(st.vue), m = marges(), mg = trois() ? place(ORDRE.indexOf(st.vue), m) : m, dy = 0, L, c, es = st.sel != null && st.r ? eng.els[st.sel] : null;
    /* L'angle s'ouvre vers le muscle touché : assez pour le voir de plein front, pas assez pour perdre la région. */
    if (es && !PLAT){ var n = eng.orientation(pose, meme(es)); if (n && Math.hypot(n[0], n[2]) > .25) dy = Math.max(-.5, Math.min(.5, ang(Math.atan2(n[0], n[2]) - yaw) * .6)); if (n) pit = Math.max(-.35, Math.min(.42, pit + Math.max(-.2, Math.min(.2, n[1] * .22)))); }
    yaw += dy; L = A.Coupes(eng.meta, st.r, cs, yaw); eng.marges(mg);
    c = eng.cadreCoupe(L, pose, yaw, pit, (r.id ? 1.05 : 1.0), mg); if (!c) return;
    if (es){ var z = eng.cadreCoupe(L, pose, yaw, pit, 1.05, mg, meme(es)); if (z){ lum.c = [z.tx, z.ty, z.tz]; if (!PLAT){ ["tx", "ty", "tz"].forEach(function(p){ c[p] += (z[p] - c[p]) * .22; }); c.dist *= .95; } } }
    /* Le reste gardé : la caméra recule jusqu'à montrer le corps entier, posé de même ; rien ne passe sous le titre ni sous les commandes. */
    if (st.reste && st.r){ c = eng.cadreCoupe([], pose, yaw, pit, 1.0, mg); if (!c) return; }
    eng.viserCam(c, duree); eng.limites({z: [st.r ? .35 : .22, st.r ? 1.3 : 1.12]}); eng.coupes(st.reste ? [] : L, duree); st.base = {y: c.yaw, p: c.pitch}; ry = rp = 0;
    if (!PLAT) lumiere(es ? .34 : r.id && !st.reste ? .62 : 1.35, es ? lum.c : [c.tx, c.ty, c.tz]);
  }
  /* La lumière (3D) : une clé franche en haut à gauche, un débouchage sourd, un contre-jour ; elle suit la caméra. Un muscle choisi attire la tache de
     lumière : le reste s'assombrit autour de lui. */
  var lum = {r: 0, t: 1.35, c: [0, .86, 0], b: [0, .86, 0], ts: 0};
  function lampe(){ var J = env.jour, P = st.c > 1; eng.cine(J ? {k: [-.55, .66, .50], f: [.8, -.05, .5], r: [.8, .3, -.5], kI: 1.12, fI: .60, rI: 0, seuil: -.12, teinte: 1, grain: .10, contour: 1, noir: [.09, .07, .07], rayon: 0} : {k: [-.58, .64, .50], f: [.8, -.02, .55], r: [.8, .3, -.5], kI: 1.2, fI: P ? .62 : .46, rI: .95, seuil: P ? -.06 : 0, teinte: .55, grain: .18, contour: 0, noir: [.012, .008, .010], rayon: lum.r, doux: .62, centre: lum.b.slice()}); }
  function lumiere(t, c){ lum.t = t; lum.c = c.slice(); lum.ts = performance.now(); if (env.reduit){ lum.r = t; lum.b = c.slice(); } lampe(); }
  function eclairer(){
    if (PLAT || !eng || env.jour) return false;
    var now = performance.now(), dt = lum.ts ? Math.min(.06, Math.max(.008, (now - lum.ts) / 1000)) : .016; lum.ts = now;
    var k = 1 - Math.exp(-dt * 12), d = lum.t - lum.r, m = Math.abs(d) > .004;
    if (m) lum.r += d * k; else lum.r = lum.t;
    for (var i = 0; i < 3; i++){ var e = lum.c[i] - lum.b[i]; if (Math.abs(e) > .002){ lum.b[i] += e * k; m = true; } else lum.b[i] = lum.c[i]; }
    if (!m){ lum.ts = 0; return false; }
    var C = eng.etat.ci; if (C){ C.rayon = lum.r; C.centre = lum.b.slice(); eng.etat.direct = true; eng.redessiner(); }
    return true;
  }
  /* Un seul mouvement fluide : 0,75 s en 3D (au lieu de 1,7 s qui figeait la main), 0,85 s en planche. */
  function duree(){ return env.reduit ? 0 : PLAT ? .85 : .75; }
  function appliquer(anim){ if (!eng) return; var d = anim ? duree() : 0; if (PLAT) montrerEns(false); eng.poser(poseDe(st.vue), d); cadrage(d); teintes(); legendes(); syncUI(); if (trois()){ clearTimeout(tEns); tEns = setTimeout(function(){ if (!mort && trois()){ dessinerEns(); montrerEns(true); legendes(); } }, d * 1000 + 40); } }
  var MEMBRE = /^(avantbras_main|cuisse_genou|jambe_pied)$/;
  /* La dernière couche ne garde que l'axe du corps : un membre n'y a plus rien à montrer, le corps entier revient. */
  function setCouche(n){ n = Math.max(1, Math.min(7, n)); if (n === st.c) return; st.c = n; if (n === 7 && MEMBRE.test(st.r)) setRegion(""); if (eng){ eng.couche(n, 0, !env.reduit); if (!PLAT) lampe(); } teintes(); legendes(); syncUI(); redEns(); }
  /* La vue du corps entier est gardée en entrant dans une région, et rendue en sortant. */
  function noter(){ if (!st.r) st.v0 = {v: st.vue, c: st.cote}; }
  function setRegion(id, cs){ id = id === "torse" || id === "dos" ? "buste" : id; if (!REGI[id]) id = ""; if (id === st.r && (!cs || cs === st.cote)) return; if (st.c === 7 && MEMBRE.test(id)){ st.c = 6; if (eng) eng.couche(6, 0); } noter(); st.r = id; st.cote = cs || "R"; if (!id){ var v0 = st.v0 || {v: "face", c: "R"}; st.vue = v0.v; st.cote = v0.c; st.sel = null; msg(null); } else if (st.sel != null){ st.sel = null; msg(null); } appliquer(true); }
  function setVue(v, cs){ cs = cs || st.cote; if (v === st.vue && cs === st.cote) return; st.vue = v; st.cote = cs; appliquer(true); }
  function setReste(on){ st.reste = !!on; if (eng) cadrage(env.reduit ? 0 : 1.1); legendes(); syncUI(); }

  /* ---------- Vue d'ensemble (planche) : trois figures posées sur une même feuille ---------- */
  var ORDRE = ["face", "profil", "dos"], tEns = 0, posee = false;
  function camEns(i){ var m = marges(), mg = place(i, m), yaw = yawDe(REG[0], ORDRE[i], "R"), c; eng.marges(mg); c = eng.cadreCoupe([], qPose("planche", "R", FEM), yaw, 0, 1, mg); eng.viserCam(c, 0); return c; }
  function dessinerEns(){
    if (!eng || !ens) return; var W = root.clientWidth, H = root.clientHeight, m = marges(), x = ens.getContext("2d"), a = eng.etat.bouge; eng.coupes([], 0); eng.poser(qPose("planche", "R", FEM), 0); eng.etat.bouge = false;
    ORDRE.forEach(function(v, i){ var b = place(i, m); camEns(i); eng.etat.bande = [b.l, W - b.l - b.r]; eng.rendreMaintenant(); if (!i){ ens.width = cv.width; ens.height = cv.height; } var k = cv.width / W, g = place(i, m), sx = Math.round(g.l * k), sw = Math.round((W - g.l - g.r) * k); x.drawImage(cv, sx, 0, sw, cv.height, sx, 0, sw, cv.height); });
    camEns(ORDRE.indexOf(st.vue)); eng.etat.bouge = a; eng.etat.bande = root.classList.contains("c3-trois") ? [0, 1] : null; posee = true;
  }
  function montrerEns(on){ if (!ens) return; root.classList.toggle("c3-trois", !!on); if (eng) eng.etat.bande = on ? [0, 1] : null; if (!on) clearTimeout(tEns); }
  function redEns(){ if (posee && trois() && root.classList.contains("c3-trois")){ dessinerEns(); legendes(); } }

  /* ---------- Couleurs ---------- */
  var GK = null, GCOL, GPAL; function gammes(){ if (GK) return; GK = Object.keys(A.Rendus.groupes); GCOL = GK.map(function(k){ return A.Rendus.groupes[k]; }); GPAL = GCOL.map(function(c){ return melange(c, env.jour ? "#f1ece8" : "#e9e1db", .70); }); }
  function melange(a, b, t){ a = hexRgb(a); b = hexRgb(b); return "#" + a.map(function(v, i){ var x = Math.round((v + (b[i] - v) * t) * 255); return (x < 16 ? "0" : "") + x.toString(16); }).join(""); }
  function teintes(){
    if (!eng) return; gammes(); var es = st.sel != null ? eng.els[st.sel] : null, F = A.Rendus.fondGroupes(), DE = A.Schema.DE, ch = es && es.a ? DE[es.a] : null, N = env.jour ? ["#ffffff", "#ddd5d1"] : ["#f8f1ec", "#d3c4bb"], R = ["#ff2a1c", "#c4150b"], pale = {};
    /* Un muscle choisi prend le rouge ; les autres gardent leur couleur, à peine, comme lavée. */
    function lave(g){ var c = F(g); if (!c) return N; return pale[g] || (pale[g] = [melange(c[0], N[0], .66), melange(c[1], N[1], .55)]); }
    eng.palette({jour: !!env.jour, fond: function(g){ if (es && ch && (g === ch || ch === "trap_h" && g === "trap_f" || ch === "trap_m" && g === "rhomb")) return R; return st.grp ? (es ? lave(g) : F(g)) : null; }});
    eng.detail({jour: !!env.jour, sel: es && es.a ? function(e){ return e.a === es.a; } : es && !es.bl ? function(e){ return e === es; } : null, doux: st.grp, grp: st.grp ? function(e){ var g = e.a && A.Rendus.groupeDe[e.a]; return g ? GK.indexOf(g) : 17; } : null, gcol: (es ? GPAL : GCOL).concat([env.jour ? "#d9cfca" : "#8b7f7a"])});
    eng.etat.modele = PLAT ? 1 : 0; eng.redessiner();
  }

  /* ---------- Toucher ----------
     Un muscle touché : la vue vole vers sa région, sous l'angle où il se lit le mieux. Son nom s'affiche, sa fiche reste à portée ;
     elle ne s'ouvre pas, sauf si une fiche est déjà ouverte : elle passe alors au nouveau muscle. */
  var FORCE = {tibial_anterieur: "face", grand_dorsal: "dos", pec_clav: "face", pec_stern: "face", pec_abd: "face", petit_pectoral: "face", droit_abdomen: "face", sartorius: "face", trap_sup: "dos", scm: "face"};
  function vueDe(e, id, cs){
    if (e.a && FORCE[e.a]) return FORCE[e.a]; var r = REGI[id], best = null;
    VUES.forEach(function(v){ var n = eng.orientation(qPose(PLAT ? "planche" : r.v[v[0]][2], cs, FEM), meme(e)), d; if (!n || Math.hypot(n[0], n[2]) < .12) return; d = Math.abs(ang(Math.atan2(n[0], n[2]) - yawDe(r, v[0], cs))) + (v[0] === st.vue ? -.18 : v[0] === "profil" ? .16 : 0); if (!best || d < best.d) best = {v: v[0], d: d}; });
    return best ? best.v : st.vue;
  }
  function voisin(x, y){ var b = null, bd = 1e9; eng.els.forEach(function(e, k){ if (!eng.etat.a[k] || !e.a || blanc(e)) return; var p = eng.projeter(k); if (!p) return; var d = Math.hypot(p.x - x, p.y - y); if (d < bd){ bd = d; b = e; } }); return b; }
  function allerVers(e, x, y){
    var p = e; if (e.bl && !e.a && !/^(main|pied|tete|cheveux)$/.test(e.g)) p = voisin(x, y) || e;
    var id = p.g === "tete" || p.g === "cheveux" ? "tete_cou" : p.g === "main" ? "avantbras_main" : p.g === "pied" ? "jambe_pied" : p.a && /^(pec_|trap_|grand_dorsal|grand_rond|rhomb|sous_epineux|dentele)/.test(p.a) && !(p.a === "trap_sup" && st.r === "tete_cou") ? "buste" : R0[p.r0]; if (!REGI[id]) return false;
    if (st.r && st.r !== id && st.sel == null && p !== e) id = st.r; var r = REGI[id], cs = r.lat ? p.s || (p.o && p.o[0] > 0 ? "L" : "R") : id === st.r ? st.cote : "R", v = p.a ? vueDe(p, id, cs) : st.vue; if (v === "profil" && p.s) cs = p.s;
    noter(); st.r = id; st.vue = v; st.cote = cs; return true;
  }
  function msg(e){
    if (!e || blanc(e) && !/^(tete|main|pied|cheveux)$/.test(e.g)){ elMsg.hidden = true; return; } var n = nomExact(e, false);
    elMsg.innerHTML = '<span class="c3-msg-n">' + esc(n) + "</span>" + (e.a && e.c === 1 && env.fiche ? '<button type="button" class="ll c3-msg-b" data-fiche="' + esc(e.a) + '" data-x="fiche">Voir la fiche</button>' : ""); elMsg.hidden = false; elMsg.classList.remove("entre"); void elMsg.offsetWidth; elMsg.classList.add("entre");
  }
  function choisir(k, x, y){
    if (!eng) return; if (k < 0){ if (env.quiz && env.quiz(null, api)) return; vide(); return; }
    var e = eng.els[k]; if (env.quiz && env.quiz(e, api)) return;
    allerVers(e, x, y); st.sel = e.a && !blanc(e) || !e.bl ? k : null; appliquer(true); msg(e);
    if (e.a && env.ficheOuverte && env.ficheOuverte()) env.fiche(e.a);
  }
  /* Toucher le vide : la fiche se ferme, le muscle reprend sa couleur ; encore une fois, le corps entier revient. */
  function vide(){ if (env.ficheOuverte && env.ficheOuverte()){ env.fermer(); return; } if (st.sel != null){ st.sel = null; msg(null); teintes(); cadrage(env.reduit ? 0 : 1); legendes(); syncUI(); return; } if (st.r) setRegion(""); }
  function lacher(){ if (st.sel == null) return; st.sel = null; msg(null); teintes(); legendes(); if (st.r) cadrage(env.reduit ? 0 : 1); }

  /* ---------- Noms ----------
     Un point sur la pièce, un trait fin, le nom au bord. Les noms se répartissent des deux côtés de la figure, sur une à trois lignes, sans jamais se toucher
     ni sortir de l'écran ; ils s'effacent dès que la scène bouge et se retracent au repos. */
  var lblT = 0, lblDu = false, mes = document.createElement("canvas").getContext("2d");
  function legendes(montrer){ clearTimeout(lblT); root.classList.remove("c3-lbl-on"); lblDu = false; if (!st.lbl || !eng || montrer === false) return; lblDu = true; eng.redessiner(); }
  function repos(){ if (!lblDu || mort || !st.lbl || intro) return; lblDu = false; clearTimeout(lblT); lblT = setTimeout(function(){ if (mort || !st.lbl || !eng) return; if (eng.actif() && Math.abs(lum.t - lum.r) > .05){ lblDu = true; return; } tracer(); }, 90); }
  function court(n){ return n.replace(/ \(.*?\)| du carpe| de la main$| du doigt$/g, "").replace(/ brachial, chef /, ", ").replace("Pectoral majeur claviculaire", "Haut du pectoral").replace("Pectoral majeur sternocostale", "Milieu du pectoral").replace("Pectoral majeur abdominale", "Bas du pectoral").replace("Droit de l'abdomen", "Abdos"); }
  function lignes(t, w, f){ mes.font = "650 " + f + "px Montserrat, system-ui"; var M = t.split(" "), L = [], l = "", i; if (M.some(function(x){ return mes.measureText(x).width > w; })) M = t.replace(/-/g, "- ").split(" "); for (i = 0; i < M.length; i++){ var e = l ? l + (/-$/.test(l) ? "" : " ") + M[i] : M[i]; if (l && mes.measureText(e).width > w){ L.push(l); l = M[i]; } else l = e; } L.push(l); return {l: L, w: Math.ceil(Math.max.apply(null, L.map(function(x){ return mes.measureText(x).width; }))) + 2}; }
  function etiquetteDe(e){
    if (!e) return "";
    if (e.bl && !e.a) return {main: "Main", pied: "Pied"}[e.g] || "";
    if (e.a){
      if (PLAT && !st.precis && e.bl) return A.Schema.nom(e.a);
      return A.U && A.U.nomComplet ? A.U.nomComplet(e.a, true) : court(nomCourt(e));
    }
    return court(nomCourt(e));
  }
  function relever(cadreX, anIn){
    var W = cv.clientWidth, H = cv.clientHeight, an = anIn || eng.ancres(Math.min(280, Math.max(64, Math.round(W / 2.6))), Math.min(280, Math.max(64, Math.round(H / 2.6)))), par = {};
    an.forEach(function(a){ var e = eng.els[a.k], x = a.x * W, y = a.y * H, seuil = e.a ? .00022 : .0012; if (e.c === 0 || blanc(e) && !/^(main|pied)$/.test(e.g) || /^(trap_f|cheveux|tete|cou)$/.test(e.g || "") || a.n < seuil || y < 60 || !e.a && e.c === 1 && !e.bl) return; if (!e.bl && !e.a && e.c !== 4) return;
      var n = etiquetteDe(e); if (!n) return; var g = x < cadreX, c = par[n] || (par[n] = {}), o = {k: a.k, x: x, y: y, n: a.n, nom: n, a: e.a || ""}; if (!c[g ? "g" : "d"] || c[g ? "g" : "d"].n < a.n) c[g ? "g" : "d"] = o; });
    return par;
  }
  /* Où poser les noms. fig : {x0, x1 : bornes de la colonne de gauche et de celle de droite, t, b : hauteurs permises, s : silhouette}.
     Téléphone : deux colonnes collées aux bords de l'écran, qui n'occupent que le vide laissé par la figure à leur hauteur. Ordinateur : deux colonnes
     le long de la figure. Les plus grands muscles d'abord, chacun au plus près de son point ; celui qui n'a pas de place se tait (son nom s'affiche
     quand on le touche). Aucun nom ne touche la figure ni un autre nom, et les traits d'une colonne ne se croisent pas. */
  function repartir(par, fig, pris, max, choisi){
    var f = tel() ? 11 : 12.5, ih = tel() ? 13 : 15, esp = tel() ? 9 : 10, S = fig.s, res = [], gap = tel() ? 9 : 16;
    function vide(c, y0, y1){ if (!tel()) return c === "g" ? S.x0 - gap - fig.x0 : fig.x1 - S.x1 - gap; var a = Math.max(0, Math.floor((y0 - 5) / S.p)), b = Math.min(S.g.length - 1, Math.ceil((y1 + 5) / S.p)), m = c === "g" ? 1e9 : -1e9; for (; a <= b; a++) m = c === "g" ? Math.min(m, S.g[a]) : Math.max(m, S.d[a]); return Math.min(tel() ? fig.max : 1e9, c === "g" ? m - gap - fig.x0 : fig.x1 - m - gap); }
    function loger(o, c, l){
      for (var k = 0; k < 90; k++) for (var sg = 1; sg > -2; sg -= 2){ if (!k && sg < 0) break; var y = l.y + sg * k * 4, w = vide(c, y - ih / 2, y + ih / 2), z, h, n; if (w < 24) continue; z = lignes(l.nom, w, f); for (n = 0; n < 3; n++){ h = z.l.length * ih; w = vide(c, y - h / 2, y + h / 2); if (z.w <= w || w < 24) break; z = lignes(l.nom, w, f); } if (z.w > w || z.l.length > 3) continue; h = z.l.length * ih; if (y - h / 2 < fig.t || y + h / 2 > fig.b) continue;
        if (res.some(function(p){ return p.c === c && (Math.abs(p.ly - y) < (p.h + h) / 2 + esp || (p.y - l.y) * (p.ly - y) < 0); })) continue;
        return Object.assign({}, l, {c: c, ly: y, l: z.l, w: z.w, h: h, xi: tel() ? c === "g" ? fig.x0 + z.w : fig.x1 - z.w : c === "g" ? S.x0 - gap : S.x1 + gap}); }
      return null;
    }
    Object.keys(par).filter(function(n){ return !pris[n]; }).map(function(n){ var o = par[n]; o.m = Math.max(o.g ? o.g.n : 0, o.d ? o.d.n : 0) * (o.g && o.g.a || o.d && o.d.a ? 1 : .2) * (n === choisi ? 1e6 : 1); o.nom = n; return o; }).sort(function(a, b){ return b.m - a.m; }).slice(0, max).forEach(function(o){
      var ng = res.filter(function(p){ return p.c === "g"; }).length, nd = res.length - ng, c1 = o.g && (!o.d || o.g.n > o.d.n * 1.6 || o.d.n <= o.g.n * 1.6 && ng <= nd) ? "g" : "d", c2 = c1 === "g" ? "d" : "g", r = loger(o, c1, o[c1]) || o[c2] && loger(o, c2, o[c2]); if (!r) return; res.push(r); pris[o.nom] = 1; });
    return res;
  }
  /* Relevé fusionné (silhouette + ancres en un seul readPixels). */
  function releveVue(W, H){
    var w = Math.min(280, Math.max(64, Math.round(W / 2.4))), h = Math.max(64, Math.round(H * w / (W || 1)));
    if (eng.releve){ var r = eng.releve(w, h, W, H); return {s: r.s, p: relever((r.s.x0 + r.s.x1) / 2, r.an)}; }
    var p = eng.plan(w, h), p0 = W / w, S = {x0: 1e9, x1: -1e9, g: [], d: [], p: H / h}, x, y;
    for (y = 0; y < h; y++){ var a = 1e9, b = -1e9; for (x = 0; x < w; x++) if (p[y * w + x]){ if (a > 1e8) a = x * p0; b = (x + 1) * p0; } S.g.push(a); S.d.push(b); if (a < S.x0) S.x0 = a; if (b > S.x1) S.x1 = b; }
    return {s: S, p: relever((S.x0 + S.x1) / 2)};
  }
  function tracer(){
    var W = cv.clientWidth, H = cv.clientHeight, m = marges(), pris = {}, L = [], b0 = m.nt != null ? m.nt : m.t - 10, b1 = H - (m.nb != null ? m.nb : m.b - 10), es0 = st.sel != null && eng.els[st.sel], choisi = es0 ? etiquetteDe(es0) : "";
    if (trois()){
      /* Chaque nom va sur la vue où son muscle se voit le mieux. */
      var F3 = [0, 1, 2].map(function(i){ camEns(i); var rv = releveVue(W, H); return {s: rv.s, p: rv.p, g: place(i, m)}; }), mieux = {}; camEns(ORDRE.indexOf(st.vue));
      F3.forEach(function(f, i){ Object.keys(f.p).forEach(function(n){ var o = f.p[n], v = Math.max(o.g ? o.g.n : 0, o.d ? o.d.n : 0) * (i === 1 ? 1.25 : 1); if (!mieux[n] || v > mieux[n].v) mieux[n] = {v: v, i: i}; }); });
      F3.forEach(function(f, i){ var par = {}; Object.keys(f.p).forEach(function(n){ if (mieux[n].i === i) par[n] = f.p[n]; }); L = L.concat(repartir(par, {x0: f.g.l + 4, x1: W - f.g.r - 4, t: b0, b: b1, s: f.s}, pris, 40, "")); });
    }
    else { var rv2 = releveVue(W, H); L = repartir(rv2.p, {x0: m.nl != null ? m.nl : 14, x1: W - (m.nr != null ? m.nr : 14), t: b0, b: b1, s: rv2.s, max: W * .32}, pris, tel() ? 24 : 40, choisi); }
    st.noms = L; if (env.trier) L = env.trier(L); var svg = "", noms = "";
    L.sort(function(a, b){ return a.ly - b.ly; }).forEach(function(l, i){ var g = l.c === "g", xe = g ? Math.max(l.xi + 10, Math.min(l.x - 6, l.xi + 22)) : Math.min(l.xi - 10, Math.max(l.x + 6, l.xi - 22)), on = l.nom === choisi;
      svg += '<g style="--i:' + i + '"' + (on ? ' class="on"' : "") + ' data-n="' + esc(l.nom) + '"><path pathLength="1" d="M' + l.x.toFixed(1) + " " + l.y.toFixed(1) + "L" + xe.toFixed(1) + " " + l.ly.toFixed(1) + "H" + (g ? l.xi + 4 : l.xi - 4).toFixed(1) + '"/><circle cx="' + l.x.toFixed(1) + '" cy="' + l.y.toFixed(1) + '" r="2.4"/></g>';
      noms += '<button type="button" data-k="' + l.k + '" data-n="' + esc(l.nom) + '" class="' + l.c + (on ? " on" : "") + '" style="--i:' + i + ";top:" + l.ly.toFixed(1) + "px;" + (g ? "right:" + (W - l.xi).toFixed(1) : "left:" + l.xi.toFixed(1)) + "px;width:" + l.w + 'px"><span>' + l.l.map(esc).join(" <br>") + "</span></button>"; });
    elFil.setAttribute("viewBox", "0 0 " + W + " " + H); elFil.innerHTML = svg; elNoms.innerHTML = noms; root.classList.add("c3-lbl-on"); if (env.surNoms) env.surNoms(L);
  }

  /* ---------- Ouverture : le corps sort du noir pendant un travelling lent ---------- */
  function jouerIntro(){ if (!eng || env.reduit || PLAT) return; intro = true; var c = Object.assign({}, eng.etat.cam); eng.camVers({yaw: c.yaw - .5, pitch: c.pitch - .06, dist: c.dist * 1.16}, 0); eng.camVers({yaw: c.yaw, pitch: c.pitch, dist: c.dist}, 2.6); tIntro = setTimeout(function(){ intro = false; legendes(); }, 2700); }
  function passerIntro(){ if (!intro || !eng) return; intro = false; clearTimeout(tIntro); eng.etat.camA = null; legendes(); }

  /* ---------- Gestes ----------
     3D : orbite libre à 360° au doigt ou à la souris, avec légère inertie au lâcher ; pincer ou molette zoome.
     Planche : glisser fait passer de face à profil puis dos ; une fois rapprochée, la feuille se déplace sous le doigt. */
  var ptr = {}, np = 0, glisse = false, x0 = 0, y0 = 0, pinch = 0, my2 = 0, mx2 = 0, ry = 0, rp = 0, vy = 0, tMove = 0, survolT = 0, tT = 0, zP = 0, zT = 0, zL = 0, tWheel = 0;
  function syncAngle3D(){
    if (!eng || PLAT) return;
    var y = ang(eng.etat.cam.yaw), ay = Math.abs(y), nv = ay < Math.PI * .28 ? "face" : ay > Math.PI * .72 ? "dos" : "profil";
    var nc = nv === "profil" ? (y < 0 ? "R" : "L") : st.cote;
    if (nv !== st.vue || nc !== st.cote){ st.vue = nv; st.cote = nc; syncUI(); }
  }
  function orbiter(dx, dy){
    if (!eng || PLAT) return;
    var c = eng.etat.cam, now = performance.now(), dt = tMove ? Math.max(.004, (now - tMove) / 1000) : .016; tMove = now;
    eng.etat.camA = null; eng.etat.vyaw = 0; eng.etat.interagit = true;
    var dYaw = -dx * .0068; c.yaw += dYaw; c.pitch = Math.max(-.82, Math.min(.82, c.pitch + dy * .0055));
    vy = dt < .08 ? vy * .45 + (dYaw / dt) * .55 : 0;
    if (st.r && !st.reste) eng.coupes(A.Coupes(eng.meta, st.r, cote(), c.yaw), 0);
    eng.redessiner();
  }
  function zoom(f){
    if (!eng) return; var now = Date.now(); if (now < zL) return; var a = eng.etat.cam.dist; eng.zoomer(f, .1, 90); var deb = Math.log(a * f / eng.etat.cam.dist); if (now - zT > 700) zP = 0; zT = now; if (Math.abs(deb) < 1e-4){ zP *= .5; return; } zP += deb;
    if (zP > .35 && st.r){ zP = 0; zL = now + 1300; setRegion(""); }
  }
  function deplacer(dx, dy){ var c = eng.etat.cam, k = 2 * Math.tan((PLAT ? 3 : 22) * Math.PI / 360) * c.dist / cv.clientHeight, cy = Math.cos(c.yaw), sy = Math.sin(c.yaw); eng.etat.camA = null; c.tx -= cy * dx * k; c.tz += sy * dx * k; c.ty = Math.max(.02, Math.min(1.75, c.ty + dy * k)); eng.redessiner(); }
  function proche(){ return eng && eng.etat.d0 && eng.etat.cam.dist < eng.etat.d0 * .93; }
  function suivante(s){ var L = ORDRE, i = L.indexOf(st.vue) + s, c = st.cote; if (!st.r){ var C = [["face", "R"], ["profil", "R"], ["dos", "R"], ["profil", "L"]], j = C.findIndex(function(x){ return x[0] === st.vue && (x[0] !== "profil" || x[1] === st.cote); }); j = (j + s + 4) % 4; return {v: C[j][0], c: C[j][1]}; } return i < 0 || i > 2 ? {v: L[(i + 3) % 3], c: c} : {v: L[i], c: c}; }
  function tourner(s){ var x = suivante(s); setVue(x.v, x.c); }
  function purger(){ ptr = {}; np = 0; glisse = false; vy = 0; if (eng) eng.etat.interagit = false; root.classList.remove("c3-glisse"); cv.style.transform = ""; }
  cv.addEventListener("pointerdown", function(e){
    if (!eng) return; passerIntro(); if (e.isPrimary && np) purger(); ptr[e.pointerId] = {x: e.clientX, y: e.clientY}; np = Object.keys(ptr).length; try { cv.setPointerCapture(e.pointerId); } catch (er){}
    if (np === 1){ glisse = false; vy = 0; tMove = performance.now(); x0 = e.clientX; y0 = e.clientY; tT = Date.now(); eng.etat.vyaw = 0; } if (np === 2){ var p = Object.keys(ptr).map(function(k){ return ptr[k]; }); pinch = Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y); my2 = (p[0].y + p[1].y) / 2; mx2 = (p[0].x + p[1].x) / 2; glisse = true; eng.etat.interagit = true; } elBulle.hidden = true;
  });
  cv.addEventListener("pointermove", function(e){
    if (!eng) return;
    if (ptr[e.pointerId]){
      var p0 = ptr[e.pointerId], dx = e.clientX - p0.x, dy = e.clientY - p0.y; ptr[e.pointerId] = {x: e.clientX, y: e.clientY};
      if (np === 2){ var p = Object.keys(ptr).map(function(k){ return ptr[k]; }), d = Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y), m2 = (p[0].y + p[1].y) / 2, n2 = (p[0].x + p[1].x) / 2; eng.etat.interagit = true; if (pinch > 0 && d > 0) zoom(pinch / d); pinch = d; deplacer(n2 - mx2, m2 - my2); my2 = m2; mx2 = n2; legendes(false); return; }
      if (!glisse && Math.hypot(e.clientX - x0, e.clientY - y0) > (e.pointerType === "touch" ? 10 : 5)){ glisse = true; if (!trois()) legendes(false); root.classList.add("c3-glisse"); }
      if (!glisse || trois()) return;
      if (PLAT){ if (proche()) deplacer(dx, dy); else cv.style.transform = "translateX(" + ((e.clientX - x0) * .8).toFixed(1) + "px)"; return; }
      orbiter(dx, dy); return;
    }
    if (e.pointerType !== "mouse" || trois()) return; var r = cv.getBoundingClientRect(), mx = e.clientX - r.left, my = e.clientY - r.top; clearTimeout(survolT); survolT = setTimeout(function(){ if (mort || !eng || eng.actif()) return; var k = eng.viser(mx, my), ee = k >= 0 && eng.els[k]; cv.style.cursor = k >= 0 ? "pointer" : "grab"; if (ee && !blanc(ee) && !st.lbl){ elBulle.textContent = nomPiece(ee); elBulle.hidden = false; elBulle.style.left = Math.min(root.clientWidth - 220, mx + 16) + "px"; elBulle.style.top = my + 18 + "px"; } else elBulle.hidden = true; }, 45);
  });
  function designer(cx, cy){
    var r = cv.getBoundingClientRect(), x = cx - r.left, y = cy - r.top, k;
    if (trois()){ var i = colonne(x); st.vue = ORDRE[i]; st.cote = "R"; camEns(i); }
    k = eng.viser(x, y); choisir(k, x, y);
  }
  function fin(e){
    if (!ptr[e.pointerId]) return; delete ptr[e.pointerId]; np = Object.keys(ptr).length; root.classList.remove("c3-glisse"); if (np) return;
    if (eng) eng.etat.interagit = false;
    if (!glisse && eng) designer(e.clientX, e.clientY);
    else if (eng){
      var dx = e.clientX - x0;
      if (PLAT && cv.style.transform) feuille(dx, Date.now() - tT);
      else {
        if (!PLAT){
          if (performance.now() - tMove < 70 && Math.abs(vy) > .25) eng.etat.vyaw = Math.max(-4.5, Math.min(4.5, vy * .42));
          syncAngle3D(); eng.redessiner();
        }
        legendes();
      }
    }
    glisse = false; vy = 0;
  }
  /* La feuille suit le doigt, puis la suivante arrive de l'autre côté. */
  function feuille(dx, dt){
    var W = cv.clientWidth, va = Math.abs(dx) > W * .22 || Math.abs(dx) > 40 && dt < 320, s = dx < 0 ? 1 : -1; if (!va || env.reduit){ if (va){ cv.style.transform = ""; tourner(s); return; } var a = cv.animate([{transform: cv.style.transform}, {transform: "none"}], {duration: 260, easing: "cubic-bezier(.22,.8,.2,1)"}); cv.style.transform = ""; a.onfinish = function(){ legendes(); }; return; }
    var t = cv.style.transform; cv.animate([{transform: t, opacity: 1}, {transform: "translateX(" + -s * W * .55 + "px)", opacity: 0}], {duration: 170, easing: "ease-in", fill: "forwards"}).onfinish = function(){ this.cancel(); cv.style.transform = ""; if (mort) return; var x = suivante(s), d0 = env.reduit; env.reduit = true; setVue(x.v, x.c); env.reduit = d0; cv.animate([{transform: "translateX(" + s * W * .45 + "px)", opacity: 0}, {transform: "none", opacity: 1}], {duration: 380, easing: "cubic-bezier(.16,1,.3,1)"}); };
  }
  function annule(e){ if (!ptr[e.pointerId]) return; delete ptr[e.pointerId]; np = Object.keys(ptr).length; if (!np){ purger(); legendes(); } }
  cv.addEventListener("pointerup", fin); cv.addEventListener("pointercancel", annule); cv.addEventListener("pointerleave", function(){ clearTimeout(survolT); elBulle.hidden = true; });
  /* Safari peut perdre la fin d'un doigt : plus aucun doigt sur l'écran, plus aucun pointeur actif. */
  function finDoigts(e){ if (mort || e.touches && e.touches.length || !np) return; var c = e.changedTouches && e.changedTouches[0], t = e.type === "touchend" && !glisse && np === 1 && c && Math.hypot(c.clientX - x0, c.clientY - y0) <= 12 && Date.now() - tT < 700; purger(); if (t) designer(c.clientX, c.clientY); else legendes(); }
  function perte(){ if (np){ purger(); legendes(); } } function masque(){ if (document.hidden) perte(); }
  document.addEventListener("touchend", finDoigts, {passive: true}); document.addEventListener("touchcancel", finDoigts, {passive: true}); window.addEventListener("blur", perte); document.addEventListener("visibilitychange", masque);
  cv.addEventListener("wheel", function(e){
    if (!eng) return; e.preventDefault(); passerIntro();
    if (trois()){
      var r0 = cv.getBoundingClientRect(), col = colonne(e.clientX - r0.left);
      st.vue = ORDRE[col]; st.cote = "R"; montrerEns(false); eng.etat.bande = null; cadrage(0);
    }
    eng.etat.interagit = true; clearTimeout(tWheel); tWheel = setTimeout(function(){ if (eng){ eng.etat.interagit = false; eng.redessiner(); legendes(); } }, 180);
    if (e.ctrlKey || !proche() || !PLAT) zoom(Math.exp(Math.max(-60, Math.min(60, e.deltaY)) * (e.ctrlKey ? .006 : .0024))); else deplacer(-e.deltaX, -e.deltaY);
    legendes(false);
  }, {passive: false});
  cv.addEventListener("dblclick", function(e){
    if (!eng || !PLAT) return;
    if (trois()){ var r0 = cv.getBoundingClientRect(), col = colonne(e.clientX - r0.left); st.vue = ORDRE[col]; st.cote = "R"; montrerEns(false); eng.etat.bande = null; cadrage(0); zoom(.52); legendes(); return; }
    if (proche()){ cadrage(env.reduit ? 0 : .45); legendes(); } else { zoom(.52); legendes(); }
  });
  root.addEventListener("click", function(e){
    var b = e.target.closest("button"); if (!b || b.closest(".graduee")) return; var o = b.dataset.o, z = b.dataset.z;
    if (z && eng){
      if (trois() && z !== "fit"){ montrerEns(false); eng.etat.bande = null; cadrage(0); }
      if (z === "in") zoom(.72); else if (z === "out") zoom(1.38); else { cadrage(env.reduit ? 0 : .45); if (trois()){ dessinerEns(); montrerEns(true); } }
      legendes(); return;
    }
    if (o === "dessous") setCouche(st.c > 1 ? 1 : 2); else if (o === "precis"){ st.precis = !st.precis; syncUI(); redEns(); legendes(); } else if (o === "reste") setReste(!st.reste); else if (o === "lbl"){ st.lbl = !st.lbl; syncUI(); cadrage(env.reduit ? 0 : .75); legendes(); } else if (o === "grp"){ st.grp = !st.grp; teintes(); syncUI(); redEns(); }
    else if (b.dataset.fiche) env.fiche(b.dataset.fiche); else if (b.dataset.k){ if (env.surNom && env.surNom(b)) return; var k = +b.dataset.k; if (trois()){ var l = (st.noms || []).filter(function(x){ return x.k === k && x.nom === b.dataset.n; })[0], i = l ? colonne(l.x) : 0; st.vue = ORDRE[i]; st.cote = "R"; camEns(i); } choisir(k, 0, 0); } else if (b.hasAttribute("data-retry")) demarrer();
  });
  root.addEventListener("keydown", function(e){ if (e.target.closest("button, select, input")) return; var k = e.key; if (k === "ArrowUp") setCouche(st.c - 1); else if (k === "ArrowDown") setCouche(st.c + 1); else if (k === "ArrowLeft") tourner(-1); else if (k === "ArrowRight") tourner(1); else if (k === "Escape" && (st.r || st.sel != null)) vide(); else return; e.preventDefault(); e.stopPropagation(); });
  var roT = 0, tl = ""; function taille(){ clearTimeout(roT); roT = setTimeout(function(){ if (!eng || mort) return; var t = root.clientWidth + "x" + root.clientHeight; if (t === tl) return; tl = t; appliquer(false); }, 90); }
  window.addEventListener("resize", taille); var RO = window.ResizeObserver ? new ResizeObserver(taille) : null; if (RO) RO.observe(root);

  /* ---------- Démarrage ---------- */
  function message(txt, retry){ elEtat.hidden = false; elEtat.firstChild.innerHTML = esc(txt) + (retry ? ' <button type="button" class="ll" data-retry>Réessayer</button>' : ""); }
  function demarrer(){
    message("Le corps arrive…");
    /* Libérer la mémoire VRAM de la scène des exercices avant de monter les 891 000 triangles fusionnés, préparés dans le Web Worker (A.Atelier.profond). */
    if (A.Scene){ if (A.U && A.U.tel && A.U.tel()) A.Scene.reinit(); else A.Scene.lacher(); }
    var pret = A.Atelier && A.Atelier.profond ? A.Atelier.profond() : Promise.resolve(A.corpsPret ? A.corpsPret() : 0).then(function(){ return mort ? null : charger(env.urls); }).then(function(d){ if (mort || !d) return null; if (FEM) d = A.feminiser(d); if (A.fusion && A.blocs) d = A.fusion(d, FEM ? A.blocsF() : A.blocs()); return d; });
    pret.then(function(d){
      if (mort || !d) return;
      try { eng = A.C3D.creer(cv, d, {couche: st.c, style: PLAT ? "detail" : "cine", objectif: PLAT ? 3 : 22, dprMax: 3, ombre: tel() ? 2048 : 4096, capture: false, transparent: true, exclure: exclure, surImage: function(actif){ var lm = eclairer(); if (!actif && !lm) repos(); }}); }
      catch (e){ elEtat.hidden = true; if (env.erreur) env.erreur(e); return; }
      elEtat.hidden = true; api.eng = eng; tl = root.clientWidth + "x" + root.clientHeight; root.classList.add("vivante"); appliquer(false); if (!st.r) jouerIntro(); if (env.pret) env.pret(api);
    }).catch(function(e){ if (mort) return; if (e && e.message === "gzip"){ elEtat.hidden = true; if (env.erreur) env.erreur(e); return; } message("Le corps n'a pas pu être chargé (connexion ?).", true); });
  }
  var api = {eng: null, etat: st, racine: root, REG: REG, VUES: VUES, couche: setCouche, region: setRegion, vue: function(v, c){ setVue(v, c); }, tourner: tourner, reste: setReste, groupes: function(on){ st.grp = !!on; teintes(); syncUI(); redEns(); }, legendes: function(v){ st.lbl = !!v; syncUI(); legendes(); }, retracer: function(){ legendes(); }, recadrer: function(){ if (eng){ cadrage(env.reduit ? 0 : .75); legendes(); } }, lacher: lacher, vide: vide, noms: function(){ return st.noms || []; }, message: msg, etiquette: etiquetteDe, nomExact: nomExact,
    suspendre: function(on){ if (eng){ if (on) eng.veille(); else eng.reveil(); } },
    choisirId: function(id){ if (!eng) return; var k = -1; eng.els.forEach(function(e, i){ if (e.a !== id || e.ex || !!e.bl !== (st.c < 2)) return; if (k < 0 || e.s === "R" && eng.els[k].s !== "R" || e.s === eng.els[k].s && e.i[1] > eng.els[k].i[1]) k = i; }); if (k < 0) eng.els.forEach(function(e, i){ if (e.a === id && !e.ex && !e.bl && (k < 0 || e.s === "R" && eng.els[k].s !== "R")) k = i; }); if (k < 0) return; var e = eng.els[k]; if (!e.bl && st.c !== e.l){ st.c = Math.max(2, e.l); eng.couche(st.c, 0); } choisir(k, 0, 0); },
    detruire: function(){ mort = true; clearTimeout(lblT); clearTimeout(roT); clearTimeout(tEns); clearTimeout(tIntro); clearTimeout(tWheel); window.removeEventListener("resize", taille); document.removeEventListener("touchend", finDoigts); document.removeEventListener("touchcancel", finDoigts); window.removeEventListener("blur", perte); document.removeEventListener("visibilitychange", masque); if (RO) RO.disconnect(); if (eng) eng.detruire(); eng = null; host.innerHTML = ""; }};
  syncUI(); demarrer(); return api;
}
var NOMC = ["Relief", "Milieu", "Profond", "Contre l'os", "Cartilages", "Os", "Colonne"];
A.Vue3D = {monter: monter, COUCHES: COUCHES, REG: REG, RENDUS: RENDUS, POSES: POSES, charger: charger, exclure: exclure, qPose: qPose, qDeg: qDeg};
})();
