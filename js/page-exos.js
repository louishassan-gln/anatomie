/* Exos : la liste par muscle, la page Muscles, et la fiche d'un exercice en quatre volets (Placer, Combien, Mal, Autre). */
(function(){
"use strict";
var A = window.ATLAS, U = A.U, esc = U.esc;

/* Quatre activités cardio, montrées si le réglage « Avec cardio » est choisi (la recherche les trouve toujours). */
var ENDU = {
  course: {n: "Course sur route", mat: "Endurance", ev: "B", src: ["balsalobre2016", "nielsen2014", "willy2019"], alt: ["marche_elastique_fessier", "mollets_assis"],
    r: [["Mollets", ["gastro_med", "gastro_lat", "soleaire"], "P", "Le soléaire encaisse jusqu'à 6 à 8 fois le poids du corps à chaque appui."], ["Quadriceps", ["vaste_lateral", "vaste_medial", "vaste_intermediaire"], "P", "Freine l'écrasement à chaque réception de foulée."], ["Fessiers, ischios", ["grand_fessier", "bf_long", "semi_tendineux", "semi_membraneux"], "S", "Propulsent le bassin vers l'avant en fin d'appui."], ["Moyen fessier", ["moyen_fessier"], "T", "Tient le bassin horizontal sur un pied et empêche le genou de rentrer vers l'intérieur (prévention essuie-glace)."]],
    variantes: [["Cadence +5 à +10 % (foulée plus courte)", "Diminue immédiatement la contrainte fémoro-patellaire et la traction du tenseur du fascia lata au genou externe."], ["Côte douce (2 à 4 %)", "Réduit le choc d'impact excentrique tout en recrutant davantage mollets et chaîne postérieure."]],
    cons: {p: [["Pied", "se pose sous le bassin, pas loin devant"], ["Buste", "haut, regard loin"], ["Bras", "coudes pliés, épaules basses"], ["Rythme", "petits pas rapides, presque sans bruit"]], non: "grandes foulées talon loin devant", sent: "les mollets, puis les fessiers", autre: [["marche_elastique_fessier", "tient le bassin, soulage le genou"], ["mollets_assis", "mollets plus solides"]], ens: []},
    dose: [["Allure", "pouvoir parler sans s'essouffler, 8 fois sur 10"], ["Avancer", "un peu plus chaque semaine, jamais le double"], ["Repos", "24 à 48 h après une grosse séance de jambes"]]},
  trail: {n: "Trail et montée", mat: "Endurance", ev: "B", src: ["balsalobre2016", "aderem2015", "martin2021ankle"], alt: ["fente_arriere_halteres", "marche_elastique_fessier"],
    r: [["Quadriceps", ["vaste_lateral", "vaste_medial", "vaste_intermediaire", "droit_femoral"], "P", "Freine le corps en s'allongeant à chaque pas de descente : source majeure de courbatures."], ["Fessiers", ["grand_fessier"], "P", "Hissent le centre de gravité dans les pentes raides."], ["Mollets, tibial antérieur", ["gastro_med", "gastro_lat", "soleaire", "tibial_anterieur"], "S", "Absorbent la pente et relèvent la pointe de pied au-dessus des racines."], ["Moyen fessier, fibulaires", ["moyen_fessier", "fibulaire_long"], "T", "Verrouillent le bassin et protègent la cheville contre l'entorse en dévers."]],
    variantes: [["Avec bâtons en montée", "Décharge 15 à 20 % de l'effort des quadriceps vers le grand dorsal et les triceps."], ["Montée sèche", "Développe le moteur cardio et les fessiers avec très peu de stress articulaire au genou."]],
    cons: {p: [["Lacets", "serrés au cou-de-pied"], ["Montée", "pousser dans les hanches, mains sur les cuisses"], ["Descente", "petits pas rapides, genoux souples"], ["Regard", "trois pas devant, pas sur les pieds"]], non: "grandes enjambées jambes raides en descente", sent: "les cuisses en descente, les fessiers en montée", autre: [["fente_arriere_halteres", "prépare les cuisses aux descentes"], ["marche_elastique_fessier", "protège l'extérieur du genou"]], ens: []},
    dose: [["Allure", "marcher dès que la pente devient raide"], ["Avancer", "ajouter la descente peu à peu"], ["Repos", "24 à 48 h après une grosse séance de jambes"]]},
  natation: {n: "Natation, crawl", mat: "Endurance", ev: "B", src: ["natation2023", "has2023epaule"], alt: ["face_pull", "pull_over_poulie"],
    r: [["Grand dorsal", ["grand_dorsal", "grand_rond"], "P", "Tire le corps par-dessus l'appui de la main dans l'eau."], ["Pectoral", ["pec_stern"], "S", "Stabilise et amorce la prise d'appui sous l'eau."], ["Épaule, coiffe", ["delt_ant", "delt_moy", "sus_epineux", "sous_epineux"], "S", "Guident le retour aérien et centrent la tête humérale à chaque coup de bras."], ["Dentelé, abdos", ["dentele_anterieur", "droit_abdomen", "transverse"], "T", "Plaquent l'omoplate et maintiennent le corps horizontal à fleur d'eau."]],
    variantes: [["Respiration bilatérale (3 temps)", "Supprime l'asymétrie cervicale et répartit la charge sur les deux coiffes des rotateurs."], ["Nage avec tuba frontal", "Permet de nager nuque parfaitement neutre en cas de raideur cervicale."]],
    cons: {p: [["Main", "entre dans l'eau face à l'épaule"], ["Coude", "reste haut sous l'eau"], ["Buste", "roule d'un côté puis de l'autre"], ["Tête", "regard vers le fond, nuque longue"], ["Souffle", "à droite et à gauche, tous les 3 bras"]], non: "main qui croise devant la tête", sent: "le dos, sous les bras", autre: [["face_pull", "renforce l'arrière de l'épaule"], ["pull_over_poulie", "le même geste, hors de l'eau"]], ens: []},
    dose: [["Allure", "garder le même geste jusqu'au bout"], ["Avancer", "quelques longueurs de plus par semaine"], ["Repos", "s'arrêter quand l'épaule fatigue"]]},
  rando: {n: "Randonnée avec sac", mat: "Endurance", ev: "B", src: ["vanleeuwen2016", "blanpied2017"], alt: ["fente_arriere_halteres", "pallof_press"],
    r: [["Quadriceps, fessiers", ["vaste_lateral", "vaste_medial", "grand_fessier"], "P", "Portent et déplacent la masse combinée du corps et du sac."], ["Mollets", ["gastro_med", "gastro_lat", "soleaire"], "S", "Stabilisent la cheville et propulsent le pas sur plusieurs heures."], ["Lombaires, trapèze", ["erecteurs", "trap_sup", "transverse"], "S", "Empêchent le tronc de plier sous le porte-à-faux arrière du sac."], ["Moyen fessier", ["moyen_fessier"], "T", "Tient le bassin stable sous charge asymétrique à chaque franchissement."]],
    variantes: [["Double bâton actif", "Répartit l'effort de stabilisation entre train inférieur, grand dorsal et triceps."], ["Sac allégé (< 10–12 % du poids de corps)", "Divise fortement l'apparition des douleurs cervicales, lombaires et plantaires."]],
    cons: {p: [["Ceinture", "serrée sur les hanches : elle porte le sac"], ["Bretelles", "juste assez pour plaquer le sac"], ["Lourd", "contre le dos, au milieu du sac"], ["Bâtons", "coudes à angle droit"]], non: "tout le poids sur les épaules", sent: "les cuisses et les fessiers", autre: [["fente_arriere_halteres", "prépare les genoux aux descentes"], ["pallof_press", "ventre solide sous le sac"]], ens: []},
    dose: [["Sac", "rester sous 12 % du poids du corps"], ["Avancer", "d'abord plus long, ensuite plus lourd"], ["Repos", "une pause avant que le pas devienne lourd"]]}
};
Object.keys(ENDU).forEach(function(k){
  var e = ENDU[k], m = {}; e.id = k; e.cat = "Endurance"; e.hv = "cardio course endurance"; e.endu = 1;
  e.r.forEach(function(r){ r[1].forEach(function(i){ if (!m[i]) m[i] = r[2]; }); }); e.m = m;
});
A.ENDU = ENDU;

function trouver(id){ return A.EXOS[id] || ENDU[id]; }
function est2D(e){ return !!e.endu || !!e.hors3d || !A.GESTES[e.id]; }
function groupe1(e){ for (var i = 0; i < e.r[0][1].length; i++){ var g = U.groupeDe[e.r[0][1][i]]; if (g) return g; } return "pecs"; }
function maj1(t){ return t.charAt(0).toUpperCase() + t.slice(1); }
/* Le nom court, unique, puis la précision : ["Développé haltères", "Haltères"]. */
A.nomExo = function(e){ var n = decouper(e), c = consigne(e); return [c && c.court || n[0], n[1]]; };
function decouper(e){ var i = e.n.indexOf(", "), n = i < 0 ? [e.n, ""] : [e.n.slice(0, i), e.n.slice(i + 2)], p = /^(.+?) \(([^)]+)\)$/.exec(n[0]); if (p && !n[1]) n = [p[1], p[2]]; return [n[0], n[1] ? maj1(n[1]) : e.mat === "Endurance" ? "Cardio" : e.mat]; }
function consigne(e){ return e.cons || A.CONSIGNES && A.CONSIGNES[e.id] || null; }

/* Les trois dernières fiches vues, la plus récente d'abord : « Reprendre ». */
A.vus = function(){ return (U.P.vus || []).map(trouver).filter(Boolean); };
function voir(e){ U.garder("vus", [e.id].concat((U.P.vus || []).filter(function(x){ return x !== e.id; })).slice(0, 3)); }

/* Recherche d'un exercice : le nom exact d'abord, puis le nom usuel, puis le muscle. o : {flou, syn, brut} ; rend [{e, s}] sur 100. */
A.chercherExos = function(q, o){
  o = o || {}; function M(t){ return U.plat(t || "").split(/[^a-z0-9]+/).filter(Boolean); }
  function s1(w){ return w.length > 3 && /[sx]$/.test(w) ? w.slice(0, -1) : w; }
  function k(T, w){ for (var i = 0; i < T.length; i++) if (T[i].indexOf(w) === 0 || o.flou && A.proche(w, T[i])) return i; return -1; }
  var W = M(q).map(s1), but = W.join(" ");
  return U.EX.concat(Object.keys(ENDU).map(function(id){ return ENDU[id]; })).map(function(e){
    var c = consigne(e), tete = M(decouper(e)[0]).map(s1), n = M(e.n + " " + (c && c.court || "")), v = M((e.hv || "") + " " + e.mat + " " + (o.syn && o.syn[e.id] || "")), g = U.G[groupe1(e)], m = M(e.r[0][0] + " " + (g ? g.n : "")), s = 0;
    for (var i = 0; i < W.length; i++){ var x = k(n, W[i]), p = x === 0 ? 10 : x > 0 ? 8 : k(v, W[i]) >= 0 ? 6 : k(m, W[i]) >= 0 ? 3 : 0; if (!p) return null; s += p; }
    s = 44 + 2.4 * s / W.length; var t = tete.join(" "), sy = M(o.syn && o.syn[e.id]).join(" ");
    if (c && c.court && M(c.court).map(s1).join(" ") === but) s += 36; else if (t === but) s += 30; else if ((sy + " ").indexOf(but + " ") === 0) s += 34; else if (sy.indexOf(but) >= 0 && but.length > 1) s += 14; else if (t.indexOf(but) === 0) s += 6;
    return {e: e, s: s - n.length * .5 - (e.hors3d || e.endu ? 5 : 0) + (e.moi ? 1.5 : 0) + (U.estFav(e.id) ? 2 : 0)};
  }).filter(Boolean).sort(function(a, b){ return b.s - a.s; });
};

/* ---------- Une ligne : le nom, la précision, le geste au bout ---------- */
var ioi = window.IntersectionObserver ? new IntersectionObserver(function(l){ l.forEach(function(q){ if (q.isIntersecting){ peindreG(q.target); ioi.unobserve(q.target); } }); }, {rootMargin: "400px 0px"}) : null;
function peindreG(g){ if (g.dataset.b){ g.style.backgroundImage = "url(" + g.dataset.b + ")"; delete g.dataset.b; } }
function images(r){ U.$$(".geste[data-b]", r).forEach(function(g){ if (ioi) ioi.observe(g); else peindreG(g); }); }
function vignette(e){ return est2D(e) ? '<i class="lx-c" aria-hidden="true"></i>' : '<i class="geste" data-b="img/gestes/' + e.id + U.suf() + '.webp" aria-hidden="true"></i>'; }
function ligne(e, sous){ var n = A.nomExo(e); return '<a class="lx" href="#exo-' + U.lien(e.id) + '" data-id="' + e.id + '"><span><b>' + esc(n[0]) + "</b><small>" + esc(sous || n[1]) + "</small></span>" + vignette(e) + "</a>"; }
A.ligneExo = ligne; A.imagesExo = images;
A.tuileExo = function(e){ return '<a class="tu" href="#exo-' + U.lien(e.id) + '">' + (est2D(e) ? "" : U.geste(e.id)) + "<b>" + esc(A.nomExo(e)[0]) + "</b></a>"; };
/* Appui long : le geste joue dans la ligne. */
document.addEventListener("pointerdown", function(ev){
  var a = ev.target.closest(".lx, .tu"), g = a && U.$(".geste", a); if (!g) return;
  var t = setTimeout(function(){ g.classList.add("joue"); }, 260), f = function(){ clearTimeout(t); setTimeout(function(){ g.classList.remove("joue"); }, 200); document.removeEventListener("pointerup", f); document.removeEventListener("pointercancel", f); };
  document.addEventListener("pointerup", f); document.addEventListener("pointercancel", f);
});

/* Le corps de face et de dos, muscles allumés : à la place de la figure animée quand il n'y a pas de geste dessiné. */
function carteMuscles(host, e){
  host.innerHTML = '<div class="fx-carte2d"></div>'; var K = ["face", "dos"].map(function(v){ return U.Carte(host.firstChild, {vue: v}); });
  function seul(ids){ var et = {}; if (ids) ids.forEach(function(m){ et[m] = 1; }); else Object.keys(e.m || {}).forEach(function(m){ et[m] = e.m[m] === "P" ? 1 : e.m[m] === "S" ? .45 : .2; }); K.forEach(function(c){ c.allumer(et); }); }
  seul(null); return {seul: seul};
}

/* ---------- Exos : un muscle à la fois, choisi en bas sous le pouce ---------- */
var mem = {s: null, mat: "", repris: false};
var MAT = ["Machine", "Poulie", "Haltères", "Barre", "Poids du corps", "Élastique"];
function famille(m){ return /poulie/i.test(m) ? "Poulie" : /halt/i.test(m) ? "Haltères" : /machine|presse|guid|smith/i.test(m) ? "Machine" : /^barre( ez)?$/i.test(m) ? "Barre" : /elast|élast/i.test(m) ? "Élastique" : "Poids du corps"; }
function groupes(){ return (U.favoris().some(trouver) ? [{id: "gardes", n: "Gardés", s: []}] : []).concat(U.GR, U.P.sport === "endurance" ? [{id: "cardio", n: "Cardio", s: []}] : []); }
A.listeDe = function(){ var v = A.vus()[0]; return "exos-" + (v ? v.endu ? "cardio" : groupe1(v) : U.P.groupe); };

A.PageExos = function(h, arg){
  var G = groupes(), k = 0, sens = 0, exLec = null, grId = "", minuteur = 0;
  function rang(id){ for (var i = 0; i < G.length; i++) if (G[i].id === id) return i; return -1; }
  function viser(a){ k = Math.max(0, rang(a) >= 0 ? rang(a) : rang(U.P.groupe) >= 0 ? rang(U.P.groupe) : rang("pecs")); }
  viser(arg);
  h.innerHTML = '<div class="ex"><h1 class="cache"></h1><nav class="ex-m" aria-label="Muscles"></nav><div class="ex-c"><div class="ex-t mots" data-x="parties"></div><div class="ex-r"></div><div class="ex-l" data-x="liste"></div></div>' +
    '<div class="ex-s" data-x="muscle"><div class="ex-g"></div><button type="button" class="dep ex-k" aria-haspopup="listbox"></button></div><div class="ex-gr" aria-hidden="true"></div></div>';
  var l = U.$(".ex-l", h), t = U.$(".ex-t", h), g = U.$(".ex-g", h), mt = U.$(".ex-k", h), nav = U.$(".ex-m", h), gr = U.$(".ex-gr", h), rp = U.$(".ex-r", h);

  function exos(id, s){
    if (id === "cardio") return Object.keys(ENDU).map(trouver); if (id === "gardes") return U.favoris().map(trouver).filter(Boolean);
    var q = U.G[id]; return U.exosPour(s == null || !q.s[s] ? q.ids : q.s[s][1]).un.map(function(x){ return x.e; });
  }
  function rendre(){
    var o = G[k], T = exos(o.id, mem.s), L = mem.mat ? T.filter(function(e){ return famille(e.mat) === mem.mat; }) : T, plus = o.s.length > 1;
    U.garder("groupe", o.id); U.$("h1", h).textContent = "Exos : " + o.n;
    t.innerHTML = plus ? ['<button type="button" data-s="" aria-pressed="' + (mem.s == null) + '">Tout</button>'].concat(o.s.map(function(x, i){ return '<button type="button" data-s="' + i + '" aria-pressed="' + (mem.s === i) + '">' + esc(x[0]) + "</button>"; })).join("") : "";
    po.v.innerHTML = "<b>" + esc(o.n) + "</b> <small>" + L.length + "</small>"; po.el.setAttribute("aria-label", "Muscle : " + o.n + ", " + L.length + (L.length > 1 ? " exercices" : " exercice") + ". Entrée : choisir dans la liste"); mt.textContent = mem.mat || "Tout matériel";
    nav.innerHTML = G.map(function(x, i){ return '<button type="button" data-g="' + i + '"' + (i === k ? ' aria-current="true"' : "") + ">" + esc(x.n) + "</button>"; }).join("");
    l.innerHTML = L.map(function(e){ return ligne(e); }).join("") || '<p class="vide">Rien avec ce matériel. <button type="button" class="ex-0">Voir tout le matériel</button></p>'; images(l);
    if (!U.calme() && sens && l.animate){ po.v.firstChild.animate([{opacity: 0, transform: "translateX(" + 22 * sens + "px)"}, {opacity: 1, transform: "none"}], {duration: 180, easing: "ease-out"}); l.animate([{opacity: .2}, {opacity: 1}], {duration: 180}); } sens = 0;
    if (L.length) montrer(L[0]);
  }
  function ecrire(i){ i = (i + G.length) % G.length; if (i === k) return; sens = i > k ? 1 : -1; if (Math.abs(i - k) === G.length - 1) sens = -sens; k = i; mem.s = null; rendre(); scrollTo(0, 0); var a = "exos-" + G[k].id; try { history.replaceState(null, "", "#" + a); A.icih(a); } catch (e){} }
  /* Le nom du muscle se maintient et se glisse ; le toucher ouvre les 12 muscles. */
  var x0 = 0, dx = 0; g.addEventListener("pointerdown", function(e){ x0 = e.clientX; dx = 0; }); g.addEventListener("pointermove", function(e){ if (e.buttons || e.pointerType === "touch") dx = Math.max(dx, Math.abs(e.clientX - x0)); });
  var po = A.Curseur.poignee(g, {c: "mot", nom: "Muscle", lire: function(){ return k; }, ecrire: ecrire, px: 64, prec: "Muscle précédent", suiv: "Muscle suivant"});
  po.el.addEventListener("click", function(e){ if (!e.target.closest(".rg-fl") && dx <= 8) A.vers("muscles"); }); po.el.addEventListener("keydown", function(e){ if (e.key === "Enter" && e.target === po.el) A.vers("muscles"); });
  h.addEventListener("click", function(ev){
    var b = ev.target.closest("button"); if (!b) return;
    if (b.dataset.s != null){ mem.s = b.dataset.s === "" ? null : +b.dataset.s; rendre(); scrollTo(0, 0); var bs = U.$$("button", t), on = bs[mem.s == null ? 0 : mem.s + 1]; if (on) on.focus({preventScroll: true}); }
    else if (b.dataset.g != null) ecrire(+b.dataset.g);
    else if (b.classList.contains("ex-0")){ mem.mat = ""; rendre(); }
    else if (b === mt){ var T = exos(G[k].id, mem.s); U.deplier(b, [{t: "Tout matériel", s: T.length, v: "", actif: !mem.mat}].concat(MAT.map(function(v){ return {t: v, s: T.filter(function(e){ return famille(e.mat) === v; }).length, v: v, actif: mem.mat === v}; }).filter(function(c){ return c.s; })), function(c){ mem.mat = c.v; rendre(); scrollTo(0, 0); }); }
  });
  /* À l'ouverture du site : reprendre la dernière fiche en un toucher. */
  var der = A.vus()[0]; if (!mem.repris && der) rp.innerHTML = '<a href="#exo-' + U.lien(der.id) + '"><small>Reprendre</small><b>' + esc(A.nomExo(der)[0]) + "</b></a>"; mem.repris = true;

  /* Sur ordinateur, la ligne survolée joue en grand à droite. */
  function montrer(e){
    if (U.tel() || !e || grId === e.id) return; grId = e.id;
    if (est2D(e)){ if (exLec){ exLec.detruire(); exLec = null; } gr.innerHTML = "<div></div>"; carteMuscles(gr.firstChild, e); return; }
    if (A.Scene.possible()){ if (exLec){ exLec.vers(e.id, e); return; } gr.innerHTML = '<div class="stage"></div>'; exLec = A.Scene.Lecteur(gr.firstChild, e.id, {ex: e, haut: 60, bas: 60}); return; }
    gr.innerHTML = U.geste(e.id, "joue");
  }
  l.addEventListener("pointerover", function(e){ var a = e.pointerType === "mouse" && e.target.closest(".lx"); if (!a) return; clearTimeout(minuteur); minuteur = setTimeout(function(){ montrer(trouver(a.dataset.id)); }, 120); });
  l.addEventListener("focusin", function(e){ var a = e.target.closest(".lx"); if (a) montrer(trouver(a.dataset.id)); });
  rendre();
  return {aller: function(a){ viser(a); mem.s = null; rendre(); scrollTo(0, 0); }, detruire: function(){ clearTimeout(minuteur); if (exLec) exLec.detruire(); }};
};

/* ---------- Muscles : le corps et les 12 noms ; toucher l'un ou l'autre ouvre ses exercices ---------- */
A.PageMuscles = function(h){
  h.innerHTML = '<div class="pm"><h1 class="cache">Choisir un muscle</h1><div class="pm-c" data-x="carte"></div><ul class="pm-l" data-x="noms-g">' + U.GR.map(function(g){ return '<li><a href="#exos-' + g.id + '" data-g="' + g.id + '"' + (g.id === U.P.groupe ? ' aria-current="true"' : "") + ">" + esc(g.n) + "</a></li>"; }).join("") + "</ul></div>";
  var K = ["face", "dos"].map(function(v){ return U.Carte(U.$(".pm-c", h), {vue: v, toucher: function(id){ var g = U.groupeDe[id]; if (g){ allumer(g); setTimeout(function(){ prendre(g); }, 200); } }}); });
  function allumer(g){ var et = {}; if (U.G[g]) U.G[g].ids.forEach(function(i){ et[i] = 1; }); K.forEach(function(c){ c.allumer(et); }); U.$$("[data-g]", h).forEach(function(a){ a.classList.toggle("on", a.dataset.g === g); }); }
  function prendre(g){ mem.s = null; A.vers("exos-" + g, true); }
  var ul = U.$(".pm-l", h);
  ["pointerdown", "pointerover", "focusin"].forEach(function(n){ ul.addEventListener(n, function(e){ var a = e.target.closest("a"); if (a && (n !== "pointerover" || e.pointerType === "mouse")) allumer(a.dataset.g); }); });
  ul.addEventListener("click", function(e){ var a = e.target.closest("a"); if (!a || e.metaKey || e.ctrlKey) return; e.preventDefault(); prendre(a.dataset.g); });
  allumer(U.G[U.P.groupe] ? U.P.groupe : "pecs"); return {detruire: function(){}};
};

/* L'endroit d'une douleur → les muscles à rougir sur la figure. */
var FL = ["flechisseurs_doigts", "flechisseur_radial_carpe", "flechisseur_ulnaire_carpe"], EX = ["extenseurs_radiaux_carpe", "extenseur_doigts", "extenseur_ulnaire_carpe", "brachio_radial"], QU = ["vaste_lateral", "vaste_medial", "vaste_intermediaire", "droit_femoral"], MO = ["gastro_med", "gastro_lat", "soleaire"], TR = ["triceps_long", "triceps_lat", "triceps_med"], AD = ["long_adducteur", "court_adducteur", "grand_adducteur", "gracile", "pectine"];
var LIEU = {nuque: ["trap_sup", "splenius", "elevateur_scapula"], trapeze: ["trap_sup"], haut_dos: ["trap_moyen", "rhomboides"], epaule_avant: ["delt_ant"], epaule_cote: ["delt_moy"], epaule_arriere: ["delt_post"], pectoral: ["pec_clav", "pec_stern", "pec_abd"], cotes: ["oblique_externe", "dentele_anterieur"], biceps: ["biceps_long", "biceps_court"], triceps: TR, coude_int: FL, coude_ext: EX, coude_arriere: TR, avant_bras: FL.concat(EX), poignet: FL.concat(EX), main: FL.concat(EX), abdomen: ["droit_abdomen"], aine: AD, bas_dos: ["erecteurs", "multifides"], hanche_cote: ["moyen_fessier"], fesse: ["grand_fessier"], cuisse_avant: QU, cuisse_int: AD, cuisse_arriere: ["bf_long", "bf_court", "semi_tendineux", "semi_membraneux"], genou_avant: QU, tibia: ["tibial_anterieur"], mollet: MO, achille: MO};

/* ---------- La fiche : la figure reste, seul le bas change ---------- */
var VOLETS = {placer: "Se placer", combien: "Combien", mal: "Mal", autre: "Autre exercice"};
A.PageExo = function(h, arg){
  var p = (arg || "").split("/"), e = trouver(p[0]), v = VOLETS[p[1]] ? p[1] : "placer";
  if (!e){ setTimeout(function(){ A.vers("exos", true); }); return null; }
  var plat = est2D(e), J = null, C2 = null, vol = null, seul = -1, joue = false, ph = 0, anim = 0, mort = false;
  h.innerHTML = '<article class="fx' + (plat ? " plat" : "") + '"><div class="fx-g" data-x="geste">' + (plat ? '<div class="stage-2d"></div>' : '<div class="stage"></div><div class="fx-gl" role="slider" tabindex="0" aria-label="Le geste : glisser pour avancer, toucher pour arrêter ou lancer" aria-valuemin="0" aria-valuemax="100"></div><span class="jp" aria-hidden="true"><i></i><i></i></span>') +
    '<button type="button" class="fx-k" data-x="garder"></button><i class="fx-p" aria-hidden="true"><i></i></i></div><div class="fx-d"><header class="fx-n" data-x="nom-exo"><h1></h1><p></p></header><section class="fx-v" aria-live="off"></section></div></article>';
  var st = U.$(".stage", h), d = U.$(".fx-v", h), gl = U.$(".fx-gl", h), fil = U.$(".fx-p i", h), bj = U.$(".jp", h), bk = U.$(".fx-k", h);

  /* ---------- la figure ---------- */
  function trace(t){ ph = t; fil.style.transform = "scaleX(" + t.toFixed(3) + ")"; if (gl) gl.setAttribute("aria-valuenow", Math.round(t * 100)); }
  function jouer(x){ if (!J) return; cancelAnimationFrame(anim); joue = J.jouer(x); bj.classList.toggle("lit", joue); if (joue) lache(); }
  function lache(){ U.$$('.cs [aria-pressed="true"]', d).forEach(function(b){ b.setAttribute("aria-pressed", "false"); }); }
  function poser(t){ if (!J) return; joue = false; bj.classList.remove("lit"); t = Math.max(0, Math.min(1, t)); J.a(t); trace(t); }
  /* Aller doucement jusqu'à un moment du geste (0 : début, 1 : fin de l'effort). */
  function phase(t){ if (!J) return; cancelAnimationFrame(anim); if (U.calme()){ poser(t); return; } var t0 = ph, d0 = performance.now(); (function f(n){ if (mort) return; var q = Math.min(1, Math.max(0, (n - d0) / 420)); poser(t0 + (t - t0) * A.Scene.adou(q)); if (q < 1) anim = requestAnimationFrame(f); })(d0); }
  function isoler(ids){ if (J) J.seul(ids); else if (C2) C2.seul(ids); }
  if (gl){
    var g = null;
    gl.addEventListener("pointerdown", function(ev){ if (ev.button) return; g = {x: ev.clientX, t: ph, ok: false}; });
    gl.addEventListener("pointermove", function(ev){ if (!g) return; var dx = ev.clientX - g.x; if (!g.ok){ if (Math.abs(dx) < 6) return; g.ok = true; g.x = ev.clientX; dx = 0; g.t = ph; cancelAnimationFrame(anim); lache(); try { gl.setPointerCapture(ev.pointerId); } catch (x){} } poser(g.t + dx / Math.min(300, gl.clientWidth * .7)); });
    gl.addEventListener("pointerup", function(){ if (g && !g.ok) jouer(); g = null; }); gl.addEventListener("pointercancel", function(){ g = null; });
    gl.addEventListener("keydown", function(ev){ var q = {ArrowLeft: -.05, ArrowDown: -.05, ArrowRight: .05, ArrowUp: .05}[ev.key]; if (q){ ev.preventDefault(); lache(); poser(ph + q); } else if (ev.key === " " || ev.key === "Enter"){ ev.preventDefault(); jouer(); } });
  }

  /* ---------- les volets ---------- */
  function placer(){
    var c = consigne(e), L = c ? c.p : (e.regl || []).slice(0, 2).map(function(x, i){ return [i ? "" : "Réglage", x]; }).concat((e.fais || []).slice(0, 2).map(function(x, i){ return [i ? "" : "Geste", x]; }));
    if (!L.length) L = [["Geste", e.cue]]; var non = c ? c.non : (e.evite || [])[0];
    d.innerHTML = '<ol class="cs" data-x="placer">' + L.map(function(x){ var tag = J && x[2] != null ? "button" : "div"; return "<li><" + tag + (tag === "button" ? ' type="button" aria-pressed="false" data-p="' + x[2] + '"' : "") + "><em>" + esc(x[0]) + "</em><span>" + esc(maj1(x[1])) + "</span></" + tag + "></li>"; }).join("") +
      (non ? '<li class="non"><div><em>Non</em><span>' + esc(maj1(non)) + "</span></div></li>" : "") + "</ol>" + savoir();
  }
  function savoir(){
    var N = {P: ["1", "travaille en premier"], S: ["½", "vient en aide"], T: ["0", "stabilise"]};
    return '<details class="plis sv" data-x="savoir"><summary>En savoir plus</summary>' +
      '<h3>Muscles</h3><ol class="sv-m" data-x="rang">' + e.r.map(function(r, i){ return '<li><button type="button" data-r="' + i + '" aria-pressed="false"><em>' + N[r[2]][0] + "</em><span><b>" + esc(r[0]) + "</b><small>" + esc(r[3]) + "</small></span></button></li>"; }).join("") + '</ol><p class="petit">Ce que compte une série pour chaque muscle : 1 s\'il travaille en premier, ½ s\'il aide, 0 s\'il stabilise.</p>' +
      (e.variantes && e.variantes.length ? '<h3>Variantes</h3><ul class="sv-l" data-x="variantes">' + e.variantes.map(function(x){ return "<li><b>" + esc(x[0]) + "</b><span>" + esc(x[1]) + "</span></li>"; }).join("") + "</ul>" : "") +
      (e.sci ? '<div data-x="science"><h3>Pourquoi</h3><p class="sv-t">' + e.sci.l.map(esc).join("</p><p class=\"sv-t\">") + "</p></div>" : "") +
      U.preuve(e.ev || "B") + U.sources(e.src || []) + "</details>";
  }
  function combien(){
    if (e.endu){ d.innerHTML = '<ol class="cs">' + e.dose.map(function(x){ return "<li><div><em>" + esc(x[0]) + "</em><span>" + esc(maj1(x[1])) + "</span></div></li>"; }).join("") + "</ol>"; return; }
    if (A.Combien && A.Combien.monter) vol = A.Combien.monter(d, {exo: e}); else d.innerHTML = '<div class="lns"><a href="#methode">Séries, répétitions et repos</a></div>';
  }
  function mal(){
    if (A.Mal && A.Mal.monter && !e.endu){ vol = A.Mal.monter(d, {exo: e, figure: {zone: function(z){ var L = LIEU[z] || /^genou/.test(z || "") && QU || []; isoler(L.length ? L : null); }}}); return; }
    var P = A.DOULEURS.filter(function(x){ return x.exos.indexOf(e.id) >= 0 && x.types.indexOf("courbature") < 0; }).sort(function(a, b){ return b.freq - a.freq; }).slice(0, 4);
    d.innerHTML = '<div class="lns">' + P.map(function(x){ return '<a href="#douleur-' + U.lien(x.id) + '">' + esc(x.nom) + "</a>"; }).join("") + '<a href="#douleurs">Montrer où ça fait mal</a></div>';
  }
  function autre(){
    var c = consigne(e), L = (c && c.autre || (e.alt || []).slice(0, 3).map(function(a){ return [a, ""]; })).filter(function(x){ return trouver(x[0]); }), E = (c && c.ens || []).filter(function(x){ return trouver(x[1]); });
    d.innerHTML = '<h2 class="fx-t">' + (e.endu ? "Pour s'y préparer" : "Machine prise") + '</h2><div data-x="prise">' + L.map(function(x){ return ligne(trouver(x[0]), x[1] && maj1(x[1])); }).join("") + "</div>" + (c && c.libre ? '<p class="fx-l"><b>' + esc(c.libre[0]) + "</b> " + esc(c.libre[1]) + "</p>" : "") +
      (E.length ? '<div class="fx-e" data-x="ensuite">' + E.map(function(x){ return '<a href="#exo-' + U.lien(x[1]) + '"><small>Ensuite : ' + esc(x[0].toLowerCase()) + "</small><b>" + esc(A.nomExo(trouver(x[1]))[0]) + "</b></a>"; }).join("") + "</div>" : ""); images(d);
  }
  function volet(n, sansTrace){
    if (vol && vol.detruire) vol.detruire(); vol = null; seul = -1; v = n; isoler(null); d.innerHTML = ""; d.dataset.v = n; h.firstChild.dataset.v = n; d.setAttribute("aria-label", VOLETS[n]);
    ({placer: placer, combien: combien, mal: mal, autre: autre})[n]();
    if (!U.calme() && d.animate) d.animate([{opacity: 0, transform: "translateY(8px)"}, {opacity: 1, transform: "none"}], {duration: 200, easing: "ease-out"});
    if (scrollY) scrollTo(0, 0); if (J && !joue && !U.calme()) jouer(true);
    var a = "exo-" + U.lien(e.id) + (n === "placer" ? "" : "/" + n); A.dock("exo", {id: e.id, v: n, volet: function(x){ if (x === v) scrollTo({top: 0, behavior: U.calme() ? "auto" : "smooth"}); else volet(x); }}); document.title = A.nomExo(e)[0] + (n === "placer" ? "" : ", " + VOLETS[n].toLowerCase()) + " · Atlas";
    if (!sansTrace){ try { history.replaceState(null, "", "#" + a); } catch (x){} A.icih(a); U.dire(VOLETS[n]); }
  }
  function garde(){ var on = U.estFav(e.id); bk.textContent = on ? "Gardé" : "Garder"; bk.setAttribute("aria-pressed", on ? "true" : "false"); }
  function tete(){ var n = A.nomExo(e), c = consigne(e); U.$(".fx-n h1", h).textContent = n[0]; U.$(".fx-n p", h).innerHTML = "<span>" + esc(n[1]) + "</span> <b>" + esc((c && c.sent || e.r[0][0]).toLowerCase()) + "</b>"; garde(); voir(e); }

  h.addEventListener("click", function(ev){
    var b = ev.target.closest("button"); if (!b) return;
    if (b === bk){ U.basculerFav(e.id); garde(); U.toast(U.estFav(e.id) ? "Ajouté aux exos gardés" : "Retiré des exos gardés"); }
    else if (b.dataset.p != null){ if (b.getAttribute("aria-pressed") === "true"){ jouer(true); return; } lache(); b.setAttribute("aria-pressed", "true"); phase(+b.dataset.p); }
    else if (b.dataset.r != null){ var i = +b.dataset.r; seul = seul === i ? -1 : i; U.$$("[data-r]", d).forEach(function(x, k){ x.setAttribute("aria-pressed", k === seul ? "true" : "false"); }); isoler(seul < 0 ? null : e.r[seul][1]); }
  });

  if (plat) C2 = carteMuscles(U.$(".stage-2d", h), e);
  else { J = A.Scene.Lecteur(st, e.id, {ex: e, haut: 16, bas: 14, surTemps: function(t){ if (joue) trace(t); }}); joue = !U.calme(); bj.classList.toggle("lit", joue); }
  tete(); volet(v, true);
  return {
    /* Passer à un autre exercice : le corps se transforme sous les yeux. Rend faux s'il faut refaire la page. */
    aller: function(a){ var q = (a || "").split("/"), n = trouver(q[0]), w = VOLETS[q[1]] ? q[1] : "placer"; if (!n || est2D(n) !== plat) return false; if (n !== e){ e = n; if (J){ J.vers(n.id, n); trace(0); jouer(true); } else C2 = carteMuscles(U.$(".stage-2d", h), n); tete(); } volet(w, true); },
    detruire: function(){ mort = true; cancelAnimationFrame(anim); if (vol && vol.detruire) vol.detruire(); if (J) J.detruire(); }
  };
};
})();
