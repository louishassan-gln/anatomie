/* Exos, Muscles et fiche d'exercice v7 (consultation rapide en salle, zéro carnet de séance, 100 % cardless).
   80 exercices (58 animés WebGL2 haute netteté + 22 substitutions/préhab avec carte 2D interactive) + 4 cardio,
   filtre instantané inline, 4 profils globaux 1-tap (Volume, Force, Résistance, Renforcement), placements, variantes et gêne en direct. */
(function(){
"use strict";
var A = window.ATLAS, U = A.U, esc = U.esc;

var ENDU = {
  course: {
    n: "Course sur route", mat: "Endurance", ev: "B",
    cue: "Petites foulées sous le bassin, buste haut, cadence vive.",
    r: [
      ["Mollets", ["gastro_med", "gastro_lat", "soleaire"], "P", "Le soléaire encaisse jusqu'à 6 à 8 fois le poids du corps à chaque appui."],
      ["Quadriceps", ["vaste_lateral", "vaste_medial", "vaste_intermediaire"], "P", "Freine l'écrasement à chaque réception de foulée."],
      ["Fessiers, ischios", ["grand_fessier", "bf_long", "semi_tendineux", "semi_membraneux"], "S", "Propulsent le bassin vers l'avant en fin d'appui."],
      ["Moyen fessier", ["moyen_fessier"], "T", "Tient le bassin horizontal sur un pied et empêche le genou de rentrer vers l'intérieur (prévention essuie-glace)."]
    ],
    regl: [
      "Poser le pied presque sous le centre de gravité plutôt que loin devant jambe tendue.",
      "Viser une cadence proche de 165 à 180 pas/min (+5 à +10 % réduit la charge pic sur le genou et la bandelette ilio-tibiale).",
      "Garder 24 à 48 h d'écart après une grosse séance jambes avant une sortie rapide ou longue."
    ],
    fais: [
      "Augmenter le kilométrage hebdomadaire progressivement, en gardant 80 % du volume à allure d'aisance respiratoire.",
      "Entretenir l'endurance du moyen fessier (marche latérale élastique) et du soléaire (mollets assis) pour protéger genou externe et Achille."
    ],
    evite: [
      "Allonger la foulée en attaquant talon loin devant le bassin : freinage brutal qui surcharge rotule, tibia et bandelette ilio-tibiale.",
      "Doubler d'un coup le volume ou le dénivelé la même semaine : première cause de périostite tibiale et de tendinopathie d'Achille."
    ],
    variantes: [
      ["Cadence +5 à +10 % (foulée plus courte)", "Diminue immédiatement la contrainte fémoro-patellaire et la traction du tenseur du fascia lata au genou externe."],
      ["Côte douce (2 à 4 %)", "Réduit le choc d'impact excentrique tout en recrutant davantage mollets et chaîne postérieure."]
    ],
    alt: ["marche_elastique_fessier", "mollets_assis"],
    altRaison: {
      marche_elastique_fessier: "Renforce l'endurance du moyen fessier en appui debout pour prévenir le syndrome de l'essuie-glace.",
      mollets_assis: "Consolide le soléaire, muscle clé de l'amorti tendineux en course à pied."
    },
    src: ["balsalobre2016", "nielsen2014", "willy2019"]
  },
  trail: {
    n: "Trail et montée", mat: "Endurance", ev: "B",
    cue: "En montée pousser dans les hanches ; en descente petits pas rapides.",
    r: [
      ["Quadriceps", ["vaste_lateral", "vaste_medial", "vaste_intermediaire", "droit_femoral"], "P", "Freine le corps en s'allongeant à chaque pas de descente : source majeure de courbatures."],
      ["Fessiers", ["grand_fessier"], "P", "Hissent le centre de gravité dans les pentes raides."],
      ["Mollets, tibial antérieur", ["gastro_med", "gastro_lat", "soleaire", "tibial_anterieur"], "S", "Absorbent la pente et relèvent la pointe de pied au-dessus des racines."],
      ["Moyen fessier, fibulaires", ["moyen_fessier", "fibulaire_long"], "T", "Verrouillent le bassin et protègent la cheville contre l'entorse en dévers."]
    ],
    regl: [
      "Serrer le laçage au cou-de-pied pour éviter que les orteils ne butent à l'avant en descente.",
      "Régler les bâtons légèrement plus courts en montée, plus longs ou rangés en descente technique."
    ],
    fais: [
      "Multiplier les appuis courts et légers en descente en gardant les genoux souples au-dessus des pieds.",
      "Alterner marche active mains sur les cuisses et course dès que la pente dépasse 12 à 15 %."
    ],
    evite: [
      "Descendre à grandes enjambées jambes raides : pic de cisaillement rotulien, tension de la bandelette ilio-tibiale et casse musculaire du quadriceps.",
      "Attaquer un gros dénivelé négatif sans entraînement excentrique progressif préalable."
    ],
    variantes: [
      ["Avec bâtons en montée", "Décharge 15 à 20 % de l'effort des quadriceps vers le grand dorsal et les triceps."],
      ["Montée sèche", "Développe le moteur cardio et les fessiers avec très peu de stress articulaire au genou."]
    ],
    alt: ["fente_arriere_halteres", "marche_elastique_fessier"],
    altRaison: {
      fente_arriere_halteres: "Prépare la tolérance excentrique des quadriceps et fessiers aux descentes raides.",
      marche_elastique_fessier: "Protège le genou contre l'essuie-glace sur les longues descentes techniques."
    },
    src: ["balsalobre2016", "aderem2015", "martin2021ankle"]
  },
  natation: {
    n: "Natation, crawl", mat: "Endurance", ev: "B",
    cue: "Faire rouler tout le buste, ancrer le coude haut, ne jamais croiser l'axe.",
    r: [
      ["Grand dorsal", ["grand_dorsal", "grand_rond"], "P", "Tire le corps par-dessus l'appui de la main dans l'eau."],
      ["Pectoral", ["pec_stern"], "S", "Stabilise et amorce la prise d'appui sous l'eau."],
      ["Épaule, coiffe", ["delt_ant", "delt_moy", "sus_epineux", "sous_epineux"], "S", "Guident le retour aérien et centrent la tête humérale à chaque coup de bras."],
      ["Dentelé, abdos", ["dentele_anterieur", "droit_abdomen", "transverse"], "T", "Plaquent l'omoplate et maintiennent le corps horizontal à fleur d'eau."]
    ],
    regl: [
      "Entrer la main dans l'eau dans le prolongement exact de l'épaule (à 11 h et 13 h), jamais au-delà de la ligne médiane du nez.",
      "Respirer des deux côtés (tous les 3 ou 5 temps) pour équilibrer la rotation cervicale et le travail des deux épaules."
    ],
    fais: [
      "Pivoter les hanches et les épaules de 45° autour de l'axe longitudinal pour dégager l'espace sous-acromial.",
      "Garder un battement de jambes tonique issu des hanches pour éviter que le bassin ne coule."
    ],
    evite: [
      "Multiplier les longueurs avec grandes plaquettes (paddles) sur une épaule fatiguée : bras de levier doublé sur le tendon du sus-épineux.",
      "Entrer le pouce vers le bas en croisant devant la tête : pincement sous-acromial répété à chaque cycle."
    ],
    variantes: [
      ["Respiration bilatérale (3 temps)", "Supprime l'asymétrie cervicale et répartit la charge sur les deux coiffes des rotateurs."],
      ["Nage avec tuba frontal", "Permet de nager nuque parfaitement neutre en cas de raideur cervicale."]
    ],
    alt: ["face_pull", "pull_over_poulie"],
    altRaison: {
      face_pull: "Renforce la coiffe postérieure pour prévenir l'épaule du nageur.",
      pull_over_poulie: "Reproduit l'extension d'épaule du crawl hors de l'eau."
    },
    src: ["natation2023", "has2023epaule"]
  },
  rando: {
    n: "Randonnée avec sac", mat: "Endurance", ev: "B",
    cue: "80 % du poids du sac sur la ceinture du bassin, presque rien sur les épaules.",
    r: [
      ["Quadriceps, fessiers", ["vaste_lateral", "vaste_medial", "grand_fessier"], "P", "Portent et déplacent la masse combinée du corps et du sac."],
      ["Mollets", ["gastro_med", "gastro_lat", "soleaire"], "S", "Stabilisent la cheville et propulsent le pas sur plusieurs heures."],
      ["Lombaires, trapèze", ["erecteurs", "trap_sup", "transverse"], "S", "Empêchent le tronc de plier sous le porte-à-faux arrière du sac."],
      ["Moyen fessier", ["moyen_fessier"], "T", "Tient le bassin stable sous charge asymétrique à chaque franchissement."]
    ],
    regl: [
      "Serrer d'abord fermement la ceinture ventrale sur les crêtes iliaques, puis régler les bretelles juste pour plaquer le sac au dos.",
      "Placer les objets lourds (eau, réchaud) contre la colonne, au milieu du dos, jamais tout en bas ni loin derrière."
    ],
    fais: [
      "Utiliser deux bâtons réglés à 90° de coude en descente pour soulager rotules et chevilles.",
      "Desserrer légèrement la sangle pectorale en forte montée pour libérer l'expansion des côtes."
    ],
    evite: [
      "Porter un sac lourd bretelles lâches sans ceinture de hanches : cisaille le trapèze supérieur, comprime le plexus brachial et creuse la nuque vers l'avant.",
      "Enchaîner une longue descente raide jambes verrouillées avec sac lourd."
    ],
    variantes: [
      ["Double bâton actif", "Répartit l'effort de stabilisation entre train inférieur, grand dorsal et triceps."],
      ["Sac allégé (< 10–12 % du poids de corps)", "Divise fortement l'apparition des douleurs cervicales, lombaires et plantaires."]
    ],
    alt: ["fente_arriere_halteres", "pallof_press"],
    altRaison: {
      fente_arriere_halteres: "Prépare les genoux et les fessiers aux longues descentes chargées.",
      pallof_press: "Renforce la ceinture anti-rotation sollicitée sous charge dorsale."
    },
    src: ["vanleeuwen2016", "blanpied2017"]
  }
};
Object.keys(ENDU).forEach(function(k){
  var e = ENDU[k], m = {};
  e.id = k; e.cat = "Endurance";
  e.r.forEach(function(r){ r[1].forEach(function(i){ if (!m[i]) m[i] = r[2]; }); });
  e.m = m; e.hv = "cardio course endurance"; e.endu = 1;
});
A.ENDU = ENDU;

/* Ensemble des exercices utilisés en Renforcement & Prévention (pour le filtre 1-tap sur #exos). */
function renfoSet(){
  var m = {};
  if (A.RENFO){
    (A.RENFO.fragilites || []).forEach(function(f){ f.phases.forEach(function(ph){ ph.exos.forEach(function(x){ m[x.id] = 1; }); }); });
    (A.RENFO.sports || []).forEach(function(s){ s.routine_15min.forEach(function(x){ m[x.id] = 1; }); });
  }
  return m;
}

function trouver(id){ return A.EXOS[id] || ENDU[id]; }
function est2D(e){ return !e || !!e.endu || !!e.hors3d || !A.GESTES[e.id]; }
function groupe1(e){ for (var i = 0; i < e.r[0][1].length; i++){ var g = U.groupeDe[e.r[0][1][i]]; if (g) return g; } return "autre"; }
function serieCourt(S){ return S[0][0].replace(" à ", "–") + " × " + S[1][0].replace(" à ", "–"); }
function couperNom(n){ var i = n.indexOf(", "); return i < 0 ? [n, ""] : [n.slice(0, i), n.slice(i + 2)]; }

/* La ligne d'agenda pure : repères du profil actif, zéro suivi de carnet. */
A.ligneExo = function(e, o){
  o = o || {};
  var c = couperNom(e.n), S = e.endu ? null : (A.Seance ? A.Seance.reperesExo(e) : null), d = c[1] || (e.uni ? e.mat + ", un côté" : e.mat);
  var vis = est2D(e) ? '<span class="fx-badge-2d" aria-hidden="true">' + (e.endu ? "Cardio" : "Fiche 2D") + "</span>" : '<i class="geste" data-b="img/gestes/' + e.id + U.suf() + '.webp" aria-hidden="true"></i>';
  return '<a class="ag" href="#exo-' + U.lien(e.id) + '" data-id="' + e.id + '"><span class="vn" aria-hidden="true"><b>' + ("0" + (o.num || 1)).slice(-2) + '</b></span><i class="fil"></i><span class="ag-t"><small class="pt">' + esc(e.r[0][0]) + "</small><b>" + esc(c[0]) + "</b><small>" + esc(d.charAt(0).toUpperCase() + d.slice(1)) + (S ? ', <span class="nb">' + esc(serieCourt(S)) + "</span>" : "") + "</small></span>" + vis + "</a>";
};

var ioi = window.IntersectionObserver ? new IntersectionObserver(function(l){ l.forEach(function(q){ if (q.isIntersecting){ peindreG(q.target); ioi.unobserve(q.target); } }); }, {rootMargin: "600px 0px"}) : null;
function peindreG(g){ if (g && g.dataset && g.dataset.b){ g.style.backgroundImage = "url(" + g.dataset.b + ")"; delete g.dataset.b; } }
A.imagesExo = function(r){ U.$$(".geste[data-b]", r).forEach(function(g){ if (ioi) ioi.observe(g); else peindreG(g); }); };
A.tuileExo = function(e){
  if (est2D(e)) return '<a class="tu" href="#exo-' + U.lien(e.id) + '"><span class="fx-badge-2d">' + (e.endu ? "Cardio" : "Variante 2D") + "</span><b>" + esc(e.n) + "</b></a>";
  return '<a class="tu" href="#exo-' + U.lien(e.id) + '">' + U.geste(e.id) + "<b>" + esc(e.n) + "</b></a>";
};

/* Recherche instantanée dans les 80 exercices et les 4 activités cardio. */
A.chercherExos = function(q){
  function M(t){ return U.plat(t).split(/[^a-z0-9]+/).filter(Boolean); }
  function k(T, w){ return T.map(function(x){ return x.indexOf(w) === 0; }).indexOf(true); }
  var mots = M(q), TOUT = U.EX.concat(Object.keys(ENDU).map(function(id){ return ENDU[id]; }));
  return TOUT.map(function(e){
    var n = M(e.n), v = M((e.hv || "") + " " + e.mat), m1 = M(e.r[0][0] + " " + e.r[0][1].map(function(i){ return (U.M[i] ? U.M[i].fr + " " + (U.M[i].al || []).join(" ") : ""); }).join(" ") + " " + (U.G[groupe1(e)] || {n: ""}).n), m2 = M(e.r.slice(1).map(function(r){ return r[2] === "T" ? "" : r[0]; }).join(" ")), s = 0;
    var ok = mots.every(function(w){ var i = k(n, w), p = i === 0 ? 9 : i > 0 ? 7 : k(v, w) >= 0 ? 5 : k(m1, w) >= 0 ? 4 : k(m2, w) >= 0 ? 1.5 : 0; s += p; return p; });
    return ok ? {e: e, s: s + (U.estFav(e.id) ? 1 : 0)} : null;
  }).filter(Boolean).sort(function(a, b){ return b.s - a.s; }).map(function(x){ return x.e; });
};

/* Appui long : le geste joue dans la ligne. */
document.addEventListener("pointerdown", function(ev){
  var a = ev.target.closest(".ag, .tu"); if (!a) return;
  var g = U.$(".geste", a); if (!g) return;
  var t = setTimeout(function(){ g.classList.add("joue"); }, 260), f = function(){ clearTimeout(t); setTimeout(function(){ g.classList.remove("joue"); }, 200); document.removeEventListener("pointerup", f); document.removeEventListener("pointercancel", f); };
  document.addEventListener("pointerup", f); document.addEventListener("pointercancel", f);
});

/* ---------- Exos : répertoire rapide par muscle + filtre instantané + 4 profils 1-tap ---------- */
var mem = {qui: "tout", mat: "", id: "", q: ""};
var MAT = {"Poulie": "À la poulie", "Machine": "Sur machine", "Haltères": "Aux haltères", "Barre": "À la barre", "Poids du corps": "Au poids du corps", "Élastique": "À l'élastique"};
function famille(m){ return /poulie/i.test(m) ? "Poulie" : /halt/i.test(m) ? "Haltères" : /machine|presse|guid|smith/i.test(m) ? "Machine" : /^barre/i.test(m) ? "Barre" : /elast/i.test(m) ? "Élastique" : /endurance/i.test(m) ? "Dehors" : "Poids du corps"; }
A.listeExos = [];

function carteMuscles(host, e, focusIds){
  host.innerHTML = '<div class="fx-carte2d"></div>';
  var z = host.firstChild, et = {};
  Object.keys(e.m || {}).forEach(function(m){
    if (focusIds){ if (focusIds.indexOf(m) >= 0) et[m] = 1; }
    else et[m] = e.m[m] === "P" ? 1 : e.m[m] === "S" ? .45 : .2;
  });
  var K = ["face", "dos"].map(function(v){ var c = U.Carte(z, {vue: v}); c.allumer(et); return c; });
  return {
    seul: function(ids){
      var et2 = {};
      Object.keys(e.m || {}).forEach(function(m){
        if (ids){ if (ids.indexOf(m) >= 0) et2[m] = 1; }
        else et2[m] = e.m[m] === "P" ? 1 : e.m[m] === "S" ? .45 : .2;
      });
      K.forEach(function(c){ c.allumer(et2); });
    }
  };
}

A.PageExos = function(h){
  var RSET = renfoSet();
  h.innerHTML = '<h1 class="cache">Exos</h1>' +
    '<div class="ex-h" data-x="phrase">' +
      '<div class="ex-qbar"><input type="search" class="ex-q" placeholder="Exo, muscle, machine…" autocomplete="off" autocorrect="off" spellcheck="false" value="' + esc(mem.q) + '"><button type="button" class="ex-qx" aria-label="Effacer le filtre"' + (mem.q ? "" : " hidden") + '>×</button></div>' +
      '<div class="ex-fbar"><div class="mots ex-sc" role="tablist" aria-label="Filtre de liste">' +
        '<button type="button" role="tab" data-qui="tout">Tous</button>' +
        '<button type="button" role="tab" data-qui="renfo">Renforcement</button>' +
        '<button type="button" role="tab" data-qui="moi">Favoris</button>' +
      '</div><button type="button" class="dep" data-k="mat" aria-haspopup="listbox"></button></div>' +
      '<div class="mots ex-prf" role="tablist" aria-label="Profil d\'entraînement">' +
        (A.Seance ? A.Seance.ORDRE_P.map(function(pid){ var p = A.Seance.PROFILS[pid]; return '<button type="button" role="tab" data-prof="' + pid + '" title="' + esc(p.n) + '">' + esc(p.court) + "</button>"; }).join("") : "") +
      '</div>' +
    '</div>' +
    '<nav class="ex-pl" aria-label="Muscles" data-x="groupes-ex"></nav>' +
    '<div class="p-exos" data-x="liste"></div>' +
    '<div class="ex-gr" aria-hidden="true"></div>';

  var ro = U.$(".p-exos", h), pl = U.$(".ex-pl", h), gr = U.$(".ex-gr", h), qi = U.$(".ex-q", h), qx = U.$(".ex-qx", h);
  var L = [], S = [], R = [], ici = null, sec = null, raf = 0, survol = null, exLec = null, grId = "";

  function base(sans){
    var X = mem.q.trim() ? A.chercherExos(mem.q.trim()) : U.EX.concat(U.P.sport === "endurance" ? Object.keys(ENDU).map(function(k){ return ENDU[k]; }) : []);
    if (sans !== "qui"){
      if (mem.qui === "moi") X = X.filter(function(e){ return U.estFav(e.id) || e.endu; });
      else if (mem.qui === "renfo") X = X.filter(function(e){ return RSET[e.id]; });
    }
    if (sans !== "mat" && mem.mat) X = X.filter(function(e){ return famille(e.mat) === mem.mat; });
    return X;
  }
  function gn(id){ return id === "endu" ? "Endurance" : U.G[id] ? U.G[id].n : "Autres"; }

  function rendre(){
    var par = {}, profId = U.P.profil || "volume", B = base();
    L = [];
    if (mem.q.trim()){
      if (B.length) L = [{g: "res", n: "Résultats", l: B}];
    } else {
      B.forEach(function(e){ var g = e.endu ? "endu" : groupe1(e); (par[g] = par[g] || []).push(e); });
      U.GR.map(function(g){ return g.id; }).concat("autre", "endu").forEach(function(g){ if (par[g]) L.push({g: g, n: gn(g), l: par[g]}); });
    }
    A.listeExos = [].concat.apply([], L.map(function(x){ return x.l.map(function(e){ return e.id; }); }));
    ici = sec = null;
    U.$$(".ex-sc button", h).forEach(function(b){ b.setAttribute("aria-selected", b.dataset.qui === mem.qui ? "true" : "false"); });
    U.$$(".ex-prf button", h).forEach(function(b){ b.setAttribute("aria-selected", b.dataset.prof === profId ? "true" : "false"); });
    U.$('[data-k="mat"]', h).textContent = MAT[mem.mat] || "Tout le matériel";
    qx.hidden = !mem.q;

    ro.innerHTML = L.length ? L.map(function(x, i){
      return '<section class="gx" data-i="' + i + '"><h2 class="gx-t"><button type="button" class="' + (L.length > 1 ? "dep-g" : "") + '" aria-label="' + esc(x.n) + ', choisir un autre muscle"><span>' + esc(x.n) + "</span><small>" + x.l.length + (x.l.length > 1 ? " exos" : " exo") + "</small></button></h2>" +
        x.l.map(function(e, k){ return A.ligneExo(e, {num: k + 1}); }).join("") + "</section>";
    }).join("") : '<p class="vide">Aucun exo avec ces filtres. Effacer la recherche ou élargir le matériel.</p>';

    pl.innerHTML = L.length > 1 ? L.map(function(x, i){ return '<button type="button" data-i="' + i + '">' + esc(x.n) + "</button>"; }).join("") : "";
    S = U.$$(".gx", ro); R = U.$$(".ag", ro); A.imagesExo(ro); if (A.G && A.G.voir) A.G.voir(ro); suivre();
  }

  /* Sur ordinateur : rendu WebGL2 natif pleine définition ou carte 2D pour les variantes hors-3D. */
  function montrer(e){
    if (U.tel() || !e || grId === e.id) return;
    grId = e.id;
    if (est2D(e)){
      if (exLec){ exLec.detruire(); exLec = null; }
      gr.innerHTML = '<div style="position:absolute;inset:0;display:grid;place-items:center"></div>';
      carteMuscles(gr.firstChild, e);
      return;
    }
    if (A.Scene && A.Scene.possible()){
      if (exLec){ exLec.vers(e.id, e); return; }
      gr.innerHTML = '<div class="stage" style="height:100%"></div>';
      exLec = A.Scene.Lecteur(gr.firstChild, e.id, {ex: e, haut: 60, bas: 60});
      return;
    }
    gr.innerHTML = '<i class="geste" data-id="' + e.id + '" style="background-image:url(img/gestes/' + e.id + U.suf() + '.webp)"></i>';
  }

  function suivre(){
    raf = 0; if (!R.length) return;
    var tel = U.tel(), y = innerHeight * (tel ? .44 : .46), b = null, d = 1e9;
    R.forEach(function(r){ var q = r.getBoundingClientRect(), z = Math.abs((q.top + q.bottom) / 2 - y); if (z < d){ d = z; b = r; } });
    if (scrollY < 40) b = R[0]; else if (scrollY > document.documentElement.scrollHeight - innerHeight - 30) b = R[R.length - 1];
    if (b !== ici){ if (ici) eteindre(ici); ici = b; mem.id = b.dataset.id; allumer(b); montrer(trouver(b.dataset.id)); }
    var c = b.closest(".gx");
    if (c && c !== sec){ if (sec) sec.classList.remove("ici"); sec = c; c.classList.add("ici"); U.$$("button", pl).forEach(function(x){ x.classList.toggle("on", x.dataset.i === c.dataset.i); }); }
  }
  function allumer(r){ r.classList.add("lu"); var g = U.$(".geste", r); peindreG(g); if (g && U.tel()) g.classList.add("joue"); }
  function eteindre(r){ r.classList.remove("lu"); var g = U.$(".geste", r); if (g) g.classList.remove("joue"); }
  function defile(){ if (!raf) raf = requestAnimationFrame(suivre); }
  function aller(i, net){ var s = S[i]; if (!s) return; scrollTo({top: Math.max(0, s.getBoundingClientRect().top + scrollY - (U.tel() ? parseFloat(getComputedStyle(ro).paddingTop) - 1 : 40)), behavior: net || U.calme() ? "auto" : "smooth"}); }

  qi.addEventListener("input", function(){ mem.q = qi.value; mem.id = ""; rendre(); scrollTo(0, 0); });
  qx.addEventListener("click", function(){ mem.q = ""; qi.value = ""; qi.focus(); rendre(); });

  h.addEventListener("click", function(ev){
    var b = ev.target.closest("button"); if (!b) return;
    if (b.closest(".ex-pl")){ aller(+b.dataset.i); return; }
    if (b.dataset.qui){ mem.qui = b.dataset.qui; mem.id = ""; rendre(); scrollTo(0, 0); return; }
    if (b.dataset.prof && A.Seance){ A.Seance.changerProfil(b.dataset.prof); rendre(); U.toast("Profil : " + A.Seance.profil().n); return; }
    if (b.classList.contains("dep-g")){ var cs = +b.closest(".gx").dataset.i; U.deplier(b, L.map(function(x, i){ return {t: x.n, s: x.l.length, v: i, actif: i === cs}; }), function(c){ aller(c.v); }); return; }
    if (b.dataset.k === "mat"){
      var B = base("mat"), C = [{t: "Tout le matériel", s: B.length, v: "", actif: !mem.mat}].concat(Object.keys(MAT).map(function(v){ return {t: MAT[v], s: B.filter(function(e){ return famille(e.mat) === v; }).length, v: v, actif: mem.mat === v}; }).filter(function(c){ return c.s; }));
      U.deplier(b, C, function(c){ var g = sec && L[+sec.dataset.i] && L[+sec.dataset.i].g; mem.mat = c.v; mem.id = ""; rendre(); var i = L.map(function(x){ return x.g; }).indexOf(g); scrollTo(0, 0); if (i > 0) aller(i, true); });
    }
  });

  ro.addEventListener("pointerover", function(e){ if (e.pointerType !== "mouse") return; var a = e.target.closest(".ag"); if (a && a !== survol){ survol = a; montrer(trouver(a.dataset.id)); } });
  ro.addEventListener("focusin", function(e){ var a = e.target.closest(".ag"); if (a) montrer(trouver(a.dataset.id)); });
  addEventListener("scroll", defile, {passive: true}); addEventListener("resize", defile);
  var avant = mem.id; rendre();
  if (avant){ var r0 = R.filter(function(r){ return r.dataset.id === avant; })[0]; if (r0 && r0 !== R[0]) requestAnimationFrame(function(){ var q = r0.getBoundingClientRect(); scrollTo({top: q.top + scrollY - innerHeight * .44 + q.height / 2, behavior: "instant"}); }); }
  return {detruire: function(){ if (raf) cancelAnimationFrame(raf); if (exLec){ exLec.detruire(); exLec = null; } removeEventListener("scroll", defile); removeEventListener("resize", defile); }};
};

/* ---------- Muscles : des noms en grand, le corps s'allume ---------- */
var mg = null, ms = null;
A.PageMuscles = function(h, arg){
  if (arg && U.G[arg]){ mg = arg; ms = null; }
  h.innerHTML = '<div class="p pm"><div class="pm-c" data-x="carte"></div><div class="pm-d"><h1 class="cache">Muscles</h1><p class="eti pm-e"><span>Toucher un muscle</span><span>Exos</span></p><ul class="noms-g" data-x="noms-g">' + U.GR.map(function(g){ var n = U.exosPour(g.ids).un.length; return '<li><button type="button" data-g="' + g.id + '"><b>' + esc(g.n) + "</b><small>" + n + "</small></button></li>"; }).join("") + '</ul><div class="pm-x"></div></div></div>';
  var d = U.$(".pm-c", h), x = U.$(".pm-x", h), ul = U.$(".noms-g", h), bs = U.$$("button", ul), vu = -1, raf = 0, sy = 0;
  var K = ["face", "dos"].map(function(v){
    return U.Carte(d, {vue: v, glisser: true, toucher: function(id){
      var g = U.groupeDe[id]; if (!g) return;
      var k = null; U.G[g].s.forEach(function(s, i){ if (s[1].indexOf(id) >= 0 && U.G[g].s.length > 1) k = i; });
      choisir(g, k, true);
    }});
  });
  function allumer(g, s){ var G = U.G[g], et = {}; if (G) G.ids.forEach(function(i){ et[i] = s == null || G.s[s][1].indexOf(i) >= 0 ? 1 : .35; }); K.forEach(function(c){ c.allumer(et); }); }
  function viser(k){ if (k === vu) return; if (bs[vu]) bs[vu].classList.remove("on"); vu = k; bs[k].classList.add("on"); allumer(bs[k].dataset.g, null); }
  function suivre(){ raf = 0; if (mg) return; var m = document.documentElement.scrollHeight - innerHeight; viser(m > 40 ? Math.round(Math.max(0, Math.min(1, scrollY / m)) * (bs.length - 1)) : Math.max(0, vu)); }
  function defile(){ if (!raf) raf = requestAnimationFrame(suivre); }
  function choisir(g, s, haut){
    if (g && !mg) sy = scrollY; mg = g; ms = s == null ? null : s; var G = U.G[g]; ul.hidden = !!G; x.hidden = !G; h.firstChild.classList.toggle("un", !!G); if (!G){ vu = -1; suivre(); return; } allumer(g, ms);
    var ids = ms == null ? G.ids : G.s[ms][1], r = U.exosPour(ids); A.listeExos = r.un.concat(r.aussi).map(function(q){ return q.e.id; });
    x.innerHTML = '<button type="button" class="ret" data-r>Tous les muscles</button>' + U.affiche(G.n, {b: "h2", n: 2, max: 96}) + (G.s.length > 1 ? '<div class="ong">' + '<button type="button" data-s="" aria-selected="' + (ms == null) + '">Tout</button>' + G.s.map(function(q, i){ return '<button type="button" data-s="' + i + '" aria-selected="' + (ms === i) + '">' + esc(q[0]) + "</button>"; }).join("") + "</div>" : "") +
      '<section class="gm libre"><h3 class="eti"><span>Travaille en premier</span><span>' + r.un.length + (r.un.length > 1 ? " exos" : " exo") + '</span></h3>' + (r.un.map(function(q, i){ return A.ligneExo(q.e, {num: i + 1}); }).join("") || '<p class="vide">Aucun exo ne le vise en premier.</p>') + "</section>" + (r.aussi.length ? '<section class="gm libre"><h3 class="eti"><span>Vient en aide</span><span>' + r.aussi.length + (r.aussi.length > 1 ? " exos" : " exo") + '</span></h3>' + r.aussi.map(function(q, i){ return A.ligneExo(q.e, {num: i + 1}); }).join("") + "</section>" : "") + U.bt("Ouvrir sa fiche", {h: "#muscle-" + U.lien(ids[0]), c: "sec"});
    U.ajuster(x); A.imagesExo(x); if (haut) window.scrollTo({top: 0, behavior: "instant"}); try { history.replaceState(null, "", "#muscles-" + g); A.icih("muscles-" + g); } catch (e){}
  }
  ul.addEventListener("click", function(e){ var b = e.target.closest("button"); if (b) choisir(b.dataset.g, null, true); });
  ul.addEventListener("pointerover", function(e){ var b = e.target.closest("button"); if (b && e.pointerType === "mouse") viser(bs.indexOf(b)); });
  x.addEventListener("click", function(e){ var b = e.target.closest("button"); if (!b) return; if (b.hasAttribute("data-r")){ choisir(null); try { history.replaceState(null, "", "#muscles"); A.icih("muscles"); } catch (er){} window.scrollTo({top: sy, behavior: "instant"}); } else if (b.dataset.s != null) choisir(mg, b.dataset.s === "" ? null : +b.dataset.s); });
  addEventListener("scroll", defile, {passive: true}); mg = arg ? mg : null; choisir(mg, null);
  return {detruire: function(){ if (raf) cancelAnimationFrame(raf); removeEventListener("scroll", defile); }};
};

/* ---------- La fiche d'un exo : consultation rapide 100 % cardless, 4 profils 1-tap, placements, variantes et gêne ---------- */
A.PageExo = function(h, id){
  var e = trouver(id); if (!e){ setTimeout(function(){ A.vers("exos"); }); return null; } id = e.id;
  var sans3d = est2D(e);
  h.innerHTML = '<article class="fx">' +
    (sans3d ? '<div class="fx-g"><div class="stage-2d" data-x="geste"></div></div>'
      : '<div class="fx-g"><div class="stage" data-x="geste"></div><div class="fx-c" data-x="commandes"><button type="button" class="jp" data-a="jouer"><i></i><i></i></button><div class="fx-r"></div><button type="button" class="vt" data-a="vit" aria-label="Vitesse">×1</button></div></div>') +
    '<div class="fx-d"></div></article>';
  var st = U.$(".stage", h), st2 = U.$(".stage-2d", h), d = U.$(".fx-d", h), bj = U.$('[data-a="jouer"]', h), vit = 1, seul = -1, J = null, C2 = null, rg = null;
  if (!sans3d){
    rg = A.Curseur.regle(U.$(".fx-r", h), {min: 0, max: 100, pas: 1, val: 0, c: "vif", nom: "Position dans le geste", noms: [[0, "Étiré"], [100, "Contracté"]], dire: function(v){ return v < 4 ? "Étiré" : v > 96 ? "Contracté" : v + " %"; }, sur: function(v){ if (J){ J.a(v / 100); etatJ(false); } }});
  } else {
    C2 = carteMuscles(st2, e);
  }
  function li(x){ return "<li>" + esc(x) + "</li>"; }
  function bref(arr){
    var s = (arr && arr[0]) || "";
    if (s.length > 68) s = s.split(/\s*[;:—]\s*/)[0];
    if (s.length > 78) s = s.slice(0, 76).replace(/\s+\S*$/, "") + "…";
    return s.replace(/\.$/, "");
  }

  function corps(){
    var prof = A.Seance ? A.Seance.profil() : null;
    var S = !e.endu && A.Seance ? A.Seance.reperesExo(e, prof) : null;
    var P = A.DOULEURS.filter(function(x){ return x.exos.indexOf(e.id) >= 0 && x.types.indexOf("courbature") < 0; }).sort(function(a, b){ return b.freq - a.freq; }).slice(0, 5);
    var CP = {P: 1, S: .5, T: 0}, fav = U.estFav(e.id);
    var alts = (e.alt || []).filter(function(a){ return A.EXOS[a]; });
    var hors3d = (e.altHors3d || []).filter(Boolean);
    var vars = e.variantes || [];

    d.innerHTML = '<header class="fx-n" data-x="nom-exo"><h1>' + esc(e.n) + "</h1><strong>" + esc(e.r[0][0]) + "</strong>" + (e.hors3d ? '<p class="fx-badge-2d">Fiche 2D · ' + esc(e.mat) + "</p>" : "") + "</header>" +
      '<div class="mots act fx-b">' +
        '<button type="button" data-a="gene" data-x="gene">Gêne ?</button>' +
        (alts.length ? '<button type="button" data-a="prise" data-x="prise">Remplacer</button>' : "") +
        (vars.length ? '<button type="button" data-a="vars">Variantes</button>' : "") +
        ((e.regl && e.regl.length) || (e.fais && e.fais.length) ? '<button type="button" data-a="geste">Se placer</button>' : "") +
        '<button type="button" data-a="fav" data-x="etoile" aria-pressed="' + fav + '" aria-label="Garder en favori">' + (fav ? "Favori" : "Garder") + "</button>" +
      '</div><p class="dit" role="status" hidden></p>' +

      ((e.regl && e.regl.length) || (e.fais && e.fais.length) || (e.evite && e.evite.length) ? '<dl class="fx-5s" data-x="5s">' +
        (e.regl && e.regl.length ? "<div><dt>Placer</dt><dd>" + esc(bref(e.regl)) + "</dd></div>" : "") +
        (e.fais && e.fais.length ? "<div><dt>Sentir</dt><dd>" + esc(bref(e.fais)) + "</dd></div>" : "") +
        (e.evite && e.evite.length ? "<div><dt>Stop si</dt><dd>" + esc(bref(e.evite)) + "</dd></div>" : "") +
      "</dl>" : "") +

      (S && prof ? '<section class="rv s-r" data-x="series">' +
        '<div class="eti"><span>Repères · ' + esc(prof.sous) + '</span><span>Tempo ' + esc(prof.tempo) + '</span></div>' +
        '<div class="ong fx-p4" role="tablist" aria-label="Choisir le profil">' + A.Seance.ORDRE_P.map(function(pid){
          var p0 = A.Seance.PROFILS[pid];
          return '<button type="button" role="tab" data-prof="' + pid + '" aria-selected="' + (pid === prof.id) + '">' + esc(p0.court) + "</button>";
        }).join("") + "</div>" +
        '<dl class="rep4' + (e.ty === "tenue" ? " deux" : "") + '">' + S.map(function(x){
          return '<div><dt class="vn"><b>' + esc(x[0].replace(" à ", "–").replace(/ (min|s)$/, "")) + "</b></dt><dd>" + esc((/ min$/.test(x[0]) ? "min " : / s$/.test(x[0]) ? "s " : "") + x[1]) + "</dd></div>";
        }).join("") + "</dl>" +
        '<p class="fx-exec"><b>' + esc(prof.court) + " :</b> " + esc(prof.exec) + "</p>" +
        '<p class="note">Moment le plus dur pour le muscle n°1 : ' + esc(e.et === "régulier" ? "tout le long" : e.et) + ". " + esc(prof.note) + ' <a href="#methode">Comprendre les repères</a></p></section>' : "") +

      '<section class="rv" data-x="consigne">' + U.affiche(e.cue, {n: 4, max: 62, haut: 260}) + "</section>" +

      '<section class="rv gr"><h2>' + (e.endu ? "Muscles sollicités" : "Une série compte") + '</h2><ol class="rg-m" data-x="rang">' + e.r.map(function(r, i){
        var c = CP[r[2]];
        return '<li class="' + (i ? "" : "n1 ") + r[2] + '"><button type="button" data-r="' + i + '" aria-expanded="false"><em>' + (c === 1 ? "1" : c ? "½" : "0") + '</em><i class="fil"></i><span><b>' + esc(r[0]) + "</b>" + A.G.peigne(48, c ? c * 48 : 8, {i: i, c: "large"}) + "</span></button><p>" + esc(r[3]) + ' <a href="#muscle-' + U.lien(r[1][0]) + '">Voir sa fiche (' + esc(U.nomComplet(r[1][0], true)) + ")</a></p></li>";
      }).join("") + '</ol><p class="petit">1 : travaille en premier. ½ : vient en aide. 0 : stabilise et protège l\'articulation (toucher un muscle l\'isole sur le corps).</p></section>' +

      (e.regl && e.regl.length ? '<section data-x="reglage" class="placer rv"><h2>Se placer (pieds → tête)</h2><ul class="trait rt">' + e.regl.map(li).join("") + "</ul></section>" : "") +
      (e.fais && e.fais.length ? '<section class="rv"><h2>Exécuter &amp; sentir</h2><ul class="oui rt">' + e.fais.map(li).join("") + "</ul></section>" : "") +
      (e.evite && e.evite.length ? '<section class="rv"><h2>' + (e.endu ? "Surveiller" : "Éviter (et risques)") + '</h2><ul class="non rt">' + e.evite.map(li).join("") + "</ul></section>" : "") +

      (vars.length ? '<section class="rv" id="fx-var" data-x="variantes"><h2>Variantes sur ce poste</h2><ul class="trait var-l rt">' + vars.map(function(v){
        return "<li><b>" + esc(v[0]) + ".</b> " + esc(v[1]) + "</li>";
      }).join("") + "</ul></section>" : "") +

      (e.sci ? '<section class="rv sci" data-x="science"><h2>' + esc(e.sci.t) + '</h2><div class="rt">' + e.sci.l.map(function(t, i){ return "<p" + (i ? "" : ' class="gros"') + ">" + esc(t) + "</p>"; }).join("") + U.preuve(e.sci.ev || e.ev || "B") + "</div></section>" : "") +

      (alts.length || hors3d.length ? '<section class="rv"><h2>À la place</h2>' +
        (alts.length ? '<div class="bande rt">' + alts.map(function(a){ return A.tuileExo(A.EXOS[a]); }).join("") + "</div>" : "") +
        '<div class="alt-l rt">' +
          alts.map(function(a){
            var ax = A.EXOS[a], raison = (e.altRaison && e.altRaison[a]) || ("Même cible principale (" + ax.r[0][0].toLowerCase() + ") sur " + ax.mat.toLowerCase() + ".");
            return '<a href="#exo-' + U.lien(ax.id) + '"><b>' + esc(ax.n) + "</b><em>" + esc(ax.mat) + (ax.hors3d ? " · fiche 2D" : "") + "</em><small>" + esc(raison) + "</small></a>";
          }).join("") +
          hors3d.map(function(hx){
            var hMat = hx.length > 2 ? hx[1] + " · hors 3D" : "Variante", hDesc = hx.length > 2 ? hx[2] : hx[1];
            return '<a href="#exos" data-h3d="1"><b>' + esc(hx[0]) + "</b><em>" + esc(hMat) + "</em><small>" + esc(hDesc || "") + "</small></a>";
          }).join("") +
        "</div></section>" : "") +

      (P.length ? '<section class="rv"><h2>En cas de douleur</h2><div class="lns rt">' + P.map(function(p){ return '<a href="#douleur-' + U.lien(p.id) + '">' + esc(p.nom) + "</a>"; }).join("") + "</div></section>" : "") +
      U.preuve(e.ev || "B") + U.sources(e.src || []);

    U.ajuster(d); U.reveler(d); if (A.G && A.G.voir) A.G.voir(d);
    document.title = e.n + " · Atlas"; dock();
  }

  function dock(){
    var L = A.listeExos.indexOf(e.id) >= 0 ? A.listeExos : U.EX.map(function(x){ return x.id; });
    L = L.filter(function(q){ var y = trouver(q); return y && (e.endu ? y.endu : groupe1(y) === groupe1(e)); });
    if (L.indexOf(e.id) < 0) L = [e.id];
    var k = Math.max(0, L.indexOf(e.id));
    A.dock("exos", A.sensDock, {t: e.n, s: k + 1 + "/" + L.length, pas: function(s){ A.sensDock = s; var n = trouver(L[(k + s + L.length) % L.length]); passer(n); chaine = [n.id]; kk = 0; }});
    A.sensDock = 0;
  }

  function passer(n){
    if (est2D(e) !== est2D(n)){ A.vers("exo-" + U.lien(n.id)); return; }
    e = n; mem.id = n.id; seul = -1; corps();
    if (J){ J.vers(n.id, n); etatJ(true); J.jouer(true); }
    else if (st2){ C2 = carteMuscles(st2, n); }
    try { history.replaceState(null, "", "#exo-" + U.lien(n.id)); A.icih("exo-" + U.lien(n.id)); } catch (er){}
    if (U.tel()) scrollTo({top: 0, behavior: U.calme() ? "auto" : "smooth"});
  }

  mem.id = e.id; corps();
  function etatJ(v){ if (!bj) return; bj.classList.toggle("lit", v); bj.setAttribute("aria-label", v ? "Pause" : "Lire"); }
  if (!sans3d){
    J = A.Scene.Lecteur(st, id, {ex: e, haut: 40, bas: 30, surTemps: function(t){ if (rg) rg.val(Math.round(t * 100)); }});
    etatJ(!U.calme());
  }

  h.addEventListener("click", function(ev){
    var h3 = ev.target.closest("[data-h3d]");
    if (h3){ ev.preventDefault(); U.toast("Appliquer les mêmes repères de placement corps entier sur cette variante."); return; }
    var b = ev.target.closest("button"); if (!b) return;
    if (b.dataset.prof && A.Seance){
      seul = -1; if (J) J.seul(null); else if (C2) C2.seul(null);
      A.Seance.changerProfil(b.dataset.prof); corps();
      U.toast("Profil : " + A.Seance.profil().n);
      return;
    }
    var a = b.dataset.a;
    if (a === "fav"){ U.basculerFav(e.id); var on = U.estFav(e.id); b.setAttribute("aria-pressed", on ? "true" : "false"); b.textContent = on ? "Favori" : "Garder"; U.toast(on ? "Ajouté aux favoris" : "Retiré des favoris"); }
    else if (a === "gene" && A.Seance) A.Seance.ouvrirGene(e, passer);
    else if (a === "jouer" && J) etatJ(J.jouer());
    else if (a === "vit" && J){ vit = vit === 1 ? .5 : vit === .5 ? .25 : 1; J.vitesse(vit); b.textContent = "×" + (vit === 1 ? "1" : vit === .5 ? "½" : "¼"); }
    else if (a === "prise") prise();
    else if (a === "vars"){ var vr = U.$("#fx-var", d); if (vr) scrollTo({top: vr.getBoundingClientRect().top + scrollY - 40, behavior: U.calme() ? "auto" : "smooth"}); }
    else if (a === "geste"){ var pl = U.$(".placer", d) || U.$("section", d); scrollTo({top: pl.getBoundingClientRect().top + scrollY - 40, behavior: U.calme() ? "auto" : "smooth"}); }
    else if (b.dataset.r != null){
      var i = +b.dataset.r; seul = seul === i ? -1 : i;
      U.$$(".rg-m li", d).forEach(function(l, k){ l.classList.toggle("ouvert", k === seul); l.classList.toggle("eteint", seul >= 0 && k !== seul); U.$("button", l).setAttribute("aria-expanded", k === seul ? "true" : "false"); });
      var focusM = seul < 0 ? null : e.r[seul][1];
      if (J) J.seul(focusM); else if (C2) C2.seul(focusM);
    }
  });

  var chaine = [id], kk = 0;
  function prise(){
    var av = A.EXOS[chaine[0]]; if (!av || !av.alt.length) return;
    var L = av.alt.filter(function(a){ return A.EXOS[a]; }).sort(function(a, b){ return (A.EXOS[a].mat === av.mat) - (A.EXOS[b].mat === av.mat); });
    var n = A.EXOS[kk < L.length ? L[kk] : chaine[0]], av2 = e;
    kk = (kk + 1) % (L.length + 1);
    if (n === av2 && L.length) n = A.EXOS[L[0]];
    if (est2D(e) !== est2D(n)){
      U.toast(n.n + " · " + ((av.altRaison && av.altRaison[n.id]) || n.mat));
      A.vers("exo-" + U.lien(n.id));
      return;
    }
    passer(n);
    var dit = U.$(".dit", d), raison = av.altRaison && av.altRaison[n.id];
    if (dit){
      dit.hidden = false;
      dit.innerHTML = n === av ? "Retour au premier choix (" + esc(av.n) + ")."
        : "<b>" + esc(n.mat) + "</b> au lieu de " + esc(av.mat.toLowerCase()) + ". " + esc(raison || ("Même cible principale : " + n.r[0][0].toLowerCase() + "."));
    }
  }
  return {detruire: function(){ if (J) J.detruire(); }};
};
})();
