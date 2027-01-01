/* Combien : séries, répétitions, repos, réserve. Deux poignées (le but, les répétitions) ; tout le reste en découle.
   A.Combien.calcul(but, reps, exo) → {but, reps, series, repos, reposS, reserve, plage, charge, unite, genre}
     but   "force" | "volume" | "sante" | "resistance"     reps  répétitions, ou secondes pour une tenue (null : valeur conseillée)
     exo   facultatif : fiche ou id ; change la plage (grand mouvement, isolation, exercice doux, tenue)
   A.Combien.monter(hote, {exo}) → {detruire}     A.PageCombien(hote) : la même chose, plus la semaine, l'ordre et la méthode repliée.
   Chiffres : ACSM 2026 et 2009, doses minimales en force, repos (Singer 2024). Un repère, pas une ordonnance. */
(function(){
"use strict";
var A = window.ATLAS, U = A.U, esc = U.esc;
var BUTS = [["force", "Force", "soulever plus lourd"], ["volume", "Volume", "prendre du muscle"], ["sante", "Santé", "rester solide au quotidien"], ["resistance", "Résistance", "force-endurance : répéter longtemps"]];
/* Répétitions lentes, sans charge à chercher : jamais lourd, jamais à fond. */
var DOUX = {pallof_press: 1, dead_bug: 1, bird_dog: 1, retraction_cervicale: 1, rotation_externe_epaule: 1, marche_elastique_fessier: 1, pont_fessier: 1};
/* genre → but → [mini, maxi, conseillé]. Une isolation ne descend jamais sous 8. Tenues et gestes doux : le but n'y change rien, une seule plage. */
var PLAGES = {
  poly: {force: [1, 5, 5], volume: [6, 15, 10], sante: [8, 15, 10], resistance: [16, 30, 20]},
  iso: {force: [8, 9, 8], volume: [10, 15, 12], sante: [10, 15, 12], resistance: [16, 30, 20]},
  tenue: [10, 60, 30]
};
["tenue", "doux"].forEach(function(g){ if (g === "doux") PLAGES.doux = [8, 20, 10]; var p = PLAGES[g]; PLAGES[g] = {force: p, volume: p, sante: p, resistance: p}; });
/* Machines assistées : le chiffre affiché aide au lieu de charger. Poids du corps : pas de kilos à calculer. */
var AIDE = {dips_assistes: 1, tractions_assistees: 1};
function corps(e){ return !!e && /poids du corps|parall|lastique/i.test(e.mat); }
var SUITE = ["force", "volume", "resistance"], mem = {};
function fiche(x){ return typeof x === "string" ? A.EXOS[x] : x; }
function genre(x){ var e = fiche(x); if (!e) return "poly"; if (DOUX[e.id]) return "doux"; return PLAGES[e.ty] ? e.ty : "poly"; }
function net(b){ return b === "renfo" ? "sante" : BUTS.some(function(q){ return q[0] === b; }) ? b : "volume"; }
function duree(s){ return s < 60 ? s + " s" : Math.floor(s / 60) + " min" + (s % 60 ? " " + s % 60 : ""); }
function calcul(but, reps, exo){
  but = net(but); var g = genre(exo), p = PLAGES[g][but], n = reps == null ? p[2] : Math.max(p[0], Math.min(p[1], reps)), s, r, k;
  if (g === "tenue"){ s = 3; r = 60; k = null; }
  else if (but === "force"){ if (g === "poly"){ s = n <= 3 ? 5 : 4; r = n <= 3 ? 300 : 240; } else { s = 3; r = 120; } k = 2; }
  else if (but === "volume"){ s = g === "poly" && n <= 8 ? 4 : 3; r = g === "poly" ? 120 : 90; k = g === "iso" ? 1 : 2; }
  else if (but === "sante"){ s = 2; r = 90; k = 3; }
  else { s = 3; r = 60; k = 2; }
  if (g === "doux"){ s = 3; r = 60; k = 3; }
  return {but: but, genre: g, reps: n, series: s, repos: duree(r), reposS: r, reserve: k, plage: [p[0], p[1]], unite: g === "tenue" ? "secondes" : "répétitions", charge: k == null || g === "doux" ? null : Math.round(100 / (1 + (n + k) / 30))};
}
/* Changer les répétitions : au-delà de la plage, le but suit. → [but, reps] */
function glisser(but, n, g){
  var P = PLAGES[g], p = P[but]; if (n >= p[0] && n <= p[1]) return [but, n];
  var bas = P.force[0], haut = P.resistance[1]; n = Math.max(bas, Math.min(haut, n));
  if (n >= p[0] && n <= p[1]) return [but, n];
  for (var i = 0; i < SUITE.length; i++){ var q = P[SUITE[i]]; if (n >= q[0] && n <= q[1]) return [SUITE[i], n]; }
  return [but, Math.max(p[0], Math.min(p[1], n))];
}
function pl(n, m){ return n + " " + m + (n > 1 && !/s$/.test(m) ? "s" : ""); }
function kg(x){ return String(Math.round(x * 10) / 10).replace(".", ",") + " kg"; }

function monter(h, o){
  o = o || {}; var e = fiche(o.exo), g = genre(e), P = PLAGES[g], pas = g === "tenue" ? 5 : 1, but = net(U.P.profil), C, der = mem.der || (mem.der = {kg: 60, n: 8});
  function reps(b){ return mem[b + g] || P[b][2]; }
  var bas = P.force[0], haut = P.resistance[1], N = (haut - bas) / pas, tr = "", simple = g === "tenue" || g === "doux", aide = !!(e && AIDE[e.id]);
  for (var i = 0; i <= N; i++) tr += "<i></i>";
  var z = U.el('<div class="cb"><div class="cb-but"></div><p class="cb-lg"></p><div class="cb-rep"></div><div class="cb-sr"><p><b data-s></b><span data-sn>séries</span></p><p><b data-r></b><span>de repos</span></p></div><p class="cb-stop"></p><p class="cb-av" hidden></p><p class="cb-barre" hidden></p>' +
    '<details class="plis cb-kg"><summary>Quelle charge ?</summary><div></div></details><details class="plis cb-pq"><summary>Pourquoi ces chiffres</summary><div></div></details></div>');
  h.appendChild(z); if (simple){ z.classList.add("simple"); U.$(".cb-but", z).hidden = U.$(".cb-lg", z).hidden = true; }
  var pb = A.Curseur.poignee(U.$(".cb-but", z), {c: "mot", x: "but", nom: "But", px: 64, prec: "But précédent", suiv: "But suivant",
    lire: function(){ return BUTS.map(function(q){ return q[0]; }).indexOf(but); },
    ecrire: function(n){ n = (n % 4 + 4) % 4; if (BUTS[n][0] !== but) poser(BUTS[n][0], P[BUTS[n][0]][2]); }});
  var pr = A.Curseur.poignee(U.$(".cb-rep", z), {c: "geant", x: "repetitions", nom: g === "tenue" ? "Durée" : "Répétitions", prec: "Moins", suiv: "Plus",
    px: function(){ return ti.offsetWidth / (N + 1); },
    lire: function(){ return Math.round((C.reps - bas) / pas); },
    ecrire: function(n){ var q = glisser(but, bas + n * pas, g); poser(q[0], q[1]); }});
  var un = U.el('<span class="cb-u"></span>'), ti = U.el('<span class="cb-tr" aria-hidden="true">' + tr + "</span>"), T = U.$$("i", ti);
  pr.el.appendChild(un); pr.el.appendChild(ti);
  var K = U.$(".cb-kg > div", z), Q = U.$(".cb-pq > div", z), libre = e && /^(dc_barre|squat)$/.test(e.id);
  function poser(b, n){ if (b !== but){ but = b; U.garder("profil", b); } mem[b + g] = n; peindre(); }
  function peindre(){
    C = calcul(but, reps(but), e); var q = BUTS.filter(function(x){ return x[0] === but; })[0], k = (C.reps - bas) / pas;
    z.dataset.but = but; pb.dire(q[1]); U.$(".cb-lg", z).textContent = q[2]; pr.dire(C.reps, C.reps + " " + C.unite);
    un.textContent = C.unite.replace(/s$/, C.reps > 1 ? "s" : "") + (e && e.uni ? " de chaque côté" : "");
    T.forEach(function(t, i){ var v = bas + i * pas; t.className = i === k ? "la" : v >= C.plage[0] && v <= C.plage[1] ? "dans" : ""; t.style.setProperty("--g", (.34 + .66 * Math.exp(-Math.pow((i - k) / (N * .06), 2))).toFixed(2)); });
    U.$("[data-s]", z).textContent = C.series; U.$("[data-r]", z).textContent = C.repos;
    U.$(".cb-stop", z).innerHTML = C.reserve == null ? "S'arrêter <b>dès que la position se déforme</b>." : "S'arrêter quand il reste <b>" + pl(C.reserve, "répétition") + " possible" + (C.reserve > 1 ? "s" : "") + "</b>.";
    var bq = U.$(".cb-barre", z); bq.hidden = !(libre && but === "force"); bq.textContent = "Butées réglées, ou quelqu'un derrière.";
    var av = U.$(".cb-av", z), ta = avant(); av.hidden = !ta; av.innerHTML = ta ? "<b>" + ta[0] + "</b> " + ta[1] : "";
    charge(); pourquoi();
  }
  /* Une ligne toujours visible : l'échauffement ; ou, au poids du corps, comment rendre la force possible. */
  function avant(){
    if (simple) return null;
    if (corps(e)) return but === "force" && g === "poly" ? ["Plus de 5 faciles", ": ajouter du poids, ou une version plus dure."] : ["Avant", {tractions: "8 répétitions légères au tirage poitrine.", dips: "8 pompes faciles, mains sur un banc."}[e.id] || "5 répétitions faciles, sans forcer."];
    if (aide) return but === "force" ? ["Plus de 5 faciles", ": enlever un cran d'aide."] : ["Avant", "8 répétitions avec beaucoup d'aide."];
    return ["Avant", but === "force" && g === "poly" ? "8 répétitions à la moitié, 3 aux trois quarts, 1 presque à la charge." : g === "poly" ? "8 répétitions à la moitié de la charge, puis 3 aux trois quarts." : "8 répétitions légères."];
  }
  /* La charge : une règle d'abord, une estimation ensuite, dite telle. */
  var sortie = null, sansKg = simple || corps(e);
  if (sansKg) U.$(".cb-kg > summary", z).textContent = "Trop facile, trop dur ?";
  if (sansKg) K.innerHTML = '<ul class="cb-l"><li><b>Trop facile</b><span>' + (e && e.id === "equilibre_cheville" ? "fermer les yeux, un mur à portée" : g === "tenue" ? "tenir plus longtemps, puis lever un appui" : g === "doux" ? "ralentir le geste, puis un élastique ou un cran de plus" : "ralentir la descente, puis ajouter du poids") + "</span></li><li><b>Trop dur</b><span>" + (e && e.id === "equilibre_cheville" ? "garder un doigt sur le mur" : e && e.id === "isometrie_rotule" ? "descendre moins bas" : g === "tenue" ? "poser les genoux, ou tenir moins longtemps" : "faire un geste plus court, ou se faire aider par un élastique ou une machine") + "</span></li></ul>";
  else if (aide){
    U.$(".cb-kg > summary", z).textContent = "Combien d'aide ?";
    K.innerHTML = '<ul class="cb-l"><li><b>Le chiffre</b><span>c\'est l\'aide : plus il est haut, plus c\'est facile</span></li><li><b>Essayer</b><span data-es></span></li><li><b>Monter</b><span>2 répétitions de plus que prévu, deux séances de suite : enlever un cran d\'aide</span></li><li><b>Baisser</b><span>le geste se déforme : ajouter un cran d\'aide</span></li></ul>';
    sortie = function(){ U.$("[data-es]", K).textContent = "l'aide qui laisse " + pl(C.reserve, "répétition") + " possible" + (C.reserve > 1 ? "s" : "") + " à la fin"; };
  }
  else {
    K.innerHTML = '<ul class="cb-l"><li><b>Essayer</b><span data-es></span></li><li><b>Monter</b><span>2 répétitions de plus que prévu, deux séances de suite : ajouter 2 à 10 %</span></li><li><b>Baisser</b><span>le geste se déforme ou la réserve est vide : enlever un cran</span></li></ul>' +
      '<p class="cb-es">Estimer. Dernière série faite sans pouvoir en ajouter une :</p><div class="cb-der"></div><p class="cb-out" aria-live="polite"></p>';
    var d = U.$(".cb-der", K), p1 = A.Curseur.poignee(d, {c: "petit", nom: "Charge", px: 9, prec: "Moins lourd", suiv: "Plus lourd", lire: function(){ return Math.round(der.kg / 2.5); }, ecrire: function(n){ der.kg = Math.max(1, Math.min(140, n)) * 2.5; charge(); }});
    var p2 = A.Curseur.poignee(d, {c: "petit", nom: "Répétitions faites", px: 16, prec: "Moins", suiv: "Plus", lire: function(){ return der.n; }, ecrire: function(n){ der.n = Math.max(1, Math.min(15, n)); charge(); }});
    sortie = function(){
      p1.dire(kg(der.kg)); p2.dire(pl(der.n, "répétition")); var max = der.n === 1 ? der.kg : der.kg * (1 + der.n / 30), c = max * C.charge / 100, a = c < 20 ? 1 : 2.5; c = Math.max(a, Math.floor(c / a) * a);
      U.$("[data-es]", K).textContent = "une charge qui laisse " + pl(C.reserve, "répétition") + " possible" + (C.reserve > 1 ? "s" : "") + " à la fin";
      U.$(".cb-out", K).innerHTML = "Pour " + C.reps + " : environ <b>" + kg(c) + "</b><small>Estimation, à vérifier dès la première série.</small>";
    };
  }
  function charge(){ if (sortie) sortie(); }
  var PQ = {
    force: ["Le lourd fait mieux progresser la force. 3 à 5 minutes de repos gardent la charge à chaque série.", ["schoenfeld2017load", "grgic2018rest"]],
    volume: ["De 6 à 30 répétitions, le muscle grossit autant si la série finit près de la limite. Au-delà de 90 secondes de repos, le gain devient incertain ; 2 minutes aident à garder la charge sur les grands mouvements.", ["schoenfeld2017load", "refalo2023", "singer2024"]],
    sante: ["Deux séances par semaine pour tous les grands muscles suffisent à progresser. Aller jusqu'à l'épuisement n'apporte rien de plus.", ["schoenfeld2017load", "refalo2023"]],
    resistance: ["Séries longues et repos courts : on s'habitue à répéter. C'est le but le moins bien étudié ; ces chiffres sont les plus discutables.", ["schoenfeld2017load"]]
  };
  function pourquoi(){
    var t = PQ[but], s = g === "iso" && but === "force" ? "Une seule articulation porte tout : jamais moins de 8 répétitions ici. La force se travaille sur les grands mouvements." : g === "tenue" ? "La durée compte moins que la position : la série finit quand le corps s'affaisse." : g === "doux" ? "Ici, la précision du geste compte plus que l'effort." : t[0];
    Q.innerHTML = "<p>" + esc(s) + "</p><p>" + (simple ? "Plage utile : " : "Plage pour ce but : ") + C.plage[0] + " à " + C.plage[1] + " " + C.unite + ". Un repère, pas une ordonnance.</p>" + liens(t[1]);
  }
  peindre();
  return {el: z, detruire: function(){ z.remove(); }, peindre: peindre};
}
var ACSM = [["ACSM 2026, recommandations de musculation", "https://pmc.ncbi.nlm.nih.gov/articles/PMC12965823"], ["ACSM 2009, progression", "https://pubmed.ncbi.nlm.nih.gov/19204579/"]], FORCE = ["Dose minimale en force, 2021", "https://pmc.ncbi.nlm.nih.gov/articles/PMC8435792"];
function liens(k, plus){
  var L = ACSM.concat(plus || []).map(function(s){ return '<li><a href="' + s[1] + '" target="_blank" rel="noopener">' + esc(s[0]) + "</a></li>"; });
  (k || []).map(U.src).filter(Boolean).forEach(function(s){ L.push("<li>" + (s.url ? '<a href="' + esc(s.url) + '" target="_blank" rel="noopener">' + esc(s.ref) + "</a>" : esc(s.ref)) + "</li>"); });
  return '<ul class="cb-src">' + L.join("") + "</ul>";
}
A.Combien = {calcul: calcul, monter: monter, BUTS: BUTS, glisser: glisser, duree: duree};

/* ---------- La page ---------- */
var SEM = {
  force: ["3 à 6", "séries lourdes par grand mouvement", "Sur 2 séances au moins. C'est la dose minimale ; plus aide encore."],
  volume: ["10 à 20", "séries par muscle", "Sur 2 séances au moins. Au-delà de 20, chaque série rapporte moins."],
  sante: ["2", "séances pour tout le corps", "Jambes, dos, poitrine, épaules, tronc : chacun à chaque fois."],
  resistance: ["2 à 3", "séances", "Une courte en plus vaut mieux qu'une très longue."]
};
var ORDRE = [["Le lourd", "squat, soulevé, développé, rowing"], ["Les machines", "presse, tirage, chest press"], ["Un muscle à la fois", "élévations, curl, triceps, mollets"], ["Le tronc", "planche, pallof, abdos"]];
function pli(t, l){ return '<details class="plis"><summary>' + esc(t) + '</summary><ul class="cb-l">' + l.map(function(x){ return "<li><b>" + esc(x[0]) + "</b><span>" + esc(x[1]) + "</span></li>"; }).join("") + "</ul></details>"; }
A.PageCombien = function(h){
  h.innerHTML = '<div class="p p-combien"><div class="pc-g"><h1>Combien ?</h1><div data-x="combien"></div><p class="cb-iso">Curl, élévations, extensions : jamais moins de 8 répétitions.</p></div><div class="pc-d"><section data-x="semaine"><h2>Chaque semaine</h2><p class="pc-n"><b></b><span></span></p><p class="pc-t"></p></section><section data-x="ordre"><h2>Dans quel ordre</h2><ol class="pc-o">' + ORDRE.map(function(x, i){ return "<li><i>" + (i + 1) + "</i><b>" + esc(x[0]) + "</b><span>" + esc(x[1]) + "</span></li>"; }).join("") + '</ol><p class="pc-t">Le mouvement à faire progresser passe toujours en premier.</p></section><section data-x="methode"><h2>Aller plus loin</h2>' +
    pli("Moins de temps", [["Alterner", "deux muscles opposés à la suite, par exemple biceps puis triceps, repos après les deux"], ["Enchaîner", "à la dernière série, enlever un quart de la charge et repartir sans repos ; sur machine ou poulie seulement"], ["Couper", "garder les deux premiers exercices, enlever les derniers"]]) +
    pli("Entre deux séances", [["48 heures", "avant de recharger lourd le même muscle"], ["Bras et pecs", "le triceps pousse aussi : pas deux jours de suite"], ["Dos et bras", "le biceps tire aussi : pas deux jours de suite"], ["Jambes et course", "24 à 48 heures avant une sortie rapide ou en côte"]]) +
    pli("Fatigue qui s'installe", [["Semaine légère", "toutes les 4 à 8 semaines, ou quand les charges reculent"], ["Comment", "deux fois moins de séries, même geste, même charge ou un peu moins"], ["Pourquoi", "durer sans douleur ; ça ne fait pas grossir plus vite"]]) +
    pli("Un côté plus faible", [["Ordre", "commencer par le côté faible"], ["Compte", "faire autant de l'autre côté, pas plus"]]) +
    '<details class="plis"><summary>D\'où viennent ces chiffres</summary><p>Des moyennes d\'études, à ajuster à la personne. Un repère, pas une ordonnance.</p>' + liens(["pelland2026", "schoenfeld2017vol", "refalo2023", "singer2024", "nunes2021", "zhang2025", "coleman2022", "rogerson2024"], [FORCE]) + "</details></section></div></div>";
  var S = U.$('[data-x="semaine"]', h), vu = "", c;
  function semaine(){ var b = net(U.P.profil); if (b === vu) return; vu = b; var s = SEM[b]; U.$(".pc-n b", S).textContent = s[0]; U.$(".pc-n span", S).textContent = s[1]; U.$(".pc-t", S).textContent = s[2]; }
  c = monter(U.$('[data-x="combien"]', h), {}); semaine();
  var mo = new MutationObserver(semaine); mo.observe(c.el, {attributes: true, attributeFilter: ["data-but"]});
  return {detruire: function(){ mo.disconnect(); c.detruire(); }};
};
})();
