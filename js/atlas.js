/* Navigation et réglages. */
(function(){
"use strict";
var A = window.ATLAS, U = A.U, P = U.$("#page"), page = null, cour = "", histo = 0, pos = {}, recul = false;
/* adresse : [page du sommaire, constructeur] */
var R = {accueil: "", exos: "exos", exo: "exos", renfo: "renfo", muscles: "muscles", muscle: "", corps: "planche", planches: "planche", planche: "planche", guide: "guide", douleurs: "douleurs", douleur: "douleurs", methode: "methode", cours: "methode", lecons: "lecons", lecon: "lecons", quiz: "quiz", reperes: "", glossaire: "", credits: ""};
/* Anciennes adresses : elles marchent toujours, et la barre d'adresse prend la nouvelle. */
var ANC = {planches: "planche", cours: "methode", corps: "planche"};
function net(h){ try { h = decodeURIComponent(h); } catch (e){ h = ""; } h = h.replace(/^#/, "").split(/[?#]/)[0].replace(/\/+$/, "").toLowerCase(); var p = h.split("-"); if (ANC[p[0]]) p[0] = ANC[p[0]]; h = p.join("-"); var x = /^exo-(.+)$/.exec(h), e = x && A.EXOS[U.delien(x[1])]; if (e && U.lien(e.id) !== x[1]) h = "exo-" + U.lien(e.id); return h; }
function lire(q){ var h0 = q == null ? location.hash.replace(/^#/, "") : q, h = net(h0); if (q == null && h && h !== h0 && h !== cour) try { history.replaceState(history.state, "", "#" + h); } catch (e){} var i = h.indexOf("-"), n = i < 0 ? h : h.slice(0, i); return n in R ? {n: n, a: i < 0 ? "" : h.slice(i + 1), h: h} : null; }
A.ici = function(){ return cour; }; A.icih = function(h){ cour = h; };
function aller(){
  var r = lire(); if (!r){ var d = U.P.vu && U.P.derniere || "accueil"; try { history.replaceState(null, "", "#" + d); } catch (e){} r = lire(d) || {n: "accueil", a: "", h: "accueil"}; }
  /* Une fiche de muscle s'ouvre par-dessus la page. */
  if (r.n === "muscle"){ var id = U.delien(r.a); if (U.M[id]){ if (!page){ monter({n: "planche", a: "", h: "planche"}, id); return; } U.ficheMuscle(id); try { history.replaceState(null, "", "#" + cour); } catch (e){} return; } r = {n: "planche", a: "", h: "planche"}; }
  if (r.h === cour) return; if (r.n === "planche" && page && page.aller && /^planche/.test(cour)){ page.aller(U.delien(r.a)); return; } if (r.n === "renfo" && page && page.aller && /^renfo/.test(cour)){ page.aller(U.delien(r.a)); return; } monter(r);
}
/* Aller à une page depuis n'importe où, couche ouverte ou non. */
A.vers = function(h){
  h = String(h).replace(/^#/, ""); var r = lire(h), id = r && r.n === "muscle" && U.delien(r.a); if (id && U.M[id] && page){ U.ficheMuscle(id); return; }
  if (!U.couche()){ location.hash = "#" + h; return; } try { history.replaceState(null, "", "#" + h); } catch (e){} U.couche(false); aller(); setTimeout(U.reposer, 0);
};
function monter(r, arg){
  A.sensPage = A.sensDock; U.fermer(); U.fermerListe(); pos[cour] = scrollY; if (page && page.detruire) page.detruire(); page = null; histo++; cour = r.h; document.body.dataset.page = r.n;
  if (r.n !== "exo" && r.n !== "renfo"){ var pl = /^(reperes|glossaire|credits|guide)$/.test(r.n); A.dock(R[r.n], A.sensDock, pl ? {t: {reperes: "Études", glossaire: "Glossaire", credits: "Crédits", guide: "Guide"}[r.n], s: ""} : null); A.sensDock = 0; }
  var k = A.PAGES.filter(function(p){ return p[0] === R[r.n]; })[0]; document.title = (k ? k[1] + " · " : r.n === "guide" ? "Guide · " : "") + "Atlas"; rideau(A.sensPage || 1); P.innerHTML = ""; var h = document.createElement("div"); h.className = "vue"; P.appendChild(h); scrollTo(0, 0);
  var a = r.a && U.delien(r.a);
  page = r.n === "accueil" ? A.PageAccueil(h) : r.n === "exos" ? A.PageExos(h) : r.n === "exo" ? A.PageExo(h, a) : r.n === "renfo" ? A.PageRenfo(h, a) : r.n === "muscles" ? A.PageMuscles(h, a) : r.n === "corps" || r.n === "planches" || r.n === "planche" ? (A.PagePlanche || A.PagePlanches)(h, a || arg) : r.n === "guide" ? A.PageGuide(h, a) : r.n === "douleurs" || r.n === "douleur" ? A.PageDouleurs(h, a) : r.n === "credits" ? credits(h) : A.PageCours(h, r.n === "cours" ? "methode" : r.n, r.a && lecon(r.a));
  if (r.n !== "accueil"){ if (!U.P.vu) U.garder("vu", true); if (k) U.garder("derniere", k[0]); } if (recul && pos[r.h]) scrollTo(0, pos[r.h]); recul = false; U.reveler(h); if (A.Guide) A.Guide.page(R[r.n] || r.n);
}
/* Un rideau noir couvre la page qui part et se retire sur la nouvelle ; son bord est une lumière. */
var premier = true, tr = 0;
function rideau(s){ if (premier || U.calme()){ premier = false; return; } var e = U.$("#rideau"); e.className = ""; void e.offsetWidth; e.className = s > 0 ? "va-d" : "va-g"; clearTimeout(tr); tr = setTimeout(function(){ e.className = ""; }, 660); }
function lecon(a){ var id = a; A.D.cours.forEach(function(m){ m.lecons.forEach(function(l){ if (U.lien(l.id) === a) id = l.id; }); }); return id; }
function credits(h){ h.innerHTML = '<div class="p lecon">' + U.affiche("Fait|par LH.", {b: "h1", max: 110, c: "av"}) + '<p class="gros">© ' + new Date().getFullYear() + ' LH. Tous droits réservés sur le site, son moteur, ses dessins, ses textes et ses schémas.</p><p>Anatomie de départ : BodyParts3D, © The Database Center for Life Science, licence <a href="https://creativecommons.org/licenses/by/4.0/deed.fr" target="_blank" rel="noopener">CC BY 4.0</a>. Les pièces ont été nettoyées, posées, regroupées, resculptées et redessinées.</p><p>Police Montserrat, licence OFL.</p><p>Le corps de femme est une adaptation du même modèle : proportions, bassin, épaules et poitrine.</p><p>Atlas explique, il ne remplace ni un médecin ni un kiné. Les réglages restent dans ce navigateur, rien n\'est envoyé.</p>' + (A.ANCIEN ? U.bt("Ancienne version", {h: A.ANCIEN, c: "sec"}) + '<p class="note">Avec l\'anglais et les études de gestes.</p>' : "") + "</div>"; U.ajuster(h); return {detruire: function(){}}; }
window.addEventListener("popstate", function(){ if (U.retourCouche()){ var r = lire(); if (!r || r.h !== cour) try { history.replaceState(null, "", "#" + cour); } catch (e){} return; } recul = true; });
document.addEventListener("click", function(e){
  var a = e.target.closest('a[href^="#"]'); if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return; var h = net(a.getAttribute("href").slice(1)), f = a.closest("#feuille"); e.preventDefault(); recul = false;
  if (A.Menu.ouvert()) A.Menu.fermer(); if (f && !/^muscle-/.test(h)) U.fermer(); if (h === cour) scrollTo({top: 0, behavior: U.calme() ? "auto" : "smooth"}); else A.vers(h);
});
if ("scrollRestoration" in history) history.scrollRestoration = "manual"; window.addEventListener("hashchange", function(){ aller(); });

/* ---------- Réglages : en bas du sommaire (crâne et animations sont verrouillés nativement) ---------- */
A.REGLAGES = [["mode", "Affichage", "", [["nuit", "Nuit"], ["jour", "Jour"]]], ["corps", "Corps", "", [["h", "Homme"], ["f", "Femme"]]], ["sport", "Activités", "", [["muscu", "Muscu"], ["endurance", "Muscu + cardio"]]]];
A.reglage = function(k){ return U.P[k]; };
A.regler = function(k, v){
  if (k === "tete" || k === "calme") return;
  if (U.P[k] === v) return; U.garder(k, v); appliquer();
  if (k === "corps" || k === "mode") A.Scene.reinit();
  if (k === "sport") U.toast(v === "endurance" ? "Course, trail, natation et rando ajoutés à la liste Exos" : "Liste Exos centrée sur la musculation (le cardio reste dans Chercher et Douleurs)");
  var r = lire(); cour = ""; monter(r && r.n !== "muscle" ? r : {n: "exos", a: "", h: "exos"});
};
function appliquer(){ document.documentElement.dataset.mode = U.jour() ? "jour" : "nuit"; document.documentElement.classList.remove("calme"); U.$('meta[name="theme-color"]').setAttribute("content", U.jour() ? "#f5f3f1" : "#000000"); }
document.addEventListener("keydown", function(e){ if (e.key === "Escape"){ if (A.Guide.actif()) A.Guide.fermer(); else if (A.Menu.ouvert()) A.Menu.fermer(); else U.fermer(); } });
if (window.visualViewport) visualViewport.addEventListener("resize", function(){ document.body.classList.toggle("clavier", U.tel() && !document.body.classList.contains("recherche-ouverte") && visualViewport.height < innerHeight * .78); });
A.ANCIEN = /\.github\.io$/.test(location.hostname) || location.protocol === "file:" ? "ancien.html" : "";
appliquer(); aller();
if (window.matchMedia) try { matchMedia("(prefers-reduced-motion: reduce)").addEventListener("change", appliquer); } catch (e){}
if ("serviceWorker" in navigator && /\.github\.io$/.test(location.hostname)){
  addEventListener("load", function(){ setTimeout(function(){ navigator.serviceWorker.register("sw.js").catch(function(){}); }, 3000); });
  /* Tout garder pour la salle, une fois la page calme, sauf en économie de données. */
  if (!(navigator.connection && navigator.connection.saveData)) setTimeout(function(){ navigator.serviceWorker.ready.then(function(r){ var s = U.suf(), l = []; Object.keys(A.GESTES).forEach(function(k){ l.push("img/gestes/" + k + s + ".webp"); }); ["face", "dos"].forEach(function(v){ [1, 2].forEach(function(c){ l.push("img/carte/" + v + s + "-" + c + ".webp", "img/carte/" + v + s + "-" + c + "r.webp"); }); }); if (r.active) r.active.postMessage({garder: l}); }); }, 9000);
}
})();
