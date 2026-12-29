/* Navigation et réglages. */
(function(){
"use strict";
var A = window.ATLAS, U = A.U, P = U.$("#page"), page = null, cour = "", histo = 0, pos = {}, recul = false;
/* adresse : [page du sommaire, constructeur] */
var R = {accueil: "", exos: "exos", exo: "exos", muscles: "muscles", muscle: "", corps: "corps", planches: "planches", planche: "planches", douleurs: "douleurs", douleur: "douleurs", methode: "methode", cours: "methode", lecons: "lecons", lecon: "lecons", quiz: "quiz", reperes: "", glossaire: "", credits: ""};
function lire(){ var h = decodeURIComponent(location.hash.replace(/^#/, "")), i = h.indexOf("-"), n = i < 0 ? h : h.slice(0, i); return n in R ? {n: n, a: i < 0 ? "" : h.slice(i + 1), h: h} : null; }
A.ici = function(){ return cour; }; A.icih = function(h){ cour = h; };
A.retour = function(d){ if (histo > 1) history.back(); else location.hash = d; };
function aller(){
  var r = lire(); if (!r){ var d = U.P.vu && U.P.derniere || "accueil"; try { history.replaceState(null, "", "#" + d); } catch (e){} r = lire() || {n: "accueil", a: "", h: "accueil"}; }
  /* Une fiche de muscle s'ouvre par-dessus la page. */
  if (r.n === "muscle"){ var id = U.delien(r.a); if (U.M[id]){ if (!page){ monter({n: "corps", a: "", h: "corps"}, id); return; } U.ficheMuscle(id); try { history.replaceState(null, "", "#" + cour); } catch (e){} return; } r = {n: "corps", a: "", h: "corps"}; }
  if (r.h === cour) return; if (r.n === "planche" && page && page.aller && /^planche/.test(cour)){ page.aller(U.delien(r.a)); return; } monter(r);
}
function monter(r, arg){
  A.sensPage = A.sensDock; U.fermer(); U.fermerListe(); pos[cour] = scrollY; if (page && page.detruire) page.detruire(); page = null; histo++; cour = r.h; document.body.dataset.page = r.n;
  if (r.n !== "exo" && r.n !== "planches" && r.n !== "planche"){ A.dock(R[r.n], A.sensDock); if (/^(reperes|glossaire|credits)$/.test(r.n)) { var dn = U.$("#dk-nom"); dn.dataset.t = dn.lastElementChild.textContent = {reperes: "Études", glossaire: "Glossaire", credits: "Crédits"}[r.n]; } A.sensDock = 0; }
  var k = A.PAGES.filter(function(p){ return p[0] === R[r.n]; })[0]; document.title = (k ? k[1] + " · " : "") + "Atlas"; var sn = A.sensPage || 0; P.innerHTML = ""; if (A.G) A.G.inverse(); var h = document.createElement("div"); h.className = "vue " + (sn > 0 ? "v-d" : sn < 0 ? "v-g" : "v-m"); P.appendChild(h); scrollTo(0, 0); setTimeout(function(){ h.className = "vue"; }, 300);
  var a = r.a && U.delien(r.a);
  page = r.n === "accueil" ? A.PageAccueil(h) : r.n === "exos" ? A.PageExos(h) : r.n === "exo" ? A.PageExo(h, a) : r.n === "muscles" ? A.PageMuscles(h, a) : r.n === "corps" ? A.PageCorps(h, arg) : r.n === "planches" || r.n === "planche" ? A.PagePlanches(h, a) : r.n === "douleurs" || r.n === "douleur" ? A.PageDouleurs(h, a) : r.n === "credits" ? credits(h) : A.PageCours(h, r.n === "cours" ? "methode" : r.n, r.a && lecon(r.a));
  if (r.n !== "accueil"){ if (!U.P.vu) U.garder("vu", true); if (k) U.garder("derniere", k[0]); } if (recul && pos[r.h]) scrollTo(0, pos[r.h]); recul = false;
}
function lecon(a){ var id = a; A.D.cours.forEach(function(m){ m.lecons.forEach(function(l){ if (U.lien(l.id) === a) id = l.id; }); }); return id; }
function credits(h){ h.innerHTML = '<div class="p lecon">' + U.affiche("Fait|par LH.", {b: "h1", max: 120}) + '<p class="gros">© ' + new Date().getFullYear() + ' LH. Tous droits réservés sur le site, son moteur, ses dessins, ses textes et ses schémas.</p><p>Anatomie de départ : BodyParts3D, © The Database Center for Life Science, licence <a href="https://creativecommons.org/licenses/by/4.0/deed.fr" target="_blank" rel="noopener">CC BY 4.0</a>. Les pièces ont été nettoyées, posées, regroupées, resculptées et redessinées.</p><p>Police Montserrat, licence OFL.</p><p>Le corps de femme est une adaptation du même modèle : proportions, bassin, épaules et poitrine.</p><p>Atlas explique, il ne remplace ni un médecin ni un kiné. Les réglages restent dans ce navigateur, rien n\'est envoyé.</p>' + (A.ANCIEN ? U.bt("Ancienne version", {h: A.ANCIEN, c: "sec"}) + '<p class="note">Avec l\'anglais et les études de gestes.</p>' : "") + "</div>"; U.ajuster(h); return {detruire: function(){}}; }
window.addEventListener("popstate", function(){ recul = true; });
document.addEventListener("click", function(e){ var a = e.target.closest('a[href^="#"]'); if (!a) return; recul = false; var h = a.getAttribute("href").slice(1); if (h === cour){ e.preventDefault(); if (A.Menu.ouvert()) A.Menu.fermer(); scrollTo({top: 0, behavior: U.calme() ? "auto" : "smooth"}); } else { setTimeout(function(){ recul = false; }, 0); if (A.Menu.ouvert()) A.Menu.fermer(); } if (a.closest("#feuille") && !/^muscle-/.test(h)) U.fermer(); });
if ("scrollRestoration" in history) history.scrollRestoration = "manual"; window.addEventListener("hashchange", function(){ if (A.Menu.ouvert()) A.Menu.fermer(); aller(); });

/* ---------- Réglages : en bas du sommaire ---------- */
A.REGLAGES = [["mode", "Affichage", "", [["nuit", "Nuit"], ["jour", "Jour"]]], ["corps", "Corps", "", [["h", "Homme"], ["f", "Femme"]]], ["sport", "Sport", "", [["muscu", "Muscu"], ["endurance", "+ endurance"]]], ["calme", "Animations", "", [["", "Oui"], ["1", "Non"]]]];
A.reglage = function(k){ return k === "calme" ? (U.P.calme ? "1" : "") : U.P[k]; };
A.regler = function(k, v){ if (k === "calme") v = !!v; if (U.P[k] === v) return; U.garder(k, v); appliquer(); if (k === "corps" || k === "mode") A.Scene.reinit(); var r = lire(); cour = ""; monter(r && r.n !== "muscle" ? r : {n: "exos", a: "", h: "exos"}); };
function appliquer(){ document.documentElement.dataset.mode = U.jour() ? "jour" : "nuit"; document.documentElement.classList.toggle("calme", U.calme()); U.$('meta[name="theme-color"]').setAttribute("content", U.jour() ? "#f5f3f1" : "#000000"); }
document.addEventListener("keydown", function(e){ if (e.key === "Escape"){ if (A.Guide.actif()) A.Guide.fermer(); else if (A.Menu.ouvert()) A.Menu.fermer(); else U.fermer(); } });
if (window.visualViewport) visualViewport.addEventListener("resize", function(){ document.body.classList.toggle("clavier", U.tel() && !document.body.classList.contains("recherche-ouverte") && visualViewport.height < innerHeight * .78); });
A.ANCIEN = /\.github\.io$/.test(location.hostname) || location.protocol === "file:" ? "ancien.html" : "";
appliquer(); aller();
if (window.matchMedia) try { matchMedia("(prefers-reduced-motion: reduce)").addEventListener("change", appliquer); } catch (e){}
if ("serviceWorker" in navigator && /\.github\.io$/.test(location.hostname)){
  navigator.serviceWorker.register("sw.js").catch(function(){});
  /* Tout garder pour la salle, une fois la page calme, sauf en économie de données. */
  if (!(navigator.connection && navigator.connection.saveData)) setTimeout(function(){ navigator.serviceWorker.ready.then(function(r){ var s = U.suf(), l = []; Object.keys(A.GESTES).forEach(function(k){ l.push("img/gestes/" + k + s + ".webp"); }); ["face", "dos"].forEach(function(v){ [1, 2].forEach(function(c){ l.push("img/carte/" + v + s + "-" + c + ".webp", "img/carte/" + v + s + "-" + c + "r.webp"); }); }); A.PLANCHES.forEach(function(p){ ["1", "2", "1g", "2g"].forEach(function(c){ l.push("img/planches/" + p.id + s + "-" + c + ".webp"); }); }); if (r.active) r.active.postMessage({garder: l}); }); }, 9000);
}
})();
