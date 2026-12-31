/* La barre du bas : des mots et des traits posés sur le noir. Derrière elle se découvrent le sommaire et la recherche. */
(function(){
"use strict";
var A = window.ATLAS, U = A.U, esc = U.esc, B = document.body, RD = document.documentElement;
A.PAGES = [["exos", "Exos", "Placements, variantes et 4 profils"], ["renfo", "Renforcer", "Protéger dos, articulations et préparer son sport"], ["douleurs", "Douleurs", "L'endroit, le type, ce qui se passe"], ["muscles", "Muscles", "Toucher le corps, trouver les exos"], ["planche", "Planche 2D", "Le corps à plat, 7 régions, 7 couches"], ["methode", "Méthode", "Repères d'entraînement, volume et récupération"], ["lecons", "Leçons", "30 cours à lire ou à écouter"], ["quiz", "Quiz", "Dix questions"]];
var nom = U.$("#dk-nom"), gr = U.$("#dk-gr"), bm = U.$("#dk-menu"), bl = U.$("#dk-loupe"), bc = U.$("#dk-chercher"), M = U.$("#menu"), R = U.$("#recherche"), P = U.$("#page"), i = -1, tm = 0, ctx = null;
gr.innerHTML = A.PAGES.map(function(){ return "<i></i>"; }).join("");
/* Le nom : l'ancien et le neuf sont posés sur un même rail, à une largeur et plus l'un de l'autre, et c'est le rail qui glisse : ils ne peuvent pas se superposer.
   Si on change encore avant la fin, le rail repart avec le seul dernier nom. */
nom.innerHTML = '<span class="rail"></span>'; var rail = nom.firstChild, glisse = null;
A.nommer = function(t, sens){
  if (nom.dataset.t === t) return; nom.dataset.t = t; if (glisse){ glisse.onfinish = null; glisse.cancel(); glisse = null; }
  var av = rail.lastElementChild, n = U.el('<span class="' + (U.large(t, 800, -.04) * 16 > (nom.clientWidth || 128) ? "long" : "") + '">' + esc(t) + "</span>");
  if (!av || U.calme() || !rail.animate || !sens){ rail.replaceChildren(n); return; }
  av.style.removeProperty("--x"); n.style.setProperty("--x", 108 * sens + "%"); rail.replaceChildren(av, n);
  glisse = rail.animate([{transform: "none"}, {transform: "translateX(" + -108 * sens + "%)"}], {duration: 380, easing: "cubic-bezier(.32,.72,0,1)", fill: "forwards"});
  glisse.onfinish = function(){ n.style.removeProperty("--x"); rail.replaceChildren(n); glisse.cancel(); glisse = null; };
};
/* ctx : dans une fiche, les flèches passent d'un exo à l'autre ; sinon elles parcourent toutes les pages en 1 geste. */
A.dock = function(id, sens, c){
  ctx = c || null; id = id === "planches" ? "planche" : id;
  var k = A.PAGES.map(function(p){ return p[0]; }).indexOf(id), t = c ? c.t.split(",")[0] : k < 0 ? "Accueil" : A.PAGES[k][1]; sens = sens || (k > i ? 1 : -1); i = k;
  U.$$("i", gr).forEach(function(e, j){ e.classList.toggle("on", j === k); e.style.setProperty("--g", k < 0 ? .35 : (.35 + .65 * Math.exp(-Math.pow((j - k) / 1.1, 2))).toFixed(2)); }); gr.hidden = !!(c && c.s); U.$("#dk-sous").textContent = c ? c.s || "" : ""; A.nommer(t, sens);
};
function pas(d){ if (ctx && ctx.pas){ ctx.pas(d); return; } var n = A.PAGES.length, k = i < 0 ? (d > 0 ? 0 : n - 1) : (i + d + n) % n; A.sensDock = d; A.vers(A.PAGES[k][0]); }
U.$("#dk-av").addEventListener("click", function(){ pas(-1); }); U.$("#dk-ap").addEventListener("click", function(){ pas(1); });
/* Glisser sur le nom change de page ; toucher ouvre le sommaire, au « click » : le même toucher ne doit rien déclencher d'autre dessous. */
var tOuvert = 0;
(function(){ var z = U.$("#dk-page"), x0 = null, dx = 0; z.addEventListener("pointerdown", function(e){ x0 = e.clientX; dx = 0; }); z.addEventListener("pointermove", function(e){ if (x0 == null) return; dx = e.clientX - x0; if (Math.abs(dx) > 6){ try { z.setPointerCapture(e.pointerId); } catch (x){} nom.style.transform = "translateX(" + dx * .5 + "px)"; } }); function fin(){ if (x0 == null) return; x0 = null; nom.style.transform = ""; if (Math.abs(dx) > 34) pas(dx < 0 ? 1 : -1); } z.addEventListener("pointerup", fin); z.addEventListener("pointercancel", function(){ x0 = null; dx = 0; nom.style.transform = ""; }); z.addEventListener("click", function(){ if (Math.abs(dx) < 7) basculer(); dx = 0; }); z.addEventListener("keydown", function(e){ if (e.key === "Enter" || e.key === " "){ e.preventDefault(); basculer(); } else if (e.key === "ArrowLeft") pas(-1); else if (e.key === "ArrowRight") pas(1); }); })();

/* Réglages : trois pictogrammes pleins, qui se transforment au toucher (crâne et mouvement actif verrouillés par défaut). */
var MOTS = {mode: ["Affichage", "Nuit", "Jour"], corps: ["Corps", "Homme", "Femme"], sport: ["Activités", "Muscu", "Muscu + cardio"]};
function picto(k){ var r = A.REGLAGES.filter(function(x){ return x[0] === k; })[0], n = r[3][0][0] === A.reglage(k) ? 0 : 1, m = MOTS[k]; return '<button type="button" class="pic" data-r="' + k + '" data-e="' + n + '" aria-label="' + m[0] + " : " + m[1 + n] + ". Passer à : " + m[2 - n] + '"><span class="pj pj-' + k + '" aria-hidden="true"><i></i><i></i><i></i></span><b>' + m[1 + n] + "</b></button>"; }
function maj(k){ var b = U.$('[data-r="' + k + '"]', M), n = U.el(picto(k)); b.dataset.e = n.dataset.e; b.setAttribute("aria-label", n.getAttribute("aria-label")); var t = U.$("b", b); t.textContent = U.$("b", n).textContent; t.className = ""; void t.offsetWidth; t.className = "neuf"; U.dire(n.getAttribute("aria-label").split(". ")[0]); }
function compte(id){ return {exos: U.EX.length + " exos", muscles: A.D.muscles.length + " fiches", planche: "7 couches", douleurs: A.DOULEURS.length + " pistes", renfo: "8 zones · 6 sports", methode: "7 repères", lecons: A.D.cours.reduce(function(a, c){ return a + c.lecons.length; }, 0) + " cours", quiz: "10 questions"}[id] || ""; }
function etat(m, r){ B.classList.toggle("menu-ouvert", m || r); B.classList.toggle("recherche-ouverte", r); P.inert = m || r; bl.tabIndex = m && !r ? 0 : -1; bm.setAttribute("aria-expanded", m || r ? "true" : "false"); bm.setAttribute("aria-label", r ? "Fermer la recherche" : m ? "Fermer le sommaire" : "Ouvrir le sommaire"); }
function apres(f){ clearTimeout(tm); tm = setTimeout(f, U.calme() ? 0 : 520); }
function ouvrir(){
  clearTimeout(tm); U.fermer(); U.fermerListe(); if (A.Guide) A.Guide.fermer(); if (!R.hidden){ R.hidden = true; R.innerHTML = ""; U.fermeCouche("recherche"); }
  M.innerHTML = '<ol class="mn-l">' + A.PAGES.map(function(p, k){ var c = compte(p[0]).split(" "), c0 = c.shift(); return '<li style="--i:' + k + '"><a href="#' + p[0] + '"' + (k === i ? ' aria-current="page"' : "") + ' title="' + esc(p[2]) + '"><b>' + esc(p[1]) + "</b><span><em>" + c0 + "</em> " + c.join(" ") + "</span></a></li>"; }).join("") + '</ol><div class="mn-p"><div class="mn-r" data-x="reglages">' + ["mode", "corps", "sport"].map(picto).join("") + '</div><p class="mn-f"><a href="#accueil">Accueil</a><a href="#guide">Guide</a><a href="#reperes">Études</a><a href="#glossaire">Glossaire</a><a href="#credits">Crédits</a></p></div>';
  M.hidden = false; M.className = ""; void M.offsetWidth; M.classList.add("la"); M.scrollTop = 0; tOuvert = Date.now(); etat(true, false); U.ouvreCouche("menu", fermer);
}
function fermer(){ if (M.hidden || M.classList.contains("sort")) return; M.className = "sort"; etat(false, false); U.fermeCouche("menu"); apres(function(){ M.hidden = true; M.innerHTML = ""; }); }
function basculer(){ if (!R.hidden && !R.classList.contains("sort")) return fermerR(); if (M.hidden || M.classList.contains("sort")) ouvrir(); else fermer(); }
bm.addEventListener("click", basculer);
U.$("#dk-voile").addEventListener("click", function(){ fermer(); fermerR(); });
M.addEventListener("click", function(e){
  var b = e.target.closest(".pic"); if (b){ var k = b.dataset.r, r = A.REGLAGES.filter(function(x){ return x[0] === k; })[0]; A.regler(k, r[3][1 - +b.dataset.e][0]); maj(k); return; }
  if (e.target.closest("a")) fermer();
});

var VIDES = "a au aux de des du d l le la les un une mon ma mes en et ou quand je j ai que qui sur pour avec dans exo exos exercice exercices muscle muscles muscler travailler comment quel quelle fait faire".split(" "), MAL = /^(mal|maux|douleur|douleurs|douloureux|douloureuse|gene|pince|blesse|blessure|tendinite)$/;
/* Les mots de tous les jours pour un endroit du corps ou un groupe. */
var ZS = {nuque: "cou cervicales", trapeze: "cou", haut_dos: "dos haut omoplate", bas_dos: "dos lombaires reins lumbago", epaule_avant: "coiffe", epaule_cote: "coiffe deltoide", epaule_arriere: "coiffe", pectoral: "pectoraux pecs torse buste", cotes: "cote torse", biceps: "biceps bras", triceps: "triceps bras", coude_int: "golf", coude_ext: "tennis", abdomen: "abdos", aine: "adducteurs hanche", fesse: "fessiers sciatique", hanche_cote: "", cuisse_avant: "quadriceps jambe", cuisse_int: "adducteurs jambe", cuisse_arriere: "ischios jambe", genou_avant: "rotule jambe", tibia: "periostite jambe", mollet: "jambe", achille: "talon", main: "doigts paume", pied: "talon voute plante orteil"}, GS = {pecs: "pecs poitrine torse", dos: "dorsaux lats", epaules: "deltoides shoulders", biceps: "bras", triceps: "bras", avbras: "poignet grip", abdos: "abdominaux ventre gainage", fessiers: "fesses glutes", quadriceps: "cuisses jambes quads", ischios: "cuisses jambes hamstrings", adducteurs: "cuisses jambes", mollets: "jambes calves"};
/* ---------- Recherche : le meilleur résultat est en grand, collé au champ ; les autres montent au-dessus ---------- */
function ouvrirR(){
  clearTimeout(tm); U.fermer(); U.fermerListe(); if (A.Guide) A.Guide.fermer(); M.hidden = true; M.innerHTML = ""; R.hidden = false; R.className = "";
  R.innerHTML = '<div class="rc-l" role="listbox" id="rc-l" aria-label="Résultats"></div><div class="rc-f"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.200"/><path d="M15.700 15.700 20 20"/></svg><input id="q" type="search" placeholder="Exo, muscle, douleur" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" enterkeyhint="go" role="combobox" aria-expanded="true" aria-controls="rc-l" aria-label="Chercher"><button type="button" class="rc-x" aria-label="Fermer la recherche">' + U.I.x + "</button></div>";
  void R.offsetWidth; R.classList.add("la"); etat(false, true); U.ouvreCouche("recherche", fermerR); U.fermeCouche("menu"); var q = U.$("input", R), l = U.$(".rc-l", R), k = 0, L = [], ic = U.$(".rc-f svg", R); q.focus({preventScroll: true});
  /* Ce que la phrase demande : sans les mots vides ; un mot compte s'il commence un mot du titre. « mal », « douleur » font passer les douleurs devant. */
  function tout(t){
    var W = t.split(/[^a-z0-9]+/).filter(Boolean), mal = W.some(function(w){ return MAL.test(w); }), m = W.filter(function(w){ return VIDES.indexOf(w) < 0 && !MAL.test(w); }), X = [], fin = function(w){ return w.length > 3 && /[sx]$/.test(w) ? w.slice(0, -1) : w; }; if (!m.length) m = mal ? [] : W; m = m.map(fin);
    function mots(x){ return U.plat(x).split(/[^a-z0-9]+/).filter(Boolean); }
    /* 3 : le titre commence par le mot ; 2 : un mot du titre ; 1 : à côté (synonyme, latin) ; 0 : non. */
    function note(titre, plus){ if (!m.length) return 1; var T = mots(titre), Q = mots(plus || ""), s = 0; for (var i = 0; i < m.length; i++){ var k = T.map(function(x){ return x.indexOf(m[i]) === 0; }).indexOf(true), v = k === 0 ? 3 : k > 0 ? 2 : Q.some(function(x){ return x.indexOf(m[i]) === 0; }) ? 1 : 0; if (!v) return 0; s += v; } return s / m.length; }
    function met(b, n, x){ if (n) X.push({s: b + n * 6, x: x}); }
    var pl = function(n){ return n + (n > 1 ? " exos" : " exo"); };
    Object.keys(A.ZONES).forEach(function(k){ var n = note(A.ZONES[k][0], ZS[k]); met(mal ? 60 : n >= 3 ? 44 : 8, n, ["Douleur", A.ZONES[k][0], "Situer la douleur", "douleur-zone-" + U.lien(k)]); });
    A.DOULEURS.forEach(function(d){ met(mal ? 40 : 6, note(d.nom, d.med + " " + d.zones.map(function(z){ return A.ZONES[z][0] + " " + (ZS[z] || ""); }).join(" ")), ["Piste", d.nom, A.ZONES[d.zones[0]][0], "douleur-" + U.lien(d.id)]); });
    if (!mal || m.length){
      U.GR.forEach(function(g){ var r = U.exosPour(g.ids).un; met(40, note(g.n, GS[g.id]), ["Muscle", g.n, pl(r.length), "muscles-" + g.id, r[0] && r[0].e.id]); });
      A.chercherExos(m.join(" ")).slice(0, 12).forEach(function(e, i){ X.push({s: (note(e.n) ? 22 + note(e.n) * 5 : 20) - i * .5, x: ["Exo", e.n, e.r[0][0], "exo-" + U.lien(e.id), e.id]}); });
      A.D.muscles.forEach(function(x){ met(10, note(x.fr, x.la + " " + (x.al || []).join(" ")), ["Fiche", x.fr, x.grp, "muscle-" + U.lien(x.id)]); });
      A.D.cours.forEach(function(c){ c.lecons.forEach(function(e){ met(8, note(e.t), ["Leçon", e.t, "", "lecon-" + U.lien(e.id)]); }); });
      if (A.RENFO){
        A.RENFO.fragilites.forEach(function(f){ met(38, note(f.titre + " " + f.court, f.pour_qui + " renfo renforcement prevention heredite hernie scoliose arthrose"), ["Renfo", f.titre, "Protocole 3 paliers", "renfo-" + U.lien(f.id)]); });
        A.RENFO.sports.forEach(function(s){ met(34, note(s.titre + " " + s.court, s.sous + " renfo sport prevention routine"), ["Prépa sport", s.titre, "15 min · 2×/sem", "renfo-" + U.lien(s.id)]); });
      }
      A.PAGES.concat([["guide", "Guide", "Pas à pas"], ["glossaire", "Glossaire", "Les mots"], ["reperes", "Études", "Ce que disent les études"]]).forEach(function(p){ met(28, note(p[1]), ["Page", p[1], p[2], p[0]]); });
    }
    return X.sort(function(a, b){ return b.s - a.s; }).slice(0, 26).map(function(q){ return q.x; });
  }
  function peindre(){
    var t = U.plat(q.value.trim()); k = 0; L = t ? tout(t) : [];
    if (!t){ l.innerHTML = '<div class="rc-v">' + U.GR.map(function(g, j){ return '<a href="#muscles-' + g.id + '" style="--i:' + (11 - j) + '">' + esc(g.n) + "</a>"; }).join("") + "</div>"; return; }
    l.innerHTML = L.length ? L.map(function(x, j){ return j ? '<a class="rc-a" role="option" href="#' + x[3] + '" aria-selected="false" style="--i:' + Math.min(j, 10) + '"><b>' + esc(x[1]) + "</b><span>" + x[0] + "</span></a>" : '<a class="rc-1' + (x[4] ? " im" : "") + '" role="option" href="#' + x[3] + '" aria-selected="true">' + U.affiche(x[1], {b: "b", max: 56, haut: 150, min: 22}) + "<span>" + (x[0] === "Exo" ? "<em>Exo</em>" + esc(x[2]) : "<em>" + x[0] + "</em>" + esc(x[2])) + "</span>" + (x[4] ? U.geste(x[4], "joue") : "") + "</a>"; }).join("") : '<p class="vide">Rien pour ce mot. Essayer un muscle, une machine ou un endroit du corps.</p>'; U.ajuster(l); l.scrollTop = 0;
  }
  function marquer(){ U.$$("a", l).forEach(function(a, j){ a.setAttribute("aria-selected", j === k ? "true" : "false"); if (j === k) a.scrollIntoView({block: "nearest"}); }); }
  q.addEventListener("input", peindre); q.addEventListener("keydown", function(e){ if (e.key === "ArrowDown" || e.key === "ArrowUp"){ e.preventDefault(); if (L.length){ k = (k + (e.key === "ArrowUp" ? 1 : L.length - 1)) % L.length; marquer(); } } else if (e.key === "Enter" && L[k]){ e.preventDefault(); var cv = L[k][3]; fermerR(); A.vers(cv); } });
  l.addEventListener("click", function(e){ if (e.target.closest("a")) fermerR(); }); U.$(".rc-x", R).addEventListener("click", function(){ if (q.value){ q.value = ""; peindre(); q.focus(); } else fermerR(); }); peindre();
}
function fermerR(){ if (R.hidden || R.classList.contains("sort")) return; var q = U.$("input", R); if (q) q.blur(); R.className = "sort"; etat(false, false); U.fermeCouche("recherche"); apres(function(){ R.hidden = true; R.innerHTML = ""; }); }
bl.addEventListener("click", function(){ ouvrirR(); });
if (bc) bc.addEventListener("click", function(){ if (vivant(R)) fermerR(); else ouvrirR(); });
/* Sur téléphone, le champ se pose sur le clavier. */
if (window.visualViewport){ var vv = visualViewport, cale = function(){ var kb = Math.max(0, innerHeight - vv.height - vv.offsetTop); RD.style.setProperty("--kb", (kb > 90 ? kb : 0) + "px"); RD.classList.toggle("kb", kb > 90); }; vv.addEventListener("resize", cale); vv.addEventListener("scroll", cale); }
function vivant(x){ return !x.hidden && !x.classList.contains("sort"); }
A.Menu = {ouvrir: ouvrir, fermer: function(){ fermer(); fermerR(); }, chercher: ouvrirR, ouvert: function(){ return vivant(M) || vivant(R); }};
document.addEventListener("keydown", function(e){ if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k" || e.key === "/" && !/^(INPUT|TEXTAREA)$/.test(e.target.tagName)){ e.preventDefault(); if (!vivant(R)) ouvrirR(); } });
})();
