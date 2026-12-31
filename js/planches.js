/* Les planches par région : une partie du corps détachée, son cadrage et ce qu'on y montre. Partagé par le site et par l'outil de rendu. */
(function(){
"use strict";
var A = window.ATLAS = window.ATLAS || {};
var RG = ["tete_cou", "epaule_bras", "avantbras_main", "torse", "dos", "bassin_hanche", "cuisse_genou", "jambe_pied"];
var EPA = {delt_ant: 1, delt_moy: 1, delt_post: 1, grand_rond: 1, sous_epineux: 1, petit_rond: 1, sus_epineux: 1, sous_scapulaire: 1, trap_sup: 1, trap_moyen: 1, trap_inf: 1, grand_dorsal: 1, pec_clav: 1, pec_stern: 1, pec_abd: 1};
function reg(l, plus, sans){ var R = l.map(function(n){ return RG.indexOf(n); }); return function(e){ if (sans && sans(e)) return false; if (e.a && plus && plus[e.a]) return true; return R.indexOf(e.r0) >= 0; }; }
function hautCou(e){ return (!e.a && e.c === 1 && e.b[4] > 1.44) || /hyoid|thyroid|cricoid|cartilage of larynx|trachea/i.test(e.n || "") || (e.b[4] > 1.52 && e.c !== 1) || e.a === "ilio_psoas" || e.a === "scm" || e.a === "splenius"; }
function os(re){ return function(e){ return re.test(e.n || ""); }; }
function ou(f, g){ return function(e){ return f(e) || g(e); }; }
var OSE = os(/clavicle|scapula/i), HUM = os(/humerus|scapula|clavicle/i), BRAS = {brasR: [0, 14, 0], brasL: [0, 14, 0], avantbrasR: [8, 0, 0], avantbrasL: [8, 0, 0]};
var MAIN = {brasR: [0, 8, 0], avantbrasR: [4, 0, 0], mainR: [-4, 0, 0], doigtsR: [16, 0, 0], phalR: [22, 0, 0]};
A.PLANCHES = [
  {id: "torse_face", bl: 1, n: "Torse, de face", d: "Pectoraux, abdominaux, obliques.", g: "Tronc", cam: [16, -2], bb: [[-.27, .88, -.2], [.27, 1.50, .2]], f: ou(reg(["torse", "dos"], EPA, hautCou), OSE), r: "buste", v: "face", c2: 2},
  {id: "torse_dos", bl: 1, n: "Dos", d: "Trapèzes, dorsaux, lombaires.", g: "Tronc", cam: [164, 2], bb: [[-.27, .88, -.2], [.27, 1.50, .2]], f: ou(reg(["torse", "dos"], EPA, hautCou), OSE), r: "buste", v: "dos", c2: 2},
  {id: "epaule", bl: 1, n: "Épaule", d: "Le deltoïde et ses voisins.", g: "Bras", cam: [-62, 6], cote: "R", bb: [[-.34, 1.18, -.16], [-.02, 1.50, .16]], f: ou(reg(["epaule_bras"], EPA), OSE), r: "epaule_bras", v: "profil", c2: 2},
  {id: "bras_face", bl: 1, n: "Bras, devant", d: "Biceps, brachial, brachio-radial.", g: "Bras", cam: [-24, 2], cote: "R", pose: {brasR: [0, 16, 6], avantbrasR: [16, 0, 0]}, bb: [[-.42, .96, -.14], [-.10, 1.46, .16]], f: ou(reg(["epaule_bras", "avantbras_main"], null, function(e){ return /^pec|^trap|^sous_s|^sus/.test(e.a || ""); }), HUM), r: "epaule_bras", v: "face", c2: 2},
  {id: "bras_dos", bl: 1, n: "Bras, derrière", d: "Les trois chefs du triceps.", g: "Bras", cam: [-150, 2], cote: "R", pose: {brasR: [-4, 16, -10], avantbrasR: [6, 0, -20]}, bb: [[-.42, .96, -.16], [-.08, 1.46, .14]], f: ou(reg(["epaule_bras", "avantbras_main"], null, function(e){ return /^pec|^trap/.test(e.a || ""); }), HUM), r: "epaule_bras", v: "dos", c2: 2},
  {id: "main_dos", n: "Main, dessus", d: "Les tendons qui ouvrent les doigts.", g: "Bras", cam: [-172, 10], cote: "R", pose: MAIN, bb: [[-.385, .70, -.06], [-.195, .955, .16]], f: reg(["avantbras_main"]), r: "avantbras_main", v: "dos", c2: 6},
  {id: "main_paume", n: "Main, paume", d: "Les muscles qui ferment le poing.", g: "Bras", cam: [10, 8], cote: "R", pose: MAIN, bb: [[-.385, .70, -.06], [-.195, .955, .16]], f: reg(["avantbras_main"]), r: "avantbras_main", v: "face", c2: 2},
  {id: "avant_bras", n: "Avant-bras", d: "Ce qui tient la barre.", g: "Bras", cam: [-150, 4], cote: "R", pose: {brasR: [0, 10, 0], avantbrasR: [6, 0, 0]}, bb: [[-.42, .86, -.14], [-.16, 1.20, .14]], f: reg(["avantbras_main"]), r: "avantbras_main", v: "dos", c2: 2},
  {id: "fessiers", bl: 1, n: "Hanches et fessiers", d: "Grand, moyen et petit fessier.", g: "Jambes", cam: [202, 2], bb: [[-.24, .62, -.2], [.24, 1.10, .2]], f: reg(["bassin_hanche", "cuisse_genou"], {grand_fessier: 1, moyen_fessier: 1}), r: "bassin_hanche", v: "dos", c2: 2},
  {id: "cuisse_face", bl: 1, n: "Cuisse, devant", d: "Quadriceps et adducteurs.", g: "Jambes", cam: [-16, 2], cote: "R", bb: [[-.24, .40, -.16], [.02, 1.02, .16]], f: reg(["cuisse_genou", "bassin_hanche"]), r: "cuisse_genou", v: "face", c2: 2},
  {id: "cuisse_dos", bl: 1, n: "Cuisse, derrière", d: "Ischio-jambiers.", g: "Jambes", cam: [-164, 2], cote: "R", bb: [[-.24, .36, -.18], [.02, .98, .14]], f: reg(["cuisse_genou", "bassin_hanche"]), r: "cuisse_genou", v: "dos", c2: 2},
  {id: "jambe_dos", bl: 1, n: "Mollet", d: "Gastrocnémiens, soléaire, tendon d'Achille.", g: "Jambes", cam: [-158, 2], cote: "R", bb: [[-.2, .0, -.16], [.02, .52, .16]], f: reg(["jambe_pied"]), r: "jambe_pied", v: "dos", c2: 2},
  {id: "jambe_face", bl: 1, n: "Jambe et pied", d: "Tibial antérieur, fibulaires.", g: "Jambes", cam: [-44, 8], cote: "R", bb: [[-.2, .0, -.12], [.02, .52, .20]], f: reg(["jambe_pied"]), r: "jambe_pied", v: "face", c2: 2},
  {id: "cou", bl: 1, n: "Cou", d: "Ce qui tient la tête.", g: "Tronc", cam: [-46, 2], bb: [[-.19, 1.33, -.16], [.19, 1.76, .16]], f: ou(reg(["tete_cou"], {trap_sup: 1}, function(e){ return e.b[1] < 1.1; }), os(/clavicle/i)), r: "tete_cou", v: "face", c2: 2}
];
A.PLANCHES.forEach(function(p){ if (!p.pose) p.pose = BRAS; });

/* ---------- Coupes ----------
   Une région zoomée est un morceau de corps coupé net, comme sur une planche d'étude : chaque membre et le tronc sont tranchés par des plans
   perpendiculaires à l'os. A.Coupes(meta, region, cote, cap de la caméra en radians) rend la liste
   des plans, au repos (voir « Coupes » dans moteur.js) ; chaque plan penche un peu vers la caméra, pour que la face de coupe se voie.
   Masques : 1 tronc et tête, 2 bras droit, 4 bras gauche, 8 jambe droite, 16 jambe gauche. */
A.Coupes = function(M, id, cote, yaw){
  if (!id) return []; var P = {}; M.seg.forEach(function(n, i){ P[n] = M.pivot[i]; }); var L = [], fem = !!M.feminin, C = cote === "L" ? "L" : "R", D = C === "R" ? "L" : "R", MB = {R: 2, L: 4}, MJ = {R: 8, L: 16};
  var VX = Math.sin(yaw || 0), VZ = Math.cos(yaw || 0);
  function nrm(v){ var l = Math.hypot(v[0], v[1], v[2]); return [v[0] / l, v[1] / l, v[2] / l]; }
  /* Plan perpendiculaire à l'os a → b, à la fraction f ; sens 1 garde le bout, -1 garde la racine. */
  function os(nom, a, b, f, sens, g, r, fuite, biais){ var A0 = P[a], B0 = P[b], d = [B0[0] - A0[0], B0[1] - A0[1], B0[2] - A0[2]], n = nrm(d), bi = (biais == null ? .30 : biais) * sens; n = nrm([n[0] - VX * bi, n[1], n[2] - VZ * bi]); L.push({id: nom, n: [n[0] * sens, n[1] * sens, n[2] * sens], p: [A0[0] + d[0] * f, A0[1] + d[1] * f, A0[2] + d[2] * f], os: a, g: g, r: r || .13, cx: g & 1 ? (B0[0] < 0 ? -1 : 1) : 0, fuite: fuite || .5}); }
  function bras(c, f){ os("bras" + c, "bras" + c, "avantbras" + c, f, -1, MB[c], .12, .75); }
  function avant(c, f){ os("avant" + c, "avantbras" + c, "main" + c, f, -1, MB[c], .10, .45); }
  function cuisse(c, f){ os("cuisse" + c, "cuisse" + c, "jambe" + c, f, -1, MJ[c] | (f < .4 ? 1 : 0), .16, 1, f < .4 ? .16 : .30); }
  function tibia(c, f){ os("tibia" + c, "jambe" + c, "pied" + c, f, -1, MJ[c], .12, .6); }
  function cou(){ L.push({id: "cou", n: nrm([-VX * .22, -1, -VZ * .22]), p: [0, 1.466, -.030], os: "cou", g: 1, r: .16, fuite: .3}); }
  /* Tronc : garder dessous (sens -1) ou dessus (1) la hauteur y. */
  function tronc(nom, y, sens, seg, tz, g, fuite){ L.push({id: nom, n: nrm([-VX * (tz == null ? .16 : tz), sens, -VZ * (tz == null ? .16 : tz)]), p: [0, y, 0], os: seg, g: g || 1, r: .30, fuite: fuite || 1}); }
  /* Retirer tout un groupe : un plan le balaie jusqu'au bout. */
  function sansJambes(){ ["R", "L"].forEach(function(c){ os("cuisse" + c, "cuisse" + c, "jambe" + c, -.9, -1, MJ[c], .16, 1.4); }); }
  function sansBras(l){ (l || ["R", "L"]).forEach(function(c){ os("bras" + c, "bras" + c, "avantbras" + c, -.9, -1, MB[c], .12, 1.1); }); }
  /* Le tronc tranché au milieu : l'épaule et le bras prennent toute la place. */
  function moitie(){ var s = C === "R" ? -1 : 1; L.push({id: "moitie", n: nrm([s, 0, VZ * .14]), p: [-s * .004, 0, 0], os: "thorax", g: 1, r: .30, fuite: .5}); }
  function balai(g, sens){ L.push({id: "balai", n: [sens, 0, 0], p: [sens * .7, 0, 0], os: "bassin", g: g, r: 1.2, fuite: 1.4}); }
  if (id === "torse" || id === "dos") id = "buste";
  if (id === "tete_cou"){ tronc("bas", 1.348, 1, "thorax", .10, 7, 1.4); sansJambes(); }
  else if (id === "epaule_bras"){ cou(); tronc("bas", 1.10, 1, "lombaire"); avant(C, .52); sansBras([D]); moitie(); sansJambes(); }
  else if (id === "avantbras_main"){ os("hum" + C, "bras" + C, "avantbras" + C, .60, 1, MB[C], .12, .7); balai(31 & ~MB[C], C === "R" ? -1 : 1); }
  else if (id === "buste"){ cou(); bras("R", .56); bras("L", .56); cuisse("R", .32); cuisse("L", .32); }
  else if (id === "bassin_hanche"){ tronc("haut", 1.125, -1, "lombaire"); cuisse("R", .52); cuisse("L", .52); sansBras(); }
  else if (id === "cuisse_genou"){ tronc("haut", 1.045, -1, "bassin"); tibia(C, .46); cuisse(D, .32); sansBras(); }
  else if (id === "jambe_pied"){ os("fem" + C, "cuisse" + C, "jambe" + C, .70, 1, MJ[C], .14, .8); tronc("haut", .55, -1, "bassin", 0, 7, 1.3); sansBras(); os("cuisse" + D, "cuisse" + D, "jambe" + D, -.9, -1, MJ[D], .16, 1.4); }
  return L;
};
})();
