/* Cours v4 : Méthode réorganisée en 3 thèmes (La séance · La semaine · Durer) et 7 repères clairs,
   compréhensibles en 5 secondes à la salle, avec détails scientifiques dépliables, preuves sur 3 traits et sources. */
(function(){
"use strict";
var A = window.ATLAS, U = A.U, G = A.G, D = A.D, esc = U.esc;

var SERIE = [
  {id: "dure", n: "Série dure", ev: "A", t: "S'arrêter quand il en reste deux.", b: [["10", 210, "p", "faites"], ["2", 210, "c", "en réserve"]], d: "Ce sont ces séries-là qu'on compte. Deux à quatre par exo.", s: ["refalo2023", "schoenfeld2017load"]},
  {id: "chauffe", n: "Échauffement", ev: "B", t: "Plus lourd, moins de répétitions.", b: [["8", 110, "p", "55 %"], ["3", 176, "p", "82 %"]], d: "2 paliers courts avant le 1er polyarticulaire d'un groupe (1 seul si le muscle est déjà chaud). Exclues du volume et du tonnage.", s: ["fradkin2010", "mcgowan2015", "ribeiro2020warmup"]},
  {id: "bis", n: "Série « bis »", ev: "C", t: "Consolider une charge neuve sans tricher.", b: [["6", 210, "p", "100 %"], null, ["4", 210, "p", "2 min · 100 %"]], d: "Quand une nouvelle charge lourde passe tout juste à 5–6 rép. en Série 1 : prendre 2 min de repos puis ajouter 3–4 rép. propres à la même charge avant de baisser de 10 %.", s: ["nunes2021", "grgic2018rest"]},
  {id: "drop", n: "Drop set", ev: "B", t: "Baisser la charge, repartir sans repos.", b: [["10", 210, "p", "100 %"], ["6", 168, "p", "80 %"], ["6", 126, "p", "60 %"]], colle: 1, d: "Même hypertrophie en moins de temps sur la toute dernière série d'une poulie ou machine guidée. Interdit sur charges libres (haltères/barre) : la fatigue des stabilisateurs met l'articulation en danger.", s: ["coleman2022", "singer2024"]},
  {id: "super", n: "Superset", ev: "A", t: "L'un travaille, l'autre se repose.", b: [["10", 200, "p", "Biceps"], ["10", 200, "e", "Triceps"], null, ["10", 200, "p", "Biceps"], ["10", 200, "e", "Triceps"]], colle: 1, d: "Deux muscles antagonistes ou éloignés enchaînés : 35 à 50 % de temps gagné pour une croissance comparable, sans jamais pré-fatiguer un stabilisateur avant un exo lourd.", s: ["zhang2025"]},
  {id: "uni", n: "Un côté à la fois", ev: "A", t: "Le côté faible dicte le compte.", b: [["10", 200, "p", "Faible"], ["10", 200, "e", "Fort"]], d: "Pas plus de muscle qu'à deux membres, mais corrige les asymétries et réduit souvent la charge axiale sur la colonne.", s: ["kassiano2025"]},
  {id: "partiel", n: "Moitié étirée", ev: "B", t: "Travailler là où le muscle est long.", b: [["8", 210, "p", "complètes"], ["5", 210, "m", "étirées"]], d: "Quand le haut du geste ne passe plus (tirages, écartés machine, mollets) : la moitié étirée stimule au moins autant la croissance, sans forcer au-delà de son contrôle articulaire.", s: ["wolf2023", "pedrosa2022", "kassiano2023"]}
];

var TAB = [["methode", "Méthode"], ["lecons", "Leçons"], ["quiz", "Quiz"], ["reperes", "Études"], ["glossaire", "Glossaire"]];
A.PageCours = function(h, quoi, arg){
  if (quoi === "lecon") return lecon(h, arg);
  var T1 = {methode: "Méthode", lecons: "Lire, écouter,|appliquer.", quiz: "", reperes: "Ce que disent|les études.", glossaire: "Les mots|de la salle."}[quoi], nT = TAB.filter(function(t){ return t[0] === quoi; })[0][1];
  h.innerHTML = '<div class="p p-cours">' + (quoi === "methode" || quoi === "quiz" ? '<h1 class="cache">' + nT + "</h1>" : U.affiche(T1, {b: "h1", max: 92, c: "av"})) + '<div class="cz"></div></div>';
  var z = U.$(".cz", h); setTimeout(function(){ U.ajuster(h); });
  var pg = ({methode: methode, lecons: lecons, quiz: quiz, reperes: reperes, glossaire: glossaire}[quoi] || methode)(z) || {detruire: function(){}};
  return pg;
};

/* Une planche lisible en 5 s : chiffre fort, 1 phrase règle d'or, outil interactif, et détail scientifique dépliable. */
function planche(id, nb, eti, t, resume, detail, corps, src, ev){
  return '<section class="me rv" id="' + id + '" data-x="' + id + '"><div class="me-t"><i class="fil"></i><p class="pt">' + esc(eti) + "</p>" + U.vn(nb) +
    '<div class="me-x rt"><h2>' + esc(t) + "</h2><p>" + resume.replace(/ ([:;?!×])/g, "\u00a0$1") + "</p>" +
    (detail || src || ev ? '<details class="plis"><summary>Pourquoi &amp; science</summary>' + (detail ? "<p>" + detail.replace(/ ([:;?!×])/g, "\u00a0$1") + "</p>" : "") + (ev ? U.preuve(ev) : "") + (src ? U.sources(src) : "") + "</details>" : "") +
    '</div></div><div class="me-d">' + corps + "</div></section>";
}

function methode(z){
  z.parentNode.classList.add("p-methode");
  z.innerHTML =
    '<nav class="me-nav" aria-label="Thèmes de la méthode">' +
      '<button type="button" data-go="m-ordre" aria-current="true">1 · La séance</button>' +
      '<button type="button" data-go="m-semaine">2 · La semaine</button>' +
      '<button type="button" data-go="m-cycle">3 · Durer</button>' +
    "</nav>" +

    /* THÈME 1 : LA SÉANCE */
    planche("m-ordre", "1→4", "La séance · Ordre", "Lourd et libre d'abord, stabilisateurs à la fin.",
      "Placer les mouvements exigeants en début de séance et garder abdos profonds, lombaires et coiffe pour la clôture.",
      "Un exercice effectué en premier progresse nettement plus en force. Épuiser transverse, érecteurs ou coiffe avant des charges libres retire leur frein protecteur sur la colonne et l'épaule.",
      '<div class="ong ord-ong" role="tablist"><button type="button" role="tab" data-o="seance" aria-selected="true">Ordre 1→4</button><button type="button" role="tab" data-o="placement" aria-selected="false">6 repères corps entier</button></div><div class="ord-z"></div>',
      ["nunes2021", "zhang2025", "osullivan2020", "ichd3"], "B") +

    planche("m-serie", "1–3", "La séance · Effort", "Garder 1 à 3 rép. en réserve : même muscle, 24 à 48 h gagnées.",
      "S'arrêter juste avant l'échec complet donne une hypertrophie équivalente tout en limitant la fatigue nerveuse et tendineuse.",
      "Aller systématiquement à l'échec retarde la récupération neuromusculaire de 24 à 48 h par rapport à 1–2 répétitions gardées en réserve (schémas de principe).",
      '<div class="ong ser-ong" role="tablist"><button type="button" role="tab" data-s="res" aria-selected="true">En réserve (1–3)</button><button type="button" role="tab" data-s="rec" aria-selected="false">Récupération (24–48 h)</button></div><div data-sp="res"><div class="gz" data-g="serie"></div></div><div data-sp="rec" hidden><div class="gz" data-g="recup"></div></div>',
      ["refalo2023", "robinson2024", "moran2017"], "A") +

    planche("m-plage", "6–30", "La séance · Charge", "6 à 30 rép. construisent pareil ; baisser de −10 % garde le geste propre.",
      "Lourd ou modéré donnent le même muscle près de l'échec ; attaquer sa charge lourde en Série 1 puis alléger de 7 à 10 % évite de tricher sous fatigue.",
      "Pour la force maximale, le lourd (3–6 rép.) garde l'avantage. À proximité d'échec égale, l'hypertrophie reste similaire entre charge fixe et décroissance, mais alléger en Série 2–3 préserve la technique et maintient un tonnage élevé.",
      '<div class="ong plg-ong" role="tablist"><button type="button" role="tab" data-pl="plage" aria-selected="true">Plage 6–30</button><button type="button" role="tab" data-pl="dec" aria-selected="false">Décroissance −10 %</button></div><div data-pp="plage"><div class="gz" data-g="plage"></div></div><div data-pp="dec" hidden><div class="ch-row" style="border-top:0"><span>Charge Série 1 (× 9 rép. à frais)</span><div class="ar-w"><output class="ar-out"></output></div></div><div class="ar-r"></div><div class="ton-cmp"></div></div>',
      ["schoenfeld2017load", "nunes2021", "angleri2017"], "A") +

    planche("m-facons", "×6", "La séance · Techniques", "Choisir la bonne technique selon le poste.",
      "Échauffement sans fatigue, série « bis », drop set (guidé uniquement), superset antagoniste, unilatéral ou moitié étirée.",
      "Le chiffre indique les répétitions et sa hauteur la charge. Toucher un mot pour voir quand l'utiliser et ses limites de sécurité.",
      '<div class="mots fa-m" role="tablist" data-x="facons"></div><div class="mur ser-m"></div><p class="gros ser-t"></p><p class="ser-d"></p><div class="ser-s"></div>',
      null, null) +

    /* THÈME 2 : LA SEMAINE */
    planche("m-semaine", "10–20", "La semaine · Volume", "10 à 20 séries par muscle ; au-delà le progrès ralentit.",
      "Compter 1 série quand le muscle est premier, ½ quand il aide, et garder les stabilisateurs profonds actifs chaque semaine.",
      "Dix séries hebdomadaires et plus font mieux que moins de dix ; passé 12–18 séries, chaque série rapporte moins tout en augmentant le coût articulaire.",
      '<div class="ong sem-ong" role="tablist"><button type="button" role="tab" data-sm="courbe" aria-selected="true">Courbe (+10)</button><button type="button" role="tab" data-sm="couches" aria-selected="false">Repères 3 couches</button></div><div class="sem-pane" data-p="courbe"><div class="gz" data-g="courbe"></div></div><div class="sem-pane" data-p="couches" hidden></div>',
      ["schoenfeld2017vol", "pelland2026", "schoenfeld2019freq"], "A") +

    planche("m-split", "48 h", "La semaine · Récupération", "Laisser 48 h aux mêmes tendons entre deux séances.",
      "Espacer les séances qui sollicitent les mêmes articulations ou stabilisateurs (épaules, coudes, lombaires, hanches) évite les surcharges tendineuses.",
      "Un enchaînement Bras → Pecs, Dos → Bras ou Jambes → Course rapide sans fenêtre de récupération cumule le stress tendineux avant retour à l'équilibre.",
      '<div class="sp-zone"></div>',
      ["schoenfeld2019freq", "moran2017"], "B") +

    /* THÈME 3 : DURER */
    planche("m-cycle", "5+1", "Durer · Cycle & décharge", "Monter 4 à 6 semaines, puis diviser les séries par 2.",
      "Une semaine légère toutes les 5 semaines dissipe la fatigue articulaire et nerveuse tout en conservant le geste et la charge.",
      "Chez 246 athlètes, une décharge revient en moyenne toutes les 5,6 semaines sur 6,4 jours. Elle sert à durer sans douleur plutôt qu'à accélérer directement l'hypertrophie.",
      '<div class="ong cy-ong" role="tablist"><button type="button" role="tab" data-cy="cyc" aria-selected="true">Cycle 5+1</button><button type="button" role="tab" data-cy="dec" aria-selected="false">Calculer décharge ÷2</button></div><div data-cp="cyc"><div class="gz cy-m"></div><div class="cy-r"></div></div><div data-cp="dec" hidden><p class="de-p"></p><div class="de-r"></div><div class="gz de-o"></div></div>',
      ["rogerson2024", "bell2023", "coleman2024", "bell2025"], "B");

  /* Initialisation des graphes et outils interactifs */
  var GRF = {};
  U.$$("[data-g]", z).forEach(function(e){ GRF[e.dataset.g] = G[e.dataset.g](e); });

  /* Barre de saut rapide 3 thèmes */
  var nav = U.$(".me-nav", z);
  nav.addEventListener("click", function(ev){
    var b = ev.target.closest("button"); if (!b) return;
    var tgt = document.getElementById(b.dataset.go); if (!tgt) return;
    U.$$("button", nav).forEach(function(x){ x.setAttribute("aria-current", x === b ? "true" : "false"); });
    scrollTo({top: Math.max(0, tgt.getBoundingClientRect().top + scrollY - 54), behavior: U.calme() ? "auto" : "smooth"});
  });

  /* Onglets #m-serie (Réserve / Récupération) */
  var sOng = U.$(".ser-ong", z);
  sOng.addEventListener("click", function(ev){
    var b = ev.target.closest("button"); if (!b) return;
    var v = b.dataset.s;
    U.$$("button", sOng).forEach(function(x){ x.setAttribute("aria-selected", x === b ? "true" : "false"); });
    U.$('[data-sp="res"]', z).hidden = v !== "res";
    U.$('[data-sp="rec"]', z).hidden = v !== "rec";
    if (v === "rec" && GRF.recup) GRF.recup();
    if (v === "res" && GRF.serie) GRF.serie();
  });

  /* Onglets #m-plage (Plage 6-30 / Décroissance -10 %) */
  var plOng = U.$(".plg-ong", z);
  plOng.addEventListener("click", function(ev){
    var b = ev.target.closest("button"); if (!b) return;
    var v = b.dataset.pl;
    U.$$("button", plOng).forEach(function(x){ x.setAttribute("aria-selected", x === b ? "true" : "false"); });
    U.$('[data-pp="plage"]', z).hidden = v !== "plage";
    U.$('[data-pp="dec"]', z).hidden = v !== "dec";
    if (v === "plage" && GRF.plage) GRF.plage();
  });

  /* Onglets #m-cycle (Cycle / Décharge) */
  var cyOng = U.$(".cy-ong", z);
  cyOng.addEventListener("click", function(ev){
    var b = ev.target.closest("button"); if (!b) return;
    var v = b.dataset.cy;
    U.$$("button", cyOng).forEach(function(x){ x.setAttribute("aria-selected", x === b ? "true" : "false"); });
    U.$('[data-cp="cyc"]', z).hidden = v !== "cyc";
    U.$('[data-cp="dec"]', z).hidden = v !== "dec";
  });

  ordreSeance(z); architectureSeries(z); semaine(z, GRF); splitSemaine(z); cycle(z); decharge(z); facons(z);

  var lw = innerWidth, rz = function(){ if (innerWidth === lw) return; lw = innerWidth; Object.keys(GRF).forEach(function(k){ if (GRF[k]) GRF[k](); }); };
  addEventListener("resize", rz);
  return {detruire: function(){ removeEventListener("resize", rz); }};
}

function ordreSeance(z){
  var box = U.$(".ord-z", z), ong = U.$(".ord-ong", z), mode = "seance";
  var ETAPES_ORDRE = [
    ["01", "Polyarticulaires libres à frais", "Développé haltères, squat, rowing libre, dips : les stabilisateurs (coiffe, transverse, érecteurs) sont intacts et la commande nerveuse est maximale."],
    ["02", "Polyarticulaires guidés & poulies", "Presse à cuisses, hack squat, tirage poitrine, machine convergente : forte tension mécanique sur le moteur principal sans risque de perte d'équilibre."],
    ["03", "Isolations ciblées & bras", "Élévations latérales, écarté, leg extension/curl, curls et extensions triceps : finir localement le muscle cible à coût systémique modéré."],
    ["04", "Gainage profond, lombaires & coiffe", "Planche, Pallof press, crunch poulie, extension lombaire, face pull : toujours en clôture de séance pour ne jamais priver la colonne ou l'épaule de leur protection pendant un exercice lourd."]
  ];
  var REPERES_6 = [
    ["Pieds", "Trépied stable au sol (talon, base du gros et du petit orteil) ; ne jamais pousser en décollant les talons."],
    ["Genoux", "Suivent toujours la direction du 2e orteil, sans s'effondrer vers l'intérieur sous la fatigue du moyen fessier."],
    ["Bassin & tronc", "Gainage 360° (côtes abaissées au-dessus du bassin) verrouillé avant de bouger : pas de décollement des hanches au leg curl ni d'enroulement du sacrum à la presse."],
    ["Omoplates", "Abaissées et stabilisées contre le banc sur les développés ; libres de glisser puis de se resserrer sur les tirages."],
    ["Poignets", "Fermes dans l'alignement exact de l'avant-bras (jamais cassés en arrière) ; desserrer les doigts sur 2 s en posant une barre lourde."],
    ["Nuque & souffle", "Regard fixe, nuque neutre jamais écrasée contre un dossier ; expirer dans la phase la plus dure pour éviter la céphalée d'effort."]
  ];
  function peindre(){
    U.$$("button", ong).forEach(function(b){ b.setAttribute("aria-selected", b.dataset.o === mode ? "true" : "false"); });
    if (mode === "seance"){
      box.innerHTML = '<div style="display:grid;gap:14px;margin-top:12px">' + ETAPES_ORDRE.map(function(e, i){
        return '<div style="display:grid;grid-template-columns:44px 1fr;gap:14px;padding-top:12px;border-top:1px solid var(--filet)"><span class="vn" style="font-size:34px;color:' + (i === 3 ? "var(--rouge)" : "var(--encre)") + '"><b>' + e[0] + '</b></span><div><b style="font-size:17px;font-weight:800">' + esc(e[1]) + '</b><p class="petit" style="margin-top:4px">' + esc(e[2]) + "</p></div></div>";
      }).join("") + "</div>";
    } else {
      box.innerHTML = '<ul class="trait" style="margin-top:12px">' + REPERES_6.map(function(r){ return "<li><b>" + esc(r[0]) + ".</b> " + esc(r[1]) + "</li>"; }).join("") + "</ul>";
    }
  }
  ong.addEventListener("click", function(ev){ var b = ev.target.closest("button"); if (b){ mode = b.dataset.o; peindre(); } });
  peindre();
}

function architectureSeries(z){
  var out = U.$(".ar-out", z), reg = U.$(".ar-r", z), cmpBox = U.$(".ton-cmp", z), w = 56;
  function arr(x){ return Math.max(2, Math.round(x / 2) * 2); }
  function peindre(){
    out.textContent = w + " kg";
    var w2 = arr(w * .92), w3 = arr(w * .85), n1 = 9;
    var c = {
      dec: {nom: "Lourd à frais + décroissance (−7 à −10 %)", detail: w + " kg × " + n1 + " → " + w2 + " kg × " + (n1 + 1) + " → " + w3 + " kg × " + (n1 + 3), kg: w * n1 + w2 * (n1 + 1) + w3 * (n1 + 3)},
      pyr: {nom: "Pyramide montante classique", detail: w3 + " kg × " + (n1 + 3) + " → " + w2 + " kg × " + n1 + " → " + w + " kg × " + (n1 - 4), kg: w3 * (n1 + 3) + w2 * n1 + w * (n1 - 4)},
      fixe: {nom: "Même charge gardée sous fatigue", detail: w + " kg × " + n1 + " → " + w + " kg × " + (n1 - 3) + " → " + w + " kg × " + (n1 - 5), kg: w * (n1 + (n1 - 3) + (n1 - 5))}
    };
    var mx = Math.max(c.dec.kg, c.pyr.kg, c.fixe.kg, 1);
    var L = [[c.dec, "r", "Recommandé en charges libres"], [c.pyr, "n", "Fatigue avant la série lourde"], [c.fixe, "n", "Chute rapide des répétitions"]];
    cmpBox.innerHTML = '<div class="gr vu">' + L.map(function(x){
      var it = x[0], q = it.kg / mx;
      return '<div class="dl ' + x[1] + '"><p><b>' + esc(it.nom) + "</b><span>" + esc(it.detail) + " · " + esc(x[2]) + "</span></p>" +
        G.peigne(60, Math.round(q * 60), {c: "gros-p"}) +
        "<em>" + it.kg.toLocaleString("fr-FR") + " kg</em></div>";
    }).join("") + "</div>";
  }
  var rg = A.Curseur.regle(reg, {min: 20, max: 160, pas: 2, val: w, nom: "Charge Série 1", bulle: "toujours", dire: function(v){ return v + " kg"; }, sur: function(v){ w = v; peindre(); }});
  A.Curseur.chiffre(U.$(".ar-w", z), function(){ return Math.round(w / 2); }, function(n){
    w = Math.max(20, Math.min(160, n * 2)); rg.val(w); peindre();
  }, 18, {prec: "−2 kg", suiv: "+2 kg"});
  peindre();
}

function facons(z){
  var i = 1, m = U.$(".ser-m", z), bt = U.$(".fa-m", z);
  bt.innerHTML = SERIE.map(function(s, k){ return k ? '<button type="button" role="tab" data-k="' + k + '">' + esc(s.n) + "</button>" : ""; }).join("");
  function dessiner(){
    var s = SERIE[i];
    U.$$("button", bt).forEach(function(b){ b.setAttribute("aria-selected", +b.dataset.k === i ? "true" : "false"); });
    U.$(".ser-t", z).textContent = s.t;
    m.className = "mur ser-m" + (s.colle ? " colle" : "") + " n" + s.b.length;
    m.innerHTML = s.b.map(function(b, k){
      return b ? '<div class="col ' + b[2] + '">' + U.chiffre(b[0], b[1], {c: "ch-" + b[2], i: k, f: U.tel() ? (s.b.length > 3 ? 62 : 104) : 150}) + "<small>" + esc(b[3]) + "</small></div>"
        : '<div class="vide-r"><span>repos</span></div>';
    }).join("");
    U.$(".ser-d", z).textContent = s.d;
    U.$(".ser-s", z).innerHTML = U.preuve(s.ev || "B") + U.sources(s.s);
    G.voir(U.$(".ser-s", z));
  }
  bt.addEventListener("click", function(e){ var b = e.target.closest("button"); if (b){ i = +b.dataset.k; dessiner(); } });
  dessiner();
}

function semaine(z, GRF){
  var ong = U.$(".sem-ong", z), pCourbe = U.$('[data-p="courbe"]', z), pCouches = U.$('[data-p="couches"]', z);
  var COUCHES = [
    {n: "Superficiels", cible: "10–20 sér./sem.", desc: "Grands moteurs du relief (pectoraux, grand dorsal, deltoïdes, bras, quadriceps, fessiers, ischios, mollets). Compter 1 en muscle n°1, ½ en aide.", exos: [["Pecs", "dc_halteres"], ["Dos", "tirage_poitrine"], ["Jambes", "presse"]]},
    {n: "Moyens", cible: "6–14 sér./sem.", desc: "Transmission de force et tenue d'axe (trapèze moyen/inférieur, rhomboïdes, obliques, érecteurs, moyen fessier, soléaire, avant-bras).", exos: [["Omoplates", "rowing_assis"], ["Moyen fessier", "marche_elastique_fessier"], ["Soléaire", "mollets_assis"]]},
    {n: "Profonds & stabilisateurs", cible: "2–4 expos./sem.", desc: "Protecteurs articulaires (coiffe des rotateurs, dentelé antérieur, transverse, multifides, cheville). Inutile d'empiler les séries : la régularité sans fatigue prime.", exos: [["Coiffe", "rotation_externe_epaule"], ["Caisson", "dead_bug"], ["Anti-rotation", "pallof_press"]]}
  ];
  pCouches.innerHTML = '<div style="display:grid;gap:18px;margin-top:8px">' + COUCHES.map(function(co){
    return '<div style="padding-top:12px;border-top:1px solid var(--filet)"><p class="eti"><span>' + esc(co.n) + "</span><span>" + esc(co.cible) + '</span></p><p class="petit" style="margin:6px 0 8px">' + esc(co.desc) + '</p><div class="mots">' +
      co.exos.map(function(x){ return '<a href="#exo-' + U.lien(x[1]) + '">' + esc(x[0]) + " →</a>"; }).join("") + "</div></div>";
  }).join("") + "</div>";

  ong.addEventListener("click", function(ev){
    var b = ev.target.closest("button"); if (!b) return;
    var sm = b.dataset.sm;
    U.$$("button", ong).forEach(function(x){ x.setAttribute("aria-selected", x === b ? "true" : "false"); });
    pCourbe.hidden = sm !== "courbe"; pCouches.hidden = sm !== "couches";
    if (sm === "courbe" && GRF.courbe) GRF.courbe();
  });
  G.voir(z);
}

function splitSemaine(z){
  var box = U.$(".sp-zone", z);
  if (!box) return;
  var REGLES_48H = [
    ["Même groupe musculaire", "Laisser 48 h avant de recharger lourd les mêmes fibres et tendons (ex. pas deux grosses séances Pecs ou Jambes deux jours de suite)."],
    ["Bras → Pecs (ou Pecs → Bras)", "Les triceps et l'avant d'épaule encaissent sur les deux séances : séparer par au moins 48 h protège les tendons du coude et de la coiffe."],
    ["Dos → Bras", "Biceps et fléchisseurs de l'avant-bras sont déjà entamés par les tirages : espacer évite les tendinites du coude."],
    ["Jambes lourdes → Course rapide / Trail", "Attendre 24 à 48 h après une séance jambes exigeante avant une sortie rapide ou à fort dénivelé pour protéger rotule, Achille et moyen fessier."],
    ["Renforcement préventif (micro-doses)", "2 × 15 min par semaine sans aller à l'échec peuvent s'insérer les jours calmes ou en fin de séance sans casser la récupération."]
  ];
  box.innerHTML = '<ul class="trait" style="margin-top:6px">' + REGLES_48H.map(function(r){
    return "<li><b>" + esc(r[0]) + ".</b> " + esc(r[1]) + "</li>";
  }).join("") + '</ul><div class="lns" style="margin-top:14px"><a href="#renfo-protocole">Voir le protocole de progression 3 paliers (Renforcer)</a></div>';
}

function cycle(z){
  var m = U.$(".cy-m", z), t = U.$("#m-cycle h2", z), nb = U.$("#m-cycle .vn b", z), MOT = {3: "trois", 4: "quatre", 5: "cinq", 6: "six", 7: "sept", 8: "huit"};
  function rendre(n, neuf){
    t.textContent = "Monter " + MOT[n] + " semaines, puis diviser les séries par 2."; nb.textContent = n + "+1"; var h = "";
    for (var k = 0; k <= n; k++){ var bas = k === n, s = bas ? 6 : 10 + k, r = bas ? 4 : Math.max(0, Math.round(3 - k / Math.max(1, n - 1) * 2)); h += '<div class="cy' + (bas ? " bas" : "") + '" style="--i:' + k + '"><b>' + s + '</b><i style="--s:' + s + '"></i><small>' + r + "</small></div>"; }
    m.innerHTML = '<div class="gr cyg' + (neuf ? "" : " vu") + '" role="img" aria-label="' + n + ' semaines de 10 à ' + (9 + n) + ' séries, puis une semaine à 6 séries">' + h + '</div><p class="eti cy-l"><span>En réserve, sous chaque semaine</span><span>Décharge</span></p>';
    if (neuf) G.voir(m);
  }
  A.Curseur.regle(U.$(".cy-r", z), {min: 3, max: 8, pas: 1, val: 5, nom: "Semaines avant la décharge", bulle: "toujours", dire: function(v){ return v + " semaines"; }, sur: function(v){ rendre(v); }});
  rendre(5, true);
}

function decharge(z){
  var V = {s: 4, r: 10, k: 50}, p = U.$(".de-p", z), rr = U.$(".de-r", z), o = U.$(".de-o", z), ici = "k", C = {s: [1, 8, 1, "séries"], r: [3, 20, 1, "répétitions"], k: [5, 200, 2.5, "kg"]};
  function fr(x){ return String(Math.round(x * 4) / 4).replace(".", ","); }
  function phrase(){ p.innerHTML = [["s", V.s, "séries"], ["r", V.r, "rép."], ["k", fr(V.k), "kg"]].map(function(q){ return '<button type="button" data-v="' + q[0] + '" aria-pressed="' + (ici === q[0]) + '"><b>' + q[1] + "</b><span>" + q[2] + "</span></button>"; }).join(""); }
  function regle(){ rr.innerHTML = ""; var c = C[ici]; A.Curseur.regle(rr, {min: c[0], max: c[1], pas: c[2], val: V[ici], nom: c[3], bulle: "toujours", dire: function(v){ return fr(v) + " " + c[3]; }, sur: function(v){ V[ici] = v; phrase(); sortie(); }}); }
  function ligne(t, d, q, c){ return '<div class="dl ' + c + '"><p><b>' + t + "</b><span>" + d + "</span></p>" + G.peigne(60, Math.round(q * 60), {c: "gros-p"}) + "<em>" + (q === 1 ? "100 %" : "−" + Math.round((1 - q) * 100) + " %") + "</em></div>"; }
  function sortie(){ var S2 = Math.max(1, Math.round(V.s / 2)), v = V.k * V.r * V.s, r2 = Math.max(1, Math.round(V.r * .6)), k2 = V.k * .9; o.innerHTML = '<div class="gr vu">' + ligne("Semaine normale", V.s + " × " + V.r + " à " + fr(V.k) + " kg", 1, "n") + ligne("Barre plus légère", S2 + " × " + V.r + " à " + fr(k2) + " kg", k2 * V.r * S2 / v, "r") + ligne("Même barre", S2 + " × " + r2 + " à " + fr(V.k) + " kg", V.k * r2 * S2 / v, "r") + "</div>"; }
  p.addEventListener("click", function(e){ var b = e.target.closest("button"); if (!b) return; ici = b.dataset.v; phrase(); regle(); });
  phrase(); regle(); sortie();
}

/* ---------- Leçons ---------- */
function mmss(s){ return Math.floor(s / 60) + ":" + ("0" + Math.floor(s % 60)).slice(-2); }
function duree(l){ var p = D.podcasts[l.id]; return p && p.s ? mmss(Math.round(p.s)) : l.min + " min"; }
function lecons(z){ z.innerHTML = D.cours.map(function(m){ return '<section class="gm lcs rv"><h2>' + esc(m.t) + "</h2><div>" + m.lecons.map(function(l){ return '<a class="ll" href="#lecon-' + U.lien(l.id) + '"><span>' + duree(l) + "</span><b>" + esc(l.t) + "</b></a>"; }).join("") + "</div></section>"; }).join(""); }
function lecon(h, id){
  var L = [].concat.apply([], D.cours.map(function(m){ return m.lecons.map(function(l){ return {l: l, m: m}; }); })), i = L.map(function(x){ return x.l.id; }).indexOf(id), x = L[i]; if (!x){ setTimeout(function(){ A.vers("lecons"); }); return null; }
  var l = x.l, p = D.podcasts[l.id], su = L[i + 1], au = null; document.title = l.t + " · Atlas";
  var evTop = (l.pts || []).map(function(t){ return t && t.ev; }).filter(Boolean)[0] || "B";
  h.innerHTML = '<article class="lecon"><a class="ret" href="#lecons">' + esc(x.m.t) + "</a>" + U.affiche(l.t, {b: "h1", max: 72, n: 5, min: 30}) + (p && p.f.length ? '<div class="audio" data-x="audio"><button type="button" class="jp" aria-label="Écouter"><i></i><i></i></button><div></div></div>' : "") + l.ess.map(function(t, k){ return "<p" + (k ? "" : ' class="gros"') + ">" + esc(t) + "</p>"; }).join("") +
    (l.pts && l.pts.length ? '<ul class="oui">' + l.pts.map(function(t){ return "<li>" + esc(typeof t === "string" ? t : t.t || "") + (t.ev && D.preuves[t.ev] ? '<span class="ev ev-' + t.ev + '" data-x="preuve">' + esc(D.preuves[t.ev].fr) + " (" + (U.NV[t.ev] || 1) + "/3)</span>" : "") + "</li>"; }).join("") + "</ul>" : "") +
    (l.plus && l.plus.length ? '<details class="plis"><summary>Aller plus loin</summary>' + l.plus.map(function(t){ return "<p>" + esc(t) + "</p>"; }).join("") + "</details>" : "") +
    (l.faire && l.faire.length ? '<h2>À essayer</h2><ul class="trait">' + l.faire.map(function(t){ return "<li>" + esc(t) + "</li>"; }).join("") + "</ul>" : "") +
    (function(){ var v = (l.voir || []).filter(function(k){ return U.M[k]; }); return v.length ? '<div class="lns">' + v.map(function(k){ return '<a href="#muscle-' + U.lien(k) + '">' + esc(U.nomComplet(k)) + "</a>"; }).join("") + "</div>" : ""; })() +
    U.preuve(evTop) +
    U.sources(Array.from(new Set([].concat.apply([], (l.pts || []).map(function(t){ return t.src || []; })).concat(l.src || [])))) +
    (su ? U.bt("Ensuite : " + su.l.t, {h: "#lecon-" + U.lien(su.l.id), c: "rouge"}) : "") + "</article>";
  if (p && p.f.length){
    var b = U.$(".audio button", h), k = 0, T = Math.max(1, Math.round(p.s)), N = p.f.length, rg = A.Curseur.regle(U.$(".audio > div", h), {min: 0, max: T, pas: 1, val: 0, traits: 40, c: "vif", nom: "Position dans la lecture", noms: [[0, "Écouter"], [T, mmss(p.s)]], dire: function(v){ return mmss(v); }, fin: function(v){ if (!au.duration){ au.preload = "metadata"; au.load(); } var x2 = v / T * N, j = Math.min(N - 1, Math.floor(x2)), joue = !au.paused, poser = function(){ au.currentTime = Math.min(.995, x2 - j) * au.duration; if (joue) au.play(); }; if (j !== k || !au.duration){ k = j; au.src = "voice/mp3/" + p.f[k] + ".mp3"; au.addEventListener("loadedmetadata", poser, {once: true}); au.load(); } else poser(); }});
    au = new Audio("voice/mp3/" + p.f[0] + ".mp3"); au.preload = "none";
    b.addEventListener("click", function(){ if (au.paused){ var pr = au.play(); if (pr) pr.catch(function(){ U.toast("Le son n'a pas pu être chargé."); }); } else au.pause(); });
    au.addEventListener("play", function(){ b.classList.add("lit"); b.setAttribute("aria-label", "Pause"); });
    au.addEventListener("pause", function(){ b.classList.remove("lit"); b.setAttribute("aria-label", "Écouter"); });
    au.addEventListener("timeupdate", function(){ if (au.duration) rg.val(Math.round((k + au.currentTime / au.duration) / N * T)); });
    au.addEventListener("ended", function(){ if (++k < N){ au.src = "voice/mp3/" + p.f[k] + ".mp3"; au.play(); } else k = 0; });
  }
  U.ajuster(h); G.voir(h); return {detruire: function(){ if (au) au.pause(); }};
}

/* ---------- Quiz : des cas concrets et « qui travaille en premier ? » ---------- */
function melange(a){ a = a.slice(); for (var i = a.length - 1; i > 0; i--){ var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
function quiz(z){
  var Q, i, ok, R;
  function questions(){
    var cas = melange(D.cas).slice(0, 5).map(function(c){ return {q: c.q, o: melange(c.o), b: c.o[0], e: c.e}; });
    var ex = melange(U.EX.filter(function(e){ return U.estFav(e.id) && !e.hors3d; })).slice(0, 5).map(function(e){ var b = e.r[0][0], a = {}; U.EX.forEach(function(x){ if (x.r[0][0] !== b) a[x.r[0][0]] = 1; }); e.r.slice(1).forEach(function(r){ if (r[2] === "P") delete a[r[0]]; }); return {q: "Qui travaille en premier ?", g: e, o: melange([b].concat(melange(Object.keys(a)).slice(0, 3))), b: b, e: e.r[0][3]}; });
    Q = []; for (var k = 0; k < 5; k++){ Q.push(ex[k] || cas[k]); Q.push(cas[k]); } i = 0; ok = 0; R = [];
  }
  function traits(c){ return '<div class="q-t ' + (c || "") + '" role="img" aria-label="' + ok + " juste sur " + i + '">' + Q.map(function(q, k){ return '<i class="' + (k < R.length ? (R[k] ? "o" : "n") : k === i ? "c" : "") + '" style="--i:' + k + '"></i>'; }).join("") + "</div>"; }
  function poser(){
    if (i >= Q.length){ z.innerHTML = '<div class="q-fin"><p class="eti"><span>Résultat</span><span>dix questions</span></p><p class="q-s"><b>' + ok + "</b><span>/" + Q.length + "</span></p>" + traits("grand") + U.affiche(ok >= 8 ? "Solide.|À refaire,|plus vite." : ok >= 5 ? "Bonne base.|Viser huit." : "À revoir,|puis à refaire.", {max: 72}) + '<div class="q-b">' + U.bt("Recommencer", {a: " data-n"}) + U.bt("Voir les leçons", {h: "#lecons", c: "sec"}) + "</div></div>"; U.ajuster(z); return; }
    var q = Q[i], cas = !q.g;
    z.innerHTML = '<div class="quiz' + (cas ? " cas" : "") + '"><p class="eti"><span>' + (cas ? "Un cas" : esc(q.g.n)) + "</span><span>" + (i + 1) + "/" + Q.length + "</span></p>" + traits() + (q.g ? '<div class="q-g">' + U.geste(q.g.id, "joue neutre") + "</div>" : "") + (cas ? '<h2 class="q-q">' + esc(q.q) + "</h2>" : U.affiche("Qui travaille|en premier ?", {max: 46, c: "av"})) + '<div class="q-o">' + q.o.map(function(o, k){ return '<button type="button" data-o="' + k + '" style="--i:' + k + '">' + esc(o) + "</button>"; }).join("") + '</div><div class="q-e" role="status"></div></div>';
    U.ajuster(z);
  }
  function clic(e){
    var b = e.target.closest("button"); if (!b) return;
    if (b.hasAttribute("data-n")){ questions(); poser(); scrollTo(0, 0); return; }
    if (b.hasAttribute("data-s2")){ i++; poser(); scrollTo(0, 0); return; }
    if (b.dataset.o == null) return;
    var q = Q[i], r = q.o[+b.dataset.o], bon = r === q.b;
    if (bon) ok++; R.push(bon);
    U.$$(".q-t i", z)[i].className = bon ? "o" : "n";
    U.$$(".q-o button", z).forEach(function(x){ x.disabled = true; var v = q.o[+x.dataset.o]; if (v === q.b) x.classList.add("juste"); else if (x === b) x.classList.add("faux"); });
    var ge = U.$(".q-g .geste", z); if (ge) ge.classList.remove("neutre");
    var qe = U.$(".q-e", z); qe.innerHTML = "<p><b>" + (bon ? "Juste." : "Non.") + "</b> " + esc(q.e) + "</p>" + U.bt("Suite", {a: " data-s2"});
    var y = qe.getBoundingClientRect().bottom - (innerHeight - 110); if (y > 0) scrollBy({top: y, behavior: U.calme() ? "auto" : "smooth"});
  }
  z.addEventListener("click", clic); questions(); poser();
}

function reperes(z){
  z.innerHTML = '<p class="petit">Trois traits, preuve élevée. Deux, modérée. Un, faible ou consensus clinique.</p><div class="rep">' + D.reperes.map(function(r){
    return "<article>" + U.preuve(r.ev) + "<h2>" + esc(r.p) + "</h2><p>" + esc(r.r) + "</p>" + U.sources(r.src) + "</article>";
  }).join("") + "</div>";
  G.voir(z);
}

function glossaire(z){
  var GL = D.glossaire.slice().sort(function(a, b){ return a[0].localeCompare(b[0], "fr"); });
  z.innerHTML = '<input id="q-glo" class="ch-g" type="search" placeholder="Chercher un mot" autocomplete="off" aria-label="Chercher un mot"><dl class="glo"></dl>';
  var d = U.$(".glo", z), q = U.$("input", z);
  function r(){ var t = U.plat(q.value.trim()); d.innerHTML = GL.filter(function(g){ return !t || U.plat(g[0] + " " + g[1]).indexOf(t) >= 0; }).map(function(g){ return "<div><dt>" + esc(g[0]) + "</dt><dd>" + esc(g[1]) + "</dd></div>"; }).join("") || '<p class="vide">Rien pour ce mot.</p>'; }
  q.addEventListener("input", r); r();
}
})();
