/* La Planche : la vue. Un corps coupé net par régions, de face, de profil ou de dos, en sept couches de la surface à l'os, en clair-obscur.
   Pas de rotation libre : glisser incline un peu la figure sous le doigt, puis la vue suivante arrive. Ce fichier ne dessine aucune commande :
   la page (page-corps.js) les pose et parle à la vue par l'objet rendu par A.Vue3D.monter. */
(function(){
"use strict";
var A = window.ATLAS = window.ATLAS || {};
/* ---------- Pose de la planche ----------
   Par segment, [flexion, abduction ou inclinaison, rotation] en degrés, au sens anatomique ; les valeurs des membres sont données pour le côté droit. */
function variante(base, o){ var r = {}; Object.keys(base).forEach(function(k){ r[k] = base[k]; }); Object.keys(o).forEach(function(k){ r[k] = o[k]; }); return r; }
var POSES = {planche: {brasR: [0, 9, 0], brasL: [0, 9, 0], avantbrasR: [5, 0, 0], avantbrasL: [5, 0, 0]}};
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
   lat : région d'un membre, vue du côté du muscle touché. */
var VUES = [["face", "Face"], ["profil", "Profil"], ["dos", "Dos"]];
var REG = [{id: "", n: "Corps entier"}, {id: "tete_cou", n: "Tête et cou"}, {id: "epaule_bras", n: "Épaule et bras", lat: 1}, {id: "avantbras_main", n: "Avant-bras", lat: 1}, {id: "buste", n: "Buste"}, {id: "bassin_hanche", n: "Hanches"}, {id: "cuisse_genou", n: "Cuisse", lat: 1}, {id: "jambe_pied", n: "Jambe et pied", lat: 1}];
var REGI = {}; REG.forEach(function(r){ REGI[r.id] = r; });
/* Région du modèle (index dans meta.reg) → région de la vue ; le torse et le dos forment le buste. */
var R0 = ["tete_cou", "epaule_bras", "avantbras_main", "buste", "buste", "bassin_hanche", "cuisse_genou", "jambe_pied"];
/* Pièces écartées : les cartilages du nez. */
function exclure(e){ return /nasal cartilage|alar cartilage/i.test(e.n || ""); }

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
/* ---------- La vue ----------
   env : esc, nom(id) → {fr, la}, etat, surEtat(e), surMuscle(e, nom), marges(W, H, etat), jour, feminin, reduit, urls, fiche(id), ficheOuverte(), fermer(), pret(api), erreur().
   Sur grand écran, la vue d'ensemble montre face, profil et dos côte à côte. */
function monter(host, env){
  var FEM = !!env.feminin, esc = env.esc, st = Object.assign({c: 1, r: "", vue: "face", cote: "R", lbl: true, grp: false, reste: false, precis: false, sel: null}, env.etat || {});
  if (!NOMC[st.c - 1]) st.c = 1; if (!REGI[st.r]) st.r = ""; if (!VUES.some(function(v){ return v[0] === st.vue; })) st.vue = "face"; st.sel = null;
  var eng = null, mort = false;
  host.innerHTML = '<div class="c3"><canvas class="c3-cv" role="img" aria-label="Planche du corps" tabindex="0"></canvas><canvas class="c3-ens" aria-hidden="true"></canvas><svg class="c3-fil" aria-hidden="true"></svg><div class="c3-noms"></div><div class="c3-bulle" hidden></div><div class="c3-etat"><p></p></div></div>';
  var root = host.firstChild, q = function(s){ return root.querySelector(s); }, cv = q(".c3-cv"), ens = q(".c3-ens"), elBulle = q(".c3-bulle"), elEtat = q(".c3-etat"), elFil = q(".c3-fil"), elNoms = q(".c3-noms");
  function tel(){ return root.clientWidth < 760; }
  function R_(){ return REGI[st.r] || REG[0]; }
  function cote(){ return st.cote === "L" ? "L" : "R"; }
  /* Nom exact (« Pectoral majeur, portion claviculaire ») ou nom courant (« Haut du pectoral »), au choix. */
  function nomExact(e, courtMode){
    if (!e) return ""; if (e.a && st.precis && A.U && A.U.nomComplet) return A.U.nomComplet(e.a, !!courtMode);
    var o = e.bl && e.a ? A.Schema.nom(e.a) : ""; return court(o || nomCourt(e));
  }
  function nomPiece(e){ return nomExact(e, false) + (e.s ? e.s === "L" ? ", côté gauche" : ", côté droit" : ""); }
  function nomCourt(e){ if (e.a){ var o = env.nom(e.a); if (o) return o.fr; } return e.fr || e.n; }
  function blanc(e){ return e.bl && (!e.a || /^(bassin|cou|os)$/.test(e.g)); }

  /* ---------- État ---------- */
  function syncUI(){ root.dataset.region = st.r; if (env.surEtat) env.surEtat(st); }
  function marges(){ var m = env.marges(root.clientWidth, root.clientHeight, st); return m; }

  /* ---------- Cadrage ---------- */
  function poseDe(v, cs){ return qPose("planche", cs || cote(), FEM); }
  function yawDe(r, v, cs){ var y = {face: 0, profil: -90, dos: 180}[v]; return y * (cs === "L" ? -1 : 1) * Math.PI / 180; }
  function ang(a){ return ((a + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI; }
  function meme(e){ return e.a ? function(x){ return x.a === e.a && x.s === e.s && !!x.bl === !!e.bl; } : function(x){ return x === e; }; }
  /* La place de chaque vue dans la vue d'ensemble : trois colonnes sur grand écran, une seule sinon. */
  function trois(){ return !tel() && !st.r; }
  var PART = [0, .37, .63, 1];
  function place(i, m){ var W = root.clientWidth, w = W - m.l - m.r; return {l: m.l + w * PART[i], r: W - m.l - w * PART[i + 1], t: m.t, b: m.b}; }
  function colonne(x){ var m = marges(), f = (x - m.l) / (root.clientWidth - m.l - m.r); return f < PART[1] ? 0 : f < PART[2] ? 1 : 2; }
  function cadrage(duree){
    if (!eng) return; var r = R_(), cs = cote(), yaw = yawDe(r, st.vue, cs), pose = poseDe(st.vue), m = marges(), mg = trois() ? place(ORDRE.indexOf(st.vue), m) : m, L, c, es = st.sel != null && st.r ? eng.els[st.sel] : null;
    L = A.Coupes(eng.meta, st.r, cs, yaw); eng.marges(mg);
    c = eng.cadreCoupe(st.reste && st.r ? [] : L, pose, yaw, 0, r.id && !st.reste ? 1.05 : 1.0, mg); if (!c) return;
    /* Un muscle touché : la feuille s'en approche, d'autant plus qu'il est petit, sans perdre la région de vue. */
    if (es){ var z = eng.cadreCoupe(L, pose, yaw, 0, 1.05, mg, meme(es)); if (z){ var f = Math.max(.74, Math.min(1, z.dist * 1.9 / c.dist)), g = Math.min(.8, (1 - f) * 2.4); lum.c = [z.tx, z.ty, z.tz]; lum.p = Math.max(.16, Math.min(.42, z.dist * Math.tan(1.5 * Math.PI / 180) * 1.7)); ["tx", "ty", "tz"].forEach(function(p){ c[p] += (z[p] - c[p]) * g; }); c.dist *= f; } }
    eng.viserCam(c, duree); eng.limites({z: [st.r ? .35 : .22, st.r ? 1.3 : 1.12]}); eng.coupes(st.reste ? [] : L, duree); st.base = {y: yaw};
    lumiere(es ? lum.p || .34 : 0, es ? lum.c : [c.tx, c.ty, c.tz]);
  }
  /* La lumière : une lampe franche en haut à gauche, un débouchage sourd, un contre-jour ; les ombres rejoignent le noir. Un muscle choisi garde la
     lampe pour lui : le reste de la région s'assombrit autour. r : rayon de la tache de lumière en mètres, 0 pour tout éclairer. */
  var LARGE = 1.5, lum = {r: LARGE, t: LARGE, c: [0, .86, 0], b: [0, .86, 0], ts: 0, s: 1, st: 1};
  function lampe(){ var L = A.Schema.lampe(!!env.jour, st.c > 1, {rayon: env.jour || lum.r >= LARGE ? 0 : lum.r, doux: .62, centre: lum.b.slice()}); ["k", "f", "r"].forEach(function(n){ L[n] = [L[n][0] * lum.s, L[n][1], L[n][2]]; }); eng.cine(L); }
  /* Un bras ou une jambe rangés à droite de l'image se font éclairer de la droite : la partie étudiée n'est jamais dans l'ombre du tronc. */
  function sens(){ lum.st = st.r === "epaule_bras" && (st.vue === "dos") === (cote() === "R") && st.vue !== "profil" ? -1 : 1; if (env.reduit) lum.s = lum.st; }
  function lumiere(t, c){ sens(); lum.t = t || LARGE; if (lum.r >= LARGE && t){ lum.r = LARGE * .6; lum.b = c.slice(); } lum.c = c.slice(); lum.ts = performance.now(); if (env.reduit){ lum.r = lum.t; lum.b = c.slice(); } lampe(); }
  function eclairer(){
    if (!eng) return false;
    var now = performance.now(), dt = lum.ts ? Math.min(.06, Math.max(.008, (now - lum.ts) / 1000)) : .016; lum.ts = now;
    var k = 1 - Math.exp(-dt * 9), d = lum.t - lum.r, m = Math.abs(d) > .01;
    if (m) lum.r += d * k; else lum.r = lum.t;
    for (var i = 0; i < 3; i++){ var e = lum.c[i] - lum.b[i]; if (Math.abs(e) > .004){ lum.b[i] += e * k; m = true; } else lum.b[i] = lum.c[i]; }
    var ds = lum.st - lum.s; if (ds){ lum.s = Math.abs(ds) < .03 ? lum.st : lum.s + ds * k; lampe(); m = true; }
    var C = eng.etat.ci; if (C && m){ C.rayon = env.jour ? 0 : lum.r; C.centre = lum.b.slice(); eng.etat.direct = true; lum.on = true; eng.redessiner(); return true; }
    /* Dernière image, nette, une fois la lumière posée. */
    if (lum.on){ lum.on = false; if (C && lum.r >= LARGE) C.rayon = 0; eng.redessiner(); }
    lum.ts = 0; return false;
  }
  /* Un seul mouvement fluide, court. */
  function duree(){ return env.reduit ? 0 : .7; }
  function appliquer(anim){ if (!eng) return; var d = anim ? duree() : 0; montrerEns(false); eng.poser(poseDe(st.vue), d); cadrage(d); teintes(); legendes(); syncUI(); if (trois()){ clearTimeout(tEns); tEns = setTimeout(function(){ if (!mort && trois()){ dessinerEns(); montrerEns(true); legendes(); } }, d * 1000 + 40); } }
  var MEMBRE = /^(avantbras_main|cuisse_genou|jambe_pied)$/;
  /* La dernière couche ne garde que l'axe du corps : un membre n'y a plus rien à montrer, le corps entier revient. */
  function setCouche(n){ n = Math.max(1, Math.min(7, n)); if (n === st.c) return; st.c = n; if (n === 7 && MEMBRE.test(st.r)) setRegion(""); if (eng){ eng.couche(n, 0, !env.reduit); lampe(); } teintes(); legendes(); syncUI(); redEns(); }
  /* La vue du corps entier est gardée en entrant dans une région, et rendue en sortant. */
  function noter(){ if (!st.r) st.v0 = {v: st.vue, c: st.cote}; }
  function setRegion(id, cs){ id = id === "torse" || id === "dos" ? "buste" : id; if (!REGI[id]) id = ""; if (id === st.r && (!cs || cs === st.cote)) return; if (st.c === 7 && MEMBRE.test(id)){ st.c = 6; if (eng) eng.couche(6, 0); } noter(); st.r = id; st.cote = cs || "R"; if (!id){ var v0 = st.v0 || {v: "face", c: "R"}; st.vue = v0.v; st.cote = v0.c; } st.sel = null; msg(null); appliquer(true); }
  function setVue(v, cs){ cs = cs || st.cote; if (v === st.vue && cs === st.cote) return; st.vue = v; st.cote = cs; appliquer(true); }
  function setReste(on){ st.reste = !!on; if (eng) cadrage(env.reduit ? 0 : .8); legendes(); syncUI(); }

  /* ---------- Vue d'ensemble (planche) : trois figures posées sur une même feuille ---------- */
  var ORDRE = ["face", "profil", "dos"], tEns = 0, posee = false;
  function camEns(i){ var m = marges(), mg = place(i, m), yaw = yawDe(REG[0], ORDRE[i], "R"), c; eng.marges(mg); c = eng.cadreCoupe([], qPose("planche", "R", FEM), yaw, 0, 1, mg); eng.viserCam(c, 0); return c; }
  function dessinerEns(){
    if (!eng || !ens) return; var W = root.clientWidth, H = root.clientHeight, m = marges(), x = ens.getContext("2d"), a = eng.etat.bouge; eng.coupes([], 0); eng.poser(qPose("planche", "R", FEM), 0); eng.etat.bouge = false;
    ORDRE.forEach(function(v, i){ var b = place(i, m); camEns(i); eng.etat.bande = [b.l, W - b.l - b.r]; eng.rendreMaintenant(); if (!i){ ens.width = cv.width; ens.height = cv.height; } var k = cv.width / W, g = place(i, m), sx = Math.round(g.l * k), sw = Math.round((W - g.l - g.r) * k); x.drawImage(cv, sx, 0, sw, cv.height, sx, 0, sw, cv.height); });
    camEns(ORDRE.indexOf(st.vue)); eng.etat.bouge = a; eng.etat.bande = root.classList.contains("c3-trois") ? [0, 1] : null; posee = true;
  }
  function montrerEns(on){ if (!ens) return; root.classList.toggle("c3-trois", !!on); if (eng) eng.etat.bande = on ? [0, 1] : null; if (!on) clearTimeout(tEns); }
  function redEns(){ if (posee && trois()){ dessinerEns(); legendes(); } }

  /* ---------- Couleurs ---------- */
  /* Ivoire partout, ou une teinte sobre par groupe. Un muscle choisi prend le rouge ; les autres s'éteignent sans disparaître. */
  var IV = env.jour ? "#fffdfb" : "#efe7e0", CHAIR = env.jour ? "#d9a596" : "#c98f7f", SO = A.Schema.sobres, GK = Object.keys(SO), VOIL = env.jour ? "#d9d3ce" : "#5d5753", ROU = env.jour ? "#dd1f10" : "#ff3323";
  function melange(a, b, t){ a = hexRgb(a); b = hexRgb(b); return "#" + a.map(function(v, i){ var x = Math.round((v + (b[i] - v) * t) * 255); return (x < 16 ? "0" : "") + x.toString(16); }).join(""); }
  function hexRgb(c){ var n = parseInt(String(c).replace("#", ""), 16); return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; }
  function teintes(){
    if (!eng) return; var es = st.sel != null ? eng.els[st.sel] : null, DE = A.Schema.DE, ch = es && es.a ? DE[es.a] : null;
    function ton(c){ c = st.grp && c || IV; if (es) c = melange(c, VOIL, .74); return [c, melange(c, "#000000", .45)]; }
    eng.palette({jour: !!env.jour, fond: function(g){ if (g === "coupe") return env.jour ? ["#d99a9a", "#b87c7c"] : ["#a65f5f", "#6d3a3a"]; if (es && ch && (g === ch || ch === "trap_h" && g === "trap_f" || ch === "trap_m" && g === "rhomb")) return [ROU, melange(ROU, "#000000", .4)]; return ton(SO[A.Schema.groupeCellule(g)]); }});
    /* Sous la surface, le muscle prend un ton de terre : il ne se confond pas avec l'os. */
    var P = GK.map(function(k){ return SO[k]; }).concat([""]).map(function(c){ c = st.grp && c || CHAIR; return es ? melange(c, VOIL, .7) : c; });
    eng.detail({jour: !!env.jour, sel: es && es.a ? function(e){ return e.a === es.a; } : es && !es.bl ? function(e){ return e === es; } : null, doux: true, grp: function(e){ var g = e.a && A.Rendus.groupeDe[e.a], i = GK.indexOf(g); return i < 0 ? GK.length : i; }, gcol: P});
    eng.redessiner();
  }

  /* ---------- Toucher ----------
     Un muscle touché : la vue vole vers sa région, sous l'angle où il se lit le mieux. Son nom s'affiche, sa fiche reste à portée ;
     elle ne s'ouvre pas, sauf si une fiche est déjà ouverte : elle passe alors au nouveau muscle. */
  var FORCE = {tibial_anterieur: "face", grand_dorsal: "dos", pec_clav: "face", pec_stern: "face", pec_abd: "face", petit_pectoral: "face", droit_abdomen: "face", sartorius: "face", trap_sup: "dos", scm: "face"};
  function vueDe(e, id, cs){
    if (e.a && FORCE[e.a]) return FORCE[e.a]; var r = REGI[id], best = null;
    VUES.forEach(function(v){ var n = eng.orientation(qPose("planche", cs, FEM), meme(e)), d; if (!n || Math.hypot(n[0], n[2]) < .12) return; d = Math.abs(ang(Math.atan2(n[0], n[2]) - yawDe(r, v[0], cs))) + (v[0] === st.vue ? -.18 : v[0] === "profil" ? .16 : 0); if (!best || d < best.d) best = {v: v[0], d: d}; });
    return best ? best.v : st.vue;
  }
  function voisin(x, y){ var b = null, bd = 1e9; eng.els.forEach(function(e, k){ if (!eng.etat.a[k] || !e.a || blanc(e)) return; var p = eng.projeter(k); if (!p) return; var d = Math.hypot(p.x - x, p.y - y); if (d < bd){ bd = d; b = e; } }); return b; }
  function allerVers(e, x, y){
    var p = e; if (e.bl && !e.a && !/^(main|pied|tete|cheveux)$/.test(e.g)) p = voisin(x, y) || e;
    var id = p.g === "tete" || p.g === "cheveux" ? "tete_cou" : p.g === "main" ? "avantbras_main" : p.g === "pied" ? "jambe_pied" : p.a && /^(pec_|trap_|grand_dorsal|grand_rond|rhomb|sous_epineux|dentele)/.test(p.a) && !(p.a === "trap_sup" && st.r === "tete_cou") ? "buste" : R0[p.r0]; if (!REGI[id]) return false;
    if (st.r && st.r !== id && st.sel == null && p !== e) id = st.r; var r = REGI[id], cs = r.lat ? p.s || (p.o && p.o[0] > 0 ? "L" : "R") : id === st.r ? st.cote : "R", v = p.a ? vueDe(p, id, cs) : st.vue; if (v === "profil" && p.s) cs = p.s;
    noter(); st.r = id; st.vue = v; st.cote = cs; return true;
  }
  function msg(e){ if (!env.surMuscle) return; if (!e || blanc(e) && !/^(tete|main|pied|cheveux)$/.test(e.g)) env.surMuscle(null); else env.surMuscle(e, nomExact(e, false).replace(/ \(.*\)$/, "")); }
  function choisir(k, x, y){
    if (!eng) return; if (k < 0){ if (env.quiz && env.quiz(null, api)) return; vide(); return; }
    var e = eng.els[k]; if (env.quiz && env.quiz(e, api)) return;
    allerVers(e, x, y); st.sel = e.a && !blanc(e) || !e.bl ? k : null; appliquer(true); msg(e);
    if (e.a && env.ficheOuverte && env.ficheOuverte()) env.fiche(e.a);
  }
  /* Toucher le vide : la fiche se ferme, le muscle reprend sa couleur ; encore une fois, le corps entier revient. */
  function vide(){ if (env.ficheOuverte && env.ficheOuverte()){ env.fermer(); return; } if (st.sel != null){ st.sel = null; msg(null); teintes(); cadrage(duree()); legendes(); syncUI(); return; } if (st.r) setRegion(""); }
  function lacher(){ if (st.sel == null) return; st.sel = null; msg(null); teintes(); legendes(); if (st.r) cadrage(duree()); }

  /* ---------- Noms ----------
     Un point sur la pièce, un trait fin, le nom au bord. Les noms se répartissent des deux côtés de la figure, sur une à trois lignes, sans jamais se toucher
     ni sortir de l'écran ; ils s'effacent dès que la scène bouge et se retracent au repos. */
  var lblT = 0, lblDu = false, mes = document.createElement("canvas").getContext("2d");
  function legendes(montrer){ clearTimeout(lblT); root.classList.remove("c3-lbl-on"); lblDu = false; if (!st.lbl || !eng || montrer === false) return; lblDu = true; eng.redessiner(); }
  function repos(){ if (!lblDu || mort || !st.lbl) return; lblDu = false; clearTimeout(lblT); lblT = setTimeout(function(){ if (mort || !st.lbl || !eng) return; if (eng.actif()){ lblDu = true; return; } tracer(); }, 90); }
  function court(n){ return n.replace(/ \(.*?\)| brachial$| du carpe| de la main$| du doigt$/g, "").replace(/ brachial, chef /, ", ").replace("Pectoral majeur claviculaire", "Haut du pectoral").replace("Pectoral majeur sternocostale", "Milieu du pectoral").replace("Pectoral majeur abdominale", "Bas du pectoral").replace("Droit de l'abdomen", "Abdos"); }
  function lignes(t, w, f){ mes.font = "650 " + f + "px Montserrat, system-ui"; var M = t.split(" "), L = [], l = "", i; if (M.some(function(x){ return mes.measureText(x).width > w; })) M = t.replace(/-/g, "- ").split(" "); for (i = 0; i < M.length; i++){ var e = l ? l + (/-$/.test(l) ? "" : " ") + M[i] : M[i]; if (l && mes.measureText(e).width > w){ L.push(l); l = M[i]; } else l = e; } L.push(l); return {l: L, w: Math.ceil(Math.max.apply(null, L.map(function(x){ return mes.measureText(x).width; }))) + 2}; }
  function etiquetteDe(e){
    if (!e) return "";
    if (e.bl && !e.a) return {main: "Main", pied: "Pied"}[e.g] || "";
    if (e.a){
      return nomExact(e, true);
    }
    return court(nomCourt(e));
  }
  function relever(cadreX, anIn){
    var W = cv.clientWidth, H = cv.clientHeight, an = anIn || eng.ancres(Math.min(280, Math.max(64, Math.round(W / 2.6))), Math.min(280, Math.max(64, Math.round(H / 2.6)))), par = {};
    an.forEach(function(a){ var e = eng.els[a.k], x = a.x * W, y = a.y * H, seuil = (e.a ? .00022 : .0012) * (trois() ? .3 : 1); if (e.c === 0 || blanc(e) && !/^(main|pied)$/.test(e.g) || /^(trap_f|cheveux|tete|cou)$/.test(e.g || "") || a.n < seuil || y < 60 || !e.a && e.c === 1 && !e.bl) return; if (!e.bl && !e.a && e.c !== 4) return;
      var n = etiquetteDe(e); if (!n) return; var g = x < cadreX, c = par[n] || (par[n] = {}), o = {k: a.k, x: x, y: y, n: a.n, nom: n, a: e.a || ""}; if (!c[g ? "g" : "d"] || c[g ? "g" : "d"].n < a.n) c[g ? "g" : "d"] = o; });
    return par;
  }
  /* Le coude du trait : court à l'horizontale devant le nom, puis droit vers le muscle. */
  function coude(l){ return l.c === "g" ? Math.max(l.xi + 10, Math.min(l.x - 6, l.xi + 22)) : Math.min(l.xi - 10, Math.max(l.x + 6, l.xi - 22)); }
  /* Où poser les noms. fig : {x0, x1 : bornes de la colonne de gauche et de celle de droite, t, b : hauteurs permises, s : silhouette}.
     Téléphone : deux colonnes collées aux bords de l'écran, qui n'occupent que le vide laissé par la figure à leur hauteur. Ordinateur : deux colonnes
     le long de la figure. Les plus grands muscles d'abord, chacun au plus près de son point ; celui qui n'a pas de place se tait (son nom s'affiche
     quand on le touche). Aucun nom ne touche la figure ni un autre nom, et les traits d'une colonne ne se croisent pas. */
  function repartir(par, fig, pris, max, choisi){
    var f = tel() ? 13 : 14, ih = tel() ? 15 : 17, esp = tel() ? 9 : 10, serre = tel() || trois(), S = fig.s, res = [], gap = tel() ? 9 : 16;
    function vide(c, y0, y1){ if (!serre) return c === "g" ? S.x0 - gap - fig.x0 : fig.x1 - S.x1 - gap; var a = Math.max(0, Math.floor((y0 - 5) / S.p)), b = Math.min(S.g.length - 1, Math.ceil((y1 + 5) / S.p)), m = c === "g" ? 1e9 : -1e9; for (; a <= b; a++) m = c === "g" ? Math.min(m, S.g[a]) : Math.max(m, S.d[a]); return Math.min(tel() ? fig.max : 1e9, c === "g" ? m - gap - fig.x0 : fig.x1 - m - gap); }
    /* Le trait de a passe-t-il sur le nom de b ? */
    function barre(a, b){ var xe = coude(a), x0 = b.c === "g" ? b.xi - b.w - 4 : b.xi - 4, x1 = x0 + b.w + 8, y0 = b.ly - b.h / 2 - 2, y1 = b.ly + b.h / 2 + 2; for (var i = 0; i <= 24; i++){ var x = a.x + (xe - a.x) * i / 24, y = a.y + (a.ly - a.y) * i / 24; if (x > x0 && x < x1 && y > y0 && y < y1) return true; } return false; }
    function loger(o, c, l){
      for (var k = 0; k < 90; k++) for (var sg = 1; sg > -2; sg -= 2){ if (!k && sg < 0) break; var y = l.y + sg * k * 4, w = vide(c, y - ih / 2, y + ih / 2), z, h, n; if (w < 24) continue; z = lignes(l.nom, w, f); for (n = 0; n < 3; n++){ h = z.l.length * ih; w = vide(c, y - h / 2, y + h / 2); if (z.w <= w || w < 24) break; z = lignes(l.nom, w, f); } if (z.w > w || z.l.length > (tel() && l.nom !== choisi ? 2 : 3)) continue; h = z.l.length * ih; if (y - h / 2 < fig.t || y + h / 2 > fig.b) continue;
        if (res.some(function(p){ return p.c === c && (Math.abs(p.ly - y) < (p.h + h) / 2 + esp || (p.y - l.y) * (p.ly - y) < 0); })) continue;
        var o = Object.assign({}, l, {c: c, ly: y, l: z.l, w: z.w, h: h, xi: serre ? c === "g" ? fig.x0 + z.w : fig.x1 - z.w : c === "g" ? S.x0 - gap : S.x1 + gap});
        if (res.some(function(p){ return barre(o, p) || barre(p, o); })) continue; return o; }
      return null;
    }
    Object.keys(par).filter(function(n){ return !pris[n]; }).map(function(n){ var o = par[n]; o.m = Math.max(o.g ? o.g.n : 0, o.d ? o.d.n : 0) * (o.g && o.g.a || o.d && o.d.a ? 1 : .2) * (n === choisi ? 1e6 : 1); o.nom = n; return o; }).sort(function(a, b){ return b.m - a.m; }).slice(0, max).forEach(function(o){
      var ng = res.filter(function(p){ return p.c === "g"; }).length, nd = res.length - ng, c1 = o.g && (!o.d || o.g.n > o.d.n * 1.6 || o.d.n <= o.g.n * 1.6 && ng <= nd) ? "g" : "d", c2 = c1 === "g" ? "d" : "g", r = loger(o, c1, o[c1]) || o[c2] && loger(o, c2, o[c2]); if (!r) return; res.push(r); pris[o.nom] = 1; });
    return res;
  }
  /* Relevé fusionné (silhouette + ancres en un seul readPixels). */
  function releveVue(W, H){
    var w = Math.min(trois() ? 560 : 280, Math.max(64, Math.round(W / 2.4))), h = Math.max(64, Math.round(H * w / (W || 1)));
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
      F3.forEach(function(f, i){ Object.keys(f.p).forEach(function(n){ var o = f.p[n], v = Math.max(o.g ? o.g.n : 0, o.d ? o.d.n : 0) * (i === 1 ? .55 : 1); if (!mieux[n] || v > mieux[n].v) mieux[n] = {v: v, i: i}; }); });
      F3.forEach(function(f, i){ var par = {}; Object.keys(f.p).forEach(function(n){ if (mieux[n].i === i) par[n] = f.p[n]; }); L = L.concat(repartir(par, {x0: f.g.l + 4, x1: W - f.g.r - 4, t: b0, b: b1, s: f.s}, pris, 40, "")); });
    }
    else { var rv2 = releveVue(W, H); L = repartir(rv2.p, {x0: m.nl != null ? m.nl : 14, x1: W - (m.nr != null ? m.nr : 14), t: b0, b: b1, s: rv2.s, max: W * .33}, pris, tel() ? 24 : 40, choisi); }
    st.noms = L; if (env.trier) L = env.trier(L); var svg = "", noms = "";
    L.sort(function(a, b){ return a.ly - b.ly; }).forEach(function(l, i){ var g = l.c === "g", xe = coude(l), on = l.nom === choisi;
      svg += '<g style="--i:' + i + '"' + (on ? ' class="on"' : "") + ' data-n="' + esc(l.nom) + '"><path pathLength="1" d="M' + l.x.toFixed(1) + " " + l.y.toFixed(1) + "L" + xe.toFixed(1) + " " + l.ly.toFixed(1) + "H" + (g ? l.xi + 4 : l.xi - 4).toFixed(1) + '"/><circle cx="' + l.x.toFixed(1) + '" cy="' + l.y.toFixed(1) + '" r="2.4"/></g>';
      noms += '<button type="button" data-k="' + l.k + '" data-n="' + esc(l.nom) + '" class="' + l.c + (on ? " on" : "") + '" style="--i:' + i + ";top:" + l.ly.toFixed(1) + "px;" + (g ? "right:" + (W - l.xi).toFixed(1) : "left:" + l.xi.toFixed(1)) + "px;width:" + l.w + 'px"><span>' + l.l.map(esc).join(" <br>") + "</span></button>"; });
    elFil.setAttribute("viewBox", "0 0 " + W + " " + H); elFil.innerHTML = svg; elNoms.innerHTML = noms; root.classList.add("c3-lbl-on"); if (env.surNoms) env.surNoms(L);
  }

  /* ---------- Gestes ----------
     Glisser : la figure s'incline sous le doigt (jamais plus d'un quart d'arc), puis finit seule vers la vue suivante ou revient. Une fois rapprochée,
     la feuille se déplace. Pincer, molette ou double toucher : zoom. */
  var ptr = {}, np = 0, glisse = false, x0 = 0, y0 = 0, pinch = 0, my2 = 0, mx2 = 0, survolT = 0, tT = 0, zP = 0, zT = 0, zL = 0, tWheel = 0;
  function incliner(dx){
    var W = cv.clientWidth || 1, a = .62 * Math.tanh(dx / W * 2.1), c = eng.etat.cam; if (!st.base) return;
    eng.etat.camA = null; eng.etat.interagit = true; c.yaw = st.base.y - a; if (st.r && !st.reste) eng.coupes(A.Coupes(eng.meta, st.r, cote(), c.yaw), 0); eng.redessiner();
  }
  function zoom(f){
    if (!eng) return; var now = Date.now(); if (now < zL) return; var a = eng.etat.cam.dist; eng.zoomer(f, .1, 90); var deb = Math.log(a * f / eng.etat.cam.dist); if (now - zT > 700) zP = 0; zT = now; if (Math.abs(deb) < 1e-4){ zP *= .5; return; } zP += deb;
    if (zP > .35 && st.r){ zP = 0; zL = now + 1300; setRegion(""); }
  }
  function deplacer(dx, dy){ var c = eng.etat.cam, k = 2 * Math.tan(3 * Math.PI / 360) * c.dist / cv.clientHeight, cy = Math.cos(c.yaw), sy = Math.sin(c.yaw); eng.etat.camA = null; c.tx -= cy * dx * k; c.tz += sy * dx * k; c.ty = Math.max(.02, Math.min(1.75, c.ty + dy * k)); eng.redessiner(); }
  function proche(){ return eng && eng.etat.d0 && eng.etat.cam.dist < eng.etat.d0 * .93; }
  function suivante(s){ var L = ORDRE, i = L.indexOf(st.vue) + s, c = st.cote; if (!st.r){ var C = [["face", "R"], ["profil", "R"], ["dos", "R"], ["profil", "L"]], j = C.findIndex(function(x){ return x[0] === st.vue && (x[0] !== "profil" || x[1] === st.cote); }); j = (j + s + 4) % 4; return {v: C[j][0], c: C[j][1]}; } return i < 0 || i > 2 ? {v: L[(i + 3) % 3], c: c} : {v: L[i], c: c}; }
  function tourner(s){ var x = suivante(s); setVue(x.v, x.c); }
  function purger(){ ptr = {}; np = 0; glisse = false; if (eng) eng.etat.interagit = false; root.classList.remove("c3-glisse"); }
  cv.addEventListener("pointerdown", function(e){
    if (!eng) return; if (e.isPrimary && np) purger(); ptr[e.pointerId] = {x: e.clientX, y: e.clientY}; np = Object.keys(ptr).length; try { cv.setPointerCapture(e.pointerId); } catch (er){}
    if (np === 1){ glisse = false; x0 = e.clientX; y0 = e.clientY; tT = Date.now(); } if (np === 2){ var p = Object.keys(ptr).map(function(k){ return ptr[k]; }); pinch = Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y); my2 = (p[0].y + p[1].y) / 2; mx2 = (p[0].x + p[1].x) / 2; glisse = true; eng.etat.interagit = true; } elBulle.hidden = true;
  });
  cv.addEventListener("pointermove", function(e){
    if (!eng) return;
    if (ptr[e.pointerId]){
      var p0 = ptr[e.pointerId], dx = e.clientX - p0.x, dy = e.clientY - p0.y; ptr[e.pointerId] = {x: e.clientX, y: e.clientY};
      if (np === 2){ var p = Object.keys(ptr).map(function(k){ return ptr[k]; }), d = Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y), m2 = (p[0].y + p[1].y) / 2, n2 = (p[0].x + p[1].x) / 2; eng.etat.interagit = true; if (pinch > 0 && d > 0) zoom(pinch / d); pinch = d; deplacer(n2 - mx2, m2 - my2); my2 = m2; mx2 = n2; legendes(false); return; }
      if (!glisse && Math.hypot(e.clientX - x0, e.clientY - y0) > (e.pointerType === "touch" ? 10 : 5)){ glisse = true; if (!trois()) legendes(false); root.classList.add("c3-glisse"); }
      if (!glisse || trois()) return;
      if (proche()) deplacer(dx, dy); else incliner(e.clientX - x0); return;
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
    if (eng && !glisse) designer(e.clientX, e.clientY); else if (eng && !trois()){ if (proche()) { eng.redessiner(); legendes(); } else rendreVue(e.clientX - x0, Date.now() - tT); }
    glisse = false;
  }
  /* Le doigt se lève : assez loin ou assez vif, la vue suivante arrive ; sinon la figure reprend sa place. */
  function rendreVue(dx, dt){
    if (Math.abs(dx) > cv.clientWidth * .2 || Math.abs(dx) > 34 && dt < 320){ tourner((dx > 0 ? 1 : -1) * (st.r && cote() === "L" ? -1 : 1)); return; }
    cadrage(env.reduit ? 0 : .35); legendes();
  }
  function annule(e){ if (!ptr[e.pointerId]) return; delete ptr[e.pointerId]; np = Object.keys(ptr).length; if (!np){ purger(); cadrage(env.reduit ? 0 : .35); legendes(); } }
  cv.addEventListener("pointerup", fin); cv.addEventListener("pointercancel", annule); cv.addEventListener("pointerleave", function(){ clearTimeout(survolT); elBulle.hidden = true; });
  /* Safari peut perdre la fin d'un doigt : plus aucun doigt sur l'écran, plus aucun pointeur actif. */
  function finDoigts(e){ if (mort || e.touches && e.touches.length || !np) return; var c = e.changedTouches && e.changedTouches[0], t = e.type === "touchend" && !glisse && np === 1 && c && Math.hypot(c.clientX - x0, c.clientY - y0) <= 12 && Date.now() - tT < 700; purger(); if (t) designer(c.clientX, c.clientY); else legendes(); }
  function perte(){ if (np){ purger(); legendes(); } } function masque(){ if (document.hidden) perte(); }
  document.addEventListener("touchend", finDoigts, {passive: true}); document.addEventListener("touchcancel", finDoigts, {passive: true}); window.addEventListener("blur", perte); document.addEventListener("visibilitychange", masque);
  cv.addEventListener("wheel", function(e){
    if (!eng) return; e.preventDefault();
    if (trois()){
      var r0 = cv.getBoundingClientRect(), col = colonne(e.clientX - r0.left);
      st.vue = ORDRE[col]; st.cote = "R"; montrerEns(false); eng.etat.bande = null; cadrage(0);
    }
    eng.etat.interagit = true; clearTimeout(tWheel); tWheel = setTimeout(function(){ if (eng){ eng.etat.interagit = false; eng.redessiner(); legendes(); } }, 180);
    if (e.ctrlKey || !proche()) zoom(Math.exp(Math.max(-60, Math.min(60, e.deltaY)) * (e.ctrlKey ? .006 : .0024))); else deplacer(-e.deltaX, -e.deltaY);
    legendes(false);
  }, {passive: false});
  cv.addEventListener("dblclick", function(e){
    if (!eng) return;
    if (trois()){ var r0 = cv.getBoundingClientRect(), col = colonne(e.clientX - r0.left); st.vue = ORDRE[col]; st.cote = "R"; montrerEns(false); eng.etat.bande = null; cadrage(0); zoom(.52); legendes(); return; }
    if (proche()){ cadrage(env.reduit ? 0 : .45); legendes(); } else { zoom(.52); legendes(); }
  });
  root.addEventListener("click", function(e){
    var b = e.target.closest("button"); if (!b) return; if (b.hasAttribute("data-retry")){ demarrer(); return; }
    if (b.dataset.k){ if (env.surNom && env.surNom(b)) return; var k = +b.dataset.k; if (trois()){ var l = (st.noms || []).filter(function(x){ return x.k === k && x.nom === b.dataset.n; })[0], i = l ? colonne(l.x) : 0; st.vue = ORDRE[i]; st.cote = "R"; camEns(i); } choisir(k, 0, 0); }
  });
  root.addEventListener("keydown", function(e){ if (e.target.closest("button, select, input")) return; var k = e.key; if (k === "ArrowUp") setCouche(st.c - 1); else if (k === "ArrowDown") setCouche(st.c + 1); else if (k === "ArrowLeft") tourner(-1); else if (k === "ArrowRight") tourner(1); else if (k === "+" || k === "="){ zoom(.75); legendes(); } else if (k === "-"){ zoom(1.33); legendes(); } else if (k === "Escape" && (st.r || st.sel != null)) vide(); else return; e.preventDefault(); e.stopPropagation(); });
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
      try { eng = A.C3D.creer(cv, d, {couche: st.c, style: "cine", objectif: 3, dprMax: 3, ombre: tel() ? 2048 : 4096, capture: false, transparent: true, exclure: exclure, surImage: function(actif){ var lm = eclairer(); if (!actif && !lm) repos(); }}); }
      catch (e){ elEtat.hidden = true; if (env.erreur) env.erreur(e); return; }
      elEtat.hidden = true; api.eng = eng; tl = root.clientWidth + "x" + root.clientHeight; root.classList.add("vivante"); appliquer(false); if (env.pret) env.pret(api);
    }).catch(function(e){ if (mort) return; if (e && e.message === "gzip"){ elEtat.hidden = true; if (env.erreur) env.erreur(e); return; } message("Le corps n'a pas pu être chargé (connexion ?).", true); });
  }
  var api = {eng: null, etat: st, racine: root, REG: REG, VUES: VUES, couche: setCouche, region: setRegion, vue: function(v, c){ setVue(v, c); }, tourner: tourner, reste: setReste, groupes: function(on){ st.grp = !!on; teintes(); syncUI(); redEns(); legendes(); }, legendes: function(v, precis){ st.lbl = !!v; if (precis != null) st.precis = !!precis; syncUI(); if (eng) cadrage(env.reduit ? 0 : .5); redEns(); legendes(); }, retracer: function(){ legendes(); }, recadrer: function(){ if (eng){ cadrage(env.reduit ? 0 : .5); legendes(); } }, lacher: lacher, vide: vide, noms: function(){ return st.noms || []; }, message: msg, etiquette: etiquetteDe, nomExact: nomExact,
    suspendre: function(on){ if (eng){ if (on) eng.veille(); else eng.reveil(); } },
    /* Aller à un muscle : sur la couche en cours s'il s'y voit, sinon en surface, sinon là où il se cache. */
    choisirId: function(id){
      if (!eng) return; function trouver(bl){ var k = -1; eng.els.forEach(function(e, i){ if (e.a !== id || e.ex || !!e.bl !== bl) return; var o = k >= 0 && eng.els[k]; if (!o || e.s === "R" && o.s !== "R" || e.s === o.s && e.i[1] > o.i[1]) k = i; }); return k; }
      var s = trouver(true), p = trouver(false), k = p >= 0 && (s < 0 || st.c > 1 && eng.els[p].l >= st.c) ? p : s; if (k < 0) return;
      var e = eng.els[k], c = e.bl ? 1 : st.c > 1 && e.l >= st.c ? st.c : Math.max(2, e.l); if (c !== st.c){ st.c = c; eng.couche(c, 0); } choisir(k, 0, 0); },
    detruire: function(){ mort = true; clearTimeout(lblT); clearTimeout(roT); clearTimeout(tEns); clearTimeout(tWheel); window.removeEventListener("resize", taille); document.removeEventListener("touchend", finDoigts); document.removeEventListener("touchcancel", finDoigts); window.removeEventListener("blur", perte); document.removeEventListener("visibilitychange", masque); if (RO) RO.disconnect(); if (eng) eng.detruire(); eng = null; host.innerHTML = ""; }};
  syncUI(); demarrer(); return api;
}
var NOMC = ["Surface", "Dessous", "Profond", "Contre l'os", "Cartilages", "Os", "Colonne"];
A.Vue3D = {monter: monter, NOMC: NOMC, VUES: VUES, REG: REG, POSES: POSES, charger: charger, exclure: exclure, qPose: qPose, qDeg: qDeg};
})();
