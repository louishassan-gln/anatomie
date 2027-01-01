/* La barre du bas (navigation), le sommaire et la recherche.
   Hors fiche :  ≡   Exos    Combien  Mal   ⌕
   En fiche   :  ‹   Placer  Combien  Mal   Autre      Combien et Mal ne changent jamais de place.
   A.dock(cle)          page ouverte : allume Exos, Combien ou Mal
   A.dock("exo", {id, v}) fiche ouverte : v = placer, combien, mal ou autre */
(function(){
"use strict";
var A = window.ATLAS, U = A.U, esc = U.esc, B = document.body, RD = document.documentElement;
/* Les pages du sommaire : [adresse, nom, ce qu'on y trouve]. A.NOMS : les autres pages. */
A.PAGES = [["exos", "Exos", "se placer, remplacer"], ["combien", "Combien", "séries, repos, charge"], ["douleurs", "Mal", "quoi faire, qui voir"], ["renfo", "Prévenir", "dos, genoux, sport"], ["planche", "Corps", "muscles et os"], ["lecons", "Leçons", "cours et quiz"], ["guide", "Guide", "le site en images"]];
A.NOMS = {accueil: "Accueil", muscles: "Muscles", methode: "Méthode", quiz: "Quiz", reperes: "Études", glossaire: "Glossaire", credits: "Crédits"};
A.PAGES.forEach(function(p){ A.NOMS[p[0]] = p[1]; });
var MERE = {exo: "exos", muscles: "exos", methode: "combien", douleur: "douleurs", lecon: "lecons", quiz: "lecons"}, HORS = [["#exos", "Exos", "exos"], ["#combien", "Combien", "combien"], ["#douleurs", "Mal", "douleurs"]];
var D = U.$(".dk-b"), T = U.$$(".dk-a", D), bm = U.$("#dk-menu"), br = U.$("#dk-retour"), bc = U.$("#dk-chercher"), M = U.$("#menu"), R = U.$("#recherche"), P = U.$("#page"), tm = 0, ici = "", fiche = null;

A.dock = function(cle, f){
  var avant = !!fiche; fiche = f || null; ici = MERE[cle] || cle; D.dataset.mode = fiche ? "fiche" : "page"; bm.hidden = bc.hidden = !!fiche; br.hidden = !fiche;
  var base = fiche && "#exo-" + U.lien(fiche.id), L = fiche ? [[base, "Placer", "placer"], [base + "/combien", "Combien", "combien"], [base + "/mal", "Mal", "mal"], [base + "/autre", "Autre", "autre"]] : HORS;
  T.forEach(function(a, i){
    var x = L[i], b = a.firstChild; a.hidden = !x; if (!x){ a.removeAttribute("aria-current"); return; } a.setAttribute("href", x[0]); a.dataset.v = x[2];
    if (b.textContent !== x[1]){ b.textContent = x[1]; if (avant !== !!fiche && b.animate && !U.calme()) b.animate([{opacity: 0, transform: "translateY(5px)"}, {opacity: 1, transform: "none"}], {duration: 180, easing: "ease-out"}); }
    if (x[2] === (fiche ? fiche.v : ici)) a.setAttribute("aria-current", fiche ? "true" : "page"); else a.removeAttribute("aria-current");
  });
};
/* Dans la fiche, un volet remplace l'autre sans ajouter une étape au bouton retour. */
D.addEventListener("click", function(e){ var a = e.target.closest(".dk-a"); if (!a || !fiche || e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); if (fiche.volet) fiche.volet(a.dataset.v); });
br.addEventListener("click", function(){ A.retour(); });

/* ---------- Réglages : trois pictogrammes pleins, qui se transforment au toucher ---------- */
var MOTS = {mode: ["Affichage", "Nuit", "Jour"], corps: ["Corps", "Homme", "Femme"], sport: ["Cardio dans Exos", "Sans cardio", "Avec cardio"]};
function reg(k){ return A.REGLAGES.filter(function(x){ return x[0] === k; })[0]; }
function picto(k){ var n = reg(k)[3][0][0] === A.reglage(k) ? 0 : 1, m = MOTS[k]; return '<button type="button" class="pic" data-r="' + k + '" data-e="' + n + '" aria-label="' + m[0] + " : " + m[1 + n] + ". Passer à : " + m[2 - n] + '"><span class="pj pj-' + k + '" aria-hidden="true"><i></i><i></i><i></i></span><b>' + m[1 + n] + "</b></button>"; }
function maj(k){ var b = U.$('[data-r="' + k + '"]', M), n = U.el(picto(k)); b.dataset.e = n.dataset.e; b.setAttribute("aria-label", n.getAttribute("aria-label")); U.$("b", b).textContent = U.$("b", n).textContent; U.dire(n.getAttribute("aria-label").split(". ")[0]); }

/* ---------- Sommaire ---------- */
function etat(m, r){ B.classList.toggle("menu-ouvert", m || r); B.classList.toggle("recherche-ouverte", r); P.inert = m || r; bm.setAttribute("aria-expanded", m ? "true" : "false"); bm.setAttribute("aria-label", m ? "Fermer le sommaire" : "Ouvrir le sommaire"); }
function apres(f){ clearTimeout(tm); tm = setTimeout(f, U.calme() ? 0 : 220); }
function place(){ clearTimeout(tm); U.fermer(); U.fermerListe(); if (A.Guide) A.Guide.fermer(); }
function ouvrir(){
  place(); if (!R.hidden){ R.hidden = true; R.innerHTML = ""; U.fermeCouche("recherche"); }
  M.innerHTML = '<ol class="mn-l">' + A.PAGES.map(function(p){ return '<li><a href="#' + p[0] + '"' + (p[0] === ici ? ' aria-current="page"' : "") + "><b>" + esc(p[1]) + "</b><span>" + esc(p[2]) + "</span></a></li>"; }).join("") + '</ol><div class="mn-r" data-x="reglages">' + ["mode", "corps", "sport"].map(picto).join("") + '</div><p class="mn-f"><a href="#accueil">Accueil</a><a href="#reperes">Études</a><a href="#glossaire">Glossaire</a><a href="#credits">Crédits</a></p>';
  M.hidden = false; M.className = ""; void M.offsetWidth; M.classList.add("la"); M.scrollTop = 0; etat(true, false); U.ouvreCouche("menu", fermer);
}
function fermer(){ if (!vivant(M)) return; M.className = "sort"; etat(false, false); U.fermeCouche("menu"); apres(function(){ M.hidden = true; M.innerHTML = ""; }); }
bm.addEventListener("click", function(){ if (vivant(M)) fermer(); else ouvrir(); });
M.addEventListener("click", function(e){ var b = e.target.closest(".pic"); if (b){ var k = b.dataset.r; A.regler(k, reg(k)[3][1 - +b.dataset.e][0]); maj(k); } });

/* ---------- Recherche : le champ sur le clavier, le meilleur résultat collé au champ, quatre réponses au plus ---------- */
var VIDES = "a au aux de des du d l le la les un une mon ma mes en et ou quand je j ai que qui sur pour avec dans entre exo exos exercice exercices muscle muscles muscler travailler comment quel quelle quels quelles fait faire prendre mettre".split(" "),
  MAL = /^(mal|maux|douleurs?|douloureu(x|se)|gene|pince|pincement|blesse|blessure|tendinite)$/,
  DOSE = "repos recuperation series repetitions reps combien charge poids kilos kg reserve echec objectif force volume masse hypertrophie resistance endurance powerlifting bodybuilding programme minutes".split(" "),
  AUTRE = /^(remplacer|remplacement|alternative|prise|occupee?|substitution)$/;
/* Les mots qui mènent à une page sans être dans son nom. */
var PS = {planche: "planche anatomie squelette os muscles", combien: "echauffement series", renfo: "prevention renforcer", lecons: "cours audio", reperes: "sources preuves", guide: "aide"}, CHAUFFE = /^(echauff|chauff|s?echauf)/;
/* Les mots de tous les jours pour un endroit du corps, un groupe ou un exercice. */
var ZS = {nuque: "cou cervicales", trapeze: "cou", haut_dos: "dos omoplate", bas_dos: "dos lombaires reins lumbago", epaule_avant: "epaule coiffe", epaule_cote: "epaule coiffe deltoide", epaule_arriere: "epaule coiffe", pectoral: "pectoraux pecs torse", cotes: "torse", biceps: "bras", triceps: "bras", coude_int: "coude golf", coude_ext: "coude tennis", abdomen: "abdos ventre", aine: "adducteurs hanche", fesse: "fessiers sciatique", hanche_cote: "hanche", cuisse_avant: "quadriceps cuisse jambe", cuisse_int: "adducteurs cuisse", cuisse_arriere: "ischios cuisse", genou_avant: "genou rotule", tibia: "periostite jambe", achille: "talon", main: "doigts paume", pied: "talon voute plante orteil"},
  GS = {pecs: "pecs poitrine torse", dos: "dorsaux lats", epaules: "deltoides", biceps: "bras", triceps: "bras", avbras: "grip", abdos: "abdominaux ventre gainage", fessiers: "fesses glutes", quadriceps: "cuisses jambes quads", ischios: "cuisses jambes", adducteurs: "cuisses jambes", mollets: "jambes"},
  ES = {dc_barre: "developpe couche bench dc", squat: "squat", souleve_de_terre: "sdt deadlift", tirage_poitrine: "tirage vertical dos lat pulldown", ecarte_machine: "butterfly pec deck", tractions: "traction", rowing_assis: "rowing", presse: "presse", hip_thrust: "hip thrust", elev_lat_halteres: "elevation laterale", curl_barre: "curl biceps", triceps_corde: "triceps corde barre"};
function mots(x){ return U.plat(x || "").split(/[^a-z0-9]+/).filter(Boolean); }
function sing(w){ return w.length > 3 && /[sx]$/.test(w) ? w.slice(0, -1) : w; }
/* Une faute de frappe est permise sur les mots assez longs, seulement si rien ne correspond à la lettre. */
function ecart(a, b){ var p = [], i, j, q; for (j = 0; j <= b.length; j++) p[j] = j; for (i = 1; i <= a.length; i++){ q = [i]; for (j = 1; j <= b.length; j++) q[j] = Math.min(q[j - 1] + 1, p[j] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); p = q; } return p[b.length]; }
function proche(a, b){ return a.length > 3 && a[0] === b[0] && [-1, 0, 1].some(function(d){ return b.length >= a.length + d && ecart(a, b.slice(0, a.length + d)) <= (a.length > 7 ? 2 : 1); }); }
A.proche = proche;
function chercher(texte){
  var W = mots(texte), brut = W.join(" "), flou = false, X;
  var mal = W.some(function(w){ return MAL.test(w); }), autre = W.some(function(w){ return AUTRE.test(w); });
  var dose = W.map(function(w, i){ return DOSE.some(function(d){ return d === w || sing(d) === w || i === W.length - 1 && w.length > 2 && d.indexOf(w) === 0; }); });
  var exacte = W.some(function(w){ return DOSE.some(function(d){ return d === w || sing(d) === w; }); });
  var m = W.filter(function(w){ return VIDES.indexOf(w) < 0 && !MAL.test(w) && !AUTRE.test(w); }).map(sing), sansDose = W.filter(function(w, i){ return !dose[i] && VIDES.indexOf(w) < 0 && !MAL.test(w) && !AUTRE.test(w); }).map(sing);
  if (!m.length && !mal && !autre && !exacte) m = W;
  function voit(L, w){ for (var i = 0; i < L.length; i++) if (L[i].indexOf(w) === 0 || flou && proche(w, L[i])) return i; return -1; }
  /* 0 : non ; sinon de 1 (à côté) à 3 (le nom commence ainsi). */
  function note(titre, plus, q){ q = q || m; if (!q.length) return 0; var N = mots(titre), Q = mots(plus), s = 0; for (var i = 0; i < q.length; i++){ var k = voit(N, q[i]), v = k === 0 ? 3 : k > 0 ? 2 : voit(Q, q[i]) >= 0 ? 1 : 0; if (!v) return 0; s += v; } return s / q.length; }
  function met(s, x){ if (s > 0) X.push({s: s, x: x}); }
  function exos(q, bonus, suite, nom){ if (q.length) A.chercherExos(q.join(" "), {flou: flou, syn: ES, brut: q.join(" ")}).slice(0, 4).forEach(function(r){ met(r.s + bonus, [nom || "Exo", A.nomExo(r.e)[0], nom ? "" : A.nomExo(r.e)[1], "exo-" + U.lien(r.e.id) + (suite || ""), r.e.id]); }); }
  function tout(){
    X = [];
    if (dose.some(Boolean)){ if (sansDose.length) exos(sansDose, 40, "/combien", "Combien"); else met(exacte ? 120 : 62, ["Combien", "Repos, séries, charge", "", "combien"]); }
    if (W.some(function(w){ return CHAUFFE.test(w); })) met(110, ["Combien", "Échauffement", "la ligne « Avant » de chaque exercice", "combien"]);
    if (autre && m.length) exos(m, 30, "/autre", "Autre");
    if (mal && !m.length) met(100, ["Mal", "Montrer où ça fait mal", "", "douleurs"]);
    var zs = []; Object.keys(A.ZONES || {}).forEach(function(k){ var nom = A.ZONES[k][0], n = note(nom, ZS[k]); if (n) zs.push({s: (mal ? 60 : 0) + (U.plat(nom) === brut ? 96 : n >= 3 ? 66 : n >= 2 ? 48 : 40), x: ["Mal", nom, "", "douleur-zone-" + U.lien(k)]}); });
    if (mal && m.length) exos(m, zs.length ? -30 : 10, "/mal", "Mal"); zs.sort(function(a, b){ return b.s - a.s; }).slice(0, mal ? 4 : 1).forEach(function(z){ X.push(z); });
    if (!mal) U.GR.forEach(function(g){ var n = note(g.n, GS[g.id]); met(n && (sing(U.plat(g.n)) === m.join(" ") ? 97 : n >= 3 ? 80 : n > 1 ? 58 : 46), ["Muscle", g.n, "", "exos-" + g.id]); });
    if (!mal || !zs.length) exos(m, 0);
    A.DOULEURS.forEach(function(d){ var n = note(d.nom, d.med); met(n && (mal ? 50 : 14) + n * 4, ["Mal", d.nom, "", "douleur-" + U.lien(d.id)]); });
    if (A.RENFO) A.RENFO.fragilites.concat(A.RENFO.sports).forEach(function(f){ var n = note(f.titre + " " + f.court, (f.pour_qui || "") + " prevenir prevention renforcer renforcement"); met(n && 26 + n * 4, ["Prévenir", f.court, "", "renfo-" + U.lien(f.id)]); });
    A.D.muscles.forEach(function(x){ var n = note(x.fr, x.la + " " + (x.al || []).join(" ")); met(n && 18 + n * 4, ["Muscle", x.fr, "", "muscle-" + U.lien(x.id)]); });
    A.D.cours.forEach(function(c){ c.lecons.forEach(function(e){ var n = note(e.t); met(n && 10 + n * 4, ["Leçon", e.t, "", "lecon-" + U.lien(e.id)]); }); });
    Object.keys(A.NOMS).forEach(function(k){ var n = note(A.NOMS[k], PS[k]); met(n && k !== "exos" && (U.plat(A.NOMS[k]) === brut ? 99 : 30 + n * 8), ["Page", A.NOMS[k], "", k]); });
    var vu = {}; return X.sort(function(a, b){ return b.s - a.s; }).filter(function(q){ if (vu[q.x[3]] || vu[q.x[0] + q.x[1] + q.x[2]]) return false; return vu[q.x[3]] = vu[q.x[0] + q.x[1] + q.x[2]] = 1; }).slice(0, 4).map(function(q){ return q.x; });
  }
  var r = tout(); if (!r.length){ flou = true; r = tout(); } return r;
}
A.chercher = chercher;
function ligne(x, j){ return '<a class="rc-a' + (j ? "" : " un") + '" role="option" href="#' + x[3] + '" aria-selected="' + !j + '"><span><b>' + esc(x[1]) + "</b>" + (x[2] ? "<small>" + esc(x[2]) + "</small>" : "") + "</span><em>" + x[0] + "</em></a>"; }
function ouvrirR(){
  place(); if (vivant(M)){ M.hidden = true; M.innerHTML = ""; M.className = ""; } R.hidden = false; R.className = "";
  R.innerHTML = '<div class="rc-l" role="listbox" id="rc-l" aria-label="Résultats"></div><div class="rc-f"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.200"/><path d="M15.700 15.700 20 20"/></svg><input id="q" type="search" placeholder="Exo, muscle, douleur" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" enterkeyhint="go" role="combobox" aria-expanded="true" aria-controls="rc-l" aria-label="Chercher un exercice, un muscle, une douleur, un repos"><button type="button" class="rc-x" aria-label="Fermer la recherche">' + U.I.x + "</button></div>";
  void R.offsetWidth; R.classList.add("la"); etat(false, true); U.ouvreCouche("recherche", fermerR); U.fermeCouche("menu"); var q = U.$("input", R), l = U.$(".rc-l", R), k = 0, L = []; q.focus({preventScroll: true});
  function peindre(){
    var t = q.value.trim(); k = 0; L = t ? chercher(t) : [];
    if (t) l.innerHTML = L.length ? L.map(ligne).join("") : '<p class="rc-0">Rien pour ce mot. Essayer un muscle, une machine ou un endroit du corps.</p>';
    else { L = A.vus().map(function(e){ var n = A.nomExo(e); return ["", n[0], n[1], "exo-" + U.lien(e.id)]; }); l.innerHTML = '<p class="rc-e mots" aria-label="Exemples">' + ["Repos", "Poignet", "Squat", "Fessiers"].map(function(x){ return '<button type="button" data-q="' + x + '">' + x + "</button>"; }).join("") + "</p>" + (L.length ? L.map(ligne).join("") + '<p class="rc-t">Derniers vus</p>' : ""); }
    l.scrollTop = 0;
  }
  function marquer(){ U.$$("a", l).forEach(function(a, j){ a.setAttribute("aria-selected", j === k ? "true" : "false"); }); }
  q.addEventListener("input", peindre);
  q.addEventListener("keydown", function(e){ if (e.key === "ArrowDown" || e.key === "ArrowUp"){ e.preventDefault(); if (L.length){ k = (k + (e.key === "ArrowUp" ? 1 : L.length - 1)) % L.length; marquer(); } } else if (e.key === "Enter" && L[k]){ e.preventDefault(); var cv = L[k][3]; fermerR(); A.vers(cv); } });
  l.addEventListener("click", function(e){ var b = e.target.closest("[data-q]"); if (b){ q.value = b.dataset.q; peindre(); q.focus(); } else if (e.target === l) fermerR(); });
  U.$(".rc-x", R).addEventListener("click", function(){ if (q.value){ q.value = ""; peindre(); q.focus(); } else fermerR(); }); peindre();
}
function fermerR(){ if (!vivant(R)) return; var q = U.$("input", R); if (q) q.blur(); R.className = "sort"; etat(false, false); U.fermeCouche("recherche"); apres(function(){ R.hidden = true; R.innerHTML = ""; }); }
bc.addEventListener("click", ouvrirR);
/* Sur téléphone, le champ se pose sur le clavier. */
if (window.visualViewport){ var vv = visualViewport, cale = function(){ var kb = Math.max(0, innerHeight - vv.height - vv.offsetTop); RD.style.setProperty("--kb", (kb > 90 ? kb : 0) + "px"); RD.classList.toggle("kb", kb > 90); }; vv.addEventListener("resize", cale); vv.addEventListener("scroll", cale); }
function vivant(x){ return !x.hidden && !x.classList.contains("sort"); }
A.Menu = {ouvrir: ouvrir, fermer: function(){ fermer(); fermerR(); }, chercher: ouvrirR, ouvert: function(){ return vivant(M) || vivant(R); }};
document.addEventListener("keydown", function(e){ if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k" || e.key === "/" && !/^(INPUT|TEXTAREA)$/.test(e.target.tagName)){ e.preventDefault(); if (!vivant(R)) ouvrirR(); } });
})();
