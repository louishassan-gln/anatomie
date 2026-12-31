/* GUIDE, présent partout. Une seule liste de fonctions (F) sert à tout : les repères posés sur la page, le pas à pas, « Expliquer » et la page Guide.
   Ajouter une fonction : poser data-x="cle" sur l'élément, puis ajouter une ligne ici (ou dans A.GUIDE_PLUS avant le chargement).
   Rien n'est assombri : un trait rouge souligne l'endroit et va, tout droit, jusqu'au volet noir du bord. */
(function(){
"use strict";
var A = window.ATLAS, U = A.U, esc = U.esc, L = U.$("#guide-calque"), bg = U.$("#dk-guide");
/* clé, page où la montrer (null : partout), chapitre, titre, une phrase, repère (sinon data-x) */
var F = [
  ["phrase", "exos", "Exos", "Filtrer et choisir le profil", "Chercher instantanément un exercice, filtrer par matériel ou renforcement, et basculer entre Volume, Force, Résistance et Renforcement.", ".ex-h"],
  ["liste", "exos", "Exos", "Sauter à un muscle", "Toucher le grand nom ou le ruban de groupes pour arriver au bon exercice en deux gestes.", ".gx.ici .gx-t button"],
  ["ligne", "exos", "Exos", "Lire une ligne", "Le muscle au point rouge travaille en premier ; les repères s'adaptent au profil choisi.", ".ag.lu"],
  ["noms-g", "muscles", "Muscles", "Partir d'un muscle", "Toucher un nom : il s'allume sur le corps et ses exos s'affichent.", ".noms-g .on"],
  ["carte", "muscles", "Muscles", "Toucher le corps", "Chaque zone du dessin répond, de face comme de dos."],
  ["geste", "exo-tirage-poitrine", "Fiche", "Le geste", "Rouge vif : le muscle qui travaille en premier. Rouge pâle : ceux qui aident. Glisser le doigt pour tourner librement autour."],
  ["commandes", "exo-tirage-poitrine", "Fiche", "Arrêter, ralentir, avancer", "Pause à gauche, vitesse à droite. La règle va de l'étirement à la contraction."],
  ["prise", "exo-tirage-poitrine", "Fiche", "Machine prise", "« Remplacer » propose un autre exo pour le même muscle, en expliquant l'intérêt mécanique de la substitution."],
  ["gene", "exo-tirage-poitrine", "Fiche", "Gêne ?", "Adapte immédiatement le placement ou bascule sur une variante sûre en un toucher en cas de gêne articulaire."],
  ["etoile", "exo-tirage-poitrine", "Fiche", "Favoris", "« Garder » ajoute l'exercice aux favoris pour le retrouver en un toucher."],
  ["series", "exo-tirage-poitrine", "Fiche", "Repères et 4 profils", "Séries, répétitions, repos, tempo et conseil d'exécution s'adaptent en un toucher : Volume, Force, Résistance ou Renforcement."],
  ["rang", "exo-tirage-poitrine", "Fiche", "Ce que compte une série", "1 pour le premier muscle, ½ pour ceux qui aident, 0 pour les stabilisateurs. Toucher un nom l'isole sur le dessin."],
  ["variantes", "exo-tirage-poitrine", "Fiche", "Variantes sur ce poste", "Comment modifier la prise, l'angle ou les pieds sur le même poste pour déplacer l'accent musculaire."],
  ["toucher", "planche", "Planche 2D", "Toucher un muscle", "Le toucher le choisit et s'approche du membre. « Voir la fiche » apparaît alors en bas : c'est par là qu'elle s'ouvre.", ".hote3d .c3-cv"],
  ["region", "planche", "Planche 2D", "Choisir une région", "Toucher le nom ou la barre de régions pour isoler immédiatement une zone du corps."],
  ["retour", "planche", "Planche 2D", "Revenir au corps entier", "Un toucher ici, ou deux dans le vide, et la vue d'ensemble revient."],
  ["vues", "planche", "Planche 2D", "Face, profil, dos", "Changer directement d'orientation ou de côté (G/D)."],
  ["couches", "planche", "Planche 2D", "7 couches jusqu'à l'os", "Glisser le long de la règle pour traverser les 7 couches anatomiques, du relief jusqu'à l'os."],
  ["reste", "planche", "Planche 2D", "Garder le reste", "Remet le reste du corps autour de la région, ou le coupe."],
  ["groupes", "planche", "Planche 2D", "Les couleurs", "Une couleur par groupe de muscles, ou le corps tout blanc."],
  ["dessous", "planche", "Planche 2D", "Le dessous", "Raccourci en un toucher entre surface et couche profonde."],
  ["modes", "planche", "Planche 2D", "Lire, cacher, trouver", "Cacher les noms pour se tester, ou chercher un muscle exact demandé."],
  ["precision", "planche", "Planche 2D", "Précis ou groupes", "Affiche le muscle exact avec son groupe entre parenthèses, ou le groupe seul sur petit écran."],
  ["fiche", "planche", "Planche 2D", "La fiche du muscle", "Toucher un muscle le choisit. Sa fiche ne s'ouvre que par ici ; ouverte, elle suit le muscle touché."],
  ["do-carte", "douleurs", "Douleurs", "Viser et glisser sur le corps", "Maintenir le doigt appuyé et glisser sur le corps pour ajuster la zone précise avant de relâcher."],
  ["tourner", "douleurs", "Douleurs", "Passer de face à dos", "Le corps se retourne ; l'endroit choisi est gardé."],
  ["alerte", "douleurs", "Douleurs", "L'urgence d'abord", "Ces signes n'attendent pas : toucher la ligne appelle le 15."],
  ["do-zone", "douleurs", "Douleurs", "Affiner la zone", "Toucher le nom pour ouvrir la liste, ou utiliser ‹ › pour passer à la zone voisine."],
  ["do-quand", "douleur-tendinopathie-coiffe", "Douleurs", "La temporalité d'abord", "Pendant le geste, à froid, 24–48 h après ou même la nuit : le moment oriente les pistes sans rien bloquer."],
  ["do-type", "douleur-tendinopathie-coiffe", "Douleurs", "La sensation", "Ça pince, ça brûle, ça tire ou ça craque : le type affine l'ordre des pistes."],
  ["do-exo", "douleur-tendinopathie-coiffe", "Douleurs", "Le déclencheur", "Choisir un exo (muscu ou cardio) ou une situation du quotidien (sac à dos, escaliers, assis) fait remonter les déficits stabilisateurs liés."],
  ["do-pistes", "douleur-tendinopathie-coiffe", "Douleurs", "Les pistes et leur preuve", "Ce qui se passe, le rôle des muscles stabilisateurs profonds, quoi changer et la solidité scientifique sur 3 traits."],
  ["m-ordre", "methode", "Méthode", "Ordre & placement", "Polyarticulaires libres d'abord, gainage et lombaires en fin de séance, et les 6 repères corps entier.", "#m-ordre .me-d"],
  ["m-serie", "methode", "Méthode", "Effort & récupération", "Garder 1 à 3 rép. en réserve économise 24 à 48 h de récupération.", "#m-serie .me-d"],
  ["m-plage", "methode", "Méthode", "Charge & décroissance (−10 %)", "Comparer 6–30 rép. et simuler le tonnage en décroissance contrôlée.", "#m-plage .me-d"],
  ["facons", "methode", "Méthode", "Techniques utiles", "Échauffement, série bis, drop set guidé, superset, unilatéral et moitié étirée."],
  ["m-semaine", "methode", "Méthode", "Volume & 3 couches", "10 à 20 séries par muscle, courbe de rendement et repères des 3 couches anatomiques.", "#m-semaine .me-d"],
  ["m-split", "methode", "Méthode", "Règle des 48 h", "Quelles combinaisons musculaires et tendineuses espacer d'au moins 48 h.", "#m-split .me-d"],
  ["m-cycle", "methode", "Méthode", "Cycle & décharge (÷2)", "Planifier 4–6 semaines puis calculer sa semaine de décharge.", "#m-cycle .me-d"],
["lecons-l", "lecons", "Leçons", "Choisir une leçon", "Le nombre est la durée de lecture à voix haute. Chaque leçon se lit ou s'écoute.", ".lcs .ll"],
  ["audio", "lecon-l1-1", "Leçons", "Écouter", "Le triangle lance la lecture. La règle avance ou recule."],
  ["ess", "lecon-l1-1", "Leçons", "L'essentiel d'abord", "Le premier paragraphe suffit ; la suite détaille.", ".lecon > .gros"],
  ["plus", "lecon-l1-1", "Leçons", "Aller plus loin", "Un complément, replié pour ne pas gêner la lecture.", ".lecon > .plis"],
  ["voir", "lecon-l1-1", "Leçons", "Les muscles cités", "Chaque nom ouvre sa fiche, par-dessus la leçon.", ".lecon > .lns"],
  ["suite", "lecon-l1-1", "Leçons", "La leçon suivante", "Elles se suivent, de la plus simple à la plus précise.", ".lecon > .bt"],
  ["film", "accueil", "Accueil", "Faire défiler", "Chaque écran présente une partie de l'app : exercices, corps, douleurs, méthode.", ".g-atlas"],
  ["entrer", "accueil", "Accueil", "Entrer", "Un mot souligné ouvre la partie présentée ; « Entrer » mène droit aux exos.", ".g-sc.la .g-mot, .g-fin"],
  ["preuve", "reperes", "Études", "La solidité", "Trois traits : preuve élevée. Deux : modérée. Un : faible.", ".rep .ev"],
  ["etude", "reperes", "Études", "Lire une réponse", "Le titre pose la question d'entraînement, le texte dit ce que les études en montrent.", ".rep h2"],
  ["source", "reperes", "Études", "Remonter à la source", "« Sources » déplie les références, avec leur lien.", ".rep .sources"],
  ["glo-q", "glossaire", "Glossaire", "Chercher un mot", "La liste se réduit à chaque lettre, sans se soucier des accents.", "#q-glo"],
  ["glo-l", "glossaire", "Glossaire", "Lire une définition", "Une phrase par mot, dans l'ordre alphabétique.", ".glo > div"],
  ["credit", "credits", "Crédits", "L'origine du corps", "Le modèle de départ est libre ; son lien mène à la licence.", ".lecon > p a"],
  ["quiz-o", "quiz", "Quiz", "Répondre", "Toucher une réponse. L'explication vient tout de suite.", ".q-o"],
  ["menu", null, "Partout", "Changer de page", "Les flèches passent à la page voisine. Le nom ouvre le sommaire.", "#dk-page"],
  ["guide", null, "Partout", "Retrouver ce guide", "Il explique toujours la page ouverte.", "#dk-guide"],
  ["loupe", null, "Partout", "Chercher, régler", "Dans le sommaire : la recherche en haut, les réglages (nuit ou jour, homme ou femme, activités) en bas, et fermeture au même endroit.", "#dk-menu"]
].concat(A.GUIDE_PLUS || []);
var ETAPES = [["Trouver vite un exo et choisir son profil", ["phrase", "liste", "ligne"]], ["Lire une fiche entre deux séries", ["geste", "commandes", "gene", "prise", "series", "rang"]], ["Trouver les exos d'un muscle", ["noms-g", "carte"]], ["Explorer la Planche 2D (7 couches)", ["toucher@planche", "region@planche", "vues@planche", "couches@planche", "modes@planche", "precision@planche", "fiche@planche"]], ["Trier une douleur", ["do-carte", "do-quand", "do-type", "do-exo", "do-pistes"]], ["Repères de méthode et récupération", ["m-ordre", "m-serie", "m-plage", "m-semaine", "m-split", "m-cycle"]]];
var REPERES = [["Le rouge", "Le muscle qui travaille le plus. Rouge pâle : il aide. Blanc : il ne compte pas dans cet exo."], ["1, ½, 0", "Ce qu'une série compte pour chaque muscle : une entière, une demie, rien."], ["Étiré, contracté", "Les deux bouts du geste. Un muscle chargé en position étirée est un bon signal pour grossir."], ["En réserve", "Le nombre de répétitions encore possibles à la fin de la série."], ["Preuve élevée, modérée, faible", "La solidité des études derrière une phrase : trois traits, deux, un."], ["Très courant, courant, plus rare", "La fréquence d'une piste de douleur. Ce n'est pas un diagnostic."]];
var MOTS = {"nom-exo": ["L'exo, puis son muscle", "En gris, l'exo. En rouge, le muscle qui travaille en premier."], science: ["Ce que dit la science", "Les études sur ce point précis, avec leur solidité."], phase: ["Le moment du geste", "Effort, tenir, freiner, étirer."], origine: ["Origine", "L'attache qui bouge le moins."], insertion: ["Insertion", "L'attache qui se rapproche quand le muscle se contracte."], etirement: ["Étiré quand", "La position qui allonge le muscle."], nerf: ["Nerf", "Le câble qui commande le muscle."], sources: ["Sources", "Les études ou les guides derrière le texte."], consigne: ["La consigne", "La seule phrase à garder en tête pendant la série."], reglage: ["Se placer", "Les réglages de la machine avant de commencer."], preuve: ["Solidité", "Le niveau de preuve des études."], "groupes-ex": ["Les muscles", "Toucher un nom y descend directement."], reglages: ["Les réglages", "Chaque dessin change d'état au toucher."], audio: ["Écouter", "La leçon lue à voix haute. La règle avance ou recule."]};

var vu = (function(){ try { return JSON.parse(localStorage.getItem("atlas.guide") || "{}"); } catch (e){ return {}; } })(), avant = null, mode = "", suite = null, LI = [], raf = 0, tm = 0, foc = null;
function note(k){ if (vu[k]) return; vu[k] = 1; try { localStorage.setItem("atlas.guide", JSON.stringify(vu)); } catch (e){} }
function f(k){ var p = k.split("@"), L = F.filter(function(x){ return x[0] === p[0] && (!p[1] || x[1] === p[1]); }), ici = page(); return L.filter(function(x){ return dela(x, ici); })[0] || L[0]; }
function visible(e){ if (!e || !e.getClientRects().length) return false; var s = getComputedStyle(e); return s.visibility !== "hidden" && e.offsetWidth !== 0 && e.getBoundingClientRect().width > 4; }
function cible(x){ return U.$$(x[5] || '[data-x="' + x[0] + '"]').filter(visible)[0]; }
function page(){ var h = A.ici ? A.ici() : ""; return /^exo-/.test(h) ? "exo" : /^planche/.test(h) ? "planche" : /^muscle/.test(h) ? "muscles" : /^douleur/.test(h) ? "douleurs" : h.split("-")[0]; }
function dela(x, p){ var q = (x[1] || "").split("-")[0]; return q === p || q === "douleur" && p === "douleurs"; }

/* ---------- Le calque : un svg pour les traits, les pastilles, le volet ---------- */
function volet(html, c){
  L.hidden = false; L.innerHTML = '<svg class="gd-t" aria-hidden="true"></svg><div class="gd-v ' + (c || "") + '" role="dialog" aria-label="Guide">' + html + "</div>"; bg.setAttribute("aria-expanded", "true"); void L.offsetWidth; L.classList.add("la"); large(true); U.ouvreCouche("guide", function(){ fermer(); }); lancer();
}
/* Sur grand écran, la page se serre de la largeur du volet : rien de ce qu'il explique n'est couvert. */
function large(v){ var b = document.body; if (b.classList.contains("guide-ouvert") === v) return; b.classList.toggle("guide-ouvert", v); if (!U.tel()) setTimeout(function(){ dispatchEvent(new Event("resize")); }, 30); }
function lancer(){ if (!raf && !L.hidden) raf = requestAnimationFrame(suivre); }
addEventListener("scroll", lancer, {passive: true}); addEventListener("resize", lancer);
/* À chaque défilement ou changement de repère, les pastilles suivent la page sans boucle inutile à 60 images/s. */
function suivre(){
  raf = 0; if (L.hidden) return; var v = U.$(".gd-v", L), s = U.$(".gd-t", L), W = innerWidth, H = innerHeight, b = v && v.getBoundingClientRect(), d = "", tel = U.tel();
  var place = tel ? 0 : W - 430, prises = [];
  LI.forEach(function(q){
    if (!q.e || !q.e.isConnected || !visible(q.e)) q.e = cible(q.x); var r = q.e && q.e.getBoundingClientRect(), lim = tel ? (v.classList.contains("haut") ? H : b.top) : H, ok = r && r.bottom > 6 && r.top < lim - 6 && r.left < W; if (q.m) q.m.style.display = ok ? "" : "none"; if (!ok) return;
    var x1 = Math.max(14, r.left), x2 = Math.min(tel ? W - 14 : Math.max(place - 16, 60), r.right), y = Math.min(r.bottom + 5, lim - 8), grand = r.height > H * .42; if (grand) y = Math.min(r.top + r.height * .82, lim - 14); if (q.m){ var geant = r.height > H * .6 && r.width > W * .5, coin = !geant && r.height < 60 && r.left > (tel ? 38 : 90), px = geant ? r.left + r.width / 2 : coin ? r.left + 6 : tel ? 18 : Math.max(18, r.left - 26), py = Math.max(18, geant ? r.top + r.height * .43 : coin ? r.top + (r.height > 40 ? 0 : -10) : r.height < 90 ? r.top + r.height / 2 : r.top + 28); prises.forEach(function(z){ if (Math.abs(z[0] - px) < 42 && Math.abs(z[1] - py) < 42) py = Math.min(lim - 22, z[1] + 42); }); prises.push([px, py]); q.m.style.transform = "translate(" + px.toFixed(1) + "px," + py.toFixed(1) + "px)"; }
    if (q === foc || mode === "pas" || mode === "dit"){ d += "<path" + (q.neuf ? ' class="va" pathLength="1"' : "") + ' d="M' + x1.toFixed(1) + " " + y.toFixed(1) + "H" + x2.toFixed(1) + '"/>'; if (tel) d += '<path class="fin' + (q.neuf ? " va" : "") + '" pathLength="1" d="M' + x2.toFixed(1) + " " + y.toFixed(1) + "V" + (v.classList.contains("haut") ? b.bottom : b.top).toFixed(1) + '"/>'; else if (x2 < b.left) d += '<path class="fin' + (q.neuf ? " va" : "") + '" pathLength="1" d="M' + x2.toFixed(1) + " " + y.toFixed(1) + "H" + b.left.toFixed(1) + '"/>'; }
  });
  if (s.dataset.d !== d){ s.dataset.d = d; s.innerHTML = d; }
}
function amener(e){ if (!e || e.closest("#dock,.ex-h,.ex-pl,.p-corps") || document.body.classList.contains("plein-ecran")) return; var r = e.getBoundingClientRect(), H = innerHeight, tel = U.tel(), zone = tel ? H * .5 : H; if (r.top > 40 && r.bottom < zone - 20) return; scrollTo({top: Math.max(0, scrollY + r.top - (r.height > zone * .7 ? 30 : (zone - r.height) / 2)), behavior: U.calme() ? "auto" : "smooth"}); }

/* 1. Sur cette page : tous les repères à la fois, numérotés, et leur explication dans le volet. */
function ouvrir(){
  fermer(true); avant = document.activeElement; if (A.Menu) A.Menu.fermer(); U.fermerListe(); mode = "liste"; var p = page(), X = F.filter(function(x){ return dela(x, p) && cible(x); }); X = X.concat(F.filter(function(x){ return !x[1]; })); note("p-" + p); bg.classList.remove("neuf");
  var E = ETAPES.map(function(e, i){ return i; }).filter(function(i){ return ETAPES[i][1].some(function(k){ var x = f(k); return x && dela(x, p); }); }), nom = p === "exo" ? "Fiche" : (A.PAGES.filter(function(q){ return q[0] === p; })[0] || ["", U.$("#dk-nom").dataset.t || "Accueil"])[1];
  volet('<div class="gd-h"><b>' + esc(nom) + '</b><button type="button" data-g="x">Fermer</button></div><ol class="gd-l">' + X.map(function(x, i){ return '<li style="--i:' + i + '"><button type="button" data-i="' + i + '"><em>' + (i + 1) + "</em><b>" + esc(x[3]) + "</b><small>" + esc(x[4]) + "</small></button></li>"; }).join("") + '</ol><div class="gd-b"><button type="button" data-g="' + (E.length ? "pas" : "tout") + '" data-p="' + (E[0] || 0) + '">' + (E.length ? "Pas à pas" : "Tous les pas à pas") + '</button><button type="button" data-g="doigt">Expliquer</button><button type="button" class="pal" data-g="tout">Tout</button></div>', "liste");
  LI = X.filter(function(x){ return x[1]; }).map(function(x, i){ var m = U.el('<button type="button" class="gd-m" data-i="' + i + '" aria-label="Repère ' + (i + 1) + " : " + esc(x[3]) + '">' + (i + 1) + "</button>"); L.insertBefore(m, U.$(".gd-v", L)); return {x: x, e: null, m: m}; }); U.$('[data-g="x"]', L).focus({preventScroll: true});
}
function viser(i){ var q = LI[i]; U.$$(".gd-m", L).forEach(function(m, k){ m.classList.toggle("on", k === i); }); foc = q || null; if (q){ q.neuf = 1; q.e = cible(q.x); amener(q.e); if (q.e && U.tel()) U.$(".gd-v", L).classList.toggle("haut", q.e.getBoundingClientRect().top > innerHeight * .48); } var b = U.$('.gd-l [data-i="' + i + '"]', L); if (b){ var l = U.$(".gd-l", L); l.scrollTo({top: b.offsetTop - l.offsetTop - 6, behavior: U.calme() ? "auto" : "smooth"}); } lancer(); setTimeout(lancer, 340); }

/* 2. Pas à pas : une consigne à la fois, sur la vraie page, qui reste utilisable. */
function mener(cles){ fermer(true); suite = {l: cles.filter(f), i: 0}; if (suite.l.length) etape(); }
function etape(){
  clearInterval(tm); var x = f(suite.l[suite.i]), n = suite.l.length; mode = "pas"; note(x[0]); if (x[1] && !dela(x, page()) || x[1] && /-/.test(x[1]) && !cible(x)) A.vers(x[1]); LI = []; foc = null;
  volet('<div class="gd-n" role="img" aria-label="Étape ' + (suite.i + 1) + " sur " + n + '">' + suite.l.map(function(k, i){ return '<i class="' + (i < suite.i ? "vu" : i === suite.i ? "ici" : "") + '"></i>'; }).join("") + '</div><div class="gd-h"><b>' + esc(x[3]) + '</b></div><p class="gd-p">' + esc(x[4]) + '</p><div class="gd-b"><button type="button" class="pal" data-g="x">Arrêter</button>' + (suite.i ? '<button type="button" class="pal" data-g="prec">Avant</button>' : "") + '<button type="button" class="ok" data-g="suiv">' + (suite.i < n - 1 ? "Suivant" : "Terminer") + "</button></div>", "court");
  var k = 0; tm = setInterval(function(){ var e = cible(x); if (!e){ if (++k > 40) clearInterval(tm); return; } clearInterval(tm); LI = [{x: x, e: e, neuf: 1}]; if (U.tel() && (e.closest("#dock,.fx-c") || e.getBoundingClientRect().top > innerHeight * .52)) U.$(".gd-v", L).classList.add("haut"); amener(e); U.$(".ok", L).focus({preventScroll: true}); lancer(); setTimeout(lancer, 360); }, 90);
}

/* 3. Expliquer : on touche un endroit, la page répond sans rien déclencher. */
function doigt(){ fermer(true); mode = "doigt"; LI = []; document.body.classList.add("expl"); volet('<div class="gd-h"><b>Toucher ce qui n\'est pas clair</b><button type="button" data-g="x">Fermer</button></div>', "court"); }
document.addEventListener("click", function(ev){
  if (mode !== "doigt" && mode !== "dit" || ev.target.closest(".gd-v")) return; ev.preventDefault(); ev.stopPropagation(); mode = "dit";
  var e = ev.target, x = null, t = null; for (; e && e !== document.body && !t; e = e.parentElement){ var o = e; x = F.filter(function(q){ return q[5] ? o.matches(q[5]) : o.dataset.x === q[0]; })[0]; t = x ? [x[3], x[4]] : o.dataset && MOTS[o.dataset.x]; if (t) break; }
  var v = U.$(".gd-v", L), y = ev.clientY; LI = t ? [{x: x || ["", "", "", "", "", '[data-x="' + e.dataset.x + '"]'], e: e, neuf: 1}] : [];
  v.innerHTML = '<div class="gd-h"><b>' + esc(t ? t[0] : "Rien à expliquer ici") + '</b><button type="button" data-g="x">Fermer</button></div><p class="gd-p">' + esc(t ? t[1] : "Essayer un titre, un nombre ou un dessin.") + "</p>"; v.classList.toggle("haut", U.tel() && y > innerHeight * .52); lancer();
}, true);
["pointerdown", "touchstart"].forEach(function(n){ document.addEventListener(n, function(ev){ if ((mode === "doigt" || mode === "dit") && !ev.target.closest(".gd-v")) ev.stopPropagation(); }, true); });

function fermer(net){
  clearInterval(tm); document.body.classList.remove("expl"); if (L.hidden) return; U.fermeCouche("guide"); if (!net) large(false); mode = ""; foc = null; LI = []; if (!net) suite = null; bg.setAttribute("aria-expanded", "false"); L.classList.remove("la"); if (raf) cancelAnimationFrame(raf); raf = 0;
  U.$$(".gd-m,.gd-t", L).forEach(function(m){ m.remove(); }); if (net || U.calme()){ L.hidden = true; L.innerHTML = ""; } else setTimeout(function(){ if (!L.classList.contains("la")){ L.hidden = true; L.innerHTML = ""; } }, 480);
  if (!net && avant && document.contains(avant)) avant.focus({preventScroll: true}); if (!net) avant = null;
}
L.addEventListener("click", function(ev){
  var b = ev.target.closest("button"); if (!b) return; var d = b.dataset;
  if (d.i != null) viser(+d.i); else if (d.g === "x") fermer(); else if (d.g === "suiv"){ if (++suite.i >= suite.l.length){ fermer(); U.toast("Terminé"); } else etape(); } else if (d.g === "prec"){ suite.i--; etape(); }
  else if (d.g === "doigt") doigt(); else if (d.g === "pas") mener(ETAPES[+d.p][1]); else if (d.g === "tout"){ fermer(); A.vers(page() === "guide" ? "guide-fonctions" : "guide-pas"); }
});
bg.addEventListener("click", function(){ if (mode) fermer(); else ouvrir(); });

/* ---------- Les schémas animés : quatre histoires, un doigt ---------- */
var DEMOS = [["exos", "Une ligne, un geste, un muscle en rouge."], ["fiche", "Machine prise : un autre exo, le même muscle."], ["muscles", "Toucher un muscle l'allume."], ["douleurs", "Dire où, puis comment."]];
function Demo(cv, dit){
  var x = cv.getContext("2d"), t0 = performance.now(), raf = 0, mort = false, im = {}, d = -1, T = 5.6; function img(k, u){ if (!im[k]){ im[k] = new Image(); im[k].src = u; } return im[k]; }
  function geste(id, r, X, Y, S){ var i = img(id, "img/gestes/" + id + U.suf() + ".webp"); if (!i.complete || !i.naturalWidth) return; var n = Math.max(0, Math.min(7, Math.round(r * 7))), w = i.naturalWidth / 8; x.drawImage(i, n * w, 0, w, i.naturalHeight, X, Y, S, S); }
  function va(a, b, u){ u = Math.max(0, Math.min(1, u)); u = u * u * (3 - 2 * u); return a + (b - a) * u; }
  function image(n){
    raf = 0; if (mort) return; if (!cv.isConnected){ mort = true; return; } var dpr = Math.min(3, devicePixelRatio || 1), W = cv.clientWidth, H = cv.clientHeight; if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)){ cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
    var s = Math.max(0, n - t0) / 1000, k = Math.floor(s / T) % 4, u = s % T, J = U.jour(), E = J ? "#0d0c0c" : "#fff", G = J ? "#67615e" : "#a39d9a", C = J ? "#cbc5c1" : "#393533", R = J ? "#cf1f0e" : "#ff3b2e"; if (U.calme()){ k = 0; u = 3; }
    if (k !== d){ d = k; dit.innerHTML = "<span>" + esc(DEMOS[k][1]) + "</span>"; } x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, W, H);
    var w = Math.min(W - 48, H * 1.25), X = (W - w) / 2, h = H - 20, Y = 10, P = [0, 0], ap = 0, fin = u > T - .35 ? va(1, 0, (u - T + .35) / .35) : va(0, 1, u / .35); x.globalAlpha = fin;
    function mot(t, a, b, f, c, g){ x.font = (g || 850) + " " + f + "px Montserrat"; x.fillStyle = c; x.letterSpacing = (-f * .055).toFixed(2) + "px"; x.fillText(t, a, b); } function fil(a, b, l){ x.fillStyle = C; x.fillRect(a, b, 1, l); } function point(a, b){ x.fillStyle = R; x.beginPath(); x.arc(a, b, 2.5, 0, 7); x.fill(); }
    
    if (k === 0){ var o = va(0, 1, (u - 1.9) / .8), LG = [["Tirage poitrine", "tirage_poitrine", "Grand dorsal"], ["Rowing assis", "rowing_assis", "Milieu du dos"], ["Tirage serré", "tirage_serre", "Grand dorsal"]], pa = h / 3; LG.forEach(function(l, i){ var y = Y + i * pa, al = i ? 1 - o : 1; x.globalAlpha = fin * al; if (!i && o > 0){ y = Y; } var dx = i ? -o * 40 : 0; mot("0" + (i + 1), X + 2 + dx, y + pa * .5 + 12, 34, i || o < .1 ? (i ? C : E) : E); fil(X + 56 + dx, y + pa * .18, pa * .64); point(X + 70 + dx, y + pa * .36 - 4); mot(l[2], X + 78 + dx, y + pa * .36, 12.5, G, 600); mot(l[0], X + 68 + dx, y + pa * .36 + 22, 18, E, 800); if (i || o < .02) geste(l[1], .5, X + w - pa * .86, y + pa * .04, pa * .92); });
      x.globalAlpha = fin; if (o > 0){ var S = va(pa * .92, Math.min(h, w * .74), o); geste("tirage_poitrine", .5 - .5 * Math.cos(Math.max(0, u - 2) * 2), va(X + w - pa * .86, X + w - S * .92, o), va(Y + pa * .04, Y + h - S, o), S); }
      P = [va(X + w * .9, X + 120, u / 1.2), va(Y + h, Y + pa * .52, u / 1.2)]; ap = u > 1.4 && u < 1.8; if (u > 2.4) P[1] = va(Y + pa * .52, H + 40, (u - 2.4) / .7); }
    else if (k === 1){ var c = va(0, 1, (u - 1.9) / .6), S1 = Math.min(h - 46, w * .86), r = .5 - .5 * Math.cos(u * 2), aa = A.EXOS.ecarte_machine, bb = A.EXOS[(aa.alt || [])[0]] || aa; x.globalAlpha = fin * (1 - c); geste(aa.id, r, X + (w - S1) / 2 - c * 70, Y, S1); x.globalAlpha = fin * c; geste(bb.id, r, X + (w - S1) / 2 + (1 - c) * 70, Y, S1); x.globalAlpha = fin; mot("Remplacer", X, Y + h - 6, 27, ap ? R : E); x.fillStyle = R; x.fillRect(X, Y + h + 3, va(0, 142, (u - 1.4) / .4), 2); P = [va(X + w, X + 84, u / 1.2), va(Y + 20, Y + h - 14, u / 1.2)]; ap = u > 1.4 && u < 1.8; if (u > 3) P[1] = va(Y + h - 14, H + 50, (u - 3) / .7); }
    else { var a1 = img("cf", "img/carte/face" + U.suf() + "-1.webp"), hh = h * (k === 2 ? 1.5 : 1.7), ww = hh * 640 / 1252, cx = X + w * .26, tx = X + w * .52; if (a1.complete && a1.naturalWidth){ x.save(); x.beginPath(); x.rect(0, 0, W, Y + h); x.clip(); x.drawImage(a1, cx - ww / 2, Y - 6, ww, hh); x.restore(); }
      if (k === 2){ var on = u > 1.6, q = Math.min(1, (u - 1.6) * 2.4); ["Pectoraux", "Dos", "Épaules"].forEach(function(t, i){ mot(t, tx, Y + 40 + i * 40, Math.min(33, w * .094), on ? (i ? C : E) : G); }); if (on){ geste("dc_halteres", .5 - .5 * Math.cos((u - 1.6) * 2), tx - 14, Y + 118, Math.min(h - 118, w * .52)); x.strokeStyle = R; x.lineWidth = 2; x.globalAlpha = fin * (1 - q); x.beginPath(); x.arc(cx - ww * .09, Y - 6 + hh * .25, 6 + 26 * q, 0, 7); x.stroke(); x.globalAlpha = fin; point(cx - ww * .09, Y - 6 + hh * .25); } P = [va(X + w, cx - ww * .09, u / 1.2), va(Y + h, Y - 6 + hh * .25, u / 1.2)]; ap = u > 1.4 && u < 1.75; if (u > 2.8) P[1] += (u - 2.8) * 200; }
      else { var ex = cx - ww * .245, ey = Y - 6 + hh * .222; if (u > 1.2) for (var z0 = 0; z0 < 2; z0++){ var z = (u + z0 * .5) % 1; x.globalAlpha = fin * (1 - z); x.strokeStyle = R; x.lineWidth = 2; x.beginPath(); x.arc(ex, ey, 4 + z * 28, 0, 7); x.stroke(); } x.globalAlpha = fin; if (u > 1.2) point(ex, ey); [["Ça pince", function(t){ return Math.exp(-Math.pow((t - .6) / .08, 2)); }], ["C'est raide", function(t){ return Math.pow(1 - t, 1.5); }], ["Ça brûle", function(t){ return Math.pow(Math.sin(t * Math.PI), 2); }]].forEach(function(m, i){ if (u < 1.4 + i * .14) return; var on2 = u > 3, ch = on2 && !i, y = Y + 34 + i * Math.min(78, h * .3); mot(m[0], tx, y, Math.min(30, w * .086), on2 ? (ch ? R : C) : E); for (var j = 0; j < 30; j++){ var hb = 2 + 22 * m[1](j / 29); x.fillStyle = on2 ? (ch ? R : C) : G; x.fillRect(tx + j * 4, y + 34 - hb, 2, hb); } }); P = u < 1.8 ? [va(X + w, ex, u), va(Y + h, ey, u)] : [va(ex, tx + 60, (u - 1.8) / .8), va(ey, Y + 28, (u - 1.8) / .8)]; ap = u > 1.05 && u < 1.35 || u > 2.75 && u < 3.1; if (u > 3.6) P[1] += (u - 3.6) * 240; } }
    x.globalAlpha = fin; x.beginPath(); x.arc(P[0], P[1], ap ? 11 : 15, 0, 7); x.fillStyle = "rgba(255,255,255,.94)"; x.fill(); x.lineWidth = 2; x.strokeStyle = "#0d0c0c"; x.stroke(); x.globalAlpha = 1; raf = requestAnimationFrame(image);
  }
  image(t0); return {fin: function(){ mort = true; if (raf) cancelAnimationFrame(raf); }};
}

/* ---------- La page Guide ---------- */
A.PageGuide = function(h, arg){
  var T = [["", "Se repérer"], ["pas", "Pas à pas"], ["fonctions", "Fonctions"]], ici = arg || "", demo = null;
  h.innerHTML = '<div class="p p-guide">' + U.affiche("Guide", {b: "h1", n: 1, max: 84}) + '<div class="mots" role="tablist">' + T.map(function(t){ return '<button type="button" role="tab" data-t="' + t[0] + '">' + t[1] + "</button>"; }).join("") + '</div><div class="gu-z"></div></div>'; var z = U.$(".gu-z", h);
  function plis(x){ return '<details class="plis"><summary>' + esc(x[3]) + "</summary><p>" + esc(x[4]) + '</p><button type="button" data-f="' + x[0] + (x[1] ? "@" + x[1] : "") + '">Montrer sur la page</button></details>'; }
  function peindre(){
    if (demo){ demo.fin(); demo = null; } U.$$("[data-t]", h).forEach(function(b){ b.setAttribute("aria-selected", b.dataset.t === ici ? "true" : "false"); });
    if (ici === "pas"){ z.innerHTML = '<div class="gu-l libre">' + ETAPES.map(function(e, i){ return '<button type="button" class="ag gu-e" data-p="' + i + '"><span class="vn"><b>' + e[1].length + '</b></span><i class="fil"></i><span class="ag-t"><small class="pt">' + (e[1].length > 1 ? "étapes" : "étape") + "</small><b>" + esc(e[0]) + "</b><small>" + e[1].map(function(k){ return f(k) ? f(k)[3] : ""; }).filter(Boolean).slice(0, 3).join(", ") + '</small></span><i class="ch"></i></button>'; }).join("") + "</div>"; }
    else if (ici === "fonctions"){
      z.innerHTML = '<input class="ch-g" type="search" placeholder="Chercher une fonction" aria-label="Chercher une fonction" autocomplete="off"><div class="gu-f"></div>'; var q = U.$("input", z), l = U.$(".gu-f", z);
      var r = function(){ var m = U.plat(q.value.trim()).split(/\s+/).filter(Boolean), g = {}, O = []; F.forEach(function(x){ var s = U.plat(x[2] + " " + x[3] + " " + x[4]); if (!m.every(function(w){ return s.indexOf(w) >= 0; })) return; if (!g[x[2]]){ g[x[2]] = []; O.push(x[2]); } g[x[2]].push(x); }); l.innerHTML = O.length ? O.map(function(k){ return '<section class="gu-g"><h2>' + esc(k) + "</h2><div>" + g[k].map(plis).join("") + "</div></section>"; }).join("") : '<p class="vide">Rien pour ces mots.</p>'; }; q.addEventListener("input", r); r();
    }
    else { z.innerHTML = '<div class="gu-a"><div class="gu-s"><canvas aria-hidden="true"></canvas></div><p class="gu-d"></p><dl class="gu-r">' + REPERES.map(function(r){ return "<div><dt>" + esc(r[0]) + "</dt><dd>" + esc(r[1]) + "</dd></div>"; }).join("") + "</dl></div>"; demo = Demo(U.$("canvas", z), U.$(".gu-d", z)); }
  }
  h.addEventListener("click", function(ev){ var b = ev.target.closest("button"); if (!b) return; var d = b.dataset; if (d.t != null){ ici = d.t; try { history.replaceState(null, "", "#guide" + (ici ? "-" + ici : "")); A.icih("guide" + (ici ? "-" + ici : "")); } catch (e){} peindre(); } else if (d.p != null) mener(ETAPES[+d.p][1]); else if (d.f) mener([d.f]); });
  peindre(); U.ajuster(h); return {detruire: function(){ if (demo) demo.fin(); }};
};
/* À chaque changement de page, les repères se referment, sauf pendant un pas à pas (plus de point rouge désaligné sur le bouton). */
A.Guide = {ouvrir: ouvrir, fermer: function(){ fermer(); }, actif: function(){ return !!mode; }, mener: mener, F: F, page: function(p){ var x = mode === "pas" && f(suite.l[suite.i]); if (mode && !(x && (!x[1] || dela(x, page())))) fermer(); bg.classList.remove("neuf"); }};
})();
