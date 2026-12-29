/* La barre du bas. Un seul élément : la pilule grandit pour devenir le sommaire, ou le champ de recherche, puis reprend sa taille. */
(function(){
"use strict";
var A = window.ATLAS, U = A.U, esc = U.esc, B = document.body, RD = document.documentElement;
A.PAGES = [["exos", "Exos", "Le geste, et le muscle qui travaille en premier"], ["muscles", "Muscles", "Toucher le corps, trouver les exos"], ["corps", "Corps 3D", "De la surface jusqu'à l'os"], ["planches", "Planches", "Une région par écran"], ["douleurs", "Douleurs", "L'endroit, le type, ce qui se passe"], ["methode", "Méthode", "Séries, semaine, cycle, décharge"], ["lecons", "Leçons", "30 cours à lire ou à écouter"], ["quiz", "Quiz", "Dix questions"]];
var nom = U.$("#dk-nom"), gr = U.$("#dk-gr"), bm = U.$("#dk-menu"), bl = U.$("#dk-loupe"), M = U.$("#menu"), R = U.$("#recherche"), V = U.$("#dk-voile"), P = U.$("#page"), i = -1, tm = 0, ctx = null, sens0 = 0;
gr.innerHTML = A.PAGES.map(function(){ return "<i></i>"; }).join("");
/* ctx : dans une fiche, les flèches passent d'un exo à l'autre. */
A.dock = function(id, sens, c){
  ctx = c || null; var k = A.PAGES.map(function(p){ return p[0]; }).indexOf(id), t = c ? c.t.split(",")[0] : k < 0 ? "Accueil" : A.PAGES[k][1]; sens = sens || (k > i ? 1 : -1); i = k;
  U.$$("i", gr).forEach(function(e, j){ e.classList.toggle("on", j === k); }); gr.hidden = !!c; U.$("#dk-sous").textContent = c ? c.s : "";
  if (nom.dataset.t === t) return; nom.dataset.t = t; var anc = nom.firstElementChild, calme = U.calme(), n = U.el('<span class="' + (calme ? "" : sens > 0 ? "entre-d" : "entre-g") + (t.length > 11 ? " long" : "") + '">' + esc(t) + "</span>");
  if (anc){ if (calme) anc.remove(); else { anc.className = (anc.classList.contains("long") ? "long " : "") + (sens > 0 ? "sort-g" : "sort-d"); setTimeout(function(){ anc.remove(); }, 200); } } nom.appendChild(n);
};
function pas(d){ if (ctx){ ctx.pas(d); return; } var n = A.PAGES.length, k = i < 0 ? (d > 0 ? 0 : n - 1) : (i + d + n) % n; A.sensDock = d; location.hash = "#" + A.PAGES[k][0]; }
U.$("#dk-av").addEventListener("click", function(){ pas(-1); }); U.$("#dk-ap").addEventListener("click", function(){ pas(1); });
/* Glisser sur le nom change de page ; toucher ouvre le sommaire. */
(function(){ var z = U.$("#dk-page"), x0 = null, dx = 0; z.addEventListener("pointerdown", function(e){ x0 = e.clientX; dx = 0; z.setPointerCapture(e.pointerId); }); z.addEventListener("pointermove", function(e){ if (x0 == null) return; dx = e.clientX - x0; nom.style.transform = "translateX(" + dx * .5 + "px)"; }); function fin(){ if (x0 == null) return; x0 = null; nom.style.transform = ""; if (Math.abs(dx) > 34) pas(dx < 0 ? 1 : -1); else if (Math.abs(dx) < 6) basculer(); } z.addEventListener("pointerup", fin); z.addEventListener("pointercancel", function(){ x0 = null; nom.style.transform = ""; }); z.addEventListener("keydown", function(e){ if (e.key === "Enter" || e.key === " "){ e.preventDefault(); basculer(); } else if (e.key === "ArrowLeft") pas(-1); else if (e.key === "ArrowRight") pas(1); }); })();

/* Réglages : quatre pictogrammes pleins, qui se transforment au toucher. Les formes sont en CSS (.pj-…), data-e donne l'état. */
var MOTS = {mode: ["Affichage", "Nuit", "Jour"], corps: ["Corps", "Homme", "Femme"], sport: ["Sport", "Muscu", "+ cardio"], calme: ["Écrans", "Animé", "Fixe"]};
function picto(k){ var r = A.REGLAGES.filter(function(x){ return x[0] === k; })[0], n = r[3][0][0] === A.reglage(k) ? 0 : 1, m = MOTS[k]; return '<button type="button" class="pic" data-r="' + k + '" data-e="' + n + '" aria-label="' + m[0] + " : " + m[1 + n].replace("+ cardio", "muscu et endurance") + ". Passer à : " + m[2 - n].replace("+ cardio", "muscu et endurance") + '"><span class="pj pj-' + k + '" aria-hidden="true"><i></i><i></i><i></i></span><b>' + m[1 + n] + "</b></button>"; }
function maj(k){ var b = U.$('[data-r="' + k + '"]', M), n = U.el(picto(k)); b.dataset.e = n.dataset.e; b.setAttribute("aria-label", n.getAttribute("aria-label")); var t = U.$("b", b); t.textContent = U.$("b", n).textContent; t.className = ""; void t.offsetWidth; t.className = "neuf"; U.dire(n.getAttribute("aria-label").split(". ")[0]); }
function compte(id){ return {exos: U.EX.length + " exos", muscles: A.D.muscles.length + " fiches", corps: "7 couches", planches: A.PLANCHES.length + " régions", douleurs: A.DOULEURS.length + " pistes", methode: "8 planches", lecons: A.D.cours.reduce(function(a, c){ return a + c.lecons.length; }, 0) + " cours", quiz: "10 questions"}[id]; }
function etat(m, r){ B.classList.toggle("menu-ouvert", m || r); B.classList.toggle("recherche-ouverte", r); P.inert = m || r; bl.tabIndex = m && !r ? 0 : -1; bm.setAttribute("aria-expanded", m || r ? "true" : "false"); bm.setAttribute("aria-label", r ? "Fermer la recherche" : m ? "Fermer le sommaire" : "Ouvrir le sommaire"); V.hidden = !r; }
function apres(f){ clearTimeout(tm); tm = setTimeout(f, U.calme() ? 0 : 420); }
function ouvrir(){
  clearTimeout(tm); U.fermer(); U.fermerListe(); if (A.Guide) A.Guide.fermer(); if (!R.hidden){ R.hidden = true; R.innerHTML = ""; }
  M.innerHTML = '<ol class="mn-l">' + A.PAGES.map(function(p, k){ var c = compte(p[0]).split(" "); return '<li style="--i:' + k + '"><a href="#' + p[0] + '"' + (k === i ? ' aria-current="page"' : "") + ' title="' + esc(p[2]) + '"><b>' + esc(p[1]) + "</b><span><em>" + c[0] + "</em>" + c[1] + "</span></a></li>"; }).join("") + '</ol><div class="mn-p"><div class="mn-r" data-x="reglages">' + ["mode", "corps", "sport", "calme"].map(picto).join("") + '</div><p class="mn-f"><button type="button" data-guide>Guide</button><a href="#reperes">Études</a><a href="#glossaire">Glossaire</a><a href="#credits">Crédits</a></p></div>';
  M.hidden = false; M.className = ""; void M.offsetWidth; M.classList.add("la"); M.scrollTop = 0; etat(true, false);
}
function fermer(){ if (M.hidden || M.classList.contains("sort")) return; M.className = "sort"; etat(false, false); apres(function(){ M.hidden = true; M.innerHTML = ""; }); }
function basculer(){ if (!R.hidden && !R.classList.contains("sort")) return fermerR(); if (M.hidden || M.classList.contains("sort")) ouvrir(); else fermer(); }
bm.addEventListener("click", basculer);
M.addEventListener("click", function(e){ var b = e.target.closest(".pic"); if (b){ var k = b.dataset.r, r = A.REGLAGES.filter(function(x){ return x[0] === k; })[0]; A.regler(k, r[3][1 - +b.dataset.e][0]); maj(k); return; } if (e.target.closest("[data-guide]")){ fermer(); A.Guide.ouvrir(); return; } if (e.target.closest("a")) fermer(); });

/* ---------- Recherche : le meilleur résultat est en grand, collé au champ ; les autres montent au-dessus ---------- */
function ouvrirR(){
  clearTimeout(tm); U.fermer(); U.fermerListe(); if (A.Guide) A.Guide.fermer(); var x0 = bl.getBoundingClientRect().left; M.hidden = true; M.innerHTML = ""; R.hidden = false; R.className = "";
  R.innerHTML = '<div class="rc-l" role="listbox" id="rc-l" aria-label="Résultats"></div><div class="rc-f"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.200"/><path d="M15.700 15.700 20 20"/></svg><input id="q" type="search" placeholder="Exo, muscle, douleur" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" enterkeyhint="go" role="combobox" aria-expanded="true" aria-controls="rc-l" aria-label="Chercher"><button type="button" class="rc-x" aria-label="Fermer la recherche">' + U.I.x + "</button></div>";
  void R.offsetWidth; R.classList.add("la"); etat(false, true); var q = U.$("input", R), l = U.$(".rc-l", R), k = 0, L = [], ic = U.$(".rc-f svg", R); q.focus({preventScroll: true});
  /* La loupe de la barre glisse jusqu'au début du champ. */
  if (!U.calme() && ic.animate) ic.animate([{transform: "translateX(" + ((x0 || innerWidth / 2) + 10 - ic.getBoundingClientRect().left) + "px)"}, {transform: "none"}], {duration: 420, easing: "cubic-bezier(.32,.72,0,1)"});
  function tout(t){
    var m = t.split(/\s+/).filter(Boolean), ok = function(s){ s = U.plat(s); return m.every(function(w){ return s.indexOf(w) >= 0; }); }, X = [], pl = function(n){ return n + (n > 1 ? " exos" : " exo"); };
    U.GR.forEach(function(g){ if (ok(g.n)){ var r = U.exosPour(g.ids).un; X.push(["Muscle", g.n, pl(r.length), "muscles-" + g.id, r[0] && r[0].e.id]); } });
    A.chercherExos(t).slice(0, 9).forEach(function(e){ X.push(["Exo", e.n, e.r[0][0], "exo-" + U.lien(e.id), e.id]); });
    A.D.muscles.forEach(function(x){ if (ok(x.fr + " " + x.la + " " + (x.al || []).join(" "))) X.push(["Fiche", x.fr, x.grp, "muscle-" + U.lien(x.id)]); });
    A.DOULEURS.forEach(function(d){ if (ok(d.nom + " " + d.med + " " + d.zones.map(function(z){ return A.ZONES[z][0]; }).join(" "))) X.push(["Douleur", d.nom, A.ZONES[d.zones[0]][0], "douleur-" + U.lien(d.id)]); });
    A.D.cours.forEach(function(c){ c.lecons.forEach(function(e){ if (ok(e.t)) X.push(["Leçon", e.t, e.min + " min", "lecon-" + U.lien(e.id)]); }); }); A.PAGES.concat([["glossaire", "Glossaire", "Les mots"], ["reperes", "Études", "Ce que disent les études"]]).forEach(function(p){ if (ok(p[1])) X.push(["Page", p[1], p[2], p[0]]); }); return X.slice(0, 26);
  }
  function peindre(){
    var t = U.plat(q.value.trim()); k = 0; L = t ? tout(t) : [];
    if (!t){ l.innerHTML = '<div class="rc-v">' + U.GR.map(function(g, j){ return '<a href="#muscles-' + g.id + '" style="--i:' + (11 - j) + '">' + esc(g.n) + "</a>"; }).join("") + "</div>"; return; }
    l.innerHTML = L.length ? L.map(function(x, j){ return j ? '<a class="rc-a" role="option" href="#' + x[3] + '" aria-selected="false" style="--i:' + Math.min(j, 10) + '"><b>' + esc(x[1]) + "</b><span>" + x[0] + "</span></a>" : '<a class="rc-1' + (x[4] ? " im" : "") + '" role="option" href="#' + x[3] + '" aria-selected="true">' + U.affiche(x[1], {b: "b", max: 62, haut: 150, min: 22}) + "<span>" + (x[0] === "Exo" ? "<em>Exo</em>" + esc(x[2]) : "<em>" + x[0] + "</em>" + esc(x[2])) + "</span>" + (x[4] ? U.geste(x[4], "joue") : "") + "</a>"; }).join("") : '<p class="vide">Rien pour ce mot. Essayer un muscle, une machine ou un endroit du corps.</p>'; U.ajuster(l); l.scrollTop = 0;
  }
  function marquer(){ U.$$("a", l).forEach(function(a, j){ a.setAttribute("aria-selected", j === k ? "true" : "false"); if (j === k) a.scrollIntoView({block: "nearest"}); }); }
  q.addEventListener("input", peindre); q.addEventListener("keydown", function(e){ if (e.key === "ArrowDown" || e.key === "ArrowUp"){ e.preventDefault(); if (L.length){ k = (k + (e.key === "ArrowUp" ? 1 : L.length - 1)) % L.length; marquer(); } } else if (e.key === "Enter" && L[k]){ e.preventDefault(); location.hash = "#" + L[k][3]; fermerR(); } });
  l.addEventListener("click", function(e){ if (e.target.closest("a")) fermerR(); }); U.$(".rc-x", R).addEventListener("click", function(){ if (q.value){ q.value = ""; peindre(); q.focus(); } else fermerR(); }); peindre();
}
function fermerR(){ if (R.hidden || R.classList.contains("sort")) return; var q = U.$("input", R); if (q) q.blur(); R.className = "sort"; etat(false, false); apres(function(){ R.hidden = true; R.innerHTML = ""; }); }
bl.addEventListener("click", ouvrirR); V.addEventListener("click", fermerR);
/* Sur téléphone, le champ se pose sur le clavier. */
if (window.visualViewport){ var vv = visualViewport, cale = function(){ var kb = Math.max(0, innerHeight - vv.height - vv.offsetTop); RD.style.setProperty("--kb", (kb > 90 ? kb : 0) + "px"); RD.classList.toggle("kb", kb > 90); }; vv.addEventListener("resize", cale); vv.addEventListener("scroll", cale); }
function vivant(x){ return !x.hidden && !x.classList.contains("sort"); }
A.Menu = {ouvrir: ouvrir, fermer: function(){ fermer(); fermerR(); }, chercher: ouvrirR, ouvert: function(){ return vivant(M) || vivant(R); }};
document.addEventListener("keydown", function(e){ if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k" || e.key === "/" && !/^(INPUT|TEXTAREA)$/.test(e.target.tagName)){ e.preventDefault(); if (!vivant(R)) ouvrirR(); } });
})();
